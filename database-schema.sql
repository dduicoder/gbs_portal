-- Run this in your Supabase SQL Editor

-- Create rooms table
CREATE TABLE rooms (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  floor INTEGER NOT NULL,
  room_type TEXT NOT NULL CHECK (room_type IN ('classroom', 'teacher_room', 'special')),
  capacity INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Create room_reservations table
CREATE TABLE room_reservations (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  user_email TEXT NOT NULL,
  reservation_date DATE NOT NULL,
  period TEXT NOT NULL CHECK (period IN ('self_study_1', 'self_study_2', 'self_study_3', 'extension_1', 'extension_2')),
  purpose TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()),
  CONSTRAINT no_overlap UNIQUE (room_id, reservation_date, period)
);

-- Create teacher_presence table (for showing which teachers are present)
CREATE TABLE teacher_presence (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id UUID REFERENCES rooms(id) ON DELETE CASCADE,
  teacher_name TEXT NOT NULL,
  is_present BOOLEAN DEFAULT false,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW())
);

-- Enable Row Level Security
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE room_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE teacher_presence ENABLE ROW LEVEL SECURITY;

-- Create policies for rooms (everyone can read)
CREATE POLICY "Anyone can read rooms" ON rooms
  FOR SELECT USING (true);

-- Create policies for room_reservations
CREATE POLICY "Anyone can read reservations" ON room_reservations
  FOR SELECT USING (true);

CREATE POLICY "Authenticated users can create reservations" ON room_reservations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reservations" ON room_reservations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reservations" ON room_reservations
  FOR DELETE USING (auth.uid() = user_id);

-- Create policies for teacher_presence
CREATE POLICY "Anyone can read teacher presence" ON teacher_presence
  FOR SELECT USING (true);

-- Insert sample rooms with matching UUIDs from frontend
INSERT INTO rooms (id, name, floor, room_type, capacity) VALUES
  -- Floor 1
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11', '과학실', 1, 'special', 30),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12', '컴퓨터실', 1, 'special', 35),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13', '교무실 A', 1, 'teacher_room', 10),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14', '1-1 교실', 1, 'classroom', 40),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15', '1-2 교실', 1, 'classroom', 40),
  -- Floor 2
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a21', '미술실', 2, 'special', 25),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a22', '음악실', 2, 'special', 20),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a23', '교무실 B', 2, 'teacher_room', 10),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a24', '2-1 교실', 2, 'classroom', 40),
  ('a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a25', '2-2 교실', 2, 'classroom', 40);
