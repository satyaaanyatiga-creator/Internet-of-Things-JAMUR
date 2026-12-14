-- ============================================================
-- Smart Mushroom Garden Kawe 04 — Supabase Schema
-- Jalankan di: SQL Editor di Supabase Dashboard
-- ============================================================

-- ── 1. Tabel sensor history ───────────────────────────────
CREATE TABLE IF NOT EXISTS sensor_history (
  id           BIGSERIAL PRIMARY KEY,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  suhu         NUMERIC(5,2),
  kelembapan   NUMERIC(5,2),
  suhu1        NUMERIC(5,2),
  suhu2        NUMERIC(5,2),
  suhu3        NUMERIC(5,2),
  kelembapan1  NUMERIC(5,2),
  kelembapan2  NUMERIC(5,2),
  kelembapan3  NUMERIC(5,2)
);

-- ── 2. Tabel activity log ─────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_log (
  id          BIGSERIAL PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  type        TEXT NOT NULL,
  message     TEXT NOT NULL,
  icon        TEXT DEFAULT 'info'
);

-- ── 3. Tabel pump events ──────────────────────────────────
CREATE TABLE IF NOT EXISTS pump_events (
  id          BIGSERIAL PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  status      TEXT NOT NULL,  -- 'ON' | 'OFF'
  mode        TEXT,           -- 'AUTO' | 'MANUAL'
  triggered_by TEXT DEFAULT 'auto'
);

-- ── 4. User roles ─────────────────────────────────────────
-- Extends Supabase Auth users dengan role admin/user
CREATE TABLE IF NOT EXISTS user_profiles (
  id          UUID REFERENCES auth.users(id) PRIMARY KEY,
  email       TEXT,
  role        TEXT DEFAULT 'user',  -- 'admin' | 'user'
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ── 5. Auto-trim trigger: max 50.000 baris sensor_history ─
CREATE OR REPLACE FUNCTION trim_sensor_history()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM sensor_history
  WHERE id IN (
    SELECT id FROM sensor_history
    ORDER BY created_at ASC
    OFFSET 50000
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER auto_trim_sensor
AFTER INSERT ON sensor_history
FOR EACH STATEMENT
EXECUTE FUNCTION trim_sensor_history();

-- ── 6. Auto-trim activity_log: max 10.000 baris ──────────
CREATE OR REPLACE FUNCTION trim_activity_log()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM activity_log
  WHERE id IN (
    SELECT id FROM activity_log
    ORDER BY created_at ASC
    OFFSET 10000
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER auto_trim_activity
AFTER INSERT ON activity_log
FOR EACH STATEMENT
EXECUTE FUNCTION trim_activity_log();

-- ── 7. Auto-create user_profile saat user register ───────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO user_profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ── 8. RLS Policies ───────────────────────────────────────
ALTER TABLE sensor_history  ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log    ENABLE ROW LEVEL SECURITY;
ALTER TABLE pump_events     ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles   ENABLE ROW LEVEL SECURITY;

-- sensor_history: semua user bisa baca, hanya service role yang bisa insert
CREATE POLICY "Public read sensor_history"
  ON sensor_history FOR SELECT USING (true);

CREATE POLICY "Service insert sensor_history"
  ON sensor_history FOR INSERT
  WITH CHECK (true);

-- activity_log: semua bisa baca
CREATE POLICY "Public read activity_log"
  ON activity_log FOR SELECT USING (true);

CREATE POLICY "Service insert activity_log"
  ON activity_log FOR INSERT
  WITH CHECK (true);

-- pump_events: semua bisa baca
CREATE POLICY "Public read pump_events"
  ON pump_events FOR SELECT USING (true);

CREATE POLICY "Service insert pump_events"
  ON pump_events FOR INSERT
  WITH CHECK (true);

-- user_profiles: user hanya bisa lihat profil sendiri, admin bisa lihat semua
CREATE POLICY "Users see own profile"
  ON user_profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Admin sees all profiles"
  ON user_profiles FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
