-- ============================================================================
-- BIOWANKA MVP - ESQUEMA SQL PARA SUPABASE (PostgreSQL)
-- Pega este script en: Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ============================================================================

-- 1. Tabla de avistamientos y plantas registradas por la comunidad
CREATE TABLE IF NOT EXISTS public.plant_sightings (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  scientific_name TEXT DEFAULT 'Especie registrada por la comunidad',
  description TEXT,
  location TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  photo_url TEXT,
  user_email TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de perfiles, cuentas y ranking de exploradores
CREATE TABLE IF NOT EXISTS public.explorer_profiles (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  school TEXT DEFAULT 'Huancayo, Junín',
  city TEXT DEFAULT 'Huancayo, Junín',
  avatar_url TEXT DEFAULT '/assets/avatar-default.svg',
  role TEXT DEFAULT 'user',
  password TEXT DEFAULT '',
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 0,
  level_name TEXT DEFAULT 'Semilla Dormida',
  known_plants_count INTEGER DEFAULT 0,
  completed_missions_count INTEGER DEFAULT 0,
  discovered_plant_ids JSONB DEFAULT '[]'::jsonb,
  completed_objectives JSONB DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Si ya habías creado explorer_profiles antes, asegura todas las columnas nuevas:
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS city TEXT DEFAULT 'Huancayo, Junín';
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS avatar_url TEXT DEFAULT '/assets/avatar-default.svg';
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user';
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS password TEXT DEFAULT '';
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS level_name TEXT DEFAULT 'Semilla Dormida';
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS completed_missions_count INTEGER DEFAULT 0;
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS discovered_plant_ids JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.explorer_profiles ADD COLUMN IF NOT EXISTS completed_objectives JSONB DEFAULT '{}'::jsonb;

-- 3. Tabla de solicitudes de curaduría botánica (Nuevo Mapeo + Aprobación Admin)
CREATE TABLE IF NOT EXISTS public.plant_requests (
  id TEXT PRIMARY KEY,
  request_type TEXT NOT NULL DEFAULT 'new_plant',
  mission_category TEXT NOT NULL DEFAULT 'mapeo',
  name TEXT NOT NULL,
  scientific_name TEXT DEFAULT 'Especie por confirmar',
  description TEXT,
  zone_reference TEXT,
  traditional_uses TEXT,
  location TEXT,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  points INTEGER DEFAULT 40,
  photo_url TEXT,
  submitted_by_name TEXT,
  submitted_by_email TEXT,
  discovered_by TEXT,
  discovered_by_institution TEXT,
  status TEXT DEFAULT 'pending',
  assigned_inspector TEXT,
  assigned_at TEXT,
  botanical_family TEXT,
  assigned_qr_code TEXT,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Habilitar Row Level Security (RLS)
ALTER TABLE public.plant_sightings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.explorer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plant_requests ENABLE ROW LEVEL SECURITY;

-- 5. Políticas públicas para el MVP (permite leer y escribir desde el cliente con ANON KEY)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'plant_sightings' AND policyname = 'Lectura pública de plantas') THEN
    CREATE POLICY "Lectura pública de plantas" ON public.plant_sightings FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'plant_sightings' AND policyname = 'Registro público de plantas') THEN
    CREATE POLICY "Registro público de plantas" ON public.plant_sightings FOR INSERT WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'explorer_profiles' AND policyname = 'Lectura pública de ranking') THEN
    CREATE POLICY "Lectura pública de ranking" ON public.explorer_profiles FOR SELECT USING (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'explorer_profiles' AND policyname = 'Actualización pública de perfil MVP') THEN
    CREATE POLICY "Actualización pública de perfil MVP" ON public.explorer_profiles FOR ALL USING (true) WITH CHECK (true);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'plant_requests' AND policyname = 'Gestión pública de solicitudes MVP') THEN
    CREATE POLICY "Gestión pública de solicitudes MVP" ON public.plant_requests FOR ALL USING (true) WITH CHECK (true);
  END IF;
END $$;
