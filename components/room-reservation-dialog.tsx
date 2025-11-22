'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Calendar, Clock, Users } from 'lucide-react'

interface Room {
  id: string
  name: string
  floor: number
  room_type: string
  capacity: number | null
}

interface Reservation {
  id: string
  user_email: string
  reservation_date: string
  start_time: string
  end_time: string
  purpose: string | null
}

interface RoomReservationDialogProps {
  room: Room
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RoomReservationDialog({
  room,
  open,
  onOpenChange,
}: RoomReservationDialogProps) {
  const [reservations, setReservations] = useState<Reservation[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const [reservationDate, setReservationDate] = useState('')
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [purpose, setPurpose] = useState('')

  const supabase = createClient()

  useEffect(() => {
    if (open) {
      fetchReservations()
    }
  }, [open, room.id])

  const fetchReservations = async () => {
    try {
      const { data, error } = await supabase
        .from('room_reservations')
        .select('*')
        .eq('room_id', room.id)
        .gte('reservation_date', new Date().toISOString().split('T')[0])
        .order('reservation_date', { ascending: true })
        .order('start_time', { ascending: true })

      if (error) throw error
      setReservations(data || [])
    } catch (error: any) {
      console.error('Error fetching reservations:', error)
    }
  }

  const handleReservation = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setLoading(true)

    try {
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('예약하려면 로그인이 필요합니다')
      }

      // Check for overlapping reservations
      const { data: conflicts } = await supabase
        .from('room_reservations')
        .select('*')
        .eq('room_id', room.id)
        .eq('reservation_date', reservationDate)
        .or(`start_time.lte.${endTime},end_time.gte.${startTime}`)

      if (conflicts && conflicts.length > 0) {
        throw new Error('이 시간대는 이미 예약되어 있습니다')
      }

      // Create reservation
      const { error: insertError } = await supabase
        .from('room_reservations')
        .insert({
          room_id: room.id,
          user_id: user.id,
          user_email: user.email,
          reservation_date: reservationDate,
          start_time: startTime,
          end_time: endTime,
          purpose: purpose || null,
        })

      if (insertError) throw insertError

      setSuccess('예약이 성공적으로 완료되었습니다!')
      setReservationDate('')
      setStartTime('')
      setEndTime('')
      setPurpose('')
      fetchReservations()
    } catch (error: any) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{room.name}</DialogTitle>
          <DialogDescription className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4" />
              <span>수용인원: {room.capacity}명</span>
            </div>
            <div className="text-sm">
              층: {room.floor}층 | 유형: {room.room_type === 'classroom' ? '일반 교실' : room.room_type === 'special' ? '특별실' : '교무실'}
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Existing Reservations */}
          <div>
            <h3 className="text-lg font-semibold mb-3">예정된 예약</h3>
            {reservations.length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                예정된 예약이 없습니다
              </p>
            ) : (
              <div className="space-y-2">
                {reservations.map((reservation) => (
                  <div
                    key={reservation.id}
                    className="p-3 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <Calendar className="h-4 w-4" />
                          {new Date(reservation.reservation_date).toLocaleDateString('ko-KR')}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <Clock className="h-4 w-4" />
                          {reservation.start_time.slice(0, 5)} - {reservation.end_time.slice(0, 5)}
                        </div>
                        {reservation.purpose && (
                          <p className="text-sm text-gray-700 dark:text-gray-300">
                            {reservation.purpose}
                          </p>
                        )}
                      </div>
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {reservation.user_email.split('@')[0]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* New Reservation Form */}
          <div>
            <h3 className="text-lg font-semibold mb-3">예약하기</h3>
            <form onSubmit={handleReservation} className="space-y-4">
              <div>
                <Label htmlFor="date">날짜</Label>
                <Input
                  id="date"
                  type="date"
                  required
                  value={reservationDate}
                  onChange={(e) => setReservationDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className="mt-1"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="start-time">시작 시간</Label>
                  <Input
                    id="start-time"
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label htmlFor="end-time">종료 시간</Label>
                  <Input
                    id="end-time"
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="mt-1"
                  />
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

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? '예약 중...' : '교실 예약'}
              </Button>
            </form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
