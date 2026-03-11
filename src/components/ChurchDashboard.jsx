import { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { buildSundaySeries, fmt, fmtK } from '../lib/constants';
import ExportableChart from './ExportableChart';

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
const td = { padding:'7px 10px', color:'#444', borderBottom:'1px solid #f0f4f8' };

export default function ChurchDashboard({ cultes, church }) {
  const [activeAtt, setActiveAtt] = useState(new Set(['Total']));

  const toggleField = key => {
    setActiveAtt(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        if (next.size === 1) return prev; // garder au moins 1 actif
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const cd = cultes.filter(r => r.church === church);
  const attSeries = buildSundaySeries(cd, ATT_FIELDS.map(f => f.key));
  const finSeries = buildSundaySeries(cd, ['Offrandes ordinaires','Dimes','Actions de grace']);

  const totalOff = cd.reduce((s,r) => s + (r['Offrandes ordinaires']||0), 0);
  const totalDim = cd.reduce((s,r) => s + (r['Dîmes']||0), 0);
  const totalAG  = cd.reduce((s,r) => s + (r['Actions de grâce']||0), 0);
  const avg = attSeries.length ? Math.round(cd.reduce((s,r)=>s+(r['Total']||0),0) / attSeries.length) : 0;

  return (
    <div style={{ display:'grid', gap:14 }}>
      <div style={{ display:'flex', alignItems:'center', gap:10, flexWrap:'wrap' }}>
        <h2 style={{ margin:0, color:'#0d3b66', fontSize:18, fontWeight:800 }}>📊 {church}</h2>
        <span style={{ fontSize:11, color:'#aaa' }}>EACMG · Haut-Ogooué Sud</span>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'repeat(2,1fr)', gap:12 }}>
        <StatCard label="Moy. fidèles / dim." value={avg}       sub={`${attSeries.length} cultes`} color="#0d3b66" icon="👥" />
        <StatCard label="Offrandes"            value={totalOff} sub="FCFA cumulé"                   color="#1e8449" icon="💵" />
        <StatCard label="Dîmes"                value={totalDim} sub="FCFA cumulé"                   color="#d68910" icon="🙏" />
        <StatCard label="Actions de grâce"     value={totalAG}  sub="FCFA cumulé"                   color="#148f77" icon="✨" />
      </div>

      {/* ── Filtres effectifs ── */}
      <div style={{ background:'#fff', borderRadius:12, padding:'12px 14px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
        <p style={{ margin:'0 0 10px', fontSize:12, fontWeight:700, color:'#0d3b66' }}>
          🎛️ Effectifs à afficher sur le graphique
        </p>
        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
          {ATT_FIELDS.map(f => (
            <FilterToggle key={f.key} field={f} active={activeAtt.has(f.key)} onToggle={toggleField} />
          ))}
        </div>
        <p style={{ margin:'8px 0 0', fontSize:10, color:'#aaa' }}>
          Cliquez sur un bouton pour l'activer/désactiver — au moins un effectif doit rester sélectionné
        </p>
      </div>

      <ExportableChart
        title="📈 Fréquentation par dimanche"
        subtitle="Chaque point = un culte du dimanche"
        filename={`frequentation-${church.replace(/\s+/g,'-')}`}
        height={230}
      >
        <LineChart data={attSeries} margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xProps} />
          <YAxis tick={{fontSize:10}} width={36} />
          <Tooltip contentStyle={ttStyle} formatter={(v,n)=>[fmt(v),n]} labelFormatter={l=>`Culte ${l}`} />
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

      <ExportableChart
        title="💰 Finances par dimanche"
        subtitle="Offrandes ordinaires · Dîmes · Actions de grâce (FCFA)"
        filename={`finances-${church.replace(/\s+/g,'-')}`}
        height={230}
      >
        <LineChart data={finSeries} margin={{ left:0, right:8 }}>
          <CartesianGrid {...gridProps} />
          <XAxis {...xProps} />
          <YAxis tick={{fontSize:10}} width={44} tickFormatter={fmtK} />
          <Tooltip contentStyle={ttStyle} formatter={(v,n)=>[`${fmt(v)} F`,n]} labelFormatter={l=>`Culte ${l}`} />
          <Legend wrapperStyle={{fontSize:11}} />
          <Line type="monotone" dataKey="Offrandes ordinaires" stroke="#1e8449" strokeWidth={2.5} dot={{r:4,fill:'#1e8449',stroke:'#fff',strokeWidth:1.5}} name="Offrandes" />
          <Line type="monotone" dataKey="Dimes"                stroke="#d68910" strokeWidth={2}   dot={{r:4,fill:'#d68910',stroke:'#fff',strokeWidth:1.5}} name="Dîmes" />
          <Line type="monotone" dataKey="Actions de grace"     stroke="#148f77" strokeWidth={1.5} dot={false} strokeDasharray="4 3" name="Ag. de grâce" />
        </LineChart>
      </ExportableChart>

      <div style={{ background:'#fff', borderRadius:14, padding:'16px 12px', boxShadow:'0 2px 10px rgba(0,30,60,0.07)' }}>
        <p style={{ margin:'0 0 12px', fontSize:14, fontWeight:700, color:'#0d3b66' }}>📋 Historique des cultes</p>
        <div style={{ overflowX:'auto', WebkitOverflowScrolling:'touch' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:12 }}>
            <thead>
              <tr style={{ background:'#f5f8fc' }}>
                {['Mois','D.','Date','H','F','Enf.','Éco.','Total','Vis.','Dîmes','Offrandes','Ag. Grâce'].map(h=>(
                  <th key={h} style={{ padding:'8px 10px', textAlign:'left', fontWeight:600, color:'#6b7a8d', borderBottom:'1px solid #e0e8f0', fontSize:11, whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cd.map((r,i)=>(
                <tr key={i} style={{ background:i%2===0?'#fff':'#fbfcff' }}>
                  <td style={td}>{r.month}</td>
                  <td style={{...td,fontWeight:700}}>{r.sunday_num}</td>
                  <td style={{...td,whiteSpace:'nowrap'}}>{r.date||'—'}</td>
                  <td style={td}>{fmt(r['Hommes'])}</td>
                  <td style={td}>{fmt(r['Femmes'])}</td>
                  <td style={td}>{fmt(r['Enfants'])}</td>
                  <td style={td}>{fmt(r['Ecodim'])}</td>
                  <td style={{...td,fontWeight:700,color:'#0d3b66'}}>{fmt(r['Total'])}</td>
                  <td style={td}>{fmt(r['Visiteurs'])}</td>
                  <td style={{...td,color:'#d68910',fontWeight:600}}>{fmtK(r['Dîmes'])}</td>
                  <td style={{...td,color:'#1e8449',fontWeight:600}}>{fmtK(r['Offrandes ordinaires'])}</td>
                  <td style={{...td,color:'#148f77'}}>{fmtK(r['Actions de grâce'])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
