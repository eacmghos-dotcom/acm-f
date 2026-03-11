-- ============================================================
-- ACM GABON — Fonctions d'administration (à exécuter dans Supabase SQL Editor)
-- Permet au superviseur de créer/gérer les comptes utilisateurs
-- sans passer par le tableau de bord Supabase.
-- ============================================================

-- ============================================================
-- 1. LISTER LES UTILISATEURS (superviseur seulement)
-- ============================================================
CREATE OR REPLACE FUNCTION public.admin_list_users()
RETURNS TABLE (
  id         UUID,
  username   TEXT,
  name       TEXT,
  role       TEXT,
  church     TEXT,
  created_at TIMESTAMPTZ,
  disabled   BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  -- Vérifier que l'appelant est superviseur
  IF (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()) != 'supervisor' THEN
    RAISE EXCEPTION 'Accès refusé — superviseur requis';
  END IF;

  RETURN QUERY
    SELECT
      p.id,
      p.username,
      p.name,
      p.role,
      p.church,
      p.created_at,
      COALESCE(u.banned_until > NOW(), FALSE) AS disabled
    FROM public.profiles p
    LEFT JOIN auth.users u ON u.id = p.id
    ORDER BY
      CASE p.role WHEN 'supervisor' THEN 0 ELSE 1 END,
      p.name;
END;
$$;

-- ============================================================
-- 2. CRÉER UN UTILISATEUR (superviseur seulement)
-- Crée le compte Auth + le profil en une seule transaction
-- ============================================================
CREATE OR REPLACE FUNCTION public.admin_create_user(
  p_email     TEXT,
  p_password  TEXT,
  p_name      TEXT,
  p_role      TEXT,
  p_church    TEXT DEFAULT NULL,
  p_username  TEXT DEFAULT NULL
)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_user_id UUID;
  v_username TEXT;
BEGIN
  -- Vérifier superviseur
  IF (SELECT pr.role FROM public.profiles pr WHERE pr.id = auth.uid()) != 'supervisor' THEN
    RAISE EXCEPTION 'Accès refusé — superviseur requis';
  END IF;

  -- Valider le rôle
  IF p_role NOT IN ('supervisor', 'church') THEN
    RAISE EXCEPTION 'Rôle invalide : %', p_role;
  END IF;

  -- Username = email si non fourni
  v_username := COALESCE(p_username, p_email);

  -- Créer le compte dans auth.users
  INSERT INTO auth.users (
    id, instance_id, email, encrypted_password,
    email_confirmed_at, created_at, updated_at,
    raw_app_meta_data, raw_user_meta_data,
    aud, role, confirmation_token, recovery_token,
    email_change_token_new, email_change
  )
  VALUES (
    gen_random_uuid(),
    '00000000-0000-0000-0000-000000000000',
    p_email,
    crypt(p_password, gen_salt('bf')),
    NOW(), NOW(), NOW(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('name', p_name),
    'authenticated', 'authenticated',
    '', '', '', ''
  )
  RETURNING id INTO v_user_id;

  -- Créer le profil
  INSERT INTO public.profiles (id, username, role, church, name)
  VALUES (v_user_id, v_username, p_role, p_church, p_name);

  RETURN json_build_object(
    'id', v_user_id,
    'email', p_email,
    'name', p_name,
    'role', p_role,
    'church', p_church
  );
END;
$$;

-- ============================================================
-- 3. DÉSACTIVER / RÉACTIVER UN UTILISATEUR
-- ============================================================
CREATE OR REPLACE FUNCTION public.admin_toggle_user(
  p_user_id UUID,
  p_disabled BOOLEAN
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF (SELECT pr.role FROM public.profiles pr WHERE pr.id = auth.uid()) != 'supervisor' THEN
    RAISE EXCEPTION 'Accès refusé — superviseur requis';
  END IF;

  -- Interdire de se désactiver soi-même
  IF p_user_id = auth.uid() THEN
    RAISE EXCEPTION 'Vous ne pouvez pas désactiver votre propre compte';
  END IF;

  UPDATE auth.users
  SET banned_until = CASE WHEN p_disabled THEN '2099-01-01'::TIMESTAMPTZ ELSE NULL END
  WHERE id = p_user_id;
END;
$$;

-- ============================================================
-- 4. RÉINITIALISER LE MOT DE PASSE D'UN UTILISATEUR
-- ============================================================
CREATE OR REPLACE FUNCTION public.admin_reset_password(
  p_user_id     UUID,
  p_new_password TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF (SELECT pr.role FROM public.profiles pr WHERE pr.id = auth.uid()) != 'supervisor' THEN
    RAISE EXCEPTION 'Accès refusé — superviseur requis';
  END IF;

  IF length(p_new_password) < 8 THEN
    RAISE EXCEPTION 'Mot de passe trop court (minimum 8 caractères)';
  END IF;

  UPDATE auth.users
  SET
    encrypted_password = crypt(p_new_password, gen_salt('bf')),
    updated_at = NOW()
  WHERE id = p_user_id;
END;
$$;

-- ============================================================
-- 5. AUTORISER LES SUPERVISEURS À LIRE TOUS LES PROFILS
-- (nécessaire pour la liste des utilisateurs)
-- ============================================================
DROP POLICY IF EXISTS "profiles_supervisor_read_all" ON public.profiles;
CREATE POLICY "profiles_supervisor_read_all" ON public.profiles
  FOR SELECT
  USING (
    auth.uid() = id
    OR (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'supervisor'
  );

-- Remplacer l'ancienne policy de lecture
DROP POLICY IF EXISTS "profiles_self_read" ON public.profiles;

-- ============================================================
-- 6. DONNER LES PERMISSIONS D'EXÉCUTION AUX UTILISATEURS AUTH
-- ============================================================
GRANT EXECUTE ON FUNCTION public.admin_list_users()    TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_create_user(TEXT,TEXT,TEXT,TEXT,TEXT,TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_toggle_user(UUID,BOOLEAN) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_reset_password(UUID,TEXT) TO authenticated;

-- ============================================================
-- VÉRIFICATION FINALE
-- ============================================================
DO $$
BEGIN
  RAISE NOTICE '✅ Fonctions admin créées avec succès :';
  RAISE NOTICE '   - admin_list_users()';
  RAISE NOTICE '   - admin_create_user(...)';
  RAISE NOTICE '   - admin_toggle_user(...)';
  RAISE NOTICE '   - admin_reset_password(...)';
END $$;
