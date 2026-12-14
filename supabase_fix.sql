-- ============================================================
-- FIX: Jalankan ini dulu di SQL Editor Supabase
-- ============================================================

-- 1. Drop trigger lama yang error
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- 2. Buat ulang tabel user_profiles kalau belum ada
CREATE TABLE IF NOT EXISTS user_profiles (
  id         UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email      TEXT,
  role       TEXT DEFAULT 'user',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Enable RLS
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

-- 4. Policy: semua bisa baca
DROP POLICY IF EXISTS "Users see own profile" ON user_profiles;
DROP POLICY IF EXISTS "Admin sees all profiles" ON user_profiles;
DROP POLICY IF EXISTS "Public read user_profiles" ON user_profiles;

CREATE POLICY "Public read user_profiles"
  ON user_profiles FOR SELECT USING (true);

CREATE POLICY "Users manage own profile"
  ON user_profiles FOR ALL
  USING (auth.uid() = id);

-- 5. Buat ulang trigger yang lebih robust
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, role)
  VALUES (NEW.id, NEW.email, 'user')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- 6. Pastikan tabel lain ada juga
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

CREATE TABLE IF NOT EXISTS activity_log (
  id         BIGSERIAL PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  type       TEXT NOT NULL,
  message    TEXT NOT NULL,
  icon       TEXT DEFAULT 'info'
);

CREATE TABLE IF NOT EXISTS pump_events (
  id           BIGSERIAL PRIMARY KEY,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  status       TEXT NOT NULL,
  mode         TEXT,
  triggered_by TEXT DEFAULT 'auto'
);

-- RLS untuk tabel lain
ALTER TABLE sensor_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log   ENABLE ROW LEVEL SECURITY;
ALTER TABLE pump_events    ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read sensor_history"  ON sensor_history;
DROP POLICY IF EXISTS "Service insert sensor_history" ON sensor_history;
DROP POLICY IF EXISTS "Public read activity_log"    ON activity_log;
DROP POLICY IF EXISTS "Service insert activity_log" ON activity_log;
DROP POLICY IF EXISTS "Public read pump_events"     ON pump_events;
DROP POLICY IF EXISTS "Service insert pump_events"  ON pump_events;

CREATE POLICY "Public read sensor_history"   ON sensor_history FOR SELECT USING (true);
CREATE POLICY "Service insert sensor_history" ON sensor_history FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read activity_log"     ON activity_log   FOR SELECT USING (true);
CREATE POLICY "Service insert activity_log"  ON activity_log   FOR INSERT WITH CHECK (true);
CREATE POLICY "Public read pump_events"      ON pump_events    FOR SELECT USING (true);
CREATE POLICY "Service insert pump_events"   ON pump_events    FOR INSERT WITH CHECK (true);
