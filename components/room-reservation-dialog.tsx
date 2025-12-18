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
    startTime: "19:30",
    endTime: "20:20",
  },
  {
    value: "self_study_2",
    label: "자습 2교시",
    startTime: "20:30",
    endTime: "21:20",
  },
  {
    value: "self_study_3",
    label: "자습 3교시",
    startTime: "21:30",
    endTime: "22:20",
  },
  {
    value: "extension_1",
    label: "연장 1교시",
    startTime: "22:30",
    endTime: "23:20",
  },
  {
    value: "extension_2",
    label: "연장 2교시",
    startTime: "23:30",
    endTime: "00:20",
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
  const [selectedPeriod, setSelectedPeriod] = useState("");
  const [purpose, setPurpose] = useState("");
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [editingReservation, setEditingReservation] = useState<Reservation | null>(null);

  const supabase = createClient();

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
        // Update existing reservation
        const { error: updateError } = await supabase
          .from("room_reservations")
          .update({
            period: selectedPeriod,
            purpose: purpose || null,
          })
          .eq("id", editingReservation.id);

        if (updateError) throw updateError;

        setSuccess("예약이 성공적으로 수정되었습니다!");
      } else {
        // Check for overlapping reservations (same period)
        const { data: conflicts } = await supabase
          .from("room_reservations")
          .select("*")
          .eq("room_id", room.id)
          .eq("reservation_date", reservationDate)
          .eq("period", selectedPeriod);

        if (conflicts && conflicts.length > 0) {
          throw new Error("이 교시는 이미 예약되어 있습니다");
        }

        // Create reservation
        const { error: insertError } = await supabase
          .from("room_reservations")
          .insert({
            room_id: room.id,
            user_id: user.id,
            user_email: user.email,
            reservation_date: reservationDate,
            period: selectedPeriod,
            purpose: purpose || null,
          });

        if (insertError) throw insertError;

        setSuccess("예약이 성공적으로 완료되었습니다!");
      }

      setSelectedDate(undefined);
      setSelectedPeriod("");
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
    setSelectedPeriod(reservation.period);
    setPurpose(reservation.purpose || "");
  };

  const handleCancelEdit = () => {
    setEditingReservation(null);
    setSelectedDate(undefined);
    setSelectedPeriod("");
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
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 border-b">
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
              <div className="grid grid-cols-7 border-b bg-gray-50 dark:bg-gray-800">
                {["일", "월", "화", "수", "목", "금", "토"].map((day, idx) => (
                  <div
                    key={day}
                    className={`p-2 text-center text-xs font-medium ${
                      idx === 0 ? "text-red-600" : idx === 6 ? "text-blue-600" : ""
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
                    const dayReservations = reservationsByDate.get(dateStr) || [];
                    const isPast = date < today;
                    const isToday = dateStr === today.toISOString().split("T")[0];
                    const isSelected =
                      selectedDate &&
                      dateStr === selectedDate.toISOString().split("T")[0];
                    const dayOfWeek = date.getDay();

                    days.push(
                      <button
                        key={day}
                        type="button"
                        onClick={() => handleDateClick(date)}
                        disabled={isPast}
                        className={`
                          aspect-square p-2 border border-gray-200 dark:border-gray-700
                          transition-colors relative
                          ${isPast ? "bg-gray-50 dark:bg-gray-900 cursor-not-allowed opacity-50" : "hover:bg-blue-50 dark:hover:bg-blue-900/20 cursor-pointer"}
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

            {/* Selected Date Info */}
            {selectedDate && reservationsByDate.has(reservationDate) && (
              <div className="mt-4 p-4 border rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <h4 className="font-semibold mb-2">
                  {selectedDate.toLocaleDateString("ko-KR")} 예약 현황
                </h4>
                <div className="space-y-2">
                  {reservationsByDate.get(reservationDate)!.map((res, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2 rounded bg-white dark:bg-gray-800 border"
                    >
                      <div className="text-sm">
                        <span className="font-medium">
                          {PERIODS.find((p) => p.value === res.period)?.label}
                        </span>
                        <span className="text-gray-600 dark:text-gray-400 ml-2">
                          {res.user_email.split("@")[0]}
                        </span>
                        {res.purpose && (
                          <span className="text-gray-500 ml-2">
                            ({res.purpose})
                          </span>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditReservation(res)}
                          className="h-7 w-7 p-0"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteReservation(res.id)}
                          className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
                <Label htmlFor="period">교시</Label>
                <select
                  id="period"
                  required
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="mt-1 w-full rounded-md border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-950 px-3 py-2 text-sm"
                >
                  <option value="">교시를 선택하세요</option>
                  {PERIODS.map((period) => (
                    <option key={period.value} value={period.value}>
                      {period.label} ({period.startTime} - {period.endTime})
                    </option>
                  ))}
                </select>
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
                  disabled={loading}
                >
                  {loading
                    ? editingReservation
                      ? "수정 중..."
                      : "예약 중..."
                    : editingReservation
                    ? "예약 수정"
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
