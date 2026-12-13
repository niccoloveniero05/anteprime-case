/* pdf.js · un PDF A4 scritto a mano, senza librerie (Luca 13/12: «Scarica PDF» nei Conti, disegno su Figma colonna 12).
   Solo quello che serve a un elenco schematico: testo in Helvetica normale e grassetto (i caratteri di base di ogni PDF,
   niente da incorporare), righe sottili, più pagine. Le scritte passano in WinAnsi (accenti, €, ·, –); le larghezze
   dei caratteri (dalle tabelle di Helvetica) servono per allineare a destra gli importi e per accorciare le scritte
   troppo lunghe. Uso: new PaginaPDF() → .testo() e .riga() → creaPDF([pagine], titolo) dà i byte del file. */
const PDF_A4 = [595.28, 841.89];
const LARGHEZZE_PDF = (() => {
  // larghezze su 1000 dei caratteri da 32 (spazio) a 126 (~): Helvetica e Helvetica-Bold
  const normale = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556, 1015,
    667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611,
    278, 278, 278, 469, 556, 333,
    556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500,
    334, 260, 334, 584];
  const grassetto = [278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
    556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611, 975,
    722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611,
    333, 278, 333, 584, 556, 333,
    556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500,
    389, 280, 389, 584];
  const altri = { '€': [556, 556], '·': [278, 278], '–': [556, 556], '−': [556, 556], '—': [1000, 1000], '…': [1000, 1000],
    '’': [222, 278], '‘': [222, 278], '«': [556, 556], '»': [556, 556], 'ª': [370, 370], 'º': [365, 365], '°': [400, 400],
    'à': [556, 556], 'á': [556, 556], 'è': [556, 556], 'é': [556, 556], 'ì': [278, 278], 'í': [278, 278],
    'ò': [556, 611], 'ó': [556, 611], 'ù': [556, 611], 'ú': [556, 611], 'À': [667, 722], 'È': [667, 667], 'É': [667, 667] };
  const n = {}, g = {};
  for (let c = 32; c <= 126; c++) { n[String.fromCharCode(c)] = normale[c - 32]; g[String.fromCharCode(c)] = grassetto[c - 32]; }
  for (const [ch, [a, b]] of Object.entries(altri)) { n[ch] = a; g[ch] = b; }
  return { n, g };
})();
const larghezzaPDF = (testo, corpo, grassetto) => {
  const t = grassetto ? LARGHEZZE_PDF.g : LARGHEZZE_PDF.n;
  let w = 0;
  for (const ch of testo) w += t[ch] ?? 556;
  return (w * corpo) / 1000;
};
// i caratteri fuori dall'ASCII che WinAnsi mette tra 128 e 159; «−» (meno) diventa «–», che Helvetica ha
const WIN_ANSI = { '€': 0x80, '‚': 0x82, '„': 0x84, '…': 0x85, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '•': 0x95,
  '–': 0x96, '—': 0x97, '−': 0x96, ' ': 0x20 };
function testoPDF(s) { // un byte per carattere, con \ ( ) protetti; quello che non c'è diventa «?»
  let out = '';
  for (const ch of String(s)) {
    const c = ch.codePointAt(0);
    const b = WIN_ANSI[ch] ?? ((c >= 32 && c < 127) || (c >= 0xa0 && c <= 0xff) ? c : 63);
    if (b === 40 || b === 41 || b === 92) out += '\\';
    out += String.fromCharCode(b);
  }
  return out;
}
// accorcia una scritta finché non ci sta nella larghezza, e mette «…»
function accorciaPDF(s, corpo, grassetto, max) {
  if (larghezzaPDF(s, corpo, grassetto) <= max) return s;
  let t = s;
  while (t.length > 1 && larghezzaPDF(`${t}…`, corpo, grassetto) > max) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
}
class PaginaPDF {
  constructor() { this.op = []; }
  // y = la linea di base del testo, misurata dall'alto del foglio (come su Figma); grigio: 0 nero, 1 bianco
  testo(s, x, y, corpo, { grassetto = false, grigio = 0.07, destra = false } = {}) {
    const X = destra ? x - larghezzaPDF(s, corpo, grassetto) : x;
    this.op.push(`BT /${grassetto ? 'F2' : 'F1'} ${corpo} Tf ${grigio} g ${X.toFixed(2)} ${(PDF_A4[1] - y).toFixed(2)} Td (${testoPDF(s)}) Tj ET`);
  }
  riga(x1, x2, y, { grigio = 0.07, spessore = 0.5 } = {}) {
    const Y = (PDF_A4[1] - y).toFixed(2);
    this.op.push(`${grigio} G ${spessore} w ${x1.toFixed(2)} ${Y} m ${x2.toFixed(2)} ${Y} l S`);
  }
}
function creaPDF(pagine, titolo) {
  const oggetti = [];
  const nuovo = (s = '') => { oggetti.push(s); return oggetti.length; };
  const catalogo = nuovo(), albero = nuovo();
  const f1 = nuovo('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = nuovo('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const figli = pagine.map((p) => {
    const flusso = p.op.join('\n');
    const contenuto = nuovo(`<< /Length ${flusso.length} >>\nstream\n${flusso}\nendstream`);
    return nuovo(`<< /Type /Page /Parent ${albero} 0 R /MediaBox [0 0 ${PDF_A4[0]} ${PDF_A4[1]}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${contenuto} 0 R >>`);
  });
  oggetti[catalogo - 1] = `<< /Type /Catalog /Pages ${albero} 0 R >>`;
  oggetti[albero - 1] = `<< /Type /Pages /Kids [${figli.map((k) => `${k} 0 R`).join(' ')}] /Count ${figli.length} >>`;
  const info = nuovo(`<< /Title (${testoPDF(titolo)}) /Producer (Gestionale Veniello) >>`);
  let out = '%PDF-1.4\n%âãÏÓ\n';
  const posizioni = [];
  oggetti.forEach((s, i) => { posizioni.push(out.length); out += `${i + 1} 0 obj\n${s}\nendobj\n`; });
  const xref = out.length;
  out += `xref\n0 ${oggetti.length + 1}\n0000000000 65535 f \n${posizioni.map((p) => `${String(p).padStart(10, '0')} 00000 n \n`).join('')}`;
  out += `trailer\n<< /Size ${oggetti.length + 1} /Root ${catalogo} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const byte = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) byte[i] = out.charCodeAt(i) & 255;
  return byte;
}
