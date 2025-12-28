"use client";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Trash2 } from "lucide-react";

interface Reservation {
  id: string;
  user_email: string;
  reservation_date: string;
  period: string;
  purpose: string | null;
}

interface PeriodSelectorProps {
  periods: Array<{
    value: string;
    label: string;
    startTime: string;
    endTime: string;
  }>;
  selectedPeriods: string[];
  reservationDate: string;
  reservationsByDate: Map<string, Reservation[]>;
  currentUserEmail: string | null;
  editingReservation: Reservation | null;
  onPeriodToggle: (periodValue: string) => void;
  onDeleteReservation: (reservationId: string) => void;
}

export function PeriodSelector({
  periods,
  selectedPeriods,
  reservationDate,
  reservationsByDate,
  currentUserEmail,
  editingReservation,
  onPeriodToggle,
  onDeleteReservation,
}: PeriodSelectorProps) {
  return (
    <div>
      <Label>교시 선택 (복수 선택 가능)</Label>
      <div className="mt-2 space-y-2">
        {periods.map((period) => {
          const reservation = reservationsByDate
            .get(reservationDate)
            ?.find(
              (r) =>
                r.period === period.value && r.id !== editingReservation?.id
            );
          const isReserved = !!reservation;
          const isOwnReservation =
            reservation && reservation.user_email === currentUserEmail;

          return (
            <div
              key={period.value}
              onClick={() => {
                if (!isReserved) {
                  onPeriodToggle(period.value);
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
                <div className="font-medium text-sm">{period.label}</div>
                <div className="text-xs text-muted-foreground">
                  {period.startTime} - {period.endTime}
                  {isReserved && reservation && (
                    <span>
                      {" · "}
                      {reservation.user_email.split("@")[0]}
                      {reservation.purpose && ` · ${reservation.purpose}`}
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
                    onDeleteReservation(reservation.id);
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
  );
}
