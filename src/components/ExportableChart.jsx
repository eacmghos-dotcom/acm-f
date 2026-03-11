import { useRef, useState } from 'react';
import { ResponsiveContainer } from 'recharts';
import { exportChartAsPng, exportChartAsPdf } from '../lib/exportChart';

/**
 * Wraps any chart with a title bar and PNG/PDF export buttons.
 *
 * Props:
 *   title     — chart title string
 *   subtitle  — smaller subtitle string
 *   filename  — base filename for export (no extension)
 *   height    — chart height in px (default 230)
 *   children  — the recharts chart element (without ResponsiveContainer)
 */
export default function ExportableChart({ title, subtitle, filename, height = 230, children }) {
  const ref = useRef(null);
  const [exporting, setExporting] = useState(false);

  const doExport = async (type) => {
    setExporting(true);
    try {
      if (type === 'png') await exportChartAsPng(ref, filename || title);
      else                await exportChartAsPdf(ref, title, subtitle || '');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div style={{ background:'#fff', borderRadius:14, boxShadow:'0 2px 10px rgba(0,30,60,0.07)', overflow:'hidden' }}>
      {/* Title bar */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', padding:'16px 16px 0' }}>
        <div>
          <p style={{ margin:0, fontSize:14, fontWeight:700, color:'#0d3b66' }}>{title}</p>
          {subtitle && <p style={{ margin:'2px 0 0', fontSize:11, color:'#aaa' }}>{subtitle}</p>}
        </div>

        {/* Export buttons */}
        <div style={{ display:'flex', gap:6, flexShrink:0, marginLeft:8 }}>
          <button
            onClick={() => doExport('png')}
            disabled={exporting}
            title="Télécharger en image PNG"
            style={exportBtn('#0d3b66')}
          >
            {exporting ? '⏳' : '🖼️'} PNG
          </button>
          <button
            onClick={() => doExport('pdf')}
            disabled={exporting}
            title="Exporter en PDF / imprimer"
            style={exportBtn('#1e8449')}
          >
            {exporting ? '⏳' : '📄'} PDF
          </button>
        </div>
      </div>

      {/* Chart area — captured by html2canvas */}
      <div ref={ref} style={{ padding:'12px 8px 14px', background:'#fff' }}>
        <ResponsiveContainer width="100%" height={height}>
          {children}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

const exportBtn = (color) => ({
  background: 'none',
  border: `1px solid ${color}22`,
  borderRadius: 6,
  color: color,
  fontSize: 11,
  fontWeight: 600,
  padding: '4px 8px',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  gap: 3,
  whiteSpace: 'nowrap',
  opacity: 0.85,
  transition: 'opacity 0.15s',
});
