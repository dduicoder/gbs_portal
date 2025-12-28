"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo } from "react";

interface Reservation {
  id: string;
  user_email: string;
  reservation_date: string;
  period: string;
  purpose: string | null;
}

interface CalendarProps {
  currentMonth: Date;
  reservations: Reservation[];
  selectedDate: Date | undefined;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onDateClick: (date: Date) => void;
  periods: Array<{ value: string; label: string; startTime: string; endTime: string }>;
}

export function RoomReservationCalendar({
  currentMonth,
  reservations,
  selectedDate,
  onPrevMonth,
  onNextMonth,
  onDateClick,
  periods,
}: CalendarProps) {
  const reservationsByDate = useMemo(() => {
    const map = new Map<string, Reservation[]>();
    reservations.forEach((reservation) => {
      const existing = map.get(reservation.reservation_date) || [];
      map.set(reservation.reservation_date, [...existing, reservation]);
    });
    return map;
  }, [reservations]);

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

  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onPrevMonth}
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
          onClick={onNextMonth}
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
            const disabled =
              isPast || dayOfWeek === 0 || dayOfWeek === 5 || dayOfWeek === 6;

            days.push(
              <button
                key={day}
                type="button"
                onClick={() => onDateClick(date)}
                disabled={disabled}
                className={`
                  aspect-square p-2 border border-gray-200 dark:border-gray-700
                  transition-colors relative
                  ${
                    disabled
                      ? "bg-gray-50 dark:bg-gray-900 cursor-not-allowed opacity-30"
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
                      {periods.map((period, idx) => {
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
  );
}
