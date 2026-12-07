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

-- 2. Tabla de perfiles y ranking de exploradores (opcional para leaderboard en la nube)
CREATE TABLE IF NOT EXISTS public.explorer_profiles (
  email TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  school TEXT DEFAULT 'Huancayo, Junín',
  points INTEGER DEFAULT 0,
  level INTEGER DEFAULT 1,
  known_plants_count INTEGER DEFAULT 0,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Habilitar Row Level Security (RLS)
ALTER TABLE public.plant_sightings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.explorer_profiles ENABLE ROW LEVEL SECURITY;

-- 4. Políticas públicas para el MVP (permite leer y registrar desde el cliente con ANON KEY)
CREATE POLICY "Lectura pública de plantas"
  ON public.plant_sightings
  FOR SELECT
  USING (true);

CREATE POLICY "Registro público de plantas"
  ON public.plant_sightings
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Lectura pública de ranking"
  ON public.explorer_profiles
  FOR SELECT
  USING (true);

CREATE POLICY "Actualización pública de perfil MVP"
  ON public.explorer_profiles
  FOR ALL
  USING (true)
  WITH CHECK (true);
