-- ============================================================
-- EACMG — Région Haut-Ogooué Sud
-- Création des comptes utilisateurs — VERSION CORRIGÉE
-- Méthode : insertion directe dans auth.users (SQL pur)
-- Aucun appel API externe requis
-- ============================================================
-- INSTRUCTIONS :
--   1. Copiez tout ce script dans Supabase → SQL Editor
--   2. Cliquez "Run"
--   3. Vous verrez la liste des comptes créés en résultat
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ============================================================
-- FONCTION UTILITAIRE TEMPORAIRE
-- ============================================================
CREATE OR REPLACE FUNCTION create_eacmg_user(
  p_email     TEXT,
  p_password  TEXT,
  p_name      TEXT,
  p_role      TEXT,
  p_church    TEXT DEFAULT NULL,
  p_username  TEXT DEFAULT NULL
)
RETURNS TEXT AS $$
DECLARE
  v_uid UUID;
  v_username TEXT;
BEGIN
  v_username := COALESCE(p_username, split_part(p_email, '@', 1));

  -- Si l'email existe déjà, récupérer l'UUID et mettre à jour le profil
  IF EXISTS (SELECT 1 FROM auth.users WHERE email = p_email) THEN
    SELECT id INTO v_uid FROM auth.users WHERE email = p_email;
    INSERT INTO public.profiles (id, username, role, church, name)
    VALUES (v_uid, v_username, p_role, p_church, p_name)
    ON CONFLICT (id) DO NOTHING;
    RETURN 'EXISTANT: ' || p_email;
  END IF;

  v_uid := gen_random_uuid();

  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data,
    aud, role,
    confirmation_token, recovery_token,
    email_change_token_new, email_change
  ) VALUES (
    v_uid,
    '00000000-0000-0000-0000-000000000000',
    p_email,
    crypt(p_password, gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('name', p_name),
    'authenticated', 'authenticated',
    '', '', '', ''
  );

  INSERT INTO public.profiles (id, username, role, church, name)
  VALUES (v_uid, v_username, p_role, p_church, p_name)
  ON CONFLICT (id) DO NOTHING;

  RETURN 'CRÉÉ: ' || p_email;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- CRÉATION DES COMPTES
-- ============================================================

SELECT create_eacmg_user('eacmghos@gmail.com',         'Admin@EACMG2025!',   'Superviseur EACMG-HOS',  'supervisor', NULL,            'eacmghos');
SELECT create_eacmg_user('superviseur@eacmg-hos.org',  'Superviseur@2025!',  'Superviseur Régional',   'supervisor', NULL,            'superviseur');
SELECT create_eacmg_user('bakoumba@eacmg-hos.org',     'Eglise@2025!',       'Église de Bakoumba',     'church',     'Bakoumba',      'bakoumba');
SELECT create_eacmg_user('jerusalem@eacmg-hos.org',    'Eglise@2025!',       'Église Jérusalem',       'church',     'Jerusalem',     'jerusalem');
SELECT create_eacmg_user('leyima@eacmg-hos.org',       'Eglise@2025!',       'Église Léyima',          'church',     'Leyima',        'leyima');
SELECT create_eacmg_user('moandacentre@eacmg-hos.org', 'Eglise@2025!',       'Église Moanda Centre',   'church',     'Moanda Centre', 'moandacentre');
SELECT create_eacmg_user('mounana@eacmg-hos.org',      'Eglise@2025!',       'Église Mounana',         'church',     'Mounana',       'mounana');
SELECT create_eacmg_user('sucaf@eacmg-hos.org',        'Eglise@2025!',       'Église Bethel SUCAF',    'church',     'Bethel SUCAF',  'sucaf');
SELECT create_eacmg_user('idembemoanda@eacmg-hos.org', 'Eglise@2025!',       'Église Idem Moanda',     'church',     'Idem Moanda',   'idembemoanda');
SELECT create_eacmg_user('moanda3@eacmg-hos.org',      'Eglise@2025!',       'Église Moanda 3',        'church',     'Moanda 3',      'moanda3');
SELECT create_eacmg_user('sotraho@eacmg-hos.org',      'Eglise@2025!',       'Église Sotraho',         'church',     'Sotraho',       'sotraho');

-- Nettoyage
DROP FUNCTION IF EXISTS create_eacmg_user(TEXT, TEXT, TEXT, TEXT, TEXT, TEXT);

-- ============================================================
-- VÉRIFICATION — vous devez voir 11 lignes
-- ============================================================
SELECT
  p.name       AS "Nom",
  p.role       AS "Rôle",
  COALESCE(p.church, '—') AS "Église",
  u.email      AS "Email"
FROM public.profiles p
JOIN auth.users u ON u.id = p.id
ORDER BY CASE p.role WHEN 'supervisor' THEN 0 ELSE 1 END, p.name;
