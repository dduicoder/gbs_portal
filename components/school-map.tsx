"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PeriodSelector } from "./period-selector";

interface Room {
  id: string;
  name: string;
  floor: number;
  room_type: string;
  capacity: number | null;
}

interface Reservation {
  id: string;
  room_id: string;
  user_email: string;
  reservation_date: string;
  period: string;
  purpose: string | null;
}

type BuildingType = "미디어창의실" | "레메실" | "스터디카페";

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

export function SchoolMap() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedBuilding, setSelectedBuilding] =
    useState<BuildingType>("미디어창의실");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [selectedPeriods, setSelectedPeriods] = useState<string[]>([]);
  const [purpose, setPurpose] = useState("");
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const supabase = createClient();

  // Today's date
  const today = new Date().toISOString().split("T")[0];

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

  // Fetch rooms from database
  useEffect(() => {
    const fetchRooms = async () => {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .order("name", { ascending: true });

      if (data && !error) {
        setRooms(data);
      }
    };
    fetchRooms();
  }, [supabase]);

  // Fetch all reservations for today to show status under rooms
  const [allTodayReservations, setAllTodayReservations] = useState<
    Reservation[]
  >([]);

  useEffect(() => {
    const fetchAllTodayReservations = async () => {
      const today = new Date().toISOString().split("T")[0];
      const { data } = await supabase
        .from("room_reservations")
        .select("*")
        .eq("reservation_date", today);

      if (data) {
        setAllTodayReservations(data);
      }
    };
    fetchAllTodayReservations();
  }, [supabase]);

  // Fetch reservations when room is selected
  useEffect(() => {
    if (selectedRoom) {
      fetchReservations();
    }
  }, [selectedRoom]);

  const fetchReservations = async () => {
    if (!selectedRoom) return;

    try {
      const { data, error } = await supabase
        .from("room_reservations")
        .select("*")
        .eq("room_id", selectedRoom.id)
        .eq("reservation_date", today)
        .order("period", { ascending: true });

      if (error) {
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
      console.error("Error fetching reservations:", error);
      setReservations([]);
    }
  };

  // Helper function to get today's reservation count for a room
  const getTodayReservations = (roomName: string) => {
    const room = rooms.find((r) => r.name === roomName);
    if (!room) return [];
    return allTodayReservations.filter((r) => r.room_id === room.id);
  };

  const handleRoomClick = (roomName: string) => {
    const room = rooms.find((r) => r.name === roomName);
    if (room) {
      setSelectedRoom(room);
      setSelectedPeriods([]);
      setPurpose("");
      setError(null);
      setSuccess(null);
    }
  };

  const handleBuildingChange = (building: BuildingType) => {
    setSelectedBuilding(building);
    setSelectedRoom(null); // Clear selected room when changing building
    setSelectedPeriods([]);
    setPurpose("");
    setError(null);
    setSuccess(null);
  };

  const handlePeriodToggle = (periodValue: string) => {
    if (selectedPeriods.includes(periodValue)) {
      setSelectedPeriods(selectedPeriods.filter((p) => p !== periodValue));
    } else {
      setSelectedPeriods([...selectedPeriods, periodValue]);
    }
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

      // Check for overlapping reservations for all selected periods
      const { data: conflicts } = await supabase
        .from("room_reservations")
        .select("*")
        .eq("room_id", selectedRoom!.id)
        .eq("reservation_date", today)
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
      const reservationsToInsert = selectedPeriods.map((period) => ({
        room_id: selectedRoom!.id,
        user_id: user.id,
        user_email: user.email,
        reservation_date: today,
        period: period,
        purpose: purpose || null,
      }));

      const { error: insertError } = await supabase
        .from("room_reservations")
        .insert(reservationsToInsert);

      if (insertError) throw insertError;

      setSuccess(
        `${selectedPeriods.length}개 교시 예약이 성공적으로 완료되었습니다!`
      );

      setSelectedPeriods([]);
      setPurpose("");
      fetchReservations();

      // Refresh today's reservations for all rooms
      const { data } = await supabase
        .from("room_reservations")
        .select("*")
        .eq("reservation_date", today);
      if (data) {
        setAllTodayReservations(data);
      }
    } catch (error: any) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Building selector */}
      <div className="flex gap-2">
        <button
          onClick={() => handleBuildingChange("미디어창의실")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedBuilding === "미디어창의실"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          }`}
        >
          미디어창의실
        </button>
        <button
          onClick={() => handleBuildingChange("레메실")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedBuilding === "레메실"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          }`}
        >
          레메실
        </button>
        <button
          onClick={() => handleBuildingChange("스터디카페")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedBuilding === "스터디카페"
              ? "bg-blue-600 text-white"
              : "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          }`}
        >
          스터디카페
        </button>
      </div>

      {/* Room/Seat Display */}
      <div className="border rounded-lg bg-white dark:bg-gray-800 p-6">
        {(selectedBuilding === "미디어창의실" ||
          selectedBuilding === "레메실") && (
          <div className="flex gap-4">
            {[1, 2].map((roomNum) => {
              const roomName = `${
                selectedBuilding === "미디어창의실"
                  ? "미디어창의실"
                  : "레인보우메이커스 세미나실"
              } ${roomNum}`;
              const reserveds = getTodayReservations(roomName);
              const isSelected = selectedRoom?.name === roomName;

              return (
                <button
                  key={roomNum}
                  onClick={() => handleRoomClick(roomName)}
                  className={`flex-1 py-6 px-6 rounded-lg font-semibold text-lg transition-colors ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
                  }`}
                >
                  <div className="flex flex-col gap-1">
                    <div>
                      {selectedBuilding === "미디어창의실"
                        ? "미디어창의실"
                        : "레인보우메이커스 세미나실"}{" "}
                      {roomNum}
                    </div>
                    <div className="flex gap-1 items-center justify-center mt-1">
                      {PERIODS.map((period) => {
                        const isReserved = reserveds.some(
                          (r) => r.period === period.value
                        );
                        return (
                          <div
                            key={period.value}
                            className={`w-2 h-2 rounded-full ${
                              isReserved
                                ? isSelected
                                  ? "bg-blue-200"
                                  : "bg-blue-500"
                                : isSelected
                                ? "bg-blue-300/40"
                                : "bg-gray-500 dark:bg-gray-500"
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {selectedBuilding === "스터디카페" && (
          <div className="grid grid-cols-9 gap-3 max-w-4xl mx-auto">
            {Array.from({ length: 18 }, (_, i) => {
              // Bottom center is position 13 (row 2, col 5) - make it non-clickable
              const isBottomCenter = i === 13;

              if (isBottomCenter) {
                return (
                  <div
                    key={i}
                    className="aspect-square rounded-lg bg-gray-100 dark:bg-gray-700 opacity-50"
                  />
                );
              }

              // Seats 1-13 are positions 0-12, seats 14-17 are positions 14-17
              const actualSeatNumber = i < 13 ? i + 1 : i;
              const seatName = `스터디카페 좌석 ${actualSeatNumber}`;
              const isSelected = selectedRoom?.name === seatName;
              const reserveds = getTodayReservations(seatName);
              const reservedCount = reserveds.length;
              const isFullyBooked = reservedCount === PERIODS.length;

              return (
                <button
                  key={i}
                  onClick={() => handleRoomClick(seatName)}
                  className={`rounded-lg font-semibold text-xs transition-colors flex flex-col items-center justify-center p-1.5 relative ${
                    isSelected
                      ? "bg-blue-600 text-white"
                      : isFullyBooked
                      ? "bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-gray-900 dark:text-gray-100"
                      : "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100"
                  }`}
                  style={{ aspectRatio: "1" }}
                >
                  <div className="text-base font-bold mb-0.5">
                    {actualSeatNumber}
                  </div>
                  <div className="flex gap-0.5">
                    {PERIODS.map((period) => {
                      const isReserved = reserveds.some(
                        (r) => r.period === period.value
                      );
                      return (
                        <div
                          key={period.value}
                          className={`w-1 h-1 rounded-full ${
                            isReserved
                              ? isSelected
                                ? "bg-blue-200"
                                : "bg-blue-500"
                              : isSelected
                              ? "bg-blue-300/40"
                              : "bg-gray-600 dark:bg-gray-400"
                          }`}
                        />
                      );
                    })}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Reservation Section */}
      {selectedRoom && (
        <div className="border rounded-lg bg-white dark:bg-gray-800 p-6 space-y-6">
          <div>
            <h2 className="text-2xl font-bold">{selectedRoom.name}</h2>
            <p className="text-sm text-muted-foreground mt-1">
              예약 현황 및 예약하기
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-md bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-400 text-sm">
              {success}
            </div>
          )}

          <form onSubmit={handleReservation} className="space-y-4">
            <div>
              <Label>예약 날짜</Label>
              <Input
                type="text"
                value={new Date().toLocaleDateString("ko-KR") + " (오늘)"}
                readOnly
                className="mt-1 bg-gray-100 dark:bg-gray-800"
              />
            </div>

            <PeriodSelector
              periods={PERIODS}
              selectedPeriods={selectedPeriods}
              reservationDate={today}
              reservationsByDate={
                new Map([[today, reservations]])
              }
              currentUserEmail={currentUserEmail}
              editingReservation={null}
              onPeriodToggle={handlePeriodToggle}
              onDeleteReservation={handleDeleteReservation}
            />

            <div>
              <Label htmlFor="purpose">용도 (선택사항)</Label>
              <Input
                id="purpose"
                type="text"
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="예: 스터디, 동아리 활동 등"
                className="mt-1"
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              disabled={loading || selectedPeriods.length === 0}
            >
              {loading
                ? "예약 중..."
                : selectedPeriods.length > 0
                ? `오늘 예약 (${selectedPeriods.length}개 교시)`
                : "오늘 예약"}
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}
