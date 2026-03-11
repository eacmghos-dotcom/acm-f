// ============================================================
// Chart Export Utility — EACMG
// Exports a chart div to PNG image or prints to PDF
// Usage: exportChartAsPng(ref, 'nom-du-fichier')
// ============================================================

/**
 * Export a React ref element as a PNG image download.
 * Uses html2canvas loaded via CDN at runtime (no install needed).
 */
export async function exportChartAsPng(elementRef, filename = 'graphique') {
  if (!elementRef?.current) return;

  // Dynamically load html2canvas if not already loaded
  if (!window.html2canvas) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  }

  try {
    const canvas = await window.html2canvas(elementRef.current, {
      backgroundColor: '#ffffff',
      scale: 2,           // Retina quality
      logging: false,
      useCORS: true,
    });

    const link = document.createElement('a');
    link.download = `${filename}-${today()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (err) {
    console.error('Export PNG failed:', err);
    alert('Erreur lors de l\'export. Veuillez réessayer.');
  }
}

/**
 * Export a React ref element as PDF (print dialog).
 * Captures the chart and opens a print-friendly window.
 */
export async function exportChartAsPdf(elementRef, title = 'Graphique EACMG', subtitle = '') {
  if (!elementRef?.current) return;

  if (!window.html2canvas) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
  }

  try {
    const canvas = await window.html2canvas(elementRef.current, {
      backgroundColor: '#ffffff',
      scale: 2,
      logging: false,
    });

    const imgData = canvas.toDataURL('image/png');
    const w = window.open('', '_blank');
    w.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${title}</title>
          <style>
            @page { margin: 15mm; }
            body { margin:0; font-family: -apple-system, sans-serif; color: #1a2636; }
            .header { display:flex; align-items:center; gap:12px; padding-bottom:12px; border-bottom:2px solid #0d3b66; margin-bottom:16px; }
            .header-text h1 { margin:0; font-size:16px; color:#0d3b66; }
            .header-text p { margin:4px 0 0; font-size:11px; color:#6b7a8d; }
            .stripe { height:4px; background:linear-gradient(90deg,#006233,#fcd116,#003d8f); margin-bottom:16px; border-radius:2px; }
            img { max-width:100%; height:auto; border-radius:8px; }
            .footer { margin-top:14px; font-size:10px; color:#aaa; text-align:center; }
          </style>
        </head>
        <body>
          <div class="stripe"></div>
          <div class="header">
            <div class="header-text">
              <h1>EACMG — ${title}</h1>
              <p>${subtitle} · Région Synodale Haut-Ogooué Sud · Exporté le ${today(true)}</p>
            </div>
          </div>
          <img src="${imgData}" />
          <div class="footer">Église de l'Alliance Chrétienne et Missionnaire du Gabon · eacmghos@gmail.com</div>
          <script>window.onload = () => { window.print(); }<\/script>
        </body>
      </html>
    `);
    w.document.close();
  } catch (err) {
    console.error('Export PDF failed:', err);
    alert('Erreur lors de l\'export PDF. Veuillez réessayer.');
  }
}

// ---- helpers ----
function today(long = false) {
  const d = new Date();
  if (long) return d.toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' });
  return d.toISOString().slice(0, 10);
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}
