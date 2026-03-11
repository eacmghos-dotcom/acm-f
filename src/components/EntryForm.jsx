import { useState } from 'react';
import { MONTHS_ORDER } from '../lib/constants';

const BLANK = {
  church:'', month:'Mars', sunday_num:1, date:'',
  'Hommes':'','Femmes':'','Enfants':'','Ecodim':'','Total':'','Visiteurs':'',
  'Actions Evang.':'','Nbre de décisions':'','Baptisés recensés':'',
  'Participants Ste Cène':'','Nouveaux Baptisés':'','Nouveaux mariages':'',
  'Nouvelles naissances':'','Enfants présentés':'','Décès':'','Sous discipline':'',
  'Dîmes':'','Offrandes ordinaires':'','Actions de grâce':'','Offrandes spéciales':'',
  'Présence au Poste':''
};

export default function EntryForm({ onSave, churches, user }) {
  const [f, setF] = useState({ ...BLANK, church: user?.church || churches[0] || '' });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const s = (k, v) => setF(x => ({ ...x, [k]: v }));

  const save = async () => {
    setSaving(true);
    try {
      const clean = {};
      Object.entries(f).forEach(([k,v]) => {
        clean[k] = v==='' ? null : (isNaN(v) ? v : Number(v));
      });
      if (clean['Total'] == null) {
        const t = ['Hommes','Femmes','Enfants','Ecodim'].map(k=>clean[k]).filter(x=>x!=null).reduce((a,b)=>a+b,0);
        if (t > 0) clean['Total'] = t;
      }
      await onSave(clean);
      setSuccess(true);
      setF({ ...BLANK, church: user?.church || churches[0] || '' });
      setTimeout(() => setSuccess(false), 3000);
    } catch(err) {
      alert('Erreur lors de l\'enregistrement : ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const NumField = ({ label, field, priority }) => (
    <div>
      <label style={{ display:'block', fontSize:11, fontWeight:priority ? 700 : 600, color: priority ? '#0d3b66' : '#6b7a8d', marginBottom:4, textTransform:'uppercase', letterSpacing:0.3 }}>
        {priority && '★ '}{label}
      </label>
      <input
        type="number" inputMode="numeric"
        value={f[field] ?? ''}
        onChange={e => s(field, e.target.value)}
        style={{ width:'100%', padding:'10px 12px', border:`1.5px solid ${priority ? '#0d3b66' : '#e0e8f0'}`, borderRadius:9, fontSize:14, outline:'none', boxSizing:'border-box', background: priority ? '#f0f6ff' : '#fff', WebkitAppearance:'none' }}
      />
    </div>
  );

  const Section = ({ icon, title, content }) => (
    <div style={{ background:'#fff', borderRadius:14, padding:18, boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
      <p style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, color:'#0d3b66', textTransform:'uppercase', letterSpacing:0.6, borderBottom:'2px solid #e8edf8', paddingBottom:8 }}>
        {icon} {title}
      </p>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:'10px 14px' }}>
        {content}
      </div>
    </div>
  );

  return (
    <div style={{ display:'grid', gap:14 }}>
      <h2 style={{ margin:0, color:'#0d3b66', fontSize:18, fontWeight:800 }}>📝 Saisir un culte</h2>

      {success && (
        <div style={{ background:'#d5f5e3', border:'1px solid #7dcea0', borderRadius:10, padding:'12px 16px', color:'#1e8449', fontWeight:600, fontSize:14, textAlign:'center' }}>
          ✅ Culte enregistré avec succès !
        </div>
      )}

      {/* Identification */}
      <div style={{ background:'#fff', borderRadius:14, padding:18, boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
        <p style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, color:'#0d3b66', textTransform:'uppercase', letterSpacing:0.6, borderBottom:'2px solid #e8edf8', paddingBottom:8 }}>
          🏛️ Identification
        </p>
        <div style={{ display:'grid', gap:12 }}>
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#6b7a8d', marginBottom:4, textTransform:'uppercase', letterSpacing:0.3 }}>Église</label>
            <select value={f.church} onChange={e => s('church', e.target.value)} disabled={user?.role==='church'}
              style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e0e8f0', borderRadius:9, fontSize:14, WebkitAppearance:'none', background:`#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b7a8d' stroke-width='1.5' fill='none'/%3E%3C/svg%3E") no-repeat right 12px center` }}>
              {churches.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#6b7a8d', marginBottom:4, textTransform:'uppercase', letterSpacing:0.3 }}>Mois</label>
              <select value={f.month} onChange={e => s('month', e.target.value)}
                style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e0e8f0', borderRadius:9, fontSize:14, WebkitAppearance:'none' }}>
                {MONTHS_ORDER.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#6b7a8d', marginBottom:4, textTransform:'uppercase', letterSpacing:0.3 }}>Dimanche</label>
              <select value={f.sunday_num} onChange={e => s('sunday_num', Number(e.target.value))}
                style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e0e8f0', borderRadius:9, fontSize:14, WebkitAppearance:'none' }}>
                {[1,2,3,4,5].map(n => <option key={n} value={n}>{n}ᵉʳ</option>)}
              </select>
            </div>
          </div>
          <div>
            <label style={{ display:'block', fontSize:11, fontWeight:600, color:'#6b7a8d', marginBottom:4, textTransform:'uppercase', letterSpacing:0.3 }}>Date du culte</label>
            <input value={f.date} onChange={e => s('date', e.target.value)} placeholder="ex : 08 mars 2026"
              style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #e0e8f0', borderRadius:9, fontSize:14, boxSizing:'border-box', WebkitAppearance:'none' }} />
          </div>
        </div>
      </div>

      <Section icon="👥" title="Fréquentation" content={<>
        <NumField label="Hommes" field="Hommes" priority />
        <NumField label="Femmes" field="Femmes" priority />
        <NumField label="Enfants" field="Enfants" priority />
        <NumField label="École dim." field="Ecodim" />
        <NumField label="Total" field="Total" priority />
        <NumField label="Visiteurs" field="Visiteurs" />
      </>} />

      <Section icon="🕊️" title="Vie spirituelle" content={<>
        <NumField label="Actions évang." field="Actions Evang." />
        <NumField label="Décisions" field="Nbre de décisions" />
        <NumField label="Baptisés recensés" field="Baptisés recensés" />
        <NumField label="Participants S.Cène" field="Participants Ste Cène" />
        <NumField label="Nv. Baptisés" field="Nouveaux Baptisés" />
        <NumField label="Nv. Mariages" field="Nouveaux mariages" />
        <NumField label="Naissances" field="Nouvelles naissances" />
        <NumField label="Enf. présentés" field="Enfants présentés" />
        <NumField label="Décès" field="Décès" />
        <NumField label="Sous discipline" field="Sous discipline" />
      </>} />

      <Section icon="💰" title="Finances" content={<>
        <NumField label="★ Offrandes ord." field="Offrandes ordinaires" priority />
        <NumField label="★ Dîmes" field="Dîmes" priority />
        <NumField label="★ Actions de grâce" field="Actions de grâce" priority />
        <NumField label="Off. spéciales" field="Offrandes spéciales" />
      </>} />

      <Section icon="📋" title="Présence" content={<>
        <NumField label="Présence au poste" field="Présence au Poste" />
      </>} />

      <button onClick={save} disabled={saving}
        style={{ width:'100%', padding:15, background: saving ? '#93b3cc' : '#0d3b66', color:'#fff', border:'none', borderRadius:12, fontSize:16, fontWeight:700, cursor: saving ? 'not-allowed' : 'pointer', letterSpacing:0.3 }}>
        {saving ? 'Enregistrement...' : '💾 Enregistrer le culte'}
      </button>
    </div>
  );
}
