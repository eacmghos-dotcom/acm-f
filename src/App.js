import { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { useCultes, useResources } from './hooks/useData';
import LoginPage from './components/LoginPage';
import ChurchDashboard from './components/ChurchDashboard';
import SupervisorDashboard from './components/SupervisorDashboard';
import EntryForm from './components/EntryForm';
import ResourcesTab from './components/ResourcesTab';
import AdminPage from './components/AdminPage';
import { LOGO_B64 } from './lib/logo';

// ============================================================
// GLOBAL CSS
// ============================================================
const globalCss = `
  *, *::before, *::after { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  html { scroll-behavior: smooth; }
  body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif; background: #f0f4f8; color: #1a2636; -webkit-font-smoothing: antialiased; }
  input, select, textarea, button { font-family: inherit; }
  input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }

  /* Mobile nav */
  .mobile-nav { display: none; position: fixed; bottom: 0; left: 0; right: 0; background: #fff; border-top: 1px solid #e0e8f0; padding: 6px 0 env(safe-area-inset-bottom, 6px); z-index: 200; box-shadow: 0 -2px 16px rgba(0,30,60,0.10); }
  .nav-btn { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 5px 0 3px; border: none; background: none; cursor: pointer; font-size: 10px; font-weight: 500; color: #6b7a8d; line-height: 1; }
  .nav-btn .ico { font-size: 22px; line-height: 1; }
  .nav-btn.active { color: #0d3b66; font-weight: 700; }

  /* Desktop tab bar */
  .tab-bar { display: flex; background: #fff; border-bottom: 1px solid #e0e8f0; overflow-x: auto; }
  .tab-bar::-webkit-scrollbar { display: none; }
  .tab-btn { flex-shrink: 0; padding: 14px 20px; border: none; background: none; cursor: pointer; font-size: 13px; font-weight: 500; color: #6b7a8d; border-bottom: 3px solid transparent; white-space: nowrap; }
  .tab-btn.active { color: #0d3b66; border-bottom-color: #0d3b66; font-weight: 700; }

  /* Toast */
  .toast { position: fixed; top: 66px; left: 50%; transform: translateX(-50%); background: #1e8449; color: #fff; padding: 11px 20px; border-radius: 10px; font-size: 14px; font-weight: 600; z-index: 9999; box-shadow: 0 4px 20px rgba(0,0,0,0.2); white-space: nowrap; animation: fadeIn 0.2s ease; }
  @keyframes fadeIn { from { opacity:0; transform: translateX(-50%) translateY(-8px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }

  /* Responsive */
  @media (max-width: 768px) {
    .desktop-tabs { display: none !important; }
    .mobile-nav { display: flex; }
    .page-body { padding-bottom: calc(72px + env(safe-area-inset-bottom, 0px)) !important; }
    .header-subtitle { display: none; }
  }
  @media (min-width: 769px) {
    .mobile-nav { display: none !important; }
  }
`;

// ============================================================
// INNER APP
// ============================================================
function InnerApp() {
  const { user, loading, logout } = useAuth();
  const isSupervisor = user?.role === 'supervisor';
  const church = isSupervisor ? null : user?.church;

  const { cultes, loading: cultesLoading, saveCulte } = useCultes(church);
  const { resources, addResource, removeResource } = useResources();

  const [tab, setTab] = useState('dashboard');
  const [toast, setToast] = useState(null);

  const notify = (msg) => { setToast(msg); setTimeout(() => setToast(null), 3500); };

  const handleSave = async (data) => {
    await saveCulte(data);
    notify('✅ Culte enregistré avec succès');
    setTab('dashboard');
  };

  const churches = [...new Set(cultes.map(r => r.church))].sort();
  const navItems = [
    { id: 'dashboard', ico: isSupervisor ? '🌍' : '📊', label: isSupervisor ? 'Région' : 'Tableau' },
    { id: 'entry',     ico: '📝', label: 'Saisie' },
    { id: 'resources', ico: '📁', label: 'Ressources' },
    ...(isSupervisor ? [{ id: 'admin', ico: '⚙️', label: 'Admin' }] : []),
  ];

  if (loading) return (
    <div style={{ minHeight:'100vh', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#0d3b66', gap:16 }}>
      <div style={{ width:60, height:60, borderRadius:'50%', overflow:'hidden', boxShadow:'0 0 0 3px rgba(255,255,255,0.2)' }}>
        <img src={LOGO_B64} alt="EACMG" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
      </div>
      <div style={{ color:'rgba(255,255,255,0.8)', fontSize:14 }}>Chargement...</div>
    </div>
  );

  if (!user) return <LoginPage />;

  return (
    <>
      <style>{globalCss}</style>

      {/* TOP HEADER */}
      <div style={{ position:'sticky', top:0, zIndex:100, background:'linear-gradient(90deg,#0a3055,#0d3b66)', color:'#fff', height:58, display:'flex', alignItems:'center', justifyContent:'space-between', padding:'0 16px', boxShadow:'0 2px 16px rgba(0,30,60,0.35)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:'50%', overflow:'hidden', border:'2px solid rgba(255,255,255,0.25)', flexShrink:0 }}>
            <img src={LOGO_B64} alt="EACMG" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
          <div>
            <div style={{ fontWeight:800, fontSize:13, lineHeight:1.2 }}>EACMG</div>
            <div className="header-subtitle" style={{ fontSize:10, opacity:0.65, lineHeight:1 }}>Rég. Synodale Haut-Ogooué Sud</div>
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <span style={{ fontSize:11, opacity:0.75, maxWidth:130, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
            {user.name}
          </span>
          <button onClick={logout} style={{ background:'rgba(255,255,255,0.15)', border:'1px solid rgba(255,255,255,0.2)', color:'#fff', padding:'5px 12px', borderRadius:7, cursor:'pointer', fontSize:12, fontWeight:500 }}>
            Sortir
          </button>
        </div>
      </div>

      {/* DESKTOP TABS */}
      <div className="tab-bar desktop-tabs">
        {navItems.map(n => (
          <button key={n.id} className={`tab-btn ${tab===n.id?'active':''}`} onClick={() => setTab(n.id)}>
            {n.ico} {n.label}
          </button>
        ))}
      </div>

      {/* TOAST */}
      {toast && <div className="toast">{toast}</div>}

      {/* CONTENT */}
      <div className="page-body" style={{ maxWidth:1100, margin:'0 auto', padding:'18px 14px 24px' }}>

        {cultesLoading && tab === 'dashboard' && (
          <div style={{ textAlign:'center', padding:'60px 0', color:'#6b7a8d' }}>
            <div style={{ fontSize:28, marginBottom:10 }}>⏳</div>
            <p style={{ margin:0 }}>Chargement des données...</p>
          </div>
        )}

        {!cultesLoading && tab === 'dashboard' && (
          isSupervisor
            ? <SupervisorDashboard cultes={cultes} />
            : <ChurchDashboard cultes={cultes} church={user.church} />
        )}

        {tab === 'entry' && (
          <EntryForm onSave={handleSave} churches={isSupervisor ? churches : [user.church]} user={user} />
        )}

        {tab === 'resources' && (
          <ResourcesTab user={user} resources={resources} onAdd={addResource} onDelete={removeResource} />
        )}

        {tab === 'admin' && isSupervisor && (
          <AdminPage user={user} />
        )}
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="mobile-nav">
        {navItems.map(n => (
          <button key={n.id} className={`nav-btn ${tab===n.id?'active':''}`} onClick={() => setTab(n.id)}>
            <span className="ico">{n.ico}</span>
            {n.label}
          </button>
        ))}
      </nav>
    </>
  );
}

// Service Worker registration (PWA)
if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js').catch(() => {});
  });
}

export default function App() {
  return <AuthProvider><InnerApp /></AuthProvider>;
}
