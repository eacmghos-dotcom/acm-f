import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

// ============================================================
// STYLES
// ============================================================
const S = {
  page: { padding: '16px 14px 24px', maxWidth: 700, margin: '0 auto' },
  section: { background: '#fff', borderRadius: 16, padding: 20, marginBottom: 16, boxShadow: '0 2px 12px rgba(0,30,60,0.08)' },
  sectionTitle: { fontSize: 15, fontWeight: 800, color: '#0d3b66', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 },
  label: { fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 6, display: 'block' },
  input: { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '10px 13px', fontSize: 14, color: '#1a202c', outline: 'none', marginBottom: 10, background: '#f8fafc' },
  select: { width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '10px 13px', fontSize: 14, color: '#1a202c', outline: 'none', marginBottom: 10, background: '#f8fafc' },
  btn: { padding: '11px 20px', borderRadius: 10, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 14 },
  btnPrimary: { background: 'linear-gradient(135deg,#0d3b66,#1a5276)', color: '#fff', width: '100%', padding: '13px', borderRadius: 12, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 15 },
  btnDanger: { background: '#fee2e2', color: '#dc2626', padding: '5px 10px', borderRadius: 7, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 12 },
  btnSuccess: { background: '#dcfce7', color: '#16a34a', padding: '5px 10px', borderRadius: 7, border: 'none', cursor: 'pointer', fontWeight: 700, fontSize: 12 },
  tag: { display: 'inline-block', padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700 },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '10px 0', borderBottom: '1px solid #f1f5f9' },
  error: { background: '#fee2e2', color: '#dc2626', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 12 },
  success: { background: '#dcfce7', color: '#16a34a', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 12 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 },
};

const CHURCHES_LIST = [
  'Bakoumba','Baya','Bethel SUCAF','Bidoungui','Bivoumi','Boumango','Diagamba',
  'Diende','Dioulou','Doungou','Doussala','Ebe','Ella','Iboundji',
  'Idem Moanda','Ingoumba','Jerusalem','Leyima','Lindou','Mabanda',
  'Mimbela','Moanda 1','Moanda 2','Moanda 3','Moanda Centre','Mounana',
  'Nzeng','Okondja','Omvanga','Pana','Poubara','Sotraho','Tsebe',
  'Autre (saisir manuellement)'
];

