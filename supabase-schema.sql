-- ─────────────────────────────────────────────────────────────
-- SY Tristate Rideshare — Supabase Schema
-- Run this entire file in Supabase → SQL Editor → Run
-- ─────────────────────────────────────────────────────────────

-- Events table
CREATE TABLE IF NOT EXISTS events (
  id          BIGSERIAL PRIMARY KEY,
  name        TEXT NOT NULL,
  date        TEXT NOT NULL,
  icon        TEXT DEFAULT '🌸',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Rides table
CREATE TABLE IF NOT EXISTS rides (
  id           BIGSERIAL PRIMARY KEY,
  event_id     BIGINT REFERENCES events(id) ON DELETE CASCADE,
  event_name   TEXT,
  type         TEXT CHECK (type IN ('driver', 'rider')) NOT NULL,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  location     TEXT NOT NULL,
  date         DATE,
  time         TIME,
  seats        TEXT DEFAULT '1',
  notes        TEXT DEFAULT '',
  status       TEXT CHECK (status IN ('open', 'matched')) DEFAULT 'open',
  matched_with TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- Allow public read/write (no auth needed — app uses PIN for admin)
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE rides  ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read events"  ON events FOR SELECT USING (true);
CREATE POLICY "Public insert events" ON events FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update events" ON events FOR UPDATE USING (true);
CREATE POLICY "Public delete events" ON events FOR DELETE USING (true);

CREATE POLICY "Public read rides"   ON rides FOR SELECT USING (true);
CREATE POLICY "Public insert rides" ON rides FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update rides" ON rides FOR UPDATE USING (true);
CREATE POLICY "Public delete rides" ON rides FOR DELETE USING (true);

-- Seed sample events (optional — delete if you want a clean start)
-- Dates are ISO format (YYYY-MM-DD) to match the in-app calendar picker
INSERT INTO events (name, date, icon) VALUES
  ('Shri Adi Shakti Puja', '2026-06-15', '🌸'),
  ('Guru Puja', '2026-07-13', '🪷'),
  ('Weekly Collective', '2026-06-21', '🙏');
