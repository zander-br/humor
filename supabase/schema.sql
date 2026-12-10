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

-- service_role: usado pelas API routes do servidor (bypassa RLS, mas ainda
-- precisa de GRANT explícito em tabelas criadas após o setup inicial)
GRANT ALL ON public.mood_entries TO service_role;

-- ============================================
-- Tabela: share_tokens
-- Tokens de compartilhamento para profissionais
-- ============================================
CREATE TABLE public.share_tokens (
  id          UUID        DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID        NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  token       UUID        DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  user_name   TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)  -- apenas um token ativo por usuário
);

-- Index para busca por token (usado na página pública)
CREATE INDEX share_tokens_token_idx ON public.share_tokens(token);

-- ============================================
-- RLS para share_tokens
-- ============================================
ALTER TABLE public.share_tokens ENABLE ROW LEVEL SECURITY;

-- Usuários autenticados gerenciam apenas o próprio token
CREATE POLICY "Users manage their own share token"
  ON public.share_tokens
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- service_role: usado pelas API routes do servidor (bypassa RLS, mas ainda
-- precisa de GRANT explícito em tabelas criadas após o setup inicial do projeto)
GRANT ALL ON public.share_tokens TO service_role;

-- authenticated: usuários logados gerenciam o próprio token via RLS
GRANT ALL ON public.share_tokens TO authenticated;
