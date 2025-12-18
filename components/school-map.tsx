'use client'

import { useState } from 'react'
import { RoomReservationDialog } from './room-reservation-dialog'

interface Room {
  id: string
  name: string
  floor: number
  room_type: string
  capacity: number | null
  x: number
  y: number
  width: number
  height: number
}

// Sample room layout - In a real app, this would come from the database
// Using UUIDs to match database schema
const ROOMS: Room[] = [
  // Floor 1
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', name: '과학실', floor: 1, room_type: 'special', capacity: 30, x: 50, y: 50, width: 100, height: 80 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', name: '컴퓨터실', floor: 1, room_type: 'special', capacity: 35, x: 170, y: 50, width: 100, height: 80 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', name: '교무실 A', floor: 1, room_type: 'teacher_room', capacity: 10, x: 290, y: 50, width: 80, height: 80 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', name: '1-1 교실', floor: 1, room_type: 'classroom', capacity: 40, x: 50, y: 150, width: 90, height: 70 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', name: '1-2 교실', floor: 1, room_type: 'classroom', capacity: 40, x: 160, y: 150, width: 90, height: 70 },

  // Floor 2
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', name: '미술실', floor: 2, room_type: 'special', capacity: 25, x: 450, y: 50, width: 100, height: 80 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', name: '음악실', floor: 2, room_type: 'special', capacity: 20, x: 570, y: 50, width: 100, height: 80 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', name: '교무실 B', floor: 2, room_type: 'teacher_room', capacity: 10, x: 690, y: 50, width: 80, height: 80 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24', name: '2-1 교실', floor: 2, room_type: 'classroom', capacity: 40, x: 450, y: 150, width: 90, height: 70 },
  { id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', name: '2-2 교실', floor: 2, room_type: 'classroom', capacity: 40, x: 560, y: 150, width: 90, height: 70 },
]

const getRoomColor = (roomType: string) => {
  switch (roomType) {
    case 'classroom':
      return 'fill-blue-200 hover:fill-blue-300 dark:fill-blue-800 dark:hover:fill-blue-700'
    case 'special':
      return 'fill-purple-200 hover:fill-purple-300 dark:fill-purple-800 dark:hover:fill-purple-700'
    case 'teacher_room':
      return 'fill-green-200 hover:fill-green-300 dark:fill-green-800 dark:hover:fill-green-700'
    default:
      return 'fill-gray-200 hover:fill-gray-300 dark:fill-gray-700 dark:hover:fill-gray-600'
  }
}

export function SchoolMap() {
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [selectedFloor, setSelectedFloor] = useState(1)

  const currentFloorRooms = ROOMS.filter(room => room.floor === selectedFloor)

  return (
    <div className="space-y-4">
      {/* Floor selector */}
      <div className="flex gap-2">
        <button
          onClick={() => setSelectedFloor(1)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedFloor === 1
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          1층
        </button>
        <button
          onClick={() => setSelectedFloor(2)}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedFloor === 2
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          2층
        </button>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-blue-200 dark:bg-blue-800" />
          <span className="text-gray-700 dark:text-gray-300">일반 교실</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-purple-200 dark:bg-purple-800" />
          <span className="text-gray-700 dark:text-gray-300">특별실</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded bg-green-200 dark:bg-green-800" />
          <span className="text-gray-700 dark:text-gray-300">교무실</span>
        </div>
      </div>

      {/* SVG Map */}
      <div className="border rounded-lg bg-white dark:bg-gray-800 p-4 overflow-x-auto">
        <svg
          viewBox="0 0 800 300"
          className="w-full h-auto"
          style={{ minHeight: '400px' }}
        >
          {/* Background */}
          <rect x="0" y="0" width="800" height="300" fill="transparent" />

          {/* Hallway */}
          <rect
            x={selectedFloor === 1 ? "40" : "440"}
            y="140"
            width="340"
            height="20"
            className="fill-gray-300 dark:fill-gray-600"
          />

          {/* Rooms */}
          {currentFloorRooms.map((room) => (
            <g
              key={room.id}
              onClick={() => setSelectedRoom(room)}
              className="cursor-pointer transition-all"
            >
              {/* Room rectangle */}
              <rect
                x={room.x}
                y={room.y}
                width={room.width}
                height={room.height}
                className={`${getRoomColor(room.room_type)} stroke-gray-700 dark:stroke-gray-300 stroke-2 transition-colors`}
                rx="4"
              />

              {/* Room text */}
              <text
                x={room.x + room.width / 2}
                y={room.y + room.height / 2 - 8}
                textAnchor="middle"
                className="fill-gray-900 dark:fill-gray-100 text-xs font-semibold pointer-events-none"
              >
                {room.name}
              </text>
              <text
                x={room.x + room.width / 2}
                y={room.y + room.height / 2 + 8}
                textAnchor="middle"
                className="fill-gray-700 dark:fill-gray-300 text-[10px] pointer-events-none"
              >
                수용인원: {room.capacity}명
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Room Reservation Dialog */}
      {selectedRoom && (
        <RoomReservationDialog
          room={selectedRoom}
          open={!!selectedRoom}
          onOpenChange={(open) => !open && setSelectedRoom(null)}
        />
      )}
    </div>
  )
}
