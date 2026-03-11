export const MONTHS_ORDER = ["Sept","Oct","Nov","Déc","Janv","Fév","Mars","Avril","Mai","Juin","Juil","Aout"];
export const MONTH_LABELS = { "Sept":"Sep","Oct":"Oct","Nov":"Nov","Déc":"Déc","Janv":"Jan","Fév":"Fév","Mars":"Mar","Avril":"Avr","Mai":"Mai","Juin":"Jun","Juil":"Jul","Aout":"Aoû" };
export const CHART_COLORS = ["#1a5276","#2e86c1","#1abc9c","#27ae60","#f39c12","#e74c3c","#8e44ad","#d35400","#16a085","#2980b9"];

export const RESOURCE_TYPES = ["Note","Procès-verbal","Calendrier","Annonce","Autre"];
export const RESOURCE_COLORS = {
  "Note": "#0d3b66", "Procès-verbal": "#7d3c98", "Calendrier": "#1e8449",
  "Annonce": "#c0392b", "Autre": "#d68910"
};

export const fmt  = n => n == null ? "—" : Number(n).toLocaleString("fr-FR");
export const fmtK = v => v == null ? "—" : v >= 1000000 ? `${(v/1e6).toFixed(1)}M` : v >= 1000 ? `${(v/1000).toFixed(0)}k` : String(v);

export function buildSundaySeries(data, fields) {
  return [...data]
    .sort((a,b) => {
      const m = MONTHS_ORDER.indexOf(a.month) - MONTHS_ORDER.indexOf(b.month);
      return m !== 0 ? m : a.sunday_num - b.sunday_num;
    })
    .filter(r => fields.some(f => r[f] != null))
    .map(r => {
      const p = { label: `${MONTH_LABELS[r.month]||r.month} S${r.sunday_num}`, month: r.month, sunday_num: r.sunday_num, date: r.date };
      fields.forEach(f => { p[f] = r[f] ?? 0; });
      return p;
    });
}

export function aggregatePerSunday(data, fields) {
  const slots = {};
  data.forEach(r => {
    const key = `${MONTHS_ORDER.indexOf(r.month)}_${r.sunday_num}`;
    if (!slots[key]) slots[key] = { label: `${MONTH_LABELS[r.month]||r.month} S${r.sunday_num}`, month: r.month, sunday_num: r.sunday_num };
    fields.forEach(f => { if (r[f] != null) slots[key][f] = (slots[key][f]||0) + r[f]; });
  });
  return Object.values(slots).sort((a,b) => {
    const m = MONTHS_ORDER.indexOf(a.month) - MONTHS_ORDER.indexOf(b.month);
    return m !== 0 ? m : a.sunday_num - b.sunday_num;
  });
}
