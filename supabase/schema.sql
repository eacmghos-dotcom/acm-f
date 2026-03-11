-- ============================================================
-- ACM GABON — Schéma de base de données Supabase
-- À exécuter dans l'éditeur SQL de Supabase
-- ============================================================

-- Extension UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLE: users (comptes des églises)
-- Gérée par Supabase Auth + cette table de profils
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username    TEXT UNIQUE NOT NULL,
  role        TEXT NOT NULL CHECK (role IN ('supervisor', 'church')),
  church      TEXT,          -- NULL pour le superviseur
  name        TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE: cultes (données de chaque dimanche)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.cultes (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  church                TEXT NOT NULL,
  month                 TEXT NOT NULL,
  sunday_num            INTEGER NOT NULL CHECK (sunday_num BETWEEN 1 AND 5),
  date                  TEXT,

  -- Fréquentation
  hommes                INTEGER,
  femmes                INTEGER,
  enfants               INTEGER,
  ecodim                INTEGER,
  total                 INTEGER,
  visiteurs             INTEGER,

  -- Vie spirituelle
  actions_evang         INTEGER,
  nbre_decisions        INTEGER,
  baptises_recenses     INTEGER,
  participants_ste_cene INTEGER,
  nouveaux_baptises     INTEGER,
  nouveaux_mariages     INTEGER,
  nouvelles_naissances  INTEGER,
  enfants_presentes     INTEGER,
  deces                 INTEGER,
  sous_discipline       INTEGER,

  -- Finances
  dimes                 INTEGER,
  offrandes_ordinaires  INTEGER,
  actions_de_grace      INTEGER,
  offrandes_speciales   INTEGER,

  -- Présence
  presence_au_poste     INTEGER,

  -- Métadonnées
  created_by            UUID REFERENCES auth.users(id),
  created_at            TIMESTAMPTZ DEFAULT NOW(),
  updated_at            TIMESTAMPTZ DEFAULT NOW(),

  -- Contrainte unicité : un seul enregistrement par église/mois/dimanche
  UNIQUE (church, month, sunday_num)
);

-- ============================================================
-- TABLE: resources (documents partagés par le superviseur)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.resources (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title      TEXT NOT NULL,
  type       TEXT NOT NULL CHECK (type IN ('Note','Procès-verbal','Calendrier','Annonce','Autre')),
  content    TEXT,
  date_label TEXT,
  author     TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TRIGGER: mise à jour automatique de updated_at
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER cultes_updated_at
  BEFORE UPDATE ON public.cultes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================

ALTER TABLE public.profiles  ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cultes     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resources  ENABLE ROW LEVEL SECURITY;

-- PROFILES: chacun peut lire son propre profil
CREATE POLICY "profiles_self_read"  ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_self_write" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- CULTES: lecture pour tous les utilisateurs authentifiés
CREATE POLICY "cultes_read_all" ON public.cultes
  FOR SELECT USING (auth.role() = 'authenticated');

-- CULTES: une église ne peut écrire QUE ses propres données
CREATE POLICY "cultes_insert_own" ON public.cultes
  FOR INSERT WITH CHECK (
    church = (SELECT church FROM public.profiles WHERE id = auth.uid())
    OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'supervisor'
  );

CREATE POLICY "cultes_update_own" ON public.cultes
  FOR UPDATE USING (
    church = (SELECT church FROM public.profiles WHERE id = auth.uid())
    OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'supervisor'
  );

CREATE POLICY "cultes_delete_supervisor" ON public.cultes
  FOR DELETE USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'supervisor'
  );

-- RESOURCES: lecture pour tous, écriture/suppression superviseur seulement
CREATE POLICY "resources_read_all" ON public.resources
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "resources_write_supervisor" ON public.resources
  FOR INSERT WITH CHECK (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'supervisor'
  );

CREATE POLICY "resources_delete_supervisor" ON public.resources
  FOR DELETE USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'supervisor'
  );

-- ============================================================
-- INDEX pour les performances
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_cultes_church   ON public.cultes(church);
CREATE INDEX IF NOT EXISTS idx_cultes_month    ON public.cultes(month);
CREATE INDEX IF NOT EXISTS idx_cultes_created  ON public.cultes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_resources_created ON public.resources(created_at DESC);

-- ============================================================
-- DONNÉES INITIALES (ressources de démarrage)
-- ============================================================
-- Note : les données de cultes historiques sont importées
-- séparément via le script seed_data.sql
INSERT INTO public.resources (title, type, content, date_label, author) VALUES
  ('Calendrier régional 2025-2026', 'Calendrier', 
   'Assemblée générale régionale : 15 novembre 2025
Retraite spirituelle : 10-12 janvier 2026
Journée missionnaire : 5 avril 2026
Conférence annuelle : 20-22 juin 2026',
   '01/09/2025', 'Superviseur Régional'),
  ('Rappel : remontée des statistiques', 'Annonce',
   'Toutes les églises sont priées de soumettre leurs données statistiques au plus tard le 5 de chaque mois pour le mois précédent. Merci pour votre collaboration.',
   '10/01/2026', 'Superviseur Régional')
ON CONFLICT DO NOTHING;
