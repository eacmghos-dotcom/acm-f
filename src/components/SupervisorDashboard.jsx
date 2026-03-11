import { useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import { aggregatePerSunday, fmt, fmtK, CHART_COLORS, MONTHS_ORDER } from '../lib/constants';
import ExportableChart from './ExportableChart';
import ChurchDashboard from './ChurchDashboard';

const ATT_FIELDS = [
  { key:'Total',     label:'Total',     color:'#0d3b66', icon:'👥', solid:true  },
  { key:'Hommes',    label:'Hommes',    color:'#2e86c1', icon:'👨', solid:false },
  { key:'Femmes',    label:'Femmes',    color:'#e74c3c', icon:'👩', solid:false },
  { key:'Enfants',   label:'Enfants',   color:'#f39c12', icon:'👦', solid:false },
  { key:'Ecodim',    label:'Écodim',    color:'#8e44ad', icon:'🎒', solid:false },
  { key:'Visiteurs', label:'Visiteurs', color:'#27ae60', icon:'🧑', solid:false },
];

function FilterToggle({ field, active, onToggle }) {
  return (
    <button
      onClick={() => onToggle(field.key)}
      style={{
        display:'flex', alignItems:'center', gap:4,
        padding:'5px 10px', borderRadius:20,
        border:`1.5px solid ${active ? field.color : '#d0d8e8'}`,
        background: active ? field.color : '#f7f9fc',
        color: active ? '#fff' : '#6b7a8d',
        cursor:'pointer', fontSize:11, fontWeight:600, transition:'all 0.15s',
        whiteSpace:'nowrap'
      }}
    >
      <span>{field.icon}</span> {field.label}
    </button>
  );
}

function StatCard({ label, value, sub, color, icon }) {
  return (
    <div style={{ background:'#fff', borderRadius:12, padding:'14px 16px', borderTop:`3px solid ${color}`, boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
        <p style={{ margin:0, fontSize:11, color:'#6b7a8d', textTransform:'uppercase', letterSpacing:0.4, fontWeight:600 }}>{label}</p>
        {icon && <span style={{ fontSize:15, opacity:0.7 }}>{icon}</span>}
      </div>
      <p style={{ margin:'8px 0 0', fontSize:21, fontWeight:800, color, lineHeight:1 }}>{fmtK(value)}</p>
      {sub && <p style={{ margin:'3px 0 0', fontSize:10, color:'#aaa' }}>{sub}</p>}
    </div>
  );
}

const ttStyle = { fontSize:12, borderRadius:10, border:'1px solid #e0e8f0', boxShadow:'0 4px 16px rgba(0,0,0,0.12)' };
const gridProps = { strokeDasharray:'3 3', stroke:'#eef2f7' };
const xProps    = { dataKey:'label', tick:{fontSize:9}, interval:0, angle:-40, textAnchor:'end', height:46 };

export default function SupervisorDashboard({ cultes }) {
  const [drillChurch, setDrillChurch] = useState(null);
  const [activeAtt, setActiveAtt]     = useState(new Set(['Total']));
  const [sundayTab, setSundayTab]     = useState(false); // vue suivi par dimanche
  const [selMonth, setSelMonth]       = useState('');
  const [selSunday, setSelSunday]     = useState('');

  const toggleField = key => {
    setActiveAtt(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size === 1) return prev;
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  if (drillChurch) return (
    <div>
      <button onClick={() => setDrillChurch(null)}
        style={{ marginBottom:16, background:'#e8edf4', border:'none', borderRadius:8, padding:'8px 16px', cursor:'pointer', fontSize:13, fontWeight:600, color:'#0d3b66', display:'flex', alignItems:'center', gap:6 }}>
        ← Vue régionale
      </button>
      <ChurchDashboard cultes={cultes} church={drillChurch} />
    </div>
  );

  const churches = [...new Set(cultes.map(r => r.church))].sort();
  const attSeries = aggregatePerSunday(cultes, ATT_FIELDS.map(f => f.key));
  const finSeries = aggregatePerSunday(cultes, ['Offrandes ordinaires','Dîmes','Actions de grâce']);

  const summary = churches.map(c => {
    const cd = cultes.filter(r => r.church === c);
    return {
      church: c,
      total:  cd.reduce((s,r) => s+(r['Total']||0), 0),
      off:    cd.reduce((s,r) => s+(r['Offrandes ordinaires']||0), 0),
      dim:    cd.reduce((s,r) => s+(r['Dîmes']||0), 0),
      ag:     cd.reduce((s,r) => s+(r['Actions de grâce']||0), 0),
      records: cd.length
    };
  }).sort((a,b) => b.total - a.total);

  const grandOff = summary.reduce((s,c) => s+c.off, 0);
  const grandDim = summary.reduce((s,c) => s+c.dim, 0);
  const grandAG  = summary.reduce((s,c) => s+c.ag, 0);
  const grandAtt = summary.reduce((s,c) => s+c.total, 0);
  const avg = attSeries.length ? Math.round(grandAtt / attSeries.length) : 0;
  const top8 = summary.slice(0,8).map(c => ({ name: c.church.length>14 ? c.church.slice(0,13)+'…' : c.church, value: c.total }));

  // ── Suivi par dimanche ──
  // Construire la liste des (mois, dimanche) disponibles
  const slots = {};
  cultes.forEach(r => {
    const k = `${r.month}__${r.sunday_num}`;
    if (!slots[k]) slots[k] = { month: r.month, sunday_num: r.sunday_num, churches: new Set() };
    slots[k].churches.add(r.church);
  });
  const allSlots = Object.values(slots).sort((a,b) => {
    const m = MONTHS_ORDER.indexOf(a.month) - MONTHS_ORDER.indexOf(b.month);
    return m !== 0 ? m : a.sunday_num - b.sunday_num;
  });
  const availableMonths = [...new Set(allSlots.map(s => s.month))];
  const monthSlots = allSlots.filter(s => s.month === (selMonth || availableMonths[availableMonths.length-1]));
  const currentMonth = selMonth || availableMonths[availableMonths.length-1];
  const currentSunday = selSunday ? Number(selSunday) : (monthSlots[monthSlots.length-1]?.sunday_num ?? 1);

  // Pour le dimanche sélectionné, quelles églises ont saisi ?
  const hasSaisi = new Set(
    cultes
      .filter(r => r.month === currentMonth && r.sunday_num === currentSunday)
      .map(r => r.church)
  );
  const nbSaisi = hasSaisi.size;
  const pct = churches.length ? Math.round(nbSaisi / churches.length * 100) : 0;

  return (
    <div style={{ display:'grid', gap:14 }}>
      {/* Header */}
      <div style={{ background:'linear-gradient(135deg,#0a3055,#0d3b66)', borderRadius:14, padding:'18px 20px', color:'#fff', boxShadow:'0 4px 20px rgba(13,59,102,0.35)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
          <div>
            <p style={{ margin:'0 0 2px', fontSize:11, opacity:0.7, textTransform:'uppercase', letterSpacing:0.8 }}>Tableau de bord régional</p>
            <h2 style={{ margin:'0 0 4px', fontSize:18, fontWeight:800 }}>🌍 Haut-Ogooué Sud</h2>
            <p style={{ margin:0, fontSize:11, opacity:0.6 }}>EACMG · {churches.length} église{churches.length>1?'s':''} · {cultes.length} cultes enregistrés</p>
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            <div style={{ background:'rgba(255,255,255,0.12)', borderRadius:8, padding:'8px 14px', textAlign:'center' }}>
              <div style={{ fontSize:18, fontWeight:800 }}>{fmtK(grandAtt)}</div>
              <div style={{ fontSize:10, opacity:0.7 }}>Fidèles total</div>
            </div>
            <div style={{ background:'rgba(255,255,255,0.12)', borderRadius:8, padding:'8px 14px', textAlign:'center' }}>
              <div style={{ fontSize:18, fontWeight:800 }}>{fmtK(grandOff+grandDim)}</div>
              <div style={{ fontSize:10, opacity:0.7 }}>FCFA collectés</div>
            </div>
          </div>
        </div>

        {/* Onglets vue stats / suivi par dimanche */}
        <div style={{ display:'flex', gap:8, marginTop:14 }}>
          <button onClick={() => setSundayTab(false)}
            style={{ padding:'6px 16px', borderRadius:20, border:'none', cursor:'pointer', fontSize:12, fontWeight:700,
              background: !sundayTab ? '#fff' : 'rgba(255,255,255,0.15)',
              color: !sundayTab ? '#0d3b66' : '#fff' }}>
            📊 Statistiques
          </button>
          <button onClick={() => setSundayTab(true)}
            style={{ padding:'6px 16px', borderRadius:20, border:'none', cursor:'pointer', fontSize:12, fontWeight:700,
              background: sundayTab ? '#fff' : 'rgba(255,255,255,0.15)',
              color: sundayTab ? '#0d3b66' : '#fff' }}>
            📅 Suivi par dimanche
          </button>
        </div>
      </div>

      {/* ════════════════ VUE SUIVI PAR DIMANCHE ════════════════ */}
      {sundayTab ? (
        <div style={{ display:'grid', gap:14 }}>

          {/* Sélecteur mois / dimanche */}
          <div style={{ background:'#fff', borderRadius:12, padding:'14px 16px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)', display:'flex', flexWrap:'wrap', gap:12, alignItems:'center' }}>
            <div>
              <label style={{ fontSize:11, fontWeight:700, color:'#6b7a8d', display:'block', marginBottom:4 }}>MOIS</label>
              <select value={currentMonth} onChange={e => { setSelMonth(e.target.value); setSelSunday(''); }}
                style={{ padding:'6px 12px', borderRadius:8, border:'1.5px solid #d0d8e8', fontSize:13, fontWeight:600, color:'#0d3b66', background:'#f7f9fc' }}>
                {availableMonths.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize:11, fontWeight:700, color:'#6b7a8d', display:'block', marginBottom:4 }}>DIMANCHE</label>
              <div style={{ display:'flex', gap:6 }}>
                {monthSlots.map(s => (
                  <button key={s.sunday_num}
                    onClick={() => setSelSunday(String(s.sunday_num))}
                    style={{
                      padding:'6px 14px', borderRadius:8, cursor:'pointer', fontSize:13, fontWeight:700,
                      border: currentSunday === s.sunday_num ? 'none' : '1.5px solid #d0d8e8',
                      background: currentSunday === s.sunday_num ? '#0d3b66' : '#f7f9fc',
                      color: currentSunday === s.sunday_num ? '#fff' : '#0d3b66',
                    }}>
                    S{s.sunday_num}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginLeft:'auto', textAlign:'right' }}>
              <p style={{ margin:0, fontSize:11, color:'#aaa' }}>Données saisies</p>
              <p style={{ margin:0, fontSize:22, fontWeight:800, color: pct===100 ? '#1e8449' : pct>=50 ? '#d68910' : '#c0392b' }}>
                {nbSaisi} / {churches.length}
              </p>
              {/* Barre de progression */}
              <div style={{ marginTop:4, height:6, background:'#e8edf4', borderRadius:3, width:100 }}>
                <div style={{ height:6, borderRadius:3, width:`${pct}%`,
                  background: pct===100 ? '#1e8449' : pct>=50 ? '#d68910' : '#c0392b',
                  transition:'width 0.3s' }} />
              </div>
              <p style={{ margin:'2px 0 0', fontSize:10, color:'#aaa' }}>{pct}% complété</p>
            </div>
          </div>

          {/* Tableau état des saisies */}
          <div style={{ background:'#fff', borderRadius:14, padding:'16px 12px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
            <p style={{ margin:'0 0 4px', fontSize:14, fontWeight:700, color:'#0d3b66' }}>
              📋 État des saisies — {currentMonth} · Dimanche {currentSunday}
            </p>
            <p style={{ margin:'0 0 12px', fontSize:11, color:'#aaa' }}>
              {nbSaisi} église{nbSaisi>1?'s':''} ont saisi · {churches.length - nbSaisi} en attente
            </p>
            <div style={{ display:'grid', gap:6 }}>
              {churches.map(c => {
                const rec = cultes.find(r => r.church === c && r.month === currentMonth && r.sunday_num === currentSunday);
                const done = hasSaisi.has(c);
                return (
                  <div key={c} style={{
                    display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10,
                    background: done ? '#f0faf4' : '#fff8f5',
                    border:`1px solid ${done ? '#c3e6cb' : '#fdd8cc'}`,
                  }}>
                    <span style={{ fontSize:18 }}>{done ? '✅' : '⏳'}</span>
                    <div style={{ flex:1 }}>
                      <p style={{ margin:0, fontSize:12, fontWeight:700, color: done ? '#1e6b3c' : '#c0392b' }}>{c}</p>
                      {done && rec ? (
                        <p style={{ margin:0, fontSize:10, color:'#555' }}>
                          {fmt(rec['Total'])} fidèles · {fmtK(rec['Offrandes ordinaires'])} F offrandes · {fmtK(rec['Dîmes'])} F dîmes
                        </p>
                      ) : (
                        <p style={{ margin:0, fontSize:10, color:'#e67e22' }}>Données non encore saisies</p>
                      )}
                    </div>
                    {done && (
                      <button onClick={() => { setSundayTab(false); setDrillChurch(c); }}
                        style={{ background:'#0d3b66', color:'#fff', border:'none', borderRadius:6, padding:'4px 10px', cursor:'pointer', fontSize:10, fontWeight:600 }}>
                        Voir →
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tableau de synthèse du dimanche (seulement pour les églises qui ont saisi) */}
          {nbSaisi > 0 && (
            <div style={{ background:'#fff', borderRadius:14, padding:'16px 12px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
              <p style={{ margin:'0 0 12px', fontSize:14, fontWeight:700, color:'#0d3b66' }}>
                📊 Résumé du dimanche — données saisies ({nbSaisi} églises)
              </p>
              <div style={{ overflowX:'auto', WebkitOverflowScrolling:'touch' }}>
                <table style={{ width:'100%', borderCollapse:'collapse', fontSize:11 }}>
                  <thead>
                    <tr style={{ background:'#f5f8fc' }}>
                      {['Église','H','F','Enf.','Éco.','Total','Vis.','Offrandes','Dîmes','Ag.Grâce'].map(h=>(
                        <th key={h} style={{ padding:'8px 8px', textAlign:'left', fontWeight:600, color:'#6b7a8d', borderBottom:'1px solid #e0e8f0', whiteSpace:'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {churches.filter(c => hasSaisi.has(c)).map((c,i) => {
                      const r = cultes.find(x => x.church === c && x.month === currentMonth && x.sunday_num === currentSunday);
                      return r ? (
                        <tr key={i} style={{ background:i%2===0?'#fff':'#fbfcff' }}>
                          <td style={{ padding:'7px 8px', fontWeight:600, color:'#1a2636', whiteSpace:'nowrap', borderBottom:'1px solid #f0f4f8' }}>{c}</td>
                          <td style={{ padding:'7px 8px', color:'#2e86c1', borderBottom:'1px solid #f0f4f8' }}>{fmt(r['Hommes'])}</td>
                          <td style={{ padding:'7px 8px', color:'#e74c3c', borderBottom:'1px solid #f0f4f8' }}>{fmt(r['Femmes'])}</td>
                          <td style={{ padding:'7px 8px', color:'#f39c12', borderBottom:'1px solid #f0f4f8' }}>{fmt(r['Enfants'])}</td>
                          <td style={{ padding:'7px 8px', color:'#8e44ad', borderBottom:'1px solid #f0f4f8' }}>{fmt(r['Ecodim'])}</td>
                          <td style={{ padding:'7px 8px', fontWeight:700, color:'#0d3b66', borderBottom:'1px solid #f0f4f8' }}>{fmt(r['Total'])}</td>
                          <td style={{ padding:'7px 8px', color:'#27ae60', borderBottom:'1px solid #f0f4f8' }}>{fmt(r['Visiteurs'])}</td>
                          <td style={{ padding:'7px 8px', color:'#1e8449', fontWeight:600, borderBottom:'1px solid #f0f4f8' }}>{fmtK(r['Offrandes ordinaires'])}</td>
                          <td style={{ padding:'7px 8px', color:'#d68910', fontWeight:600, borderBottom:'1px solid #f0f4f8' }}>{fmtK(r['Dîmes'])}</td>
                          <td style={{ padding:'7px 8px', color:'#148f77', borderBottom:'1px solid #f0f4f8' }}>{fmtK(r['Actions de grâce'])}</td>
                        </tr>
                      ) : null;
                    })}
                    {/* Ligne totaux */}
                    {(() => {
                      const recs = cultes.filter(r => r.month === currentMonth && r.sunday_num === currentSunday);
                      return (
                        <tr style={{ background:'#eef4ff', fontWeight:700 }}>
                          <td style={{ padding:'8px 8px', color:'#0d3b66', borderTop:'2px solid #c5d5e8' }}>TOTAL</td>
                          <td style={{ padding:'8px 8px', color:'#2e86c1', borderTop:'2px solid #c5d5e8' }}>{fmt(recs.reduce((s,r)=>s+(r['Hommes']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#e74c3c', borderTop:'2px solid #c5d5e8' }}>{fmt(recs.reduce((s,r)=>s+(r['Femmes']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#f39c12', borderTop:'2px solid #c5d5e8' }}>{fmt(recs.reduce((s,r)=>s+(r['Enfants']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#8e44ad', borderTop:'2px solid #c5d5e8' }}>{fmt(recs.reduce((s,r)=>s+(r['Ecodim']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#0d3b66', borderTop:'2px solid #c5d5e8' }}>{fmt(recs.reduce((s,r)=>s+(r['Total']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#27ae60', borderTop:'2px solid #c5d5e8' }}>{fmt(recs.reduce((s,r)=>s+(r['Visiteurs']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#1e8449', borderTop:'2px solid #c5d5e8' }}>{fmtK(recs.reduce((s,r)=>s+(r['Offrandes ordinaires']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#d68910', borderTop:'2px solid #c5d5e8' }}>{fmtK(recs.reduce((s,r)=>s+(r['Dîmes']||0),0))}</td>
                          <td style={{ padding:'8px 8px', color:'#148f77', borderTop:'2px solid #c5d5e8' }}>{fmtK(recs.reduce((s,r)=>s+(r['Actions de grâce']||0),0))}</td>
                        </tr>
                      );
                    })()}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

      ) : (
      /* ════════════════ VUE STATISTIQUES ════════════════ */
      <>
      {/* KPI Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12 }}>
        <StatCard label="Moy. fidèles / dim." value={avg}     sub={`${attSeries.length} dimanches`} color="#0d3b66" icon="👥" />
        <StatCard label="Offrandes"            value={grandOff} sub="FCFA"                           color="#1e8449" icon="💵" />
        <StatCard label="Dîmes"                value={grandDim} sub="FCFA"                           color="#d68910" icon="🙏" />
        <StatCard label="Actions de grâce"     value={grandAG}  sub="FCFA"                           color="#148f77" icon="✨" />
      </div>

      {/* Filtres effectifs */}
      <div style={{ background:'#fff', borderRadius:12, padding:'12px 14px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
        <p style={{ margin:'0 0 10px', fontSize:12, fontWeight:700, color:'#0d3b66' }}>
          🎛️ Effectifs à afficher sur le graphique de fréquentation
        </p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
          {ATT_FIELDS.map(f => (
            <FilterToggle key={f.key} field={f} active={activeAtt.has(f.key)} onToggle={toggleField} />
          ))}
        </div>
        <p style={{ margin:'8px 0 0', fontSize:10, color:'#aaa' }}>
          Cliquez pour activer/désactiver — au moins un effectif doit rester sélectionné
        </p>
      </div>

      {/* Regional attendance chart */}
      <ExportableChart
        title="📈 Fréquentation régionale par dimanche"
        subtitle="Cumul de toutes les églises — chaque point = un dimanche"
        filename="frequentation-regionale-HOS"
        height={220}
      >
        <LineChart data={attSeries} margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xProps} />
          <YAxis tick={{fontSize:10}} width={40} tickFormatter={fmtK} />
          <Tooltip contentStyle={ttStyle} formatter={(v,n)=>[fmt(v),n]} labelFormatter={l=>`Dim. ${l}`} />
          <Legend wrapperStyle={{fontSize:11}} />
          {ATT_FIELDS.map(f => (
            <Line
              key={f.key}
              type="monotone"
              dataKey={f.key}
              stroke={activeAtt.has(f.key) ? f.color : 'transparent'}
              strokeWidth={f.solid ? 2.5 : 1.5}
              dot={f.solid && activeAtt.has(f.key) ? {r:4,fill:f.color,stroke:'#fff',strokeWidth:1.5} : false}
              strokeDasharray={f.solid ? undefined : '5 3'}
              name={f.label}
              hide={!activeAtt.has(f.key)}
            />
          ))}
        </LineChart>
      </ExportableChart>

      {/* Regional finance chart */}
      <ExportableChart
        title="💰 Finances régionales par dimanche"
        subtitle="Offrandes ordinaires · Dîmes · Actions de grâce (FCFA)"
        filename="finances-regionales-HOS"
        height={220}
      >
        <LineChart data={finSeries} margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xProps} />
          <YAxis tick={{fontSize:10}} width={48} tickFormatter={fmtK} />
          <Tooltip contentStyle={ttStyle} formatter={(v,n)=>[`${fmt(v)} F`,n]} labelFormatter={l=>`Dim. ${l}`} />
          <Legend wrapperStyle={{fontSize:11}} />
          <Line type="monotone" dataKey="Offrandes ordinaires" stroke="#1e8449" strokeWidth={2.5} dot={{r:4,fill:'#1e8449',stroke:'#fff',strokeWidth:1.5}} name="Offrandes" />
          <Line type="monotone" dataKey="Dîmes"                stroke="#d68910" strokeWidth={2}   dot={{r:4,fill:'#d68910',stroke:'#fff',strokeWidth:1.5}} name="Dîmes" />
          <Line type="monotone" dataKey="Actions de grâce"     stroke="#148f77" strokeWidth={1.5} dot={false} strokeDasharray="4 3" name="Ag. de grâce" />
        </LineChart>
      </ExportableChart>

      {/* Top 8 churches */}
      <ExportableChart
        title="🏆 Top 8 — Fréquentation cumulée par église"
        filename="top8-eglises-HOS"
        height={200}
      >
        <BarChart data={top8} layout="vertical" margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis type="number" tick={{fontSize:9}} tickFormatter={fmtK} />
          <YAxis dataKey="name" type="category" tick={{fontSize:9}} width={105} />
          <Tooltip formatter={v=>fmt(v)} />
          <Bar dataKey="value" name="Fidèles" radius={[0,6,6,0]}>
            {top8.map((_,i) => <Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ExportableChart>

      {/* Summary table */}
      <div style={{ background:'#fff', borderRadius:14, padding:'16px 12px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
        <p style={{ margin:'0 0 12px', fontSize:14, fontWeight:700, color:'#0d3b66' }}>📋 Résumé par église</p>
        <div style={{ overflowX:'auto', WebkitOverflowScrolling:'touch' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <thead>
              <tr style={{ background:'#f5f8fc' }}>
                {['Église','Fidèles','Offrandes','Dîmes','Ag.Grâce','Cultes',''].map(h=>(
                  <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontWeight:600, color:'#6b7a8d', borderBottom:'1px solid #e0e8f0', fontSize:11, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.map((c,i)=>(
                <tr key={i} style={{ background:i%2===0?'#fff':'#fbfcff' }}>
                  <td style={{ padding:'8px 10px', fontWeight:600, color:'#1a2636', whiteSpace:'nowrap', borderBottom:'1px solid #f0f4f8' }}>{c.church}</td>
                  <td style={{ padding:'8px 10px', fontWeight:700, color:'#0d3b66', borderBottom:'1px solid #f0f4f8' }}>{fmt(c.total)}</td>
                  <td style={{ padding:'8px 10px', color:'#1e8449', fontWeight:600, borderBottom:'1px solid #f0f4f8' }}>{fmtK(c.off)}</td>
                  <td style={{ padding:'8px 10px', color:'#d68910', fontWeight:600, borderBottom:'1px solid #f0f4f8' }}>{fmtK(c.dim)}</td>
                  <td style={{ padding:'8px 10px', color:'#148f77', borderBottom:'1px solid #f0f4f8' }}>{fmtK(c.ag)}</td>
                  <td style={{ padding:'8px 10px', color:'#6b7a8d', borderBottom:'1px solid #f0f4f8' }}>{c.records}</td>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #f0f4f8' }}>
                    <button onClick={() => setDrillChurch(c.church)}
                      style={{ background:'#0d3b66', color:'#fff', border:'none', borderRadius:6, padding:'4px 10px', cursor:'pointer', fontSize:11, fontWeight:600 }}>
                      Détail →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      </>
      )}
    </div>
  );
}

  const finSeries = aggregatePerSunday(cultes, ['Offrandes ordinaires','Dîmes','Actions de grâce']);

  const summary = churches.map(c => {
    const cd = cultes.filter(r => r.church === c);
    return {
      church: c,
      total:  cd.reduce((s,r) => s+(r['Total']||0), 0),
      off:    cd.reduce((s,r) => s+(r['Offrandes ordinaires']||0), 0),
      dim:    cd.reduce((s,r) => s+(r['Dîmes']||0), 0),
      ag:     cd.reduce((s,r) => s+(r['Actions de grâce']||0), 0),
      records: cd.length
    };
  }).sort((a,b) => b.total - a.total);

  const grandOff = summary.reduce((s,c) => s+c.off, 0);
  const grandDim = summary.reduce((s,c) => s+c.dim, 0);
  const grandAG  = summary.reduce((s,c) => s+c.ag, 0);
  const grandAtt = summary.reduce((s,c) => s+c.total, 0);
  const avg = attSeries.length ? Math.round(grandAtt / attSeries.length) : 0;
  const top8 = summary.slice(0,8).map(c => ({ name: c.church.length>14 ? c.church.slice(0,13)+'…' : c.church, value: c.total }));

  return (
    <div style={{ display:'grid', gap:14 }}>
      {/* Header with EACMG branding */}
      <div style={{ background:'linear-gradient(135deg,#0a3055,#0d3b66)', borderRadius:14, padding:'18px 20px', color:'#fff', boxShadow:'0 4px 20px rgba(13,59,102,0.35)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:8 }}>
          <div>
            <p style={{ margin:'0 0 2px', fontSize:11, opacity:0.7, textTransform:'uppercase', letterSpacing:0.8 }}>Tableau de bord régional</p>
            <h2 style={{ margin:'0 0 4px', fontSize:18, fontWeight:800 }}>🌍 Haut-Ogooué Sud</h2>
            <p style={{ margin:0, fontSize:11, opacity:0.6 }}>EACMG · {churches.length} église{churches.length>1?'s':''} · {cultes.length} cultes enregistrés</p>
          </div>
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            <div style={{ background:'rgba(255,255,255,0.12)', borderRadius:8, padding:'8px 14px', textAlign:'center' }}>
              <div style={{ fontSize:18, fontWeight:800 }}>{fmtK(grandAtt)}</div>
              <div style={{ fontSize:10, opacity:0.7 }}>Fidèles total</div>
            </div>
            <div style={{ background:'rgba(255,255,255,0.12)', borderRadius:8, padding:'8px 14px', textAlign:'center' }}>
              <div style={{ fontSize:18, fontWeight:800 }}>{fmtK(grandOff+grandDim)}</div>
              <div style={{ fontSize:10, opacity:0.7 }}>FCFA collectés</div>
            </div>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12 }}>
        <StatCard label="Moy. fidèles / dim." value={avg}     sub={`${attSeries.length} dimanches`} color="#0d3b66" icon="👥" />
        <StatCard label="Offrandes"            value={grandOff} sub="FCFA"                           color="#1e8449" icon="💵" />
        <StatCard label="Dîmes"                value={grandDim} sub="FCFA"                           color="#d68910" icon="🙏" />
        <StatCard label="Actions de grâce"     value={grandAG}  sub="FCFA"                           color="#148f77" icon="✨" />
      </div>

      {/* Regional attendance chart */}
      <ExportableChart
        title="📈 Fréquentation régionale par dimanche"
        subtitle="Cumul de toutes les églises — chaque point = un dimanche"
        filename="frequentation-regionale-HOS"
        height={220}
      >
        <LineChart data={attSeries} margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xProps} />
          <YAxis tick={{fontSize:10}} width={40} tickFormatter={fmtK} />
          <Tooltip contentStyle={ttStyle} formatter={(v,n)=>[fmt(v),n]} labelFormatter={l=>`Dim. ${l}`} />
          <Legend wrapperStyle={{fontSize:11}} />
          <Line type="monotone" dataKey="Total"     stroke="#0d3b66" strokeWidth={2.5} dot={{r:4,fill:'#0d3b66',stroke:'#fff',strokeWidth:1.5}} name="Total fidèles" />
          <Line type="monotone" dataKey="Visiteurs" stroke="#27ae60" strokeWidth={1.5} dot={false} strokeDasharray="4 3" name="Visiteurs" />
        </LineChart>
      </ExportableChart>

      {/* Regional finance chart */}
      <ExportableChart
        title="💰 Finances régionales par dimanche"
        subtitle="Offrandes ordinaires · Dîmes · Actions de grâce (FCFA)"
        filename="finances-regionales-HOS"
        height={220}
      >
        <LineChart data={finSeries} margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xProps} />
          <YAxis tick={{fontSize:10}} width={48} tickFormatter={fmtK} />
          <Tooltip contentStyle={ttStyle} formatter={(v,n)=>[`${fmt(v)} F`,n]} labelFormatter={l=>`Dim. ${l}`} />
          <Legend wrapperStyle={{fontSize:11}} />
          <Line type="monotone" dataKey="Offrandes ordinaires" stroke="#1e8449" strokeWidth={2.5} dot={{r:4,fill:'#1e8449',stroke:'#fff',strokeWidth:1.5}} name="Offrandes" />
          <Line type="monotone" dataKey="Dîmes"                stroke="#d68910" strokeWidth={2}   dot={{r:4,fill:'#d68910',stroke:'#fff',strokeWidth:1.5}} name="Dîmes" />
          <Line type="monotone" dataKey="Actions de grâce"     stroke="#148f77" strokeWidth={1.5} dot={false} strokeDasharray="4 3" name="Ag. de grâce" />
        </LineChart>
      </ExportableChart>

      {/* Top 8 churches */}
      <ExportableChart
        title="🏆 Top 8 — Fréquentation cumulée par église"
        filename="top8-eglises-HOS"
        height={200}
      >
        <BarChart data={top8} layout="vertical" margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis type="number" tick={{fontSize:9}} tickFormatter={fmtK} />
          <YAxis dataKey="name" type="category" tick={{fontSize:9}} width={105} />
          <Tooltip formatter={v=>fmt(v)} />
          <Bar dataKey="value" name="Fidèles" radius={[0,6,6,0]}>
            {top8.map((_,i) => <Cell key={i} fill={CHART_COLORS[i%CHART_COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ExportableChart>

      {/* Summary table */}
      <div style={{ background:'#fff', borderRadius:14, padding:'16px 12px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
        <p style={{ margin:'0 0 12px', fontSize:14, fontWeight:700, color:'#0d3b66' }}>📋 Résumé par église</p>
        <div style={{ overflowX:'auto', WebkitOverflowScrolling:'touch' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <thead>
              <tr style={{ background:'#f5f8fc' }}>
                {['Église','Fidèles','Offrandes','Dîmes','Ag.Grâce','Cultes',''].map(h=>(
                  <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontWeight:600, color:'#6b7a8d', borderBottom:'1px solid #e0e8f0', fontSize:11, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {summary.map((c,i)=>(
                <tr key={i} style={{ background:i%2===0?'#fff':'#fbfcff' }}>
                  <td style={{ padding:'8px 10px', fontWeight:600, color:'#1a2636', whiteSpace:'nowrap', borderBottom:'1px solid #f0f4f8' }}>{c.church}</td>
                  <td style={{ padding:'8px 10px', fontWeight:700, color:'#0d3b66', borderBottom:'1px solid #f0f4f8' }}>{fmt(c.total)}</td>
                  <td style={{ padding:'8px 10px', color:'#1e8449', fontWeight:600, borderBottom:'1px solid #f0f4f8' }}>{fmtK(c.off)}</td>
                  <td style={{ padding:'8px 10px', color:'#d68910', fontWeight:600, borderBottom:'1px solid #f0f4f8' }}>{fmtK(c.dim)}</td>
                  <td style={{ padding:'8px 10px', color:'#148f77', borderBottom:'1px solid #f0f4f8' }}>{fmtK(c.ag)}</td>
                  <td style={{ padding:'8px 10px', color:'#6b7a8d', borderBottom:'1px solid #f0f4f8' }}>{c.records}</td>
                  <td style={{ padding:'8px 10px', borderBottom:'1px solid #f0f4f8' }}>
                    <button onClick={() => setDrillChurch(c.church)}
                      style={{ background:'#0d3b66', color:'#fff', border:'none', borderRadius:6, padding:'4px 10px', cursor:'pointer', fontSize:11, fontWeight:600 }}>
                      Détail →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
