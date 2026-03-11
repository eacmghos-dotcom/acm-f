import { useState, useEffect, useCallback } from 'react';
import {
  fetchAllCultes, fetchChurchCultes, upsertCulte,
  fetchResources, insertResource, deleteResource,
  subscribeToCultes, subscribeToResources
} from '../lib/supabase';

// ============================================================
// useCultes — fetches and subscribes to culte data
// ============================================================
export function useCultes(church = null) {
  const [cultes, setCultes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = church ? await fetchChurchCultes(church) : await fetchAllCultes();
      setCultes(normalizeCultes(data));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [church]);

  useEffect(() => {
    load();
    // Real-time: reload on any change to cultes table
    const sub = subscribeToCultes(() => load());
    return () => sub.unsubscribe();
  }, [load]);

  const saveCulte = async (culteData) => {
    const normalized = denormalizeCulte(culteData);
    const saved = await upsertCulte(normalized);
    // Optimistic update
    setCultes(prev => {
      const idx = prev.findIndex(c => c.church === saved.church && c.month === saved.month && c.sunday_num === saved.sunday_num);
      const norm = normalizeCulte(saved);
      return idx >= 0 ? prev.map((c, i) => i === idx ? norm : c) : [...prev, norm];
    });
    return saved;
  };

  return { cultes, loading, error, saveCulte, reload: load };
}

// ============================================================
// useResources — fetches and subscribes to resources
// ============================================================
export function useResources() {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const data = await fetchResources();
      setResources(data);
    } catch (err) {
      console.error('Error loading resources:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const sub = subscribeToResources(() => load());
    return () => sub.unsubscribe();
  }, [load]);

  const addResource = async (resourceData) => {
    const saved = await insertResource(resourceData);
    setResources(prev => [saved, ...prev]);
    return saved;
  };

  const removeResource = async (id) => {
    await deleteResource(id);
    setResources(prev => prev.filter(r => r.id !== id));
  };

  return { resources, loading, addResource, removeResource };
}

// ============================================================
// Data normalization: DB column names ↔ app field names
// ============================================================
const DB_TO_APP = {
  hommes: 'Hommes', femmes: 'Femmes', enfants: 'Enfants', ecodim: 'Ecodim',
  total: 'Total', visiteurs: 'Visiteurs',
  actions_evang: 'Actions Evang.', nbre_decisions: 'Nbre de décisions',
  baptises_recenses: 'Baptisés recensés', participants_ste_cene: 'Participants Ste Cène',
  nouveaux_baptises: 'Nouveaux Baptisés', nouveaux_mariages: 'Nouveaux mariages',
  nouvelles_naissances: 'Nouvelles naissances', enfants_presentes: 'Enfants présentés',
  deces: 'Décès', sous_discipline: 'Sous discipline',
  dimes: 'Dîmes', offrandes_ordinaires: 'Offrandes ordinaires',
  actions_de_grace: 'Actions de grâce', offrandes_speciales: 'Offrandes spéciales',
  presence_au_poste: 'Présence au Poste'
};

const APP_TO_DB = Object.fromEntries(Object.entries(DB_TO_APP).map(([k, v]) => [v, k]));

function normalizeCulte(row) {
  const result = { id: row.id, church: row.church, month: row.month, sunday_num: row.sunday_num, date: row.date };
  Object.entries(DB_TO_APP).forEach(([db, app]) => { result[app] = row[db] ?? null; });
  return result;
}

function normalizeCultes(rows) { return rows.map(normalizeCulte); }

function denormalizeCulte(obj) {
  const result = { church: obj.church, month: obj.month, sunday_num: obj.sunday_num, date: obj.date };
  if (obj.id) result.id = obj.id;
  Object.entries(APP_TO_DB).forEach(([app, db]) => { result[db] = obj[app] ?? null; });
  return result;
}