// ============================================================
// ADMIN PAGE
// ============================================================
export default function AdminPage({ user }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null); // {type:'success'|'error', text}
  const [creating, setCreating] = useState(false);
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'create'

  // Form state
  const [form, setForm] = useState({
    email: '', password: '', confirmPassword: '',
    name: '', role: 'church', church: '', churchCustom: ''
  });

  // ---- Load users ----
  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      // Supervisors can read all profiles via admin function
      const { data, error } = await supabase.rpc('admin_list_users');
      if (error) throw error;
      setUsers(data || []);
    } catch (e) {
      // Fallback: read profiles table directly
      try {
        const { data, error2 } = await supabase.from('profiles').select('*').order('created_at', { ascending: true });
        if (error2) throw error2;
        setUsers(data || []);
      } catch (e2) {
        setMsg({ type: 'error', text: 'Impossible de charger la liste des utilisateurs.' });
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  // ---- Create user ----
  const handleCreate = async (e) => {
    e.preventDefault();
    setMsg(null);

    const church = form.church === 'Autre (saisir manuellement)' ? form.churchCustom.trim() : form.church;
    const email = form.email.trim().toLowerCase();

    // Validations
    if (!email || !form.password || !form.name) return setMsg({ type: 'error', text: 'Veuillez remplir tous les champs obligatoires.' });
    if (form.password !== form.confirmPassword) return setMsg({ type: 'error', text: 'Les mots de passe ne correspondent pas.' });
    if (form.password.length < 8) return setMsg({ type: 'error', text: 'Le mot de passe doit contenir au moins 8 caractères.' });
    if (form.role === 'church' && !church) return setMsg({ type: 'error', text: 'Veuillez sélectionner une église.' });

    setCreating(true);
    try {
      const { data, error } = await supabase.rpc('admin_create_user', {
        p_email: email,
        p_password: form.password,
        p_name: form.name.trim(),
        p_role: form.role,
        p_church: form.role === 'church' ? church : null,
        p_username: email,
      });
      if (error) throw error;
      setMsg({ type: 'success', text: `✅ Compte créé avec succès pour ${form.name} (${email})` });
      setForm({ email: '', password: '', confirmPassword: '', name: '', role: 'church', church: '', churchCustom: '' });
      setActiveTab('users');
      loadUsers();
    } catch (err) {
      const txt = err.message?.includes('already registered') || err.message?.includes('already exists')
        ? 'Un compte avec cet email existe déjà.'
        : err.message || 'Erreur lors de la création du compte.';
      setMsg({ type: 'error', text: txt });
    }
    setCreating(false);
  };

  // ---- Toggle user status ----
  const toggleStatus = async (u) => {
    try {
      const { error } = await supabase.rpc('admin_toggle_user', { p_user_id: u.id, p_disabled: !u.disabled });
      if (error) throw error;
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, disabled: !u.disabled } : x));
      setMsg({ type: 'success', text: `Compte ${u.name} ${u.disabled ? 'réactivé' : 'désactivé'}.` });
    } catch (err) {
      setMsg({ type: 'error', text: 'Erreur : ' + err.message });
    }
  };

  // ---- Reset password ----
  const resetPassword = async (u) => {
    const np = window.prompt(`Nouveau mot de passe pour ${u.name} (min. 8 caractères) :`);
    if (!np) return;
    if (np.length < 8) return setMsg({ type: 'error', text: 'Mot de passe trop court (min. 8 caractères).' });
    try {
      const { error } = await supabase.rpc('admin_reset_password', { p_user_id: u.id, p_new_password: np });
      if (error) throw error;
      setMsg({ type: 'success', text: `✅ Mot de passe réinitialisé pour ${u.name}.` });
    } catch (err) {
      setMsg({ type: 'error', text: 'Erreur : ' + err.message });
    }
  };

  const setField = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ marginBottom: 16 }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0d3b66', margin: 0 }}>⚙️ Administration</h2>
        <p style={{ fontSize: 12, color: '#64748b', marginTop: 4 }}>Gestion des comptes utilisateurs et des églises</p>
      </div>

      {/* Tab selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button style={{ ...S.btn, background: activeTab === 'users' ? '#0d3b66' : '#e2e8f0', color: activeTab === 'users' ? '#fff' : '#475569' }} onClick={() => setActiveTab('users')}>
          👥 Utilisateurs ({users.length})
        </button>
        <button style={{ ...S.btn, background: activeTab === 'create' ? '#0d3b66' : '#e2e8f0', color: activeTab === 'create' ? '#fff' : '#475569' }} onClick={() => setActiveTab('create')}>
          ➕ Créer un compte
        </button>
      </div>

      {/* Message */}
      {msg && (
        <div style={msg.type === 'error' ? S.error : S.success}>
          {msg.text}
          <span style={{ float: 'right', cursor: 'pointer', fontWeight: 700 }} onClick={() => setMsg(null)}>✕</span>
        </div>
      )}

      {/* ---- USERS LIST ---- */}
      {activeTab === 'users' && (
        <div style={S.section}>
          <div style={S.sectionTitle}>👥 Comptes enregistrés</div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: '#94a3b8' }}>⏳ Chargement...</div>
          ) : users.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px 0', color: '#94a3b8' }}>Aucun utilisateur trouvé.</div>
          ) : (
            users.map((u, i) => (
              <div key={u.id || i} style={{ ...S.row, flexWrap: 'wrap', gap: 8 }}>
                <div style={{ flex: 1, minWidth: 160 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: u.disabled ? '#94a3b8' : '#1a202c' }}>
                    {u.name}
                    {u.disabled && <span style={{ marginLeft: 6, fontSize: 10, color: '#e74c3c', fontWeight: 700 }}>DÉSACTIVÉ</span>}
                  </div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>{u.username || u.email}</div>
                  <div style={{ marginTop: 4, display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                    <span style={{ ...S.tag, background: u.role === 'supervisor' ? '#dbeafe' : '#f0fdf4', color: u.role === 'supervisor' ? '#1d4ed8' : '#15803d' }}>
                      {u.role === 'supervisor' ? '🔑 Superviseur' : '⛪ Église'}
                    </span>
                    {u.church && <span style={{ ...S.tag, background: '#fef9c3', color: '#854d0e' }}>{u.church}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                  <button style={S.btnSuccess} onClick={() => resetPassword(u)} title="Réinitialiser le mot de passe">🔑 MDP</button>
                  {u.id !== user.id && (
                    <button style={u.disabled ? S.btnSuccess : S.btnDanger} onClick={() => toggleStatus(u)}>
                      {u.disabled ? '✅ Réactiver' : '🚫 Désactiver'}
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ---- CREATE FORM ---- */}
      {activeTab === 'create' && (
        <div style={S.section}>
          <div style={S.sectionTitle}>➕ Créer un nouveau compte</div>
          <form onSubmit={handleCreate}>
            <div style={S.grid2}>
              <div>
                <label style={S.label}>Nom complet *</label>
                <input style={S.input} type="text" placeholder="Ex : Pasteur Jean Moussavou" value={form.name} onChange={e => setField('name', e.target.value)} required />
              </div>
              <div>
                <label style={S.label}>Rôle *</label>
                <select style={S.select} value={form.role} onChange={e => setField('role', e.target.value)}>
                  <option value="church">⛪ Église</option>
                  <option value="supervisor">🔑 Superviseur</option>
                </select>
              </div>
            </div>

            {form.role === 'church' && (
              <>
                <label style={S.label}>Église *</label>
                <select style={S.select} value={form.church} onChange={e => setField('church', e.target.value)} required>
                  <option value="">-- Sélectionner une église --</option>
                  {CHURCHES_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {form.church === 'Autre (saisir manuellement)' && (
                  <input style={S.input} type="text" placeholder="Nom de l'église" value={form.churchCustom} onChange={e => setField('churchCustom', e.target.value)} required />
                )}
              </>
            )}

            <label style={S.label}>Adresse email *</label>
            <input style={S.input} type="email" placeholder="email@exemple.com" value={form.email} onChange={e => setField('email', e.target.value)} required />

            <div style={S.grid2}>
              <div>
                <label style={S.label}>Mot de passe * (min. 8 car.)</label>
                <input style={S.input} type="password" placeholder="••••••••" value={form.password} onChange={e => setField('password', e.target.value)} required minLength={8} />
              </div>
              <div>
                <label style={S.label}>Confirmer le mot de passe *</label>
                <input style={S.input} type="password" placeholder="••••••••" value={form.confirmPassword} onChange={e => setField('confirmPassword', e.target.value)} required />
              </div>
            </div>

            <div style={{ background: '#fef9c3', border: '1px solid #fcd34d', borderRadius: 10, padding: '10px 13px', fontSize: 12, color: '#854d0e', marginBottom: 14 }}>
              💡 Le mot de passe doit être communiqué à l'utilisateur. Il pourra le changer depuis son profil. Choisissez un mot de passe sécurisé (lettres + chiffres + majuscules).
            </div>

            <button type="submit" style={S.btnPrimary} disabled={creating}>
              {creating ? '⏳ Création en cours...' : '✅ Créer le compte'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
