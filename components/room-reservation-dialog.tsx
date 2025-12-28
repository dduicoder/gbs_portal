"use client";

import { useState, useEffect, useMemo } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Users, ChevronLeft, ChevronRight, Pencil, Trash2 } from "lucide-react";

interface Room {
  id: string;
  name: string;
  floor: number;
  room_type: string;
  capacity: number | null;
}

interface Reservation {
  id: string;
  user_email: string;
  reservation_date: string;
  period: string;
  purpose: string | null;
}

// 교시 시간표
const PERIODS = [
  {
    value: "self_study_1",
    label: "자습 1교시",
    startTime: "18:50",
    endTime: "19:40",
  },
  {
    value: "self_study_2",
    label: "자습 2교시",
    startTime: "19:50",
    endTime: "20:40",
  },
  {
    value: "self_study_3",
    label: "자습 3교시",
    startTime: "20:50",
    endTime: "21:40",
  },
  {
    value: "extension_1",
    label: "연장 1교시",
    startTime: "22:10",
    endTime: "22:50",
  },
  {
    value: "extension_2",
    label: "연장 2교시",
    startTime: "23:00",
    endTime: "23:30",
  },
];

interface RoomReservationDialogProps {
  room: Room;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RoomReservationDialog({
  room,
  open,
  onOpenChange,
}: RoomReservationDialogProps) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([]);
  const [purpose, setPurpose] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [editingReservation, setEditingReservation] =
    useState<Reservation | null>(null);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  const supabase = createClient();

