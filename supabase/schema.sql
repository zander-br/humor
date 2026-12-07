-- ============================================
-- Humor App – Supabase Schema
-- Execute este arquivo no SQL Editor do Supabase
-- ============================================

-- Habilita a extensão de UUID (geralmente já habilitada)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- Tabela: mood_entries
-- ============================================
CREATE TABLE public.mood_entries (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date        DATE        NOT NULL,
  answers     JSONB       NOT NULL,
  score       INTEGER     NOT NULL CHECK (score >= 0 AND score <= 100),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, date)
);

-- Index para buscas por usuário + data
CREATE INDEX mood_entries_user_date_idx ON public.mood_entries(user_id, date DESC);

-- ============================================
-- Auto-update do campo updated_at
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_mood_entries_updated_at
  BEFORE UPDATE ON public.mood_entries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- Row Level Security (RLS)
-- ============================================
ALTER TABLE public.mood_entries ENABLE ROW LEVEL SECURITY;

-- Usuários só podem VER seus próprios registros
CREATE POLICY "Users can view their own entries"
  ON public.mood_entries
  FOR SELECT
  USING (auth.uid() = user_id);

-- Usuários só podem INSERIR seus próprios registros
CREATE POLICY "Users can insert their own entries"
  ON public.mood_entries
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Usuários só podem ATUALIZAR seus próprios registros
CREATE POLICY "Users can update their own entries"
  ON public.mood_entries
  FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Usuários só podem DELETAR seus próprios registros
CREATE POLICY "Users can delete their own entries"
  ON public.mood_entries
  FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- Conceder permissões ao role anon e authenticated
-- ============================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.mood_entries TO authenticated;
