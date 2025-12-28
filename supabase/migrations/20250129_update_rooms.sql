-- Migration to update rooms table with new room structure
-- Remove all existing rooms and add new ones

-- Delete all existing rooms and their reservations
DELETE FROM room_reservations;
DELETE FROM rooms;

-- Insert new rooms
-- 미디어창의실 1, 2
INSERT INTO rooms (id, name, floor) VALUES
  (gen_random_uuid(), '미디어창의실 1', 0),
  (gen_random_uuid(), '미디어창의실 2', 0);

-- 레인보우메이커스 세미나실 1, 2
INSERT INTO rooms (id, name, floor) VALUES
  (gen_random_uuid(), '레인보우메이커스 세미나실 1', 0),
  (gen_random_uuid(), '레인보우메이커스 세미나실 2', 0);

-- 스터디카페 좌석 1-17
INSERT INTO rooms (id, name, floor) VALUES
  (gen_random_uuid(), '스터디카페 좌석 1', 0),
  (gen_random_uuid(), '스터디카페 좌석 2', 0),
  (gen_random_uuid(), '스터디카페 좌석 3', 0),
  (gen_random_uuid(), '스터디카페 좌석 4', 0),
  (gen_random_uuid(), '스터디카페 좌석 5', 0),
  (gen_random_uuid(), '스터디카페 좌석 6', 0),
  (gen_random_uuid(), '스터디카페 좌석 7', 0),
  (gen_random_uuid(), '스터디카페 좌석 8', 0),
  (gen_random_uuid(), '스터디카페 좌석 9', 0),
  (gen_random_uuid(), '스터디카페 좌석 10', 0),
  (gen_random_uuid(), '스터디카페 좌석 11', 0),
  (gen_random_uuid(), '스터디카페 좌석 12', 0),
  (gen_random_uuid(), '스터디카페 좌석 13', 0),
  (gen_random_uuid(), '스터디카페 좌석 14', 0),
  (gen_random_uuid(), '스터디카페 좌석 15', 0),
  (gen_random_uuid(), '스터디카페 좌석 16', 0),
  (gen_random_uuid(), '스터디카페 좌석 17', 0);