  // Get current user email
  useEffect(() => {
    const getCurrentUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user?.email) {
        setCurrentUserEmail(user.email);
      }
    };
    getCurrentUser();
  }, [supabase]);

  // Convert selectedDate to string format for form submission
  const reservationDate = selectedDate
    ? selectedDate.toISOString().split("T")[0]
    : "";

  useEffect(() => {
    if (open) {
      fetchReservations();
    }
  }, [open, room.id]);

  const fetchReservations = async () => {
    try {
      const { data, error } = await supabase
        .from("room_reservations")
        .select("*")
        .eq("room_id", room.id)
        .gte("reservation_date", new Date().toISOString().split("T")[0])
        .order("reservation_date", { ascending: true })
        .order("period", { ascending: true });

      if (error) {
        // 테이블이 없는 경우 무시
        if (
          error.code === "PGRST116" ||
          error.message.includes("does not exist")
        ) {
          setReservations([]);
          return;
        }
        throw error;
      }
      setReservations(data || []);
    } catch (error: any) {
      console.error(
        "예약 정보를 불러오는 중 에러 발생:",
        error.message || error
      );
      setReservations([]);
    }
  };

  // 예약 데이터를 날짜별로 그룹화
  const reservationsByDate = useMemo(() => {
    const map = new Map<string, Reservation[]>();
    reservations.forEach((reservation) => {
      const existing = map.get(reservation.reservation_date) || [];
      map.set(reservation.reservation_date, [...existing, reservation]);
    });
    return map;
  }, [reservations]);

  // 달력 헬퍼 함수들
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    return {
      year,
      month,
      daysInMonth: lastDay.getDate(),
      startingDayOfWeek: firstDay.getDay(),
    };
  };

  const handlePrevMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1)
    );
  };

  const handleNextMonth = () => {
    setCurrentMonth(
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1)
    );
  };

  const handleDateClick = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date >= today) {
      setSelectedDate(date);
      setSelectedPeriods([]); // Reset selected periods when date changes
    }
  };

  const handleReservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("예약하려면 로그인이 필요합니다");
      }

      if (editingReservation) {
        // For editing, we only allow single period (from selectedPeriods[0])
        const { error: updateError } = await supabase
          .from("room_reservations")
          .update({
            period: selectedPeriods[0],
            purpose: purpose || null,
          })
          .eq("id", editingReservation.id);

        if (updateError) throw updateError;

        setSuccess("예약이 성공적으로 수정되었습니다!");
      } else {
        // Check for overlapping reservations for all selected periods
        const { data: conflicts } = await supabase
          .from("room_reservations")
          .select("*")
          .eq("room_id", room.id)
          .eq("reservation_date", reservationDate)
          .in("period", selectedPeriods);

        if (conflicts && conflicts.length > 0) {
          const conflictPeriods = conflicts
            .map((c) => PERIODS.find((p) => p.value === c.period)?.label)
            .join(", ");
          throw new Error(
            `다음 교시가 이미 예약되어 있습니다: ${conflictPeriods}`
          );
        }

        // Create multiple reservations (one for each selected period)
        const reservations = selectedPeriods.map((period) => ({
          room_id: room.id,
          user_id: user.id,
          user_email: user.email,
          reservation_date: reservationDate,
          period: period,
          purpose: purpose || null,
        }));

        const { error: insertError } = await supabase
          .from("room_reservations")
          .insert(reservations);

        if (insertError) throw insertError;

        setSuccess(
          `${selectedPeriods.length}개 교시 예약이 성공적으로 완료되었습니다!`
        );
      }

      setSelectedDate(undefined);
      setSelectedPeriods([]);
      setPurpose("");
      setEditingReservation(null);
      fetchReservations();
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditReservation = (reservation: Reservation) => {
    setEditingReservation(reservation);
    setSelectedDate(new Date(reservation.reservation_date));
    setSelectedPeriods([reservation.period]);
    setPurpose(reservation.purpose || "");
  };

  const handleCancelEdit = () => {
    setEditingReservation(null);
    setSelectedDate(undefined);
    setSelectedPeriods([]);
    setPurpose("");
    setError(null);
  };

  const handleDeleteReservation = async (reservationId: string) => {
    if (!confirm("정말로 이 예약을 삭제하시겠습니까?")) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const { error: deleteError } = await supabase
        .from("room_reservations")
        .delete()
        .eq("id", reservationId);

      if (deleteError) throw deleteError;

      setSuccess("예약이 삭제되었습니다!");
      fetchReservations();
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{room.name}</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4" />
                <span>수용인원: {room.capacity}명</span>
              </div>
              <div className="text-sm">
                층: {room.floor}층 | 유형:{" "}
                {room.room_type === "classroom"
                  ? "일반 교실"
                  : room.room_type === "special"
                  ? "특별실"
                  : "교무실"}
              </div>
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Calendar View */}
          <div>
            <h3 className="text-lg font-semibold mb-3">예약 현황</h3>

            {/* Calendar Header */}
            <div className="border rounded-lg overflow-hidden">
              <div className="flex items-center justify-between p-4 border-b">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handlePrevMonth}
                  className="h-8 w-8 p-0"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h4 className="text-sm font-semibold">
                  {currentMonth.getFullYear()}년 {currentMonth.getMonth() + 1}월
                </h4>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleNextMonth}
                  className="h-8 w-8 p-0"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>

              {/* Weekday Headers */}
              <div className="grid grid-cols-7">
                {["일", "월", "화", "수", "목", "금", "토"].map((day, idx) => (
                  <div
                    key={day}
                    className={`p-2 text-center text-xs font-medium ${
                      idx === 0
                        ? "text-red-600"
                        : idx === 6
                        ? "text-blue-600"
                        : ""
                    }`}
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7">
                {(() => {
                  const { year, month, daysInMonth, startingDayOfWeek } =
                    getDaysInMonth(currentMonth);
                  const today = new Date();
                  today.setHours(0, 0, 0, 0);
                  const days = [];

                  // Empty cells before month starts
                  for (let i = 0; i < startingDayOfWeek; i++) {
                    days.push(
                      <div
                        key={`empty-${i}`}
                        className="aspect-square p-2 bg-gray-50 dark:bg-gray-900"
                      />
                    );
                  }

                  // Days of the month
                  for (let day = 1; day <= daysInMonth; day++) {
                    const date = new Date(year, month, day);
                    const dateStr = date.toISOString().split("T")[0];
                    const dayReservations =
                      reservationsByDate.get(dateStr) || [];
                    const isPast = date < today;
                    const isToday =
                      dateStr === today.toISOString().split("T")[0];
                    const isSelected =
                      selectedDate &&
                      dateStr === selectedDate.toISOString().split("T")[0];
                    const dayOfWeek = date.getDay();
                    const disabled =
                      isPast ||
                      dayOfWeek === 0 ||
                      dayOfWeek === 5 ||
                      dayOfWeek === 6;

                    days.push(
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDateClick(date)}
                        disabled={disabled}
                        className={`
                          aspect-square p-2 border border-gray-200 dark:border-gray-700
                          transition-colors relative
                          ${
                            disabled
                              ? "bg-gray-550 dark:bg-gray-900 cursor-not-allowed opacity-30"
                              : "hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"
                          }
                          ${isToday ? "ring-2 ring-blue-500 ring-inset" : ""}
                          ${isSelected ? "bg-blue-100 dark:bg-blue-900/40" : ""}
                        `}
                      >
                        <div className="flex flex-col h-full">
                          <span
                            className={`text-sm ${
                              dayOfWeek === 0
                                ? "text-red-600 dark:text-red-400"
                                : dayOfWeek === 6
                                ? "text-blue-600 dark:text-blue-400"
                                : ""
                            } ${isSelected ? "font-bold" : ""}`}
                          >
                            {day}
                          </span>
                          <div className="flex-1 flex items-center justify-center">
                            <div className="flex gap-0.5">
                              {PERIODS.map((period, idx) => {
                                const isReserved = dayReservations.some(
                                  (r) => r.period === period.value
                                );
                                return (
                                  <div
                                    key={idx}
                                    className={`w-1.5 h-1.5 rounded-full ${
                                      isReserved
                                        ? "bg-blue-500"
                                        : "bg-gray-300 dark:bg-gray-600"
                                    }`}
                                  />
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </button>
                    );
                  }

                  return days;
                })()}
              </div>
            </div>
          </div>

          {/* New Reservation Form */}
          <div>
            <h3 className="text-lg font-semibold mb-3">
              {editingReservation ? "예약 수정" : "예약하기"}
            </h3>
            <form onSubmit={handleReservation} className="space-y-4">
              <div>
                <Label htmlFor="selected-date-display">선택된 날짜</Label>
                <Input
                  id="selected-date-display"
                  type="text"
                  disabled
                  value={
                    selectedDate
                      ? selectedDate.toLocaleDateString("ko-KR")
                      : "날짜를 선택해주세요"
                  }
                  className="mt-1 bg-gray-100 dark:bg-gray-800"
                />
              </div>

              <div>
                <Label>교시 선택 (복수 선택 가능)</Label>
                <div className="mt-2 space-y-2">
                  {PERIODS.map((period) => {
                    const reservation = reservationsByDate
                      .get(reservationDate)
                      ?.find(
                        (r) =>
                          r.period === period.value &&
                          r.id !== editingReservation?.id
                      );
                    const isReserved = !!reservation;
                    const isOwnReservation =
                      reservation &&
                      reservation.user_email === currentUserEmail;

                    return (
                      <div
                        key={period.value}
                        onClick={() => {
                          if (!isReserved) {
                            if (selectedPeriods.includes(period.value)) {
                              setSelectedPeriods(
                                selectedPeriods.filter(
                                  (p) => p !== period.value
                                )
                              );
                            } else {
                              setSelectedPeriods([
                                ...selectedPeriods,
                                period.value,
                              ]);
                            }
                          }
                        }}
                        className={`flex items-center gap-3 p-3 rounded-md border transition-colors ${
                          isReserved
                            ? "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-600 opacity-60 cursor-not-allowed"
                            : selectedPeriods.includes(period.value)
                            ? "bg-blue-50 dark:bg-blue-900/20 border-blue-500 cursor-pointer"
                            : "border-gray-300 dark:border-gray-700 hover:border-blue-300 cursor-pointer"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={selectedPeriods.includes(period.value)}
                          disabled={isReserved}
                          onChange={() => {}} // Handled by div onClick
                          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 pointer-events-none"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-sm">
                            {period.label}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {period.startTime} - {period.endTime}
                            {isReserved && reservation && (
                              <span>
                                {" · "}
                                {reservation.user_email.split("@")[0]}
                                {reservation.purpose &&
                                  ` · ${reservation.purpose}`}
                              </span>
                            )}
                          </div>
                        </div>
                        {isOwnReservation && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteReservation(reservation.id);
                            }}
                            className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label htmlFor="purpose">용도 (선택사항)</Label>
                <Input
                  id="purpose"
                  type="text"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  placeholder="예: 스터디 그룹, 회의"
                  className="mt-1"
                />
              </div>

              {error && (
                <div className="rounded-md bg-red-50 p-3 text-sm text-red-800 dark:bg-red-900/20 dark:text-red-400">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-md bg-green-50 p-3 text-sm text-green-800 dark:bg-green-900/20 dark:text-green-400">
                  {success}
                </div>
              )}

              <div className="flex gap-2">
                {editingReservation && (
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1"
                    onClick={handleCancelEdit}
                    disabled={loading}
                  >
                    취소
                  </Button>
                )}
                <Button
                  type="submit"
                  className={editingReservation ? "flex-1" : "w-full"}
                  disabled={loading || selectedPeriods.length === 0}
                >
                  {loading
                    ? editingReservation
                      ? "수정 중..."
                      : "예약 중..."
                    : editingReservation
                    ? "예약 수정"
                    : selectedPeriods.length > 0
                    ? `교실 예약 (${selectedPeriods.length}개 교시)`
                    : "교실 예약"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
