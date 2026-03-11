import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { LOGO_B64 } from '../lib/logo';

export default function LoginPage() {
  const { login, error: authError, setError } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [localErr, setLocalErr] = useState('');

  const go = async () => {
    if (!email || !password) { setLocalErr('Veuillez remplir tous les champs.'); return; }
    setLocalErr(''); setError && setError(null);
    setLoading(true);
    try { await login(email, password); }
    catch { setLocalErr('Identifiant ou mot de passe incorrect.'); }
    finally { setLoading(false); }
  };

  const err = localErr || authError;

  return (
    <div style={{ minHeight:'100vh', background:'linear-gradient(160deg,#006233 0%,#0d3b66 45%,#003d20 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:16, position:'relative', overflow:'hidden' }}>
      {/* Background subtle pattern */}
      <div style={{ position:'absolute', inset:0, opacity:0.04, backgroundImage:'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize:'28px 28px' }} />

      <div style={{ background:'#fff', borderRadius:22, padding:'40px 32px', width:'100%', maxWidth:420, boxShadow:'0 24px 80px rgba(0,0,0,0.4)', position:'relative', zIndex:1 }}>

        {/* Logo + Title */}
        <div style={{ textAlign:'center', marginBottom:30 }}>
          <div style={{ width:96, height:96, borderRadius:'50%', overflow:'hidden', margin:'0 auto 14px', boxShadow:'0 4px 20px rgba(0,0,0,0.15)', border:'3px solid #e8f5ee' }}>
            <img src={LOGO_B64} alt="EACMG" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
          </div>
          <h1 style={{ color:'#0d3b66', fontSize:17, fontWeight:800, margin:'0 0 4px', lineHeight:1.3 }}>
            Église de l'Alliance Chrétienne<br/>et Missionnaire du Gabon
          </h1>
          <div style={{ display:'inline-block', background:'linear-gradient(90deg,#006233,#fcd116,#003d8f)', height:3, width:120, borderRadius:2, margin:'8px auto' }} />
          <p style={{ color:'#6b7a8d', fontSize:12, margin:0, fontWeight:500 }}>
            Région Synodale · Haut-Ogooué Sud
          </p>
        </div>

        {/* Form */}
        <div style={{ marginBottom:14 }}>
          <label style={lbl}>Adresse e-mail</label>
          <input style={inp} type="email" value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="exemple@eacmg.org"
            onKeyDown={e => e.key==='Enter' && go()}
            autoCapitalize="none" autoCorrect="off" inputMode="email" />
        </div>
        <div style={{ marginBottom:22 }}>
          <label style={lbl}>Mot de passe</label>
          <input style={inp} type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            onKeyDown={e => e.key==='Enter' && go()} />
        </div>

        {err && (
          <div style={{ background:'#fdf2f2', border:'1px solid #f5c6c6', borderRadius:8, padding:'10px 14px', marginBottom:16, color:'#c0392b', fontSize:13 }}>
            {err}
          </div>
        )}

        <button onClick={go} disabled={loading}
          style={{ width:'100%', padding:14, background: loading ? '#93b3cc' : '#0d3b66', color:'#fff', border:'none', borderRadius:12, fontSize:15, fontWeight:700, cursor: loading ? 'not-allowed' : 'pointer', transition:'all 0.2s', letterSpacing:0.3 }}>
          {loading ? '⏳ Connexion...' : 'Se connecter'}
        </button>

        <p style={{ textAlign:'center', fontSize:11, color:'#aaa', marginTop:18, lineHeight:1.5 }}>
          Contactez le superviseur régional pour obtenir<br/>vos identifiants de connexion
        </p>

        {/* Footer identifier */}
        <div style={{ textAlign:'center', marginTop:16, paddingTop:14, borderTop:'1px solid #f0f0f0' }}>
          <span style={{ fontSize:10, color:'#ccc', letterSpacing:1, textTransform:'uppercase' }}>EACMG · eacmghos@gmail.com</span>
        </div>
      </div>
    </div>
  );
}

const lbl = { display:'block', fontSize:12, fontWeight:600, color:'#6b7a8d', marginBottom:5, textTransform:'uppercase', letterSpacing:0.4 };
const inp = { width:'100%', padding:'11px 14px', border:'1.5px solid #e0e8f0', borderRadius:10, fontSize:14, outline:'none', boxSizing:'border-box', fontFamily:'inherit', WebkitAppearance:'none' };
