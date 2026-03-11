import { createClient } from '@supabase/supabase-js';

// ============================================================
// CONFIGURATION SUPABASE
// Remplacez ces valeurs par celles de votre projet Supabase
// Dashboard Supabase → Settings → API
// ============================================================
const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL || 'https://VOTRE-PROJET.supabase.co';
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY || 'VOTRE-CLE-PUBLIQUE';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,        // Garde la session après fermeture du navigateur
    detectSessionInUrl: false
  },
  realtime: {
    params: { eventsPerSecond: 10 }
  }
});

// ============================================================
// AUTH HELPERS
// ============================================================
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getCurrentUser() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  return profile ? { ...user, ...profile } : null;
}

// ============================================================
// CULTES (données de culte)
// ============================================================
export async function fetchAllCultes() {
  const { data, error } = await supabase
    .from('cultes')
    .select('*')
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function fetchChurchCultes(church) {
  const { data, error } = await supabase
    .from('cultes')
    .select('*')
    .eq('church', church)
    .order('created_at', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function upsertCulte(culte) {
  const { data, error } = await supabase
    .from('cultes')
    .upsert(culte, { onConflict: 'church,month,sunday_num' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCulte(id) {
  const { error } = await supabase.from('cultes').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================
// RESOURCES (documents partagés)
// ============================================================
export async function fetchResources() {
  const { data, error } = await supabase
    .from('resources')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function insertResource(resource) {
  const { data, error } = await supabase
    .from('resources')
    .insert(resource)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteResource(id) {
  const { error } = await supabase.from('resources').delete().eq('id', id);
  if (error) throw error;
}

// ============================================================
// REALTIME SUBSCRIPTIONS
// ============================================================
export function subscribeToCultes(callback) {
  return supabase
    .channel('cultes-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'cultes' }, callback)
    .subscribe();
}

export function subscribeToResources(callback) {
  return supabase
    .channel('resources-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'resources' }, callback)
    .subscribe();
}
