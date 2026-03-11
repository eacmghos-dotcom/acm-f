import { useState } from 'react';
import { RESOURCE_TYPES, RESOURCE_COLORS } from '../lib/constants';

export default function ResourcesTab({ user, resources, onAdd, onDelete }) {
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState({ title:'', type:'Annonce', content:'', date_label: new Date().toLocaleDateString('fr-FR') });
  const [saving, setSaving] = useState(false);

  const submit = async () => {
    if (!f.title || !f.content) return;
    setSaving(true);
    try {
      await onAdd({ ...f, author: user.name, created_by: user.id });
      setF({ title:'', type:'Annonce', content:'', date_label: new Date().toLocaleDateString('fr-FR') });
      setShowForm(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ display:'grid', gap:14 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <h2 style={{ margin:0, color:'#0d3b66', fontSize:18, fontWeight:800 }}>📁 Ressources</h2>
        {user.role === 'supervisor' && (
          <button onClick={() => setShowForm(!showForm)}
            style={{ background:'#0d3b66', color:'#fff', border:'none', borderRadius:10, padding:'9px 16px', cursor:'pointer', fontSize:13, fontWeight:600 }}>
            + Publier
          </button>
        )}
      </div>

      {showForm && (
        <div style={{ background:'#fff', borderRadius:14, padding:18, boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
          <p style={{ margin:'0 0 14px', fontSize:13, fontWeight:700, color:'#0d3b66', textTransform:'uppercase', letterSpacing:0.5, borderBottom:'2px solid #e8edf8', paddingBottom:8 }}>Nouvelle ressource</p>
          <div style={{ display:'grid', gap:12 }}>
            <div>
              <label style={lbl}>Titre</label>
              <input value={f.title} onChange={e => setF(x=>({...x,title:e.target.value}))} style={inp} placeholder="Titre du document" />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <div>
                <label style={lbl}>Type</label>
                <select value={f.type} onChange={e => setF(x=>({...x,type:e.target.value}))} style={inp}>
                  {RESOURCE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label style={lbl}>Date</label>
                <input value={f.date_label} onChange={e => setF(x=>({...x,date_label:e.target.value}))} style={inp} />
              </div>
            </div>
            <div>
              <label style={lbl}>Contenu</label>
              <textarea value={f.content} onChange={e => setF(x=>({...x,content:e.target.value}))} rows={5}
                style={{ ...inp, resize:'vertical', fontFamily:'inherit' }} placeholder="Contenu du document..." />
            </div>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={submit} disabled={saving}
                style={{ background: saving ? '#93b3cc' : '#0d3b66', color:'#fff', border:'none', borderRadius:9, padding:'10px 20px', cursor: saving?'not-allowed':'pointer', fontSize:14, fontWeight:600 }}>
                {saving ? 'Publication...' : 'Publier'}
              </button>
              <button onClick={() => setShowForm(false)}
                style={{ background:'#e8edf4', border:'none', borderRadius:9, padding:'10px 16px', cursor:'pointer', fontSize:14, color:'#0d3b66' }}>
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {resources.length === 0 && (
        <div style={{ background:'#fff', borderRadius:14, padding:'48px 24px', textAlign:'center', color:'#aaa', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
          <div style={{ fontSize:40, marginBottom:12 }}>📄</div>
          <p style={{ margin:0 }}>Aucune ressource publiée pour le moment.</p>
        </div>
      )}

      {resources.map(r => (
        <div key={r.id} style={{ background:'#fff', borderRadius:14, padding:18, boxShadow:'0 2px 10px rgba(0,30,60,0.07)', borderLeft:`4px solid ${RESOURCE_COLORS[r.type]||'#999'}` }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', gap:8 }}>
            <div style={{ flex:1 }}>
              <div style={{ display:'flex', alignItems:'center', flexWrap:'wrap', gap:8, marginBottom:8 }}>
                <span style={{ background: RESOURCE_COLORS[r.type]||'#999', color:'#fff', fontSize:10, fontWeight:700, padding:'2px 9px', borderRadius:20, textTransform:'uppercase', letterSpacing:0.5 }}>
                  {r.type}
                </span>
                <span style={{ fontSize:12, color:'#aaa' }}>{r.date_label || r.date}</span>
              </div>
              <h4 style={{ margin:'0 0 8px', color:'#0d3b66', fontSize:15, fontWeight:700 }}>{r.title}</h4>
              <p style={{ margin:'0 0 8px', color:'#444', fontSize:13, lineHeight:1.65, whiteSpace:'pre-wrap' }}>{r.content}</p>
              <p style={{ margin:0, fontSize:11, color:'#aaa' }}>Publié par {r.author}</p>
            </div>
            {user.role==='supervisor' && (
              <button onClick={() => onDelete(r.id)}
                style={{ background:'none', border:'none', color:'#ddd', cursor:'pointer', fontSize:20, padding:'0 0 0 8px', flexShrink:0, lineHeight:1 }}>
                🗑
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

const lbl = { display:'block', fontSize:11, fontWeight:600, color:'#6b7a8d', marginBottom:4, textTransform:'uppercase', letterSpacing:0.3 };
const inp = { width:'100%', padding:'10px 12px', border:'1.5px solid #e0e8f0', borderRadius:9, fontSize:14, outline:'none', boxSizing:'border-box', WebkitAppearance:'none' };
