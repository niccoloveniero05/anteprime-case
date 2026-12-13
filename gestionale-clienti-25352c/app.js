const STATI = ['Contatto', 'Preventivo da mandare', 'Preventivo mandato', 'Anteprima / prova', 'In lavorazione', 'In attesa del cliente', 'Consegnato', 'Chiuso', 'Fermo'];
// Nomi degli stati a schermo (Luca 06/12): nel database restano quelli di prima, a schermo si legge il nome nuovo.
const NOMI_STATO = { 'Preventivo da mandare': 'Preventivo da inviare', 'Preventivo mandato': 'Preventivo inviato', 'Anteprima / prova': 'Demo' };
const statoDetto = (s) => NOMI_STATO[s] || s;
const ETICHETTE_STATO = Object.fromEntries(STATI.map((s) => [s, statoDetto(s)]));
// Cronologia e storico: anche i valori già salvati si leggono coi nomi nuovi (stato; «noi» di chi ha scritto per ultimo = «Veniello»).
// Si traduce una copia della riga prima di disegnarla: i confronti (prima = dopo, «Creato») restano gli stessi.
const valoreDetto = (campo, v) => (campo === 'stato' ? statoDetto(v) : campo === 'ultimo_da' && v === 'noi' ? 'Veniello' : v);
const rigaDetta = (r) => ({ ...r, prima: valoreDetto(r.campo, r.prima), dopo: valoreDetto(r.campo, r.dopo) });
// Abbonamenti Presenza / Crescita / Enterprise (Luca 30/11); «Abbonamento» = quello vecchio, resta per chi ce l'ha ancora
// Sul telefono si spuntano (anche più d'uno): Presenza, Crescita, Enterprise, Abbonamento, Servizio, Niente, Rifiutato.
// Nell'archivio resta un solo valore: «Abbonamento Crescita», «Abbonamento Crescita + servizio», «Servizio singolo»…
const ABBONAMENTI = ['Abbonamento Presenza', 'Abbonamento Crescita', 'Abbonamento Enterprise'];
const ACQUISTI = [...ABBONAMENTI, 'Abbonamento', 'Servizio singolo', ...ABBONAMENTI.map((x) => x + ' + servizio'), 'Abbonamento + servizio', 'Niente', 'Rifiutato'];
const COMPRATO = ACQUISTI.filter((x) => x !== 'Niente' && x !== 'Rifiutato');
const SCELTE_ACQUISTO = ['Presenza', 'Crescita', 'Enterprise', 'Abbonamento', 'Servizio', 'Niente', 'Rifiutato'];
const SCELTE_ABB = ['Presenza', 'Crescita', 'Enterprise', 'Abbonamento'];
function acquistoInScelte(v) {
  if (v === 'Niente' || v === 'Rifiutato') return [v];
  if (v === 'Servizio singolo') return ['Servizio'];
  const m = String(v || '').match(/^Abbonamento(?: (Presenza|Crescita|Enterprise))?( \+ servizio)?$/);
  return m ? [m[1] || 'Abbonamento', ...(m[2] ? ['Servizio'] : [])] : [];
}
function sceltaInAcquisto(l) {
  if (!l.length) return '';
  if (l.includes('Rifiutato')) return 'Rifiutato';
  if (l.includes('Niente')) return 'Niente';
  const abb = SCELTE_ABB.find((x) => l.includes(x));
  const base = abb ? (abb === 'Abbonamento' ? 'Abbonamento' : 'Abbonamento ' + abb) : '';
  if (base) return l.includes('Servizio') ? base + ' + servizio' : base;
  return 'Servizio singolo';
}
// Statistiche: tutti gli abbonamenti con un servizio contano insieme in «Abbonamento + servizio»
const gruppoAcquisto = (v) => (/ \+ servizio$/.test(v || '') ? 'Abbonamento + servizio' : v);
// «Conto chiuso» (Luca 05/12): chiuso apposta anche se mancano dei soldi (sconto o spese del pagamento); la differenza resta
// scritta. Le commissioni trattenute da chi porta il cliente invece si segnano come spesa «Commissioni» (Luca 06/12).
const PAGAMENTI = ['Pagato', 'Pagato in parte', 'Da pagare', 'Da verificare', 'Gratis / niente', 'Conto chiuso'];
// A schermo (Luca 06/12) «Pagato» si legge «Saldato» e «Pagato in parte» «Parziale»: nel database restano i valori di sopra
const ETICHETTE_PAGAMENTO = Object.fromEntries(PAGAMENTI.map((v) => [v, { Pagato: 'Saldato', 'Pagato in parte': 'Parziale' }[v] || v]));
const nomePagamento = (v) => ETICHETTE_PAGAMENTO[v] || v;
const FONTI = ['Giuseppe', 'Passaparola', 'Instagram', 'TikTok', 'Sito Veniello', 'Rivenditore', 'Altro'];
const PERSONE = { N: 'Niccolò', L: 'Luca', G: 'Giuseppe', B: 'Barto', E: 'Elia' };
// Cartella «Area clienti» nel Drive di veniellostudio: una sottocartella per cliente, dentro una per giorno (04/12)
const DRIVE_AREA = 'https://drive.google.com/';
// Cartella personale di ognuno su Drive (Luca 10/12): «Veniello Studio / 04 Team / <Nome>», con le sue istruzioni personalizzate
// e i suoi documenti; si apre dall'Account («La mia cartella»), con l'account Veniello come «Area clienti». Le cartelle le
// crea area-clienti/sito/tools/crea-cartelle-team.mjs (id anche in area-clienti/drive-cartelle.json).
const CARTELLE_TEAM = {
  N: 'https://drive.google.com/',
  L: 'https://drive.google.com/',
  G: 'https://drive.google.com/',
  B: 'https://drive.google.com/',
  E: 'https://drive.google.com/',
};
// la riga «La mia cartella · Drive ↗» dell'Account (niente se si è entrati senza lettera)
const rigaCartellaMia = () => (io?.lettera && CARTELLE_TEAM[io.lettera]
  ? h('button', { type: 'button', class: 'cl-riga', onclick: () => apriDrive(CARTELLE_TEAM[io.lettera]) }, h('span', { class: 'cl-riga-nome' }, 'La mia cartella'),
    h('span', { class: 'cl-riga-valore' }, 'Drive', h('i', { class: 'cl-freccia cl-esce', 'aria-hidden': 'true' }, '↗')))
  : null);
// Su Android apre l'app Drive (se non c'è, la pagina web); altrove la pagina web (Luca 04/12). Stesso modo in sw.js per le notifiche.
function apriDrive(url) {
  if (!/Android/i.test(navigator.userAgent)) { window.open(url, '_blank', 'noopener'); return; }
  const u = new URL(url);
  location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.google.android.apps.docs;S.browser_fallback_url=${encodeURIComponent(url)};end`;
}
// Link di Drive con l'account di Veniello (Luca 09/12): senza `authuser` Drive lo aprirebbe con l'account Google personale.
// Lo usano i pulsanti della scheda del cliente e la riga «Cartella» della task (12/12).
const conAccountDrive = (u) => { const x = new URL(u); if (!x.searchParams.has('authuser')) x.searchParams.set('authuser', 'account-dello-studio'); return x.href; };
const CHIUSI = ['Consegnato', 'Chiuso', 'Fermo'];
const IN_CORSO = ['Anteprima / prova', 'In lavorazione', 'In attesa del cliente'];
// Colori degli stati (Luca, 27/11): tocca a noi = viola/celeste/blu; tocca al cliente = giallo/senape;
// Anteprima / prova = rosa a parte; terminato = verde/verde acqua/grigio. L'arancione è solo di Claude.
const COLORE_STATO = {
  'Preventivo da mandare': 'noi1', 'Contatto': 'noi2', 'In lavorazione': 'noi3',
  'In attesa del cliente': 'cli1', 'Anteprima / prova': 'antep', 'Preventivo mandato': 'cli3',
  'Consegnato': 'fine1', 'Chiuso': 'fine2', 'Fermo': 'fine3',
};
const GRUPPI_STATO = [
  { k: 'noi', nome: 'Tocca a Veniello', stati: ['Preventivo da mandare', 'Contatto', 'In lavorazione'] },
  { k: 'cliente', nome: 'Tocca al cliente', stati: ['In attesa del cliente', 'Preventivo mandato'] },
  { k: 'anteprima', nome: 'Demo / Rifiuto, attesa', stati: ['Anteprima / prova'] },
  { k: 'fine', nome: 'Terminati', stati: ['Consegnato', 'Chiuso', 'Fermo'] },
];
const CAMPI = ['cliente', 'servizio', 'acquistato', 'chi', 'stato', 'ultimo_messaggio', 'ultimo_da', 'data_richiesta', 'scadenza', 'valore', 'pagamento', 'fattura', 'note', 'prossima_azione', 'prossima_data', 'prossima_chi', 'fonte', 'incassi', 'anteprime', 'mesi_pagati', 'giorno_rinnovo', 'archiviato', 'link'];
const FATTURA = ['Richiesta', 'Inviata'];
// A schermo (Luca 06/12) la fattura si legge «Non serve» (vuota), «Da emettere» (Richiesta), «Emessa» (Inviata): nel database restano i valori di sopra
const ETICHETTE_FATTURA = { '': 'Non serve', Richiesta: 'Da emettere', Inviata: 'Emessa' };
// Pagamento e fattura come si leggono (storico, avvisi): gli altri campi restano come sono
// Le date (consegna, richiesta, messaggi) come nel resto della scheda: «domani», «05/11/26», non «2026-11-05» (07/12, passo 8)
const CAMPI_DATA = ['scadenza', 'data_richiesta', 'ultimo_messaggio', 'prossima_data'];
const valoreAschermo = (campo, v) => (campo === 'pagamento' ? nomePagamento(v) : campo === 'fattura' ? ETICHETTE_FATTURA[v || ''] || v
  : CAMPI_DATA.includes(campo) && /^\d{4}-\d{2}-\d{2}/.test(String(v || '')) ? testoScadenza(String(v).slice(0, 10)) : v);
const NOMI_CAMPO = {
  cliente: 'Cliente', servizio: 'Servizio', acquistato: 'Acquistato', chi: 'Responsabile', stato: 'Stato', fattura: 'Fattura', link: 'Sito o pagina',
  ultimo_messaggio: 'Ultimo messaggio', data_richiesta: 'Data richiesta', scadenza: 'Consegna',
  valore: 'Importo', pagamento: 'Pagamento', note: 'Note', archiviato: 'Archiviato',
  prossima_azione: 'Prossima azione', prossima_data: 'Data della prossima azione', prossima_chi: 'Chi fa la prossima azione', ultimo_da: 'Chi ha scritto per ultimo', giorno_rinnovo: 'Giorno di rinnovo',
  fonte: 'Da dove arriva', incassi: 'Incassi', anteprime: 'Anteprime', mesi_pagati: 'Mesi pagati',
};
const CAMPI_LUNGHI = ['note', 'incassi', 'anteprime', 'mesi_pagati'];
const TEMI = [
  ['Sito, landing, e-commerce', /sito|landing|commerce/i],
  ['Video, reel, spot', /video|reel|spot|riprese|film|avatar/i],
  ['Social e contenuti', /social|contenut|locandin|storie|tiktok/i],
  ['Google e pubblicità', /google|campagn|pubblicit/i],
  ['Render 3D', /render|3d/i],
  ['Corsi', /corso/i],
  ['Rivendita', /rivend/i],
];

const S = { clienti: [], messaggi: [], ultimoControllo: null, vista: 'clienti', filtro: '', tipo: '', archivio: false, persona: '', ricerca: '', filtriAperti: false, filtroSoldi: 'tutti', filtriSoldiAperti: false, ordine: null, filtroStato: '', spese: [], ordineSoldi: null, eventi: [], visite: [], ultimoCarico: 0, schedaGestione: 'conti', trans: { mese: '', filtro: 'tutte', cerca: '' } };
// Conti si apre sempre sulla prima vista (piano PC 2, passo 9): la linguetta usata non si ricorda più
try { localStorage.removeItem('scheda-gestione'); } catch { /* anteprima senza memoria */ }
document.body.dataset.vista = S.vista; // la larghezza della pagina la legge da qui (sul computer mostraVista la cambia all'avvio)
// Clienti (piano clienti più chiari, 10/12): vista in alto «Miei · Tutti · Chiusi», ricordata (la prima volta segue «Solo miei»);
// anche i gruppi chiusi con la freccia si ricordano. La fila di filtri sopra la tabella (S.veloce) non c'è più.
try { S.vistaCl = localStorage.getItem('clienti-vista') || (localStorage.getItem('lite-miei') === '1' ? 'miei' : 'tutti'); } catch { S.vistaCl = 'tutti'; }
try { S.gruppiChiusi = new Set(JSON.parse(localStorage.getItem('clienti-gruppi-chiusi') ?? '["rifiutati"]')); } catch { S.gruppiChiusi = new Set(['rifiutati']); }
// Conti (piano conti più chiari, 10/12): gruppi di Da incassare e della Tabella; Saldati e Non comprati chiusi la prima volta
try { S.gruppiSoldi = new Set(JSON.parse(localStorage.getItem('conti-gruppi-chiusi') ?? '["saldati","noncomprati"]')); } catch { S.gruppiSoldi = new Set(['saldati', 'noncomprati']); }
// Statistiche (Luca 10/12, stessa linea): la vista scelta in alto (Sito · Clienti · Servizi · Conti) si ricorda
try { S.vistaStat = localStorage.getItem('statistiche-vista') || ''; } catch { S.vistaStat = ''; }
try { S.persona = localStorage.getItem('persona') || ''; } catch { /* anteprima senza memoria */ }
const $ = (s) => document.querySelector(s);

function h(tag, props, ...figli) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value') e.value = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const f of figli.flat(Infinity)) {
    if (f == null || f === false) continue;
    e.append(f.nodeType ? f : document.createTextNode(String(f)));
  }
  return e;
}

/* ---------- date e numeri ---------- */
function daIso(s) {
  if (!s) return null;
  const [a, m, g] = s.split('-').map(Number);
  return new Date(a, m - 1, g || 1);
}
function giorniFa(s) {
  const d = daIso(s);
  if (!d) return null;
  const oggi = new Date();
  oggi.setHours(0, 0, 0, 0);
  return Math.round((oggi - d) / 86400000);
}
const due = (n) => String(n).padStart(2, '0');
function oggiIso() {
  const d = new Date();
  return `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
}
function meseIso(d = new Date()) { return `${d.getFullYear()}-${due(d.getMonth() + 1)}`; }
// Date gg/mm/aa (scelta di Luca, 27/11). Sul telefono l'anno in corso non si scrive, come in Da fare (Luca 30/11).
const sulTelefono = () => document.body.classList.contains('lite');
function dataCorta(s) {
  const d = daIso(s);
  if (!d) return '—';
  const p = (n) => String(n).padStart(2, '0');
  if (d.getFullYear() === new Date().getFullYear()) return `${p(d.getDate())}/${p(d.getMonth() + 1)}`;
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`;
}
// data intera, per i file da scaricare (Excel, commercialista)
function dataIntera(s) {
  const d = daIso(s);
  if (!d) return '';
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
}
function quandoTesto(s) {
  return dataCorta(s);
}
function scadenzaTesto(s) {
  const n = giorniFa(s);
  if (n == null) return '';
  return dataCorta(s);
}
const CATEGORIE_SPESA = ['Software e abbonamenti', 'Pubblicità', 'Strumenti e attrezzatura', 'Collaboratori', 'Commissioni', 'Tasse e commercialista', 'Trasporti', 'Altro']; // «Trasporti»: Luca 12/12
// Spese fisse: dalla data del primo pagamento si ripetono ogni settimana, mese o anno fino alla disdetta.
const RICORRENZE = { '': 'Una volta', settimanale: 'Ogni settimana', mensile: 'Ogni mese', annuale: 'Ogni anno' };
function prossimaVolta(d, ricorrenza, giorno) {
  if (ricorrenza === 'settimanale') return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7);
  const mesi = ricorrenza === 'annuale' ? 12 : 1;
  const b = new Date(d.getFullYear(), d.getMonth() + mesi, 1);
  return new Date(b.getFullYear(), b.getMonth(), Math.min(giorno, new Date(b.getFullYear(), b.getMonth() + 1, 0).getDate()));
}
// Tutte le volte in cui una spesa è stata (o sarà) pagata, fino al giorno indicato compreso.
function volteSpesa(sp, finoA) {
  const inizio = daIso(sp.data);
  if (!inizio) return [];
  if (!sp.ricorrenza) return sp.data <= finoA ? [sp.data] : [];
  const out = [];
  let d = inizio;
  const limite = sp.fine && sp.fine < finoA ? sp.fine : finoA;
  for (let i = 0; i < 600; i++) {
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (iso > limite) break;
    out.push(iso);
    d = prossimaVolta(d, sp.ricorrenza, inizio.getDate());
  }
  return out;
}
// Spese effettive (ogni rinnovo conta come una spesa), fino a oggi.
const speseEffettive = () => S.spese.flatMap((sp) => volteSpesa(sp, oggiIso()).map((data) => ({ ...sp, data })));
const prossimoRinnovoSpesa = (sp) => {
  if (!sp.ricorrenza || (sp.fine && sp.fine <= oggiIso())) return '';
  const v = volteSpesa(sp, isoGiorno(new Date(Date.now() + 400 * 864e5)));
  return v.find((x) => x > oggiIso()) || '';
};
// «12,50» «12.50» «1.200» «1.200,50» → centesimi
function centesimiDa(testo) {
  let t = String(testo || '').trim().replace(/[^\d.,]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (!/^\d+\.\d{1,2}$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}
// Prezzo o canone: euro interi. «1.200» = milleduecento (centesimiDa); i centesimi si rifiutano come nella scheda del computer
function euroInteri(testo) {
  const t = String(testo ?? '').trim();
  if (!t) return { valore: null };
  // solo numeri scritti bene: 460 · 1.200 · 1.200,00 · 460.5 (questo poi si rifiuta per i centesimi); «.», «460,,», «1,2,3» no
  if (!/^(\d{1,3}(\.\d{3})+|\d+)([,.]\d{1,2})?$/.test(t.replace(/[\s€]/g, ''))) return { errore: 'Inserisci l’importo in cifre (es. 460 o 1.200)' };
  const cent = centesimiDa(t);
  if (cent % 100) return { errore: 'L’importo va in euro interi, senza centesimi' };
  return { valore: cent / 100 };
}
const euroCent = (c) => `${(c / 100).toLocaleString('it-IT', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2, useGrouping: 'always' })} €`;
// euro interi senza decimali; coi centesimi sempre due cifre («200,50 €», non «200,5 €»), arrotondati al centesimo
const euro = (n) => { const x = Math.round(Number(n) * 100) / 100; return `${x.toLocaleString('it-IT', { useGrouping: 'always', minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 })} €`; };
const mensile = (c) => /^Abbonamento/.test(c.acquistato || '');
const valoreTesto = (c) => (c.valore == null ? '—' : euro(c.valore) + (mensile(c) ? '/mese' : ''));
function lista(c, k) {
  try { const a = JSON.parse(c[k] || '[]'); return Array.isArray(a) ? a : []; } catch { return []; }
}
const mesiPagati = (c) => (c.mesi_pagati ? c.mesi_pagati.split(',') : []);
// arrotondato al centesimo (dal 05/12 i pagamenti possono avere i centesimi)
const incassato = (c) => Math.round(lista(c, 'incassi').reduce((s, x) => s + (x.importo || 0), 0) * 100) / 100;

/* ---------- regole ---------- */
const attivi = () => S.clienti.filter((c) => !c.archiviato);
// Pagato del tutto? Stessa regola delle schede (Luca 05/12, scelta 15: si calcola dai pagamenti segnati). «Pagato» senza
// pagamenti segnati = pagato prima del gestionale; «Gratis» e «Conto chiuso» non devono niente.
const pagatoTutto = (c) => ['Gratis / niente', 'Conto chiuso'].includes(c.pagamento)
  || (lista(c, 'incassi').length && c.valore ? incassato(c) >= c.valore : c.pagamento === 'Pagato');
const completo = (c) => ['Consegnato', 'Chiuso'].includes(c.stato) && pagatoTutto(c) && !abbonamentoAttivo(c);
// Da rispondere (Luca 27/11): l'ultimo messaggio è del cliente e il lavoro è aperto.
const daRispondere = (c) => !c.archiviato && c.acquistato !== 'Rifiutato' && c.ultimo_da === 'cliente' && !CHIUSI.includes(c.stato);
// Non sentiti da 7 giorni (il vecchio «da rispondere» del foglio): ultimo messaggio di più di 7 giorni fa, lavoro aperto.
const nonSentiti = (c) =>
  !c.archiviato && c.acquistato !== 'Rifiutato' && c.ultimo_messaggio && giorniFa(c.ultimo_messaggio) > 7 && !CHIUSI.includes(c.stato);
const haLettera = (c, l) => (c.chi || '').split('/').includes(l);
const mio = (c, l) => haLettera(c, l) || c.prossima_chi === l || (!!c.azienda_id && compitiAperti().some((t) => t.azienda_id === c.azienda_id && t.chi === l));
const anteprimaAperta = (c) => c.stato === 'Anteprima / prova' && c.acquistato !== 'Rifiutato';
const abbonamentoAttivo = (c) => !c.archiviato && mensile(c) && !['Chiuso', 'Fermo'].includes(c.stato) && c.valore;
// «In scadenza tra 7 giorni»: data della prossima azione o scadenza del lavoro (se non è chiuso), comprese quelle già passate
// un servizio archiviato non ha più scadenze (revisione del passo 3: negli Archiviati la colonna Scadenza diceva «in ritardo»)
const dataLavoro = (c) => (c.archiviato ? '' : [c.prossima_azione ? c.prossima_data : '', CHIUSI.includes(c.stato) ? '' : c.scadenza].filter(Boolean).sort()[0] || '');
const daFare = (c) => !c.archiviato && dataLavoro(c) && giorniFa(dataLavoro(c)) >= -7;
const inRitardo = (c) => !c.archiviato && c.prossima_azione && c.prossima_data && giorniFa(c.prossima_data) > 0;

/* ---------- cose da fare (Luca 05/12, gestionale/PIANO-da-fare.md) ----------
   Ogni cliente ha quante righe servono: lettera di chi la fa, cosa, data se c'è. Hanno preso il posto della «prossima azione»:
   per le parti vecchie del sito (tabella, carte, filtri, ritardi) la prossima azione di un servizio è la prima riga aperta
   del suo cliente (derivaProssime). Il campo vecchio resta nel database ma non si usa più. */
// Promemoria (Luca 07/12, gestionale/PROGETTO-personale.md): task senza cliente (azienda_id 0) per una persona. Il server
// manda solo quelli che hai scritto o che sono per te. Non stanno con le task dei clienti (schede, conteggi, «mio»):
// compitiAperti() sono solo quelle dei clienti, i promemoria hanno il loro gruppo in cima a Da fare.
const compitiAperti = () => (S.compiti || []).filter((t) => !t.fatto && !t.archiviato && !t.promemoria);
const promemoriaAperti = () => (S.compiti || []).filter((t) => t.promemoria && !t.fatto && !t.archiviato).sort(ordineCompiti);
// visto da chi guarda: «per Niccolò» se l'hai scritto tu per un altro, «da Niccolò» se te l'ha scritto un altro, '' se è tuo
function chiPromemoria(t) {
  const mia = io?.lettera;
  if (t.chi === mia) return t.autore && t.autore !== mia ? 'da ' + (PERSONE[t.autore] || t.autore) : '';
  return 'per ' + (PERSONE[t.chi] || t.chi);
}
const ordineCompiti = (x, y) => (x.data || '9999').localeCompare(y.data || '9999') || x.id - y.id;
const compitiDi = (id) => compitiAperti().filter((t) => t.azienda_id === id).sort(ordineCompiti);
// passi già fatti nella carta di un cliente: ultimi 7 giorni, dal primo all'ultimo (il server manda gli ultimi 30)
const compitiFattiDi = (id) => {
  const limite = new Date(Date.now() - 7 * 864e5).toISOString();
  return (S.compiti || []).filter((t) => t.azienda_id === id && t.fatto && !t.archiviato && (t.fatto_quando || '') >= limite)
    .sort((x, y) => (x.fatto_quando || '').localeCompare(y.fatto_quando || ''));
};
// sezioni «Completate» e «Archiviate» in fondo a Da fare (Luca 05/12): le più recenti per prime
const quandoChiusa = (t) => (t.archiviato ? t.aggiornato : t.fatto_quando) || '';
const compitiChiusi = (archiviate) => (S.compiti || []).filter((t) => (archiviate ? t.archiviato : t.fatto && !t.archiviato))
  .sort((x, y) => quandoChiusa(y).localeCompare(quandoChiusa(x)));
// pallino arancione: riga proposta da Claude e non ancora vista (resta finché non si ricarica la pagina in cui è comparsa)
const compitoNuovoDiClaude = (t) => !!t.da_claude && (!t.visto || t.nuovoOra);
// Controllo di Da fare del 09/12 (Luca, punto 2): una task nuova di Claude conta come vista solo quando è davvero sullo
// schermo («Oggi» o «Preferite» aperte, oppure il foglio del suo cliente). Prima si segnavano viste tutte appena si apriva
// Da fare, anche quelle chiuse dentro «Task clienti»: le proposte della notte passavano inosservate. Il pallino resta
// finché la pagina è aperta (nuovoOra) e il server segna viste solo queste righe.
// Luca 09/12 (chat «VenS - Notion - L»): le chat di Claude segnano «fatta» la task che hanno finito (fatto_da 'Claude',
// visto 0): pallino arancione in Completate e nella Mappa finché una persona non la vede, come le righe nuove di Claude.
const fattaDaClaude = (t) => !!t.fatto && t.fatto_da === 'Claude';
const fattaDaClaudeNuova = (t) => fattaDaClaude(t) && (!t.visto || t.nuovoOra);
const nuovaNonVista = (t) => (!!t.da_claude || fattaDaClaude(t)) && !t.visto && !t.promemoria;
function segnaViste(lista) {
  const nuove = lista.filter(nuovaNonVista);
  if (!nuove.length || !io?.lettera) return;
  for (const t of nuove) { t.visto = 1; t.nuovoOra = true; }
  api('/compiti/visti', { method: 'POST', body: JSON.stringify({ ids: nuove.map((t) => t.id) }) }).catch(() => {});
}
// «Solo miei» (preferenza dell'account): solo le righe con la tua lettera
// (i promemoria si vedono sempre: il server manda già solo i tuoi, scritti da te o per te)
const compitoVisibile = (t) => !!t.promemoria || !L.miei || !io?.lettera || t.chi === io.lettera;
// Numero rosso di Da fare (05/12): le TUE righe scadute, di tutti se non sei entrato con una lettera; le righe di Claude no.
// Un conto solo per la barra del telefono e il menu del computer (piano PC 2, passo 4b).
// I promemoria contano solo per chi li riceve (come nel riepilogo del mattino).
const contaScadute = () => [...compitiAperti(), ...promemoriaAperti().filter((t) => t.chi === io?.lettera)].filter((t) => t.data && giorniFa(t.data) > 0 && t.chi !== 'C' && (!io?.lettera || t.chi === io.lettera)).length;
function derivaProssime() {
  for (const c of S.clienti) {
    const t = c.azienda_id ? compitiDi(c.azienda_id)[0] : null;
    c.prossima_azione = t ? titoloDi(t) : '';
    c.prossima_data = t ? t.data : '';
    c.prossima_chi = t ? t.chi : '';
    if (c.da_claude) c.da_claude = c.da_claude.filter((k) => !k.startsWith('prossima_'));
  }
}
function dopoCompiti() {
  derivaProssime();
  disegnaTabella();
  if (!lite() && S.vista === 'dafare') disegnaDaFarePc();
  aggiornaPallinoDaFare();
}
async function salvaCompito(t, modifiche) {
  const r = t ? await api('/compiti/' + t.id, { method: 'PUT', body: JSON.stringify(modifiche) })
    : await api('/compiti', { method: 'POST', body: JSON.stringify(modifiche) });
  if (t) { Object.assign(t, r); t.nuovoOra = false; } else S.compiti.push(r);
  return t || r;
}
let timerAnnulla;
function annullabile(testo, annulla) {
  document.querySelector('.cmp-annulla')?.remove();
  clearTimeout(timerAnnulla);
  // Luca 09/12 (come Google Tasks): barra chiara con testo scuro che sale dal basso, «Annulla» a destra; poi scende e sparisce
  const box = h('div', { class: 'cmp-annulla', role: 'status' }, h('span', null, testo),
    h('button', { type: 'button', onclick: () => { box.remove(); annulla(); } }, 'Annulla'));
  document.body.append(box);
  timerAnnulla = setTimeout(() => { box.classList.add('esce'); setTimeout(() => box.remove(), 220); }, 5000);
}
// Completata o Archiviata (Luca 05/12: swipe a sinistra sul telefono), con «Annulla» per 5 secondi.
// Archiviata = non serve più: sparisce e non conta tra le fatte.
// Controllo di Da fare del 09/12 (Luca, punto 4): chiudendo una task principale si chiudono anche le sue sottotask ancora
// aperte, come in Google Tasks; «Annulla» riapre tutte quelle chiuse insieme. Punto 6: risponde true se la task è stata
// salvata, false se no (senza rete): chi l'aveva fatta uscire con l'animazione ridisegna e la task torna al suo posto.
const sottotaskAperte = (t) => (t.padre_id || t.promemoria ? [] : (S.compiti || []).filter((x) => x.padre_id === t.id && !x.fatto && !x.archiviato));
async function cambiaCompito(t, modifiche, inverso, testo, ridisegna) {
  const figlie = modifiche.fatto || modifiche.archiviato ? sottotaskAperte(t) : [];
  try {
    await salvaCompito(t, modifiche);
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); return false; }
  const chiuse = [];
  for (const f of figlie) {
    try { await salvaCompito(f, modifiche); chiuse.push(f); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); break; }
  }
  vibra();
  dopoCompiti();
  ridisegna();
  annullabile(typeof testo === 'function' ? testo(chiuse.length) : testo, async () => {
    try { for (const x of [t, ...chiuse]) await salvaCompito(x, inverso); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
    dopoCompiti();
    ridisegna();
  });
  return true;
}
// testi della barra come Google Tasks («Attività completata. Verrà mostrata…»), Luca 09/12; con le sottotask chiuse insieme
// «Task e 2 sottotask completate. Vanno in Completate.»
const conSottotask = (n, una, tante) => (n ? `Task e ${n === 1 ? 'una sottotask' : n + ' sottotask'} ${tante}` : una);
const compitoFatto = (t, r) => cambiaCompito(t, { fatto: true }, { fatto: false }, (n) => conSottotask(n, 'Task completata. Va in Completate.', 'completate. Vanno in Completate.'), r);
const compitoArchiviato = (t, r) => cambiaCompito(t, { archiviato: true }, { archiviato: false }, (n) => conSottotask(n, 'Task archiviata. Va in Archiviate.', 'archiviate. Vanno in Archiviate.'), r);
// Riaprire una task chiusa («Da rifare»), con «Annulla»
const riapriCompito = (t, r) => (t.archiviato
  ? cambiaCompito(t, { archiviato: false }, { archiviato: true }, 'Task riaperta', r)
  : cambiaCompito(t, { fatto: false }, { fatto: true }, 'Task riaperta', r));
// Eliminare per sempre (solo le archiviate: swipe a destra, ⋮ della riga e della task aperta)
async function eliminaCompito(t, ridisegna) {
  try {
    await api('/compiti/' + t.id, { method: 'DELETE', body: '{}' });
    S.compiti = S.compiti.filter((x) => x !== t);
    vibra();
    dopoCompiti();
    ridisegna();
    avviso('Task eliminata');
    return true;
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); return false; }
}
// Come si dice una task chiusa: «Completata da Luca, 09/12» oppure «Archiviata, 05/12»
function statoChiusa(t) {
  const giorno = quandoChiusa(t).slice(0, 10);
  const prima = t.archiviato ? 'Archiviata' : `Completata${t.fatto_da ? ' da ' + (PERSONE[t.fatto_da] || t.fatto_da) : ''}`;
  return giorno ? `${prima}, ${dataCorta(giorno)}` : prima;
}
// Luca 05/12: ogni task comincia con la maiuscola. Solo come si vede: il testo salvato resta com'è.
const maiuscola = (x) => { const s = String(x || ''); return s.charAt(0).toUpperCase() + s.slice(1); };
// Task come Google Tasks (Luca 09/12, gestionale/PIANO-task-come-google.md): nella lista solo il titolo; i dettagli (`testo`)
// si leggono aprendo la task. Senza titolo (task vecchie) la lista mostra l'inizio del testo, tagliato a una parola intera.
const TITOLO_MAX = 42;
function titoloDi(t) {
  if (t.titolo) return maiuscola(t.titolo);
  const s = String(t.testo || '').replace(/\s+/g, ' ').trim();
  if (s.length <= TITOLO_MAX) return maiuscola(s);
  const pezzo = s.slice(0, TITOLO_MAX);
  const spazio = pezzo.lastIndexOf(' ');
  return maiuscola((spazio > 20 ? pezzo.slice(0, spazio) : pezzo).replace(/[\s,.;:(–-]+$/, '')) + '…';
}
// i dettagli da mostrare aprendo la task: il testo, se il titolo non lo dice già tutto
const dettagliDi = (t) => (t.titolo || String(t.testo || '').replace(/\s+/g, ' ').trim().length > TITOLO_MAX ? String(t.testo || '').trim() : '');
// La data è la scadenza (Luca 05/12): rossa se è passata, in evidenza se è oggi; senza pastiglia. Fino a 3 giorni da oggi
// a parole («3 giorni fa», «ieri», «oggi», «domani», «fra 3 giorni»), più in là gg/mm/aa (Luca 07/12: «11/12/26»).
function testoScadenza(d) {
  const g = giorniFa(d);
  if (g === 0) return 'oggi';
  if (g === 1) return 'ieri';
  if (g === -1) return 'domani';
  if (g > 1 && g <= 3) return `${g} giorni fa`;
  if (g < -1 && g >= -3) return `fra ${-g} giorni`;
  const [a, m, gg] = String(d).slice(0, 10).split('-');
  return `${gg}/${m}/${a.slice(2)}`;
}
// d: la data da mostrare (nella carta chiusa la più urgente della carta, anche di una sottotask che non si vede)
function quandoCompito(t, d = t.data) {
  if (!d) return null;
  const g = giorniFa(d);
  // con l'orario (Luca 09/12) come Google Tasks: «oggi, 19:30»
  const ora = d === t.data && t.ora ? `, ${t.ora}` : '';
  return h('span', { class: 'cmp-data' + (g > 0 ? ' ritardo' : g === 0 ? ' oggi' : ''), title: (g > 0 ? 'Scaduta: ' : g === 0 ? 'Scade oggi: ' : 'Scadenza: ') + dataCorta(d) + ora }, testoScadenza(d) + ora);
}
// Tutti i lavori di un cliente, uniti da «+» (Luca 05/12: «magari hanno sito + gestione social»): ogni tipo di ogni servizio.
function lavoriCliente(a) {
  const nomi = [];
  for (const c of serviziDi(a)) {
    for (const p of prodotti(c)) {
      if (p === ALTRO) continue;
      nomi.push(p.s === 'Gg' ? (/google/i.test(c.servizio || '') ? 'Google' : 'Pubblicità') : NOME_BREVE[p.s] || p.nome);
    }
  }
  return [...new Set(nomi)].join(' + ');
}
// Chi fa una riga: noi (lettere) oppure «C» = il cliente (Luca 05/12: un passo suo da cui dipende il nostro). La C è gialla,
// il colore che nel gestionale vuol già dire «tocca al cliente».
const CHI_COMPITO = { ...PERSONE, C: 'Il cliente' };
// Lettere a sinistra: una per persona, «G/N» se sulla carta ci sono righe di più persone; la prima è di chi fa la prima riga.
function lettereCompito(lettere) {
  const l = lettere.length ? lettere : ['·'];
  const classe = (x, i) => [i ? '' : 'prima', x === 'C' ? 'c' : ''].filter(Boolean).join(' ') || null;
  return h('span', { class: 'cmp-cerchio' + (l.length > 1 ? ' cmp-piu' : '') + (l[0] === 'C' ? ' cliente' : ''), title: l.map((x) => CHI_COMPITO[x] || 'Nessuno').join(', ') },
    l.flatMap((x, i) => (i ? ['/', h('b', { class: classe(x, i) }, x)] : [h('b', { class: classe(x, i) }, x)])));
}
// Icone delle azioni sulle righe (Luca 05/12: icone al posto delle parole, a tratto come le altre del gestionale).
const ICONE_CMP = {
  modifica: '<path d="M4.5 19.5h3.8L18.6 9.2a2.7 2.7 0 0 0-3.8-3.8L4.5 15.7z"/><path d="M13.3 6.9l3.8 3.8"/>',
  completata: '<path d="M1.5 12.5L6 17l8.5-9.5"/><path d="M8.5 12.5L13 17l8.5-9.5"/>',
  archivia: '<rect x="3.5" y="4.5" width="17" height="4.5" rx="1.3"/><path d="M5 9v9a1.8 1.8 0 0 0 1.8 1.8h10.4A1.8 1.8 0 0 0 19 18V9"/><path d="M10 13h4"/>',
  rifai: '<path d="M4.5 9.5h10a4.8 4.8 0 0 1 0 9.6H9"/><path d="M8.2 5.8L4.5 9.5l3.7 3.7"/>',
  togli: '<path d="M5 7h14"/><path d="M10 7V5h4v2"/><path d="M7 7l1 12h8l1-12"/>',
};
function iconaCmp(k) {
  const s = h('span', { class: 'cmp-icona', 'aria-hidden': 'true' });
  s.innerHTML = `<svg class="icona" viewBox="0 0 24 24" width="22" height="22" focusable="false">${ICONE_CMP[k] || ''}</svg>`;
  return s;
}
// Icone della task aperta come Google Tasks (Luca 09/12): stellina, orologio della data, tre puntini del menu
const ICONE_PICCOLE = {
  stella: '<path d="M12 3.6l2.55 5.2 5.7.83-4.13 4.02.98 5.68L12 16.65l-5.1 2.68.98-5.68L3.75 9.63l5.7-.83z"/>',
  orologio: '<circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 2"/>',
  punti: '<circle cx="12" cy="5.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="18.5" r="1.6"/>',
  righe: '<path d="M4.5 7h15M4.5 12h15M4.5 17h9"/>',
  cartella: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2.2h7a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  persona: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 19.5c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>',
  campana: '<path d="M6.5 10.5a5.5 5.5 0 0 1 11 0v3.6l1.6 2.6H4.9l1.6-2.6z"/><path d="M10 19.2a2.1 2.1 0 0 0 4 0"/>',
  valigetta: '<rect x="3.5" y="7.5" width="17" height="11.5" rx="2.2"/><path d="M9 7.5V6a1.6 1.6 0 0 1 1.6-1.6h2.8A1.6 1.6 0 0 1 15 6v1.5"/><path d="M3.5 12.5h17"/>',
  // «+» della Roadmap (Luca 10/12 sera): apre il menu con task ed evento
  piu: '<path d="M12 5v14M5 12h14"/>',
  // giorno dell'evento nel pannello rapido (lo stesso calendario della linea del tempo)
  calendario: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
};
function iconaPiccola(k, piena = false) {
  const s = h('span', { class: 'cmp-icona-p ' + k + (piena ? ' piena' : ''), 'aria-hidden': 'true' });
  s.innerHTML = `<svg viewBox="0 0 24 24" width="20" height="20" focusable="false">${ICONE_PICCOLE[k] || ''}</svg>`;
  return s;
}
// Stellina (Luca 09/12): ognuno ha le sue preferite (lettere in `preferiti`); le preferite stanno in cima a Da fare
const preferita = (t) => !!io?.lettera && String(t.preferiti || '').includes(io.lettera);
async function cambiaStella(t, ridisegna) {
  try {
    Object.assign(t, await api('/compiti/' + t.id, { method: 'PUT', body: JSON.stringify({ preferito: !preferita(t) }) }));
    vibra();
    ridisegna();
  } catch (err) { if (!(err instanceof Silenzioso)) avviso(err.message, true); }
}
function stellaCompito(t, ridisegna) {
  const on = preferita(t);
  return h('button', { type: 'button', class: 'cmp-stella' + (on ? ' on' : ''), 'aria-pressed': String(on),
    title: on ? 'Togli dai preferiti' : 'Metti tra i preferiti', 'aria-label': on ? 'Togli dai preferiti' : 'Metti tra i preferiti',
    onclick: (e) => { e.stopPropagation(); cambiaStella(t, ridisegna); } }, iconaPiccola('stella', on));
}
// Menu ⋮ (Luca 09/12, come Google Tasks): voci = [[nome, fn], …]; si chiude toccando fuori o scegliendo una voce
function menuAzioni(voci, { icona: iconaTasto = 'punti', titolo = 'Altre azioni' } = {}) {
  let box;
  const pannello = h('div', { class: 'cmp-menu-voci', role: 'menu', hidden: true });
  const tasto = h('button', { type: 'button', class: 'cmp-menu-tasto', title: titolo, 'aria-label': titolo, 'aria-haspopup': 'menu', 'aria-expanded': 'false' }, iconaPiccola(iconaTasto));
  // il menu si apre sopra a tutto (in un elenco con gli angoli tagliati verrebbe nascosto): attaccato al body, vicino al ⋮
  const fuori = (e) => { if (!box.contains(e.target) && !pannello.contains(e.target)) chiudi(); };
  // il tasto Indietro del telefono chiude il menu (controllo del 09/12, punto 5: apriStrato / chiudiStrato)
  const chiudi = () => {
    if (pannello.hidden) return;
    pannello.hidden = true; pannello.remove(); tasto.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', fuori, true); window.removeEventListener('scroll', chiudi, true);
    chiudiStrato(chiudi);
  };
  const apri = () => {
    document.body.append(pannello);
    pannello.hidden = false;
    const r = tasto.getBoundingClientRect();
    const alto = pannello.offsetHeight;
    pannello.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
    pannello.style.top = `${r.bottom + 4 + alto > window.innerHeight - 8 ? Math.max(8, r.top - 4 - alto) : r.bottom + 4}px`;
    tasto.setAttribute('aria-expanded', 'true');
    apriStrato(chiudi);
    setTimeout(() => { document.addEventListener('click', fuori, true); window.addEventListener('scroll', chiudi, true); });
    pannello.querySelector('button')?.focus({ preventScroll: true });
  };
  tasto.addEventListener('click', (e) => { e.stopPropagation(); if (pannello.hidden) apri(); else chiudi(); });
  // icona a tratto a sinistra di ogni voce (Luca 09/12), le stesse dello swipe
  const ICONA_VOCE = { Completata: 'completata', Modifica: 'modifica', Archivia: 'archivia', 'Da rifare': 'rifai', 'Elimina per sempre': 'togli' };
  const icona = (nome) => (/preferiti/i.test(nome) ? iconaPiccola('stella', /^Togli/.test(nome)) : /^Cartella/.test(nome) ? iconaPiccola('cartella')
    : ICONA_VOCE[nome] ? iconaCmp(ICONA_VOCE[nome]) : null);
  pannello.replaceChildren(...voci.map(([nome, fn]) => h('button', { type: 'button', role: 'menuitem', class: 'cmp-menu-voce', onclick: (e) => { e.stopPropagation(); chiudi(); fn(); } },
    icona(nome), h('span', null, nome))));
  pannello.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); chiudi(); tasto.focus(); } });
  box = h('div', { class: 'cmp-menu' }, tasto, pannello);
  return box;
}
// Swipe (telefono, Luca 05/12): verso SINISTRA compaiono a destra «Archivia» e «Completata»; verso DESTRA compare
// a sinistra «Modifica». Si tocca la casella che serve; un tocco sulla riga la richiude.
let chiudiRigaAperta = null;
// Luca 09/12: se `destra` è una funzione, lo swipe a sinistra la esegue SUBITO (archivia la task): la riga esce di lato e
// sotto compare «Annulla» per qualche secondo (annullabile), senza caselle da toccare.
function scorriAzioni(riga, destra, sinistra = []) {
  const diretto = typeof destra === 'function' ? destra : null;
  if (diretto) destra = [];
  const WD = 64 * destra.length;
  const WS = 64 * sinistra.length;
  let p = null;
  let pos = 0; // 0 chiusa, -WD caselle di destra in vista, +WS caselle di sinistra in vista
  const metti = (x, anima = true) => { riga.style.transition = anima ? '' : 'none'; riga.style.transform = x ? `translateX(${x}px)` : ''; };
  const chiudi = () => { pos = 0; metti(0); if (chiudiRigaAperta === chiudi) chiudiRigaAperta = null; };
  const caselle = (azioni, lato, w) => (azioni.length ? h('div', { class: 'cmp-dietro ' + lato, style: `width:${w}px` }, azioni.map(([testo, classe, fn]) =>
    h('button', { type: 'button', class: 'cmp-az ' + classe, title: testo, 'aria-label': testo, onclick: (e) => { e.stopPropagation(); chiudi(); fn(); } }, iconaCmp(classe)))) : null);
  const dietroD = diretto ? h('div', { class: 'cmp-dietro destra cmp-dietro-diretto', 'aria-hidden': 'true' }, iconaCmp('archivia'), 'Archivia') : caselle(destra, 'destra', WD);
  const dietroS = caselle(sinistra, 'sinistra', WS);
  const box = h('div', { class: 'cmp-scorri' }, dietroS, dietroD, riga);
  // si vede solo il lato verso cui si sta scorrendo
  const lato = (x) => { if (dietroD) dietroD.style.visibility = x < 0 ? 'visible' : 'hidden'; if (dietroS) dietroS.style.visibility = x > 0 ? 'visible' : 'hidden'; };
  lato(0);
  riga.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    if (chiudiRigaAperta && chiudiRigaAperta !== chiudi) chiudiRigaAperta();
    p = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: pos, deciso: false, orizz: false };
  }, { passive: true });
  riga.addEventListener('touchmove', (e) => {
    if (!p) return;
    const dx = e.touches[0].clientX - p.x;
    const dy = e.touches[0].clientY - p.y;
    if (!p.deciso && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { p.deciso = true; p.orizz = Math.abs(dx) > Math.abs(dy) * 1.3; }
    if (!p.orizz) return;
    p.dx = Math.max(diretto ? -riga.offsetWidth : WD ? -WD - 24 : 0, Math.min(WS ? WS + 24 : 0, pos + dx));
    lato(p.dx);
    metti(p.dx, false);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  const fine = () => {
    if (!p) return;
    const { dx, orizz } = p;
    p = null;
    if (!orizz) return;
    riga.dataset.mosso = '1';
    setTimeout(() => { delete riga.dataset.mosso; }, 60);
    // archivia diretto: oltre un terzo della riga (al massimo 120 px) la riga esce e la task va in Archiviate
    if (diretto && dx < -Math.min(120, riga.offsetWidth / 3)) { metti(-riga.offsetWidth - 20); vibra(); setTimeout(diretto, 180); return; }
    if (WD && dx < -WD / 2) { pos = -WD; metti(pos); lato(pos); chiudiRigaAperta = chiudi; vibra(); }
    else if (WS && dx > WS / 2) { pos = WS; metti(pos); lato(pos); chiudiRigaAperta = chiudi; vibra(); }
    else chiudi();
  };
  riga.addEventListener('touchend', fine);
  riga.addEventListener('touchcancel', fine);
  // un tocco dopo lo swipe, o sulla riga aperta, la richiude e basta
  riga.addEventListener('click', (e) => {
    // stopImmediatePropagation: ferma anche l'altro ascoltatore del clic sulla stessa riga (Modifica)
    if (riga.dataset.mosso || pos !== 0) { e.stopImmediatePropagation(); e.preventDefault(); if (pos !== 0) chiudi(); }
  }, true);
  return box;
}
// Una riga aperta: lettere, testo, data «entro …». Swipe a sinistra = Archivia / Completata, swipe a destra = Modifica
// (Luca 05/12); sul computer i tre pulsanti compaiono passando sopra la riga. Tocco = `tocco` (nella pagina Da fare allarga o riduce
// la carta), altrimenti modifica (schede del cliente e del servizio).
// Luca 09/12 (come Google Tasks): cerchio · titolo su una riga · sotto la data piccola. Il cerchio = «Completata»
// (con «Annulla» per 5 s); un tocco sulla riga apre la task (apriCompito). figlia = sottotask, rientrata sotto la principale.
// Luca 09/12, terzo giro (come una casella di Google Tasks): ogni task occupa due righe.
//   1) titolo · a destra ⋮ (Completata · Modifica · Archivia)
//   2) cerchio vuoto (= Completata) · chi la fa, sotto la data con l'orologio · a destra la stellina
// Grigi a scalare come Google Tasks: titolo quasi bianco, chi grigio chiaro, data e icone grigio scuro.
// padre = ha sottotask subito sotto: dal suo cerchio parte la linea che le collega (Luca 09/12, come gli alberi di Jira)
function rigaCompito(t, ridisegna, { sotto = null, tocco = null, figlia = false, padre = false, dettagli = false } = {}) {
  let box;
  const quando = quandoCompito(t);
  // Luca 10/12 sera («sotto task non compare il testo»): nelle sottotask della scheda di una task si legge anche il testo,
  // al massimo 2 righe; nelle liste di Da fare no (solo titolo e data, come Google Tasks)
  const det = dettagli ? dettagliDi(t) : '';
  const chiNome = t.promemoria ? maiuscola(chiPromemoria(t) || 'per te') : t.chi ? CHI_COMPITO[t.chi] || t.chi : 'Nessuno';
  const riga = h('div', { class: 'cmp-riga cmp-task' + (figlia ? ' figlia' : '') + (padre ? ' con-figlie' : '') + (t.da_claude ? ' da-claude' : '') + (io?.lettera && t.chi === io.lettera ? ' mia' : '') + (t.chi === 'C' ? ' cliente' : ''), role: 'button', tabindex: '0' },
    h('div', { class: 'cmp-task-testa' },
      h('span', { class: 'cmp-frase' }, compitoNuovoDiClaude(t) ? h('i', { class: 'cmp-claude', title: 'Nuova: l’ha proposta Claude', 'aria-label': 'Proposta da Claude' }) : null,
        h('span', { class: 'cmp-titolo' }, titoloDi(t))),
      // Luca 09/12: nel ⋮ «Preferiti» al posto di «Completata» (si completa col cerchio); la stellina non sta più sulla riga
      menuAzioni([
        !t.promemoria && io?.lettera ? [preferita(t) ? 'Togli dai preferiti' : 'Preferiti', () => cambiaStella(t, ridisegna)] : null,
        ['Modifica', () => modifica()],
        ['Archivia', () => archivia()],
      ].filter(Boolean))),
    det ? h('p', { class: 'cmp-task-dett' }, det) : null,
    h('div', { class: 'cmp-task-corpo' },
      h('button', { type: 'button', class: 'cmp-spunta', title: 'Segna come completata', 'aria-label': `Completata: ${titoloDi(t)}`,
        onclick: (e) => { e.stopPropagation(); fatta(); } }, h('span', { class: 'cmp-tondo' })),
      h('span', { class: 'cmp-task-chi' },
        h('span', { class: 'cmp-task-nome' }, chiNome),
        quando ? h('span', { class: 'cmp-sotto' }, iconaPiccola('orologio'), quando) : null,
        sotto ? h('span', { class: 'cmp-sotto' }, sotto) : null),
      // preferita: una stellina piena piccola, solo da vedere (si mette e si toglie dal ⋮)
      preferita(t) ? h('span', { class: 'cmp-stella-vista', title: 'Tra i preferiti', 'aria-label': 'Tra i preferiti' }, iconaPiccola('stella', true)) : null));
  const modifica = () => apriVeloce({ t, ridisegna }); // Luca 09/12: si modifica nel pannello rapido, come Google Tasks
  // Uscita animata come Google Tasks (Luca 09/12, video): «fatta» = spunta con lo scoppio di puntini, la task diventa
  // grigia e la casella si richiude; «archiviata» = svanisce e si richiude (dopo lo swipe la riga è già uscita di lato).
  // Il salvataggio parte a fine animazione, poi la barra «Annulla».
  const esci = (tipo, fn) => {
    if (riga.dataset.esce) return;
    riga.dataset.esce = '1';
    riga.classList.add('esce-' + tipo);
    if (tipo === 'fatta') vibra();
    setTimeout(() => {
      box.style.height = box.offsetHeight + 'px';
      requestAnimationFrame(() => { box.classList.add('chiude'); box.style.height = '0px'; });
      setTimeout(fn, 270);
    }, tipo === 'fatta' ? 620 : 120);
  };
  // controllo del 09/12 (punto 6): se il salvataggio non riesce (senza rete) la lista si ridisegna e la task torna al suo
  // posto, invece di restare spuntata o sparita senza essere salvata
  const fatta = () => esci('fatta', async () => { if (!(await compitoFatto(t, ridisegna))) ridisegna(); });
  const archivia = () => esci('archiviata', async () => { if (!(await compitoArchiviato(t, ridisegna))) ridisegna(); });
  const apri = tocco || (() => apriCompito(t, ridisegna));
  riga.addEventListener('click', apri);
  riga.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === riga) apri(); });
  box = scorriAzioni(riga, archivia, [['Modifica', 'modifica', modifica]]);
  return box;
}
// Una task chiusa, completata o archiviata (controllo di Da fare del 09/12, Luca, punto 7): la stessa casella delle task
// aperte, al posto della grafica vecchia (lettera e riquadro). Cerchio pieno con la spunta (completata) o scatola
// (archiviata): toccandolo la task si riapre, come in Google Tasks, con «Annulla». Titolo grigio, barrato se completata;
// sotto chi la faceva, quando è stata chiusa e, nelle sezioni Completate e Archiviate (conCliente), il cliente.
// Tocco sulla casella = si apre la task (apriCompito). ⋮ = Da rifare e, per le archiviate, Elimina per sempre.
// Swipe come prima (Luca 09/12): a sinistra «Da rifare»; a destra, sulle archiviate, il tasto «Elimina per sempre».
function rigaFatta(t, ridisegna, tocco = null, conCliente = false) {
  const rimetti = () => riapriCompito(t, ridisegna);
  const elimina = () => eliminaCompito(t, ridisegna);
  const chiedi = () => { if (confirm(`Eliminare per sempre «${titoloDi(t)}»?`)) elimina(); };
  const dove = !conCliente ? '' : t.promemoria ? 'Promemoria' : (S.aziende || []).find((x) => x.id === t.azienda_id)?.nome || '';
  const chiNome = t.promemoria ? maiuscola(chiPromemoria(t) || 'per te') : t.chi ? CHI_COMPITO[t.chi] || t.chi : 'Nessuno';
  const riga = h('div', { class: 'cmp-riga cmp-task chiusa ' + (t.archiviato ? 'archiviata' : 'completata'), role: 'button', tabindex: '0' },
    h('div', { class: 'cmp-task-testa' },
      h('span', { class: 'cmp-frase' }, fattaDaClaudeNuova(t) ? h('i', { class: 'cmp-claude', title: 'Completata da Claude', 'aria-label': 'Completata da Claude' }) : null,
        h('span', { class: 'cmp-titolo' }, titoloDi(t))),
      menuAzioni([['Da rifare', rimetti], t.archiviato ? ['Elimina per sempre', chiedi] : null].filter(Boolean))),
    h('div', { class: 'cmp-task-corpo' },
      h('button', { type: 'button', class: 'cmp-spunta', title: 'Da rifare: riapri la task', 'aria-label': `Da rifare: ${titoloDi(t)}`,
        onclick: (e) => { e.stopPropagation(); rimetti(); } }, t.archiviato ? iconaCmp('archivia') : h('span', { class: 'cmp-tondo' })),
      h('span', { class: 'cmp-task-chi' },
        h('span', { class: 'cmp-task-nome' }, chiNome),
        h('span', { class: 'cmp-sotto' }, statoChiusa(t)),
        dove ? h('span', { class: 'cmp-sotto' }, h('span', { class: 'cmp-altre' }, dove)) : null)));
  const apri = tocco || (() => apriCompito(t, ridisegna));
  riga.addEventListener('click', apri);
  riga.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === riga) apri(); });
  return scorriAzioni(riga, [['Da rifare', 'rifai', rimetti]], t.archiviato ? [['Elimina per sempre', 'togli', elimina]] : []);
}
// Modulo per una riga nuova o da cambiare. Senza cliente (dal «+» in alto) si sceglie il cliente.
// padreId: la riga nuova è una sottotask di quella task principale (dal «+ Task» dentro una carta, Luca 05/12).
function moduloCompito({ t = null, aziendaId = null, padreId = null, ridisegna, grande = false }) {
  // Luca 09/12: titolo corto (quello che si vede nella lista) e dettagli facoltativi, come Google Tasks
  const titolo = h('input', { type: 'text', class: 'cmp-titolo-campo', maxlength: '60', autocomplete: 'off', value: t?.titolo || '',
    placeholder: padreId ? 'Titolo della sottotask' : 'Titolo (es. «Mandare la r8»)', 'aria-label': 'Titolo' });
  const testo = h('textarea', { rows: grande ? '4' : '2', maxlength: '1000', placeholder: 'Dettagli (facoltativi)', 'aria-label': 'Dettagli' });
  testo.value = t?.testo || '';
  const chi = selezione('chi-compito', Object.keys(CHI_COMPITO), t ? t.chi : io?.lettera || '', 'Nessuno', CHI_COMPITO);
  chi.setAttribute('aria-label', 'Chi');
  const data = h('input', { type: 'date', value: t?.data || '', 'aria-label': 'Scadenza' });
  // Dal «+» in alto (Luca 07/12): Clienti oppure, in fondo, Collaboratori = promemoria per quella persona (niente «Chi»)
  let scelta = null; // { a: id del cliente } oppure { p: lettera della persona }
  const promemoria = () => !!(t ? t.promemoria : scelta?.p);
  const campoChi = h('label', { class: 'lite-campo' }, h('span', null, 'Chi'), chi);
  const notaData = h('p', { class: 'cmp-prom-nota' }, 'La notifica arriva quel giorno alle 8. Senza data, niente notifica.');
  const aggiorna = () => {
    campoChi.hidden = promemoria();
    notaData.hidden = !promemoria();
    if (!padreId) titolo.placeholder = promemoria() ? 'Cosa ricordare' : 'Titolo (es. «Mandare la r8»)';
  };
  const cliente = !t && !aziendaId ? sceltaDestinatario((s) => { scelta = s; aggiorna(); if (!lite()) titolo.focus(); }) : null;
  aggiorna();
  let inCorso = false;
  const salva = async () => {
    if (inCorso) return;
    const az = t ? t.azienda_id : aziendaId || scelta?.a || 0;
    if (!t && !az && !scelta?.p) { avviso('Scegli il cliente', true); return; }
    if (!titolo.value.trim() && !testo.value.trim()) { avviso('Inserisci il titolo', true); titolo.focus(); return; }
    inCorso = true;
    try {
      const m = { titolo: titolo.value.trim(), testo: testo.value.trim(), data: data.value };
      if (!promemoria()) m.chi = chi.value;
      await salvaCompito(t, t ? m : scelta?.p ? { promemoria: true, chi: scelta.p, ...m } : { azienda_id: az, ...(padreId ? { padre_id: padreId } : {}), ...m });
      vibra();
      dopoCompiti();
      ridisegna();
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); } finally { inCorso = false; }
  };
  const togli = async () => {
    if (!confirm(`Eliminare «${titoloDi(t)}»? (Per tenerne traccia: Archivia)`)) return;
    try {
      await api('/compiti/' + t.id, { method: 'DELETE', body: '{}' });
      S.compiti = S.compiti.filter((x) => x !== t);
      dopoCompiti();
      ridisegna();
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
  };
  // Invio nel titolo salva; nei dettagli va a capo (sul computer Ctrl+Invio salva)
  titolo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); salva(); } });
  testo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); salva(); } });
  // nel foglio grande del telefono niente tastiera subito (si sceglie prima il cliente); sul computer il cursore va nel primo campo
  if (!grande || !lite()) setTimeout(() => (cliente?.querySelector('.cmp-scelta-campo') || titolo).focus(), 30);
  return h('div', { class: 'cmp-modulo' + (grande ? ' grande' : '') }, cliente,
    t?.promemoria ? h('p', { class: 'cmp-prom-chi' }, 'Promemoria ' + (chiPromemoria(t) || 'per te')) : null, titolo, testo,
    h('div', { class: 'cmp-modulo-riga' },
      campoChi,
      h('label', { class: 'lite-campo' }, h('span', null, 'Scadenza'), data)),
    notaData,
    h('div', { class: 'cmp-modulo-azioni' },
      h('button', { type: 'button', class: 'pulsante-primo', onclick: salva }, t ? 'Salva' : 'Aggiungi'),
      h('button', { type: 'button', class: 'pulsante-quieto', onclick: () => ridisegna() }, 'Annulla'),
      t ? h('button', { type: 'button', class: 'pulsante-quieto cmp-togli', onclick: togli }, 'Elimina') : null));
}
// Scelta per la task nuova dal «+» in alto (Luca 07/12, al posto di «Scegli il cliente»): un campo che apre due elenchi,
// **Clienti** per primi (già aperto) e in fondo **Collaboratori** (chiuso, si apre toccando) con i nomi completi.
// Un collaboratore = promemoria per lui. cambia({ a: id }) oppure cambia({ p: lettera }).
function sceltaDestinatario(cambia) {
  const clienti = (S.aziende || []).filter((a) => S.clienti.some((c) => !c.archiviato && c.azienda_id === a.id)).sort((x, y) => x.nome.localeCompare(y.nome, 'it'));
  const nomePersona = (l) => PERSONE[l] + (l === io?.lettera ? ' (tu)' : '');
  let scelta = null;
  let aperto = false;
  let collaboratori = false;
  const campo = h('button', { type: 'button', class: 'cmp-scelta-campo', 'aria-haspopup': 'listbox' });
  const pannello = h('div', { class: 'cmp-scelta-pannello', role: 'listbox', 'aria-label': 'Clienti e collaboratori' });
  const box = h('div', { class: 'cmp-scelta' }, campo, pannello);
  const voce = (testo, attiva, fn) => h('button', { type: 'button', role: 'option', 'aria-selected': String(attiva), class: 'cmp-scelta-voce' + (attiva ? ' scelta' : ''), onclick: fn }, testo);
  const scegli = (s) => { scelta = s; aperto = false; disegna(); cambia(s); };
  const disegna = () => {
    const testo = !scelta ? 'Scegli il cliente' : scelta.a ? clienti.find((a) => a.id === scelta.a)?.nome || 'Cliente' : `Promemoria per ${nomePersona(scelta.p)}`;
    campo.replaceChildren(h('span', { class: scelta ? null : 'cmp-scelta-niente' }, testo), h('span', { class: 'cmp-scelta-freccia', 'aria-hidden': 'true' }, '›'));
    campo.setAttribute('aria-expanded', String(aperto));
    box.classList.toggle('aperta', aperto);
    pannello.hidden = !aperto;
    if (!aperto) { pannello.replaceChildren(); return; }
    const apriChiudi = h('button', { type: 'button', class: 'cmp-scelta-titolo cmp-scelta-apri', 'aria-expanded': String(collaboratori),
      onclick: () => { collaboratori = !collaboratori; disegna(); pannello.querySelector('.cmp-scelta-apri')?.focus(); if (collaboratori) pannello.querySelector('.cmp-scelta-apri')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); } },
    h('span', { class: 'cmp-freccia', 'aria-hidden': 'true' }, '›'), 'Collaboratori');
    pannello.replaceChildren(
      h('div', { class: 'cmp-scelta-titolo' }, 'Clienti'),
      ...(clienti.length ? clienti.map((a) => voce(a.nome, scelta?.a === a.id, () => scegli({ a: a.id }))) : [h('p', { class: 'cmp-scelta-vuoto' }, 'Nessun cliente attivo')]),
      h('div', { class: 'cmp-scelta-coll' + (collaboratori ? ' aperta' : '') }, apriChiudi,
        collaboratori ? Object.keys(PERSONE).map((l) => voce(nomePersona(l), scelta?.p === l, () => scegli({ p: l }))) : null));
  };
  campo.addEventListener('click', () => { aperto = !aperto; disegna(); });
  // Esc chiude prima l'elenco (non il foglio: il foglio guarda defaultPrevented)
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape' && aperto) { e.preventDefault(); aperto = false; disegna(); campo.focus(); } });
  disegna();
  return box;
}
// «+» in alto (telefono): una task principale nuova (una carta sua), scritta in un foglio alto mezzo schermo (Luca 05/12:
// prima era schiacciato in fondo e si premevano i tasti per sbaglio).
function apriNuovoCompito() {
  // Luca 09/12: come Google Tasks, il «+» apre il pannello rapido in basso (apriVeloce), non più il foglio con i riquadri
  return apriVeloce({});
}
// Pannello rapido come Google Tasks (Luca 09/12, video): sopra la tastiera, titolo («Nuova task»), «Aggiungi dettagli»,
// tre icone e «Salva» a destra. Icone: 1) per chi è: un cliente (anche «Veniello Studio», le task interne) o un promemoria
// per un collaboratore; 2) orologio = scadenza; 3) chi la fa (al posto della stellina di Google: per noi serve di più).
// Vale per una task nuova (+), una sottotask (padreId) e per modificare una task (t).
let chiudiVeloce = () => {};
function apriVeloce({ t = null, aziendaId = null, padreId = null, servizioId = null, ridisegna = () => {} } = {}) {
  chiudiVeloce();
  const vv = window.visualViewport;
  let scelta = t ? (t.promemoria ? { p: t.chi } : { a: t.azienda_id }) : aziendaId ? { a: aziendaId } : null;
  // Roadmap per servizio (Luca 11/12): per i clienti con più servizi la task principale dice di quale servizio è (di
  // partenza quello della pillola scelta nella Roadmap); le sottotask no, prendono quello della principale
  let servizio = t ? t.servizio_id || null : servizioId;
  const serviziScelta = () => {
    const a = scelta?.a && !padreId && !t?.padre_id && !t?.promemoria ? (S.aziende || []).find((x) => x.id === scelta.a) : null;
    return a ? serviziDi(a) : [];
  };
  let chi = t ? t.chi || '' : io?.lettera || '';
  let data = t?.data || '';
  let ora = t?.ora || '';
  const bloccato = !!(t || padreId || aziendaId); // il cliente non si cambia (sottotask, modifica, «+ Task» di un cliente)
  const titolo = h('input', { type: 'text', class: 'cmp-v-titolo', maxlength: '60', autocomplete: 'off', value: t?.titolo || '',
    placeholder: padreId ? 'Nuova sottotask' : t ? 'Titolo' : 'Nuova task', 'aria-label': 'Titolo' });
  const dettagli = h('textarea', { class: 'cmp-v-dettagli', rows: '1', maxlength: '1000', placeholder: 'Aggiungi dettagli', 'aria-label': 'Dettagli' });
  dettagli.value = t?.testo || '';
  const cresci = () => { dettagli.style.height = 'auto'; dettagli.style.height = Math.min(dettagli.scrollHeight, 160) + 'px'; };
  const giorno = h('input', { type: 'date', class: 'cmp-v-data', value: data, tabindex: '-1', 'aria-hidden': 'true' });
  const orario = h('input', { type: 'time', class: 'cmp-v-data', value: ora, tabindex: '-1', 'aria-hidden': 'true' });
  const apriOra = () => { try { orario.showPicker(); } catch { orario.focus(); orario.click(); } };
  const etichette = h('div', { class: 'cmp-v-etichette' });
  const salvaBtn = h('button', { type: 'button', class: 'cmp-v-salva' }, 'Salva');
  const clienti = () => (S.aziende || []).filter((a) => a.nome === 'Veniello Studio' || S.clienti.some((c) => !c.archiviato && c.azienda_id === a.id))
    .sort((x, y) => (x.nome === 'Veniello Studio' ? -1 : y.nome === 'Veniello Studio' ? 1 : x.nome.localeCompare(y.nome, 'it')));
  const nomeScelta = () => (!scelta ? '' : scelta.p ? `Per ${PERSONE[scelta.p] || scelta.p}` : (S.aziende || []).find((a) => a.id === scelta.a)?.nome || 'Cliente');
  const pronto = () => !!(titolo.value.trim() || dettagli.value.trim());
  const aggiorna = () => {
    salvaBtn.classList.toggle('pronto', pronto());
    const chip = (testo, togli) => h('span', { class: 'cmp-v-chip' }, testo, togli ? h('button', { type: 'button', 'aria-label': 'Togli', onclick: togli }, '×') : null);
    const servizi = serviziScelta();
    if (servizio && !servizi.some((c) => c.id === servizio)) servizio = null; // cliente cambiato o servizio chiuso
    etichette.replaceChildren(...[
      scelta ? chip(nomeScelta()) : null,
      servizi.length > 1 ? sceltaServizio(servizi, servizio, (id) => { servizio = id; }) : null,
      data ? chip(testoScadenza(data) + (ora ? `, ${ora}` : ''), () => { data = ''; ora = ''; giorno.value = ''; orario.value = ''; aggiorna(); }) : null,
      // dopo la data, l'orario (Luca 09/12): un tocco su «+ Ora» apre l'orologio del telefono
      data && !ora ? h('button', { type: 'button', class: 'cmp-v-chip cmp-v-chip-ora', onclick: apriOra }, '+ Ora') : null,
      !scelta?.p && chi ? chip(CHI_COMPITO[chi] || chi) : null].filter(Boolean)); // replaceChildren scriverebbe «null»
    etichette.hidden = !etichette.children.length;
  };
  let tendina = null; // la finestra «Per chi» aperta
  // il tasto Indietro del telefono chiude prima questa finestra, poi il pannello (controllo del 09/12, punto 5)
  const chiudiTendina = () => { if (!tendina) return; tendina.remove(); tendina = null; chiudiStrato(chiudiTendina); };
  const bottoneData = h('button', { type: 'button', class: 'cmp-v-icona', title: 'Scadenza', 'aria-label': 'Scadenza',
    onclick: () => { try { giorno.showPicker(); } catch { giorno.focus(); giorno.click(); } } }, iconaPiccola('orologio'));
  // Omino (Luca 09/12): finestra grande al centro, come il calendario di Google, con le voci chiuse
  //   Per chi:  Clienti ›  (scelto il cliente → «Chi se ne occupa»: Niccolò, Luca, …)
  //             Collaboratori ›  (= promemoria per quella persona)
  // In fondo Annulla · Fine; le scelte valgono solo con Fine. Sottotask, modifica e «+ Task» di un cliente: il cliente è già
  // fissato e si apre subito «Chi se ne occupa».
  const apriScelta = () => {
    chiudiTendina();
    let s = scelta ? { ...scelta } : null;
    let c = chi;
    let passo = bloccato && s?.a ? 'chi' : 'per';
    let aperta = s?.p ? 'coll' : s?.a ? 'cli' : '';
    const corpo = h('div', { class: 'cmp-v-dial-corpo' });
    const voce = (nome, attiva, fn) => h('button', { type: 'button', role: 'radio', 'aria-checked': String(!!attiva), class: 'cmp-v-dial-voce' + (attiva ? ' scelta' : ''), onclick: fn },
      h('span', null, nome), attiva ? h('span', { class: 'cmp-v-dial-ok', 'aria-hidden': 'true' }, '✓') : null);
    // una voce chiusa: icona, nome, sotto la scelta fatta (se c'è); toccandola si apre l'elenco
    const gruppo = (k, nome, icona, scelto, righe) => [
      h('button', { type: 'button', class: 'cmp-v-dial-gruppo' + (aperta === k ? ' aperto' : ''), 'aria-expanded': String(aperta === k), onclick: () => { aperta = aperta === k ? '' : k; disegna(); } },
        iconaPiccola(icona), h('span', { class: 'cmp-v-dial-nome' }, h('span', null, nome), scelto ? h('small', null, scelto) : null),
        h('span', { class: 'cmp-v-dial-freccia', 'aria-hidden': 'true' }, '›')),
      aperta === k ? h('div', { class: 'cmp-v-dial-elenco' }, ...righe) : null].filter(Boolean); // replaceChildren scriverebbe «null»
    const disegna = () => {
      if (passo === 'chi') {
        const a = (S.aziende || []).find((x) => x.id === s?.a);
        corpo.replaceChildren(
          h('div', { class: 'cmp-v-dial-testa' }, bloccato ? h('span') : h('button', { type: 'button', class: 'cmp-v-dial-indietro', 'aria-label': 'Torna a Per chi', onclick: () => { passo = 'per'; disegna(); } }, '‹'),
            h('div', null, h('h3', null, 'Chi se ne occupa'), a ? h('p', null, a.nome) : null)),
          h('div', { class: 'cmp-v-dial-elenco' }, ...Object.keys(CHI_COMPITO).map((l) => voce(CHI_COMPITO[l] + (l === io?.lettera ? ' (tu)' : ''), c === l, () => { c = l; disegna(); })),
            voce('Nessuno', !c, () => { c = ''; disegna(); })));
        return;
      }
      corpo.replaceChildren(
        h('div', { class: 'cmp-v-dial-testa' }, h('div', null, h('h3', null, 'Per chi'))),
        ...(t?.promemoria ? [] : gruppo('cli', 'Clienti', 'cartella', s?.a ? [(S.aziende || []).find((a) => a.id === s.a)?.nome, c ? CHI_COMPITO[c] : ''].filter(Boolean).join(' · ') : '',
          clienti().map((a) => voce(a.nome === 'Veniello Studio' ? 'Veniello Studio (interno)' : a.nome, s?.a === a.id, () => { s = { a: a.id }; passo = 'chi'; disegna(); })))),
        ...(t && !t.promemoria ? [] : gruppo('coll', 'Collaboratori', 'persona', s?.p ? 'Promemoria per ' + (PERSONE[s.p] || s.p) : '',
          Object.keys(PERSONE).map((l) => voce(PERSONE[l] + (l === io?.lettera ? ' (tu)' : ''), s?.p === l, () => { s = { p: l }; disegna(); })))));
    };
    const fine = () => { scelta = s; chi = c; chiudiTendina(); aggiorna(); titolo.focus({ preventScroll: true }); };
    const dialogo = h('div', { class: 'cmp-v-dialogo', role: 'dialog', 'aria-label': 'Per chi è la task' }, corpo,
      h('div', { class: 'cmp-v-dial-piede' },
        h('button', { type: 'button', onclick: () => { chiudiTendina(); titolo.focus({ preventScroll: true }); } }, 'Annulla'),
        h('button', { type: 'button', class: 'fine', onclick: fine }, 'Fine')));
    tendina = h('div', { class: 'cmp-v-dial-velo', onclick: (e) => { if (e.target === tendina) chiudiTendina(); } }, dialogo);
    disegna();
    document.body.append(tendina);
    apriStrato(chiudiTendina);
  };
  const bottonePer = h('button', { type: 'button', class: 'cmp-v-icona', title: 'Per chi è e chi se ne occupa', 'aria-label': 'Per chi è e chi se ne occupa', onclick: apriScelta }, iconaPiccola('persona'));
  giorno.addEventListener('change', () => { data = giorno.value; if (!data) { ora = ''; orario.value = ''; } aggiorna(); });
  orario.addEventListener('change', () => { ora = orario.value; aggiorna(); });
  const pannello = h('div', { class: 'cmp-veloce', role: 'dialog', 'aria-label': t ? 'Modifica la task' : padreId ? 'Nuova sottotask' : 'Nuova task' },
    titolo, dettagli, etichette,
    h('div', { class: 'cmp-v-barra' }, bottoneData, bottonePer, giorno, orario, h('span', { class: 'cmp-v-spazio' }), salvaBtn));
  const velo = h('div', { class: 'cmp-v-velo', onclick: () => chiudiVeloce() });
  // il pannello sta sopra la tastiera del telefono (la tastiera rimpicciolisce solo la parte visibile della pagina)
  const posiziona = () => { if (vv) pannello.style.bottom = `${Math.max(0, window.innerHeight - (vv.height + vv.offsetTop))}px`; };
  let inCorso = false;
  const salva = async () => {
    if (inCorso || !pronto()) return;
    if (!scelta) { avviso('Scegli per chi è (omino)', true); apriScelta(); return; }
    inCorso = true;
    try {
      const m = { titolo: titolo.value.trim(), testo: dettagli.value.trim(), data, ora: data ? ora : '' };
      const sv = serviziScelta().length > 1 ? { servizio_id: servizio } : {};
      if (t) await salvaCompito(t, t.promemoria ? { ...m, chi: scelta.p } : { ...m, chi, ...sv });
      else if (scelta.p) await salvaCompito(null, { promemoria: true, chi: scelta.p, ...m });
      else await salvaCompito(null, { azienda_id: scelta.a, chi, ...(padreId ? { padre_id: padreId } : {}), ...m, ...sv });
      vibra();
      chiudiVeloce();
      dopoCompiti();
      ridisegna();
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); } finally { inCorso = false; }
  };
  salvaBtn.addEventListener('click', salva);
  titolo.addEventListener('input', aggiorna);
  titolo.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); salva(); } });
  dettagli.addEventListener('input', () => { cresci(); aggiorna(); });
  const tasti = (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (tendina) chiudiTendina(); else chiudiVeloce(); } };
  document.addEventListener('keydown', tasti, true);
  // il tasto Indietro del telefono chiude il pannello invece di uscire dall'app (controllo del 09/12, punto 5)
  const chiudiQuesto = () => {
    chiudiTendina(); pannello.remove(); velo.remove();
    document.removeEventListener('keydown', tasti, true);
    vv?.removeEventListener('resize', posiziona); vv?.removeEventListener('scroll', posiziona);
    chiudiVeloce = () => {};
    chiudiStrato(chiudiQuesto);
  };
  chiudiVeloce = chiudiQuesto;
  document.body.append(velo, pannello);
  apriStrato(chiudiQuesto);
  vv?.addEventListener('resize', posiziona); vv?.addEventListener('scroll', posiziona);
  posiziona();
  aggiorna();
  cresci();
  titolo.focus();
  return true;
}
// Evento segnato fatto o di nuovo da fare (Luca 11/12, «ogni stato con i suoi segnalini»), dal pannello dell'evento: salva
// anche i campi scritti (`campi`), ridisegna la Roadmap e la pagina sotto (aggiornaTutto: l'Agenda di Conti e il numerino;
// la revisione dell'11/12 ha trovato che con il solo numerino l'Agenda del computer restava vecchia) e lascia «Annulla» per
// 5 secondi. Risponde true se è andata.
async function segnaEvento(e, fatto, ridisegna, campi = {}) {
  try {
    Object.assign(e, await api('/eventi/' + e.id, { method: 'PUT', body: JSON.stringify({ ...campi, fatto: fatto ? 1 : 0 }) }));
  } catch (err) { if (!(err instanceof Silenzioso)) avviso(err.message, true); return false; }
  vibra();
  aggiornaTutto();
  ridisegna();
  annullabile(fatto ? 'Evento fatto' : 'Evento riaperto', async () => {
    try {
      Object.assign(e, await api('/eventi/' + e.id, { method: 'PUT', body: JSON.stringify({ fatto: fatto ? 0 : 1 }) }));
      aggiornaTutto();
      ridisegna();
    } catch (err) { if (!(err instanceof Silenzioso)) avviso(err.message, true); }
  });
  return true;
}
// Evento nel pannello rapido (Luca 10/12 sera, sulla foto del modulo vecchio: «qui ci sono ancora i vecchi menu»): come le
// task, sopra la descrizione, sotto le etichette (cliente, giorno, ora) e la barra con il calendario e «Salva»; modificando
// c'è anche «Elimina». Luca 11/12: «Fatto» compare quando il giorno scelto è oggi o è passato, anche su un evento nuovo
// (una cosa già successa si registra in un passo solo); un evento futuro non si segna fatto, prima si sposta il giorno. Su un
// evento fatto (aperto dai Completati) c'è «Da rifare». Si apre dal «+» della Roadmap (Nuovo evento) e toccando un evento
// della Roadmap. Il giorno serve.
function apriEventoVeloce({ e = null, cid = null, nomeCliente = '', ridisegna = () => {} } = {}) {
  chiudiVeloce();
  const vv = window.visualViewport;
  let data = e?.data || '';
  let ora = e?.ora || '';
  const titolo = h('input', { type: 'text', class: 'cmp-v-titolo', maxlength: '160', autocomplete: 'off', value: e?.titolo || '',
    placeholder: e ? 'Descrizione' : 'Nuovo evento', 'aria-label': 'Descrizione dell’evento' });
  const giorno = h('input', { type: 'date', class: 'cmp-v-data', value: data, tabindex: '-1', 'aria-hidden': 'true' });
  const orario = h('input', { type: 'time', class: 'cmp-v-data', value: ora, tabindex: '-1', 'aria-hidden': 'true' });
  const scegli = (x) => { try { x.showPicker(); } catch { x.focus(); x.click(); } };
  const etichette = h('div', { class: 'cmp-v-etichette' });
  const salvaBtn = h('button', { type: 'button', class: 'cmp-v-salva' }, 'Salva');
  const fattoBtn = e?.fatto ? null : h('button', { type: 'button', class: 'cmp-v-fatto', hidden: true }, 'Fatto');
  // Roadmap per servizio (Luca 11/12): per i clienti con più servizi l'evento dice di quale servizio è (di partenza quello
  // della pillola scelta nella Roadmap, o il primo); un evento è sempre di un servizio, niente «Tutto il cliente»
  let servizioEv = e?.cliente_id || cid;
  const cEv = (S.clienti || []).find((x) => x.id === servizioEv);
  const serviziEv = cEv ? serviziDi(aziendaDi(cEv)) : [];
  const conServizio = (m) => (serviziEv.length > 1 && servizioEv && servizioEv !== e?.cliente_id ? { ...m, cliente_id: servizioEv } : m);
  const rifaiBtn = e?.fatto ? h('button', { type: 'button', class: 'cmp-v-fatto' }, 'Da rifare') : null;
  const pronto = () => !!titolo.value.trim();
  const aggiorna = () => {
    salvaBtn.classList.toggle('pronto', pronto());
    if (fattoBtn) fattoBtn.hidden = !(data && data <= oggiIso());
    const chip = (testo, togli) => h('span', { class: 'cmp-v-chip' }, testo, togli ? h('button', { type: 'button', 'aria-label': 'Togli', onclick: togli }, '×') : null);
    etichette.replaceChildren(...[
      nomeCliente ? chip(nomeCliente) : null,
      serviziEv.length > 1 ? sceltaServizio(serviziEv, servizioEv, (id) => { servizioEv = id; }, false) : null,
      data ? chip(testoScadenza(data) + (ora ? `, ${ora}` : ''), () => { data = ''; ora = ''; giorno.value = ''; orario.value = ''; aggiorna(); })
        : h('button', { type: 'button', class: 'cmp-v-chip cmp-v-chip-ora', onclick: () => scegli(giorno) }, '+ Giorno'),
      data && !ora ? h('button', { type: 'button', class: 'cmp-v-chip cmp-v-chip-ora', onclick: () => scegli(orario) }, '+ Ora') : null,
    ].filter(Boolean));
    etichette.hidden = !etichette.children.length;
  };
  giorno.addEventListener('change', () => { data = giorno.value; if (!data) { ora = ''; orario.value = ''; } aggiorna(); });
  orario.addEventListener('change', () => { ora = orario.value; aggiorna(); });
  let inCorso = false;
  const salva = async () => {
    if (inCorso || !pronto()) return;
    if (!data) { avviso('Scegli il giorno', true); scegli(giorno); return; }
    if (!e && !servizioEv) { avviso('Questo cliente non ha servizi a cui legare l’evento', true); return; }
    inCorso = true;
    try {
      const m = conServizio({ data, ora: ora || '', titolo: titolo.value.trim() });
      // un evento fatto spostato a un giorno che deve ancora arrivare torna da fare (revisione 11/12: restava fatto, con una
      // data futura, fuori da In arrivo e dall'Agenda)
      const riapri = !!e?.fatto && data > oggiIso();
      if (e) Object.assign(e, await api('/eventi/' + e.id, { method: 'PUT', body: JSON.stringify(riapri ? { ...m, fatto: 0 } : m) }));
      else S.eventi.push(await api('/eventi', { method: 'POST', body: JSON.stringify({ ...m, cliente_id: servizioEv, tipo: 'altro' }) }));
      vibra();
      aggiornaTutto();
      chiudiVeloce();
      ridisegna();
      if (riapri) avviso('Evento di nuovo da fare: il giorno deve ancora arrivare');
    } catch (err) { if (!(err instanceof Silenzioso)) avviso(err.message, true); } finally { inCorso = false; }
  };
  // «Fatto» (fatto = true) e «Da rifare» (false), con quello che c'è scritto nel pannello; un evento nuovo prima si crea (il
  // server crea gli eventi sempre da fare). Se il segno non riesce, l'evento nuovo resta creato e da fare: il pannello si
  // chiude lo stesso, perché premendo di nuovo ne nascerebbe un doppione.
  const cambiaFatto = async (fatto) => {
    if (inCorso) return;
    if (!pronto()) { avviso('Scrivi la descrizione', true); titolo.focus(); return; }
    if (!data) { avviso('Scegli il giorno', true); scegli(giorno); return; }
    if (!e && !servizioEv) { avviso('Questo cliente non ha servizi a cui legare l’evento', true); return; }
    inCorso = true;
    try {
      const m = conServizio({ data, ora: ora || '', titolo: titolo.value.trim() });
      let ev = e;
      if (!ev) { ev = await api('/eventi', { method: 'POST', body: JSON.stringify({ ...m, cliente_id: servizioEv, tipo: 'altro' }) }); S.eventi.push(ev); }
      if (await segnaEvento(ev, fatto, ridisegna, e ? m : {})) chiudiVeloce();
      else if (!e) { chiudiVeloce(); aggiornaTutto(); ridisegna(); }
    } catch (err) { if (!(err instanceof Silenzioso)) avviso(err.message, true); } finally { inCorso = false; }
  };
  fattoBtn?.addEventListener('click', () => cambiaFatto(true));
  rifaiBtn?.addEventListener('click', () => cambiaFatto(false));
  const elimina = async () => {
    if (!e || !confirm(`Eliminare l’evento «${e.titolo}»?`)) return;
    try {
      await api('/eventi/' + e.id, { method: 'DELETE', body: '{}' });
      S.eventi = S.eventi.filter((x) => x !== e);
      aggiornaTutto();
      chiudiVeloce();
      ridisegna();
    } catch (err) { if (!(err instanceof Silenzioso)) avviso(err.message, true); }
  };
  salvaBtn.addEventListener('click', salva);
  titolo.addEventListener('input', aggiorna);
  titolo.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && !ev.isComposing) { ev.preventDefault(); salva(); } });
  const pannello = h('div', { class: 'cmp-veloce', role: 'dialog', 'aria-label': e ? 'Modifica l’evento' : 'Nuovo evento' },
    titolo, etichette,
    h('div', { class: 'cmp-v-barra' },
      h('button', { type: 'button', class: 'cmp-v-icona', title: 'Giorno e ora', 'aria-label': 'Giorno e ora', onclick: () => scegli(giorno) }, iconaPiccola('calendario')),
      giorno, orario, h('span', { class: 'cmp-v-spazio' }),
      e ? h('button', { type: 'button', class: 'cmp-v-elimina', onclick: elimina }, 'Elimina') : null,
      fattoBtn, rifaiBtn,
      salvaBtn));
  const velo = h('div', { class: 'cmp-v-velo', onclick: () => chiudiVeloce() });
  const posiziona = () => { if (vv) pannello.style.bottom = `${Math.max(0, window.innerHeight - (vv.height + vv.offsetTop))}px`; };
  const tasti = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); chiudiVeloce(); } };
  document.addEventListener('keydown', tasti, true);
  const chiudiQuesto = () => {
    pannello.remove(); velo.remove();
    document.removeEventListener('keydown', tasti, true);
    vv?.removeEventListener('resize', posiziona); vv?.removeEventListener('scroll', posiziona);
    chiudiVeloce = () => {};
    chiudiStrato(chiudiQuesto);
  };
  chiudiVeloce = chiudiQuesto;
  document.body.append(velo, pannello);
  apriStrato(chiudiQuesto);
  vv?.addEventListener('resize', posiziona); vv?.addEventListener('scroll', posiziona);
  posiziona();
  aggiorna();
  titolo.focus();
  return true;
}
function vecchioNuovoCompito() {
  const chiudi = () => chiudiFoglio(true);
  // la × chiede se c'è qualcosa scritto (revisione del passo 5); salva e «Annulla» chiudono senza chiedere
  if (mostraFoglio(h('div', { class: 'cmp-foglio' },
    h('div', { class: 'lite-f-testa' }, h('div', null, h('h2', null, 'Nuova task')),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: () => chiudiFoglio() }, '×')),
    moduloCompito({ ridisegna: chiudi, grande: true }))) === false) return;
  // con qualcosa scritto, chiudendo (×, Esc, clic fuori, Indietro, trascinando giù) chiede prima di perderlo (piano PC 2, passo 5)
  foglioCambiato = () => !!(document.querySelector('#lite-foglio .cmp-foglio textarea')?.value.trim() || document.querySelector('#lite-foglio .cmp-foglio .cmp-titolo-campo')?.value.trim());
}
// La task aperta (Luca 09/12, come Google Tasks): titolo, dettagli, chi, scadenza, cliente, sottotask e le azioni.
// Si apre toccando una riga, ovunque. Se sotto c'era già un foglio (scheda del cliente o del servizio, foglio delle task di
// un cliente), chiudendo la task si torna lì, nella stessa posizione. inModifica = parte già dal modulo (swipe «Modifica»).
// Anche una task chiusa (Completate, Archiviate) si apre qui (controllo del 09/12, punto 7): in tabella «Stato», niente
// stellina né sottotask, nel ⋮ «Da rifare» e, per le archiviate, «Elimina per sempre».
function apriCompito(t, ridisegnaLista, inModifica = false) {
  const f = $('#lite-foglio');
  const sotto = foglioAperto() ? { pezzi: [...f.children].filter((x) => !x.classList.contains('lite-maniglia')), y: f.scrollTop, cambiato: foglioCambiato } : null;
  // questa task è ancora quella sullo schermo? (dopo «Annulla» si può essere già altrove)
  const qui = () => foglioAperto() && !!f.querySelector(`.cmp-det-task[data-task="${t.id}"]`);
  const torna = () => {
    if (sotto && foglioAperto()) {
      mostraFoglio(...sotto.pezzi);
      foglioCambiato = sotto.cambiato;
      // controllo del 09/12 (punto 1): il foglio di sotto si ridisegna, così mostra subito quello che è cambiato nella task
      // (stellina, titolo, data, sottotask nuove, task chiusa). Prima restava com'era e il suo ⋮ faceva il contrario.
      ridisegnaLista();
      f.scrollTop = sotto.y;
    } else if (foglioAperto()) chiudiFoglio(true);
  };
  // dopo Completata / Archivia / Elimina la task sparisce: se è ancora aperta si torna indietro (e il foglio sotto si
  // ridisegna), altrimenti si ridisegna solo la lista (anche l'«Annulla» passa di qui)
  const dopoChiusa = () => { if (qui()) torna(); else ridisegnaLista(); };
  // dopo stellina, Modifica, dettagli, sottotask nuova o «Da rifare»: si ridisegnano la lista e, se è ancora aperta, la task
  const dentro = () => { ridisegnaLista(); if (qui()) disegna(); };
  const a = (S.aziende || []).find((x) => x.id === t.azienda_id);
  const disegna = (modifica = false) => {
    if (modifica) {
      const testa = h('div', { class: 'lite-f-testa' }, h('div', null, h('h2', null, 'Modifica la task'), h('p', { class: 'lite-f-persona' }, a ? a.nome : t.promemoria ? 'Promemoria' : '')),
        h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Torna alla task', onclick: () => disegna() }, '×'));
      mostraFoglio(h('div', { class: 'cmp-foglio cmp-det cmp-det-task', 'data-task': String(t.id) }, testa, moduloCompito({ t, grande: true, ridisegna: () => { ridisegnaLista(); if (S.compiti.includes(t)) disegna(); else torna(); } })));
      foglioCambiato = () => false;
      return;
    }
    // Luca 09/12: la task aperta come in Google Tasks. In alto ← (o ‹ se si torna a una scheda) e a destra stellina e ⋮
    // (Completata · Modifica · Archivia); poi il cliente in piccolo (al posto di «Le mie attività»), il titolo grande,
    // la tabella Chi / Scadenza / Cliente (niente data e ripetizione di Google) e SOTTO il testo della task; poi le sottotask.
    const chiusa = !!(t.fatto || t.archiviato);
    const det = dettagliDi(t);
    const figlie = t.promemoria || t.padre_id || chiusa ? [] : compitiAperti().filter((x) => x.padre_id === t.id).sort(ordineCompiti);
    const modificala = () => apriVeloce({ t, ridisegna: dentro });
    const piede = h('div', { class: 'cmp-piede' },
      h('button', { type: 'button', class: 'cmp-aggiungi', onclick: () => apriVeloce({ aziendaId: t.azienda_id, padreId: t.id, ridisegna: dentro }) }, '+ Sottotask'));
    const riga = (nome, valore, tocco = null) => h(tocco ? 'button' : 'div', { type: tocco ? 'button' : null, class: 'cl-riga', onclick: tocco },
      h('span', { class: 'cl-riga-nome' }, nome), h('span', { class: 'cl-riga-valore' }, valore, tocco ? h('i', { class: 'cl-freccia' }, '›') : null));
    // Roadmap per servizio (Luca 11/12): per i clienti con più servizi la task dice di quale servizio è. Sulla principale
    // aperta un tocco apre le scelte (i servizi e «Tutto il cliente»); la sottotask mostra quello della principale.
    const serviziCl = a && !t.promemoria ? serviziDi(a) : [];
    const sid = servizioTask(t, a?.mappaLetta || []);
    const sScelto = serviziCl.find((c) => c.id === sid);
    const nomeSid = !sid ? 'Tutto il cliente' : sScelto ? nomeServizio(sScelto) : 'Servizio chiuso';
    const cambiaServizio = async (id) => {
      if (id === sid) return;
      try { await salvaCompito(t, { servizio_id: id }); vibra(); dentro(); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
    };
    const righeServizio = serviziCl.length < 2 ? [] : t.padre_id || chiusa
      ? [riga('Servizio', nomeSid + (t.padre_id ? ' · come la principale' : ''))]
      : svRigaScelta('Servizio', nomeSid, () => [...serviziCl.map((c) => svOpzione(nomeServizio(c), c.id === sid, () => cambiaServizio(c.id))),
        svOpzione('Tutto il cliente', !sid, () => cambiaServizio(null))]);
    // Cartella del progetto su Drive (Luca 12/12, piano metodo/PIANO-togliere-notion.md, passo 4): sulla task principale la
    // riga «Cartella» col nome della cartella (o «Drive») la apre con l'account Veniello. Di solito la scrive Claude a fine
    // lavoro (tools/task.mjs --cartella --cartella-nome); a mano dal ⋮ «Cartella su Drive». Un obiettivo aperto (principale
    // con sottotask) senza cartella mostra «Aggiungi».
    const principale = !t.promemoria && !t.padre_id;
    const cartella = principale && /^https:\/\/drive\.google\.com\//.test(t.cartella || '') ? t.cartella : '';
    const obiettivo = principale && !chiusa && [...(S.compiti || []), ...(a?.mappaLetta || [])].some((x) => x.padre_id === t.id && !x.archiviato);
    const scegliCartella = async () => {
      const v = prompt(cartella ? 'Link della cartella del progetto su Drive (cancellalo per togliere la cartella):' : 'Incolla il link della cartella del progetto su Drive:', cartella);
      if (v === null || v.trim() === cartella) return;
      try {
        // link nuovo: il nome di prima potrebbe non essere più giusto, si mostra «Drive»
        await salvaCompito(t, v.trim() ? { cartella: v.trim(), cartella_nome: '' } : { cartella: '' });
        vibra(); dentro(); avviso(v.trim() ? 'Cartella collegata' : 'Cartella tolta');
      } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
    };
    const rigaCartella = cartella
      ? h('button', { type: 'button', class: 'cl-riga', 'aria-label': `Apri su Drive la cartella ${t.cartella_nome || 'del progetto'}`, onclick: () => apriDrive(conAccountDrive(cartella)) },
        h('span', { class: 'cl-riga-nome' }, 'Cartella'),
        h('span', { class: 'cl-riga-valore' }, t.cartella_nome || 'Drive', h('i', { class: 'cl-freccia cl-esce', 'aria-hidden': 'true' }, '↗')))
      : obiettivo ? riga('Cartella', 'Aggiungi', scegliCartella) : null;
    const barra = h('div', { class: 'cmp-det-barra' },
      h('button', { type: 'button', class: 'cmp-det-indietro', 'aria-label': sotto ? 'Torna indietro' : 'Chiudi', title: sotto ? 'Torna indietro' : 'Chiudi', onclick: torna }, sotto ? '‹' : '←'),
      h('span', { class: 'cmp-det-spazio' }),
      t.promemoria || chiusa ? null : stellaCompito(t, dentro),
      menuAzioni(chiusa
        ? [['Da rifare', () => riapriCompito(t, dentro)],
          t.archiviato ? ['Elimina per sempre', () => { if (confirm(`Eliminare per sempre «${titoloDi(t)}»?`)) eliminaCompito(t, dopoChiusa); }] : null].filter(Boolean)
        : [['Completata', () => compitoFatto(t, dopoChiusa)], ['Modifica', modificala], principale ? ['Cartella su Drive', scegliCartella] : null,
          ['Archivia', () => compitoArchiviato(t, dopoChiusa)]].filter(Boolean)));
    mostraFoglio(h('div', { class: 'cmp-foglio cmp-det cmp-det-task' + (chiusa ? (t.archiviato ? ' chiusa' : ' chiusa completata') : ''), 'data-task': String(t.id) }, barra,
      t.promemoria ? h('p', { class: 'cmp-det-sopra' }, 'Promemoria ' + (chiPromemoria(t) || 'per te'))
        : a ? h('button', { type: 'button', class: 'cmp-det-sopra', onclick: () => apriCliente(a) }, a.nome, h('i', { class: 'cl-freccia', 'aria-hidden': 'true' }, '›')) : null,
      h('h2', { class: 'cmp-det-titolo' }, titoloDi(t)),
      h('div', { class: 'cl-gruppo cmp-det-tabella' },
        chiusa ? riga('Stato', statoChiusa(t)) : null,
        riga(t.promemoria ? 'Per' : 'Chi', t.promemoria ? PERSONE[t.chi] || t.chi : t.chi ? CHI_COMPITO[t.chi] || t.chi : 'nessuno'),
        // una task chiusa non è «in ritardo»: la data senza il rosso
        riga('Scadenza', !t.data ? 'nessuna' : chiusa ? dataCorta(t.data) + (t.ora ? `, ${t.ora}` : '') : quandoCompito(t)),
        a && !t.promemoria ? riga('Cliente', a.nome, () => apriCliente(a)) : null,
        ...righeServizio, rigaCartella),
      det || !chiusa ? h('div', { class: 'cmp-det-dettagli' }, iconaPiccola('righe'),
        det ? h('p', { class: 'cmp-det-testo' }, det) : h('button', { type: 'button', class: 'cmp-det-aggiungi', onclick: modificala }, 'Aggiungi dettagli')) : null,
      t.promemoria || t.padre_id || chiusa ? null : h('h3', { class: 'lite-f-titoletto cmp-det-sez' }, figlie.length ? `Sottotask · ${figlie.length}` : 'Sottotask'),
      t.promemoria || t.padre_id || chiusa ? null : h('div', { class: 'cmp-lista aperta' }, ...figlie.map((x) => rigaCompito(x, dentro, { dettagli: true })), piede)));
    foglioCambiato = () => false;
  };
  disegna(inModifica);
}
// Task principali e sottotask (Luca 05/12): dal «+» in alto nasce una task principale, con una carta sua; dal «+ Task»
// dentro una carta nasce una sottotask di quella (padre_id), che si vede solo allargando la carta.
// Una sottotask il cui padre non c'è più (eliminato o chiuso da più di 30 giorni) diventa una carta da sola.
const radiceDi = (t) => (t.padre_id && (S.compiti || []).some((x) => x.id === t.padre_id) ? t.padre_id : t.id);
// righe aperte di una carta: prima la principale (se è aperta), poi le sottotask per data
const ordineCarta = (r) => (x, y) => (x.id === r ? -1 : y.id === r ? 1 : ordineCompiti(x, y));
// Schede del cliente e del servizio (telefono e computer): tutte le righe del cliente; «+ Task» = task principale.
// Luca 09/12: ogni principale con sotto le sue sottotask rientrate, come nella pagina Da fare.
function righeCliente(a, ridisegna) {
  const aperte = compitiDi(a.id).filter(compitoVisibile);
  const radici = [...new Set(aperte.map(radiceDi))];
  const inOrdine = radici.flatMap((r) => aperte.filter((t) => radiceDi(t) === r).sort(ordineCarta(r)));
  return [
    ...compitiFattiDi(a.id).filter(compitoVisibile).map((t) => rigaFatta(t, ridisegna)),
    ...inOrdine.map((t) => rigaCompito(t, ridisegna, { figlia: t.padre_id && aperte.some((x) => x.id === t.padre_id), padre: aperte.some((x) => x.padre_id === t.id) })),
    h('div', { class: 'cmp-piede' },
      h('button', { type: 'button', class: 'cmp-aggiungi', onclick: () => apriVeloce({ aziendaId: a.id, ridisegna }) }, '+ Task')),
  ];
}
// Nelle schede del cliente e del servizio (telefono e computer): sempre tutte le righe.
function boxCompiti(a) {
  const box = h('div', { class: 'cmp-lista aperta' });
  if (!a?.id) return box;
  const disegna = () => box.replaceChildren(...righeCliente(a, disegna));
  disegna();
  return box;
}
// «Task clienti» (Luca 09/12, scelta B): una riga per cliente con quante task ha e la prossima scadenza (rossa se ce n'è una
// scaduta); toccandola si apre il foglio con le sue task, come un elenco di Google Tasks.
// Pallino arancione prima del nome: ci sono task nuove di Claude non ancora viste (controllo del 09/12, punto 2).
function rigaClienteTask({ a, ts }, ridisegnaLista) {
  const prossima = ts.map((t) => t.data).filter(Boolean).sort()[0];
  const scaduta = ts.some((t) => t.data && giorniFa(t.data) > 0);
  const info = `${ts.length} task` + (prossima ? ` · ${scaduta ? 'scaduta' : 'prossima'} ${testoScadenza(prossima)}` : '');
  const nuove = ts.some(nuovaNonVista);
  return h('button', { type: 'button', class: 'cmp-cli-riga', onclick: () => apriTaskCliente(a, ridisegnaLista) },
    h('span', { class: 'cmp-cli-testo' },
      h('span', { class: 'cmp-cli-nome' }, nuove ? h('i', { class: 'cmp-claude', title: 'Task nuove proposte da Claude', 'aria-label': 'Task nuove proposte da Claude' }) : null, a.nome),
      h('span', { class: 'cmp-cli-info' + (scaduta ? ' ritardo' : '') }, info)),
    h('i', { class: 'cl-freccia', 'aria-hidden': 'true' }, '›'));
}
// Il foglio con le task di un cliente: tutte le sue task aperte (principali con sotto le sottotask e la linea), «+ Task»,
// in alto «Scheda del cliente ›». Si aggiorna da solo dopo ogni modifica.
// indietro (Luca 09/12, Clienti come Da fare): aperto dalla scheda del cliente o del servizio, in alto c'è «‹» che torna lì.
function apriTaskCliente(a, ridisegnaLista = () => {}, indietro = null) {
  // il foglio di questo cliente è ancora aperto? Dopo «Annulla» si può essere già altrove: allora non si riapre da solo
  // (prima bastava che fosse rimasto nascosto nel foglio chiuso; controllo del 09/12)
  const qui = () => foglioAperto() && !!document.querySelector(`#lite-foglio .cmp-cli-foglio[data-cliente="${a.id}"]`);
  const aggiorna = () => { ridisegnaLista(); if (qui()) disegna(); };
  const disegna = () => {
    // aperto dalla scheda del cliente o del servizio (indietro): tutte le task del cliente, come dice la riga «Da fare» della
    // scheda («6 task»), anche con «Solo miei» acceso (quello sceglie i clienti, non le task). Da Da fare vale «Tutte / Solo mie».
    const aperte = compitiDi(a.id).filter(indietro ? () => true : compitoVisibile);
    // le task nuove di Claude si vedono qui, col pallino arancione: da adesso contano come viste (controllo 09/12, punto 2)
    segnaViste(aperte);
    const radici = [...new Set(aperte.map(radiceDi))];
    const righe = radici.flatMap((r) => {
      const ts = aperte.filter((t) => radiceDi(t) === r).sort(ordineCarta(r));
      return ts.map((t) => rigaCompito(t, aggiorna, { figlia: t.id !== r && ts.some((x) => x.id === r), padre: t.id === r && ts.length > 1 }));
    });
    mostraFoglio(h('div', { class: 'cmp-foglio cmp-det cmp-cli-foglio', 'data-cliente': String(a.id) },
      h('div', { class: 'cmp-det-barra' }, indietro
        ? h('button', { type: 'button', class: 'cmp-det-indietro', 'aria-label': 'Torna indietro', title: 'Torna indietro', onclick: indietro }, '‹')
        : h('button', { type: 'button', class: 'cmp-det-indietro', 'aria-label': 'Chiudi', title: 'Chiudi', onclick: () => chiudiFoglio(true) }, '←'), h('span', { class: 'cmp-det-spazio' })),
      h('button', { type: 'button', class: 'cmp-det-sopra', onclick: () => apriCliente(a) }, 'Scheda del cliente', h('i', { class: 'cl-freccia', 'aria-hidden': 'true' }, '›')),
      h('h2', { class: 'cmp-det-titolo' }, a.nome),
      righe.length ? h('div', { class: 'cmp-lista aperta cmp-elenco' }, ...righe)
        : h('div', { class: 'cmp-tutto-fatto' }, h('b', null, 'Nessuna task aperta'), h('span', null, 'Ben fatto!')),
      h('div', { class: 'cmp-piede' }, h('button', { type: 'button', class: 'cmp-aggiungi', onclick: () => apriVeloce({ aziendaId: a.id, ridisegna: aggiorna }) }, '+ Task'))));
    foglioCambiato = () => false;
  };
  disegna();
}
// Clienti con l'elenco chiuso dalla freccia (Luca 09/12): restano chiusi anche riaprendo l'app (su questo telefono)
// Luca 09/12: all'apertura dell'app «Oggi» è l'unica sezione aperta; le altre partono chiuse e si aprono con la freccia
// (la scelta vale finché l'app resta aperta, non si salva).
const clientiPiegati = new Set(['pref', 'prom', 'cli']);
const salvaPiegati = () => {};
// La pagina «Da fare» (Luca 09/12, come Google Tasks). Dall'alto:
//   «Oggi»: tutto quello da fare entro oggi (anche scaduto), task dei clienti e promemoria, con sotto il cliente;
//   «Preferite»; «Promemoria personali»; «Task clienti» = una riga per cliente (scelta B), che apre il foglio con le sue task.
// Nella pagina ogni task sta in un posto solo; il foglio del cliente le mostra tutte. Ogni sezione si chiude con la freccia.
function paginaDaFare(ridisegna) {
  const mia = io?.lettera;
  const entroOggi = (t) => !!t.data && giorniFa(t.data) >= 0;
  const aperte = compitiAperti().filter(compitoVisibile);
  const perOra = (x, y) => `${x.data}${x.ora || '99:99'}`.localeCompare(`${y.data}${y.ora || '99:99'}`) || x.id - y.id;
  // controllo del 09/12 (punto 3): in «Oggi» solo i promemoria per te; quelli che hai scritto per un altro non sono cose
  // che devi fare tu e restano in «Promemoria personali» (prima comparivano anche con «Solo mie»)
  const perMe = (t) => !mia || t.chi === mia;
  const oggi = [...aperte.filter(entroOggi), ...promemoriaAperti().filter((t) => entroOggi(t) && perMe(t))].sort(perOra);
  const pref = aperte.filter((t) => !entroOggi(t) && preferita(t)).sort(ordineCompiti);
  const prom = promemoriaAperti().filter((t) => !entroOggi(t) || !perMe(t));
  const primaData = (ts) => ts.map((t) => t.data).filter(Boolean).sort()[0] || '9999';
  const perAzienda = new Map();
  for (const t of aperte) { if (!perAzienda.has(t.azienda_id)) perAzienda.set(t.azienda_id, []); perAzienda.get(t.azienda_id).push(t); }
  const clientiConTask = [...perAzienda.entries()].map(([id, ts]) => ({ a: (S.aziende || []).find((x) => x.id === id) || { id, nome: 'Cliente' }, ts }))
    .sort((x, y) => primaData(x.ts).localeCompare(primaData(y.ts)) || x.a.nome.localeCompare(y.a.nome, 'it'));
  // le righe nuove di Claude: il pallino si vede adesso e sparisce alla prossima apertura (regola del 03/12, niente «Va bene»).
  // Controllo del 09/12 (punto 2): contano come viste solo quelle sullo schermo, cioè in «Oggi» e «Preferite» se aperte;
  // le altre aspettano il foglio del loro cliente, e intanto il pallino sta sulla riga del cliente e accanto a «Task clienti»
  segnaViste([...(clientiPiegati.has('oggi') ? [] : oggi), ...(clientiPiegati.has('pref') ? [] : pref)]);
  const nuoveClienti = clientiConTask.some((x) => x.ts.some(nuovaNonVista));
  // la freccia che chiude e riapre un gruppo (Luca 09/12): la scelta resta su questo telefono
  const piega = (k) => () => { if (clientiPiegati.has(k)) clientiPiegati.delete(k); else clientiPiegati.add(k); salvaPiegati(); ridisegna(); };
  const freccia = (k, nome) => h('button', { type: 'button', class: 'cmp-piega' + (clientiPiegati.has(k) ? '' : ' aperto'), 'aria-expanded': String(!clientiPiegati.has(k)),
    'aria-label': clientiPiegati.has(k) ? `Mostra ${nome}` : `Nascondi ${nome}`, onclick: piega(k) }, h('span', { 'aria-hidden': 'true' }, '›'));
  // sotto la data: il cliente, oppure «Promemoria» (per chi è lo dice già la riga sopra: prima era scritto due volte)
  const doveSta = (t) => h('span', { class: 'cmp-altre' }, t.promemoria ? 'Promemoria' : (S.aziende || []).find((x) => x.id === t.azienda_id)?.nome || '');
  // Luca 09/12: icona a sinistra del titolo, il numero accanto, tutte e due si chiudono con la freccia.
  // nuove: pallino arancione dopo il numero, ci sono task nuove di Claude da vedere lì dentro (controllo 09/12, punto 2)
  const macro = (k, titolo, icona, quante, nuove = false) => h('div', { class: 'cmp-macro' },
    h('span', { class: 'cmp-macro-icona' }, iconaPiccola(icona)),
    h('button', { type: 'button', class: 'cmp-macro-titolo', 'aria-expanded': String(!clientiPiegati.has(k)), onclick: piega(k) }, titolo, h('span', { class: 'cmp-lavori' }, String(quante)),
      nuove ? h('i', { class: 'cmp-claude', title: 'Task nuove proposte da Claude', 'aria-label': 'Task nuove proposte da Claude' }) : null),
    freccia(k, titolo));
  // Oggi e Preferite come le altre macro sezioni (Luca 09/12): icona a sinistra (orologio, stella), titolo grande, numero
  const sezione = (k, titolo, icona, righe, classe) => (!righe.length ? null : h('section', { class: 'cmp-gruppo ' + classe }, macro(k, titolo, icona, righe.length),
    clientiPiegati.has(k) ? null : h('div', { class: 'cmp-lista aperta cmp-elenco' }, righe)));
  const gruppoOggi = sezione('oggi', 'Oggi', 'orologio', oggi.map((t) => rigaCompito(t, ridisegna, { sotto: doveSta(t) })), 'cmp-oggi');
  const gruppoPreferite = sezione('pref', 'Preferite', 'stella', pref.map((t) => rigaCompito(t, ridisegna, { sotto: doveSta(t) })), 'cmp-preferite');
  // Due macro sezioni (Luca 09/12), con il titolo più grande e un'icona a destra:
  //   «Promemoria personali» (si chiude come sezione; sotto i promemoria, che non si chiudono uno per uno)
  //   «Task clienti» (non si chiude; sotto i clienti, che si chiudono come prima)
  const gruppoPromemoria = prom.length ? h('section', { class: 'cmp-gruppo cmp-promemoria' }, macro('prom', 'Promemoria personali', 'campana', prom.length),
    clientiPiegati.has('prom') ? null : h('div', { class: 'cmp-lista aperta cmp-elenco' }, prom.map((t) => rigaCompito(t, ridisegna)))) : null;
  return [
    gruppoOggi || gruppoPreferite || clientiConTask.length || gruppoPromemoria ? h('div', { class: 'cmp-pagina' }, gruppoOggi, gruppoPreferite, gruppoPromemoria,
      clientiConTask.length ? macro('cli', 'Task clienti', 'valigetta', clientiConTask.reduce((n, x) => n + x.ts.length, 0), nuoveClienti) : null,
      // Luca 09/12 (scelta B): una riga per cliente («3 task · prossima 12/12 ›»); toccandola si apre il foglio con le sue task
      clientiConTask.length && !clientiPiegati.has('cli') ? h('div', { class: 'cmp-cli-elenco' }, clientiConTask.map((x) => rigaClienteTask(x, ridisegna))) : null)
      // come Google Tasks quando l'elenco è vuoto (Luca 09/12)
      : h('div', { class: 'lite-vuoto cmp-tutto-fatto' }, h('b', null, L.miei && mia ? 'Le tue task sono tutte completate' : 'Tutte le task sono state completate'), h('span', null, 'Ben fatto!')),
    sezioneChiuse('completate', 'Completate', compitiChiusi(false).filter(compitoVisibile), ridisegna),
    sezioneChiuse('archiviate', 'Archiviate', compitiChiusi(true).filter(compitoVisibile), ridisegna),
  ];
}
// «Completate» e «Archiviate» in fondo a Da fare (Luca 05/12): chiuse finché non si toccano; la scelta resta finché la pagina è aperta.
const sezioniAperte = new Set();
function sezioneChiuse(k, titolo, righe, ridisegna) {
  const aperta = sezioniAperte.has(k);
  // le task completate da Claude si vedono qui col pallino: da adesso contano come viste (resta finché la pagina è aperta)
  if (aperta) segnaViste(righe);
  const tocca = () => { if (aperta) sezioniAperte.delete(k); else sezioniAperte.add(k); ridisegna(); };
  return h('section', { class: 'cmp-chiuse' + (aperta ? ' aperta' : '') },
    h('button', { type: 'button', class: 'cmp-chiuse-testa', 'aria-expanded': String(aperta), onclick: tocca },
      h('span', { class: 'cmp-freccia', 'aria-hidden': 'true' }, '›'), `${titolo} · ${righe.length}`),
    aperta ? (righe.length ? h('div', { class: 'cmp-lista aperta cmp-elenco' }, righe.map((t) => rigaFatta(t, ridisegna, null, true)))
      : h('p', { class: 'cmp-chiuse-vuoto' }, 'Nessuna negli ultimi 30 giorni.')) : null);
}
function disegnaDaFarePc() {
  const v = $('#vista-dafare');
  if (!v) return;
  // mentre arrivano i dati: carte grigie come sul telefono, non «Niente da fare» (il computer ora si apre qui)
  if (!S.ultimoCarico) { v.replaceChildren(h('div', { class: 'cmp-pc' }, attesaLite())); return; }
  // «+ Task» e «Tutte / Solo mie» stanno nella testata, come sul telefono (piano PC 2, passi 4 e 5)
  v.replaceChildren(h('div', { class: 'cmp-pc' }, ...paginaDaFare(disegnaDaFarePc).filter(Boolean)));
}
// Abbonamenti: i mesi dovuti vanno dal primo mese pagato (o dal mese corrente, se non ce n'è) a oggi.
// Gli arretrati sono quelli senza spunta: non spariscono più al cambio del mese.
function mesiArretrati(c) {
  if (!abbonamentoAttivo(c)) return [];
  const pagati = mesiPagati(c).filter(Boolean).sort();
  const ora = meseIso();
  let m = pagati.length && pagati[0] < ora ? pagati[0] : ora;
  const out = [];
  for (let i = 0; i < 36 && m <= ora; i++) {
    if (!pagati.includes(m)) out.push(m);
    const [a, mm] = m.split('-').map(Number);
    m = meseIso(new Date(a, mm, 1));
  }
  return out;
}
const primoNonPagato = (c) => mesiArretrati(c)[0] || '';
// Luca 05/12 (scelta 15): quanto manca si CALCOLA DAI PAGAMENTI SEGNATI. «Gratis» e «Conto chiuso» non devono niente;
// «Pagato» senza nessun pagamento segnato = pagato prima del gestionale; «Pagato» con pagamenti che non arrivano al prezzo
// (es. Toledoshop: 200 su 460) torna a dire quanto manca.
function daIncassare(c) {
  if (c.archiviato || !COMPRATO.includes(c.acquistato) || !c.valore) return 0;
  if (mensile(c)) return mesiArretrati(c).length * c.valore;
  if (['Gratis / niente', 'Conto chiuso'].includes(c.pagamento)) return 0;
  if (c.pagamento === 'Pagato' && !lista(c, 'incassi').length) return 0;
  return Math.max(Math.round((c.valore - incassato(c)) * 100) / 100, 0);
}
// Lo stato da salvare dopo aver cambiato i pagamenti (così anche il computer, che mostra la tendina, dice la stessa cosa)
function statoDaPagamenti(c, voci) {
  if (['Gratis / niente', 'Conto chiuso'].includes(c.pagamento)) return c.pagamento;
  const tot = Math.round(voci.reduce((s, x) => s + (x.importo || 0), 0) * 100) / 100;
  if (c.valore && tot >= c.valore) return 'Pagato';
  // senza prezzo i pagamenti non dicono se è tutto: «Pagato» resta (es. «Entrate generali novembre»), sennò «in parte»
  if (tot > 0) return !c.valore && c.pagamento === 'Pagato' ? 'Pagato' : 'Pagato in parte';
  return c.pagamento === 'Da verificare' ? 'Da verificare' : 'Da pagare';
}
// Dopo un cambio dei pagamenti di un lavoro singolo si salva anche lo stato calcolato (computer e telefono dicono lo stesso)
const incassiConStato = (c, nuove) => (mensile(c) ? { incassi: nuove } : { incassi: nuove, pagamento: statoDaPagamenti(c, nuove) });
// Rilegge un servizio dal server: le liste (pagamenti, mesi, anteprime) si cambiano su quella fresca, così non si perde
// quello che un altro ha aggiunto nel frattempo (revisione 06/12)
async function rileggiServizio(c) {
  const { cliente } = await api('/clienti/' + c.id);
  if (cliente) Object.assign(c, cliente);
  return c;
}
// Computer: lo stato del pagamento si sceglie ancora (tabella e tendina), ma con pagamenti segnati vale quello calcolato
// (Luca 05/12, scelta 15). Questo è lo stato che si mostra come scelto.
function pagamentoCalcolato(c) {
  const voci = lista(c, 'incassi');
  if (mensile(c) || !voci.length || ['Gratis / niente', 'Conto chiuso'].includes(c.pagamento)) return c.pagamento || '';
  return statoDaPagamenti(c, voci);
}
// Cosa salvare quando sul computer si sceglie uno stato del pagamento; null = niente da salvare (annullato o non serve).
// «Pagato» con pagamenti che non arrivano al prezzo (Toledoshop: 200 su 460): si segna il saldo di oggi o si chiude il conto.
function modificheDaScelta(c, x) {
  const voci = lista(c, 'incassi');
  const CHIUSI_SOLDI = ['Gratis / niente', 'Conto chiuso'];
  if (mensile(c) || !voci.length || CHIUSI_SOLDI.includes(x)) return x === c.pagamento ? null : { pagamento: x };
  // uscendo da «Gratis» o «Conto chiuso» si fanno i conti come se il conto fosse aperto (come «Riapri» sul telefono)
  const libero = CHIUSI_SOLDI.includes(c.pagamento) ? { ...c, pagamento: '' } : c;
  const manca = Math.round(((c.valore || 0) - incassato(c)) * 100) / 100;
  if (x === 'Pagato' && c.valore && manca > 0) {
    if (confirm(`Restano ${euro(manca)} da pagare rispetto ai pagamenti segnati.\nLi segno come pagamento di oggi?\n\n(Annulla per le altre scelte)`)) return incassiConStato(libero, [...voci, { data: oggiIso(), importo: manca, nota: 'saldo' }]);
    if (c.pagamento !== 'Conto chiuso' && confirm(`Allora chiudo il conto con ${euro(manca)} di sconto (o spese del pagamento)?\n\nSe li ha trattenuti chi ci ha portato il cliente, Annulla: segna il pagamento intero e la sua parte in Spesa, voce «Commissioni».`)) return { pagamento: 'Conto chiuso' };
    return null;
  }
  const giusto = pagamentoCalcolato(libero);
  if (x === giusto) return x === c.pagamento ? null : { pagamento: x };
  avviso(`Con i pagamenti segnati lo stato è «${nomePagamento(giusto)}»: per cambiarlo aggiungi o rimuovi un incasso`, true);
  return null;
}

/* ---------- rete ---------- */
class Silenzioso extends Error {}
async function api(percorso, opzioni = {}) {
  let r;
  try {
    r = await fetch('/api' + percorso, { headers: { 'Content-Type': 'application/json' }, credentials: 'same-origin', ...opzioni });
  } catch {
    throw new Error('Sei offline: i dati non si aggiornano finché non torna internet');
  }
  const tipo = r.headers.get('content-type') || '';
  if (!tipo.includes('application/json')) throw new Error('Errore, riprova.');
  const corpo = await r.json();
  if (r.status === 401 && percorso !== '/accesso' && percorso !== '/password') { porta('entra'); throw new Silenzioso('Devi accedere'); }
  if (r.status === 403 && corpo.errore === 'Prima cambia la password') { porta('obbligo'); throw new Silenzioso(corpo.errore); }
  // «cambiato» (409): il servizio l'ha cambiato un altro dopo la lettura (piano «+» in Soldi): chi chiama rilegge e riprova
  if (!r.ok) throw Object.assign(new Error(corpo.errore || 'Errore, riprova.'), { stato: r.status, cambiato: !!corpo.cambiato });
  return corpo;
}

/* ---------- accesso: entra, cambia password, esci ---------- */
let io = null;
function chiudiPorta() {
  $('#porta').hidden = true;
  $('#porta').replaceChildren();
  document.body.classList.remove('con-porta');
}
function mostraIo() {
  const b = $('#io');
  b.hidden = !io;
  disegnaTestataPc(); // «Tutte / Mie» compare quando si sa chi sei
  if (!io) return;
  const nome = io.utente || io.lettera || 'Account';
  $('#io-lettera').textContent = io.lettera || '•';
  $('#io-nome').textContent = nome;
  b.title = `${nome}: account, Drive e copia dei clienti`;
  b.setAttribute('aria-label', `${nome}: account, Drive e copia dei clienti`);
}
function porta(modo, errore = '') {
  const p = $('#porta');
  const msg = h('p', { class: 'porta-errore', role: 'alert' }, errore);
  const campoPw = (id, testo, auto) => h('div', { class: 'campo' }, h('label', { for: id }, testo),
    h('input', { id, type: 'password', autocomplete: auto, required: true, maxlength: '200' }));
  let carta;
  if (modo === 'entra') {
    let scelta = '';
    try { scelta = localStorage.getItem('chi-entra') || ''; } catch { /* niente memoria */ }
    const utente = h('input', { type: 'text', name: 'username', autocomplete: 'username', value: scelta, hidden: true, tabindex: '-1', 'aria-hidden': 'true' });
    const persone = h('div', { class: 'scelta-persona', role: 'radiogroup', 'aria-label': 'Chi sei' },
      Object.entries(PERSONE).map(([l, nome]) => h('button', { type: 'button', role: 'radio', class: 'persona' + (scelta === l ? ' attiva' : ''), 'aria-checked': String(scelta === l), 'data-l': l,
        onclick: (e) => {
          scelta = l; utente.value = l;
          persone.querySelectorAll('.persona').forEach((b) => { const si = b.dataset.l === l; b.classList.toggle('attiva', si); b.setAttribute('aria-checked', String(si)); });
          e.currentTarget.closest('form').querySelector('#pw').focus();
        } }, h('b', null, l), nome)));
    carta = h('form', { class: 'porta-carta', onsubmit: async (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const pw = f.querySelector('#pw');
      if (!scelta) { msg.textContent = 'Scegli chi sei'; return; }
      const bottone = f.querySelector('button[type=submit]');
      bottone.disabled = true;
      try {
        io = await api('/accesso', { method: 'POST', body: JSON.stringify({ lettera: scelta, password: pw.value }) });
        try { localStorage.setItem('chi-entra', scelta); } catch { /* niente memoria */ }
        mostraIo();
        if (io.da_cambiare) porta('obbligo'); else { chiudiPorta(); await carica(); }
      } catch (err) { msg.textContent = err.message; pw.value = ''; pw.focus(); } finally { bottone.disabled = false; }
    } },
    h('h1', null, 'Gestionale Veniello'), h('p', { class: 'piccolo' }, 'Chi sei?'), persone, utente,
    campoPw('pw', 'Password', 'current-password'), msg,
    h('button', { class: 'pulsante-primo', type: 'submit' }, 'Accedi'));
  } else {
    const obbligo = modo === 'obbligo';
    carta = h('form', { class: 'porta-carta', onsubmit: async (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const [attuale, nuova, ripeti] = ['#pw-attuale', '#pw-nuova', '#pw-ripeti'].map((x) => f.querySelector(x).value);
      if (nuova !== ripeti) { msg.textContent = 'Le due password nuove non sono uguali'; return; }
      if (nuova.length < 12) { msg.textContent = 'La password deve avere almeno 12 caratteri'; return; }
      const bottone = f.querySelector('button[type=submit]');
      bottone.disabled = true;
      try {
        await api('/password', { method: 'POST', body: JSON.stringify({ attuale, nuova }) });
        const eraObbligo = io?.da_cambiare;
        if (io) io.da_cambiare = false;
        chiudiPorta();
        avviso('Password cambiata. Sugli altri dispositivi bisogna rientrare.');
        if (eraObbligo || !S.clienti.length) await carica();
      } catch (err) { msg.textContent = err.message; } finally { bottone.disabled = false; }
    } },
    h('h1', null, obbligo ? 'Scegli la tua password' : 'Cambia password'),
    h('p', { class: 'piccolo' }, obbligo
      ? `Ciao, ${io?.utente || ''}: la password che ti hanno dato vale solo per accedere la prima volta. Scegline una tua, di almeno 12 caratteri, che non usi da nessun'altra parte.`
      : "Almeno 12 caratteri, e non usarla da nessun'altra parte."),
    h('input', { type: 'text', name: 'username', autocomplete: 'username', value: io?.lettera || '', hidden: true, tabindex: '-1', 'aria-hidden': 'true' }),
    campoPw('pw-attuale', obbligo ? 'Password ricevuta' : 'Password attuale', 'current-password'),
    campoPw('pw-nuova', 'Password nuova', 'new-password'),
    campoPw('pw-ripeti', 'Ripeti la password nuova', 'new-password'),
    msg,
    h('div', { class: 'porta-pulsanti' },
      h('button', { class: 'pulsante-primo', type: 'submit' }, 'Salva password'),
      obbligo ? null : h('button', { class: 'pulsante-quieto', type: 'button', onclick: chiudiPorta }, 'Annulla'),
      h('span', { class: 'spazio' }),
      h('button', { class: 'pulsante-quieto', type: 'button', onclick: esci }, 'Disconnetti')));
  }
  p.replaceChildren(carta);
  p.hidden = false;
  document.body.classList.add('con-porta');
  const primo = modo === 'entra' ? carta.querySelector(carta.querySelector('.persona.attiva') ? '#pw' : '.persona') : carta.querySelector('#pw-attuale');
  setTimeout(() => primo?.focus(), 0);
}
async function esci() {
  try { await api('/esci', { method: 'POST', body: '{}' }); } catch { /* si esce comunque */ }
  location.reload();
}

let timerAvviso;
function avviso(testo, errore = false) {
  const a = $('#avviso');
  a.textContent = testo;
  a.className = 'avviso visibile' + (errore ? ' errore' : '');
  clearTimeout(timerAvviso);
  timerAvviso = setTimeout(() => a.classList.remove('visibile'), errore ? 4500 : 2200);
}

/* ---------- tabella ---------- */
// Clienti più chiari (Luca 10/12/2026, gestionale/PIANO-clienti-piu-chiari.md). In alto la vista «Miei · Tutti · Chiusi»
// (S.vistaCl, si ricorda), sotto la tabella in gruppi per a chi tocca, un solo pulsante «Filtri» (Situazione, Tipo, Stato,
// Responsabile: gruppi diversi si sommano). Gli archiviati restano il link in fondo (S.archivio). La fila di filtri del
// telefono sopra la tabella (piano PC 2, passo 3) non c'è più.
const VISTE_CL = [['miei', 'Miei'], ['tutti', 'Tutti'], ['chiusi', 'Chiusi']];
// «Miei» vale solo per chi è entrato con la sua lettera: senza, è «Tutti»
const vistaCl = () => (S.vistaCl === 'chiusi' ? 'chiusi' : S.vistaCl === 'miei' && io?.lettera ? 'miei' : 'tutti');
// Tutti = i lavori aperti; Miei = quelli aperti con la tua lettera (servizio, prossima task o una task del cliente, come
// «Solo miei»); Chiusi = i terminati (Consegnato, Chiuso, Fermo), di tutti
const inVistaCl = (c, v = vistaCl()) => (v === 'chiusi' ? CHIUSI.includes(c.stato) : !CHIUSI.includes(c.stato) && (v !== 'miei' || mio(c, io.lettera)));
function scegliVistaCl(v, forza = false) {
  if (!forza && vistaCl() === v && !S.archivio) return;
  const daChiusi = vistaCl() === 'chiusi';
  S.vistaCl = v;
  try { localStorage.setItem('clienti-vista', v); } catch { /* anteprima senza memoria */ }
  // Situazione e Stato valgono per i lavori aperti o per i chiusi: passando dagli uni agli altri si tolgono
  if (daChiusi !== (v === 'chiusi')) { S.filtro = ''; ESCLUSI.filtro = ''; S.filtroStato = ''; ESCLUSI.stato = ''; STATI_ESCLUSI.clear(); }
  S.archivio = false;
  disegnaTabella();
}
// S.filtroStato: '' (tutti) oppure 's:Contatto' (un solo stato)
function statoScelto(c, scelta = S.filtroStato) {
  if (!scelta) return true;
  if (scelta.startsWith('s:')) return c.stato === scelta.slice(2);
  const g = GRUPPI_STATO.find((x) => x.k === scelta.slice(2));
  return !!g && g.stati.includes(c.stato);
}

// Filtri «al contrario» (29/11, Luca): toccando di nuovo un filtro già scelto si vedono tutti TRANNE quelli
// (sul pulsante compare «\»); un terzo tocco lo toglie. Vale per Situazione, Tipo, Stato e Responsabile.
const ESCLUSI = { filtro: '', stato: '', persona: '', tipo: '' };
// Stato (Luca 03/12): si possono escludere PIÙ stati insieme (es. Preventivo inviato e Demo).
// Il secondo tocco su uno stato lo esclude; finché ce n'è almeno uno escluso, un tocco su un altro lo aggiunge agli esclusi,
// e un tocco su uno escluso lo rimette. Vale insieme agli altri filtri.
const STATI_ESCLUSI = new Set();
const esclusoFiltro = () => !!S.filtro && ESCLUSI.filtro === S.filtro;
const esclusoStato = () => !!S.filtroStato && ESCLUSI.stato === S.filtroStato;
const esclusaPersona = () => !!S.persona && ESCLUSI.persona === S.persona;
const esclusoTipo = () => !!S.tipo && ESCLUSI.tipo === S.tipo;
// Situazione (S.filtro): le urgenze, prima sparse tra la fila sopra la tabella e «Altri filtri». Valgono per i lavori aperti.
// (ritardoLite è scritta più in basso: qui si chiama attraverso una funzione)
const SITUAZIONI = [
  ['rispondere', 'Senza risposta', daRispondere],
  ['ritardo', 'In ritardo', (c) => ritardoLite(c)],
  ['dafare', 'In scadenza', daFare],
  ['silenzio', 'Non sentiti da 7 giorni', nonSentiti],
  ['anteprime', 'Demo', anteprimaAperta],
];
const situazione = (k) => SITUAZIONI.find((x) => x[0] === k)?.[2] || null;
const conTipo = (c, k = S.tipo) => prodotti(c).some((p) => p.s === k);
function raggruppaPerCliente(l) {
  const ordine = [];
  const gruppi = new Map();
  for (const c of l) { const k = chiaveAzienda(c); if (!gruppi.has(k)) { gruppi.set(k, []); ordine.push(k); } gruppi.get(k).push(c); }
  return ordine.flatMap((k) => gruppi.get(k));
}
// testo in cui cerca la casella «Cerca»: anche il nome del cliente e la persona scritti nella riga (revisione del passo 3)
const testoCercato = (c) => { const a = aziendaDi(c); return `${c.cliente} ${a.nome || ''} ${a.persona || ''} ${c.servizio} ${c.note} ${c.prossima_azione}`.toLowerCase(); };
// Telefono (Luca 10/12): il cliente nuovo si aggiunge dalla ricerca, solo se il cliente cercato non c'è. Conta il nome (cliente
// e persona), non note e servizi: «Mario Rossi» scritto nelle note di un altro cliente non nasconde «Aggiungi». Guarda tutti i
// clienti, anche delle altre viste e quelli nascosti dai filtri; gli archiviati no (il modulo li riconosce dal nome e lo dice).
const nomeCercato = (c) => { const a = aziendaDi(c); return `${c.cliente} ${a.nome || ''} ${a.persona || ''}`.toLowerCase(); };
const clienteNuovoCercato = (q) => { const k = q.trim().toLowerCase(); return !!k && !S.clienti.some((c) => !c.archiviato && nomeCercato(c).includes(k)); };
const aggiungiCercato = (q) => h('button', { type: 'button', class: 'cl-aggiungi lite-aggiungi-cercato', onclick: () => apriNuovoCliente(q) }, `+ Aggiungi «${q.trim()}» come nuovo cliente`);
// I servizi (righe) con tutti i filtri. o cambia un filtro solo per contare (i numeri del pannello «Filtri»): così un numero
// diverso da 0 porta sempre a una tabella con quei clienti. Gli archiviati non hanno vista né Situazione.
// Telefono (passo 9): stessi filtri e stesse viste; la ricerca è la sua (L.cerca) e gli archiviati restano del computer.
const archivioCl = () => S.archivio && !lite();
function filtratiCl(o = {}) {
  const f = { vista: vistaCl(), filtro: S.filtro, exF: esclusoFiltro(), tipo: S.tipo, exT: esclusoTipo(), stato: S.filtroStato, exS: esclusoStato(),
    stati: STATI_ESCLUSI, persona: S.persona, exP: esclusaPersona(), ...o };
  const q = (lite() ? L.cerca : S.ricerca).trim().toLowerCase();
  const arch = archivioCl();
  let l = S.clienti.filter((c) => (arch ? c.archiviato : !c.archiviato));
  if (!arch) l = l.filter((c) => inVistaCl(c, f.vista));
  if (f.persona) l = l.filter((c) => mio(c, f.persona) !== f.exP);
  if (f.tipo) l = l.filter((c) => conTipo(c, f.tipo) !== f.exT);
  if (f.stato) l = l.filter((c) => statoScelto(c, f.stato) !== f.exS);
  if (f.stati.size) l = l.filter((c) => !f.stati.has(c.stato));
  const p = !arch && situazione(f.filtro);
  // !! perché alcune regole rispondono '' invece di false (es. senza date): prima «Non sentiti» contava anche quelli
  if (p) l = l.filter((c) => !!p(c) !== f.exF);
  if (q) l = l.filter((c) => testoCercato(c).includes(q));
  return l;
}
const quantiClienti = (l) => new Set(l.map(chiaveAzienda)).size;
// Gruppi (passo 3). Lavori aperti: tocca a noi, senza prossimo passo (tocca a noi ma il cliente non ha nessuna task aperta: per
// chi aspetta il cliente è normale non averne), tocca al cliente, demo. Chiusi: per stato. Un cliente sta in un gruppo solo,
// quello del suo servizio che chiede di più (nell'ordine qui sotto); i rifiutati in un gruppo a parte, in fondo; dentro il gruppo l'ordine di sempre (ordina). I gruppi
// vuoti non si mostrano.
const GRUPPI_CL = [
  { k: 'noi', nome: 'Tocca a Veniello' },
  { k: 'senza', nome: 'Senza prossimo passo' },
  { k: 'cliente', nome: 'Tocca al cliente' },
  { k: 'demo', nome: 'Demo' },
  // i rifiutati (contatti e demo con «Rifiutato») non hanno niente da fare: in fondo, chiusi la prima volta
  { k: 'rifiutati', nome: 'Rifiutati' },
  ...CHIUSI.map((st) => ({ k: st, nome: statoDetto(st) })),
];
function gruppoCl(c) {
  if (CHIUSI.includes(c.stato)) return c.stato;
  if (c.acquistato === 'Rifiutato') return 'rifiutati';
  if (c.stato === 'Anteprima / prova') return 'demo';
  if (GRUPPI_STATO[1].stati.includes(c.stato)) return 'cliente';
  return c.prossima_azione ? 'noi' : 'senza'; // tocca a noi, anche un servizio senza stato
}
function inGruppi(righe) {
  const perCliente = new Map();
  for (const c of righe) { const k = chiaveAzienda(c); if (!perCliente.has(k)) perCliente.set(k, []); perCliente.get(k).push(c); }
  const gruppi = GRUPPI_CL.map((g) => ({ g, righe: [], clienti: 0 }));
  for (const l of perCliente.values()) {
    const i = Math.min(...l.map((c) => GRUPPI_CL.findIndex((g) => g.k === gruppoCl(c))));
    gruppi[i].righe.push(...l);
    gruppi[i].clienti++;
  }
  return gruppi.filter((x) => x.clienti);
}

/* ---------- ordinamento toccando l'intestazione delle colonne ----------
   Chi: ogni tocco mette in cima una persona diversa (N, G, L, B, E), dopo l'ultima torna com'era.
   Stato: ogni tocco mette in cima un gruppo diverso (tocca a noi, al cliente, anteprima, terminati); dentro il gruppo prima i più urgenti.
   Le altre colonne: primo tocco in un verso, secondo nell'altro, terzo torna com'era. Le caselle vuote vanno sempre in fondo. */
const ORDINE_CHI = ['N', 'G', 'L', 'B', 'E'];
const GIRI_CHI = ORDINE_CHI.map((_, i) => [...ORDINE_CHI.slice(i), ...ORDINE_CHI.slice(0, i)]);
const GIRI_STATO = GRUPPI_STATO.map((_, i) => [...GRUPPI_STATO.slice(i), ...GRUPPI_STATO.slice(0, i)]);
// Tipo di prodotto (29/11, Luca): ricavato dal campo «Servizio», mostrato con una sigla colorata.
// Ordine: siti, landing, video (IA, reali, da chiarire), social, Google, render, altro.
// Il video è «IA» o «reale» solo se il Servizio lo dice; altrimenti «V» (da chiarire).
const PRODOTTI = [
  { s: 'S', nome: 'Sito', r: /\bsit[oi]\b|commerce|\bweb\b/i },
  { s: 'Lp', nome: 'Landing page', r: /landing/i },
  { s: 'Va', nome: 'AiVideo', r: /(video|reel|spot|film|clip)[^,;+]*\b(ia|ai|seedance|higgsfield|generat)|avatar|\b(ia|ai)\b[^,;+]*(video|reel|spot)/i },
  { s: 'Vr', nome: 'IRLVideo', r: /riprese|girat|(video|reel|spot)[^,;+]*\breal[ei]\b|\breal[ei]\b[^,;+]*(video|reel)/i },
  { s: 'V', nome: 'Video (da montare o pubblicare)', r: /video|reel|spot|film|motion/i },
  { s: 'So', nome: 'Social', r: /social|contenut|locandin|storie|tiktok|instagram|\bpost\b/i },
  { s: 'Gg', nome: 'Google e pubblicità', r: /google|campagn|pubblicit|\bads\b/i },
  { s: 'Rn', nome: 'Render 3D', r: /render|\b3d\b/i },
];
const ALTRO = { s: 'Al', nome: 'Altro' };
function prodotti(c) {
  const t = c.servizio || '';
  let l = PRODOTTI.filter((p) => p.r.test(t));
  // Luca 07/12: IRLVideo = dobbiamo andare lì a girare; solo montaggio dei video di altri = «Video»
  if (/montagg|editing/i.test(t) && !/riprese|girar/i.test(t)) l = l.filter((p) => p.s !== 'Vr');
  const video = l.some((p) => p.s === 'Va' || p.s === 'Vr');
  const fuori = l.filter((p) => !(video && p.s === 'V'));
  return fuori.length ? fuori : (t ? [ALTRO] : []);
}
// Tipo di lavoro in una o due parole, accanto al nome sul telefono (Luca 29/11): il primo tipo che si riconosce nel Servizio.
// Luca 07/12: AiVideo (fatto con l'IA), IRLVideo (dobbiamo andare lì), Video (solo da montare o pubblicare).
const NOME_BREVE = { S: 'Sito', Lp: 'Landing', Va: 'AiVideo', Vr: 'IRLVideo', V: 'Video', So: 'Social', Rn: 'Render 3D', Al: 'Altro' };
function tipoBreve(c) {
  // il tipo scritto per primo nel Servizio («Social per il club… spot» = Social); «Altro» non si scrive
  const t = c.servizio || '';
  const pos = (x) => { const m = t.match(x.r); return m ? m.index : 999; };
  const p = prodotti(c).filter((x) => x !== ALTRO).sort((x, y) => pos(x) - pos(y))[0];
  if (!p) return '';
  if (p.s === 'Gg') return /google/i.test(c.servizio || '') ? 'Google' : 'Pubblicità';
  return NOME_BREVE[p.s] || p.nome;
}
const ordineProdotto = (c) => { const l = prodotti(c); if (!l.length) return null; const i = PRODOTTI.indexOf(l[0]); return (i < 0 ? PRODOTTI.length : i) * 10 + l.length; };

const ORDINI = {
  prodotto: { passi: ['siti, video, social…', 'al contrario'], chiave: ordineProdotto },
  cliente: { passi: ['A → Z', 'Z → A'], chiave: (c) => (aziendaDi(c).nome || c.cliente || '').toLowerCase(), testo: true },
  stato: { passi: ['dal primo passo all’ultimo', 'dall’ultimo passo al primo'], chiave: (c) => (c.stato ? STATI.indexOf(c.stato) : null) },
  azione: { passi: ['le più vicine prima', 'le più lontane prima'], chiave: (c) => (c.prossima_azione && c.prossima_data ? c.prossima_data : null), testo: true },
  msg: { passi: ['i più vecchi prima', 'i più recenti prima'], chiave: (c) => c.ultimo_messaggio || null, testo: true },
  scadenza: { passi: ['le più vicine prima', 'le più lontane prima'], chiave: (c) => dataLavoro(c) || null, testo: true },
};
// o: l'ordine scelto dalle intestazioni (il telefono, che non le ha, passa null: ordine di base)
function ordina(l, o = S.ordine) {
  if (!o) {
    // di base come sul telefono (listaClientiLite): prima i ritardi dal più vecchio, poi per data, in fondo chi non ha niente
    // in programma; a parità per nome. Il cliente sta al posto del suo servizio più urgente (raggruppaPerCliente).
    const chiave = (c) => { const d = dataLavoro(c); return d ? (giorniFa(d) > 0 ? '0' : '1') + d : '2'; };
    return [...l].sort((x, y) => chiave(x).localeCompare(chiave(y)) || x.cliente.localeCompare(y.cliente, 'it'));
  }
  if (o.col === 'chi') {
    const giro = GIRI_CHI[o.passo];
    const posto = (c) => { const lettere = (c.chi || '').split('/').filter(Boolean); return lettere.length ? Math.min(...lettere.map((x) => (giro.includes(x) ? giro.indexOf(x) : 9))) : 99; };
    return [...l].sort((a, b) => posto(a) - posto(b));
  }
  if (o.col === 'stato') {
    const giro = GIRI_STATO[o.passo];
    const posto = (c) => { const g = giro.findIndex((x) => x.stati.includes(c.stato)); return g < 0 ? 999 : g * 10 + giro[g].stati.indexOf(c.stato); };
    return [...l].sort((a, b) => posto(a) - posto(b));
  }
  const { chiave, testo } = ORDINI[o.col];
  const verso = o.passo === 0 ? 1 : -1;
  return [...l].sort((a, b) => {
    const x = chiave(a), y = chiave(b);
    if (x == null || x === '') return y == null || y === '' ? 0 : 1;
    if (y == null || y === '') return -1;
    return verso * (testo ? String(x).localeCompare(String(y), 'it') : x - y);
  });
}
function segnaOrdine() {
  document.querySelectorAll('.ordina[data-ordina]').forEach((b) => {
    const col = b.dataset.ordina;
    const attivo = S.ordine && S.ordine.col === col;
    b.classList.toggle('attivo', !!attivo);
    let descr = 'nei gruppi, per urgenza';
    const aGiro = col === 'chi' || col === 'stato';
    if (attivo) descr = col === 'chi' ? 'prima ' + PERSONE[GIRI_CHI[S.ordine.passo][0]] : col === 'stato' ? 'prima ' + GIRI_STATO[S.ordine.passo][0].nome : ORDINI[col].passi[S.ordine.passo];
    b.dataset.segno = attivo ? (col === 'chi' || col === 'stato' ? '•' : S.ordine.passo === 0 ? '↑' : '↓') : '';
    b.title = 'Ordina: ' + descr + '. Tocca per cambiare.';
    b.closest('th').setAttribute('aria-sort', attivo && !aGiro ? (S.ordine.passo === 0 ? 'ascending' : 'descending') : 'none');
  });
}
document.querySelectorAll('.ordina').forEach((b) => b.addEventListener('click', () => {
  const col = b.dataset.ordina;
  const quanti = col === 'chi' ? GIRI_CHI.length : col === 'stato' ? GIRI_STATO.length : 2;
  if (!S.ordine || S.ordine.col !== col) S.ordine = { col, passo: 0 };
  else if (S.ordine.passo + 1 < quanti) S.ordine = { col, passo: S.ordine.passo + 1 };
  else S.ordine = null;
  disegnaTabella();
}));

// Il numero rosso «da rispondere» in alto non c'è più (piano PC 2, passo 3): dal 10/12 «Senza risposta» sta nei Filtri.

function iconaFiltri() {
  const icona = document.createElement('span');
  icona.className = 'icona-filtri';
  icona.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8.5V19l-4 2v-7.5z"/></svg>';
  return icona;
}

// Pulsante «Filtri» (piano clienti più chiari, passo 4: prima c'erano «Altri filtri» e, sopra la tabella, la fila del telefono).
// Quattro gruppi: Situazione, Tipo, Stato, Responsabile. In un gruppo se ne sceglie uno (il secondo tocco lo esclude, il terzo
// lo toglie; in Stato se ne possono escludere più d'uno, Luca 03/12); gruppi diversi si sommano: «In ritardo» + «Luca» = i
// clienti di Luca in ritardo. Accanto a ogni voce quanti clienti si vedrebbero scegliendola, con gli altri filtri come sono;
// le voci a zero non si mostrano (tranne quella scelta). Situazione c'è solo con i lavori aperti.
const nomeTipo = (k) => (k === 'Gg' ? 'Google e pubblicità' : NOME_BREVE[k] || '');
const salvaPersona = (l) => { S.persona = l; try { localStorage.setItem('persona', l); } catch { /* anteprima senza memoria */ } };
// filtri scelti (per «Azzera filtri», il vuoto e il pulsante del telefono)
const filtriAttiviCl = () => !!(S.filtro || S.tipo || S.filtroStato || STATI_ESCLUSI.size || S.persona);
function azzeraFiltriCl() { S.filtro = ''; S.tipo = ''; S.filtroStato = ''; STATI_ESCLUSI.clear(); salvaPersona(''); for (const k in ESCLUSI) ESCLUSI[k] = ''; }
// I gruppi del pannello e cosa è scelto: li usano il pannello del computer (disegnaFiltri) e il foglio del telefono
// (apriFiltriLite, passo 9). Un tocco cambia il filtro e ridisegna la lista; sul telefono anche il foglio aperto.
function gruppiFiltriCl() {
  const aperti = vistaCl() !== 'chiusi' && !archivioCl();
  const giro = (attuale, k, chiave, imposta) => () => {
    if (!k || attuale !== k) { imposta(k); ESCLUSI[chiave] = ''; } else if (ESCLUSI[chiave] !== k) ESCLUSI[chiave] = k; else { imposta(''); ESCLUSI[chiave] = ''; }
  };
  const scegli = (fn) => (e) => { e?.stopPropagation(); fn(); disegnaTabella(); if (foglioFiltriCl()) apriFiltriLite(true); };
  const titolo = (on, ex) => (on ? (ex ? 'Escluso: tocca ancora per toglierlo' : 'Tocca ancora per vedere tutti tranne questi') : null);
  const voce = ({ on = false, ex = false, testo, n = null, tocca, colore = '', titoloVoce }) => h('button', {
    class: 'filtro' + (on ? ' attivo' : '') + (ex ? ' escluso' : ''), type: 'button', 'aria-pressed': String(on), title: titoloVoce === undefined ? titolo(on, ex) : titoloVoce, onclick: scegli(tocca) },
  colore ? h('span', { class: 'chip mini ' + colore, 'aria-hidden': 'true' }) : null, ex ? h('span', { class: 'segno-escluso', 'aria-label': 'escluso' }, '\\ ') : null, testo,
  n == null ? null : h('small', null, n));
  const gruppo = (nome, voci) => h('div', { class: 'gruppo-filtri' }, h('span', { class: 'titolo-filtri' }, nome), ...voci);
  const conta = (o) => quantiClienti(filtratiCl(o));
  const tutti = (on, tocca, n) => voce({ on, testo: 'Tutti', n, tocca, titoloVoce: null });
  // le voci di un gruppo, da [chiave, nome]: quelle con almeno un cliente e quella scelta; o(k, ex) = il filtro da provare
  const vociGruppo = (lista, attuale, escluso, chiave, imposta, o) => lista.map(([k, nome]) => {
    const on = attuale === k;
    const ex = on && escluso;
    const n = conta(o(k, ex));
    return on || n ? voce({ on, ex, testo: nome, n, tocca: giro(attuale, k, chiave, imposta) }) : null;
  }).filter(Boolean);
  const gruppi = [];
  if (aperti) {
    gruppi.push(gruppo('Situazione', [tutti(!S.filtro, () => { S.filtro = ''; ESCLUSI.filtro = ''; }, conta({ filtro: '' })),
      ...vociGruppo(SITUAZIONI.map(([k, nome]) => [k, nome]), S.filtro, esclusoFiltro(), 'filtro', (x) => { S.filtro = x; }, (k, ex) => ({ filtro: k, exF: ex }))]));
  }
  gruppi.push(gruppo('Tipo', [tutti(!S.tipo, () => { S.tipo = ''; ESCLUSI.tipo = ''; }, conta({ tipo: '' })),
    ...vociGruppo([...PRODOTTI.map((p) => [p.s, nomeTipo(p.s)]), [ALTRO.s, 'Altro']], S.tipo, esclusoTipo(), 'tipo', (x) => { S.tipo = x; }, (k, ex) => ({ tipo: k, exT: ex }))]));
  // Stato: solo gli stati della vista (aperti o chiusi; negli archiviati tutti). Primo tocco = solo questo; secondo = escluso;
  // con esclusi già scelti un tocco esclude subito; su un escluso lo rimette (Luca 03/12)
  const statiQui = GRUPPI_STATO.flatMap((g) => g.stati).filter((st) => archivioCl() || (vistaCl() === 'chiusi') === CHIUSI.includes(st));
  const nessunoStato = { stato: '', exS: false, stati: new Set() };
  gruppi.push(gruppo('Stato', [tutti(!S.filtroStato && !STATI_ESCLUSI.size, () => { S.filtroStato = ''; ESCLUSI.stato = ''; STATI_ESCLUSI.clear(); }, conta(nessunoStato)),
    ...statiQui.map((st) => {
      const k = 's:' + st;
      const ex = STATI_ESCLUSI.has(st);
      const on = S.filtroStato === k;
      const n = conta({ ...nessunoStato, stato: k });
      const tocca = () => {
        if (ex) STATI_ESCLUSI.delete(st);
        else if (on) { S.filtroStato = ''; ESCLUSI.stato = ''; STATI_ESCLUSI.add(st); }
        else if (STATI_ESCLUSI.size) STATI_ESCLUSI.add(st);
        else { S.filtroStato = k; ESCLUSI.stato = ''; }
      };
      return on || ex || n ? voce({ on: on || ex, ex, testo: statoDetto(st), n, colore: COLORE_STATO[st], tocca,
        titoloVoce: ex ? 'Escluso: tocca per rimetterlo' : on ? 'Tocca ancora per escluderlo' : STATI_ESCLUSI.size ? 'Tocca per escludere anche questo' : null }) : null;
    }).filter(Boolean)]));
  gruppi.push(gruppo('Responsabile', [tutti(!S.persona, () => { salvaPersona(''); ESCLUSI.persona = ''; }, conta({ persona: '' })),
    ...vociGruppo(Object.entries(PERSONE), S.persona, esclusaPersona(), 'persona', salvaPersona, (k, ex) => ({ persona: k, exP: ex }))]));
  // quello che è scelto, «\ » davanti agli esclusi
  const via = (t, ex) => (t && ex ? '\\ ' + t : t);
  const scelti = [via(aperti ? SITUAZIONI.find((x) => x[0] === S.filtro)?.[1] : '', esclusoFiltro()), via(S.tipo ? nomeTipo(S.tipo) || 'Altro' : '', esclusoTipo()),
    S.filtroStato.startsWith('s:') ? statoDetto(S.filtroStato.slice(2)) : '', STATI_ESCLUSI.size ? '\\ ' + [...STATI_ESCLUSI].map(statoDetto).join(', ') : '',
    via(S.persona ? PERSONE[S.persona] : '', esclusaPersona())].filter(Boolean);
  return { gruppi, scelti };
}
function disegnaFiltri() {
  const { gruppi, scelti } = gruppiFiltriCl();
  $('#filtri').replaceChildren(...gruppi);
  // sul pulsante quello che è scelto
  const b = $('#apri-filtri');
  b.setAttribute('aria-label', scelti.length ? 'Filtri: ' + scelti.join(', ') : 'Filtri');
  b.title = 'Filtri';
  b.replaceChildren(...[iconaFiltri(), h('span', { class: 'filtri-nome' }, 'Filtri'), scelti.length ? h('span', { class: 'filtri-scelti' }, scelti.join(' · ')) : null].filter(Boolean));
  b.classList.toggle('con-filtri', scelti.length > 0);
  b.setAttribute('aria-expanded', String(S.filtriAperti));
  $('#filtri').classList.toggle('aperti', S.filtriAperti);
}

// Dati cambiati da Claude e non ancora controllati: arancioni finché una persona non li cambia o preme «Va bene».
// Per prove e contatti: «Prova/» o «Contatto/» e com'è andata con l'acquisto (Luca 27/11). Gli altri stati restano col loro nome.
const CON_ESITO = { 'Anteprima / prova': 'Demo', 'Contatto': 'Contatto' };
function etichettaStato(c) {
  const base = CON_ESITO[c.stato];
  if (!base) return statoDetto(c.stato);
  if (c.acquistato === 'Rifiutato') return base + ' / Rifiutato';
  if (COMPRATO.includes(c.acquistato)) return base + ' / Acquistato';
  return base + ' / Attesa';
}
const daClaude = (c, ...campi) => campi.some((x) => (c.da_claude || []).includes(x));
const segno = (c, ...campi) => (daClaude(c, ...campi) ? ' claude' : '');
// Regola dell'arancione (Luca 03/12, messa il 05/12): il testo scritto da Claude è normale; sulla carta resta solo un pallino
// arancione «aggiornata stanotte», che sparisce da solo quando la scheda si apre (niente più «Va bene»).
const pallinoClaude = (...servizi) => (servizi.some((c) => (c?.da_claude || []).length) ? h('i', { class: 'pallino-claude', title: 'Aggiornata da Claude: aprila per vedere', 'aria-label': 'Aggiornata da Claude' }) : null);
function vistaDaClaude(c) {
  if (!c?.id || !(c.da_claude || []).length || !io?.lettera) return;
  const campi = c.da_claude.slice();
  c.da_claude = [];
  api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify({ conferma: campi }) }).catch(() => {});
}

// Prossimo passo (piano clienti più chiari, passo 5): al posto delle colonne «Scadenza» e «Da fare», che dicevano due volte la
// stessa data. Sulla prima riga del cliente la sua prima task aperta: sopra cosa, sotto quando · chi · «+N da fare»; su ogni
// servizio la consegna del lavoro, solo quando manca una settimana o meno (o è già passata). Date come in Da fare
// (testoScadenza): a parole fino a 3 giorni, poi gg/mm/aa; rosse se passate, «oggi» in evidenza (specifiche 8.17).
const conPunti = (l) => l.filter(Boolean).flatMap((x, i) => (i ? [' · ', x] : [x]));
function dataPasso(d) {
  const g = giorniFa(d);
  return h('span', { class: 'passo-data' + (g > 0 ? ' ritardo' : g === 0 ? ' oggi' : ''), title: (g > 0 ? 'Passata: ' : '') + dataIntera(d) }, testoScadenza(d));
}
const consegnaVicina = (c) => !c.archiviato && !!c.scadenza && !CHIUSI.includes(c.stato) && giorniFa(c.scadenza) >= -7;
function cellaPasso(c, primaRiga) {
  const consegna = consegnaVicina(c) ? h('div', { class: 'sotto passo-consegna' + segno(c, 'scadenza') }, 'Consegna ', dataPasso(c.scadenza)) : null;
  if (!primaRiga || !c.prossima_azione) return consegna;
  const altre = c.azienda_id ? compitiDi(c.azienda_id).length - 1 : 0;
  return [
    h('div', { class: 'azione-testo' + segno(c, 'prossima_azione') }, c.prossima_azione),
    h('div', { class: 'sotto passo-meta' + segno(c, 'prossima_data', 'prossima_chi') },
      conPunti([c.prossima_data ? dataPasso(c.prossima_data) : 'senza data', c.prossima_chi ? CHI_COMPITO[c.prossima_chi] || c.prossima_chi : null, altre > 0 ? `+${altre} da fare` : null])),
    consegna,
  ];
}
// Ultimo messaggio (passo 6): senza colori (prima blu = ha scritto Veniello, giallo = il cliente: il contrario dei colori degli
// stati), con chi ha scritto: «oggi · Veniello», «04/12/26 · cliente». Rosso solo se il cliente aspetta una nostra risposta da
// più di 2 giorni, con il lavoro aperto: l'unico caso in cui quella data chiede di muoversi.
const attesaRisposta = (c) => daRispondere(c) && giorniFa(c.ultimo_messaggio) > 2;
function cellaMsg(c) {
  if (!c.ultimo_messaggio) return null;
  const chi = c.ultimo_da === 'noi' ? 'Veniello' : c.ultimo_da === 'cliente' ? 'cliente' : '';
  const attesa = attesaRisposta(c);
  return h('span', { class: 'msg-quando' + (attesa ? ' ritardo' : '') + segno(c, 'ultimo_messaggio'), title: dataIntera(c.ultimo_messaggio) + (attesa ? ': il cliente aspetta una risposta' : '') },
    testoScadenza(c.ultimo_messaggio) + (chi ? ' · ' + chi : ''));
}
// Intestazione di un gruppo (passo 3): freccia, nome e quanti clienti; toccandola il gruppo si chiude (si ricorda).
// Lo stesso pulsante fa i gruppi di Clienti sul telefono (passo 9) e quelli di Conti (piano conti più chiari), dove a destra
// c'è anche la somma.
function pulsanteGruppo({ k, nome, n, detto, chiuso, tocca, destra = null }) {
  const freccia = h('span', { class: 'gruppo-cl-freccia', 'aria-hidden': 'true' });
  freccia.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M9 6l6 6-6 6"/></svg>';
  return h('button', { type: 'button', class: 'gruppo-cl-testa', 'data-gruppo': k, 'aria-expanded': String(!chiuso), title: chiuso ? 'Apri il gruppo' : 'Chiudi il gruppo', onclick: tocca },
    freccia, h('span', { class: 'gruppo-cl-nome' }, nome), h('span', { class: 'gruppo-cl-conta', 'aria-label': detto }, String(n)), destra);
}
// apre o chiude un gruppo e lo ricorda: Clienti in S.gruppiChiusi, Conti in S.gruppiSoldi (ognuno con la sua memoria)
function cambiaGruppo(k, { gruppi = S.gruppiChiusi, memoria = 'clienti-gruppi-chiusi', ridisegna = disegnaTabella } = {}) {
  if (gruppi.has(k)) gruppi.delete(k); else gruppi.add(k);
  try { localStorage.setItem(memoria, JSON.stringify([...gruppi])); } catch { /* anteprima senza memoria */ }
  ridisegna();
}
const dettoClienti = (n) => `${n} ${n === 1 ? 'cliente' : 'clienti'}`;
function testaGruppo(g, clienti, chiuso) {
  return h('tr', { class: 'gruppo-cl' + (chiuso ? ' chiuso' : '') },
    h('td', { colspan: '5' }, pulsanteGruppo({ k: g.k, nome: g.nome, n: clienti, detto: dettoClienti(clienti), chiuso, tocca: () => cambiaGruppo(g.k) })));
}

function disegnaTabella() {
  derivaProssime();
  if (!S.ultimoCarico && !lite()) {
    $('#vuoto').hidden = true;
    // tante colonne quante le intestazioni visibili (5; nella versione completa sul telefono «Ultimo messaggio» è nascosta)
    const nCol = [...document.querySelectorAll('#vista-clienti .tabella thead th')].filter((th) => getComputedStyle(th).display !== 'none').length || 5;
    $('#corpo').replaceChildren(...Array.from({ length: 8 }, () => h('tr', { class: 'attesa-riga', 'aria-hidden': 'true' },
      h('td', { colspan: String(nCol) }, h('div', { class: 'attesa-dentro' }, h('i', { class: 'a1' }), h('i', { class: 'a2' }))))));
    return;
  }
  disegnaFiltri();
  const righe = raggruppaPerCliente(ordina(filtratiCl()));
  // gruppi per a chi tocca (passo 3); toccando un'intestazione si ordina tutto insieme, senza gruppi; gli archiviati senza gruppi
  const gruppi = S.ordine || S.archivio ? [{ g: null, righe }] : inGruppi(righe);
  segnaOrdine();
  const q = S.ricerca.trim();
  const filtri = !!(S.filtro || S.tipo || S.filtroStato || STATI_ESCLUSI.size || S.persona);
  const azzera = () => { S.filtro = ''; S.tipo = ''; S.filtroStato = ''; STATI_ESCLUSI.clear(); salvaPersona(''); for (const k in ESCLUSI) ESCLUSI[k] = ''; };
  const vuoto = $('#vuoto');
  vuoto.hidden = righe.length > 0;
  if (!righe.length && q) {
    // la ricerca non trova niente qui: dice se lo trova in un'altra vista (e porta lì, senza filtri) o tra gli archiviati
    const trova = (c) => testoCercato(c).includes(q.toLowerCase());
    const trovati = S.clienti.filter((c) => !c.archiviato && trova(c));
    const dove = S.archivio ? '' : trovati.some((c) => !CHIUSI.includes(c.stato)) ? 'tutti' : trovati.length ? 'chiusi' : '';
    const arch = S.archivio ? 0 : quantiClienti(S.clienti.filter((c) => c.archiviato && trova(c)));
    if (dove) {
      vuoto.replaceChildren(`Nessun cliente qui con «${q}». `,
        h('button', { class: 'link-archiviati', type: 'button', onclick: () => { azzera(); scegliVistaCl(dove, true); $('#cerca').focus(); } }, `Cercalo in «${dove === 'tutti' ? 'Tutti' : 'Chiusi'}»${filtri ? ', senza filtri' : ''}`));
    } else vuoto.textContent = arch ? `Nessun cliente trovato. Con «${q}» ${arch === 1 ? "ce n'è uno" : `ce ne sono ${arch}`} tra gli archiviati.` : 'Nessun cliente trovato.';
  } else if (!righe.length && S.archivio) vuoto.textContent = filtri ? 'Nessun cliente archiviato con questi filtri.' : 'Nessun cliente archiviato.';
  else if (!righe.length && vistaCl() === 'miei' && !filtri) {
    vuoto.replaceChildren(`Nessun lavoro aperto con la tua lettera (${io.lettera}). `, h('button', { class: 'link-archiviati', type: 'button', onclick: () => scegliVistaCl('tutti') }, 'Vedi tutti'));
  } else if (!righe.length) vuoto.textContent = `Nessun cliente in «${VISTE_CL.find((x) => x[0] === vistaCl())[1]}»${filtri ? ' con questi filtri' : ''}.`;
  // in fondo solo «Azzera filtri» e gli archiviati: il numero dei clienti sta in alto, uno solo (passo 7)
  $('#conteggio').replaceChildren(...(filtri || q ? [h('button', { class: 'link-archiviati', type: 'button', onclick: () => { azzera(); S.ricerca = ''; $('#cerca').value = ''; disegnaTabella(); } }, 'Azzera filtri')] : []));
  const nArch = quantiClienti(S.clienti.filter((c) => c.archiviato));
  const va = $('#vai-archiviati');
  va.hidden = !S.archivio && nArch === 0;
  va.textContent = S.archivio ? '← Torna ai clienti' : `Archiviati (${nArch}): vedi e ripristina`;
  const spiegazioni = {
    rispondere: 'Senza risposta: l’ultimo messaggio è del cliente e il lavoro è aperto; rosso se aspetta da più di 2 giorni. Quando rispondi, il controllo di WhatsApp lo toglie da qui; oppure segna «Veniello» toccando la data.',
    ritardo: 'In ritardo: la prossima task o la consegna del lavoro sono già passate.',
    silenzio: 'Non sentiti da 7 giorni: l’ultimo messaggio, di chiunque, è di più di 7 giorni fa e il lavoro è ancora aperto. Servono a non dimenticarsi nessuno.',
    dafare: 'In scadenza: la prossima task o la consegna del lavoro entro 7 giorni, comprese quelle già passate.',
  };
  const spiega = S.archivio ? 'Archiviati: clienti tolti dalla lista. Premi «Ripristina» accanto al nome per riportarli tra i clienti.' : (!esclusoFiltro() && spiegazioni[S.filtro]) || '';
  $('#spiega-filtro').textContent = spiega;
  $('#spiega-filtro').hidden = !spiega;
  // righe successive dello stesso cliente: niente nome ripetuto, solo «↳ servizio»
  const seguiti = new Set();
  for (let i = 1; i < righe.length; i++) if (chiaveAzienda(righe[i]) === chiaveAzienda(righe[i - 1])) seguiti.add(righe[i].id);
  // colonne (passo 7): Cliente · Prossimo passo · Ultimo messaggio · Stato · Chi. Il tipo di lavoro sta in grigio sotto il nome
  // (prima una colonna a sé, in grassetto, più in vista del nome); le caselle vuote restano vuote (prima «—»)
  // inizio e fine: prima e ultima riga di un gruppo, con gli angoli arrotondati (come le caselle di Da fare)
  const riga = (c, inizio = false, fine = false) => {
    const a = aziendaDi(c);
    const seguito = seguiti.has(c.id);
    const consegna = consegnaVicina(c);
    // Luca 11/12 («aggiorna anche la versione pc con la roadmap»): come la carta del telefono, la riga del cliente apre la
    // scheda del cliente (Scheda · Roadmap) e non più quella del servizio; le righe «↳ servizio» sotto aprono il loro
    // servizio. Senza cliente collegato resta il servizio, come sul telefono.
    const apri = () => (!seguito && a.id ? apriCliente(a) : apriServizio(c));
    return h('tr', { tabindex: '0', class: [seguito ? 'seguito' : '', inizio ? 'inizio' : '', fine ? 'fine' : ''].filter(Boolean).join(' ') || null, onkeydown: (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) apri(); } },
      // nel pannello a destra la scheda del cliente del telefono (piano PC 2, passo 8; prima la riga apriva il servizio, passo 7)
      h('td', { class: 'c-cliente', onclick: apri, title: !seguito && a.id ? 'Apri il cliente' : 'Apri il servizio' },
        h('div', { class: 'nome' + segno(c, 'cliente') },
          seguito ? h('span', { class: 'nome-seguito' }, '↳ ' + nomeServizio(c))
            : a.id ? h('span', { class: 'nome-cl', role: 'button', tabindex: '0', title: 'Apri il cliente',
              onclick: (e) => { e.stopPropagation(); apriCliente(a); },
              onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); apriCliente(a); } } }, a.nome) : a.nome, pallinoClaude(c),
          c.archiviato ? h('button', { class: 'ripristina', type: 'button', onclick: (e) => { e.stopPropagation(); ripristina(c); } }, 'Ripristina')
            : !seguito && a.persona ? h('span', { class: 'nome-persona' }, a.persona) : null),
        // sotto il nome il tipo e il servizio («Video · Reel ogni mese», come le carte del telefono); il link del sito accanto
        linkSicuro(c.link)
          ? h('div', { class: 'sotto con-link' + segno(c, 'servizio') }, seguito ? null : h('span', { class: 'sotto-servizio' }, nomeServizio(c)), apriLink(c.link, 'link-sito', linkCorto(c.link)))
          : seguito ? null : h('div', { class: 'sotto' + segno(c, 'servizio') }, nomeServizio(c))),
      // la prima riga del cliente apre la sua Cronologia (piano PC 2, passo 8); una riga con la sola consegna apre il servizio
      h('td', { class: 'c-passo' + (!seguito || consegna ? ' modificabile' : ''), onclick: !seguito ? () => (a.id ? apriCliente(a, 'roadmap') : apriServizio(c)) : consegna ? () => apriServizio(c) : null,
        title: !seguito ? (a.id ? 'Roadmap del cliente' : 'Apri il servizio') : consegna ? 'Apri il servizio' : null }, cellaPasso(c, !seguito)),
      h('td', { class: 'c-msg modificabile', onclick: (e) => rapido(c, 'msg', e.currentTarget), title: 'Ultimo messaggio: tocca per cambiarlo' }, cellaMsg(c)),
      h('td', { class: 'c-stato modificabile', onclick: (e) => rapido(c, 'stato', e.currentTarget), title: 'Cambia stato' },
        statoLite(c, { aCapo: true }), c.acquistato === 'Rifiutato' && !CON_ESITO[c.stato] ? h('div', { class: 'piccolo' }, 'Rifiutato') : null),
      // chi se ne occupa con le pillole di Da fare (specifiche 8.13): la prima lettera più chiara, bordo chiaro se ci sei tu
      h('td', { class: 'c-chi modificabile' + (io?.lettera && haLettera(c, io.lettera) ? ' mia' : ''), onclick: (e) => rapido(c, 'chi', e.currentTarget), title: 'Cambia responsabile' },
        c.chi ? lettereCompito(c.chi.split('/').filter(Boolean)) : null));
  };
  // il focus su una freccia di gruppo resta lì dopo il ridisegno (tastiera e lettori di schermo)
  const fuoco = document.activeElement?.closest?.('.gruppo-cl-testa')?.dataset.gruppo;
  $('#corpo').replaceChildren(...gruppi.flatMap(({ g, righe: rr, clienti }) => {
    const righeGruppo = () => rr.map((c, i) => riga(c, i === 0, i === rr.length - 1));
    if (!g) return righeGruppo();
    const chiuso = S.gruppiChiusi.has(g.k);
    return [testaGruppo(g, clienti, chiuso), ...(chiuso ? [] : righeGruppo())];
  }));
  if (fuoco) $('#corpo').querySelector(`[data-gruppo="${fuoco}"]`)?.focus();
  if (lite()) disegnaLite(); else disegnaTestataPc();
}

/* ---------- modifica veloce: un menu piccolo sotto la casella toccata ---------- */
let rapidoAperto = null;
function chiudiRapido() {
  $('#rapido')?.remove();
  rapidoAperto = null;
}
async function salvaRapido(c, modifiche, { resta = false } = {}) {
  try {
    const r = await api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify(modifiche) });
    Object.assign(c, r);
    if (!resta) chiudiRapido();
    disegnaTabella();
    if (S.vista === 'soldi') disegnaSoldi();
    avviso('Salvato');
    return true;
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); return false; }
}
function rapido(c, tipo, cella) {
  if (rapidoAperto && rapidoAperto.id === c.id && rapidoAperto.tipo === tipo) { chiudiRapido(); return; }
  chiudiRapido();
  let titolo; let corpo;
  if (tipo === 'stato') {
    titolo = 'Stato';
    corpo = h('div', { class: 'rapido-gruppi' }, GRUPPI_STATO.map((g) => h('div', null,
      h('div', { class: 'rapido-sotto' }, g.nome),
      h('div', { class: 'rapido-scelte' }, g.stati.map((st) => h('button', { type: 'button', class: 'chip ' + COLORE_STATO[st] + (c.stato === st ? ' scelto' : ''), 'aria-pressed': String(c.stato === st),
        onclick: () => (c.stato === st ? chiudiRapido() : salvaRapido(c, { stato: st })) }, statoDetto(st)))))),
      CON_ESITO[c.stato] ? h('div', null, h('div', { class: 'rapido-sotto' }, 'Com’è andata'),
        h('div', { class: 'rapido-scelte' }, [['Attesa', 'Niente'], ['Rifiutato', 'Rifiutato'], ['Acquistato', 'Servizio singolo']].map(([t, v]) => {
          const scelto = v === 'Servizio singolo' ? COMPRATO.includes(c.acquistato) : (c.acquistato || 'Niente') === v;
          return h('button', { type: 'button', class: 'rapido-persona' + (scelto ? ' scelto' : ''), title: v === 'Servizio singolo' ? 'Segna «Servizio singolo»: il tipo e l’importo si cambiano in Conti' : '',
            onclick: () => (scelto ? chiudiRapido() : salvaRapido(c, { acquistato: v })) }, t);
        }))) : null);
  } else if (tipo === 'chi') {
    titolo = 'Responsabile';
    const scelte = new Set((c.chi || '').split('/').filter(Boolean));
    corpo = h('div', { class: 'rapido-scelte' }, Object.entries(PERSONE).map(([l, nome]) => h('button', { type: 'button', class: 'rapido-persona' + (scelte.has(l) ? ' scelto' : ''), 'aria-pressed': String(scelte.has(l)),
      onclick: async (e) => {
        const b = e.currentTarget;
        const prima = new Set(scelte);
        if (scelte.has(l)) scelte.delete(l); else scelte.add(l);
        const ok = await salvaRapido(c, { chi: Object.keys(PERSONE).filter((x) => scelte.has(x)).join('/') }, { resta: true });
        if (!ok) { scelte.clear(); prima.forEach((x) => scelte.add(x)); }
        b.classList.toggle('scelto', scelte.has(l));
        b.setAttribute('aria-pressed', String(scelte.has(l)));
      } }, h('b', null, l), nome)));
  } else if (tipo === 'azione') {
    titolo = 'Da fare';
    corpo = boxCompiti(aziendaDi(c));
  } else {
    titolo = 'Ultimo messaggio';
    const quando = h('input', { type: 'date', value: c.ultimo_messaggio || oggiIso() });
    let da = c.ultimo_da || '';
    const bottoni = [['noi', 'Veniello'], ['cliente', 'Cliente']].map(([k, t]) => h('button', { type: 'button', class: 'rapido-da ' + (k === 'noi' ? 'msg-noi' : 'msg-cliente') + (da === k ? ' scelto' : ''), 'aria-pressed': String(da === k),
      onclick: (e) => { da = k; e.currentTarget.parentNode.querySelectorAll('.rapido-da').forEach((b) => { b.classList.toggle('scelto', b === e.currentTarget); b.setAttribute('aria-pressed', String(b === e.currentTarget)); }); } }, t));
    corpo = h('div', { class: 'rapido-modulo' }, quando, h('div', { class: 'rapido-sotto' }, 'Chi ha scritto per ultimo'), h('div', { class: 'rapido-scelte' }, bottoni),
      h('div', { class: 'rapido-riga' }, h('button', { class: 'pulsante-primo', type: 'button', onclick: () => salvaRapido(c, { ultimo_messaggio: quando.value, ultimo_da: da }) }, 'Salva'),
        h('button', { class: 'pulsante-quieto', type: 'button', title: 'Data di oggi, scritto da Veniello', onclick: () => salvaRapido(c, { ultimo_messaggio: oggiIso(), ultimo_da: 'noi' }) }, 'Abbiamo risposto oggi')));
  }
  const box = h('div', { class: 'rapido', id: 'rapido', role: 'dialog', 'aria-label': `${titolo}: ${c.cliente}` },
    h('div', { class: 'rapido-testa' }, h('b', null, titolo), h('span', { class: 'piccolo' }, c.cliente)), corpo);
  document.body.append(box);
  rapidoAperto = { id: c.id, tipo };
  const r = cella.getBoundingClientRect();
  const w = box.offsetWidth; const hh = box.offsetHeight;
  const left = Math.max(8, Math.min(r.left, innerWidth - w - 8));
  const top = r.bottom + 6 + hh > innerHeight && r.top - 6 - hh > 0 ? r.top - 6 - hh : r.bottom + 6;
  box.style.left = left + 'px';
  box.style.top = Math.max(8, top) + 'px';
}
document.addEventListener('click', (e) => {
  if (rapidoAperto && !e.target.closest('#rapido') && !e.target.closest('td.modificabile') && !e.target.closest('#nuovo')) chiudiRapido();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && rapidoAperto) { e.stopImmediatePropagation(); chiudiRapido(); } }, true);
window.addEventListener('scroll', () => { if (rapidoAperto) chiudiRapido(); }, { passive: true });

/* ---------- rinnovi, stato del pagamento, eventi ---------- */
const isoGiorno = (d) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
const titoloMese = (iso = meseIso()) => { const n = nomeMese(iso); return n.charAt(0).toUpperCase() + n.slice(1) + ' ' + iso.slice(0, 4); };
const nomeMese = (iso) => new Date(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1, 1).toLocaleDateString('it-IT', { month: 'long' });
// Prossimo rinnovo di un abbonamento: il giorno scelto di questo mese se non è pagato, altrimenti del mese dopo.
function dataRinnovo(c) {
  if (!mensile(c) || !c.giorno_rinnovo) return '';
  const oggi = new Date();
  const arretrato = primoNonPagato(c);
  const base = arretrato ? new Date(Number(arretrato.slice(0, 4)), Number(arretrato.slice(5, 7)) - 1, 1) : new Date(oggi.getFullYear(), oggi.getMonth() + 1, 1);
  const ultimo = new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate();
  return isoGiorno(new Date(base.getFullYear(), base.getMonth(), Math.min(c.giorno_rinnovo, ultimo)));
}
// Ha già pagato? Deve pagare? Quando rinnova? Una frase e un colore.
function statoPagamento(c) {
  if (!COMPRATO.includes(c.acquistato)) return { testo: c.acquistato === 'Rifiutato' ? 'Rifiutato' : '—', classe: 'pag-neutro' };
  if (c.valore == null && !['Gratis / niente', 'Pagato'].includes(c.pagamento)) return { testo: 'Manca l’importo', classe: 'pag-presto' };
  if (mensile(c)) {
    if (!abbonamentoAttivo(c)) return { testo: 'Abbonamento fermo', classe: 'pag-neutro' };
    const arr = mesiArretrati(c);
    const r = dataRinnovo(c);
    if (!arr.length) return { testo: r ? `Pagato · rinnovo ${dataCorta(r)}` : `Pagato ${nomeMese(meseIso())}`, classe: 'pag-ok' };
    if (arr.length > 1) return { testo: `Da pagare: ${arr.length} mesi (${arr.map(nomeMese).join(', ')})`, classe: 'pag-no' };
    // senza giorno di rinnovo il mese in corso è «da arrivare» (giallo), non in ritardo (Luca 05/12: il 5 dicembre
    // dicembre era già rosso); in ritardo solo un mese passato
    if (!r) return { testo: `Da pagare (${nomeMese(arr[0])})`, classe: arr[0] < meseIso() ? 'pag-no' : 'pag-presto' };
    return giorniFa(r) > 0 ? { testo: `Da pagare dal ${dataCorta(r)}`, classe: 'pag-no' } : { testo: `Da pagare entro ${dataCorta(r)}`, classe: 'pag-presto' };
  }
  if (daIncassare(c) === 0) return { testo: c.pagamento === 'Gratis / niente' ? 'Gratis' : c.pagamento === 'Conto chiuso' ? 'Conto chiuso' : 'Saldato', classe: 'pag-ok' };
  if (c.pagamento === 'Pagato in parte' || incassato(c) > 0) return { testo: 'Parziale', classe: 'pag-presto' };
  return { testo: c.pagamento === 'Da verificare' || !c.pagamento ? 'Da pagare (da verificare)' : 'Da pagare', classe: 'pag-no' };
}
// Icone minime del pagamento (Luca 29/11), come su WhatsApp: orologio = deve arrivare, una spunta = arrivato in parte,
// due spunte = arrivato tutto. Il rosso solo se il pagamento è in ritardo.
function iconaPag(tipo) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'icona-pag');
  const forme = { attesa: ['M8 1.9a6.1 6.1 0 1 0 0 12.2A6.1 6.1 0 0 0 8 1.9z', 'M8 4.8V8l2.2 1.4'], parte: ['M2.6 8.7l3.1 3.1 7.4-7.6'], tutto: ['M.9 8.7l3.1 3.1 6.9-7.1', 'M6.6 11.3l.5.5 7.1-7.3'] };
  for (const d of forme[tipo]) { const x = document.createElementNS(ns, 'path'); x.setAttribute('d', d); svg.append(x); }
  return svg;
}
// «Pagamento · Crescita», «Pagamento · Crescita + servizio», «Pagamento · Servizio», «Pagamento · Abbonamento» (quello vecchio)
const tipoAcquisto = (v) => (v === 'Servizio singolo' ? 'Servizio' : COMPRATO.includes(v) ? v.replace(/^Abbonamento (Presenza|Crescita|Enterprise)/, '$1') : '');
// In ritardo? Abbonamento: mese scaduto o più mesi da pagare. Servizio singolo: consegnato (o chiuso) e non pagato tutto.
// «?» = da verificare: solo se non c'è nessun pagamento segnato (con dei pagamenti lo stato si calcola da quelli)
const daVerificare = (c) => !mensile(c) && !lista(c, 'incassi').length && (!c.pagamento || c.pagamento === 'Da verificare');
const pagInRitardo = (c) => daIncassare(c) > 0 && (mensile(c) ? statoPagamento(c).classe === 'pag-no'
  : ['Consegnato', 'Chiuso'].includes(c.stato) && !daVerificare(c));
// Computer (Luca, piano versione PC, passo 3, 03/12): colonna Pagamento con le icone del telefono al posto delle etichette
// colorate. Due spunte = pagato tutto, una spunta = in parte, orologio = deve arrivare, «?» = da verificare; rosso solo se in ritardo.
function pagamentoPc(c) {
  const st = statoPagamento(c);
  const riga = (icona, testo, cls = '') => h('span', { class: ('pag-pc ' + cls).trim() }, icona, h('span', null, testo));
  if (st.classe === 'pag-neutro' || st.testo === 'Manca l’importo') return riga(null, st.testo, 'grigio');
  if (st.classe === 'pag-ok') return riga(iconaPag('tutto'), st.testo);
  if (st.testo === 'Parziale') return riga(iconaPag('parte'), st.testo, pagInRitardo(c) ? 'ritardo' : '');
  if (st.testo === 'Da pagare (da verificare)') return riga(h('b', { class: 'pag-q', 'aria-hidden': 'true' }, '?'), 'Da verificare');
  return riga(iconaPag('attesa'), st.testo, pagInRitardo(c) ? 'ritardo' : '');
}

// Eventi segnati a mano (non fatti) + promemoria dei rinnovi calcolati dagli abbonamenti.
function eventiTutti() {
  const manuali = S.eventi.filter((e) => !e.fatto).map((e) => ({ ...e, manuale: true }));
  const rinnovi = attivi().filter((c) => abbonamentoAttivo(c) && c.giorno_rinnovo).map((c) => ({
    data: dataRinnovo(c), ora: '', titolo: `Rinnovo abbonamento: chiedere ${euro(c.valore)}${mesiArretrati(c).length > 1 ? ` (${mesiArretrati(c).length} mesi arretrati)` : ''}`, cliente_id: c.id, tipo: 'rinnovo',
  }));
  const speseFisse = S.spese.filter((sp) => prossimoRinnovoSpesa(sp)).map((sp) => ({
    data: prossimoRinnovoSpesa(sp), ora: '', titolo: `Si rinnova: ${sp.descrizione} − ${euroCent(sp.centesimi)}`, cliente_id: null, tipo: 'spesa', spesa: sp,
  }));
  return [...manuali, ...rinnovi, ...speseFisse].sort((x, y) => (x.data + (x.ora || '99')).localeCompare(y.data + (y.ora || '99')));
}
function aggiornaPallinoAgenda() {
  const n = eventiTutti().filter((e) => e.tipo !== 'spesa' && giorniFa(e.data) >= 0).length;
  const p = $('#pallino-agenda');
  if (!p) return;
  p.hidden = n === 0;
  p.textContent = n > 9 ? '9+' : String(n);
  p.title = `${n} ${n === 1 ? 'cosa' : 'cose'} per oggi o in ritardo`;
  p.closest('.voce')?.setAttribute('aria-label', n ? `Conti: ${n} ${n === 1 ? 'cosa' : 'cose'} per oggi o in ritardo` : 'Conti');
}
// Numero rosso sulla voce Da fare del menu (piano PC 2, passo 4b): le tue task in ritardo, lo stesso conto della barra del
// telefono; col menu chiuso è un bollino sull'icona
function aggiornaPallinoDaFare() {
  const p = $('#pallino-dafare');
  if (!p) return;
  const n = contaScadute();
  p.hidden = n === 0;
  p.textContent = n > 99 ? '99+' : String(n);
  p.title = `${n} task ${io?.lettera ? 'tue ' : ''}in ritardo`;
  p.closest('.voce')?.setAttribute('aria-label', n ? `Da fare: ${n} in ritardo` : 'Da fare');
}
// «Pagamento» si legge «Promemoria di pagamento», come nel foglio del telefono (Luca 06/12, scelte di parole n. 101)
const TIPI_EVENTO = { appuntamento: 'Appuntamento', pagamento: 'Promemoria di pagamento', altro: 'Altro' };

function moduloEvento(ancora, esistente = null) {
  const data = h('input', { type: 'date', value: esistente ? esistente.data : oggiIso(), 'aria-label': 'Data' });
  const ora = h('input', { type: 'time', value: esistente ? esistente.ora : '', 'aria-label': 'Ora' });
  const titolo = h('input', { type: 'text', maxlength: '160', value: esistente ? esistente.titolo : '', placeholder: 'Descrizione (es. call con Nunzio)', 'aria-label': 'Descrizione' });
  const tipo = selezione('tipo', ['appuntamento', 'pagamento', 'altro'], esistente ? esistente.tipo : 'appuntamento', 'Tipo', TIPI_EVENTO);
  const cliente = h('select', { 'aria-label': 'Cliente' }, h('option', { value: '' }, 'Nessun cliente'),
    [...S.clienti].filter((c) => !c.archiviato).sort((x, y) => x.cliente.localeCompare(y.cliente, 'it')).map((c) => h('option', { value: c.id, selected: esistente && esistente.cliente_id === c.id }, c.cliente)));
  const salva = async () => {
    if (!titolo.value.trim()) { avviso('Inserisci la descrizione', true); titolo.focus(); return; }
    const dati = { data: data.value, ora: ora.value, titolo: titolo.value, tipo: tipo.value || 'appuntamento', cliente_id: cliente.value ? Number(cliente.value) : null };
    try {
      if (esistente) {
        const r = await api('/eventi/' + esistente.id, { method: 'PUT', body: JSON.stringify(dati) });
        S.eventi = S.eventi.map((x) => (x.id === r.id ? r : x));
      } else S.eventi.push(await api('/eventi', { method: 'POST', body: JSON.stringify(dati) }));
      chiudiRapido();
      avviso(esistente ? 'Evento aggiornato' : 'Evento aggiunto');
      disegnaSoldi();
      aggiornaPallinoAgenda();
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
  };
  titolo.addEventListener('keydown', (e) => { if (e.key === 'Enter') salva(); });
  chiudiRapido();
  apriPopover('evento' + (esistente ? esistente.id : ''), ancora, esistente ? 'Modifica evento' : 'Nuovo evento', null, h('div', { class: 'rapido-modulo' }, h('div', { class: 'rapido-riga' }, data, ora), titolo, h('div', { class: 'rapido-riga' }, tipo, cliente),
    h('div', { class: 'rapido-riga' }, h('button', { class: 'pulsante-primo', type: 'button', onclick: salva }, esistente ? 'Salva' : 'Aggiungi evento'))));
  setTimeout(() => titolo.focus(), 0);
}

/* ---------- finanza (numeri e tabella dei soldi) ---------- */
// Conti sul computer (piano PC 2, passo 9): la prima vista è la pagina del telefono (liteGestione) in larghezza; poi
// Transazioni, Spese e Tabella (la tabella dei servizi con le celle da cambiare). Via i riquadri «Entrate fisse al mese» e
// «Spese di questo mese»: il primo è la riga sotto le caselle, il secondo ripeteva la casella Spese.
// Conti più chiari (Luca 10/12, gestionale/PIANO-conti-piu-chiari.md), la stessa linea di Clienti: le viste stanno in alto
// nella testata («Riepilogo · Transazioni · Spese · Tabella», come «Miei · Tutti · Chiusi»; prima linguette in una scatola,
// con la prima che si chiamava «Conti» come la sezione); Da incassare e la Tabella in gruppi; un solo «Filtri».
const VISTE_SOLDI = [['conti', 'Riepilogo', 'Il mese, da incassare, agenda e previsione'], ['movimenti', 'Transazioni', 'Entrate e spese del mese'],
  ['spese', 'Spese', 'Le spese della società'], ['incassi', 'Tabella', 'Tutti i servizi con i loro soldi: si cambiano dalle caselle']];
function scegliVistaSoldi(k) {
  if (S.schedaGestione === k) return;
  S.schedaGestione = k;
  chiudiRapido();
  disegnaSoldi();
}
// Gruppi dei soldi, come le icone del pagamento (Luca 05/12): in ritardo (rosso), in attesa (orologio: deve arrivare), da
// verificare («?»: non si sa se ha pagato); nella Tabella anche saldati (comprato e pagato, o gratis, o conto chiuso) e non
// comprati (preventivi e rifiutati), chiusi la prima volta. Un servizio sta in un gruppo solo.
const GRUPPI_SOLDI = [
  { k: 'ritardo', nome: 'In ritardo' },
  { k: 'attesa', nome: 'In attesa' },
  { k: 'verificare', nome: 'Da verificare' },
  { k: 'saldati', nome: 'Saldati' },
  { k: 'noncomprati', nome: 'Non comprati' },
];
function gruppoSoldi(c) {
  if (daIncassare(c) > 0) return pagInRitardo(c) ? 'ritardo' : daVerificare(c) ? 'verificare' : 'attesa';
  return COMPRATO.includes(c.acquistato) ? 'saldati' : 'noncomprati';
}
const ridisegnaConti = () => (lite() ? disegnaLite() : disegnaSoldi());
// testa di un gruppo dei soldi: freccia, nome, quanti servizi e, a destra, quanto c'è da incassare (si apre e chiude, e si ricorda)
function testaGruppoSoldi(g, righe) {
  const chiuso = S.gruppiSoldi.has(g.k);
  const tot = somma(righe, daIncassare);
  return { chiuso, pulsante: pulsanteGruppo({ k: 'soldi-' + g.k, nome: g.nome, n: righe.length, detto: `${righe.length} ${righe.length === 1 ? 'servizio' : 'servizi'}`, chiuso,
    tocca: () => { cambiaGruppo(g.k, { gruppi: S.gruppiSoldi, memoria: 'conti-gruppi-chiusi', ridisegna: ridisegnaConti }); if (lite()) vibra(); },
    destra: tot ? h('span', { class: 'gruppo-somma' }, euro(tot)) : null }) };
}
function disegnaSoldi() {
  const a = attivi();
  const tutte = a.filter((c) => COMPRATO.includes(c.acquistato) || c.valore || lista(c, 'incassi').length);
  // Filtri (uno solo, come in Clienti): Acquisto. Gli altri di prima («Da incassare», «Da verificare», «Saldati»…) sono i gruppi.
  const ACQUISTO = { tutti: ['Tutti', () => true], abbonamenti: ['Abbonamenti', mensile], singoli: ['Servizi singoli', (c) => c.acquistato === 'Servizio singolo'] };
  if (!ACQUISTO[S.filtroSoldi]) S.filtroSoldi = 'tutti';
  let righe = tutte.filter(ACQUISTO[S.filtroSoldi][1]);
  // ordine: nei gruppi i più da incassare prima, poi per nome; toccando le intestazioni tutto insieme, senza gruppi (come Clienti)
  const RANGO_PAG = { 'pag-no': 0, 'pag-presto': 1, 'pag-ok': 2, 'pag-neutro': 3 };
  const chiavi = { cliente: (c) => c.cliente.toLowerCase(), valore: (c) => c.valore || 0, dainc: (c) => daIncassare(c),
    acquistato: (c) => { const i = ACQUISTI.indexOf(c.acquistato); return i < 0 ? 99 : i; }, pag: (c) => RANGO_PAG[statoPagamento(c).classe] ?? 9 };
  const o = S.ordineSoldi;
  righe = [...righe].sort((x, y) => {
    if (!o) return daIncassare(y) - daIncassare(x) || x.cliente.localeCompare(y.cliente, 'it');
    const v = o.col === 'cliente' ? chiavi.cliente(x).localeCompare(chiavi.cliente(y), 'it') : chiavi[o.col](x) - chiavi[o.col](y);
    return o.passo === 0 ? v : -v;
  });
  const scelto = S.filtroSoldi !== 'tutti' ? ACQUISTO[S.filtroSoldi][0] : '';
  const pulsante = h('button', { class: 'apri-filtri' + (scelto ? ' con-filtri' : ''), id: 'apri-filtri-soldi', type: 'button', title: 'Filtri',
    'aria-label': scelto ? 'Filtri: ' + scelto : 'Filtri', 'aria-expanded': String(S.filtriSoldiAperti), 'aria-controls': 'filtri-soldi',
    onclick: (e) => { e.stopPropagation(); S.filtriSoldiAperti = !S.filtriSoldiAperti; disegnaSoldi(); } },
  iconaFiltri(), h('span', { class: 'filtri-nome' }, 'Filtri'), scelto ? h('span', { class: 'filtri-scelti' }, scelto) : null);
  const pannello = h('div', { class: 'filtri' + (S.filtriSoldiAperti ? ' aperti' : ''), id: 'filtri-soldi', role: 'group', 'aria-label': 'Filtri' },
    h('div', { class: 'gruppo-filtri' }, h('span', { class: 'titolo-filtri' }, 'Acquisto'),
      Object.entries(ACQUISTO).map(([k, [t, f]]) => h('button', { class: 'filtro' + (S.filtroSoldi === k ? ' attivo' : ''), type: 'button', 'aria-pressed': String(S.filtroSoldi === k),
        onclick: () => { S.filtroSoldi = k; S.filtriSoldiAperti = false; disegnaSoldi(); } }, t, h('small', null, tutte.filter(f).length)))));
  const barraSoldi = h('div', { class: 'barra barra-soldi' }, h('div', { class: 'contenitore-filtri' }, pulsante, pannello));
  const intestazione = (col, testo, cls) => {
    const attivo = o && o.col === col;
    return h('th', { class: cls, 'aria-sort': attivo ? (o.passo === 0 ? 'ascending' : 'descending') : 'none' },
      h('button', { class: 'ordina' + (attivo ? ' attivo' : ''), type: 'button', 'data-segno': attivo ? (o.passo === 0 ? '↑' : '↓') : '', title: attivo ? 'Ordina: tocca per invertire, poi per tornare ai gruppi' : 'Ordina tutto insieme, senza gruppi',
        onclick: () => { S.ordineSoldi = !o || o.col !== col ? { col, passo: 0 } : o.passo === 0 ? { col, passo: 1 } : null; disegnaSoldi(); } }, testo));
  };
  // parole del telefono (scheda del servizio, Conti): Importo (o canone al mese), Pagato, Resta. Sotto il nome, in grigio, il tipo e
  // il servizio come in Clienti (prima «· Sito» accanto al nome, tagliato); le caselle vuote restano vuote (prima «—»)
  const riga = (c, inizio = false, fine = false) => h('tr', { tabindex: '0', class: [inizio ? 'inizio' : '', fine ? 'fine' : ''].filter(Boolean).join(' ') || null,
    onkeydown: (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) apriServizio(c, 'soldi'); } },
  // aperta da Conti, la scheda del servizio parte dalla linguetta Conti (piano PC 2, passo 7)
  h('td', { class: 's-cliente c-cliente', onclick: () => apriServizio(c, 'soldi'), title: 'Apri la scheda: ' + c.cliente },
    h('div', { class: 'nome' }, aziendaDi(c).nome, pallinoClaude(c)), h('div', { class: 'sotto' }, nomeServizio(c))),
  h('td', { class: 's-tipo modificabile', onclick: (e) => rapidoSoldi(c, 'acquistato', e.currentTarget), title: 'Cambia cosa ha comprato' }, c.acquistato || ''),
  h('td', { class: 's-pag modificabile', onclick: (e) => rapidoSoldi(c, 'pagato', e.currentTarget), title: 'Pagamento e rinnovo' }, pagamentoPc(c)),
  h('td', { class: 's-num modificabile', onclick: (e) => rapidoSoldi(c, 'valore', e.currentTarget), title: mensile(c) ? 'Cambia il canone' : 'Cambia l’importo' }, c.valore == null ? '' : valoreTesto(c)),
  h('td', { class: 's-num modificabile', onclick: (e) => rapidoSoldi(c, 'incasso', e.currentTarget), title: 'Aggiungi pagamento' }, incassato(c) ? euro(incassato(c)) : ''),
  h('td', { class: 's-num modificabile' + (daIncassare(c) ? ' da-incassare' : '') + (pagInRitardo(c) ? ' ritardo' : ''), onclick: (e) => rapidoSoldi(c, 'pagato', e.currentTarget), title: 'Pagamento e rinnovo' }, daIncassare(c) ? euro(daIncassare(c)) : ''));
  const gruppi = o ? [{ g: null, righe }] : GRUPPI_SOLDI.map((g) => ({ g, righe: righe.filter((c) => gruppoSoldi(c) === g.k) })).filter((x) => x.righe.length);
  const tabella = h('div', { class: 'scheda-tabella tabella-soldi' }, h('table', { class: 'tabella' },
    h('thead', null, h('tr', null, intestazione('cliente', 'Cliente', 's-cliente'), intestazione('acquistato', 'Acquistato', 's-tipo'), intestazione('pag', 'Pagamento', 's-pag'),
      intestazione('valore', 'Importo', 's-num'), h('th', { class: 's-num' }, h('span', { class: 'intestazione' }, 'Pagato')), intestazione('dainc', 'Resta', 's-num'))),
    h('tbody', null, gruppi.flatMap(({ g, righe: rr }) => {
      const righeGruppo = () => rr.map((c, i) => riga(c, i === 0, i === rr.length - 1));
      if (!g) return righeGruppo();
      const t = testaGruppoSoldi(g, rr);
      return [h('tr', { class: 'gruppo-cl' + (t.chiuso ? ' chiuso' : '') }, h('td', { colspan: '6' }, t.pulsante)), ...(t.chiuso ? [] : righeGruppo())];
    }))));
  const vuoto = righe.length ? null : h('p', { class: 'vuoto' }, 'Nessun servizio con questo filtro.');
  // Conti si apre sempre su Riepilogo (mostraVista); le viste si scelgono in alto, nella testata (disegnaTestataPc)
  if (!VISTE_SOLDI.some(([k]) => k === S.schedaGestione)) S.schedaGestione = 'conti';
  let corpo;
  if (S.schedaGestione === 'conti') corpo = [h('div', { class: 'conti-pc' }, liteGestione(true))];
  else if (S.schedaGestione === 'incassi') corpo = [barraSoldi, tabella, vuoto];
  else if (S.schedaGestione === 'spese') corpo = [riepilogoSpese(), sezioneSpese()];
  else corpo = [sezioneTransazioni()];
  // il focus su una freccia di gruppo resta lì dopo il ridisegno (come in Clienti)
  const fuoco = document.activeElement?.closest?.('#vista-soldi .gruppo-cl-testa')?.dataset.gruppo;
  $('#vista-soldi').replaceChildren(...corpo.filter(Boolean));
  if (fuoco) $('#vista-soldi').querySelector(`[data-gruppo="${fuoco}"]`)?.focus();
  disegnaTestataPc();
}

/* ---------- finestrella generica sotto un pulsante o una casella (stessa della modifica veloce) ---------- */
function apriPopover(chiave, ancora, titolo, sotto, corpo) {
  if (rapidoAperto && rapidoAperto.chiave === chiave) { chiudiRapido(); return null; }
  chiudiRapido();
  const box = h('div', { class: 'rapido', id: 'rapido', role: 'dialog', 'aria-label': titolo },
    h('div', { class: 'rapido-testa' }, h('b', null, titolo), sotto ? h('span', { class: 'piccolo' }, sotto) : null), corpo);
  document.body.append(box);
  rapidoAperto = { chiave };
  const r = ancora.getBoundingClientRect();
  const w = box.offsetWidth; const hh = box.offsetHeight;
  box.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
  box.style.top = Math.max(8, r.bottom + 6 + hh > innerHeight && r.top - 6 - hh > 0 ? r.top - 6 - hh : r.bottom + 6) + 'px';
  setTimeout(() => box.querySelector('input,select,button')?.focus(), 0);
  return box;
}

// modifiche: un oggetto, oppure una funzione che riceve il servizio appena riletto e dà cosa salvare
// (null = niente, si chiude; false = niente, il riquadro resta aperto). Un salvataggio alla volta (revisione 06/12).
let pcSalvataggio = false;
const pcOccupato = () => { if (!pcSalvataggio) return false; avviso('Salvataggio in corso: riprova tra un attimo', true); return true; };
async function salvaSoldi(c, modifiche) {
  if (pcOccupato()) return;
  pcSalvataggio = true;
  try {
    const m = typeof modifiche === 'function' ? modifiche(await rileggiServizio(c)) : modifiche;
    if (m === false) return;
    if (!m) { chiudiRapido(); disegnaSoldi(); return; }
    const r = await api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify(m) });
    Object.assign(c, r);
    chiudiRapido();
    disegnaSoldi();
    aggiornaPallinoAgenda();
    avviso('Salvato');
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); } finally { pcSalvataggio = false; }
}

// Modifica veloce nella tabella della Finanza (solo persone: il server rifiuta Claude sui soldi)
function rapidoSoldi(c, tipo, cella) {
  const chiave = 'soldi-' + c.id + '-' + tipo;
  let titolo; let corpo;
  if (tipo === 'acquistato') {
    titolo = 'Cosa ha comprato';
    corpo = h('div', { class: 'rapido-scelte rapido-colonna' }, ACQUISTI.map((x) => h('button', { type: 'button', class: 'rapido-persona' + (c.acquistato === x ? ' scelto' : ''),
      onclick: () => (c.acquistato === x ? chiudiRapido() : salvaSoldi(c, { acquistato: x })) }, x)));
  } else if (tipo === 'valore') {
    titolo = mensile(c) ? 'Canone al mese (€)' : 'Importo (€)';
    const v = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', value: c.valore ?? '', placeholder: '€ (es. 1.200)' });
    const salva = () => { const r = euroInteri(v.value); if (r.errore) { avviso(r.errore, true); v.focus(); return; } salvaSoldi(c, { valore: r.valore }); };
    v.addEventListener('keydown', (e) => { if (e.key === 'Enter') salva(); });
    corpo = h('div', { class: 'rapido-modulo' }, v, h('div', { class: 'rapido-riga' }, h('button', { class: 'pulsante-primo', type: 'button', onclick: salva }, 'Salva')));
  } else if (tipo === 'incasso') {
    titolo = 'Aggiungi pagamento';
    const voci = lista(c, 'incassi');
    const data = h('input', { type: 'date', value: oggiIso() });
    // centesimi accettati (come sul telefono): prima si arrotondava all'euro senza dirlo
    const importo = h('input', { type: 'text', inputmode: 'decimal', placeholder: '€ (es. 233,81)', 'aria-label': 'Importo in euro' });
    const nota = h('input', { type: 'text', maxlength: '120', placeholder: 'Nota (es. acconto)' });
    const salva = () => {
      const n = centesimiDa(importo.value) / 100;
      if (!n || n <= 0) { avviso('Inserisci l\'importo', true); importo.focus(); return; }
      const voce = { data: data.value, importo: n, nota: nota.value };
      salvaSoldi(c, (x) => (pagamentoDaConfermare(x, lista(x, 'incassi'), voce) ? incassiConStato(x, [...lista(x, 'incassi'), voce]) : null));
    };
    importo.addEventListener('keydown', (e) => { if (e.key === 'Enter') salva(); });
    corpo = h('div', { class: 'rapido-modulo' },
      voci.length ? h('div', { class: 'piccolo' }, `Già pagati: ${euro(incassato(c))} in ${voci.length} ${voci.length === 1 ? 'volta' : 'volte'}`) : null,
      h('div', { class: 'rapido-riga' }, data, importo), nota,
      h('div', { class: 'rapido-riga' }, h('button', { class: 'pulsante-primo', type: 'button', onclick: salva }, 'Aggiungi')));
  } else {
    titolo = 'Pagamento';
    const mese = primoNonPagato(c) || meseIso();
    const nomeDelMese = nomeMese(mese);
    const giorno = h('input', { type: 'number', min: '1', max: '31', step: '1', value: c.giorno_rinnovo ?? '', placeholder: 'giorno', 'aria-label': 'Giorno del mese in cui rinnova' });
    const rinnovo = mensile(c) ? h('div', { class: 'rapido-modulo', style: 'margin-bottom:10px' }, h('div', { class: 'rapido-sotto' }, 'Giorno del mese in cui rinnova (per il promemoria)'),
      h('div', { class: 'rapido-riga' }, giorno, h('button', { class: 'pulsante-quieto', type: 'button', onclick: () => salvaSoldi(c, { giorno_rinnovo: giorno.value === '' ? null : Math.round(Number(giorno.value)) }) }, 'Salva giorno'))) : null;
    corpo = h('div', null, rinnovo, h('div', { class: 'rapido-scelte rapido-colonna' },
      mensile(c) ? h('button', { type: 'button', class: 'rapido-persona' + (mesiPagati(c).includes(mese) ? ' scelto' : ''),
        onclick: () => { const pagato = mesiPagati(c).includes(mese); salvaSoldi(c, (y) => { const m = mesiPagati(y); return { mesi_pagati: pagato ? m.filter((x) => x !== mese) : [...new Set([...m, mese])] }; }); } },
      mesiPagati(c).includes(mese) ? `${nomeDelMese}: pagato (clicca per rimuovere)` : `Segna pagato ${nomeDelMese}`) : null,
      // scelto = lo stato calcolato dai pagamenti; «Pagato» con pagamenti parziali chiede saldo o conto chiuso
      mensile(c) ? null : PAGAMENTI.map((x) => h('button', { type: 'button', class: 'rapido-persona' + (pagamentoCalcolato(c) === x ? ' scelto' : ''), onclick: async () => {
        try { await rileggiServizio(c); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); return; }
        const m = modificheDaScelta(c, x);
        if (m) salvaSoldi(c, m); else { chiudiRapido(); disegnaSoldi(); }
      } }, ETICHETTE_PAGAMENTO[x]))));
  }
  apriPopover(chiave, cella, titolo, c.cliente, corpo);
}

/* ---------- Gestione: riepilogo del mese, previsione, costi fissi, movimenti ---------- */
// Entrate di un mese: incassi registrati + mesi di abbonamento spuntati (senza contarli due volte se c'è anche l'incasso)
function entrateDelMese(m) {
  const voci = [];
  for (const c of S.clienti) {
    const inc = lista(c, 'incassi').filter((x) => (x.data || '').startsWith(m));
    for (const x of inc) voci.push({ data: x.data, cosa: x.nota || 'Incasso', cliente: c, importo: x.importo || 0, tipo: 'incasso' });
    if (mesiPagati(c).includes(m) && !inc.length && c.valore) voci.push({ data: m + '-01', cosa: 'Abbonamento ' + nomeMese(m), cliente: c, importo: c.valore, tipo: 'abbonamento' });
  }
  return voci;
}
// Sul telefono ogni casella apre la pagina «Transazioni» già filtrata (Luca 30/11); da computer c'è la sezione Movimenti.
function rigaDelMese() {
  const m = meseIso();
  const entrate = somma(entrateDelMese(m), (x) => x.importo);
  const atteso = somma(attivi(), daIncassare);
  const speseC = somma(speseEffettive().filter((x) => x.data.startsWith(m)), (x) => x.centesimi);
  const margineC = Math.round(entrate * 100) - speseC;
  // telefono: apre il foglio «Transazioni»; computer (passo 3, 03/12): passa alla scheda Transazioni con lo stesso filtro
  const vai = (filtro) => (sulTelefono() ? apriTransazioni(filtro) : vaiTransazioni(filtro));
  const casella = (filtro, ...dentro) => h('div', { class: 'tocca', role: 'button', tabindex: '0', title: sulTelefono() ? null : 'Apri le transazioni',
    onclick: () => vai(filtro), onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); vai(filtro); } } }, ...dentro);
  return h('div', { class: 'numeri numeri-mese' },
    casella('entrate', h('span', null, 'Entrate'), h('b', null, euro(entrate))),
    casella('crediti', h('span', null, 'Crediti'), h('b', null, euro(atteso))),
    casella('spese', h('span', null, 'Spese'), h('b', null, (speseC ? '− ' : '') + euroCent(speseC))),
    casella('tutte', h('span', null, 'P/L'), h('b', { class: margineC < 0 ? 'spesa' : null }, (margineC < 0 ? '− ' : '') + euroCent(Math.abs(margineC)))));
}

// Icone delle transazioni (Luca 30/11): loghi veri per i servizi che paghiamo (Claude, Higgsfield), per il resto icone a tratto
// nello stile del sito e della landing Abbonamenti (sito, video, AI Assistant con la mezzaluna, ecc.).
const LOGHI_SPESA = { claude: 'icone/claude.png', higgsfield: 'icone/higgsfield.png' };
const TRATTO = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const CIAK = (dentro) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.2V7.6A4.6 4.6 0 0 1 7.6 3h8.8A4.6 4.6 0 0 1 21 7.6v1.6Z" fill="currentColor"/><path d="M7.4 3h2.1l3 6.2h-2.1ZM13.1 3h2.1l3 6.2h-2.1Z" fill="#1c1c1e"/><path d="M3 10.6h18v5.8a4.6 4.6 0 0 1-4.6 4.6H7.6A4.6 4.6 0 0 1 3 16.4Z" fill="currentColor"/>${dentro}</svg>`;
const ICONE_VOCE = {
  sito: TRATTO('<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M3 9h18M6.5 6.8h.01M9 6.8h.01"/>'),
  // video (Luca 30/11): ciak dei Reel di Instagram, pieno; se il video è fatto con l'IA, «AI» al posto della freccia
  video: CIAK('<path d="M10.1 12.7 15.3 15.7 10.1 18.7Z" fill="#1c1c1e" stroke="#1c1c1e" stroke-width="1.2" stroke-linejoin="round"/>'),
  videoIa: CIAK('<text x="12" y="18.55" text-anchor="middle" font-family="Inter,system-ui,sans-serif" font-size="7.6" font-weight="800" letter-spacing="-.2" fill="#1c1c1e">AI</text>'),
  social: TRATTO('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><path d="M17 7h.01"/>'),
  // megafono a cono (Luca 30/11: l'altoparlante di prima non si capiva)
  pubblicita: TRATTO('<path d="M3 10.5 20 5.5v13L3 13.5z"/><path d="M11.6 16.4a3 3 0 1 1-5.8-1.6"/>'),
  google: TRATTO('<path d="M12 21s-7-6.1-7-11.5A7 7 0 0 1 19 9.5C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  documento: TRATTO('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
  trasporto: TRATTO('<rect x="5" y="3.5" width="14" height="14" rx="3"/><path d="M5 11h14M8.5 14.5h.01M15.5 14.5h.01M8 17.5 6.5 20.5M16 17.5l1.5 3"/>'),
  persone: TRATTO('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19.5c.8-3 2.9-4.6 5.5-4.6s4.7 1.6 5.5 4.6"/><path d="M15.5 5.6a3.2 3.2 0 0 1 0 5.8M17.5 14.9c1.6.6 2.6 2 3 4.6"/>'),
  strumenti: TRATTO('<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3.5 17.5a1.5 1.5 0 0 0 2.1 2.1l5.8-5.8a4 4 0 0 0 5.4-5.4l-2.4 2.4-2.1-.6-.6-2.1z"/>'),
  app: TRATTO('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
  ricevuta: TRATTO('<path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
  euro: TRATTO('<circle cx="12" cy="12" r="8.5"/><path d="M15 8.6a4 4 0 1 0 0 6.8M7.5 11h5.5M7.5 13.2h5"/>'),
  // logo dell'AI Assistant della home: mezzaluna con due occhi e l'arco arancione
  va: '<svg viewBox="84 88 182 182" aria-hidden="true"><path d="M170 100A80 80 0 1 0 250 180A60.4 60.4 0 1 1 170 100Z" fill="none" stroke="#F5F4EF" stroke-width="11" stroke-linejoin="round"/><circle cx="190" cy="170" r="10" fill="#F5F4EF"/><circle cx="222" cy="146" r="10" fill="#F5F4EF"/><path d="M178.4 100.4A80 80 0 0 1 249.6 171.6" fill="none" stroke="#FF5A1F" stroke-width="14" stroke-linecap="round"/></svg>',
};
// Quale icona per una voce: testo (descrizione o servizio venduto), categoria della spesa, entrata o spesa
function iconaVoce(testo, categoria = '', entrata = false) {
  const t = `${testo || ''} ${categoria || ''}`.toLowerCase();
  if (/claude|anthropic/.test(t)) return { logo: 'claude' };
  if (/higgsfield/.test(t)) return { logo: 'higgsfield' };
  if (/assistant|assistente/.test(t)) return { svg: 'va' };
  if (entrata) {
    if (/sito|e-commerce|ecommerce|landing|negozio/.test(t)) return { svg: 'sito' };
    if (/social|instagram|tiktok|carosell|locandin|storie/.test(t)) return { svg: 'social' };
    if (/reel|video|spot|film|riprese|contenuti|avatar/.test(t)) return { svg: /\b(ia|ai)\b|intelligenza artificiale|avatar/.test(t) ? 'videoIa' : 'video' };
    if (/pubblicit|campagn|sponsor/.test(t)) return { svg: 'pubblicita' };
    if (/google|scheda/.test(t)) return { svg: 'google' };
    return { svg: 'euro' };
  }
  if (/pubblicit|sponsor|inserzion/.test(t)) return { svg: 'pubblicita' };
  if (/tasse|commercialist|partita iva|f24|inps/.test(t)) return { svg: 'documento' };
  if (/multa|metro|treno|benzina|taxi|autostrad|viaggi|trasport/.test(t)) return { svg: 'trasporto' };
  if (/collaborator/.test(t)) return { svg: 'persone' };
  if (/strumenti|attrezzatura/.test(t)) return { svg: 'strumenti' };
  if (/software|abbonament/.test(t)) return { svg: 'app' };
  return { svg: 'ricevuta' };
}
// Abbonamenti (Luca 30/11): i simboli dei tre piani della landing Abbonamenti, fermi e in 3D, solo linee bianche
// sul nero (Luca: niente colori): Presenza = lastra, Crescita = scala, Enterprise = sfera.
const FACCE = (...facce) => facce.map((d) => `<path d="${d}"/>`).join('');
const LINEE_3D = (vista, spessore, facce) => `<svg viewBox="${vista}" aria-hidden="true" fill="#1c1c1e" stroke="currentColor" stroke-width="${spessore}" stroke-linejoin="round">${facce}</svg>`;
const ICONE_PIANO = {
  presenza: LINEE_3D('38 92 164 130', 6, FACCE('M120 99.4L194.3 142.3L120 185.2L45.7 142.3Z', 'M45.7 170.9L120 213.8L120 185.2L45.7 142.3Z', 'M194.3 170.9L120 213.8L120 185.2L194.3 142.3Z')),
  crescita: LINEE_3D('36 34 168 190', 6.5, FACCE('M95.2 56.5L169.6 99.4L194.3 85.1L120 42.2Z', 'M70.4 99.4L144.8 142.3L169.6 128L95.2 85.1Z', 'M45.7 142.3L120 185.2L144.8 170.9L70.4 128Z',
    'M95.2 85.1L169.6 128L169.6 99.4L95.2 56.5Z', 'M70.4 128L144.8 170.9L144.8 142.3L70.4 99.4Z', 'M45.7 170.9L120 213.8L120 185.2L45.7 142.3Z',
    'M120 213.8L120 185.2L144.8 170.9L144.8 142.3L169.6 128L169.6 99.4L194.3 85.1L194.3 170.9Z')),
  enterprise: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1"><circle cx="12" cy="12" r="9"/><path d="M3 12a9 3.4 0 0 0 18 0"/><path d="M3 12a9 3.4 0 0 1 18 0" opacity=".35"/></svg>',
};
const NOME_PIANO = { presenza: 'Presenza', crescita: 'Crescita', enterprise: 'Enterprise' };
// Quale piano: dal nome se scritto nella scheda, altrimenti dal prezzo al mese (listino: Presenza 430, Crescita 850, Enterprise oltre)
function pianoDi(c) {
  const t = `${c.servizio || ''} ${c.acquistato || ''}`.toLowerCase();
  if (/enterprise/.test(t)) return 'enterprise';
  if (/crescita/.test(t)) return 'crescita';
  if (/presenza/.test(t)) return 'presenza';
  const v = Number(c.valore) || 0;
  return v <= 430 ? 'presenza' : v <= 850 ? 'crescita' : 'enterprise';
}
// Icona di un cliente: abbonamento = simbolo del piano, servizio singolo = icona del servizio
const iconaCliente = (c) => (mensile(c) ? { piano: pianoDi(c) } : iconaVoce(c.servizio, '', true));
function cerchioIcona(ic) {
  if (ic && ic.logo) return h('div', { class: 'lite-trans-ic logo', 'aria-hidden': 'true' }, h('img', { src: LOGHI_SPESA[ic.logo], alt: '', loading: 'lazy' }));
  if (ic && ic.piano) { const p = h('div', { class: 'lite-trans-ic piano', 'aria-hidden': 'true' }); p.innerHTML = ICONE_PIANO[ic.piano]; return p; }
  const d = h('div', { class: 'lite-trans-ic' + (ic && ic.svg === 'va' ? ' va' : ''), 'aria-hidden': 'true' });
  d.innerHTML = ICONE_VOCE[(ic && ic.svg) || 'ricevuta'];
  return d;
}

// Pagina «Transazioni» del telefono (Luca 30/11), impaginata come l'esempio che ha scelto: titolo grande, «Programmate» in alto,
// poi il mese, righe con cerchio a sinistra e senza filetti, ricerca e filtro in basso. Spesa = numero, entrata = «+ numero» in verde.
// Solo lettura. Il mese e cosa vedere si scelgono dal tasto filtro.
// Righe delle Transazioni di un mese, con un filtro e una ricerca: le usano il foglio del telefono e la scheda del computer.
// Crediti = chi deve ancora pagare (non dipende dal mese). Programmate = rinnovi in arrivo, solo nel mese in corso.
const MESI_TRANS = () => { const o = new Date(); return Array.from({ length: 12 }, (_, k) => meseIso(new Date(o.getFullYear(), o.getMonth() - k, 1))); };
const FILTRI_TRANS = [['tutte', 'Tutte'], ['entrate', 'Entrate'], ['spese', 'Spese'], ['crediti', 'Crediti']];
const nomeSezioneMese = (m) => { const n = nomeMese(m); return n.charAt(0).toUpperCase() + n.slice(1) + (m.slice(0, 4) === String(new Date().getFullYear()) ? '' : ' ' + m.slice(0, 4)); };
function datiTransazioni(T) {
  const q = (T.cerca || '').trim().toLowerCase();
  const trova = (...testi) => !q || testi.join(' ').toLowerCase().includes(q);
  if (T.filtro === 'crediti') {
    const dovuti = attivi().filter((c) => daIncassare(c) > 0).sort((x, y) => daIncassare(y) - daIncassare(x));
    return { dovuti, crediti: dovuti.filter((c) => trova(c.cliente, c.servizio)) };
  }
  const m = T.mese;
  const entrate = entrateDelMese(m).map((x) => ({ data: x.data, titolo: x.cliente.cliente, sotto: x.cosa, importo: Math.round(x.importo * 100), segno: 1, ic: iconaCliente(x.cliente), cliente: x.cliente }));
  const uscite = speseEffettive().filter((x) => x.data.startsWith(m)).map((x) => ({ data: x.data, titolo: x.descrizione, sotto: x.categoria || '', importo: x.centesimi, segno: -1, ic: iconaVoce(x.descrizione, x.categoria) }));
  const righe = [...(T.filtro === 'spese' ? [] : entrate), ...(T.filtro === 'entrate' ? [] : uscite)].sort((x, y) => y.data.localeCompare(x.data)).filter((x) => trova(x.titolo, x.sotto));
  const prog = [];
  if (m === meseIso()) {
    if (T.filtro !== 'entrate') for (const sp of S.spese) { const d = prossimoRinnovoSpesa(sp); if (d) prog.push({ data: d, titolo: sp.descrizione, sotto: RICORRENZE[sp.ricorrenza], importo: sp.centesimi, segno: -1, ic: iconaVoce(sp.descrizione, sp.categoria) }); }
    if (T.filtro !== 'spese') for (const c of attivi().filter(abbonamentoAttivo)) { const d = dataRinnovo(c); if (d && d > oggiIso()) prog.push({ data: d, titolo: c.cliente, sotto: 'Abbonamento', importo: Math.round(c.valore * 100), segno: 1, ic: iconaCliente(c), cliente: c }); }
    prog.sort((x, y) => x.data.localeCompare(y.data));
  }
  return { entrate, uscite, righe, prog: prog.filter((x) => trova(x.titolo, x.sotto)) };
}
function apriTransazioni(filtro = 'tutte') {
  const T = { mese: meseIso(), filtro, cerca: '' };
  const mesi = MESI_TRANS();
  const FILTRI = FILTRI_TRANS;
  const NOME_FILTRO = { entrate: 'Solo entrate', spese: 'Solo spese' };
  const riga = (titolo, sotto, importo, piu, tocca, ic) => h(tocca ? 'button' : 'div', { class: 'lite-trans' + (tocca ? ' lite-trans-tocca' : ''), ...(tocca ? { type: 'button', onclick: tocca } : {}) },
    cerchioIcona(ic),
    h('div', { class: 'lite-trans-n' }, h('b', null, titolo), h('span', null, sotto)),
    h('div', { class: 'lite-trans-i' + (piu ? ' entr' : '') }, importo));
  const titoletto = (t) => h('h3', { class: 'lite-trans-titoletto' }, t);
  // Menu dei mesi nello stile del resto del sito (Luca 01/12): tasto + elenco di righe, niente menu di sistema
  const meseTasto = h('button', { type: 'button', class: 'lite-trans-mese', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', onclick: () => { meseLista.hidden = !meseLista.hidden; meseTasto.setAttribute('aria-expanded', String(!meseLista.hidden)); } });
  const meseLista = h('div', { class: 'lite-trans-mesi', role: 'listbox', 'aria-label': 'Mese', hidden: true },
    mesi.map((m) => h('button', { type: 'button', role: 'option', 'data-m': m, onclick: () => { T.mese = m; meseLista.hidden = true; meseTasto.setAttribute('aria-expanded', 'false'); disegna(); } }, titoloMese(m))));
  const sceltaMese = h('div', { class: 'lite-trans-mese-box' }, meseTasto, meseLista);
  const segmenti = h('div', { class: 'lite-segmenti lite-trans-seg', role: 'group', 'aria-label': 'Cosa vedere' });
  const cerca = h('input', { class: 'cerca lite-cerca', type: 'search', placeholder: 'Ricerca transazioni', 'aria-label': 'Ricerca transazioni', autocomplete: 'off', enterkeyhint: 'search', oninput: (e) => { T.cerca = e.target.value; disegna(); } });
  const pannello = h('div', { class: 'lite-trans-pannello', hidden: true }, segmenti, sceltaMese);
  const tastoFiltro = h('button', { type: 'button', class: 'lite-trans-filtro', 'aria-label': 'Filtri', 'aria-expanded': 'false', onclick: () => { pannello.hidden = !pannello.hidden; tastoFiltro.setAttribute('aria-expanded', String(!pannello.hidden)); } });
  tastoFiltro.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4"/></svg><i class="lite-trans-punto" hidden></i>';
  const sottotitolo = h('p', { class: 'lite-trans-sotto', hidden: true });
  const programmate = h('div');
  const elenco = h('div', { class: 'lite-trans-lista' });
  function disegna() {
    segmenti.replaceChildren(...FILTRI.map(([k, nome]) => h('button', { type: 'button', class: T.filtro === k ? 'scelto' : '', 'aria-pressed': String(T.filtro === k), onclick: () => { T.filtro = k; disegna(); } }, nome)));
    meseTasto.textContent = titoloMese(T.mese);
    for (const b of meseLista.children) { const on = b.dataset.m === T.mese; b.classList.toggle('scelto', on); b.setAttribute('aria-selected', String(on)); }
    sceltaMese.hidden = T.filtro === 'crediti';
    sottotitolo.hidden = T.filtro === 'tutte';
    sottotitolo.textContent = NOME_FILTRO[T.filtro] || '';
    tastoFiltro.querySelector('.lite-trans-punto').hidden = T.filtro === 'tutte' && T.mese === meseIso();
    const D = datiTransazioni(T);
    if (T.filtro === 'crediti') {
      programmate.replaceChildren();
      elenco.replaceChildren(titoletto('Da incassare'), ...(D.crediti.length ? D.crediti.map((c) => riga(c.cliente, statoPagamento(c).testo, euro(daIncassare(c)), false, () => apriServizio(c, 'soldi'), iconaCliente(c)))
        : [h('p', { class: 'lite-vuoto' }, D.dovuti.length ? 'Nessun risultato.' : 'Nessun credito: tutti hanno pagato.')]));
      return;
    }
    const vis = D.righe;
    programmate.replaceChildren(...(D.prog.length ? [titoletto('Programmate'),
      ...D.prog.map((x) => riga(x.titolo, `${dataCorta(x.data)} · ${x.sotto}`, (x.segno > 0 ? '+ ' : '') + euroCent(x.importo), x.segno > 0, null, x.ic))] : []));
    elenco.replaceChildren(titoletto(nomeSezioneMese(T.mese)), ...(vis.length ? vis.map((x) => riga(x.titolo, `${dataCorta(x.data)}${x.sotto ? ' · ' + x.sotto : ''}`, (x.segno > 0 ? '+ ' : '') + euroCent(x.importo), x.segno > 0, null, x.ic))
      : [h('p', { class: 'lite-vuoto' }, T.cerca.trim() ? 'Nessun risultato.' : 'Nessuna transazione in questo mese.')]));
  }
  disegna();
  mostraFoglio(
    h('div', { class: 'lite-f-testa' }, h('div', null, h('h2', null, 'Transazioni'), sottotitolo),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: () => chiudiFoglio() }, '×')),
    programmate, elenco,
    h('div', { class: 'lite-trans-basso' }, pannello, h('div', { class: 'lite-trans-barra' }, cerca, tastoFiltro)));
  $('#lite-foglio').classList.add('trans');
}

// Prossimi 3 mesi: entrate attese dagli abbonamenti attivi e uscite delle spese fisse
function previsioneCassa() {
  const oggi = new Date();
  const mesi = [0, 1, 2].map((k) => new Date(oggi.getFullYear(), oggi.getMonth() + k, 1));
  const abbonati = attivi().filter(abbonamentoAttivo);
  const righe = mesi.map((d, k) => {
    const m = meseIso(d);
    const fine = isoGiorno(new Date(d.getFullYear(), d.getMonth() + 1, 0));
    const entrate = somma(abbonati, (c) => (mesiPagati(c).includes(m) ? 0 : c.valore || 0)) + (k === 0 ? somma(attivi().filter((c) => !mensile(c)), daIncassare) : 0);
    const uscite = Math.round(somma(S.spese.filter((sp) => sp.ricorrenza), (sp) => volteSpesa(sp, fine).filter((x) => x.startsWith(m)).length * sp.centesimi) / 100);
    return [nomeMese(m), entrate, uscite];
  });
  const max = Math.max(1, ...righe.flatMap((r) => [r[1], r[2]]));
  return h('div', { class: 'blocco', style: 'margin-top:14px' },
    h('div', { class: 'sezione-testa' }, h('h2', null, 'Previsione dei prossimi 3 mesi'), h('span', { class: 'piccolo' }, 'Entrate: abbonamenti non ancora pagati (questo mese anche i servizi da incassare). Uscite: spese ricorrenti.')),
    h('table', { class: 'mini previsione' }, h('tr', null, h('th', null, 'Mese'), h('th', null, 'Entrate attese'), h('th', null, 'Spese ricorrenti'), h('th', null, 'P/L')),
      righe.map(([nome, e, u]) => h('tr', null, h('td', null, nome), h('td', null, euro(e)), h('td', null, '− ' + euro(u)),
        h('td', { class: e - u >= 0 ? null : 'spesa' }, (e - u < 0 ? '− ' : '+ ') + euro(Math.abs(e - u)))))),
    h('p', { class: 'piccolo', style: 'margin-top:8px' }, 'È una stima: non conta i servizi nuovi che venderai né le spese singole.'));
}
// Spese: costo fisso al mese e divisione per categoria (anno in corso)
function riepilogoSpese() {
  const fisse = S.spese.filter((sp) => sp.ricorrenza && !(sp.fine && sp.fine <= oggiIso()));
  const alMese = Math.round(somma(fisse, (sp) => (sp.ricorrenza === 'settimanale' ? (sp.centesimi * 52) / 12 : sp.ricorrenza === 'annuale' ? sp.centesimi / 12 : sp.centesimi)));
  const anno = String(new Date().getFullYear());
  const dellAnno = speseEffettive().filter((x) => x.data.startsWith(anno));
  const perCat = CATEGORIE_SPESA.concat('').map((cat) => [cat || 'Senza categoria', somma(dellAnno.filter((x) => (x.categoria || '') === cat), (x) => x.centesimi)]).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]);
  const max = Math.max(1, ...perCat.map((x) => x[1]));
  return h('div', { class: 'blocco', style: 'margin-bottom:14px' },
    h('div', { class: 'numeri numeri-2' },
      h('div', null, h('span', null, 'Costi ricorrenti al mese'), h('b', null, '− ' + euroCent(alMese))),
      h('div', null, h('span', null, `Spese del ${anno}`), h('b', null, '− ' + euroCent(somma(dellAnno, (x) => x.centesimi))))),
    perCat.length ? h('div', { style: 'margin-top:12px' }, perCat.map(([cat, v], k) => barra(cat, v, max, '− ' + euroCent(v), k === 0, '#a39a8b'))) : null);
}
// Transazioni sul computer (Luca, piano versione PC, passo 3, 03/12): al posto della tabella Movimenti, la lista del telefono
// (cerchio con icona o logo, nome, data · cosa, importo; entrata = «+ numero» verde, spesa = numero senza segno), con «Programmate»,
// Tutte · Entrate · Spese · Crediti, il menu dei mesi nello stile del sito e la ricerca. Resta «Scarica il mese» (tutto il mese,
// per Excel o il commercialista). Le righe dei clienti aprono la scheda. Solo lettura: incassi e spese si segnano come prima.
function vaiTransazioni(filtro) {
  S.trans = { mese: meseIso(), filtro, cerca: '' };
  S.schedaGestione = 'movimenti';
  disegnaSoldi();
}
function sezioneTransazioni() {
  const T = S.trans;
  if (!T.mese) T.mese = meseIso();
  const mesi = MESI_TRANS();
  const segmenti = h('div', { class: 'lite-segmenti trans-seg', role: 'group', 'aria-label': 'Cosa vedere' });
  const meseTasto = h('button', { type: 'button', class: 'trans-mese', 'aria-haspopup': 'listbox', title: 'Scegli il mese',
    onclick: (e) => {
      e.stopPropagation();
      apriPopover('mesi-trans', meseTasto, 'Mese', null, h('div', { class: 'rapido-scelte rapido-colonna trans-mesi', role: 'listbox' },
        mesi.map((m) => h('button', { type: 'button', role: 'option', class: 'rapido-persona' + (m === T.mese ? ' scelto' : ''), 'aria-selected': String(m === T.mese),
          onclick: () => { T.mese = m; chiudiRapido(); disegna(); } }, titoloMese(m)))));
    } });
  const scarica = h('button', { class: 'pulsante-quieto', type: 'button', title: 'Scarica tutti i dati del mese in un file per Excel o per il commercialista', onclick: () => {
    const D = datiTransazioni({ mese: T.mese, filtro: 'tutte', cerca: '' });
    const cella = (v) => { const t = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`; };
    const cifra = (c) => (c / 100).toFixed(2).replace('.', ',');
    const righe = [['Data', 'Cosa', 'Cliente o categoria', 'Entrata', 'Uscita'].map(cella).join(';')];
    for (const x of [...D.entrate, ...D.uscite].sort((p, q) => q.data.localeCompare(p.data))) {
      righe.push((x.segno > 0 ? [dataIntera(x.data), x.sotto, x.titolo, cifra(x.importo), ''] : [dataIntera(x.data), x.titolo, x.sotto, '', cifra(x.importo)]).map(cella).join(';'));
    }
    const blob = new Blob(['﻿' + righe.join('\n')], { type: 'text/csv;charset=utf-8' });
    const a = h('a', { href: URL.createObjectURL(blob), download: `movimenti-veniello-${T.mese}.csv` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  } }, 'Scarica i dati del mese');
  const cerca = h('input', { class: 'cerca trans-cerca', type: 'search', placeholder: 'Ricerca transazioni', 'aria-label': 'Ricerca transazioni', autocomplete: 'off', value: T.cerca,
    oninput: (e) => { T.cerca = e.target.value; disegna(); } });
  const totali = h('p', { class: 'trans-totali' });
  const programmate = h('div');
  const elenco = h('div', { class: 'trans-lista' });
  const titoletto = (t) => h('h3', { class: 'trans-titoletto' }, t);
  const riga = (x, tocca) => h(tocca ? 'button' : 'div', { class: 'trans-riga' + (tocca ? ' trans-tocca' : ''), ...(tocca ? { type: 'button', onclick: tocca, title: 'Apri la scheda' } : {}) },
    cerchioIcona(x.ic),
    h('span', { class: 'trans-n' }, h('b', null, x.titolo), h('span', null, x.sotto)),
    h('span', { class: 'trans-i' + (x.segno > 0 ? ' entr' : '') + (x.rosso ? ' ritardo' : '') }, x.testo));
  const importo = (x) => (x.segno > 0 ? '+ ' : '') + euroCent(x.importo);
  const apriCl = (c) => (c ? () => apriServizio(c, 'soldi') : null);
  function disegna() {
    segmenti.replaceChildren(...FILTRI_TRANS.map(([k, nome]) => h('button', { type: 'button', class: T.filtro === k ? 'scelto' : '', 'aria-pressed': String(T.filtro === k), onclick: () => { T.filtro = k; disegna(); } }, nome)));
    meseTasto.textContent = titoloMese(T.mese);
    meseTasto.hidden = T.filtro === 'crediti';
    scarica.hidden = T.filtro === 'crediti';
    const D = datiTransazioni(T);
    if (T.filtro === 'crediti') {
      totali.replaceChildren(...(D.dovuti.length ? ['Da incassare in tutto ', h('b', null, euro(somma(D.dovuti, daIncassare)))] : []));
      programmate.replaceChildren();
      elenco.replaceChildren(titoletto('Da incassare'), ...(D.crediti.length
        ? D.crediti.map((c) => riga({ ic: iconaCliente(c), titolo: c.cliente, sotto: statoPagamento(c).testo, testo: euro(daIncassare(c)), segno: 0, rosso: pagInRitardo(c) }, () => apriServizio(c, 'soldi')))
        : [h('p', { class: 'trans-vuoto' }, D.dovuti.length ? 'Nessun risultato.' : 'Nessun credito: tutti hanno pagato.')]));
      return;
    }
    const totE = somma(D.entrate, (x) => x.importo);
    const totU = somma(D.uscite, (x) => x.importo);
    const saldo = totE - totU;
    totali.replaceChildren('Entrate ', h('b', null, '+ ' + euroCent(totE)), ' · Spese ', h('b', null, euroCent(totU)),
      ' · P/L ', h('b', { class: saldo < 0 ? 'spesa' : null }, (saldo < 0 ? '− ' : '+ ') + euroCent(Math.abs(saldo))));
    programmate.replaceChildren(...(D.prog.length ? [titoletto('Programmate'),
      ...D.prog.map((x) => riga({ ...x, sotto: `${dataCorta(x.data)} · ${x.sotto}`, testo: importo(x) }, apriCl(x.cliente)))] : []));
    elenco.replaceChildren(titoletto(nomeSezioneMese(T.mese)), ...(D.righe.length
      ? D.righe.map((x) => riga({ ...x, sotto: `${dataCorta(x.data)}${x.sotto ? ' · ' + x.sotto : ''}`, testo: importo(x) }, apriCl(x.cliente)))
      : [h('p', { class: 'trans-vuoto' }, T.cerca.trim() ? 'Nessun risultato.' : 'Nessuna transazione in questo mese. Le entrate arrivano dagli incassi e dai mesi pagati dei clienti, le spese da «Aggiungi».')]));
  }
  disegna();
  return h('div', { class: 'blocco trans-pc' },
    h('div', { class: 'sezione-testa trans-testa' }, h('div', { class: 'titolo-piu' }, h('h2', null, 'Transazioni'), meseTasto), scarica),
    h('div', { class: 'trans-barra' }, segmenti, cerca),
    totali, programmate, elenco);
}

/* ---------- spese della società (solo persone; Claude non può) ---------- */
function sezioneSpese() {
  const prova = async (fn, msg) => { try { await fn(); avviso(msg); disegnaSoldi(); aggiornaPallinoAgenda(); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); } };
  const togli = (sp) => {
    if (!confirm(`Rimuovere la spesa «${sp.descrizione}» di ${euroCent(sp.centesimi)}?${sp.ricorrenza ? ' Sparisce anche da tutti i mesi passati: se l’hai solo disdetta usa «Disdici».' : ''}`)) return;
    prova(async () => { await api('/spese/' + sp.id, { method: 'DELETE', body: '{}' }); S.spese = S.spese.filter((x) => x.id !== sp.id); }, 'Rimossa');
  };
  const disdici = (sp, riattiva = false) => prova(async () => {
    const r = await api('/spese/' + sp.id, { method: 'PUT', body: JSON.stringify({ fine: riattiva ? '' : oggiIso() }) });
    S.spese = S.spese.map((x) => (x.id === r.id ? r : x));
  }, riattiva ? 'Riattivata' : 'Disdetta: da oggi non si conta più');
  const fisse = S.spese.filter((x) => x.ricorrenza);
  const singole = S.spese.filter((x) => !x.ricorrenza);
  const totale = somma(speseEffettive(), (x) => x.centesimi);
  const testa = (prima) => h('thead', null, h('tr', null, h('th', null, prima), h('th', null, 'Cosa'), h('th', null, 'Categoria'), h('th', { class: 'num' }, 'Importo'), h('th', null, '')));
  const tabFisse = fisse.length ? h('table', { class: 'tabella spese-tabella' }, testa('Prossimo rinnovo'),
    h('tbody', null, fisse.map((sp) => {
      const disdetta = sp.fine && sp.fine <= oggiIso();
      const pr = prossimoRinnovoSpesa(sp);
      return h('tr', { class: disdetta ? 'spesa-disdetta' : '' },
        h('td', null, disdetta ? `disdetta il ${dataCorta(sp.fine)}` : pr ? dataCorta(pr) : '—', h('div', { class: 'sotto' }, RICORRENZE[sp.ricorrenza] + ' dal ' + dataCorta(sp.data))),
        h('td', null, sp.descrizione, h('div', { class: 'sotto' }, sp.utente || '')),
        h('td', null, sp.categoria || '—'),
        h('td', { class: 'num spesa' }, '− ' + euroCent(sp.centesimi), h('div', { class: 'sotto' }, `pagata ${volteSpesa(sp, oggiIso()).length} ${volteSpesa(sp, oggiIso()).length === 1 ? 'volta' : 'volte'}`)),
        h('td', { class: 'spese-azioni' },
          h('button', { class: 'pulsante-quieto piccolo-pulsante', type: 'button', onclick: () => disdici(sp, disdetta) }, disdetta ? 'Riattiva' : 'Disdici'),
          h('button', { class: 'togli', type: 'button', 'aria-label': 'Rimuovi la spesa ' + sp.descrizione, title: 'Rimuovi', onclick: () => togli(sp) }, '×')));
    }))) : null;
  const tabSingole = singole.length ? h('table', { class: 'tabella spese-tabella' }, testa('Data'),
    h('tbody', null, singole.map((sp) => h('tr', null,
      h('td', null, dataCorta(sp.data)),
      h('td', null, sp.descrizione, h('div', { class: 'sotto' }, sp.utente || '')),
      h('td', null, sp.categoria || '—'),
      h('td', { class: 'num spesa' }, '− ' + euroCent(sp.centesimi)),
      h('td', null, h('button', { class: 'togli', type: 'button', 'aria-label': 'Rimuovi la spesa ' + sp.descrizione, title: 'Rimuovi', onclick: () => togli(sp) }, '×')))))) : null;
  return h('div', { class: 'blocco spese', style: 'margin-top:18px' },
    h('div', { class: 'sezione-testa' }, h('h2', null, 'Spese della società'), h('span', { class: 'piccolo' }, S.spese.length ? `totale fino a oggi − ${euroCent(totale)}` : '')),
    fisse.length ? h('h3', { class: 'spese-sotto' }, 'Spese ricorrenti') : null, tabFisse,
    singole.length ? h('h3', { class: 'spese-sotto' }, 'Spese singole') : null, tabSingole,
    S.spese.length ? null : h('p', { class: 'piccolo' }, 'Nessuna spesa segnata. Si aggiungono col pulsante «Aggiungi» in alto: per abbonamenti come Claude scegli «Ogni mese».'));
}

// Visite del sito (GoatCounter): in alto le totali dal lancio, poi l'ultima settimana completa col confronto.
function bloccoVisite() {
  const v = S.visite || [];
  const titolo = h('div', { class: 'sezione-testa' }, h('h2', null, 'Visite del sito'), h('span', { class: 'piccolo' }, 'veniellostudio.it · GoatCounter · si aggiorna ogni lunedì'));
  if (!v.length) return h('div', { class: 'blocco visite largo' }, titolo, h('p', { class: 'piccolo' }, 'In attesa del primo aggiornamento da GoatCounter.'));
  const oggi = new Date();
  const lun = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() - ((oggi.getDay() + 6) % 7));
  const inCorso = `${lun.getFullYear()}-${due(lun.getMonth() + 1)}-${due(lun.getDate())}`;
  const complete = v.filter((x) => x.settimana < inCorso);
  const ultima = complete.at(-1);
  const prima = complete.at(-2);
  const diff = (k) => {
    if (!ultima || !prima) return null;
    const d = ultima[k] - prima[k];
    return h('span', { class: 'delta ' + (d > 0 ? 'su' : d < 0 ? 'giu' : 'pari') }, d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '=');
  };
  const tot = (k) => somma(v, (x) => x[k]);
  const fineSett = (iso) => { const d = daIso(iso); d.setDate(d.getDate() + 6); return dataCorta(`${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`); };
  return [h('div', { class: 'blocco visite' }, titolo,
    torta([['Sito principale', tot('home'), TINTA.blu], ['Landing abbonamenti', tot('landing'), TINTA.oro], ['Altre pagine', Math.max(0, tot('totale') - tot('home') - tot('landing')), TINTA.grigio]].filter((x) => x[1] > 0),
      tot('totale').toLocaleString('it-IT'), 'visite dal lancio')),
  h('div', { class: 'blocco visite nel-tempo' }, h('div', { class: 'sezione-testa' }, h('h2', null, 'Settimana per settimana'), h('span', { class: 'piccolo' }, 'visite del sito')),
    ultima ? h('div', { class: 'visite-settimana' },
      h('div', { class: 'piccolo' }, `Settimana ${dataCorta(ultima.settimana)} – ${fineSett(ultima.settimana)}${prima ? ', rispetto alla settimana prima' : ''}`),
      h('div', { class: 'visite-numeri' },
        h('div', null, h('span', null, 'Sito principale'), h('b', null, ultima.home, diff('home'))),
        h('div', null, h('span', null, 'Landing abbonamenti'), h('b', null, ultima.landing, diff('landing'))),
        h('div', null, h('span', null, 'Tutto il sito'), h('b', null, ultima.totale, diff('totale'))))) : h('p', { class: 'piccolo' }, 'La prima settimana completa arriva lunedì.'),
    complete.length > 1 ? colonne(complete.slice(-8).map((x) => [dataCorta(x.settimana).slice(0, 5), [x.home, x.landing]]), ['Sito principale', 'Landing abbonamenti'], (n) => n, [TINTA.blu, TINTA.oro]) : null)];
}
// Instagram → sito (29/11, Luca): visite arrivate da Instagram e quante sono diventate un contatto (clic per scriverci).
function bloccoInstagram() {
  const v = S.visite || [];
  const titolo = h('div', { class: 'sezione-testa' }, h('h2', null, 'Da Instagram al sito'), h('span', { class: 'piccolo' }, 'Contatto = clic su un pulsante per scriverci (WhatsApp o pacchetti) · GoatCounter, ogni lunedì'));
  if (!v.some((x) => x.ig_visite || x.contatti)) return h('div', { class: 'blocco' }, titolo, h('p', { class: 'piccolo' }, 'In attesa del primo aggiornamento con i dati di Instagram.'));
  const tot = (k) => somma(v, (x) => x[k] || 0);
  const perc = (a, b) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('it-IT')}%` : '—');
  const oggi = new Date();
  const lun = new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() - ((oggi.getDay() + 6) % 7));
  const inCorso = `${lun.getFullYear()}-${due(lun.getMonth() + 1)}-${due(lun.getDate())}`;
  const complete = v.filter((x) => x.settimana < inCorso);
  const ultima = complete.at(-1);
  const prima = complete.at(-2);
  const diff = (k) => {
    if (!ultima || !prima) return null;
    const d = (ultima[k] || 0) - (prima[k] || 0);
    return h('span', { class: 'delta ' + (d > 0 ? 'su' : d < 0 ? 'giu' : 'pari') }, d > 0 ? `+${d}` : d < 0 ? `−${-d}` : '=');
  };
  const altri = tot('contatti') - tot('ig_contatti');
  const testa = (t) => h('div', { class: 'sezione-testa' }, h('h2', null, t), h('span', { class: 'piccolo' }, 'da Instagram · GoatCounter, ogni lunedì'));
  return [
    h('div', { class: 'blocco nel-tempo' }, testa('Visite da Instagram'),
      torta([['Instagram', tot('ig_visite'), TINTA.rosa], ['Altre parti', Math.max(0, tot('totale') - tot('ig_visite')), TINTA.blu]], tot('totale').toLocaleString('it-IT'), 'visite dal lancio'),
      ultima ? h('p', { class: 'nota' }, `Settimana dal ${dataCorta(ultima.settimana)}: `, h('b', null, ultima.ig_visite || 0), ultima.ig_visite === 1 ? ' visita da Instagram ' : ' visite da Instagram ', diff('ig_visite')) : null,
      complete.length > 1 ? colonne(complete.slice(-8).map((x) => [dataCorta(x.settimana).slice(0, 5), [x.ig_visite || 0, x.ig_contatti || 0]]), ['Visite da Instagram', 'Contatti'], (n) => n, [TINTA.rosa, TINTA.blu]) : null), // rosa e verde si confondono per i daltonici
    h('div', { class: 'blocco' }, h('div', { class: 'sezione-testa' }, h('h2', null, 'Contatti da Instagram'), h('span', { class: 'piccolo' }, 'contatto = clic per scriverci (WhatsApp o pacchetti)')),
      torta([['Instagram', tot('ig_contatti'), TINTA.rosa], ['Altre parti', altri, TINTA.blu]], tot('contatti'), 'contatti'),
      h('p', { class: 'nota' }, `Conversione da Instagram: `, h('b', null, perc(tot('ig_contatti'), tot('ig_visite'))), ` (un contatto ogni ${tot('ig_contatti') ? Math.round(tot('ig_visite') / tot('ig_contatti')) : '—'} visite) · sito in generale: ${perc(tot('contatti'), tot('totale'))}`),
      ultima ? h('p', { class: 'nota' }, `Settimana dal ${dataCorta(ultima.settimana)}: `, h('b', null, ultima.ig_contatti || 0), ultima.ig_contatti === 1 ? ' contatto da Instagram ' : ' contatti da Instagram ', diff('ig_contatti'), ` · conversione ${perc(ultima.ig_contatti || 0, ultima.ig_visite || 0)}`) : null),
  ];
}
// Grafici dei soldi, mostrati in fondo alle Statistiche
function graficiSoldi() {
  const a = attivi();
  const abbonati = a.filter(abbonamentoAttivo);
  const sintesi = h('div', { class: 'blocco' }, h('h2', null, 'In sintesi'),
    h('p', { class: 'nota' }, 'Da incassare = servizi non ancora pagati del tutto, più i mesi di abbonamento non spuntati (arretrati compresi).'),
    h('div', { class: 'numeri numeri-2' },
      h('div', null, h('span', null, 'Da incassare'), h('b', null, euro(somma(a, daIncassare)))),
      h('div', null, h('span', null, 'Pagamenti segnati'), h('b', null, euro(somma(S.clienti, incassato)))),
      h('div', null, h('span', null, 'Abbonamenti con mesi da incassare'), h('b', null, abbonati.filter((c) => mesiArretrati(c).length).length)),
      h('div', null, h('span', null, 'Spese totali'), h('b', { class: 'spesa' }, '− ' + euroCent(somma(speseEffettive(), (x) => x.centesimi))))));
  // Storico: contano anche gli archiviati. Abbonamenti = mesi pagati × canone.
  const compl = S.clienti.filter(completo);
  const valoreProgetto = (c) => (mensile(c) ? mesiPagati(c).length * (c.valore || 0) : c.valore || 0);
  const tipi = ['Servizio singolo', ...ABBONAMENTI, 'Abbonamento', 'Abbonamento + servizio'];
  const valTipo = tipi.map((t) => [t, somma(compl.filter((c) => gruppoAcquisto(c.acquistato) === t), valoreProgetto)]);
  const maxTipo = Math.max(1, ...valTipo.map((x) => x[1]));
  // Entrate mese per mese (ultimi 6): incassi registrati + abbonamenti col mese spuntato
  const NOMI_MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const oggi = new Date();
  const mesi = [5, 4, 3, 2, 1, 0].map((k) => new Date(oggi.getFullYear(), oggi.getMonth() - k, 1));
  const perMese = mesi.map((d) => {
    const m = meseIso(d);
    const inc = Math.round(somma(S.clienti, (c) => lista(c, 'incassi').filter((x) => (x.data || '').startsWith(m)).reduce((t, x) => t + (x.importo || 0), 0)) * 100) / 100;
    // un mese spuntato conta solo se quel mese per quel cliente non c'è già un incasso (niente doppio conteggio)
    const abb = somma(S.clienti.filter((c) => mesiPagati(c).length), (c) => (mesiPagati(c).includes(m) && !lista(c, 'incassi').some((x) => (x.data || '').startsWith(m)) ? c.valore || 0 : 0));
    const spe = somma(speseEffettive().filter((x) => x.data.startsWith(m)), (x) => x.centesimi) / 100;
    return [NOMI_MESI[d.getMonth()], [inc, abb, spe], nomeMese(m), m];
  });
  const breve = (v) => (v >= 1000 ? `${(v / 1000).toFixed(1).replace('.', ',').replace(',0', '')}k` : String(Math.round(v)));
  const totCompl = somma(compl, valoreProgetto);
  const meseConAnno = (m) => nomeMese(m) + (m.slice(0, 4) === String(new Date().getFullYear()) ? '' : ' ' + m.slice(0, 4));
  // Entrate mese per mese (Luca 06/12: era «un po' confusionario»): per mese una colonna Entrate (pagamenti + abbonamenti) e
  // una Spese; numeri solo sulle colonne non vuote; si parte dal primo mese con dei movimenti (al massimo gli ultimi 6);
  // sotto il mese quanto resta. Il dettaglio di pagamenti e abbonamenti passando col mouse.
  const primoMov = perMese.findIndex(([, v]) => v[0] + v[1] + v[2] > 0);
  const mesiVis = primoMov < 0 ? [] : perMese.slice(primoMov);
  const totVis = somma(mesiVis, ([, v]) => v[0] + v[1]);
  const speseVis = somma(mesiVis, ([, v]) => v[2]);
  const maxE = Math.max(1, ...mesiVis.flatMap(([, v]) => [v[0] + v[1], v[2]]));
  const colE = (val, colore, titolo) => h('div', { class: 'col', title: titolo }, val > 0 ? h('span', null, breve(val)) : null,
    h('i', { style: `height:${val > 0 ? Math.max(2, Math.round((val / maxE) * 100)) : 0}%;background:${colore}` }));
  // .nel-tempo (passo 11): sul computer i grafici nel tempo prendono tutta la riga, in fondo alla sezione; il telefono non cambia
  const entrate = h('div', { class: 'blocco nel-tempo' }, h('h2', null, 'Entrate mese per mese'), ...(mesiVis.length ? [
    h('p', { class: 'nota' }, `Da ${meseConAnno(mesiVis[0][3])} a oggi: entrate ${euro(totVis)}, spese ${euro(speseVis)}, resta ${euro(totVis - speseVis)}. Contano i pagamenti segnati (con la data) e i mesi degli abbonamenti spuntati.`),
    h('div', { class: 'colonne' }, mesiVis.map(([nome, v, lungo]) => {
      const e = Math.round((v[0] + v[1]) * 100) / 100;
      const r = e - v[2];
      return h('div', { class: 'gruppo-col' },
        h('div', { class: 'barre-col' }, colE(e, TINTA.blu, `Entrate di ${lungo}: ${euro(e)} (pagamenti ${euro(v[0])}, abbonamenti ${euro(v[1])})`), colE(v[2], TINTA.mattone, `Spese di ${lungo}: ${euro(v[2])}`)),
        h('div', { class: 'nome-col' }, nome, h('small', { class: 'ent-resta' + (r < 0 ? ' meno' : '') }, `resta ${r > 0 ? '+' : r < 0 ? '−' : ''}${breve(Math.abs(r))}`)));
    })),
    h('ul', { class: 'legenda in-riga' }, [[TINTA.blu, 'Entrate (pagamenti e abbonamenti)'], [TINTA.mattone, 'Spese']].map(([col, t]) => h('li', null, h('i', { style: `background:${col}` }), h('span', null, t)))),
  ] : [h('p', { class: 'nota' }, 'Si riempie quando segni i pagamenti e spunti i mesi degli abbonamenti.')]));

  // Spese per voce (Luca 06/12): da quando ci sono spese segnate; quelle fisse contano a ogni rinnovo
  const spe = speseEffettive();
  const perVoce = [...CATEGORIE_SPESA, ''].map((v) => [v || 'Senza voce', somma(spe.filter((x) => (x.categoria || '') === v), (x) => x.centesimi)]).filter((x) => x[1] > 0).sort((x, y) => y[1] - x[1]);
  const totSpe = somma(perVoce, (x) => x[1]);
  const primaSpesa = spe.map((x) => x.data).sort()[0];
  const spesePerVoce = h('div', { class: 'blocco' }, h('h2', null, 'Spese per voce'),
    h('p', { class: 'nota' }, perVoce.length ? `Da ${meseConAnno(primaSpesa.slice(0, 7))} a oggi: ${euroCent(totSpe)}. Le spese ricorrenti contano ogni volta che si rinnovano.` : 'Ancora nessuna spesa segnata.'),
    ...perVoce.map(([v, c]) => barra(v, c, perVoce[0][1], `${euroCent(c)} · ${pct(c / totSpe)}`, false, TINTA.mattone)));

  // Entrate per tipo di lavoro (Luca 06/12): tutti i pagamenti segnati (anche senza data) e i mesi di abbonamento spuntati
  // senza un pagamento in quel mese (come le entrate del mese), per il primo tipo del servizio
  const entrataServizio = (c) => {
    const inc = lista(c, 'incassi');
    return somma(inc, (x) => x.importo || 0) + (c.valore ? mesiPagati(c).filter((m) => !inc.some((x) => (x.data || '').startsWith(m))).length * c.valore : 0);
  };
  const perTipoEnt = new Map();
  for (const c of S.clienti) { const e = entrataServizio(c); if (e > 0) { const t = tipoBreve(c) || 'Senza tipo'; perTipoEnt.set(t, (perTipoEnt.get(t) || 0) + e); } }
  const listaTipoEnt = [...perTipoEnt.entries()].map(([t, v]) => [t, Math.round(v * 100) / 100]).sort((x, y) => y[1] - x[1]);
  const totTipoEnt = somma(listaTipoEnt, (x) => x[1]);
  const entratePerTipo = h('div', { class: 'blocco' }, h('h2', null, 'Entrate per tipo di lavoro'),
    h('p', { class: 'nota' }, listaTipoEnt.length ? `Pagamenti segnati (anche senza data) e mesi degli abbonamenti spuntati: ${euro(totTipoEnt)}. Un lavoro con più tipi conta nel primo («Sito + 2 reel» = Sito).${perTipoEnt.has('Senza tipo') ? ' «Senza tipo» = pagamenti di servizi senza un tipo riconoscibile (es. «Entrate generali»).' : ''}` : 'Ancora nessun pagamento segnato.'),
    ...listaTipoEnt.map(([t, v]) => barra(t, v, listaTipoEnt[0][1], `${euro(v)} · ${pct(v / totTipoEnt)}`, false, TINTA.blu)));

  // Commissioni (Luca 06/12): quello che trattengono Luca America, Gordo, Giuseppe… sui clienti che ci portano. Si segnano come
  // spese con la voce «Commissioni» (a chi, per quale cliente) e il pagamento del cliente si segna intero. Qui: quanto va in
  // commissioni mese per mese e quanto pesa sulle entrate di quel mese, e quanto a ognuno.
  const comm = spe.filter((x) => x.categoria === 'Commissioni');
  const chiDi = (x) => (x.a_chi || '').trim().replace(/\s+/g, ' ') || 'Non segnato';
  const totComm = somma(comm, (x) => x.centesimi) / 100;
  const commMese = (m) => somma(comm.filter((x) => x.data.startsWith(m)), (x) => x.centesimi) / 100;
  const totCommVis = somma(mesiVis, (x) => commMese(x[3]));
  // per persona: i nomi si raggruppano senza badare a maiuscole e spazi; si mostra la prima scrittura
  const chiave = (x) => chiDi(x).toLowerCase();
  const perChi = [...new Map(comm.map((x) => [chiave(x), chiDi(x)])).entries()].map(([k, nome]) => [nome, somma(comm.filter((x) => chiave(x) === k), (x) => x.centesimi) / 100]).sort((x, y) => y[1] - x[1]);
  const commissioni = h('div', { class: 'blocco' }, h('h2', null, 'Commissioni'), ...(comm.length ? [
    h('p', { class: 'nota' }, `Quello che trattiene chi ci porta i clienti: ${euro(totComm)} in tutto${totVis ? `; da ${meseConAnno(mesiVis[0][3])} a oggi il ${pct(totCommVis / totVis)} delle entrate` : ''}.`),
    h('div', { class: 'numeri numeri-2 comm-mesi' }, mesiVis.map(([, v, lungo, m]) => { const e = v[0] + v[1]; const c = commMese(m); return h('div', null, h('span', null, maiuscola(lungo)), h('b', null, euro(c)), h('small', null, e ? `${pct(c / e)} delle entrate` : 'nessuna entrata')); })),
    ...perChi.map(([k, v]) => barra(k, v, perChi[0][1], `${euro(v)} · ${pct(v / totComm)}`, false, TINTA.mattone)),
  ] : [h('p', { class: 'nota' }, 'Ancora nessuna commissione segnata. Si segnano in Conti → Aggiungi → Spesa, voce «Commissioni»: a chi, per quale cliente e quanto ha trattenuto. Il pagamento del cliente si segna intero.')]));
  const mrr = somma(abbonati, (c) => c.valore || 0);
  const arretrati = somma(abbonati, (c) => mesiArretrati(c).length * (c.valore || 0));
  const ricorrenti = h('div', { class: 'blocco' }, h('h2', null, 'Entrate ricorrenti'),
    h('p', { class: 'nota' }, 'Abbonamenti attivi: quanto entra ogni mese se tutti pagano.'),
    h('div', { class: 'numeri numeri-2' },
      h('div', null, h('span', null, 'Al mese'), h('b', null, euro(mrr))),
      h('div', null, h('span', null, 'All\'anno'), h('b', null, euro(mrr * 12))),
      h('div', null, h('span', null, 'Abbonati attivi'), h('b', null, abbonati.length)),
      h('div', null, h('span', null, 'Arretrati da chiedere'), h('b', { class: arretrati ? 'spesa' : '' }, euro(arretrati)))),
    abbonati.length ? h('div', { style: 'margin-top:12px' }, abbonati.sort((x, y) => (y.valore || 0) - (x.valore || 0)).map((c, k) => barra(c.cliente, c.valore || 0, Math.max(1, ...abbonati.map((x) => x.valore || 0)), euro(c.valore || 0) + '/mese', k === 0))) : null);
  return [
    sintesi,
    h('div', { class: 'blocco' }, h('h2', null, 'Valore dei progetti completi'),
      h('p', { class: 'nota' }, `${compl.length === 1 ? '1 progetto completo (consegnato o chiuso e pagato)' : `${compl.length} progetti completi (consegnati o chiusi e pagati)`}: ${euro(totCompl)}, in media ${euro(compl.length ? Math.round(totCompl / compl.length) : 0)}.`),
      valTipo.map(([t, v], k) => barra(t, v, maxTipo, euro(v), k === 0))),
    entrate,
    ricorrenti,
    spesePerVoce,
    entratePerTipo,
    commissioni,
  ];
}

function selezione(nome, valori, corrente, vuoto = '—', etichette = null) {
  return h('select', { name: nome }, h('option', { value: '' }, vuoto),
    valori.map((v) => h('option', { value: v, selected: v === corrente }, etichette ? etichette[v] : v)));
}

// Sito o pagina pubblica che gestiamo (Luca 02/12): si apre in un'altra scheda. Si mostra solo se è un indirizzo http/https.
const linkSicuro = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
function linkCorto(u) {
  try { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname + x.search).replace(/\/$/, ''); } catch { return u; }
}
function apriLink(u, classe, testo = '') {
  const a = h('a', { class: classe, href: u, target: '_blank', rel: 'noopener noreferrer', title: 'Apri ' + linkCorto(u), 'aria-label': 'Apri ' + linkCorto(u) + ' in un\'altra scheda', onclick: (e) => e.stopPropagation() });
  a.innerHTML = '<svg class="icona" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" focusable="false"><path d="M13.5 4.5h6v6"/><path d="M19.5 4.5 11 13"/><path d="M17.5 13.5v4.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V8A1.5 1.5 0 0 1 6 6.5h4.5"/></svg>';
  if (testo) a.append(testo);
  return a;
}
/* ---------- statistiche (grafici disegnati a mano, niente librerie) ---------- */
// Colori dei grafici (Luca 06/12, palette «Oceano», da Fiery Ocean e Summer Ocean Breeze di coolors.co; prima c'erano tinte
// fluo). Portati nella fascia giusta per il fondo scuro e controllati con lo script del metodo dataviz sul fondo delle schede
// (#1A1913): ognuno si legge (≥ 3:1) e i colori che stanno vicini si distinguono anche per i daltonici. Ruoli fissi, uguali in
// tutti i grafici: blu = in corso / nuovi / entrate; verde = completi / vendite; oro = abbonati / abbonamenti; mattone =
// spese e commissioni; rosa = prova e altri tipi; grigio = altri / rifiutati / fermi (non è una serie). Niente arancione: è di Claude.
// grigio: 2,5:1 sul fondo (sotto 3:1 apposta, è «il resto»: accanto ci sono sempre i numeri); mai vicino al mattone
const TINTA = { blu: '#2b7caa', verde: '#40a78a', oro: '#be8700', mattone: '#bc4749', rosa: '#bf5b76', grigio: '#5b5851' };
const COLORI = [TINTA.blu, TINTA.verde, TINTA.oro, TINTA.rosa, TINTA.mattone, TINTA.grigio];
// stati: lo stesso gruppo dei pallini (tocca a noi, al cliente, prova, finiti); Consegnato e Chiuso in verde, Fermo in grigio
const COLORE_GRAFICO_STATO = { noi1: TINTA.blu, noi2: TINTA.blu, noi3: TINTA.blu, cli1: TINTA.oro, cli3: TINTA.oro, antep: TINTA.rosa, fine1: TINTA.verde, fine2: TINTA.verde, fine3: TINTA.grigio };
const coloreStato = (st) => COLORE_GRAFICO_STATO[COLORE_STATO[st]] || TINTA.grigio;
const pct = (x) => `${Math.round(x * 100)}%`;
const somma = (l, f) => l.reduce((s, c) => s + f(c), 0);

function barra(etichetta, valore, massimo, testo, prima = false, colore = null) {
  return h('div', { class: 'riga-barra' + (prima ? ' prima' : '') }, h('span', { class: 'et', title: etichetta }, etichetta),
    h('span', { class: 'pista' }, h('i', { style: `width:${massimo ? Math.round((valore / massimo) * 100) : 0}%${colore ? `;background:${colore}` : ''}` })),
    h('span', { class: 'val' }, testo ?? valore));
}

// Torta ad anello: parti = [[nome, numero]], al centro il totale o un testo
function torta(parti, centro, sotto) {
  const tot = parti.reduce((s, x) => s + x[1], 0);
  let da = 0;
  // tra una fetta e l'altra un filo del fondo della scheda (al posto dei bordi), se le fette sono più di una
  const piene = parti.filter((x) => x[1] > 0).length;
  const fette = parti.map(([, n], k) => {
    const a = tot ? (n / tot) * 360 : 0;
    const col = parti[k][2] || COLORI[k % COLORI.length];
    const stacco = piene > 1 && a > 3 ? 1.5 : 0;
    const f = stacco ? `${col} ${da}deg ${da + a - stacco}deg, var(--carta) ${da + a - stacco}deg ${da + a}deg` : `${col} ${da}deg ${da + a}deg`;
    da += a;
    return f;
  });
  const sfondo = tot ? `conic-gradient(${fette.join(', ')})` : 'var(--sopra)';
  return h('div', { class: 'torta-riga' },
    h('div', { class: 'torta', style: `background:${sfondo}`, role: 'img', 'aria-label': parti.map(([t, n]) => `${t}: ${n}`).join(', ') },
      h('div', { class: 'buco' }, h('b', null, centro ?? tot), sotto ? h('span', null, sotto) : null)),
    h('ul', { class: 'legenda' }, parti.map(([t, n], k) => h('li', null,
      h('i', { style: `background:${parti[k][2] || COLORI[k % COLORI.length]}` }), h('span', null, t),
      h('b', null, n), h('small', null, tot ? pct(n / tot) : '')))));
}

// Istogramma a colonne: gruppi = [[nome, [n1, n2, ...]]], serie = nomi delle colonne di ogni gruppo
function colonne(gruppi, serie, formato = (v) => v, colori = COLORI) {
  const max = Math.max(1, ...gruppi.flatMap(([, v]) => v));
  return h('div', null,
    h('div', { class: 'colonne' }, gruppi.map(([nome, valori]) => h('div', { class: 'gruppo-col' },
      h('div', { class: 'barre-col' }, valori.map((v, k) => h('div', { class: 'col', title: `${serie[k]}: ${formato(v)}` },
        h('span', null, formato(v)), h('i', { style: `height:${Math.max(2, Math.round((v / max) * 100))}%;background:${colori[k % colori.length]}` })))),
      h('div', { class: 'nome-col' }, nome)))),
    h('ul', { class: 'legenda in-riga' }, serie.map((t, k) => h('li', null, h('i', { style: `background:${colori[k % colori.length]}` }), h('span', null, t)))));
}

function disegnaStatistiche() {
  const a = attivi();
  const compl = a.filter(completo);

  // Abbonati: abbonamento attivo (non sono mai «completi»); ogni cliente conta in una sola fetta.
  const abbonati = a.filter((c) => abbonamentoAttivo(c) && !completo(c)).length;
  const inCorso = a.filter((c) => IN_CORSO.includes(c.stato) && !completo(c) && !abbonamentoAttivo(c)).length;
  const riepilogo = h('div', { class: 'blocco' }, h('h2', null, 'Come stanno i clienti'),
    h('p', { class: 'nota' }, 'Completo = consegnato o chiuso e pagato. Abbonati = abbonamento attivo.'),
    // ordine: completi e abbonati non stanno vicini (verde e oro sono la coppia che si confonde di più per i daltonici)
    torta([['Completi', compl.length, TINTA.verde], ['In corso (demo, lavorazione, attesa)', inCorso, TINTA.blu], ['Abbonati', abbonati, TINTA.oro], ['Altri (contatti, preventivi, fermi, consegnati da pagare)', a.length - compl.length - abbonati - inCorso, TINTA.grigio]], a.length, 'clienti'));

  const tutti = S.clienti; // per i numeri storici contano anche gli archiviati
  const comprati = tutti.filter((c) => COMPRATO.includes(c.acquistato));
  // tre fette (06/12, colori per ruolo): i vari abbonamenti insieme, in oro come «Abbonati»
  const GRUPPI_ACQUISTO = [['Servizio singolo', (v) => v === 'Servizio singolo', TINTA.blu], ['Abbonamento', (v) => /^Abbonamento/.test(v) && !/ \+ servizio$/.test(v), TINTA.oro], ['Abbonamento + servizio', (v) => / \+ servizio$/.test(v), TINTA.rosa]];
  const perTipo = h('div', { class: 'blocco' }, h('h2', null, 'Cosa comprano'), h('p', { class: 'nota' }, 'Tutti i clienti che hanno comprato'),
    torta(GRUPPI_ACQUISTO.map(([t, f, col]) => [t, comprati.filter((c) => f(c.acquistato || '')).length, col]).filter((x) => x[1] > 0), comprati.length, 'hanno comprato'));

  const perPersona = h('div', { class: 'blocco' }, h('h2', null, 'Per persona'), h('p', { class: 'nota' }, 'Uno stesso progetto conta per ognuno dei responsabili'),
    h('table', { class: 'mini' }, h('tr', null, h('th', null, 'Chi'), h('th', null, 'In corso'), h('th', null, 'Completi'), h('th', null, 'In scadenza')),
      Object.entries(PERSONE).map(([l, nome]) => {
        const sue = a.filter((c) => haLettera(c, l));
        return h('tr', null, h('td', null, nome),
          h('td', null, sue.filter((c) => IN_CORSO.includes(c.stato)).length),
          h('td', null, sue.filter(completo).length),
          h('td', null, a.filter((c) => daFare(c) && mio(c, l)).length));
      })));

  const conFonte = [...FONTI, ''].map((fo) => {
    const l = tutti.filter((c) => (c.fonte || '') === fo);
    return [fo || 'Sconosciuto', l.length, l.filter((c) => COMPRATO.includes(c.acquistato)).length];
  }).filter((x) => x[1] > 0);
  const maxFonte = Math.max(1, ...conFonte.map((x) => x[1]));
  const fonti = h('div', { class: 'blocco' }, h('h2', null, 'Da dove arrivano i clienti'), h('p', { class: 'nota' }, 'Si compila nella scheda, campo «Da dove arriva». Accanto: quanti hanno comprato e la percentuale.'),
    conFonte.map(([nome, n, comp], k) => barra(nome, n, maxFonte, `${n} · ${comp} ${comp === 1 ? 'compra' : 'comprano'} (${pct(n ? comp / n : 0)})`, k === 0 && nome !== 'Sconosciuto')));

  const conteggi = STATI.map((st) => [st, a.filter((c) => c.stato === st).length]);
  conteggi.push(['Nessuno stato', a.filter((c) => !c.stato).length]);
  const max = Math.max(1, ...conteggi.map((x) => x[1]));
  const percorso = h('div', { class: 'blocco' }, h('h2', null, 'Percorso dei clienti'), h('p', { class: 'nota' }, 'Quanti clienti ci sono in ogni stato'),
    conteggi.map(([st, n]) => barra(statoDetto(st), n, max, n, false, coloreStato(st))));

  const conServizio = a.filter((c) => c.servizio.trim());
  const temi = TEMI.map(([nome, re]) => [nome, conServizio.filter((c) => re.test(c.servizio)).length]).sort((x, y) => y[1] - x[1]);
  const cosa = h('div', { class: 'blocco' }, h('h2', null, 'Cosa chiedono i clienti'), h('p', { class: 'nota' }, `Su ${conServizio.length} richieste. Una richiesta può contare in più voci.`),
    temi.map(([nome, n], k) => barra(nome, n, conServizio.length || 1, pct(conServizio.length ? n / conServizio.length : 0), k === 0)));

  const rifiutati = tutti.filter((c) => c.acquistato === 'Rifiutato').length;
  const giri = tutti.map((c) => lista(c, 'anteprime').length).filter((n) => n > 0);
  const rifiuti = h('div', { class: 'blocco' }, h('h2', null, 'Anteprime e rifiuti'),
    h('p', { class: 'nota' }, 'Tra chi ha deciso: ha comprato o ha detto no (Rifiutato, su Acquistato). Anteprime per cliente in media: ' +
      (giri.length ? (giri.reduce((x, n) => x + n, 0) / giri.length).toFixed(1).replace('.', ',') : '—') + '.'),
    torta([['Hanno comprato', comprati.length, TINTA.verde], ['Rifiutato', rifiutati, TINTA.grigio]], pct(comprati.length + rifiutati ? comprati.length / (comprati.length + rifiutati) : 0), 'comprano'));

  // Soldi possibili: preventivi e prove non ancora venduti, per stato
  const STATI_APERTI = ['Contatto', 'Preventivo da mandare', 'Preventivo mandato', 'Anteprima / prova'];
  const aperti = a.filter((c) => STATI_APERTI.includes(c.stato) && !COMPRATO.includes(c.acquistato) && c.acquistato !== 'Rifiutato');
  const perAperto = STATI_APERTI.map((st) => { const l = aperti.filter((c) => c.stato === st); return [st, somma(l, (c) => c.valore || 0), l.length]; });
  const maxAperto = Math.max(1, ...perAperto.map((x) => x[1]));
  const pipeline = h('div', { class: 'blocco' }, h('h2', null, 'Entrate possibili (non ancora vendute)'),
    h('p', { class: 'nota' }, `Valore dei preventivi e delle demo ancora aperti: ${euro(somma(perAperto, (x) => x[1]))} su ${aperti.length} ${aperti.length === 1 ? 'cliente' : 'clienti'}. Chi non ha l’importo scritto conta 0.`),
    perAperto.map(([st, v, n]) => barra(`${statoDetto(st)} (${n})`, v, maxAperto, euro(v), false, coloreStato(st))));

  // Nuovi clienti e vendite, mese per mese (ultimi 6)
  const NOMI_M = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
  const oggiS = new Date();
  const primaVendita = (c) => [lista(c, 'incassi').map((x) => (x.data || '').slice(0, 7)), mesiPagati(c)].flat().filter(Boolean).sort()[0] || '';
  const nuoviMese = [5, 4, 3, 2, 1, 0].map((k) => new Date(oggiS.getFullYear(), oggiS.getMonth() - k, 1)).map((d) => {
    const m = meseIso(d);
    return [NOMI_M[d.getMonth()], [tutti.filter((c) => (c.data_richiesta || '').startsWith(m)).length, tutti.filter((c) => primaVendita(c) === m).length]];
  });
  const nuovi = h('div', { class: 'blocco nel-tempo' }, h('h2', null, 'Nuovi clienti e vendite'),
    h('p', { class: 'nota' }, 'Ultimi 6 mesi. Nuovi = data della richiesta nel mese. Vendite = primo incasso o primo mese pagato nel mese.'),
    colonne(nuoviMese, ['Nuovi clienti', 'Vendite'], (n) => n, [TINTA.blu, TINTA.verde]));

  // Prezzo medio per tipo di lavoro (Luca 06/12): servizi comprati con il prezzo scritto, per il loro primo tipo; gli
  // abbonamenti a parte, con il canone al mese
  const conPrezzo = comprati.filter((c) => !mensile(c) && c.valore > 0);
  const tipoDi = (c) => tipoBreve(c) || 'Senza tipo';
  const perTipoPrezzo = [...new Set(conPrezzo.map(tipoDi))].map((t) => { const l = conPrezzo.filter((c) => tipoDi(c) === t); return [t, Math.round(somma(l, (c) => c.valore) / l.length), l.length]; }).sort((x, y) => y[1] - x[1]);
  const abbPrezzo = comprati.filter((c) => mensile(c) && c.valore > 0);
  const prezzi = h('div', { class: 'blocco' }, h('h2', null, 'Prezzo medio per tipo di lavoro'),
    h('p', { class: 'nota' }, `Servizi comprati con l’importo scritto: ${conPrezzo.length}. Un lavoro con più tipi conta nel primo («Sito + 2 reel» = Sito).${abbPrezzo.length ? ` Abbonamenti: ${euro(Math.round(somma(abbPrezzo, (c) => c.valore) / abbPrezzo.length))} al mese in media (${abbPrezzo.length}).` : ''}`),
    perTipoPrezzo.length ? perTipoPrezzo.map(([t, v, n]) => barra(`${t} (${n})`, v, perTipoPrezzo[0][1], euro(v), false, TINTA.blu)) : h('p', { class: 'nota' }, 'Ancora nessun importo scritto.'));

  const [sintesi, valoreCompleti, entrate, ricorrenti, spesePerVoce, entratePerTipo, commissioni] = graficiSoldi();
  // Statistiche come le altre sezioni (Luca 10/12, «sì rifai le statistiche»): le quattro parti sono viste da scegliere in alto
  // («Sito · Clienti · Servizi · Conti»; sul computer nella testata come in Clienti e Conti, sul telefono in una fila sopra la
  // pagina, perché accanto al titolo non c'è posto). Prima erano una pagina sola, lunga, con quattro titoli.
  const parti = { sito: () => [bloccoVisite(), bloccoInstagram()], clienti: () => [riepilogo, percorso, fonti, rifiuti, nuovi, perPersona],
    servizi: () => [perTipo, cosa, pipeline, prezzi, valoreCompleti], conti: () => [sintesi, ricorrenti, entrate, commissioni, spesePerVoce, entratePerTipo] };
  const v = vistaStat();
  const fila = lite() ? h('div', { class: 'stat-seg', role: 'group', 'aria-label': 'Cosa vedere' }, VISTE_STAT.map(([k, nome, titolo]) => h('button', {
    type: 'button', class: v === k ? 'scelto' : '', 'aria-pressed': String(v === k), title: titolo, onclick: () => scegliVistaStat(k) }, nome))) : null;
  $('#vista-statistiche').replaceChildren(...[fila, h('section', { class: 'stat-sezione' }, h('div', { class: 'stat-griglia' }, ...parti[v]()))].filter(Boolean));
  disegnaTestataPc();
}
// le viste di Statistiche: [chiave, nome, cosa c'è dentro (riga grigia della testata e nome passando col mouse)]
const VISTE_STAT = [['sito', 'Sito', 'Visite del sito e contatti da Instagram'], ['clienti', 'Clienti', 'Stato, provenienza e responsabili'],
  ['servizi', 'Servizi', 'Cosa comprano e chiedono, prezzi'], ['conti', 'Conti', 'Entrate, spese e abbonamenti']];
const vistaStat = () => (VISTE_STAT.some(([k]) => k === S.vistaStat) ? S.vistaStat : VISTE_STAT[0][0]);
function scegliVistaStat(k) {
  if (vistaStat() === k) return;
  S.vistaStat = k;
  try { localStorage.setItem('statistiche-vista', k); } catch { /* anteprima senza memoria */ }
  disegnaStatistiche();
  if (lite()) disegnaLiteTesta();
  scrollTo(0, 0);
}

/* ---------- messaggi WhatsApp (controlli di Claude) ----------
   07/12 (piano PC 2, passo 12, decisione 5 di Luca): la pagina Messaggi non c'è più, né sul telefono (05/12) né sul
   computer. Restano i dati di /api/messaggi (carica): l'avviso «il controllo di WhatsApp non gira» in cima a Clienti, e
   il controllo di WhatsApp continua ad aggiornare «Ultimo messaggio» e a far nascere le task «rispondere a …».
   Il codice qui sotto (segnaLetti, contestoChat…) serve solo alla vecchia Novità del telefono, spenta dal 05/12. */
async function segnaLetti(corpo) {
  try {
    await api('/messaggi/letti', { method: 'POST', body: JSON.stringify(corpo) });
    const valore = corpo.letto === false ? 0 : 1;
    for (const m of S.messaggi) if (corpo.tutti || corpo.ids.includes(m.id)) { m.letto = valore; if (!valore) L.lettiOra.delete(m.id); }
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
}

// Ultimi messaggi della chat salvati col riassunto (testo ripulito). Vuoto per i messaggi più vecchi di 30 giorni.
// Emoji (Luca 29/11): non si trascrivono. Un messaggio fatto solo di emoji che vogliono dire qualcosa
// (una reazione) diventa una parola: pollice su = «Ok», pollice giù = «No», cuore = «Piace», mani giunte = «Grazie».
// Dentro una frase le emoji si tolgono e basta.
const EMOJI_PAROLE = [
  [/👍|👌|✅|✔|☑|🤝|🆗/u, 'Ok'],
  [/👎|❌|✖|🚫/u, 'No'],
  [/❤|♥|💙|💚|💛|💜|🧡|🖤|🤍|🤎|💕|💖|💗|💓|💞|😍|🥰|😻|🔥|👏|💯/u, 'Piace'],
  [/🙏/u, 'Grazie'],
];
function paroleAlPostoDiEmoji(t) {
  const s = String(t || '');
  const senza = s.replace(/[\u{1F3FB}-\u{1F3FF}\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}\u{1F1E6}-\u{1F1FF}]/gu, '')
    .replace(/\p{Extended_Pictographic}/gu, '')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (/[\p{L}\p{N}]/u.test(senza)) return senza;
  const reazione = EMOJI_PAROLE.find(([r]) => r.test(s));
  return reazione ? reazione[1] : '';
}

// Nei riassunti (frasi di Haiku) l'emoji che vuole dire qualcosa resta come parola tra virgolette:
// «ha risposto con un 👍» → «ha risposto con un «ok»»; le altre si tolgono.
function emojiNelRiassunto(t) {
  let s = String(t || '');
  for (const [r, p] of EMOJI_PAROLE) s = s.replace(new RegExp(r.source, 'gu'), ` «${p.toLowerCase()}» `);
  return paroleAlPostoDiEmoji(s).replace(/(«\p{L}+»)(?:\s*\1)+/gu, '$1');
}
// Messaggi mostrati nel gestionale (Luca 29/11): via saluti, chiusure e «raga», resta il contenuto.
// «Buongiorno raga, vi facciamo il prezzo…» → «Vi facciamo il prezzo…»; «Ciao!» da solo sparisce; «Grazie mille!» da solo → «Grazie».
const SALUTI = 'ciao+|buongiorno|buon\\s?giorno|buonasera|buona\\s?sera|buon\\s?pomeriggio|salve|hey|ehi|ehil[aà]|hola|hello|hi';
const SOLO_SALUTO = new RegExp(`^(?:${SALUTI})\\b(?:\\s+[\\p{L}'’]+){0,3}\\s*[,.!:;]*$`, 'iu');
const SALUTO_INIZIO = new RegExp(`^(?:${SALUTI})\\b(?:\\s+[\\p{L}'’]+){0,3}\\s*[,.!:;]+\\s*`, 'iu');
const RAGA_INIZIO = /^(?:raga|ragà|ragazzi|ragazze)\b\s*[,.!:;]*\s*/iu;
const CHIUSURA = /(?:[\s,.;:!]+|^)(?:grazie(?:\s+(?:mille|ancora|tante|a\s+voi|a\s+te))?|a\s+presto|a\s+dopo|buona\s+(?:giornata|serata|domenica|notte)|buon\s+(?:lavoro|weekend|fine\s+settimana)|un\s+saluto|cordiali\s+saluti|un\s+abbraccio|ciao(?:\s+ciao)?|ci\s+sentiamo(?:\s+(?:dopo|pi[uù]\s+tardi))?)[\s,.;:!]*$/iu;
function senzaSaluti(t) {
  const prima = String(t || '').trim();
  if (!prima || SOLO_SALUTO.test(prima)) return '';
  let s = prima.replace(SALUTO_INIZIO, '').replace(RAGA_INIZIO, '');
  for (let i = 0; i < 3 && CHIUSURA.test(s); i++) s = s.replace(CHIUSURA, '');
  s = s.trim().replace(/[,;:]+$/, '');
  if (!s) return /grazie/i.test(prima) ? 'Grazie' : '';
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function contestoDi(m) {
  let v;
  try { v = JSON.parse(m.contesto || '[]'); } catch { return []; }
  if (!Array.isArray(v)) return [];
  return v.map((x) => ({ ...x, testo: senzaSaluti(paroleAlPostoDiEmoji(x.testo)) })).filter((x) => x.testo);
}
// Riassunto diviso per chi parla (Luca 03/12): una riga «Vs: …» e una «C: …», senza «ha scritto».
// I riassunti nuovi arrivano già così; quelli vecchi («C. chiede…», «Vs ha scritto…») si dividono qui.
const INIZIO_CHI = /(?:^|(?<=[.;!?]\s+))(Vs|C\.?)(?=[\s:(])(?:\s*\([^)]{0,40}\))?\s*(?:ha\s+scritto\s*(?:che\s+)?:?|:)?\s*/g;
function pezziRiassunto(testo) {
  const t = String(testo || '').trim();
  const tagli = [...t.matchAll(INIZIO_CHI)];
  const maiuscola = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  if (!tagli.length) return t ? [{ chi: '', testo: t }] : [];
  const pezzi = [];
  if (tagli[0].index > 0) pezzi.push({ chi: '', testo: t.slice(0, tagli[0].index).trim() });
  tagli.forEach((x, i) => {
    const pezzo = t.slice(x.index + x[0].length, i + 1 < tagli.length ? tagli[i + 1].index : t.length).trim().replace(/\s*[;,:]+$/, '.');
    if (pezzo) pezzi.push({ chi: x[1] === 'Vs' ? 'Vs' : 'C', testo: maiuscola(pezzo) });
  });
  // una riga per chi parla: prima Vs, poi C (le frasi dello stesso si uniscono)
  const unisci = (chi) => pezzi.filter((p) => p.chi === chi).map((p) => p.testo).join(' ');
  return [['', unisci('')], ['Vs', unisci('Vs')], ['C', unisci('C')]].filter(([, x]) => x).map(([chi, x]) => ({ chi, testo: x }));
}

function contestoChat(m, c) {
  const lista = contestoDi(m);
  if (!lista.length) return h('p', { class: 'piccolo' }, 'Gli ultimi messaggi della chat compaiono per i messaggi arrivati dal 28/11 e restano 30 giorni.');
  return h('div', { class: 'msg-contesto' },
    // il titolo c'è solo sul telefono (sul computer stava nella carta di Messaggi, tolta il 07/12)
    lite() ? h('div', { class: 'msg-contesto-titolo' }, 'Cronologia della chat', h('span', null, 'numeri, email e link rimossi')) : null,
    lista.map((x) => h('div', { class: 'msg-bolla ' + (x.da === 'noi' ? 'noi' : 'cliente') },
      h('span', { class: 'msg-bolla-testa' }, (x.da === 'noi' ? 'Veniello' : 'Cliente') + (x.quando ? ` · ${dataCorta(x.quando.slice(0, 10))} ${x.quando.slice(11, 16)}` : '')),
      h('span', { class: 'msg-bolla-testo' }, x.testo || '—'))));
}

/* ---------- copia di sicurezza ---------- */
function scaricaCopia() {
  const cella = (v) => { const t = String(v ?? ''); return `"${(/^[=+\-@\t\r]/.test(t) ? "'" + t : t).replace(/"/g, '""')}"`; };
  const righe = [CAMPI.map((k) => NOMI_CAMPO[k]).map(cella).join(',')];
  for (const c of S.clienti) righe.push(CAMPI.map((k) => cella(c[k])).join(','));
  const blob = new Blob(['﻿' + righe.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = h('a', { href: URL.createObjectURL(blob), download: `clienti-veniello-${oggiIso()}.csv` });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  avviso('Copia scaricata');
}

/* ---------- avvio ---------- */
const TITOLI_VISTA = { dafare: 'Da fare', clienti: 'Clienti', statistiche: 'Statistiche', soldi: 'Conti' };
function mostraVista(v) {
  // 07/12 (passo 12): Messaggi non c'è più; una sezione che non esiste (es. «messaggi» rimasto da prima) apre Da fare
  if (!TITOLI_VISTA[v]) v = 'dafare';
  if (v === 'soldi' && S.vista !== 'soldi') S.schedaGestione = 'conti'; // Conti si apre sempre sulla prima vista (passo 9)
  S.vista = v;
  document.body.dataset.vista = v; // la larghezza della pagina dipende dalla sezione (Clienti, Conti e Statistiche più larghe)
  $('#vista-dafare').hidden = v !== 'dafare';
  if (v === 'dafare') disegnaDaFarePc();
  $('#vista-clienti').hidden = v !== 'clienti';
  // «Miei» può essere cambiato altrove (Da fare, telefono): la tabella del computer si rimette in pari. Sul telefono no: lì la
  // tabella non si vede e ridisegnarla lasciava Statistiche bianca dalla seconda apertura (revisione del passo 4)
  if (v === 'clienti' && !lite()) disegnaTabella();
  $('#vista-statistiche').hidden = v !== 'statistiche';
  $('#vista-soldi').hidden = v !== 'soldi';
  // prima che arrivino i dati, carte grigie invece di totali a zero (il computer può aprirsi qui con ?pagina=conti)
  if (v === 'soldi') { if (S.ultimoCarico) disegnaSoldi(); else $('#vista-soldi').replaceChildren(attesaLite()); }
  $('#titolo-vista').textContent = TITOLI_VISTA[v] || '';
  if (!lite()) document.title = `Veniello Studio · ${TITOLI_VISTA[v] || 'Gestionale'}`;
  chiudiRapido();
  document.querySelectorAll('.menu .voce').forEach((b) => {
    const si = b.dataset.vista === v;
    b.classList.toggle('attiva', si);
    if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  if (v === 'statistiche') { if (S.ultimoCarico) disegnaStatistiche(); else $('#vista-statistiche').replaceChildren(attesaLite()); }
  disegnaTestataPc();
}
// Testata del computer come quella del telefono (piano PC 2, passo 4c-d): accanto al titolo la riga grigia (sottotitoloDi), poi
// in Da fare «Tutte / Solo mie» (la stessa scelta del telefono, L.miei) e in Clienti la vista «Miei · Tutti · Chiusi» (piano
// clienti più chiari, passo 2: è una scelta solo di Clienti e si ricorda); a destra il pulsante che cambia con la sezione,
// come il «+» del telefono: niente in Statistiche.
const PIU_PC = { dafare: ['Task', 'Nuova task'], clienti: ['Nuovo cliente', 'Nuovo cliente'], soldi: ['Aggiungi', 'Aggiungi un pagamento, una spesa o un evento'] };
function disegnaTestataPc() {
  if (lite()) return;
  const v = S.vista;
  $('#sottotitolo-vista').textContent = sottotitoloDi(v);
  const piu = PIU_PC[v];
  const b = $('#nuovo');
  // Da fare e Conti aspettano i dati: il modulo sceglie tra i clienti, «Aggiungi» lavora sui servizi
  b.hidden = !piu || (v !== 'clienti' && !S.ultimoCarico);
  if (piu) { $('#nuovo-testo').textContent = piu[0]; b.title = piu[1]; b.setAttribute('aria-label', piu[1]); }
  const m = $('#pc-miei');
  const cl = v === 'clienti';
  // Conti (piano conti più chiari, passo 1): «Riepilogo · Transazioni · Spese · Tabella», prima linguette sotto la testata;
  // Statistiche (10/12): «Sito · Clienti · Servizi · Conti», prima una pagina sola
  const so = v === 'soldi' && !!S.ultimoCarico;
  const st = v === 'statistiche' && !!S.ultimoCarico;
  const si = cl || so || st || (v === 'dafare' && !!io?.lettera);
  m.hidden = !si;
  if (!si) return;
  m.setAttribute('aria-label', cl ? 'Quali clienti vedere' : so ? 'Cosa vedere in Conti' : st ? 'Cosa vedere in Statistiche' : 'Quali task vedere');
  // [valore, nome, nome passando col mouse]; «Miei» solo per chi è entrato con la sua lettera. Parole di Luca, come sul telefono.
  const voci = cl
    ? VISTE_CL.filter(([k]) => k !== 'miei' || io?.lettera).map(([k, nome]) => [k, nome, k === 'miei' ? `I tuoi lavori aperti (${io.lettera})` : k === 'tutti' ? 'I lavori aperti di tutti' : 'Consegnati, chiusi e fermi'])
    : so ? VISTE_SOLDI : st ? VISTE_STAT
      : [[false, 'Tutte', 'Le task di tutti'], [true, 'Solo mie', `Solo le tue (${io.lettera})`]];
  const scelta = cl ? vistaCl() : so ? S.schedaGestione : st ? vistaStat() : L.miei;
  // i pulsanti si rifanno solo quando cambiano (sezione o accesso), poi si aggiornano: così il focus della tastiera non si perde
  const firma = v + ':' + voci.map((x) => x[0]).join(',');
  if (m.dataset.firma !== firma) {
    m.dataset.firma = firma;
    m.replaceChildren(...voci.map(([val]) => h('button', { type: 'button', onclick: () => scegliVistaPc(v, val) })));
  }
  [...m.children].forEach((x, i) => {
    const [val, nome, titolo] = voci[i];
    x.textContent = nome;
    x.title = titolo;
    x.className = val === scelta ? 'scelto' : '';
    x.setAttribute('aria-pressed', String(val === scelta));
  });
}
function scegliVistaPc(v, val) {
  if (v === 'clienti') { scegliVistaCl(val); return; }
  if (v === 'soldi') { scegliVistaSoldi(val); return; }
  if (v === 'statistiche') { scegliVistaStat(val); return; }
  if (L.miei === val) return;
  L.miei = val;
  try { localStorage.setItem('lite-miei', val ? '1' : '0'); } catch { /* anteprima senza memoria */ }
  if (S.vista === 'dafare') disegnaDaFarePc();
  disegnaTestataPc();
}

// Menu laterale (Luca 01/12): si apre e si chiude col tasto in alto, come la barra dell'app Claude.
// Schermo largo: il menu sposta la pagina e la scelta resta salvata. Schermo stretto: parte chiuso
// (solo icone) e, aperto, sta sopra la pagina; si richiude scegliendo una sezione o toccando fuori.
const MENU_LARGO = matchMedia('(min-width: 1201px)');
function impostaMenu(chiuso, salva = true) {
  document.body.classList.toggle('menu-chiuso', chiuso);
  const b = $('#lat-interruttore');
  const t = chiuso ? 'Apri il menu' : 'Chiudi il menu';
  b.setAttribute('aria-expanded', String(!chiuso));
  b.setAttribute('aria-label', t);
  b.title = t;
  if (salva && MENU_LARGO.matches) { try { localStorage.setItem('menu-chiuso', chiuso ? '1' : '0'); } catch { /* niente memoria */ } }
}
function statoMenu() {
  let chiuso = !MENU_LARGO.matches;
  if (MENU_LARGO.matches) { try { chiuso = localStorage.getItem('menu-chiuso') === '1'; } catch { /* niente memoria */ } }
  impostaMenu(chiuso, false);
}
const menuSopra = () => !MENU_LARGO.matches && !document.body.classList.contains('menu-chiuso');
$('#lat-interruttore').addEventListener('click', () => impostaMenu(!document.body.classList.contains('menu-chiuso')));
MENU_LARGO.addEventListener?.('change', statoMenu);
statoMenu();
document.addEventListener('click', (e) => {
  if (menuSopra() && !e.target.closest('#laterale')) impostaMenu(true, false);
});

document.querySelectorAll('.menu .voce').forEach((b) => b.addEventListener('click', () => { const nuova = S.vista !== b.dataset.vista; if (b.dataset.vista === 'soldi') S.schedaGestione = 'conti'; mostraVista(b.dataset.vista); if (nuova) scrollTo(0, 0); if (menuSopra()) impostaMenu(true, false); }));
// passo 5 (piano PC 2): «+ Task» e «Aggiungi» aprono i fogli del telefono nel pannello a destra; passo 10: anche «Nuovo cliente»
$('#nuovo').addEventListener('click', () => { if (S.vista === 'soldi') apriAggiungiSoldi(); else if (S.vista === 'dafare') apriNuovoCompito(); else apriNuovoCliente(); });
$('#apri-filtri').addEventListener('click', (e) => { e.stopPropagation(); S.filtriAperti = !S.filtriAperti; disegnaFiltri(); });
document.addEventListener('click', (e) => {
  if (e.target.closest('.contenitore-filtri')) return;
  if (S.filtriAperti) { S.filtriAperti = false; disegnaFiltri(); }
  if (S.filtriSoldiAperti) { S.filtriSoldiAperti = false; disegnaSoldi(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!$('#porta').hidden) { if ($('#porta').querySelector('h1')?.textContent === 'Cambia password') chiudiPorta(); return; }
  if (menuSopra()) { impostaMenu(true, false); return; }
  if (S.filtriAperti) { S.filtriAperti = false; disegnaFiltri(); } else if (S.filtriSoldiAperti) { S.filtriSoldiAperti = false; disegnaSoldi(); }
});
$('#cerca').addEventListener('input', (e) => { S.ricerca = e.target.value; disegnaTabella(); });
$('#io').addEventListener('click', () => apriAccount());

// Avviso se il controllo automatico di WhatsApp si è fermato (PC spento) o WhatsApp sul PC è scollegato.
function avvisoWhatsapp() {
  const uc = S.ultimoControllo;
  const p = $('#avviso-wa');
  if (!uc) { p.hidden = true; return; }
  const ore = (t) => (Date.now() - new Date(t).getTime()) / 36e5;
  let testo = '';
  if (ore(uc.quando) > 8) testo = `Il controllo di WhatsApp non gira da ${Math.floor(ore(uc.quando))} ore: il PC non è acceso o il programma si è fermato.`;
  else if (uc.whatsapp_ultimo && (new Date(uc.quando) - new Date(uc.whatsapp_ultimo)) / 36e5 > 24) testo = `WhatsApp sul PC non riceve messaggi da più di un giorno: probabilmente è scollegato (va ricollegato col QR).`;
  p.textContent = testo;
  p.hidden = !testo;
}

async function ripristina(c) {
  try {
    Object.assign(c, await api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify({ archiviato: 0 }) }));
    avviso('Ripristinato: «' + c.cliente + '» è di nuovo tra i clienti');
    if (!S.clienti.some((x) => x.archiviato)) S.archivio = false;
    disegnaTabella();
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
}
$('#vai-archiviati').addEventListener('click', () => { S.archivio = !S.archivio; disegnaTabella(); scrollTo(0, 0); });

/* ---------- versione telefono in stile app (28/11 lite, 29/11 app) ----------
   Sul telefono (e nell'app installata) uno sguardo veloce sul punto della situazione.
   Barra in basso: Oggi, Clienti, Messaggi, Gestione, Statistiche. In alto a destra: account (app, notifiche, versione completa).
   Gesti: scorri a destra/sinistra per cambiare sezione, tira giù in cima per aggiornare, trascina giù la scheda per chiuderla,
   il tasto «indietro» del telefono chiude la scheda invece di uscire.
   Si cambiano solo le cose principali di un cliente (stato, chi ci lavora, prossima azione); il resto si vede e basta. */
const LITE_MQ = matchMedia('(max-width: 760px)');
const IN_APP_MQ = matchMedia('(display-mode: standalone)');
const inApp = () => IN_APP_MQ.matches || navigator.standalone === true;
function vuoleCompleta() { try { return localStorage.getItem('versione') === 'completa'; } catch { return false; } }
const lite = () => (LITE_MQ.matches || inApp()) && !vuoleCompleta();
// Piano schede, passo 2 (29/11): quattro schede nella barra, in quest'ordine; Statistiche si apre dal menu della lettera.
// 05/12 (Luca, gestionale/PIANO-da-fare.md): Novità e Da fare sono una pagina sola, la lista delle cose da fare;
// i messaggi non sono più sul telefono (ci sono già su WhatsApp Business); dal 07/12 (passo 12 del piano PC 2) nemmeno sul computer.
const PAGINE_LITE = { dafare: 'Da fare', clienti: 'Clienti', soldi: 'Conti', statistiche: 'Statistiche' };
const BARRA_LITE = ['dafare', 'clienti', 'soldi'];
const ORDINE_LITE = Object.keys(PAGINE_LITE);
// nomi di prima (notifiche già arrivate, scorciatoie dell'icona)
const ALIAS_LITE = { messaggi: 'dafare', oggi: 'dafare', novita: 'dafare', gestione: 'soldi', conti: 'soldi' };
const paginaLite = (p) => (PAGINE_LITE[p] ? p : ALIAS_LITE[p] || '');
const suMessaggiLite = () => lite() && (L.pagina === 'novita' || L.pagina === 'dafare');
const ICONE_LITE = {
  oggi: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 10h17"/><path d="M8 3v4"/><path d="M16 3v4"/><path d="M9 15l2 2 4-4"/>',
  clienti: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.3-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M16.5 5.2a4 4 0 0 1 0 5.6"/><path d="M19.2 2.8a7.6 7.6 0 0 1 0 10.4"/>',
  messaggi: '<path d="M5 4.5h14a1.5 1.5 0 0 1 1.5 1.5v9.5a1.5 1.5 0 0 1-1.5 1.5H9l-4.5 3.5V6A1.5 1.5 0 0 1 5 4.5z"/>',
  gestione: '<rect x="3" y="7" width="18" height="13" rx="2.2"/><path d="M8.5 7V5.2A1.7 1.7 0 0 1 10.2 3.5h3.6a1.7 1.7 0 0 1 1.7 1.7V7"/>',
  statistiche: '<path d="M5 20V12"/><path d="M12 20V5"/><path d="M19 20v-8"/>',
  novita: '<path d="M3.5 13.5l2.4-6.9A1.8 1.8 0 0 1 7.6 5.4h8.8a1.8 1.8 0 0 1 1.7 1.2l2.4 6.9"/><path d="M3.5 13.5v4.6a1.5 1.5 0 0 0 1.5 1.5h14a1.5 1.5 0 0 0 1.5-1.5v-4.6h-4.7l-1.4 2.4h-4.8l-1.4-2.4z"/>',
  dafare: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M8.6 12.2l2.4 2.4 4.6-4.9"/>',
  soldi: '<rect x="3" y="6" width="18" height="13" rx="2.6"/><path d="M3 10.2h18"/><path d="M15.3 14.6h2.4"/>',
};
const L = { pagina: 'dafare', filtro: 'corso', cerca: '', miei: false, installa: null, aperto: null, lettiOra: new Set() };
// l'app si apre sempre su Novità (Luca 29/11), tranne quando la apre una notifica o una scorciatoia: ?pagina=dafare
try { L.miei = localStorage.getItem('lite-miei') === '1'; } catch { /* anteprima senza memoria */ }
{ const p = paginaLite(new URLSearchParams(location.search).get('pagina')); if (p) L.pagina = p; }
let foglioCambiato = () => false;
// il foglio sta salvando: ×, trascinamento e tasto indietro aspettano (piano «+» in Soldi, revisione)
let foglioBloccato = () => false;

const ritardoLite = (c) => !c.archiviato && Boolean(dataLavoro(c)) && giorniFa(dataLavoro(c)) > 0;
const mioLite = (c) => !L.miei || !io?.lettera || mio(c, io.lettera);
// (la fila di filtri del telefono, FILTRI_LITE, non c'è più dal 10/12: viste e Filtri come il computer, piano clienti più chiari)
const vibra = () => { try { if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(8); } catch { /* */ } };

function applicaModo() {
  const on = lite();
  document.body.classList.toggle('lite', on);
  document.body.classList.toggle('in-app', inApp());
  document.body.classList.toggle('completa-telefono', (LITE_MQ.matches || inApp()) && !on);
  if (on) { chiudiRapido(); disegnaLite(); return; }
  chiudiFoglio(true, true);
  document.body.classList.remove('lite-stat', 'lite-dafare', 'lite-clienti', 'lite-soldi'); // i colori delle pagine del telefono non restano sul computer
  // sul computer sezione, testata e menu si rimettono in pari (all'avvio e tornando dal telefono)
  mostraVista(S.vista);
}
LITE_MQ.addEventListener('change', applicaModo);
IN_APP_MQ.addEventListener?.('change', applicaModo);

function contaLite() {
  const a = attivi().filter(mioLite);
  return {
    rispondere: unoPerCliente(a.filter(daRispondere).sort((x, y) => (y.ultimo_messaggio || '').localeCompare(x.ultimo_messaggio || ''))),
    ritardo: a.filter(ritardoLite),
    msg: new Set(S.messaggi.filter((m) => !m.letto).map((m) => m.cliente_id ?? 'chat:' + m.chat)).size,
    msgTot: S.messaggi.filter((m) => !m.letto).length,
    incassare: somma(attivi(), daIncassare),
    agenda: eventiTutti().filter((e) => e.tipo !== 'spesa' && giorniFa(e.data) >= 0).length,
  };
}

function disegnaLite() {
  if (!lite()) return;
  disegnaLiteTesta();
  disegnaLiteMenu();
  const p = L.pagina;
  document.body.classList.toggle('lite-stat', p === 'statistiche');
  // Da fare come Google Tasks (Luca 09/12): fondo grigio e caselle nere, solo su questa pagina (stile.css, «lite-dafare»)
  document.body.classList.toggle('lite-dafare', p === 'dafare');
  // Clienti con gli stessi colori e la stessa grafica di Da fare (Luca 09/12, «lite-clienti»)
  document.body.classList.toggle('lite-clienti', p === 'clienti');
  // Conti con gli stessi colori di Da fare e Clienti (piano conti più chiari, 10/12: «seguendo sempre questa linea»)
  document.body.classList.toggle('lite-soldi', p === 'soldi');
  if (p === 'statistiche') { if (S.vista !== 'statistiche') mostraVista('statistiche'); return; }
  if (!S.ultimoCarico) { $('#lite-pagina').replaceChildren(attesaLite()); return; }
  derivaProssime();
  const corpo = p === 'clienti' ? liteClienti() : p === 'soldi' ? liteGestione() : liteDaFare();
  $('#lite-pagina').replaceChildren(...corpo.filter(Boolean));
}

// Carte grigie mentre arrivano i dati (Luca 30/11)
function attesaLite() {
  const carta = () => h('div', { class: 'lite-attesa-carta' }, h('i', { class: 'a1' }), h('i', { class: 'a2' }));
  return h('div', { class: 'lite-attesa', role: 'status', 'aria-label': 'Sto caricando' },
    h('i', { class: 'lite-attesa-titolo' }), carta(), carta(), carta(),
    h('i', { class: 'lite-attesa-titolo' }), carta(), carta());
}
// Riga grigia della testata (piano PC 2, passo 4c: una funzione sola per telefono e computer): la data in Da fare, il mese in
// Conti, «N clienti · M servizi» in Clienti
function sottotitoloDi(p) {
  if (!S.ultimoCarico && p === 'clienti') return '';
  if (p === 'dafare') {
    const d = new Date().toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
    return d.charAt(0).toUpperCase() + d.slice(1); // «solo le tue» si vede già da «Tutte / Mie» accanto alla lettera
  }
  if (p === 'soldi') return nomeMese(meseIso()).replace(/^./, (x) => x.toUpperCase());
  if (p === 'clienti') {
    // un numero solo, in alto, quello di ciò che si vede (vista, filtri, ricerca): sul computer dal passo 7, sul telefono dal
    // passo 9 (piano clienti più chiari)
    // (sul telefono solo i clienti: accanto ci sono le tre viste e «· 13 servizi» si tagliava)
    const l = filtratiCl(); const n = quantiClienti(l);
    return `${n} ${n === 1 ? 'cliente' : 'clienti'}${l.length !== n && !lite() ? ` · ${l.length} servizi` : ''}${archivioCl() ? (n === 1 && l.length === 1 ? ' archiviato' : ' archiviati') : ''}`;
  }
  // Statistiche (10/12): sul telefono cosa c'è nella vista scelta; sul computer niente, perché la riga sta prima delle viste e,
  // cambiando lunghezza, le spostava sotto il mouse (cosa c'è dentro si legge passando sopra la vista)
  return p === 'statistiche' && lite() ? VISTE_STAT.find(([k]) => k === vistaStat())[2] : '';
}
function sottotitoloLite() { return sottotitoloDi(L.pagina); }

const PIU_LITE = {
  dafare: ['Task', 'Nuova task', () => apriNuovoCompito()],
  soldi: ['Aggiungi', 'Aggiungi un pagamento, una spesa o un evento', () => apriAggiungiSoldi()],
};
function disegnaLiteTesta() {
  if (!$('#lite-titolo')) return;
  $('#lite-titolo').textContent = PAGINE_LITE[L.pagina];
  $('#lite-sottotitolo').textContent = sottotitoloLite();
  // «+» in basso a destra (Luca 05/12, come Gmail): in Da fare «Task», in Soldi «Aggiungi» (06/12: pagamento, spesa, evento).
  // Scritta, nome letto a chi non vede e azione cambiano con la pagina.
  const piu = $('#lite-piu');
  if (piu) {
    const p = PIU_LITE[L.pagina];
    piu.hidden = !p || (L.pagina === 'soldi' && !S.ultimoCarico);
    if (p) {
      piu.querySelector('.lite-piu-testo').textContent = p[0];
      piu.setAttribute('aria-label', p[1]);
      piu.title = p[1];
      piu.onclick = () => p[2]();
    }
  }
  // «Tutte / Mie» accanto alla lettera in Da fare (Luca 05/12); in Clienti le viste del computer «Miei · Tutti · Chiusi»
  // (piano clienti più chiari, passo 9; prima «Tutti / Solo miei», legata a Da fare)
  const miei = $('#lite-miei');
  if (miei) {
    const cl = L.pagina === 'clienti';
    const si = cl || (L.pagina === 'dafare' && !!io?.lettera);
    miei.hidden = !si;
    miei.classList.toggle('tre', cl);
    miei.setAttribute('aria-label', cl ? 'Quali clienti vedere' : 'Quali task vedere'); // 06/12: in Clienti si sceglievano «task»
    if (cl) {
      // «Miei» solo per chi è entrato con la sua lettera; le parole passando sopra come sul computer
      const v = vistaCl();
      miei.replaceChildren(...VISTE_CL.filter(([k]) => k !== 'miei' || io?.lettera).map(([k, nome]) => h('button', { type: 'button', class: v === k ? 'scelto' : '', 'aria-pressed': String(v === k),
        title: k === 'miei' ? `I tuoi lavori aperti (${io.lettera})` : k === 'tutti' ? 'I lavori aperti di tutti' : 'Consegnati, chiusi e fermi',
        onclick: () => { if (vistaCl() === k) return; scegliVistaCl(k); vibra(); } }, nome)));
    } else if (si) {
      const scegli = (v) => () => { if (L.miei === v) return; L.miei = v; try { localStorage.setItem('lite-miei', v ? '1' : '0'); } catch { /* anteprima senza memoria */ } disegnaLite(); vibra(); };
      miei.replaceChildren(
        h('button', { type: 'button', class: L.miei ? '' : 'scelto', 'aria-pressed': String(!L.miei), onclick: scegli(false) }, cl ? 'Tutti' : 'Tutte'),
        h('button', { type: 'button', class: L.miei ? 'scelto' : '', 'aria-pressed': String(L.miei), title: cl ? `Solo i tuoi (${io.lettera})` : `Solo le tue (${io.lettera})`, onclick: scegli(true) }, cl ? 'Solo miei' : 'Solo mie'));
    }
  }
  const b = $('#lite-io');
  b.textContent = io?.lettera || '•';
  b.setAttribute('aria-label', io?.utente ? `${io.utente}: app, notifiche e account` : 'App, notifiche e account');
}

// Barra in basso (il nome resta disegnaLiteMenu: la chiamano anche altre parti del codice).
function disegnaLiteMenu() {
  const t = $('#lite-tab');
  if (!t) return;
  // Da fare (05/12): le TUE righe scadute (di tutti se non sei entrato con una lettera), in rosso
  const scadute = contaScadute();
  const conta = { dafare: [scadute, 'rosso'] };
  t.replaceChildren(...BARRA_LITE.map((k) => {
    const [n, colore] = conta[k] || [0, ''];
    const attiva = k === L.pagina;
    const ic = h('span', { class: 'lite-tab-icona', 'aria-hidden': 'true' });
    ic.innerHTML = `<svg class="icona" viewBox="0 0 24 24" width="24" height="24" focusable="false">${ICONE_LITE[k]}</svg>`;
    return h('button', { type: 'button', class: 'lite-tab-voce' + (attiva ? ' attiva' : ''), 'aria-current': attiva ? 'page' : null,
      'aria-label': PAGINE_LITE[k] + (n ? ` (${n})` : ''), onclick: () => { if (attiva) { scrollTo({ top: 0, behavior: 'smooth' }); return; } vaiLite(k); } },
    ic, n ? h('span', { class: 'lite-tab-conta ' + colore, 'aria-hidden': 'true' }, n > 99 ? '99+' : String(n)) : null, h('span', { class: 'lite-tab-nome' }, PAGINE_LITE[k]));
  }));
}

function vaiLite(k, verso = 0) {
  if (!PAGINE_LITE[k]) return;
  if (L.pagina === 'statistiche' && k !== 'statistiche') mostraVista('clienti');
  if (!verso) verso = ORDINE_LITE.indexOf(k) - ORDINE_LITE.indexOf(L.pagina);
  L.pagina = k;
  try { localStorage.setItem('pagina-lite', k); } catch { /* */ }
  disegnaLite();
  scrollTo(0, 0);
  vibra();
  const pag = k === 'statistiche' ? document.querySelector('main.pagina') : $('#lite-pagina');
  if (pag && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    pag.classList.remove('entra-destra', 'entra-sinistra');
    void pag.offsetWidth;
    pag.classList.add(verso < 0 ? 'entra-sinistra' : 'entra-destra');
  }
}
// compatibilità con le chiamate di prima
function chiudiMenuLite() { /* il menu ☰ non c'è più: c'è la barra in basso */ }

/* ---------- clienti e servizi (29/11, Luca: «organizzare per cliente, non per servizio») ----------
   Ogni riga è un SERVIZIO; S.aziende sono i CLIENTI che li raccolgono (nome, persona o città, note). */
const chiaveAzienda = (c) => (c.azienda_id ? 'a' + c.azienda_id : 'r' + c.id);
function aziendaDi(c) {
  const a = c.azienda_id && (S.aziende || []).find((x) => x.id === c.azienda_id);
  if (a) return a;
  const [nome, persona] = nomeLite(c);
  return { id: null, chiave: 'r' + c.id, nome, persona, note: '' };
}
const chiaveDi = (a) => (a.id ? 'a' + a.id : a.chiave);
const serviziDi = (a, archiviati = false) => S.clienti.filter((c) => (archiviati || !c.archiviato) && chiaveAzienda(c) === chiaveDi(a));
const piuServizi = (c) => serviziDi(aziendaDi(c)).length > 1;
// «S · Sito per orologi»: sigla del tipo + descrizione del servizio
// Tipi di lavoro per intero (Luca 06/12, computer: niente sigle): «Sito», «Video IA», «Google» o «Pubblicità»… «Altro» non si
// scrive, come sul telefono. Nella tabella al massimo due, poi «+1» (gli altri passando col mouse).
function tipiInteri(c) {
  const t = c.servizio || '';
  return prodotti(c).filter((p) => p !== ALTRO).map((p) => ({ p, nome: p.s === 'Gg' ? (/google/i.test(t) ? 'Google' : 'Pubblicità') : NOME_BREVE[p.s] || p.nome }));
}
function cellaTipi(c) {
  const l = tipiInteri(c);
  if (!l.length) return h('span', { class: 'piccolo' }, '—');
  return [...l.slice(0, 2).map(({ p, nome }) => h('span', { class: 'prod prod-' + p.s.toLowerCase() }, nome)),
    l.length > 2 ? h('span', { class: 'prod prod-piu', title: l.slice(2).map((x) => x.nome).join(', ') }, '+' + (l.length - 2)) : null];
}
function etichettaServizio(c) {
  const sigle = prodotti(c).map((p) => p.s).join(' ');
  return [sigle, c.servizio].filter(Boolean).join(' · ') || 'Servizio';
}
// Schede del telefono, dove c'è spazio (Luca 05/12): tipo per intero, «Video · 2 spot» al posto di «V · 2 spot».
// Il tipo non si ripete se il Servizio lo dice già («Sito web», non «Sito · Sito web»).
function nomeServizio(c) {
  const t = c.servizio || '';
  const tipi = prodotti(c).filter((p) => p !== ALTRO)
    .map((p) => (p.s === 'Gg' ? (/google/i.test(t) ? 'Google' : 'Pubblicità') : NOME_BREVE[p.s] || p.nome))
    .filter((n) => !new RegExp('(^|[^\\p{L}])' + n.split(' ')[0], 'iu').test(t));
  return [tipi.join(' + '), t].filter(Boolean).join(' · ') || 'Servizio';
}
const unoPerCliente = (l) => { const visti = new Set(); return l.filter((c) => { const k = chiaveAzienda(c); if (visti.has(k)) return false; visti.add(k); return true; }); };

// «PitchPoint (Tommaso Flaminio)» → ['PitchPoint', 'Tommaso Flaminio'] (Luca 29/11: nelle schede solo l'azienda)
function nomeLite(c) {
  const m = String(c.cliente || '').match(/^(.*?)\s*\(([^()]*)\)\s*$/);
  return m && m[1].trim() ? [m[1].trim(), m[2].trim()] : [c.cliente, ''];
}
// data senza anno (in «Oggi» l'anno è sottinteso)
const giornoMese = (d) => dataCorta(d);
// Una riga «quando»: in ritardo / oggi / domani / data
function quandoLite(d, corta = false) {
  const g = giorniFa(d);
  const data = corta ? giornoMese : dataCorta;
  if (g == null) return '';
  if (g > 0) return `in ritardo dal ${data(d)}`;
  if (g === 0) return 'oggi';
  if (g === -1) return 'domani';
  return data(d);
}

// Righe del telefono (piano schede, passo 1, 29/11): nome + una frase + una sola cosa a destra; pochi colori.
// Stato: puntino + testo grigio. Puntino pieno = tocca a noi, vuoto = tocca al cliente o prova in corso, spento = finito.
function statoLite(c, { aCapo = false } = {}) {
  if (!c.stato) return null;
  const gruppo = GRUPPI_STATO.find((x) => x.stati.includes(c.stato))?.k || '';
  // nella tabella del computer lo stato può andare a capo dopo la «/» («Contatto/ Attesa»); sul telefono resta su una riga
  const testo = etichettaStato(c);
  const etichetta = aCapo ? h('span', null, ...testo.split('/').flatMap((p, i) => (i ? ['/', h('wbr'), p] : [p]))) : testo;
  return h('span', { class: 'lite-stato ' + gruppo + segno(c, 'stato', 'acquistato') }, h('i', { 'aria-hidden': 'true' }), etichetta);
}
// Lista Clienti (Luca 06/12, piano gestionale/PIANO-lista-clienti.md): sotto il nome solo lo stato; a destra la prossima
// scadenza, cioè la prima data tra la prossima task e la consegna (la stessa che decide l'ordine), detta a parole:
// «in ritardo» in rosso, «oggi», «domani», il giorno della settimana entro 6 giorni («ven 12»), poi «12 gen».
// Niente in programma = niente a destra. Le task si leggono aprendo il cliente. Chi non vede sente la data intera.
function scadenzaLite(d) {
  if (!d) return null;
  const g = giorniFa(d);
  if (g == null) return null;
  const x = daIso(d);
  const corto = g > 0 ? 'in ritardo' : g === 0 ? 'oggi' : g === -1 ? 'domani'
    : g >= -6 ? `${GIORNI_BREVI[x.getDay()]} ${x.getDate()}`
      : x.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', ...(x.getFullYear() !== new Date().getFullYear() ? { year: '2-digit' } : {}) });
  const intera = quandoLite(d);
  return h('span', { class: 'lite-scadenza' + (g > 0 ? ' ritardo' : g === 0 ? ' oggi' : ''), title: intera },
    h('span', { 'aria-hidden': 'true' }, corto), h('span', { class: 'solo-lettore' }, 'Prossima scadenza: ' + intera));
}

// «Jué Club · Social»: nome del cliente e, in grigio, che lavoro è
function nomeConTipo(c) {
  const tipo = tipoBreve(c);
  return h('span', { class: 'lite-nome-riga' }, h('b', { class: 'lite-nome' + segno(c, 'cliente'), title: c.cliente + (c.servizio ? ' — ' + c.servizio : '') }, aziendaDi(c).nome),
    tipo ? h('span', { class: 'lite-tipo' }, ' · ' + tipo) : null, pallinoClaude(c));
}

function cartaLite(c, { apre = null } = {}) {
  return h('button', { type: 'button', class: 'lite-carta', onclick: () => (apre ? apre() : apriLite(c)) },
    h('span', { class: 'lite-carta-riga' }, nomeConTipo(c), scadenzaLite(dataLavoro(c))),
    statoLite(c));
}

function sezioneLite(titolo, elementi, vuoto, coda = null) {
  return h('section', { class: 'lite-sezione' + (elementi.length ? '' : ' vuota') }, h('h2', null, titolo),
    elementi.length ? h('div', { class: 'lite-lista' }, elementi) : vuoto ? h('p', { class: 'lite-vuoto' }, vuoto) : null, coda);
}

// pc (piano PC 2, passo 9): la stessa riga nell'Agenda di Conti sul computer, con le azioni che compaiono col mouse
// (Completato, Elimina, Modifica; «Segna pagato <mese>» sui rinnovi) e il cliente che apre la scheda del servizio su Conti
function rigaEventoLite(e, corta = false, pc = false) {
  const c = e.cliente_id ? S.clienti.find((x) => x.id === e.cliente_id) : null;
  const g = giorniFa(e.data);
  const titolo = pc && e.manuale ? h('button', { type: 'button', class: 'lite-ev-titolo', title: 'Modifica l’evento', onclick: (ev) => { ev.stopPropagation(); moduloEvento(ev.currentTarget, e); } }, e.titolo) : e.titolo;
  return h('div', { class: 'lite-evento' + (g > 0 ? ' ritardo' : g === 0 ? ' oggi' : '') + (pc ? ' con-az' : '') },
    // date come in Da fare (piano conti più chiari, passo 4): a parole fino a 3 giorni («Oggi», «Fra 2 giorni», «Ieri»), poi
    // gg/mm/aa; rosse se passate. Prima «15/12» e «in ritardo» sotto la data.
    h('span', { class: 'lite-ev-data', title: dataIntera(e.data) }, maiuscola(testoScadenza(e.data)), e.ora ? ` ${e.ora}` : ''),
    h('span', { class: 'lite-ev-testo' }, titolo,
      c ? h('button', { type: 'button', class: 'lite-ev-cliente', onclick: () => (pc ? apriServizio(c, 'soldi') : apriLite(c)) }, nomeLite(c)[0]) : null),
    pc ? azioniEventoPc(e, c) : null);
}
function azioniEventoPc(e, c) {
  const az = h('span', { class: 'cmp-pc-az ev-pc-az' });
  const fai = async (fn, messaggio) => {
    try { await fn(); avviso(messaggio); disegnaSoldi(); aggiornaPallinoAgenda(); } catch (x) { if (!(x instanceof Silenzioso)) avviso(x.message, true); }
  };
  if (e.tipo === 'rinnovo' && c) {
    // rilegge i mesi prima di salvare (salvaSoldi): non toglie quelli segnati da un altro nel frattempo
    const mese = e.data.slice(0, 7);
    az.append(h('button', { type: 'button', class: 'testo si', onclick: () => salvaSoldi(c, (y) => ({ mesi_pagati: [...new Set([...mesiPagati(y), mese])] })) }, `Segna pagato ${nomeMese(mese)}`));
  } else if (e.manuale) {
    az.append(
      h('button', { type: 'button', title: 'Modifica', 'aria-label': 'Modifica: ' + e.titolo, onclick: (ev) => { ev.stopPropagation(); moduloEvento(ev.currentTarget, e); } }, iconaCmp('modifica')),
      h('button', { type: 'button', title: 'Elimina', 'aria-label': 'Elimina: ' + e.titolo, onclick: () => {
        if (!confirm(`Eliminare «${e.titolo}»?`)) return;
        fai(async () => { await api('/eventi/' + e.id, { method: 'DELETE', body: '{}' }); S.eventi = S.eventi.filter((x) => x.id !== e.id); }, 'Eliminato');
      } }, iconaCmp('togli')),
      h('button', { type: 'button', class: 'si', title: 'Completato', 'aria-label': 'Completato: ' + e.titolo, onclick: () => fai(async () => {
        const r = await api('/eventi/' + e.id, { method: 'PUT', body: JSON.stringify({ fatto: 1 }) });
        S.eventi = S.eventi.map((x) => (x.id === r.id ? r : x));
      }, 'Completato') }, iconaCmp('completata')));
  }
  return az;
}

// Invito a installare l'app o ad attivare le notifiche, in cima a «Oggi» (si può chiudere).
function invitoApp() {
  let chiuso = false;
  try { chiuso = localStorage.getItem('invito-app') === 'no'; } catch { /* */ }
  if (chiuso) return null;
  const chiudiInvito = (e) => { e.stopPropagation(); try { localStorage.setItem('invito-app', 'no'); } catch { /* */ } disegnaLite(); };
  let testo = '';
  if (!inApp() && (L.installa || iPhone())) testo = 'Installa il gestionale come app: si apre a tutto schermo e riceve le notifiche.';
  else if (inApp() && pushSupportato() && typeof Notification !== 'undefined' && Notification.permission === 'default') testo = 'Attiva le notifiche: il riepilogo di ogni mattina e i file mandati dai clienti.';
  if (!testo) return null;
  return h('div', { class: 'lite-invito', role: 'button', tabindex: '0', onclick: () => apriAccount(), onkeydown: (e) => { if (e.key === 'Enter') apriAccount(); } },
    h('span', null, testo), h('button', { type: 'button', class: 'lite-invito-x', 'aria-label': 'Non mostrare più', onclick: chiudiInvito }, '×'));
}

// Pagina Messaggi (Luca 29/11, versione C): tre schede in alto (In ritardo / Da rispondere / Hanno scritto).
// In «Hanno scritto» i messaggi sono raggruppati per cliente; toccando un cliente si apre lì sotto
// (riassunti, ultimi messaggi della chat, «Apri il cliente», «Abbiamo risposto oggi») e i suoi messaggi diventano letti.
try { L.schedaMsg = localStorage.getItem('scheda-messaggi') || ''; } catch { L.schedaMsg = ''; }
// «Abbiamo risposto» segnati scorrendo una carta di «Da rispondere»: restano 7 giorni in «Letti» e si possono rimettere
// com'erano. Si tengono su questo telefono (solo numeri dei servizi e date, niente testi).
const RISPOSTI = 'risposti-msg';
try { L.risposti = JSON.parse(localStorage.getItem(RISPOSTI) || '[]').filter((x) => x && x.k && Array.isArray(x.prima) && x.prima.length && x.giorno >= isoGiorno(new Date(Date.now() - 7 * 864e5))); } catch { L.risposti = []; }
function salvaRisposti(l) { L.risposti = l; try { localStorage.setItem(RISPOSTI, JSON.stringify(l)); } catch { /* */ } }
const adessoLocale = () => { const d = new Date(); return `${isoGiorno(d)}T${due(d.getHours())}:${due(d.getMinutes())}`; };
const chiaveMsg = (m) => { const r = m.cliente_id && S.clienti.find((x) => x.id === m.cliente_id); return r ? chiaveAzienda(r) : 'chat:' + m.chat; };
function gruppiMessaggi(nuovi) {
  const limite = isoGiorno(new Date(Date.now() - 7 * 864e5));
  const gruppi = new Map();
  for (const m of S.messaggi) {
    const nuovo = !m.letto || L.lettiOra.has(m.id);
    if (nuovi !== nuovo) continue;
    if (!nuovi && m.quando.slice(0, 10) < limite) continue;
    const k = chiaveMsg(m);
    if (!gruppi.has(k)) gruppi.set(k, { k, c: S.clienti.find((x) => x.id === m.cliente_id) || null, chat: m.chat, msgs: [] });
    gruppi.get(k).msgs.push(m);
  }
  const l = [...gruppi.values()].filter((g) => !g.c || mioLite(g.c));
  for (const g of l) { g.msgs.sort((a, b) => b.quando.localeCompare(a.quando)); g.ultimo = g.msgs[0]; }
  if (!nuovi) {
    for (const r of L.risposti) {
      const c = S.clienti.find((x) => x.id === r.prima[0].id);
      if (!c || !mioLite(c)) continue;
      const g = l.find((x) => x.k === r.k);
      if (g) g.risposto = r;
      else l.push({ k: r.k, c, chat: '', msgs: [], ultimo: { quando: r.quando, riassunto: 'Segnato: abbiamo risposto' }, risposto: r });
    }
  }
  return l.sort((a, b) => b.ultimo.quando.localeCompare(a.ultimo.quando));
}
function quandoMsg(q) {
  const g = giorniFa(q.slice(0, 10));
  return g === 0 ? q.slice(11, 16) : g === 1 ? 'ieri' : giornoMese(q.slice(0, 10));
}
// Telefono (Luca 03/12): nella carta aperta il riassunto è una riga «Vs:» e una «C:», al massimo 3 righe ciascuna,
// al posto dell'elenco dei riassunti di ogni messaggio. Per ognuno vale il riassunto più recente in cui compare
// (quelli vecchi senza «Vs»/«C» valgono per chi ha scritto quel messaggio); se è di un giorno prima, la data davanti.
function riassuntoLite(msgs) {
  const chi = {};
  for (const m of msgs) {
    const qui = {};
    for (const p of pezziRiassunto(m.riassunto)) { const k = p.chi || (m.da === 'noi' ? 'Vs' : 'C'); qui[k] = qui[k] ? qui[k] + ' ' + p.testo : p.testo; }
    for (const k of ['Vs', 'C']) if (qui[k] && !chi[k]) chi[k] = { testo: qui[k], quando: m.quando };
    if (chi.Vs && chi.C) break;
  }
  const giorno = msgs[0].quando.slice(0, 10);
  // una riga tagliata si legge tutta toccandola
  const righe = ['Vs', 'C'].filter((k) => chi[k]).map((k) => h('p', { class: 'msg-riass-riga lite-riass-riga', onclick: (e) => e.currentTarget.classList.toggle('tutta') },
    h('b', { class: k === 'Vs' ? 'msg-noi' : 'msg-cliente' }, k + ':'), ' ',
    chi[k].quando.slice(0, 10) !== giorno ? h('span', { class: 'lite-riass-quando' }, quandoMsg(chi[k].quando) + ' · ') : null,
    chi[k].testo));
  return h('div', { class: 'lite-riass' }, h('div', { class: 'msg-contesto-titolo' }, 'Riassunto'), righe.length ? righe : h('p', { class: 'msg-riass-riga' }, '—'));
}
function cartaGruppo(g, nuovi) {
  const chiave = g.k + (nuovi ? ':n' : ':l');
  const aperto = L.aperto === chiave;
  const nonLetti = g.msgs.filter((m) => !m.letto);
  const nome = g.c ? aziendaDi(g.c).nome : g.chat || 'Chat senza cliente';
  const tocca = () => {
    L.aperto = aperto ? null : chiave;
    if (!aperto && nonLetti.length) {
      for (const m of nonLetti) L.lettiOra.add(m.id);
      segnaLetti({ ids: nonLetti.map((m) => m.id) }).then(() => { if (suMessaggiLite()) disegnaLite(); });
    }
    disegnaLite();
  };
  const carta = h('div', { class: 'lite-carta scritto' + (aperto ? ' aperta' : '') },
    h('button', { type: 'button', class: 'lite-scritto-testa', 'aria-expanded': String(aperto), onclick: tocca },
      h('span', { class: 'lite-carta-riga' }, h('b', { class: 'lite-nome', title: g.c?.cliente || g.chat }, nome),
        h('span', { class: 'lite-destra' },
          h('span', { class: 'lite-msg-ora' + (nonLetti.length ? '' : ' letto') }, quandoMsg(g.ultimo.quando)),
          nonLetti.length ? h('span', { class: 'lite-bolla', 'aria-label': `${nonLetti.length} da leggere` }, String(nonLetti.length)) : null)),
      aperto ? null : h('span', { class: 'lite-msg-ultimo' }, g.ultimo.riassunto || 'Messaggio')),
    aperto ? h('div', { class: 'lite-scritto-dentro' },
      g.msgs.length ? riassuntoLite(g.msgs)
        : h('p', { class: 'piccolo' }, `Tolto da «Senza risposta» (${quandoMsg(g.ultimo.quando)}): segnato «abbiamo risposto».`),
      g.msgs.length ? contestoChat(g.msgs.find((m) => contestoDi(m).length) || g.ultimo, g.c) : null,
      nuovi ? null : h('button', { type: 'button', class: 'pulsante-quieto lite-largo', onclick: () => rimettiGruppo(g) }, g.msgs.length ? 'Rimetti tra i nuovi' : 'Rimetti in «Senza risposta»'),
      g.c ? h('div', { class: 'lite-azioni' },
        h('button', { type: 'button', class: 'pulsante-primo', onclick: () => (piuServizi(g.c) ? apriCliente(aziendaDi(g.c)) : apriLite(g.c)) }, 'Apri il cliente'),
        serviziDi(aziendaDi(g.c)).some((x) => x.ultimo_da === 'cliente') ? h('button', { type: 'button', class: 'pulsante-quieto', onclick: async () => {
          for (const x of serviziDi(aziendaDi(g.c)).filter((y) => y.ultimo_da === 'cliente')) await salvaRapido(x, { ultimo_messaggio: oggiIso(), ultimo_da: 'noi' });
          disegnaLite();
        } }, 'Abbiamo risposto oggi') : null)
        : h('p', { class: 'piccolo' }, 'Questa chat non è collegata a un cliente.')) : null);
  if (!nuovi) return scorriPerLeggere(carta, () => rimettiGruppo(g), '↩ Rimetti', 'rimetti');
  // Hanno scritto → Letti (anche le carte già aperte, che restano tra i nuovi finché non si ricarica)
  return scorriPerLeggere(carta, () => {
    for (const m of g.msgs) L.lettiOra.delete(m.id);
    if (L.aperto === chiave) L.aperto = null;
    (nonLetti.length ? segnaLetti({ ids: nonLetti.map((m) => m.id) }) : Promise.resolve()).then(() => { if (suMessaggiLite()) disegnaLite(); });
  });
}

// Da rispondere → Letti: «abbiamo risposto oggi» su tutti i servizi del cliente che aspettano, e i suoi messaggi diventano letti.
async function segnaRisposto(c) {
  const a = aziendaDi(c);
  const k = chiaveAzienda(c);
  const giorno = oggiIso();
  const servizi = serviziDi(a).filter((y) => y.ultimo_da === 'cliente');
  const voce = { k, quando: adessoLocale(), giorno, prima: servizi.map((y) => ({ id: y.id, ultimo_messaggio: y.ultimo_messaggio || '', ultimo_da: y.ultimo_da || '' })) };
  let ok = servizi.length > 0;
  for (const y of servizi) {
    try { Object.assign(y, await api('/clienti/' + y.id, { method: 'PUT', body: JSON.stringify({ ultimo_messaggio: giorno, ultimo_da: 'noi' }) })); }
    catch (e) { ok = false; if (!(e instanceof Silenzioso)) avviso(e.message, true); }
  }
  const ids = S.messaggi.filter((m) => !m.letto && chiaveMsg(m) === k).map((m) => m.id);
  if (ids.length) await segnaLetti({ ids });
  if (ok) { salvaRisposti([...L.risposti.filter((x) => x.k !== k), voce]); avviso('Segnato: abbiamo risposto'); }
  if (suMessaggiLite()) disegnaLite();
}

// Letti → di nuovo da leggere. Se era stato tolto da «Da rispondere» con lo swipe, torna anche lì
// (solo se nel frattempo nessuno, nemmeno il controllo di WhatsApp, ha cambiato la data).
async function rimettiGruppo(g) {
  const ids = g.msgs.map((m) => m.id);
  if (ids.length) await segnaLetti({ ids, letto: false });
  const r = g.risposto;
  if (r) {
    for (const p of r.prima) {
      const y = S.clienti.find((x) => x.id === p.id);
      if (!y || y.ultimo_da !== 'noi' || y.ultimo_messaggio !== r.giorno) continue;
      try { Object.assign(y, await api('/clienti/' + y.id, { method: 'PUT', body: JSON.stringify({ ultimo_messaggio: p.ultimo_messaggio, ultimo_da: p.ultimo_da }) })); }
      catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
    }
    salvaRisposti(L.risposti.filter((x) => x !== r));
  }
  L.aperto = null;
  avviso(ids.length ? 'Rimesso tra i nuovi' : 'Rimesso in «Senza risposta»');
  if (suMessaggiLite()) disegnaLite();
}

// Scorri la carta verso sinistra: dietro compare «✓ Letto», lasciando oltre metà strada la carta esce e si segna letta.
function scorriPerLeggere(carta, azione, etichetta = '✓ Letto', tipo = '') {
  const sotto = h('div', { class: 'scorri-sotto' + (tipo ? ' ' + tipo : ''), 'aria-hidden': 'true' }, etichetta);
  const scatola = h('div', { class: 'scorri' }, sotto, carta);
  let p = null;
  carta.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    p = { x: e.touches[0].clientX, y: e.touches[0].clientY, dx: 0, deciso: false, orizz: false, ora: Date.now() };
  }, { passive: true });
  carta.addEventListener('touchmove', (e) => {
    if (!p) return;
    const dx = e.touches[0].clientX - p.x;
    const dy = e.touches[0].clientY - p.y;
    if (!p.deciso && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) { p.deciso = true; p.orizz = Math.abs(dx) > Math.abs(dy) * 1.3 && dx < 0; }
    if (!p.orizz) return;
    p.dx = Math.min(0, dx);
    carta.style.transition = 'none';
    carta.style.transform = `translateX(${p.dx}px)`;
    sotto.classList.toggle('pronto', p.dx < -carta.offsetWidth * 0.35);
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  const fine = () => {
    if (!p) return;
    const { dx, orizz, ora } = p;
    p = null;
    if (!orizz) return;
    carta.style.transition = '';
    const veloce = -dx / Math.max(1, Date.now() - ora) > 0.7;
    if (dx < -carta.offsetWidth * 0.35 || (dx < -60 && veloce)) {
      vibra();
      carta.style.transform = 'translateX(-110%)';
      // si chiude partendo dall'altezza vera (una carta aperta può essere alta più di uno schermo)
      scatola.style.maxHeight = scatola.offsetHeight + 'px';
      void scatola.offsetHeight;
      scatola.style.maxHeight = '0px';
      scatola.classList.add('via');
      setTimeout(azione, 220);
    } else {
      carta.style.transform = '';
      sotto.classList.remove('pronto');
    }
  };
  carta.addEventListener('touchend', fine);
  carta.addEventListener('touchcancel', fine);
  // un tocco dopo uno scorrimento non deve aprire la carta
  carta.addEventListener('click', (e) => { if (carta.style.transform && carta.style.transform !== 'none' && carta.style.transform !== '') { e.stopPropagation(); e.preventDefault(); } }, true);
  return scatola;
}

// Piano schede, passo 2 (29/11): «Messaggi» si divide. Novità = cosa è successo (messaggi nuovi e letti);
// Da fare = cosa tocca a noi (in ritardo, da rispondere), in ordine di importanza, col numero nel titolo.
function sezioneMsg(classe, titolo, elementi, coda = null) {
  const x = sezioneLite(titolo, elementi, '', coda);
  x.classList.add('msg-sez', classe);
  return x;
}
function liteNovita() {
  const c = contaLite();
  const nuovi = gruppiMessaggi(true);
  const letti = gruppiMessaggi(false);
  const wa = $('#avviso-wa');
  return [
    invitoApp(),
    wa && !wa.hidden ? h('p', { class: 'avviso-wa' }, wa.textContent) : null,
    sezioneMsg('arancio', `Hanno scritto · ${c.msgTot} ${c.msgTot === 1 ? 'messaggio nuovo' : 'messaggi nuovi'}`, nuovi.map((g) => cartaGruppo(g, true)),
      c.msgTot ? h('button', { type: 'button', class: 'lite-altri', onclick: () => segnaLetti({ tutti: true }).then(() => disegnaLite()) }, 'Segna tutti come letti') : null),
    letti.length ? sezioneMsg('neutro', 'Letti negli ultimi 7 giorni', letti.slice(0, 20).map((g) => cartaGruppo(g, false))) : null,
  ];
}
// Da fare (05/12): la lista delle cose da fare per cliente (paginaDaFare). Le vecchie sezioni «In ritardo» e «Da rispondere»
// non ci sono più: quando un cliente aspetta una risposta, Claude di notte aggiunge la riga «rispondere a …».
function liteDaFare() {
  return [invitoApp(), ...paginaDaFare(disegnaLite)];
}

// Elenco vuoto: dice perché (vista, filtri, ricerca) e offre l'uscita (28/11; dal passo 9 con le viste e i Filtri del computer)
function vuotoClientiLite() {
  const p = (t) => h('p', { class: 'lite-vuoto' }, t);
  const vai = (testo, fn) => h('button', { type: 'button', class: 'lite-altri', onclick: fn }, testo);
  const q = L.cerca.trim();
  const filtri = filtriAttiviCl();
  if (q) {
    // nessun cliente con questo nome, in nessuna vista: si aggiunge da qui (Luca 10/12)
    if (clienteNuovoCercato(q)) return [p(`Nessun cliente con «${q}».`), aggiungiCercato(q)];
    // la ricerca non trova niente qui: dice se lo trova in un'altra vista o senza filtri, e porta lì
    const trovati = S.clienti.filter((c) => !c.archiviato && testoCercato(c).includes(q.toLowerCase()));
    const dove = trovati.some((c) => !CHIUSI.includes(c.stato)) ? 'tutti' : trovati.length ? 'chiusi' : '';
    if (dove && (dove !== vistaCl() || filtri)) {
      return [p(`Nessun cliente qui con «${q}».`), vai(`Cercalo in «${dove === 'tutti' ? 'Tutti' : 'Chiusi'}»${filtri ? ', senza filtri' : ''}`, () => { azzeraFiltriCl(); scegliVistaCl(dove, true); })];
    }
    return [p('Nessun cliente con questa ricerca.')];
  }
  if (vistaCl() === 'miei' && !filtri) return [p(`Nessun lavoro aperto con la tua lettera (${io.lettera}).`), vai('Vedi tutti', () => scegliVistaCl('tutti'))];
  const nome = VISTE_CL.find((x) => x[0] === vistaCl())[1];
  return [p(`Nessun cliente in «${nome}»${filtri ? ' con questi filtri' : ''}.`), filtri ? vai('Azzera filtri', () => { azzeraFiltriCl(); disegnaTabella(); }) : null].filter(Boolean);
}

// Foglio «Filtri» del telefono (passo 9, al posto della fila di pillole): gli stessi gruppi del pannello del computer, con
// bersagli alti almeno 44 px; in fondo «Mostra N clienti» chiude il foglio. A ogni tocco si ridisegna, fermo dov'era.
const foglioFiltriCl = () => lite() && foglioAperto() && !!document.querySelector('#lite-foglio .ff-cl');
function apriFiltriLite(ridisegna = false) {
  const f = $('#lite-foglio');
  const y = ridisegna ? f.scrollTop : 0;
  const { gruppi, scelti } = gruppiFiltriCl();
  const n = quantiClienti(filtratiCl());
  mostraFoglio(h('div', { class: 'ff-cl' },
    h('div', { class: 'ff-testa' }, h('h2', { class: 'ff-titolo' }, 'Filtri'),
      scelti.length ? h('button', { type: 'button', class: 'ff-azzera', onclick: () => { azzeraFiltriCl(); disegnaTabella(); apriFiltriLite(true); } }, 'Azzera') : null),
    ...gruppi,
    h('button', { type: 'button', class: 'pulsante-primo ff-mostra', onclick: () => chiudiFoglio() }, n ? `Mostra ${dettoClienti(n)}` : 'Nessun cliente con questi filtri')));
  if (ridisegna) f.scrollTop = y;
}

// Carta di un cliente nella sezione Clienti: con un solo servizio è la carta di sempre, con più servizi mostra i servizi.
// Dal 05/12 (Luca) apre sempre la scheda del cliente; i servizi si aprono da lì.
function cartaCliente(a, righe) {
  // se l'azienda non si trova (es. /aziende non ha risposto) si usano i servizi della lista
  const tutti = serviziDi(a).length ? serviziDi(a) : righe;
  if (tutti.length <= 1) return cartaLite(righe[0], { apre: a.id ? () => apriCliente(a) : null });
  // a destra la data che decide il posto in lista: quella del servizio più urgente tra quelli che passano filtro, «Miei» e
  // ricerca (righe[0]); sotto tutti i servizi, uno per riga, con il loro stato
  const prossima = dataLavoro(righe[0]);
  // Luca 07/12: niente sigle («S · Sito»), il tipo per intero; la lettera di chi se ne occupa non in «Miei»
  // (sarebbe sempre la tua)
  const conChi = vistaCl() !== 'miei';
  return h('button', { type: 'button', class: 'lite-carta cliente', onclick: () => apriCliente(a) },
    h('span', { class: 'lite-carta-riga' },
      h('span', { class: 'lite-nome-blocco' }, h('b', { class: 'lite-nome' }, a.nome, pallinoClaude(...tutti)), a.persona ? h('span', { class: 'lite-servizio' }, a.persona) : null),
      scadenzaLite(prossima)),
    h('span', { class: 'lite-servizi' }, tutti.map((x) => h('span', { class: 'lite-servizio-riga' },
      h('span', { class: 'lite-servizio-nome' }, nomeServizio(x)),
      h('span', { class: 'lite-servizio-destra' },
        conChi && x.chi ? h('span', { class: 'lite-servizio-chi', title: x.chi.split('/').map((l) => PERSONE[l] || l).join(', ') }, x.chi) : null,
        statoLite(x))))));
}

// Scheda del cliente sul telefono (Luca 05/12, ridisegnata): due linguette.
// «Scheda»: i dati del cliente (chi ci lavora, ultimo messaggio, area cliente, cose da fare), note, servizi e le azioni
// di sempre (+ Servizio, Modifica cliente, Area cliente).
// «Cronologia»: una linea del tempo. Sopra «oggi» quello che arriva (task da fare, eventi, consegne, date del calendario
// del cliente), sotto quello che è successo (task completate, eventi passati, anteprime mandate). Da qui si aggiungono
// task ed eventi (es. «12 gennaio · partenza 2ª campagna pubblicitaria»).
const giornoCrono = (d) => {
  const x = daIso(d);
  const anno = x.getFullYear() !== new Date().getFullYear();
  return x.toLocaleDateString('it-IT', anno ? { day: 'numeric', month: 'short', year: '2-digit' } : { day: 'numeric', month: 'short' });
};
/* ---------- dati in comune tra le schede (Luca 05/12 notte: «tutte le schede si devono aggiornare tra di loro») ----------
   Un dato vive in un posto solo e i valori calcolati escono da qui: scheda del cliente, scheda del servizio, Clienti, Da fare
   e Soldi dicono sempre la stessa cosa. Dopo ogni salvataggio aggiornaTutto() ridisegna tutte le viste. */
function aggiornaTutto() {
  derivaProssime();
  disegnaTabella(); // sul telefono ridisegna anche la pagina aperta (disegnaLite)
  if (S.vista === 'soldi') disegnaSoldi();
  if (!lite() && S.vista === 'dafare') disegnaDaFarePc();
  aggiornaPallinoAgenda();
}
// «Da fare» in una riga (Luca 05/12): «2 task», «1 task scaduta», «3 task, di cui 1 scaduta», «niente»
function riassuntoDaFare(aId) {
  const aperte = aId ? compitiDi(aId) : [];
  const scadute = aperte.filter((t) => t.data && giorniFa(t.data) > 0).length;
  const scad = (n) => `scadut${n === 1 ? 'a' : 'e'}`;
  const testo = !aperte.length ? 'niente' : !scadute ? `${aperte.length} task`
    : scadute === aperte.length ? `${aperte.length} task ${scad(scadute)}` : `${aperte.length} task, di cui ${scadute} ${scad(scadute)}`;
  return { aperte, scadute, testo };
}
// Chi ci lavora: le lettere scritte sui servizi più chi ha task aperte per il cliente (la C del cliente no), in ordine N L G B E
const ORDINE_PERSONE = 'NLGBE';
function lettereLavoro(servizi, aId) {
  const daTask = aId ? compitiDi(aId).map((t) => t.chi) : [];
  return [...new Set([...servizi.flatMap((c) => (c.chi || '').split('/')), ...daTask].filter((x) => x && x !== 'C'))]
    .sort((x, y) => ORDINE_PERSONE.indexOf(x) - ORDINE_PERSONE.indexOf(y));
}

// Moduli aperti nella scheda del cliente con qualcosa di scritto e non salvato: dati, servizio nuovo, task o evento della
// Cronologia (computer, piano PC 2, passo 8: Esc, ×, clic fuori e Indietro chiedono prima di perderlo)
const clienteCambiato = () => moduliCambiati() || [...document.querySelectorAll('#lite-foglio .cl-crono .cmp-modulo')]
  .some((m) => [...m.querySelectorAll('input, textarea, select')].some(cambiato));
// ogni campo ricorda il valore di partenza (come svModulo)
const conInizio = (el) => { for (const i of el.querySelectorAll('input, textarea, select')) i.dataset.inizio = valoreCampo(i); return el; };
// ridisegno = true: la scheda si ridisegna dopo un salvataggio (niente domanda, sul computer resta dov'era)
// «Elimina cliente» (Luca 10/12, scelta 1), nel modulo Modifica dei dati del cliente: per sempre solo chi non ha mai comprato
// niente (con i servizi, le task e l'area cliente; i file restano su Drive). Chi ha comprato o ha soldi registrati si archivia:
// i servizi vanno negli Archiviati e le task aperte in Archiviate, i soldi restano nei Conti. Il server ricontrolla tutto,
// anche le spese del cliente (che non tutti vedono): se risponde 409 si propone di archiviare.
const NON_COMPRATO = ['', 'Niente', 'Rifiutato'];
const haComprato = (c) => !NON_COMPRATO.includes(c.acquistato || '') || lista(c, 'incassi').length > 0 || !!c.mesi_pagati || !!c.fattura || c.pagamento === 'Pagato';
const eVeniello = (a) => (a?.nome || '').trim().toLowerCase() === 'veniello studio';
const quanti = (n, uno, tanti) => (n === 1 ? `1 ${uno}` : `${n} ${tanti}`);
async function eliminaCliente(a) {
  if (!a?.id || eVeniello(a)) return;
  const servizi = serviziDi(a, true);
  // le spese collegate al cliente (commissioni) contano come soldi: se l'app le ha già, niente doppia domanda
  if (servizi.some(haComprato) || (S.spese || []).some((s) => s.azienda_id === a.id)) return archiviaCliente(a);
  const task = (S.compiti || []).filter((t) => t.azienda_id === a.id).length;
  const cosa = [servizi.length ? quanti(servizi.length, 'servizio', 'servizi') : '', task ? quanti(task, 'task', 'task') : '',
    a.area_attiva ? 'l’area cliente (i file restano su Drive)' : ''].filter(Boolean);
  const elenco = cosa.length > 1 ? `${cosa.slice(0, -1).join(', ')} e ${cosa[cosa.length - 1]}` : cosa[0];
  if (!confirm(`Eliminare per sempre «${a.nome}»?\n\n${elenco ? `Spariscono anche ${elenco}. ` : ''}Non si può annullare.`)) return;
  try {
    await api('/aziende/' + a.id, { method: 'DELETE', body: JSON.stringify({ conferma: a.nome }) });
  } catch (e) {
    if (e.stato === 409) return archiviaCliente(a); // ha spese registrate: le vede solo il server
    if (!(e instanceof Silenzioso)) avviso(e.message, true);
    return;
  }
  vibra();
  chiudiFoglio(true);
  avviso('Cliente eliminato');
  await carica();
}

async function archiviaCliente(a) {
  const servizi = serviziDi(a, true).filter((c) => !c.archiviato);
  const task = (S.compiti || []).filter((t) => t.azienda_id === a.id && !t.fatto && !t.archiviato);
  if (!servizi.length && !task.length) { avviso('È già archiviato: è negli Archiviati della versione completa'); return; }
  if (!confirm(`«${a.nome}» ha comprato o ha soldi registrati: non si elimina, per non cancellare i suoi soldi dai Conti.\n\n`
    + `Archiviarlo? Sparisce dai clienti${task.length ? ' e le sue task aperte vanno in Archiviate' : ''}; i soldi restano nei Conti. `
    + 'Si ripristina dagli Archiviati della versione completa.')) return;
  try {
    for (const c of servizi) Object.assign(c, await api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify({ archiviato: 1 }) }));
    for (const t of task) await salvaCompito(t, { archiviato: true });
  } catch (e) {
    if (!(e instanceof Silenzioso)) avviso(e.message, true);
    await carica();
    return;
  }
  vibra();
  chiudiFoglio(true);
  avviso('Cliente archiviato');
  await carica();
}

function apriCliente(a, linguetta = L.linguettaCliente || 'scheda', ridisegno = false) {
  if (!a) return;
  if (!lite() && !ridisegno && foglioAperto() && foglioCambiato() && !confirm('Ci sono modifiche non salvate. Chiudere senza salvare?')) return;
  const y = ridisegno && !lite() && foglioAperto() ? $('#lite-foglio').scrollTop : null;
  foglioCambiato = () => !lite() && clienteCambiato();
  if (!a.id) linguetta = 'scheda';
  // Luca 10/12 sera: «Mappa» si chiama «Roadmap» e prende dentro la Cronologia («va tolta oppure cambiata di nome»): in alto
  // quello che arriva (la Cronologia di prima), sotto i passi fatti (la Mappa di prima). Le linguette vecchie portano lì.
  if (linguetta === 'cronologia' || linguetta === 'mappa') linguetta = 'roadmap';
  L.linguettaCliente = linguetta;
  const servizi = serviziDi(a);
  servizi.forEach(vistaDaClaude);
  const linguette = a.id ? h('div', { class: 'lite-segmenti cl-linguette', role: 'tablist', 'aria-label': 'Scheda del cliente' },
    // Roadmap (Luca 10/12 sera; prima Cronologia e Mappa, PIANO-mappa-e-notion.md): quello che arriva e i passi fatti
    [['scheda', 'Scheda'], ['roadmap', 'Roadmap']].map(([k, nome]) => h('button', { type: 'button', role: 'tab', class: linguetta === k ? 'scelto' : '', 'aria-selected': String(linguetta === k),
      onclick: () => { if (linguetta !== k) apriCliente(a, k); } }, nome))) : null;
  // Luca 11/12 («il tasto + per aggiungere task o evento mettilo nella scheda principale»): il «+» sta in alto a destra della
  // scheda, sulla riga di ←, e si vede in tutte e due le linguette (prima era accanto a «In arrivo», nella Roadmap, dove
  // andranno le pillole dei servizi, fase 5 del piano). Dopo il salvataggio si ridisegna la linguetta aperta, restando lì.
  const dopoAggiunta = () => {
    const f = $('#lite-foglio');
    if (!foglioAperto() || !f.querySelector(`.cl-scheda[data-azienda="${a.id}"]`)) return;
    const roadmap = f.querySelector('.cl-roadmap');
    if (roadmap) { for (const b of roadmap.children) b.rinfresca?.(); return; }
    const yy = f.scrollTop;
    apriCliente(a, L.linguettaCliente, true);
    f.scrollTop = yy;
  };
  // Roadmap per servizio (Luca 11/12, «metti un tasto per scegliere che Roadmap vedere: servizio singolo A, B o insieme»,
  // PIANO-mappa-e-notion.md fase 5): per i clienti con più servizi, sotto «Scheda | Roadmap», le pillole «Tutti · A · B».
  // La scelta resta finché si guarda questo cliente (aprendo un altro cliente, o chiudendo la scheda, torna «Tutti»); la
  // usano anche il «+» (servizio di partenza della task o dell'evento nuovi).
  if (L.roadmapServizio?.a !== a.id) L.roadmapServizio = { a: a.id, s: null };
  if (L.roadmapServizio.s && !servizi.some((c) => c.id === L.roadmapServizio.s)) L.roadmapServizio.s = null;
  const sScelto = L.roadmapServizio.s;
  const scegliServizio = (id) => {
    if (L.roadmapServizio.s === id) return;
    L.roadmapServizio.s = id;
    const f = $('#lite-foglio');
    const yy = f.scrollTop;
    apriCliente(a, 'roadmap', true);
    f.scrollTop = yy;
  };
  const conServizi = linguetta === 'roadmap' && a.id && servizi.length > 1;
  // le voci: «Completo» (tutti i servizi insieme, parola di Luca) e poi i servizi, col nome corto
  const voci = [[null, 'Completo', 'Tutti i servizi insieme'], ...servizi.map((c) => [c.id, nomeCortoServizio(c, servizi), nomeServizio(c)])];
  // computer: le pillole, c'è spazio
  const pillole = conServizi && !lite()
    ? h('div', { class: 'cl-pillole', role: 'tablist', 'aria-label': 'Roadmap di quale servizio' },
      voci.map(([id, nome, intero]) => h('button', { type: 'button', role: 'tab', class: 'cl-pillola' + (sScelto === id ? ' scelta' : ''),
        'aria-selected': String(sScelto === id), title: intero, onclick: () => scegliServizio(id) }, nome)))
    : null;
  // telefono (Luca 11/12, sulla foto: «al posto delle pillole un pulsante, anche solo testo sottolineato, "Completo"; se si
  // preme passa a "Sito", si ripreme e passa a "Social"; meno ingombrante»): a destra di «In arrivo», un tocco passa al
  // servizio dopo e dall'ultimo torna a «Completo»
  const iOra = Math.max(0, voci.findIndex(([id]) => id === sScelto));
  const dopo = voci[(iOra + 1) % voci.length];
  const giro = conServizi && lite()
    ? h('button', { type: 'button', class: 'cl-servizio-giro', title: `Roadmap: ${voci[iOra][1]}. Tocca per passare a ${dopo[1]}`,
      'aria-label': `Roadmap: ${voci[iOra][2]}. Tocca per passare a ${dopo[1]}`, onclick: () => scegliServizio(dopo[0]) }, voci[iOra][1])
    : null;
  const piu = a.id ? h('span', { class: 'cl-aggiungi-piu' }, menuAzioni([
    ['Nuova task', () => apriVeloce({ aziendaId: a.id, servizioId: L.roadmapServizio?.a === a.id ? L.roadmapServizio.s : null, ridisegna: dopoAggiunta })],
    ['Nuovo evento', () => apriEventoVeloce({ cid: (L.roadmapServizio?.a === a.id && L.roadmapServizio.s) || (servizi[0] || serviziDi(a, true)[0])?.id,
      nomeCliente: a.nome, ridisegna: dopoAggiunta })]],
  { icona: 'piu', titolo: 'Aggiungi una task o un evento' })) : null;
  // foglio alto quasi tutto lo schermo (Luca 05/12: «la farei più grande e più ordinata»)
  // Luca 09/12 (Clienti come Da fare): la testata della task aperta, cioè ← in alto a sinistra al posto della ×, poi il nome
  // grande e sotto, in grigio, la persona o la città
  mostraFoglio(h('div', { class: 'cl-foglio cl-scheda', 'data-azienda': a.id ? String(a.id) : null },
    testaScheda(null, a.nome, a.persona, null, piu),
    linguette,
    pillole,
    ...(linguetta === 'roadmap' ? [h('div', { class: 'cl-roadmap' }, cronologiaCliente(a, sScelto, giro), mappaCliente(a, sScelto))] : schedaCliente(a, servizi))));
  if (y != null) $('#lite-foglio').scrollTop = y;
  const roadmap = $('#lite-foglio .cl-roadmap');
  if (roadmap) pontiRoadmap(roadmap);
}

// Luca 11/12, sulla foto («al posto di ripetere il checkpoint collega il checkpoint sotto con una linea che si spezza se
// incontra testo e poi riprende»): la linea del tempo della Roadmap è una sola, da «In arrivo» ai Completati. Tra un blocco
// di righe e il successivo (riga OGGI, titolo «Completati», mesi) un pezzo di linea, il «ponte», va dal fondo dell'ultima
// riga alla cima della prima del blocco dopo; dove c'è testo nella colonna della linea (il titolo «Completati») la linea si
// interrompe, perché il titolo le sta sopra col suo fondo. Le righe ai capi di un ponte non tagliano la loro linea al pallino
// (classi cl-ponte-giu e cl-ponte-su). Si ridisegna quando cambia qualcosa nelle due parti o l'altezza della Roadmap.
function pontiRoadmap(roadmap) {
  let attesa = 0;
  const disegna = () => {
    attesa = 0;
    if (!roadmap.isConnected) return;
    for (const p of roadmap.querySelectorAll(':scope > .cl-ponte')) p.remove();
    for (const r of roadmap.querySelectorAll('.cl-ponte-giu, .cl-ponte-su')) r.classList.remove('cl-ponte-giu', 'cl-ponte-su');
    const base = roadmap.getBoundingClientRect();
    const blocchi = [...roadmap.querySelectorAll('.cl-linea')].filter((b) => b.querySelector('.cl-punto'));
    for (let i = 0; i + 1 < blocchi.length; i++) {
      const fine = [...blocchi[i].querySelectorAll('.cl-punto')].pop();
      const inizio = blocchi[i + 1].querySelector('.cl-punto');
      const sopra = fine.closest('.cl-voce');
      const sotto = inizio.closest('.cl-voce');
      if (!sopra || !sotto) continue;
      sopra.classList.add('cl-ponte-giu');
      sotto.classList.add('cl-ponte-su');
      const rp = fine.getBoundingClientRect();
      const da = sopra.getBoundingClientRect().bottom - base.top;
      const a = sotto.getBoundingClientRect().top - base.top;
      if (a - da < 1) continue;
      roadmap.append(h('span', { class: 'cl-ponte', 'aria-hidden': 'true', style: `left:${rp.left + rp.width / 2 - base.left}px;top:${da}px;height:${a - da}px` }));
    }
  };
  // un attimo dopo il cambiamento (setTimeout e non requestAnimationFrame: così si disegna anche con la pagina in secondo piano)
  const presto = () => { if (!attesa) attesa = setTimeout(disegna, 30); };
  const mo = new MutationObserver(presto);
  for (const parte of roadmap.querySelectorAll(':scope > .cl-crono')) mo.observe(parte, { childList: true, subtree: true });
  if (typeof ResizeObserver === 'function') new ResizeObserver(presto).observe(roadmap);
  presto();
}

// Testata delle schede del cliente e del servizio (Luca 09/12, come la task aperta di Da fare): in alto a sinistra «←» che
// chiude, oppure «‹» che torna indietro (indietro = funzione); sopra il titolo, in piccolo, dove si è (sopra = [testo, tocco]);
// il titolo grande; sotto, in grigio, il dettaglio (persona o città). Sul computer la × in alto a destra non c'è più: si chiude
// con ←, Esc o un clic fuori, come la task aperta.
// destra = quello che sta in alto a destra, sulla stessa riga di ← (11/12: il «+» della scheda del cliente)
function testaScheda(indietro, titolo, sotto = '', sopra = null, destra = null) {
  return [
    h('div', { class: 'cmp-det-barra' },
      h('button', { type: 'button', class: 'cmp-det-indietro', 'aria-label': indietro ? 'Torna indietro' : 'Chiudi', title: indietro ? 'Torna indietro' : 'Chiudi',
        onclick: indietro || (() => chiudiFoglio()) }, indietro ? '‹' : '←'),
      h('span', { class: 'cmp-det-spazio' }), destra),
    sopra ? (sopra[1] ? h('button', { type: 'button', class: 'cmp-det-sopra', onclick: sopra[1] }, sopra[0], h('i', { class: 'cl-freccia', 'aria-hidden': 'true' }, '›'))
      : h('p', { class: 'cmp-det-sopra' }, sopra[0])) : null,
    h('h2', { class: 'cmp-det-titolo cl-scheda-titolo' }, titolo),
    sotto ? h('p', { class: 'cl-scheda-sotto' }, sotto) : null,
  ];
}

// Pulsanti Drive · Sito della scheda del cliente (Luca 09/12; il 10/12 sera «togliamo Notion»: il pulsante Notion non c'è più,
// il link resta nel database). Drive apre l'app su Android (apriDrive) con l'account di Veniello; il Sito è il link del primo
// servizio che ce l'ha (si cambia dalla scheda del servizio).
function pulsantiLink(a, conLink, modifica) {
  const drive = /^https:\/\/drive\.google\.com\//.test(a.drive_link || '') ? a.drive_link : '';
  const sito = conLink ? conLink.link : '';
  const conAccount = conAccountDrive;
  const tasto = (nome, url, apri, vuoto) => h('button', { type: 'button', class: 'cl-link' + (url ? '' : ' spento'),
    'aria-label': url ? `Apri ${nome}` : `${nome}: aggiungi il link`, onclick: url ? apri : vuoto },
    h('span', null, nome), h('i', { 'aria-hidden': 'true' }, url ? '↗' : '+'));
  return h('div', { class: 'cl-links' },
    tasto('Drive', drive, () => apriDrive(conAccount(drive)), () => modifica('drive_link')),
    tasto(sito && /instagram\.com/i.test(sito) ? 'Instagram' : 'Sito', sito, () => window.open(sito, '_blank', 'noopener'),
      () => avviso('Il link del sito si aggiunge nella scheda del servizio')));
}

function schedaCliente(a, servizi) {
  const archiviati = serviziDi(a, true).filter((c) => c.archiviato);
  // un servizio = una riga: nome e stato (le cose da fare sono già in «Da fare»), tocco = scheda del servizio
  const rigaServizio = (c) => h('button', { type: 'button', class: 'cl-riga', onclick: () => apriServizio(c) },
    h('span', { class: 'cl-riga-nome' }, nomeServizio(c)), h('span', { class: 'cl-riga-valore' }, statoLite(c), h('i', { class: 'cl-freccia' }, '›')));
  // i moduli si aprono sotto la loro sezione: dati del cliente o servizi
  const moduloCl = h('div', { class: 'lite-modifica cl-modulo-sez', hidden: true });
  const moduloServ = h('div', { class: 'lite-modifica cl-modulo-sez', hidden: true });
  const apriModulo = (tipo, fuoco = null) => {
    if (!a.id) return;
    const modulo = tipo === 'cliente' ? moduloCl : moduloServ;
    const campi = tipo === 'cliente'
      ? [['nome', 'Nome del cliente', a.nome], ['persona', 'Persona o città', a.persona], ['note', 'Note sul cliente', a.note],
        ['drive_link', 'Link Drive (cartella del cliente)', a.drive_link]]
      : [['servizio', 'Che servizio è (es. «Reel ogni mese», «Sito»)', ''], ['stato', 'Stato', 'Contatto']];
    const input = Object.fromEntries(campi.map(([k, , v]) => [k, k === 'note' ? h('textarea', { rows: '3', maxlength: '3000' }) : k === 'stato' ? selezione('stato', STATI, v, '—', ETICHETTE_STATO)
      : /_link$/.test(k) ? h('input', { type: 'url', value: v || '', maxlength: '500', inputmode: 'url', autocomplete: 'off', placeholder: 'https://drive.google.com/drive/folders/…' })
      : h('input', { type: 'text', value: v || '', maxlength: '300' })]));
    if (input.note) input.note.value = a.note || '';
    let inCorso = false; // computer: con Invio un secondo salvataggio partirebbe prima della fine del primo (servizio doppio)
    const salva = async () => {
      if (inCorso) return;
      inCorso = true;
      try {
        if (tipo === 'cliente') {
          const r = await api('/aziende/' + a.id, { method: 'PUT', body: JSON.stringify({ nome: input.nome.value.trim(), persona: input.persona.value.trim(), note: input.note.value.trim(),
            drive_link: input.drive_link.value.trim() }) });
          Object.assign(a, r);
          await carica();
        } else {
          if (!input.servizio.value.trim()) { avviso('Inserisci il servizio', true); return; }
          const nuovo = await api('/clienti', { method: 'POST', body: JSON.stringify({ cliente: a.persona ? `${a.nome} (${a.persona})` : a.nome, servizio: input.servizio.value.trim(), stato: input.stato.value || 'Contatto', azienda_id: a.id, chi: io?.lettera || '' }) });
          S.clienti.unshift(nuovo);
        }
        avviso('Modulo salvato');
        vibra();
        // ridisegno: niente domanda «modifiche non salvate» (il modulo è appena stato salvato) e, sul computer, la scheda resta dov'era
        // (computer: solo se la scheda è ancora aperta; se nel frattempo l'hai chiusa non si riapre)
        if (lite() || modulo.isConnected) apriCliente(a, 'scheda', true);
        disegnaTabella();
      } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); } finally { inCorso = false; }
    };
    modulo.replaceChildren(...campi.map(([k, etichetta]) => h('label', { class: 'lite-campo' }, h('span', null, etichetta), input[k])),
      h('div', { class: 'lite-azioni' }, h('button', { type: 'button', class: 'pulsante-primo', onclick: salva }, tipo === 'cliente' ? 'Salva' : 'Aggiungi servizio'),
        h('button', { type: 'button', class: 'pulsante-quieto', onclick: () => { modulo.hidden = true; } }, 'Annulla')),
      // «Elimina cliente» (Luca 10/12): rosso e sottolineato, a destra sotto «Salva»; «Veniello Studio» non ce l'ha
      ...(tipo === 'cliente' && !eVeniello(a) ? [h('div', { class: 'cl-elimina-riga' },
        h('button', { type: 'button', class: 'cl-elimina', onclick: () => eliminaCliente(a) }, 'Elimina cliente'))] : []));
    // computer: i campi ricordano il valore di partenza (testo non salvato) e Invio salva (nelle note Ctrl+Invio), come i moduli
    // della scheda del servizio (piano PC 2, passi 7 e 8)
    if (!lite()) {
      conInizio(modulo);
      modulo.onkeydown = (e) => {
        if (e.key !== 'Enter' || e.isComposing) return;
        const t = e.target;
        if (t.tagName === 'TEXTAREA' ? !(e.ctrlKey || e.metaKey) : t.tagName !== 'INPUT') return;
        e.preventDefault();
        salva();
      };
    }
    modulo.hidden = false;
    setTimeout(() => { const el = (fuoco && input[fuoco]) || modulo.querySelector('input, textarea'); el?.focus(); if (fuoco) el?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 50);
  };
  // dati in breve (Luca 05/12, versione C): una riga ciascuno, niente ripetizioni («al massimo riassumere»); ogni riga che
  // ha un dettaglio porta alla scheda del servizio, sulla linguetta giusta, e ‹ riporta al cliente.
  // Da fare e Chi ci lavora escono dalle stesse funzioni della scheda del servizio: le due schede dicono sempre la stessa cosa.
  const { scadute, testo: daFare } = riassuntoDaFare(a.id);
  const lettere = lettereLavoro(servizi, a.id);
  const ultimo = servizi.filter((c) => c.ultimo_messaggio).sort((x, y) => y.ultimo_messaggio.localeCompare(x.ultimo_messaggio))[0];
  const vaiCompleta = (c, k) => apriServizio(c, k === 'soldi' ? 'soldi' : 'scheda');
  // soldi (solo G e L, come la linguetta Soldi della scheda completa): quanto manca su tutti i servizi, icone della pagina Soldi
  const comprati = servizi.filter((c) => COMPRATO.includes(c.acquistato) && c.valore);
  const manca = somma(servizi, daIncassare);
  const daPagare = servizi.filter((c) => daIncassare(c) > 0).sort((x, y) => daIncassare(y) - daIncassare(x));
  const soldi = !io?.lettera || !comprati.length ? null : manca > 0
    ? h('span', { class: 'lite-importo ' + (daPagare.some(pagInRitardo) ? 'ritardo' : 'attesa') },
      daPagare.every(daVerificare) ? h('b', { class: 'pag-q', 'aria-hidden': 'true' }, '?') : iconaPag('attesa'), euro(manca))
    : h('span', { class: 'lite-importo' }, iconaPag('tutto'), 'saldato');
  // da quando è cliente: la data richiesta più vecchia tra i servizi
  const primo = servizi.filter((c) => c.data_richiesta).sort((x, y) => x.data_richiesta.localeCompare(y.data_richiesta))[0];
  const conLink = servizi.find((c) => linkSicuro(c.link));
  // note: quelle del cliente e i punti veloci dei servizi (al massimo 3), in una sezione sola
  const punti = servizi.flatMap((c) => (c.punti || '').split('\n').map((x) => x.trim()).filter(Boolean).map((x) => [c, x])).slice(0, 3);
  // Luca 05/12: più ordinata, meno pulsanti. Dati in un elenco a righe (etichetta a sinistra, valore a destra); le righe
  // che portano da qualche parte hanno la freccia. «Modifica» sta accanto al titolo, «+ Servizio» in fondo ai servizi.
  const riga = (etichetta, valore, tocco = null, classe = '') => h(tocco ? 'button' : 'div', { type: tocco ? 'button' : null, class: 'cl-riga' + (classe ? ' ' + classe : ''), onclick: tocco },
    h('span', { class: 'cl-riga-nome' }, etichetta), h('span', { class: 'cl-riga-valore' }, valore, tocco ? h('i', { class: 'cl-freccia' }, '›') : null));
  const titolo = (testo, azione = null) => h('div', { class: 'cl-sez-testa' }, h('h3', { class: 'lite-f-titoletto' }, testo), azione);
  return [
    titolo('Dati del cliente', a.id ? h('button', { type: 'button', class: 'cl-sez-azione', onclick: () => apriModulo('cliente') }, 'Modifica') : null),
    h('div', { class: 'cl-gruppo' },
      // Luca 09/12 (Clienti come Da fare): «Da fare» apre l'elenco delle task del cliente, lo stesso di Da fare › Task clienti
      // (con Completata, stellina, sottotask…); la Cronologia resta nella sua linguetta
      a.id ? riga('Da fare', daFare, () => apriTaskCliente(a, () => {}, () => apriCliente(a, 'scheda')), scadute ? 'ritardo' : '') : null,
      soldi ? riga('Conti', soldi, () => vaiCompleta(daPagare[0] || comprati[0], 'soldi')) : null,
      riga('Responsabile', lettere.length ? lettere.map((l) => PERSONE[l] || l).join(', ') : 'nessuno', servizi.length ? () => vaiCompleta(servizi[0], 'panoramica') : null),
      // dalla scheda completa i messaggi non si vedono (stanno su WhatsApp Business): solo da leggere; senza data non c'è
      ultimo ? riga('Ultimo messaggio', testoScadenza(ultimo.ultimo_messaggio.slice(0, 10)) + (ultimo.ultimo_da === 'cliente' ? ' · il cliente' : ultimo.ultimo_da === 'noi' ? ' · Veniello' : '')) : null,
      primo ? riga('Cliente da', new Date(primo.data_richiesta.slice(0, 10) + 'T12:00').toLocaleDateString('it-IT', { month: 'short', year: 'numeric' }), () => vaiCompleta(primo, 'panoramica')) : null),
    // Link (Luca 09/12, piano gestionale/PIANO-link-notion-drive.md): il gestionale è il primo punto, per approfondire
    // si va su Notion (piani, appunti) o su Drive (file). Un pulsante senza link è spento: il tocco apre «Modifica» sul campo.
    a.id ? pulsantiLink(a, conLink, (campo) => apriModulo('cliente', campo)) : null,
    // area cliente subito sotto il riquadro (Luca 05/12): «Modifica» e non «Attiva», sennò sembra che il tocco la accenda subito
    a.id ? h('button', { type: 'button', class: 'cl-area-spenta cl-area-cliente', onclick: () => apriArea(a) }, `Area cliente ${a.area_attiva ? 'attiva' : 'non attiva'} · `, h('span', null, 'Modifica ›')) : null,
    moduloCl,
    a.note || punti.length ? titolo('Note') : null,
    a.note ? h('button', { type: 'button', class: 'lite-note cl-note', onclick: (e) => e.currentTarget.classList.toggle('aperte') }, a.note) : null,
    punti.length ? h('button', { type: 'button', class: 'cl-punti', onclick: () => vaiCompleta(punti[0][0], 'panoramica') }, punti.map(([, x]) => h('span', null, x))) : null,
    titolo(`Servizi · ${servizi.length}`),
    servizi.length ? h('div', { class: 'cl-gruppo' }, servizi.map(rigaServizio)) : null,
    // Luca 05/12: fuori dalla casella, al centro, scritto per intero
    a.id ? h('button', { type: 'button', class: 'cl-aggiungi', onclick: () => apriModulo('servizio') }, '+ Aggiungi servizio') : null,
    moduloServ,
    // computer (piano PC 2, passo 8): gli archiviati si aprono da qui (nella loro scheda c'è «Ripristina il servizio»)
    archiviati.length && !lite() ? titolo(`Archiviati · ${archiviati.length}`) : null,
    archiviati.length && !lite() ? h('div', { class: 'cl-gruppo' }, archiviati.map((c) => h('button', { type: 'button', class: 'cl-riga cl-archiviato', onclick: () => apriServizio(c) },
      h('span', { class: 'cl-riga-nome' }, nomeServizio(c)), h('span', { class: 'cl-riga-valore' }, 'archiviato', h('i', { class: 'cl-freccia' }, '›'))))) : null,
    archiviati.length && lite() ? h('p', { class: 'lite-nota' }, archiviati.length === 1 ? 'Più 1 archiviato (si vede dalla versione completa).' : `Più ${archiviati.length} archiviati (si vedono dalla versione completa).`) : null,
  ].filter(Boolean);
}

// «Nuovo cliente» del computer (piano PC 2, passo 10a): un modulo piccolo nel pannello a destra (nome, persona o città, primo
// servizio, stato), poi la scheda del cliente. Sul telefono (Luca 10/12) si apre dalla ricerca di Clienti, «+ Aggiungi «X» come
// nuovo cliente», con il nome già scritto (iniziale), in un foglio dal basso. Il servizio nasce come con «+ Aggiungi servizio»
// della scheda del cliente (POST /clienti, il server non cambia) e il server crea il cliente dal nome «Nome (persona)», o lo
// collega a quello che ha già lo stesso nome (lib/aziende.js): in quel caso il modulo lo dice prima.
function apriNuovoCliente(iniziale = '') {
  iniziale = typeof iniziale === 'string' ? iniziale.trim().slice(0, 150) : '';
  const nome = h('input', { type: 'text', maxlength: '150', autocomplete: 'off', placeholder: 'Es. Pizzeria Da Gino', value: iniziale });
  const persona = h('input', { type: 'text', maxlength: '120', autocomplete: 'off', placeholder: 'Facoltativo' });
  // sul telefono più corta: quella intera si tagliava
  const servizio = h('input', { type: 'text', maxlength: '300', autocomplete: 'off', placeholder: lite() ? 'Es. «Sito» (si può scrivere dopo)' : 'Es. «Reel ogni mese», «Sito» (si può scrivere dopo)' });
  const stato = selezione('stato', STATI, 'Contatto', '—', ETICHETTE_STATO);
  const gia = h('p', { class: 'lite-nota nc-gia', hidden: true });
  const chiaveNome = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9àèéìòù]+/g, ' ').trim(); // come lib/aziende.js
  const esistente = () => { const k = chiaveNome(nome.value); return k ? (S.aziende || []).find((a) => chiaveNome(a.nome) === k) : null; };
  const controllaGia = () => { const a = esistente(); gia.hidden = !a; gia.textContent = a ? `C’è già il cliente «${a.nome}»: il servizio si aggiunge ai suoi.` : ''; };
  nome.addEventListener('input', controllaGia);
  controllaGia(); // anche per il nome già scritto dalla ricerca (es. un cliente archiviato, che la ricerca del telefono non mostra)
  let inCorso = false; // Invio e clic insieme non creano due clienti
  const salva = async () => {
    if (inCorso) return;
    const n = nome.value.trim();
    const p = persona.value.trim();
    if (!n) { avviso('Inserisci il nome del cliente', true); nome.focus(); return; }
    const giaC = esistente();
    inCorso = true;
    const bottone = radice.querySelector('.pulsante-primo');
    bottone.disabled = true;
    try {
      // cliente che c'è già: il servizio nasce col suo nome e il suo collegamento, come «+ Aggiungi servizio» nella sua scheda
      const cliente = giaC ? (giaC.persona ? `${giaC.nome} (${giaC.persona})` : giaC.nome) : p ? `${n} (${p})` : n;
      const nuovo = await api('/clienti', { method: 'POST', body: JSON.stringify({ cliente, ...(giaC ? { azienda_id: giaC.id } : {}), servizio: servizio.value.trim(), stato: stato.value || 'Contatto', data_richiesta: oggiIso(), chi: io?.lettera || '' }) });
      S.clienti.unshift(nuovo);
      // il cliente nuovo arriva con /aziende: si rileggono i dati (come «Modifica» nella scheda del cliente)
      try { await carica(); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
      const c = S.clienti.find((x) => x.id === nuovo.id) || nuovo;
      avviso(giaC ? 'Servizio aggiunto' : 'Cliente creato');
      vibra();
      inCorso = false;
      if (radice.isConnected && foglioAperto()) apriCliente(aziendaDi(c), 'scheda', true);
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); } finally { inCorso = false; if (bottone.isConnected) bottone.disabled = false; }
  };
  const campi = [['Nome del cliente', nome], ['Persona o città', persona], ['Primo servizio', servizio], ['Stato', stato]];
  const radice = h('div', { class: 'cl-foglio nc-foglio' },
    h('div', { class: 'lite-f-testa' }, h('div', null, h('h2', null, 'Nuovo cliente')),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: () => chiudiFoglio() }, '×')),
    h('div', { class: 'lite-modifica' },
      ...campi.map(([etichetta, controllo]) => h('label', { class: 'lite-campo' }, h('span', null, etichetta), controllo)),
      gia,
      h('div', { class: 'lite-azioni' }, h('button', { type: 'button', class: 'pulsante-primo', onclick: salva }, 'Crea il cliente'),
        h('button', { type: 'button', class: 'pulsante-quieto', onclick: () => chiudiFoglio() }, 'Annulla'))));
  // Invio salva (come gli altri moduli del pannello). Sul telefono (10/12) l'Invio della tastiera passa al campo dopo e salva
  // dall'ultimo: il nome arriva già scritto dalla ricerca e non deve creare il cliente prima di persona e servizio.
  const testi = [nome, persona, servizio];
  if (lite()) testi.forEach((i, n) => i.setAttribute('enterkeyhint', n < testi.length - 1 ? 'next' : 'done'));
  radice.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.target.tagName !== 'INPUT') return;
    e.preventDefault();
    const n = testi.indexOf(e.target);
    if (lite() && n >= 0 && n < testi.length - 1) testi[n + 1].focus(); else salva();
  });
  if (mostraFoglio(radice) === false) return;
  // con qualcosa scritto, chiudendo (×, Esc, clic fuori, Indietro) chiede prima (il nome arrivato dalla ricerca non conta);
  // mentre salva il pannello non si chiude
  foglioCambiato = () => nome.value.trim() !== iniziale || [persona, servizio].some((i) => i.value.trim()) || stato.value !== 'Contatto';
  foglioBloccato = () => inCorso;
  setTimeout(() => { nome.focus(); if (iniziale) nome.setSelectionRange(iniziale.length, iniziale.length); }, 60);
}

// Icone piccole sulla linea del tempo (Cronologia e Mappa): al posto del pallino, a tratto come le altre del gestionale.
const ICONE_CRONO = {
  evento: '<rect x="4" y="5.5" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
  consegna: '<path d="M6.5 21V3.8"/><path d="M6.5 4.5h11l-2.6 4.2 2.6 4.3h-11"/>',
  calendario: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c1.2-3.6 4-5.2 7-5.2s5.8 1.6 7 5.2"/>',
  anteprima: '<path d="M21 3.5L3 10.8l7.2 2.7 2.7 7.2z"/><path d="M10.2 13.5L21 3.5"/>',
  fatta: '<path d="M5 12.8l4.4 4.4L19 7.5"/>',
  // obiettivo della Mappa (Luca 09/12): un bersaglio
  obiettivo: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="3.8"/>',
};
function puntoCrono(k) {
  const p = h('span', { class: 'cl-punto' + (ICONE_CRONO[k] ? ' ic' : ''), 'aria-hidden': 'true' });
  if (ICONE_CRONO[k]) p.innerHTML = `<svg class="cl-ic" viewBox="0 0 24 24" focusable="false">${ICONE_CRONO[k]}</svg>`;
  return p;
}
// Roadmap per servizio (Luca 11/12, gestionale/PIANO-mappa-e-notion.md, fase 5): il servizio sta sulla task principale
// (`servizio_id`, vuoto = tutto il cliente); una sottotask prende quello della sua principale, cercata tra le task della
// pagina e, se serve, nella mappa letta del cliente. Principale non trovata = tutto il cliente.
function servizioTask(t, altre = []) {
  if (!t) return null;
  if (!t.padre_id) return t.servizio_id || null;
  const p = (S.compiti || []).find((y) => y.id === t.padre_id) || altre.find((y) => y.id === t.padre_id);
  return p?.servizio_id || null;
}
// nome corto di un servizio (pillole della Roadmap, etichetta dei pannelli): il tipo («Sito», «Social»…); se due servizi
// del cliente hanno lo stesso tipo, o non ce l'hanno, il nome scritto nel servizio
function nomeCortoServizio(c, servizi) {
  const b = tipoBreve(c);
  return b && servizi.filter((x) => tipoBreve(x) === b).length === 1 ? b : String(c.servizio || nomeServizio(c)).slice(0, 28);
}
// etichetta-menu dei pannelli rapidi per scegliere il servizio: un elenco del telefono (Indietro e la scelta li gestisce
// il telefono); conTutti = c'è anche «Tutto il cliente» (le task sì, gli eventi no: un evento è sempre di un servizio)
function sceltaServizio(servizi, attuale, cambia, conTutti = true) {
  const s = h('select', { class: 'cmp-v-chip cmp-v-servizio', 'aria-label': 'Servizio', title: 'Di quale servizio' },
    ...(conTutti ? [h('option', { value: '' }, 'Tutto il cliente')] : []),
    ...servizi.map((c) => h('option', { value: String(c.id) }, nomeCortoServizio(c, servizi))));
  s.value = attuale ? String(attuale) : conTutti ? '' : String(servizi[0]?.id || '');
  s.addEventListener('change', () => cambia(s.value ? Number(s.value) : null));
  return s;
}
// Luca 11/12 («la parte cliccabile di ogni task ridimensionala: si finisce per premerci per sbaglio toccando la zona nera a
// destra»): sul telefono una riga della Roadmap risponde solo fino a poco dopo la fine del suo testo (titolo, riga grigia,
// nota: la riga più lunga); il vuoto a destra non apre niente e non si illumina. Sul computer la riga resta tutta
// cliccabile (col mouse non succede e a destra compaiono i pulsanti); Invio da tastiera vale sempre (detail = 0).
// La riga del giorno chiuso no: lì a destra c'è la freccia.
const MARGINE_TOCCO = 24;
function destraTesto(riga) {
  let destra = 0;
  for (const n of riga.querySelectorAll('.cl-cosa > :is(.cl-testo, .cl-meta, .cl-dett)')) {
    const r = document.createRange();
    r.selectNodeContents(n);
    destra = Math.max(destra, r.getBoundingClientRect().right);
  }
  return destra;
}
function soloSulTesto(riga, tocco) {
  const fuori = (x) => lite() && destraTesto(riga) > 0 && x > destraTesto(riga) + MARGINE_TOCCO;
  riga.addEventListener('pointerdown', (e) => riga.classList.toggle('fuori', fuori(e.clientX)));
  riga.addEventListener('click', (e) => { if (e.detail !== 0 && fuori(e.clientX)) return; tocco(); });
  return riga;
}

// Linea del tempo del cliente (Luca 05/12).
// servizio = id del servizio scelto con le pillole (Roadmap per servizio, Luca 11/12): solo le sue cose, più quelle di tutto
// il cliente (task senza servizio, o di un servizio chiuso, che non ha pillola); le date del calendario del cliente solo in
// «Tutti»
// giro = il testo «Completo / Sito / Social» del telefono, a destra di «In arrivo» (apriCliente; Luca 11/12)
function cronologiaCliente(a, servizio = null, giro = null) {
  const box = h('div', { class: 'cl-crono' });
  const tutti = serviziDi(a, true);
  const ids = new Set(tutti.map((c) => c.id));
  const conPillola = new Set(serviziDi(a).map((c) => c.id));
  const vale = (s) => !servizio || !s || s === servizio || !conPillola.has(s);
  // date del calendario che vede il cliente nella sua area: si leggono una volta, quando si apre la Cronologia
  let calendario = a.calendarioLetto || null;
  if (!calendario) {
    calendario = [];
    api(`/aziende/${a.id}/area`).then((d) => { a.calendarioLetto = d.calendario || []; calendario = a.calendarioLetto; if (box.isConnected) disegna(); }).catch(() => {});
  }
  let aggiunta = null; // modulo aperto in cima: «task» o «evento»
  // (10/12 sera) il modulo vecchio dell’evento non c’è più: nuovo e modifica nel pannello rapido, apriEventoVeloce
  // Luca 05/12 (scelte 8C, 10B, 12A, 13B, 14A): in «In arrivo» prima le scadute, poi la riga OGGI, poi il resto; sulle task
  // lo stesso swipe di Da fare; al posto del pallino, icone piccole per eventi, consegne, date del cliente e anteprime
  // (ICONE_CRONO e puntoCrono, qui sotto, in comune con la Mappa); «+ Aggiungi task / evento» in fondo a «In arrivo».
  // In arrivo e Completati stanno nella stessa linguetta Roadmap (10/12 sera): quello che cambia qui (task completata o
  // archiviata, evento segnato fatto) si ridisegna anche nei Completati (`rinfresca`, la stessa cosa al contrario in
  // mappaCliente). Senza, un evento segnato fatto spariva da qui e nei Completati compariva solo riaprendo (11/12).
  const cambiato = () => { disegna(); box.parentElement?.querySelector(':scope > .cl-mappa')?.rinfresca?.(); };
  box.rinfresca = () => { if (box.isConnected) disegna(); };
  const disegna = () => {
    const oggi = oggiIso();
    const voci = [];
    // task aperte: ognuna alla sua data, come una linea del tempo. Luca 11/12, sull'anteprima: «non ho capito l'ordine, perché
    // le task scadute vengono mischiate con quelle in arrivo». Prima (scelta 10B del 05/12) stavano in gruppi, la principale e
    // sotto le sue sottotask rientrate, e il gruppo andava alla data più urgente: una sottotask scaduta portava sopra OGGI anche
    // la principale e le sottotask future, con le date in disordine (8, 16, 9, 14 dic). Ora sopra OGGI ci sono solo le cose
    // scadute e ogni sottotask dice di quale task è («sottotask di …»). I gruppi restano in Da fare e nei Completati.
    for (const t of compitiDi(a.id)) if (vale(servizioTask(t, a.mappaLetta || []))) voci.push({ k: 'task', data: t.data || '', t });
    for (const t of (S.compiti || []).filter((x) => x.azienda_id === a.id && x.fatto && !x.archiviato)) voci.push({ k: 'fatta', data: (t.fatto_quando || '').slice(0, 10), t });
    for (const e of S.eventi.filter((x) => ids.has(x.cliente_id) && vale(x.cliente_id))) voci.push({ k: 'evento', data: e.data, e });
    if (!servizio) for (const r of calendario) voci.push({ k: 'calendario', data: r.data, r });
    for (const c of serviziDi(a)) if (c.scadenza && !CHIUSI.includes(c.stato) && vale(c.id)) voci.push({ k: 'consegna', data: c.scadenza, c });
    for (const c of tutti) if (vale(c.id)) for (const x of lista(c, 'anteprime')) if (/^\d{4}-\d{2}-\d{2}/.test(String(x.data || ''))) voci.push({ k: 'anteprima', data: String(x.data).slice(0, 10), c, x });
    // Luca 11/12 («ogni stato della task con i suoi segnalini»): un evento passato che nessuno ha segnato fatto finiva tra
    // i Completati come se fosse successo, mentre in Conti → Agenda lo stesso evento è rosso «in ritardo». Adesso resta qui,
    // sopra la riga OGGI, rosso e «da segnare come fatto», finché non si segna Fatto (pannello dell'evento) o si sposta.
    const passata = (v) => v.k === 'fatta' || v.k === 'anteprima' || (v.k === 'evento' && v.e.fatto) || (v.k === 'calendario' && v.data < oggi);
    const arrivo = voci.filter((v) => !passata(v)).sort((x, y) => (x.data || '9999').localeCompare(y.data || '9999'));
    const scadute = arrivo.filter((v) => v.data && v.data < oggi);
    const prossime = arrivo.filter((v) => !(v.data && v.data < oggi));
    const adesso = prossime.filter((v) => v.data === oggi);
    const dopo = prossime.filter((v) => v.data !== oggi);
    const quante = (l) => l.reduce((n, v) => n + (v.k === 'gruppo' ? v.righe.length : 1), 0);
    const voce = (v) => {
      const g = v.data ? giorniFa(v.data) : null;
      const ritardo = (v.k === 'task' || v.k === 'consegna' || v.k === 'evento') && g > 0;
      // Luca 11/12 («ogni stato con i suoi segnalini»): le cose di oggi dicono «oggi» al posto della data, come in Da fare
      // e nell'Agenda di Conti
      const diOggi = g === 0;
      let testo = '';
      let meta = '';
      let chi = null;
      let tocco = null;
      let el = null;
      let scorri = null;
      let obiettivo = false;
      if (v.k === 'task') {
        testo = titoloDi(v.t);
        chi = v.t.chi || '';
        // «sottotask» come in Da fare (Luca 09/12); dall'11/12 qui le task non stanno più in gruppi (ognuna alla sua data):
        // la sottotask dice di quale task è («sottotask di …»)
        const padre = v.t.padre_id && !v.sub
          ? (S.compiti || []).find((y) => y.id === v.t.padre_id) || (a.mappaLetta || []).find((y) => y.id === v.t.padre_id) : null;
        // Luca 11/12 («l'obiettivo è il punto di arrivo, come un checkpoint: sono i più importanti»): una principale con
        // sottotask è un obiettivo anche qui, col segno dell'obiettivo, alla sua data dopo i suoi passi
        obiettivo = !v.t.padre_id && [...(S.compiti || []), ...(a.mappaLetta || [])].some((x) => x.padre_id === v.t.id && !x.archiviato);
        const daFare = obiettivo ? sottotaskAperte(v.t).length : 0;
        meta = obiettivo ? 'obiettivo' + (daFare ? ` · ${daFare} da fare` : '')
          : v.t.padre_id ? (padre ? `sottotask di ${titoloDi(padre)}` : 'sottotask') : 'da fare';
        tocco = () => apriCompito(v.t, cambiato); // Luca 09/12: un tocco apre la task, come ovunque
      } else if (v.k === 'fatta') {
        testo = titoloDi(v.t);
        chi = v.t.chi || '';
        meta = `completata${v.t.fatto_da ? ' da ' + (PERSONE[v.t.fatto_da] || v.t.fatto_da) : ''}`;
        // Luca 09/12 (Clienti come Da fare): anche la task completata si apre, in sola lettura con «Da rifare» nel ⋮
        tocco = () => apriCompito(v.t, cambiato);
      } else if (v.k === 'evento') {
        testo = v.e.titolo + (v.e.ora ? ` · ${v.e.ora}` : '');
        meta = 'evento';
        tocco = () => apriEventoVeloce({ e: v.e, nomeCliente: a.nome, ridisegna: cambiato });
      } else if (v.k === 'calendario') {
        testo = v.r.testo;
        meta = 'nel calendario del cliente';
      } else if (v.k === 'consegna') {
        testo = `Consegna: ${nomeServizio(v.c)}`;
        meta = 'scadenza del servizio';
      } else {
        testo = `Anteprima ${v.x.nome || ''} inviata`.replace(/\s+/g, ' ');
        meta = nomeServizio(v.c);
      }
      const rifai = () => cambiaCompito(v.t, { fatto: false }, { fatto: true }, 'Riaperta', cambiato);
      // computer (piano PC 2, passo 8): lo swipe non c'è; passando col mouse sulla riga (o col focus) compaiono i pulsanti di
      // rigaCompito: Modifica · Archivia · Completata sulle task, «Da rifare» sulle completate, con «Annulla» per 5 secondi.
      // La riga diventa un div (un pulsante non può contenere altri pulsanti); Invio sulla riga = Modifica.
      const pc = !lite() && (v.k === 'task' || v.k === 'fatta');
      const bottone = (titolo, k, fn, classe = null) => h('button', { type: 'button', class: classe, title: titolo, 'aria-label': titolo, onclick: (e) => { e.stopPropagation(); fn(); } }, iconaCmp(k));
      const az = !pc ? null : v.k === 'task'
        ? h('span', { class: 'cmp-pc-az cl-pc-az' }, bottone('Modifica', 'modifica', tocco), bottone('Archivia: non serve più', 'archivia', () => compitoArchiviato(v.t, cambiato)),
          bottone('Completata', 'completata', () => compitoFatto(v.t, cambiato), 'si'))
        : h('span', { class: 'cmp-pc-az cl-pc-az' }, bottone('Da rifare: riapri la task', 'rifai', rifai));
      el = h(tocco && !pc ? 'button' : 'div', { type: tocco && !pc ? 'button' : null, class: `cl-voce ${v.k}` + (obiettivo ? ' obiettivo in-corso' : '') + (v.sub ? ' sub' : '') + (ritardo ? ' ritardo' : '') + (diOggi ? ' oggi' : '') + (chi === 'C' ? ' cliente' : '') + (pc ? ' con-az' : ''),
        role: pc && tocco ? 'button' : null, tabindex: pc && tocco ? '0' : null,
        onkeydown: pc && tocco ? (e) => { if (e.key === 'Enter' && e.target === e.currentTarget) { e.preventDefault(); tocco(); } } : null },
        h('span', { class: 'cl-quando' }, v.data ? (diOggi ? 'oggi' : giornoCrono(v.data)) : '—'),
        puntoCrono(obiettivo ? 'obiettivo' : v.k),
        h('span', { class: 'cl-cosa' },
          // Luca 09/12 (Clienti come Da fare): chi la fa per nome nella riga grigia («Luca · da fare»), non più la lettera
          // in grassetto prima del titolo
          h('span', { class: 'cl-testo' }, testo),
          h('span', { class: 'cl-meta' }, [chi ? CHI_COMPITO[chi] || chi : '', meta + (!ritardo ? '' : v.k === 'evento' ? ' · da segnare come fatto' : ' · scaduta')].filter(Boolean).join(' · '))),
        az);
      // il tocco vale solo sul testo, non sul vuoto a destra (Luca 11/12, soloSulTesto)
      if (tocco) soloSulTesto(el, tocco);
      // swipe come in Da fare: a sinistra Archivia / Completata, a destra Modifica; sulle completate «Da rifare»
      if (v.k === 'task') {
        // swipe = archivia subito (Luca 09/12); se non si salva (senza rete) la riga torna al suo posto (controllo 09/12)
        scorri = scorriAzioni(el, () => compitoArchiviato(v.t, cambiato).then((ok) => { if (!ok) disegna(); }), [['Modifica', 'modifica', tocco]]);
        return scorri;
      }
      if (v.k === 'fatta') return scorriAzioni(el, [['Da rifare', 'rifai', rifai]]);
      return el;
    };
    const righe = (l) => l.flatMap((v) => (v.k === 'gruppo' ? v.righe.map(voce) : [voce(v)]));
    const chiudiAggiunta = () => { aggiunta = null; dopoCompiti(); disegna(); };
    const oggiTesto = 'Oggi · ' + new Date().toLocaleDateString('it-IT', { weekday: 'short', day: 'numeric', month: 'short' });
    // replaceChildren scriverebbe «null» al posto dei pezzi mancanti: si tolgono prima
    box.replaceChildren(...[
      // Luca 10/12 sera: un «+» piccolo (menu Nuova task · Nuovo evento) al posto dei due pulsanti grandi; dall'11/12 sta in
      // alto a destra della scheda del cliente (apriCliente), non più qui accanto a «In arrivo»
      h('div', { class: 'cl-sez-testa cl-arrivo-testa' },
        h('h3', { class: 'lite-f-titoletto cl-titolo' }, `In arrivo · ${quante(arrivo)}`), giro),
      aggiunta === 'task' ? (lite() ? moduloCompito({ aziendaId: a.id, ridisegna: chiudiAggiunta }) : conInizio(moduloCompito({ aziendaId: a.id, ridisegna: chiudiAggiunta }))) : null,
      scadute.length ? h('div', { class: 'cl-zona cl-z-ritardo' }, h('div', { class: 'cl-zona-testa' }, `In ritardo · ${scadute.length}`), h('div', { class: 'cl-linea' }, righe(scadute))) : null,
      h('div', { class: 'cl-zona cl-z-oggi' }, h('div', { class: 'cl-oggi' }, h('span', null, oggiTesto)),
        adesso.length ? h('div', { class: 'cl-linea' }, righe(adesso)) : h('p', { class: 'cl-vuoto cl-vuoto-oggi' }, 'Niente per oggi.')),
      dopo.length ? h('div', { class: 'cl-zona cl-z-dopo' }, h('div', { class: 'cl-zona-testa' }, `Prossimi giorni · ${dopo.length}`), h('div', { class: 'cl-linea' }, righe(dopo)))
        : (scadute.length || adesso.length ? null : h('p', { class: 'cl-vuoto' }, 'Niente in programma.')),
      // la Cronologia guarda solo avanti; quello che è stato fatto sta subito sotto, nella stessa linguetta Roadmap (Luca
      // 10/12 sera: tolta la riga «Passi fatti · Mappa ›», che portava alla linguetta Mappa)
    ].filter(Boolean));
  };
  disegna();
  return box;
}

// Mappa del cliente (Luca 09/12, gestionale/PIANO-mappa-e-notion.md): solo il PASSATO, con tutte le informazioni, a mesi dal
// più recente. Obiettivo = task principale, passi = le sue sottotask completate: niente campi nuovi, si usa quello che c'è.
// Ci sono anche le task completate da sole (passi singoli), gli eventi fatti e le anteprime mandate; le archiviate no
// («non serve più» non è un passo fatto). Le task si leggono solo qui (GET /aziende/:id/mappa, anche oltre i 30 giorni di
// /compiti): all'avvio l'app non carica niente in più. Solo lettura: un tocco apre la task (chiusa = in sola lettura).
// servizio: come in cronologiaCliente (pillole della Roadmap, Luca 11/12)
function mappaCliente(a, servizio = null) {
  const box = h('div', { class: 'cl-crono cl-mappa' });
  const tutti = serviziDi(a, true);
  const ids = new Set(tutti.map((c) => c.id));
  const conPillola = new Set(serviziDi(a).map((c) => c.id));
  const vale = (s) => !servizio || !s || s === servizio || !conPillola.has(s);
  let errore = false;
  // giorni passati aperti con la freccia (Luca 10/12 sera): restano aperti finché la scheda è aperta
  const giorniAperti = new Set();
  // l'ultima mappa letta si mostra subito, intanto si rilegge
  const leggi = () => {
    errore = false;
    // arrivata la mappa si ridisegna anche «In arrivo»: una sottotask di una principale chiusa da più di 30 giorni trova lì
    // il nome della principale («sottotask di …», revisione 11/12)
    api(`/aziende/${a.id}/mappa`).then((d) => {
      a.mappaLetta = Array.isArray(d) ? d : [];
      if (!box.isConnected) return;
      disegna();
      box.parentElement?.querySelector(':scope > .cl-crono:not(.cl-mappa)')?.rinfresca?.();
    })
      .catch(() => { errore = true; if (box.isConnected) disegna(); });
  };
  // una task riaperta («Da rifare») chiusa da più di 30 giorni non è tra le task della pagina: ci entra, così compare in Da fare
  // e, subito, in «In arrivo» sopra (11/12: la Cronologia si ridisegna con `rinfresca`, vedi cronologiaCliente)
  const ridisegna = () => {
    for (const t of a.mappaLetta || []) {
      if (!t.fatto && !t.archiviato && !(S.compiti || []).some((y) => y.id === t.id)) { S.compiti.push(t); dopoCompiti(); }
    }
    if (box.isConnected) disegna();
    box.parentElement?.querySelector(':scope > .cl-crono:not(.cl-mappa)')?.rinfresca?.();
  };
  box.rinfresca = () => { if (box.isConnected) disegna(); };
  // la data di un passo: il giorno in Italia in cui è stato completato (le task vecchie senza quel dato: la scadenza).
  // fatto_quando è in ora UTC: tagliato e basta, un passo chiuso dopo mezzanotte finiva nel giorno prima (10/12 sera).
  const giornoLocale = (s) => {
    const d = /T/.test(s) ? new Date(s) : null;
    return d && !Number.isNaN(d.getTime()) ? `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}` : String(s).slice(0, 10);
  };
  const quando = (t) => (t.fatto_quando ? giornoLocale(t.fatto_quando) : '') || t.data || '';
  // una task del cliente resta «Il cliente» anche quando la spunta uno di noi (11/12: prima diceva chi l'aveva spuntata e
  // sembrava un nostro passo)
  const chiLha = (t) => { const l = t.chi === 'C' ? 'C' : t.fatto_da || t.chi; return l ? CHI_COMPITO[l] || l : ''; };
  // note lunghe (Luca 10/12 sera, «come faceva Claude»): tagliate a 3 righe con l'ultima sfumata e «… Mostra altro»; un
  // tocco le apre tutte («Mostra meno» le richiude). Il pulsante c'è solo se la nota supera le 3 righe: si misura dopo il
  // disegno (`misuraNote`). Sta dentro la riga, che è un pulsante: per questo è uno span con role e ferma il tocco.
  const noteAperte = new Set();
  const dett = (t) => {
    const d = dettagliDi(t).trim();
    if (!d) return null;
    const aperta = noteAperte.has(t.id);
    const testo = h('span', { class: 'cl-dett' + (aperta ? ' aperta lunga' : '') }, d);
    const cambia = (e) => {
      e.stopPropagation();
      const ora = !noteAperte.has(t.id);
      if (ora) noteAperte.add(t.id); else noteAperte.delete(t.id);
      testo.classList.toggle('aperta', ora);
      e.currentTarget.textContent = ora ? 'Mostra meno' : '… Mostra altro';
    };
    const altro = h('span', { class: 'cl-altro', role: 'button', tabindex: '0', hidden: !aperta, onclick: cambia,
      onkeydown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); cambia(e); } } }, aperta ? 'Mostra meno' : '… Mostra altro');
    return [testo, altro];
  };
  const misuraNote = () => {
    for (const n of box.querySelectorAll('.cl-dett:not(.aperta)')) {
      const lunga = n.scrollHeight > n.clientHeight + 2;
      n.classList.toggle('lunga', lunga);
      if (n.nextElementSibling?.classList.contains('cl-altro')) n.nextElementSibling.hidden = !lunga;
    }
  };
  const nomeMese = (m) => {
    if (!m) return 'Senza data';
    const [y, mm] = m.split('-').map(Number);
    return new Date(y, mm - 1, 1).toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
  };
  // pallino arancione davanti al titolo: completata da Claude e non ancora vista (Luca 09/12)
  const pallino = (t) => (fattaDaClaudeNuova(t) ? h('i', { class: 'cmp-claude', title: 'Completata da Claude', 'aria-label': 'Completata da Claude' }) : null);
  // il tocco vale solo sul testo, non sul vuoto a destra (Luca 11/12, soloSulTesto)
  const rigaPasso = (t, sub = false) => soloSulTesto(h('button', { type: 'button', class: 'cl-voce passo' + (sub ? ' sub' : '') + (t.chi === 'C' ? ' cliente' : '') },
    h('span', { class: 'cl-quando' }, quando(t) ? giornoCrono(quando(t)) : '—'),
    puntoCrono('fatta'),
    // Luca 10/12 sera: chi se ne è occupato sta sotto il titolo, sopra la nota
    h('span', { class: 'cl-cosa' }, h('span', { class: 'cl-testo' }, pallino(t), titoloDi(t)), chiLha(t) ? h('span', { class: 'cl-meta' }, chiLha(t)) : null, dett(t))),
  () => apriCompito(t, ridisegna));
  const rigaObiettivo = (v) => {
    const { t, passi } = v.o;
    const n = passi.length;
    // Luca 11/12 («come compare una task non fatta?»): le sottotask ancora aperte stanno in cima, in «In arrivo»; qui
    // l'obiettivo dice quante sono («· 2 da fare»). Finché ce n'è una aperta l'obiettivo non è raggiunto, anche se la
    // principale è segnata fatta (per esempio da Claude, che chiude solo quella): bersaglio crema, non verde.
    const aperte = sottotaskAperte(t).length;
    const raggiunto = !!t.fatto && !aperte;
    return [
      soloSulTesto(h('button', { type: 'button', class: 'cl-voce obiettivo' + (raggiunto ? ' raggiunto' : ' in-corso') },
        h('span', { class: 'cl-quando' }, v.data ? giornoCrono(v.data) : '—'),
        // Luca 11/12: l'obiettivo aperto ha il bersaglio in «In arrivo» (alla sua data) e qui non lo ripete: la linea che
        // scende da lì passa e basta. Quello raggiunto (o chiuso da Claude con sottotask aperte) in «In arrivo» non c'è e qui
        // tiene il suo segno
        !t.fatto ? h('span', { class: 'cl-punto senza', 'aria-hidden': 'true' }) : puntoCrono('obiettivo'),
        h('span', { class: 'cl-cosa' }, h('span', { class: 'cl-testo' }, pallino(t), titoloDi(t)),
          h('span', { class: 'cl-meta' }, [raggiunto ? 'Obiettivo raggiunto' : 'Obiettivo in corso', n ? `${n} ${n === 1 ? 'completato' : 'completati'}` : '',
            aperte ? `${aperte} da fare` : ''].filter(Boolean).join(' · ')), dett(t))),
      () => apriCompito(t, ridisegna)),
      ...passi.map((x) => rigaPasso(x, true)),
    ];
  };
  // evento fatto o anteprima mandata. L'evento si tocca (11/12): si apre il suo pannello, con «Da rifare» se è stato segnato
  // fatto per sbaglio (prima, passati i 5 secondi dell'«Annulla», non si poteva più riaprire né correggere)
  const rigaTappa = (v) => {
    const r = h(v.k === 'evento' ? 'button' : 'div', { type: v.k === 'evento' ? 'button' : null, class: 'cl-voce ' + v.k },
      h('span', { class: 'cl-quando' }, giornoCrono(v.data)),
      puntoCrono(v.k),
      h('span', { class: 'cl-cosa' },
        h('span', { class: 'cl-testo' }, v.k === 'evento' ? maiuscola(v.e.titolo) + (v.e.ora ? ` · ${v.e.ora}` : '') : `Anteprima ${v.x.nome || ''} inviata`.replace(/\s+/g, ' ')),
        h('span', { class: 'cl-meta' }, v.k === 'evento' ? 'evento' : nomeServizio(v.c))));
    return v.k === 'evento' ? soloSulTesto(r, () => apriEventoVeloce({ e: v.e, nomeCliente: a.nome, ridisegna })) : r;
  };
  // Luca 10/12 sera: un giorno passato sta chiuso in una riga sola, con i titoli (prima gli obiettivi, poi i passi, gli
  // eventi e le anteprime: i primi due e «+N») e quanti passi; la freccia (la stessa dei gruppi di Clienti) apre e chiude.
  // Aperto, la riga dice solo quanti sono e sotto tornano le righe di sempre. Oggi resta aperto senza riga in più.
  const ORDINE_VOCI = { obiettivo: 0, passo: 1, evento: 2, anteprima: 3 };
  const titoloVoce = (v) => (v.k === 'obiettivo' ? titoloDi(v.o.t) : v.k === 'passo' ? titoloDi(v.t) : v.k === 'evento' ? maiuscola(v.e.titolo)
    : `Anteprima ${v.x.nome || ''} inviata`.replace(/\s+/g, ' '));
  // un obiettivo senza passi fatti (principale chiusa da Claude, sottotask aperte) conta la principale: così il giorno si
  // chiude e conta giusto (revisione 11/12)
  const passiDi = (v) => (v.k === 'obiettivo' ? (v.o.passi.length ? v.o.passi : v.o.t.fatto ? [v.o.t] : []) : v.k === 'passo' ? [v.t] : []);
  const rigaGiorno = (g, riga) => {
    const aperto = giorniAperti.has(g.giorno);
    const titoli = [...g.voci].sort((x, y) => ORDINE_VOCI[x.k] - ORDINE_VOCI[y.k]).map(titoloVoce);
    const riassunto = titoli.slice(0, 2).join(' · ') + (titoli.length > 2 ? ` · +${titoli.length - 2}` : '');
    const passi = g.voci.flatMap(passiDi).length;
    const eventi = g.voci.filter((v) => v.k === 'evento').length;
    const anteprime = g.voci.filter((v) => v.k === 'anteprima').length;
    // le sottotask ancora aperte degli obiettivi di quel giorno (11/12: col giorno chiuso il «· 2 da fare» non si vedeva)
    const daFare = g.voci.filter((v) => v.k === 'obiettivo').reduce((n, v) => n + sottotaskAperte(v.o.t).length, 0);
    const conta = [passi ? `${passi} ${passi === 1 ? 'completato' : 'completati'}` : '',
      eventi ? `${eventi} ${eventi === 1 ? 'evento' : 'eventi'}` : '',
      anteprime ? `${anteprime} ${anteprime === 1 ? 'anteprima mandata' : 'anteprime mandate'}` : '',
      daFare ? `${daFare} da fare` : ''].filter(Boolean).join(' · ');
    // il pallino arancione dei passi chiusi da Claude e non ancora visti si vede anche sul giorno chiuso
    const nuovo = !aperto && g.voci.some((v) => (v.k === 'obiettivo' && fattaDaClaudeNuova(v.o.t)) || passiDi(v).some(fattaDaClaudeNuova));
    const freccia = h('span', { class: 'gruppo-cl-freccia', 'aria-hidden': 'true' });
    freccia.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M9 6l6 6-6 6"/></svg>';
    const testa = h('button', { type: 'button', class: 'cl-voce giorno', 'aria-expanded': String(aperto), title: aperto ? 'Chiudi il giorno' : 'Apri il giorno',
      onclick: () => { if (aperto) giorniAperti.delete(g.giorno); else giorniAperti.add(g.giorno); disegna(); } },
      h('span', { class: 'cl-quando' }, g.giorno ? giornoCrono(g.giorno) : '—'),
      puntoCrono('fatta'),
      h('span', { class: 'cl-cosa' }, aperto
        ? h('span', { class: 'cl-meta' }, conta)
        : [h('span', { class: 'cl-testo' }, nuovo ? h('i', { class: 'cmp-claude', title: 'Dentro c’è un passo completato da Claude', 'aria-label': 'Dentro c’è un passo completato da Claude' }) : null, riassunto),
          h('span', { class: 'cl-meta' }, conta)]),
      freccia);
    return aperto ? [testa, ...g.voci.flatMap(riga)] : [testa];
  };
  const disegna = () => {
    if (!a.mappaLetta) {
      box.replaceChildren(errore
        ? h('p', { class: 'cl-vuoto' }, 'Completati non caricati. ', h('button', { type: 'button', class: 'cl-riprova', onclick: () => { leggi(); disegna(); } }, 'Riprova'))
        : h('p', { class: 'cl-vuoto' }, 'Carico i completati…'));
      return;
    }
    // le task lette dal server, con quelle della pagina al posto delle copie (stesso stato ovunque) e quelle completate dopo
    const perId = new Map();
    for (const x of a.mappaLetta) perId.set(x.id, (S.compiti || []).find((y) => y.id === x.id) || x);
    for (const t of S.compiti || []) if (t.azienda_id === a.id && !t.promemoria && t.fatto) perId.set(t.id, t);
    const tutte = [...perId.values()].filter((t) => !t.archiviato);
    // i passi completati da Claude si vedono qui col pallino: da adesso contano come visti (Luca 09/12)
    segnaViste(tutte.filter((t) => t.fatto));
    const trova = (id) => perId.get(id) || (S.compiti || []).find((y) => y.id === id) || null;
    const obiettivi = new Map(); // id della principale → { t, passi }
    const singoli = [];
    for (const t of tutte) {
      if (!t.fatto) continue; // le aperte contano solo come obiettivo dei loro passi fatti
      const p = t.padre_id ? trova(t.padre_id) : null;
      if (p && !p.archiviato) {
        if (!obiettivi.has(p.id)) obiettivi.set(p.id, { t: p, passi: [] });
        obiettivi.get(p.id).passi.push(t);
      } else if (!t.padre_id) {
        if (!obiettivi.has(t.id)) obiettivi.set(t.id, { t, passi: [] });
      } else singoli.push(t); // sottotask la cui principale non c'è più
    }
    const voci = [];
    for (const o of obiettivi.values()) {
      // pillola di un servizio: solo gli obiettivi di quel servizio (e quelli di tutto il cliente)
      if (!vale(o.t.servizio_id || null)) continue;
      // una principale completata senza passi è un passo singolo; se ha ancora sottotask aperte (chiusa da Claude, che chiude
      // solo quella) resta un obiettivo in corso, con «· N da fare» (11/12)
      if (!o.passi.length) {
        if (o.t.fatto) voci.push(sottotaskAperte(o.t).length ? { k: 'obiettivo', data: quando(o.t), o } : { k: 'passo', data: quando(o.t), t: o.t });
        continue;
      }
      o.passi.sort((x, y) => quando(y).localeCompare(quando(x)) || y.id - x.id);
      // l'obiettivo sta nel mese del suo ultimo passo (o di quando è stato raggiunto)
      const ultima = [o.t.fatto ? quando(o.t) : '', ...o.passi.map(quando)].filter(Boolean).sort().pop() || '';
      voci.push({ k: 'obiettivo', data: ultima, o });
    }
    for (const t of singoli) voci.push({ k: 'passo', data: quando(t), t });
    const oggi = oggiIso();
    // solo gli eventi segnati fatti: quelli passati e non segnati stanno in «In arrivo», rossi (Luca 11/12)
    for (const e of S.eventi.filter((x) => ids.has(x.cliente_id) && x.fatto && vale(x.cliente_id))) voci.push({ k: 'evento', data: e.data, e });
    for (const c of tutti) if (vale(c.id)) for (const x of lista(c, 'anteprime')) if (/^\d{4}-\d{2}-\d{2}/.test(String(x.data || ''))) voci.push({ k: 'anteprima', data: String(x.data).slice(0, 10), c, x });
    voci.sort((x, y) => (y.data || '').localeCompare(x.data || ''));
    const mesi = [];
    for (const v of voci) {
      const m = (v.data || '').slice(0, 7);
      if (!mesi.length || mesi[mesi.length - 1].m !== m) mesi.push({ m, voci: [] });
      mesi[mesi.length - 1].voci.push(v);
    }
    const riga = (v) => (v.k === 'obiettivo' ? rigaObiettivo(v) : v.k === 'passo' ? [rigaPasso(v.t)] : [rigaTappa(v)]);
    // dentro il mese, un blocco per giorno (le voci sono già in ordine di data): oggi aperto, i giorni passati chiusi.
    // Luca 11/12: «se un giorno ha solo una task non importa che si apra»: un giorno con una cosa sola (un passo, un evento
    // o un'anteprima) non ha la tendina e mostra subito la sua riga (un obiettivo con un passo solo: l'obiettivo e il passo)
    const unaSola = (g) => g.voci.flatMap(passiDi).length + g.voci.filter((v) => v.k === 'evento' || v.k === 'anteprima').length <= 1;
    const perGiorni = (vv) => {
      const giorni = [];
      for (const v of vv) {
        const g = v.data || '';
        if (!giorni.length || giorni[giorni.length - 1].giorno !== g) giorni.push({ giorno: g, voci: [] });
        giorni[giorni.length - 1].voci.push(v);
      }
      return giorni.flatMap((g) => ((g.giorno && g.giorno >= oggi) || unaSola(g) ? g.voci.flatMap(riga) : rigaGiorno(g, riga)));
    };
    // il numero conta tutto quello che sta qui: task completate, eventi fatti e anteprime mandate (11/12: prima solo le task,
    // e segnando fatto un evento il numero restava fermo)
    // contato sulle voci mostrate, così con una pillola dice quanti sono di quel servizio (fase 5): ogni passo, ogni
    // principale fatta, ogni evento fatto e ogni anteprima
    const fatti = voci.reduce((n, v) => n + (v.k === 'obiettivo' ? v.o.passi.length + (v.o.t.fatto ? 1 : 0) : 1), 0);
    box.replaceChildren(...[
      // Luca 10/12 sera: «Completati e basta, senza passi»
      h('h3', { class: 'lite-f-titoletto cl-titolo' }, `Completati · ${fatti}`),
      voci.length ? null : h('p', { class: 'cl-vuoto' }, 'Ancora niente. Qui finiscono le task completate, gli eventi fatti e le anteprime mandate.'),
      ...mesi.flatMap((b) => [h('div', { class: 'cl-oggi cl-mese' }, h('span', null, nomeMese(b.m))), h('div', { class: 'cl-linea' }, perGiorni(b.voci))]),
    ].filter(Boolean));
    requestAnimationFrame(misuraNote);
  };
  disegna();
  leggi();
  return box;
}

/* ---------- scheda del servizio sul telefono (Luca 05/12 notte, gestionale/PIANO-scheda-completa-2.md) ----------
   Una copia della scheda del cliente con dentro solo le cose del servizio: «‹ cliente», nome del servizio, linguette
   «Scheda | Soldi» (Soldi solo per G e L), righe come in «Dati del cliente». Prende il posto della vecchia scheda veloce
   e della pagina intera della scheda completa sul telefono (sul computer la scheda completa resta com'è).
   Ogni cambio si salva e ridisegna tutto (aggiornaTutto): le altre schede dicono subito la stessa cosa. */
function svTitolo(testo, azione = null) { return h('div', { class: 'cl-sez-testa' }, h('h3', { class: 'lite-f-titoletto' }, testo), azione); }
function svRiga(etichetta, valore, tocco = null, classe = '') {
  return h(tocco ? 'button' : 'div', { type: tocco ? 'button' : null, class: 'cl-riga' + (classe ? ' ' + classe : ''), onclick: tocco },
    h('span', { class: 'cl-riga-nome' }, etichetta), h('span', { class: 'cl-riga-valore' }, valore, tocco ? h('i', { class: 'cl-freccia' }, '›') : null));
}
// riga che si allarga sotto con le scelte (stato, date, persone…): un tocco apre, un altro chiude; una sola aperta alla volta
function svRigaScelta(etichetta, valore, contenuto, classe = '') {
  const sotto = h('div', { class: 'cl-scelta', hidden: true });
  const r = h('button', { type: 'button', class: 'cl-riga' + (classe ? ' ' + classe : ''), 'aria-expanded': 'false', onclick: () => {
    const apri = sotto.hidden;
    for (const x of document.querySelectorAll('#lite-foglio .cl-scelta')) if (x !== sotto) { x.hidden = true; x.previousElementSibling?.setAttribute('aria-expanded', 'false'); }
    if (apri) sotto.replaceChildren(...[].concat(contenuto()).filter(Boolean));
    sotto.hidden = !apri;
    r.setAttribute('aria-expanded', String(apri));
  } }, h('span', { class: 'cl-riga-nome' }, etichetta), h('span', { class: 'cl-riga-valore' }, valore, h('i', { class: 'cl-freccia' }, '›')));
  return [r, sotto];
}
function svOpzione(testo, scelto, tocco, classe = '') {
  return h('button', { type: 'button', class: 'cl-opzione' + (scelto ? ' scelto' : '') + (classe ? ' ' + classe : ''), 'aria-pressed': String(!!scelto), onclick: tocco },
    h('span', null, testo), scelto ? h('i', { 'aria-hidden': 'true' }, '✓') : null);
}
// modulo sotto una sezione («Modifica», «+ Aggiungi …»), come quello di «Dati del cliente»
const AVVISO_DATI = 'Niente dati personali: telefoni, indirizzi, email, documenti o dati di pagamento.';
// Ogni campo ricorda il valore di partenza (data-inizio): così si sa se nel modulo c'è qualcosa di scritto e non salvato.
const valoreCampo = (i) => (i.type === 'checkbox' ? String(i.checked) : i.value);
let svModuloAttivo = null; // il modulo di cui si è appena premuto «Salva» (il suo testo non conta come «non salvato»)
function svModulo(campi, salva, annulla, testoSalva = 'Salva', avvisoTesto = AVVISO_DATI) {
  const el = h('div', { class: 'lite-modifica cl-modulo-sez' },
    avvisoTesto ? h('p', { class: 'cl-avviso' }, avvisoTesto) : null,
    ...campi.map(([etichetta, controllo, sotto]) => h('div', { class: 'lite-campo' }, etichetta ? h('span', null, etichetta) : null, controllo, sotto || null)),
    h('div', { class: 'lite-azioni' }, h('button', { type: 'button', class: 'pulsante-primo', onclick: (e) => {
      svModuloAttivo = e.currentTarget.closest('.cl-modulo-sez');
      try { salva(); } finally { svModuloAttivo = null; }
    } }, testoSalva),
    h('button', { type: 'button', class: 'pulsante-quieto', onclick: annulla }, 'Annulla')));
  for (const i of el.querySelectorAll('input, textarea, select')) i.dataset.inizio = valoreCampo(i);
  // computer (piano PC 2, passo 7): Invio in un campo salva il modulo (nelle note, che vanno a capo, Ctrl+Invio)
  if (!lite()) {
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
      const t = e.target;
      const ok = t.tagName === 'TEXTAREA' ? e.ctrlKey || e.metaKey : t.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(t.type);
      if (!ok) return;
      e.preventDefault();
      el.querySelector('.lite-azioni .pulsante-primo')?.click();
    });
  }
  return el;
}
// C'è un modulo aperto con qualcosa di scritto e non salvato? (revisione 06/12: prima il testo spariva senza avviso)
function moduliCambiati(tranne = null) {
  return [...document.querySelectorAll('#lite-foglio .cl-modulo-sez')].some((m) => m !== tranne && !m.closest('[hidden]')
    && [...m.querySelectorAll('input, textarea, select')].some((i) => i.dataset.inizio !== undefined && valoreCampo(i) !== i.dataset.inizio));
}
// Computer (passo 7): una data della scheda del servizio scritta ma non ancora salvata (si salva uscendo dal campo)
const dateInSospeso = () => [...document.querySelectorAll('#lite-foglio .sv-data')].some((i) => i.dataset.inizio !== undefined && (i.value !== i.dataset.inizio || i.validity.badInput));
// Dei campi di un modulo si manda solo quello che hai cambiato (revisione 06/12): un campo non toccato non riscrive quello
// che un altro ha salvato nel frattempo. campi = [[campo, controllo, valore da salvare]]; null = niente di cambiato.
const cambiato = (i) => !!i && i.dataset.inizio !== undefined && valoreCampo(i) !== i.dataset.inizio;
function soloCambiati(campi) {
  const m = {};
  for (const [k, i, v] of campi) if (cambiato(i)) m[k] = v;
  return Object.keys(m).length ? m : null;
}
// Un campo che hai cambiato l'ha cambiato anche un altro dopo che hai aperto la scheda? Si chiede prima di scriverci sopra.
function nessunConflitto(x, m, campi, nomi) {
  for (const [k, i] of campi) {
    if (!i || !(k in m)) continue;
    const ora = String(x[k] ?? '');
    if (ora === i.dataset.inizio || ora === String(m[k] ?? '')) continue;
    const corto = ora.length <= 40 ? ` in «${valoreAschermo(k, ora) || 'vuoto'}»` : '';
    if (!confirm(`Nel frattempo qualcuno ha cambiato «${nomi[k] || k}»${corto}.\nSalvo lo stesso la tua versione?\n\n(Annulla: non salvo e il tuo testo resta qui)`)) return false;
  }
  return true;
}
// Mentre si salva non si aprono moduli nuovi (il ridisegno dopo il salvataggio li cancellerebbe)
const svOccupato = () => { if (!svSalvataggio) return false; avviso('Salvataggio in corso: riprova tra un attimo', true); return true; };
// Due voci di una lista (pagamenti, anteprime) sono la stessa se hanno gli stessi dati
// Prima di aggiungere o cambiare un pagamento (sulla lista appena riletta): uno uguale c'è già? Si supera il prezzo?
// Si chiede (revisione 06/12: doppio clic, secondo tentativo dopo «Senza rete», «Tutto quello che manca» vecchio).
function pagamentoDaConfermare(x, l, voce, vecchia = null) {
  if (!vecchia && l.some((y) => stessaVoce(y, voce))
    && !confirm(`C'è già un pagamento di ${euro(voce.importo)}${voce.data ? ' del ' + dataCorta(voce.data) : ''}${voce.nota ? ' («' + voce.nota + '»)' : ''}.\nLo segno un'altra volta?`)) return false;
  const prima = incassato(x);
  const tot = Math.round((prima - (vecchia ? Number(vecchia.importo) || 0 : 0) + voce.importo) * 100) / 100;
  if (!mensile(x) && x.valore && tot > x.valore && tot > prima
    && !confirm(`Con questo pagamento si arriva a ${euro(tot)} su un importo di ${euro(x.valore)}.\nÈ giusto?`)) return false;
  return true;
}
const stessaVoce = (x, y) => JSON.stringify([x.data || '', Number(x.importo ?? 0), x.nota || '', x.nome || '']) === JSON.stringify([y.data || '', Number(y.importo ?? 0), y.nota || '', y.nome || '']);

// Un salvataggio alla volta (revisione 06/12): due tocchi veloci partivano tutti e due dallo stesso stato e il secondo
// cancellava il primo. I tocchi mentre si salva non partono.
let svSalvataggio = false;
// ridisegno = true: la scheda si ridisegna dopo un salvataggio (niente domanda «modifiche non salvate», niente rilettura)
function apriServizio(c, linguetta = 'scheda', ridisegno = false) {
  if (!c) return;
  if (!ridisegno && foglioAperto() && foglioCambiato() && !confirm('Ci sono modifiche non salvate. Chiudere senza salvare?')) return;
  const a = aziendaDi(c);
  // la linguetta Conti la vedono tutti quelli con la lettera (Luca 06/12: «sì» anche sul telefono; prima solo G e L)
  const puoSoldi = !!io?.lettera;
  if (linguetta === 'soldi' && !puoSoldi) linguetta = 'scheda';
  if (!ridisegno) vistaDaClaude(c);
  foglioCambiato = () => moduliCambiati() || dateInSospeso();
  // la linguetta che il foglio mostra adesso, se mostra ancora questo servizio (sennò null)
  const inVista = () => { const f = $('#lite-foglio .cl-foglio'); return foglioAperto() && f?.dataset.servizio === String(c.id) ? f.dataset.linguetta : null; };
  // ridisegna la scheda dov'era (dopo un salvataggio non si torna in cima); niente se nel frattempo è stata chiusa o cambiata
  const ridisegna = (k = null) => { const ora = inVista(); if (!ora) return; const f = $('#lite-foglio'); const y = f.scrollTop; apriServizio(c, k || ora, true); f.scrollTop = y; };
  // rilegge il servizio dal server: le liste (pagamenti, anteprime, mesi, persone) si cambiano su quella fresca, così non si
  // cancella quello che un altro ha aggiunto nel frattempo (revisione 06/12)
  const rileggi = () => rileggiServizio(c);
  // modifiche: un oggetto, oppure una funzione che riceve il servizio appena riletto e dice cosa salvare
  // (null = niente, la scheda si ridisegna con i dati nuovi; false = niente, il modulo aperto resta com'è)
  const salva = async (modifiche, dopo = () => ridisegna()) => {
    if (svSalvataggio) { avviso('Salvataggio in corso: riprova tra un attimo', true); return false; }
    if (moduliCambiati(svModuloAttivo) && !confirm('In un riquadro aperto c’è un testo non salvato: se vai avanti si perde. Continuare?')) return false;
    svSalvataggio = true;
    const daModulo = !!svModuloAttivo; // n. 29: «Modulo salvato» solo dopo il «Salva» di un modulo, i tocchi sulle opzioni dicono «Salvato»
    // i campi dei moduli aperti si spengono finché si salva: un testo scritto in quei secondi sparirebbe col ridisegno
    const spenti = [...document.querySelectorAll('#lite-foglio .cl-modulo-sez :is(input, textarea, select)')].filter((i) => !i.disabled);
    spenti.forEach((i) => { i.disabled = true; });
    try {
      const m = typeof modifiche === 'function' ? modifiche(await rileggi()) : modifiche;
      if (m === false) { aggiornaTutto(); return false; }
      if (!m) { aggiornaTutto(); ridisegna(); return false; }
      Object.assign(c, await api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify(m) }));
      vibra();
      avviso(daModulo ? 'Modulo salvato' : 'Salvato');
      aggiornaTutto();
      if (dopo) dopo();
      return true;
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); return false; } finally { svSalvataggio = false; spenti.forEach((i) => { i.disabled = false; }); }
  };
  const storico = linguetta === 'storico';
  // aperta adesso (non ridisegnata): rilegge in sottofondo; se qualcuno l'ha cambiata, la scheda mostra i dati nuovi
  // (come faceva la vecchia scheda completa), ma solo se non c'è un modulo aperto
  if (!ridisegno && !storico) {
    api('/clienti/' + c.id).then(({ cliente }) => {
      if (!cliente || !(String(cliente.aggiornato) > String(c.aggiornato)) || svSalvataggio) return;
      Object.assign(c, cliente);
      aggiornaTutto();
      if (inVista() && inVista() !== 'storico' && !document.querySelector('#lite-foglio .cl-modulo-sez, #lite-foglio .cl-scelta:not([hidden]), #lite-foglio .cmp-scorri [style*="translateX"]')) ridisegna();
    }).catch(() => {});
  }
  const linguette = puoSoldi && !storico ? h('div', { class: 'lite-segmenti cl-linguette', role: 'tablist', 'aria-label': 'Scheda del servizio' },
    [['scheda', 'Scheda'], ['soldi', 'Conti']].map(([k, nome]) => h('button', { type: 'button', role: 'tab', class: linguetta === k ? 'scelto' : '', 'aria-selected': String(linguetta === k),
      onclick: () => { if (linguetta !== k) apriServizio(c, k); } }, nome))) : null;
  // (computer: apriCliente non chiede una seconda volta, piano PC 2 passo 8)
  const versoCliente = (k) => { if ((lite() ? moduliCambiati() : foglioCambiato()) && !confirm('Ci sono modifiche non salvate. Chiudere senza salvare?')) return; foglioCambiato = () => false; apriCliente(a, k); };
  const corpo = storico ? storicoServizio(c) : linguetta === 'soldi' ? soldiServizio(c, salva, ridisegna) : schedaServizio(c, a, puoSoldi, salva, ridisegna, { versoCliente, inVista });
  // Luca 09/12 (Clienti come Da fare): la testata della task aperta. ← chiude; sopra il titolo, in piccolo, il cliente che
  // riporta alla sua scheda (prima «‹ Aziano» in alto e la × a destra). Nello Storico: ‹ torna al servizio.
  mostraFoglio(h('div', { class: 'cl-foglio cl-scheda', 'data-servizio': String(c.id), 'data-linguetta': linguetta },
    storico ? testaScheda(() => apriServizio(c), 'Storico modifiche', '', [nomeServizio(c)])
      : testaScheda(null, nomeServizio(c), '', a?.id ? [a.nome, () => versoCliente()] : null),
    linguette, ...corpo.filter(Boolean)));
}

function schedaServizio(c, a, puoSoldi, salva, ridisegna, { versoCliente, inVista }) {
  const { scadute, testo: daFare } = riassuntoDaFare(a?.id);
  const nostre = (c.chi || '').split('/').filter(Boolean);
  const daTask = (a?.id ? compitiDi(a.id).map((t) => t.chi) : []).filter((x) => x && x !== 'C');
  const lettere = lettereLavoro([c], a?.id);
  // verso l'elenco delle task del cliente (Luca 09/12): come versoCliente chiede prima, se c'è un modulo non salvato
  const versoTask = () => {
    if ((lite() ? moduliCambiati() : foglioCambiato()) && !confirm('Ci sono modifiche non salvate. Chiudere senza salvare?')) return;
    foglioCambiato = () => false;
    apriTaskCliente(a, () => {}, () => apriServizio(c));
  };
  const moduloDati = h('div', { hidden: true });
  const moduloNote = h('div', { hidden: true });
  const moduloAnt = h('div', { hidden: true });
  const chiudiM = (m) => () => { m.hidden = true; m.replaceChildren(); };
  const apriM = (m, el, fuoco) => { m.replaceChildren(el); m.hidden = false; setTimeout(() => fuoco?.focus(), 50); };
  const chiudiAnt = () => { moduloAnt.hidden = true; moduloAnt.replaceChildren(); btnAnt.hidden = false; };
  // «Modifica» dei dati: solo i testi (le scelte si cambiano toccando la riga)
  const apriDati = () => {
    if (svOccupato()) return;
    const nome = h('input', { type: 'text', value: c.servizio || '', maxlength: '300' });
    const link = h('input', { type: 'text', value: c.link || '', maxlength: '300', placeholder: 'Es. cashthehouse.com o la pagina Instagram' });
    apriM(moduloDati, svModulo([['Nome del servizio', nome], ['Sito o pagina che gestiamo', link]],
      () => {
        if (!nome.value.trim()) { avviso('Inserisci il servizio', true); return; }
        const m = soloCambiati([['servizio', nome, nome.value.trim()], ['link', link, link.value.trim()]]);
        if (!m) { chiudiM(moduloDati)(); avviso('Nessuna modifica'); return; }
        salva((x) => (nessunConflitto(x, m, [['servizio', nome], ['link', link]], { servizio: 'Nome del servizio', link: 'Sito o pagina' }) ? m : false));
      },
      chiudiM(moduloDati)), nome);
  };
  const apriNote = () => {
    if (svOccupato()) return;
    const t = h('textarea', { rows: '5', maxlength: '6000' });
    t.value = c.note || '';
    apriM(moduloNote, svModulo([['', t]], () => {
      const m = soloCambiati([['note', t, t.value.trim()]]);
      if (!m) { chiudiM(moduloNote)(); avviso('Nessuna modifica'); return; }
      salva((x) => (nessunConflitto(x, m, [['note', t]], { note: 'Note' }) ? m : false));
    }, chiudiM(moduloNote)), t);
  };
  // date: si scelgono dal calendario del telefono e si salvano subito. Sul computer (piano PC 2, passo 7) si salvano quando
  // si esce dal campo o con Invio: scrivendo l'anno a tastiera ogni cifra darebbe una data valida (2 → anno 0002) da salvare.
  const sceltaData = (campo) => {
    const i = h('input', { type: 'date', value: c[campo] || '', 'aria-label': 'Data' });
    if (lite()) i.addEventListener('change', () => salva({ [campo]: i.value }));
    else {
      i.classList.add('sv-data');
      i.dataset.inizio = i.value;
      const fissa = () => {
        if (!foglioAperto()) return;
        if (i.validity.badInput) { avviso('Data incompleta: scrivi giorno, mese e anno', true); return; }
        if (i.value === i.dataset.inizio) return;
        const anno = Number(i.value.slice(0, 4));
        if (i.value && (anno < 2000 || anno > 2100)) { avviso('Controlla l’anno della data', true); return; }
        const prima = i.dataset.inizio;
        i.dataset.inizio = i.value; // si sta salvando: chiudendo il pannello adesso non si chiede «modifiche non salvate»
        salva({ [campo]: i.value }).then((ok) => { if (!ok && i.isConnected) i.dataset.inizio = prima; });
      };
      i.addEventListener('blur', fissa);
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); fissa(); } });
    }
    return [i, c[campo] ? svOpzione('Rimuovi la data', false, () => salva({ [campo]: '' })) : null];
  };
  const quando = (d) => (d ? testoScadenza(d) : null);
  const consegnaTardi = c.scadenza && giorniFa(c.scadenza) > 0 && !CHIUSI.includes(c.stato);
  // Acquistato: le regole del 30/11 (un solo abbonamento, «Servizio» si aggiunge, «Niente» e «Rifiutato» tolgono il resto)
  const scelteAcq = acquistoInScelte(c.acquistato);
  // il tocco dice cosa si vuole (accendere o spegnere quella voce); le altre voci si prendono dal servizio appena riletto
  const cambiaAcq = (n) => {
    const accendi = !scelteAcq.includes(n);
    salva((x) => {
      const ora = acquistoInScelte(x.acquistato);
      let l = ora.filter((y) => y !== n);
      if (accendi) {
        const togli = n === 'Niente' || n === 'Rifiutato' ? SCELTE_ACQUISTO.filter((y) => y !== n)
          : SCELTE_ABB.includes(n) ? [...SCELTE_ABB.filter((y) => y !== n), 'Niente', 'Rifiutato'] : ['Niente', 'Rifiutato'];
        l = [...l.filter((y) => !togli.includes(y)), n];
      }
      return { acquistato: sceltaInAcquisto(l) };
    });
  };
  const ant = lista(c, 'anteprime');
  const antOrdinate = ant.map((v, i) => [v, i]).sort((x, y) => String(y[0].data || '').localeCompare(String(x[0].data || '')));
  const apriAnt = () => {
    if (svOccupato()) return;
    const nome = h('input', { type: 'text', maxlength: '60', placeholder: `r${ant.length + 1}` });
    const data = h('input', { type: 'date', value: oggiIso() });
    const nota = h('input', { type: 'text', maxlength: '160', placeholder: 'Es. finale più corto' });
    apriM(moduloAnt, svModulo([['Nome', nome], ['Data', data], ['Cosa cambiava (facoltativo)', nota]],
      () => salva((x) => { const l = lista(x, 'anteprime'); return { anteprime: [...l, { nome: nome.value.trim() || `r${l.length + 1}`, data: data.value, nota: nota.value.trim() }] }; }),
      chiudiAnt, 'Aggiungi l’anteprima', 'Solo nome, data e una nota breve: niente link, email o telefoni.'), nome);
    btnAnt.hidden = true;
  };
  const togliAnt = (v) => {
    if (!confirm(`Eliminare l’anteprima «${v.nome}»?`)) return;
    salva((x) => {
      const l = lista(x, 'anteprime');
      const j = l.findIndex((y) => stessaVoce(y, v));
      if (j < 0) { avviso('Questa anteprima non c’è più: l’ha già eliminata o cambiata qualcun altro', true); return null; }
      return { anteprime: l.filter((_, k) => k !== j) };
    });
  };
  const btnAnt = h('button', { type: 'button', class: 'cl-aggiungi', onclick: apriAnt }, '+ Aggiungi anteprima');
  const etFattura = ETICHETTE_FATTURA;
  return [
    svTitolo('Dati del servizio', h('button', { type: 'button', class: 'cl-sez-azione', onclick: apriDati }, 'Modifica')),
    h('div', { class: 'cl-gruppo' },
      // Luca 09/12 (Clienti come Da fare): «Da fare» apre l'elenco delle task del cliente, con «‹» che torna qui
      a?.id ? svRiga('Da fare', daFare, () => versoTask(), scadute ? 'ritardo' : '') : null,
      ...svRigaScelta('Stato', statoLite(c) || 'nessuno', () => STATI.map((s) => svOpzione(statoDetto(s), s === c.stato, () => salva({ stato: s })))),
      ...svRigaScelta('Consegna', quando(c.scadenza) || 'nessuna', () => sceltaData('scadenza'), consegnaTardi ? 'ritardo' : ''),
      ...svRigaScelta('Responsabile', lettere.length ? lettere.map((l) => PERSONE[l] || l).join(', ') : 'nessuno', () => ORDINE_PERSONE.split('').map((l) => {
        const mia = nostre.includes(l);
        const task = daTask.includes(l) && !mia;
        return svOpzione(PERSONE[l] + (task ? ' · ha una task' : ''), mia || task, () => salva((x) => {
          const ora = (x.chi || '').split('/').filter(Boolean);
          const nuove = mia ? ora.filter((y) => y !== l) : [...new Set([...ora, l])];
          return { chi: nuove.sort((p, q) => ORDINE_PERSONE.indexOf(p) - ORDINE_PERSONE.indexOf(q)).join('/') };
        }), task ? 'da-task' : '');
      }))),
    moduloDati,
    svTitolo('Note', c.note ? h('button', { type: 'button', class: 'cl-sez-azione', onclick: apriNote }, 'Modifica') : null),
    c.note ? h('p', { class: 'cl-note-testo' }, c.note) : h('button', { type: 'button', class: 'cl-aggiungi', onclick: apriNote }, '+ Aggiungi nota'),
    moduloNote,
    svTitolo('Dettagli'),
    h('div', { class: 'cl-gruppo' },
      ...svRigaScelta('Acquistato', scelteAcq.join(' + ') || '—', () => SCELTE_ACQUISTO.map((n) => svOpzione(n, scelteAcq.includes(n), () => cambiaAcq(n)))),
      ...svRigaScelta('Da dove arriva', c.fonte || 'sconosciuto', () => [['', 'Sconosciuto'], ...FONTI.map((x) => [x, x])].map(([v, t]) => svOpzione(t, (c.fonte || '') === v, () => salva({ fonte: v })))),
      ...svRigaScelta('Richiesto il', quando(c.data_richiesta) || '—', () => sceltaData('data_richiesta')),
      ...(puoSoldi ? [] : svRigaScelta('Fattura', etFattura[c.fattura || ''], () => ['', ...FATTURA].map((v) => svOpzione(etFattura[v], (c.fattura || '') === v, () => salva({ fattura: v }))))),
      linkSicuro(c.link) ? h('a', { class: 'cl-riga', href: c.link, target: '_blank', rel: 'noopener noreferrer' },
        h('span', { class: 'cl-riga-nome' }, /instagram\.com/i.test(c.link) ? 'Instagram' : 'Sito'),
        h('span', { class: 'cl-riga-valore' }, linkCorto(c.link), h('i', { class: 'cl-freccia cl-esce', 'aria-hidden': 'true' }, '↗'))) : null),
    svTitolo(`Anteprime inviate${ant.length ? ' · ' + ant.length : ''}`),
    ant.length ? h('div', { class: 'cl-gruppo' }, antOrdinate.flatMap(([v, i]) => svRigaScelta(v.nome + (v.nota ? ' · ' + v.nota : ''), quando(v.data) || '—',
      () => [svOpzione('Elimina questa anteprima', false, () => togliAnt(v), 'togli')]))) : null,
    btnAnt,
    moduloAnt,
    h('div', { class: 'cl-fondo' },
      h('button', { type: 'button', class: 'cl-area-spenta', onclick: () => apriServizio(c, 'storico') }, 'Storico modifiche ', h('span', null, '›')),
      h('button', { type: 'button', class: 'cl-archivia', onclick: () => {
        if (c.archiviato) { salva({ archiviato: 0 }); return; }
        if (confirm(`Archiviare ${nomeServizio(c)}? Si può ripristinare dalla versione completa.`)) salva({ archiviato: 1 }, () => { if (!inVista()) return; if (a?.id) apriCliente(a); else chiudiFoglio(true); });
      } }, c.archiviato ? 'Ripristina il servizio' : 'Archivia il servizio')),
  ];
}

// Soldi (solo G e L). Lo stato si calcola dai pagamenti segnati (Luca 05/12, scelta 15): niente tendina «Stato del pagamento».
// Le liste (pagamenti, mesi) si cambiano sul servizio appena riletto dal server (revisione 06/12).
function soldiServizio(c, salva, ridisegna) {
  const abb = mensile(c);
  const comprato = COMPRATO.includes(c.acquistato);
  const voci = lista(c, 'incassi');
  const preso = incassato(c);
  const manca = daIncassare(c);
  const tardi = pagInRitardo(c);
  const dubbio = daVerificare(c);
  // comprato ma senza prezzo (o canone): non si sa quanto manca, e non va detto «niente» (sembrerebbe pagato)
  const senzaPrezzo = comprato && c.valore == null && !['Gratis / niente', 'Conto chiuso'].includes(c.pagamento) && !(c.pagamento === 'Pagato' && !voci.length);
  const modulo = h('div', { hidden: true });
  const chiudiM = () => { modulo.hidden = true; modulo.replaceChildren(); };
  const fatturaTesto = c.fattura === 'Richiesta' ? 'da emettere' : c.fattura === 'Inviata' ? 'emessa' : 'non serve';
  const mancaVal = senzaPrezzo ? h('span', { class: 'cl-grigio' }, abb ? 'canone da mettere' : 'importo da mettere')
    : manca > 0
      ? h('span', { class: 'lite-importo ' + (tardi ? 'ritardo' : 'attesa') }, dubbio ? h('b', { class: 'pag-q', 'aria-hidden': 'true' }, '?') : iconaPag('attesa'),
        euro(manca) + (abb ? ' · ' + mesiArretrati(c).map(nomeMese).join(', ') : ''))
      : abb && !abbonamentoAttivo(c) ? h('span', { class: 'cl-grigio' }, 'abbonamento fermo')
        : h('span', { class: 'lite-importo' }, iconaPag('tutto'), c.pagamento === 'Gratis / niente' ? 'gratis' : 'niente');
  // dopo un cambio dei pagamenti si salva anche lo stato calcolato (così il computer, che ha la tendina, dice lo stesso)
  const conStato = incassiConStato;
  const apriConto = () => {
    if (svOccupato()) return;
    const pagInizio = c.pagamento || ''; // lo stato quando si apre il modulo (la rilettura cambia c prima del salvataggio)
    // prezzo come testo: «1.200» = milleduecento; i centesimi si rifiutano (euroInteri)
    const valore = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', value: c.valore ?? '', placeholder: 'Es. 460 o 1.200' });
    const fattura = selezione('fattura', FATTURA, c.fattura, 'Non serve', ETICHETTE_FATTURA);
    const giorno = abb ? h('input', { type: 'number', min: '1', max: '31', step: '1', inputmode: 'numeric', value: c.giorno_rinnovo ?? '' }) : null;
    // per gli abbonamenti «Gratis» non c'è (come sul computer): un abbonamento si paga a mesi, o si ferma
    const gratis = abb ? null : h('input', { type: 'checkbox', checked: c.pagamento === 'Gratis / niente' });
    const chiudiConto = !abb && manca > 0 && preso > 0 ? h('input', { type: 'checkbox' }) : null;
    // «?» (revisione 06/12): senza pagamenti segnati si dice qui se è da verificare; spenta = deve pagare
    const verifica = !abb && !voci.length ? h('input', { type: 'checkbox', checked: dubbio }) : null;
    const campi = [[abb ? 'Canone al mese (€)' : 'Importo di tutto il lavoro (€)', valore, abb ? null : h('small', { class: 'cl-aiuto' }, 'anche se paga a rate')]];
    if (abb) campi.push(['Giorno del rinnovo (1-31)', giorno]);
    campi.push(['Fattura', fattura]);
    if (!abb) {
      campi.push(['', h('div', { class: 'cl-spunte' }, h('label', null, gratis, ' Gratis: non deve pagare niente'),
        verifica ? h('label', null, verifica, ' Da verificare: non so se ha già pagato') : null,
        chiudiConto ? h('label', null, chiudiConto, ` Chiudi il conto con ${euro(manca)} di sconto (o spese del pagamento)`) : null,
        chiudiConto && viaDi(c) ? h('small', { class: 'cl-aiuto' }, `Se li ha trattenuti ${viaDi(c)}, non chiudere il conto: segna il pagamento intero e la sua parte in Spesa, voce «Commissioni».`) : null)]);
    }
    // si manda solo quello che hai cambiato (revisione 06/12): prezzo, fattura e giorno se li hai toccati, lo stato del
    // pagamento solo se hai toccato una spunta o il prezzo (con i pagamenti segnati, sul servizio appena riletto)
    modulo.replaceChildren(svModulo(campi, () => {
      const pv = euroInteri(valore.value);
      if (pv.errore) { avviso(pv.errore, true); valore.focus(); return; }
      let g = null;
      if (abb && giorno.value !== '') {
        g = Number(giorno.value);
        if (!Number.isInteger(g) || g < 1 || g > 31) { avviso('Il giorno del rinnovo va da 1 a 31', true); giorno.focus(); return; }
      }
      const m0 = soloCambiati([['valore', valore, pv.valore], ['fattura', fattura, fattura.value], ...(abb ? [['giorno_rinnovo', giorno, g]] : [])]) || {};
      const spunte = [gratis, chiudiConto, verifica].filter(Boolean);
      const tocca = spunte.some(cambiato);
      if (!Object.keys(m0).length && !tocca) { chiudiM(); avviso('Nessuna modifica'); return; }
      salva((x) => {
        const nomi = { valore: abb ? 'Canone' : 'Importo', fattura: 'Fattura', giorno_rinnovo: 'Giorno del rinnovo' };
        if (!nessunConflitto(x, m0, [['valore', valore], ['fattura', fattura], ['giorno_rinnovo', giorno]], nomi)) return false;
        const m = { ...m0 };
        if (!abb) {
          const vx = lista(x, 'incassi');
          const prezzo = 'valore' in m ? m.valore : x.valore;
          const chiusi = ['Gratis / niente', 'Conto chiuso'];
          if (tocca) {
            if (gratis.checked) m.pagamento = 'Gratis / niente';
            else if (chiudiConto?.checked) m.pagamento = 'Conto chiuso';
            else if (vx.length) m.pagamento = x.pagamento === 'Conto chiuso' && !cambiato(gratis) ? 'Conto chiuso' : statoDaPagamenti({ ...x, valore: prezzo, pagamento: chiusi.includes(x.pagamento) ? '' : x.pagamento }, vx);
            else if (verifica?.checked) m.pagamento = 'Da verificare';
            else if (['', 'Da verificare', 'Gratis / niente'].includes(x.pagamento || '')) m.pagamento = 'Da pagare';
          } else if ('valore' in m && vx.length && !chiusi.includes(x.pagamento)) m.pagamento = statoDaPagamenti({ ...x, valore: prezzo }, vx);
          if (m.pagamento === x.pagamento) delete m.pagamento;
          if (tocca && 'pagamento' in m && (x.pagamento || '') !== pagInizio
            && !confirm(`Nel frattempo qualcuno ha cambiato lo stato del pagamento in «${nomePagamento(x.pagamento) || 'vuoto'}».\nSalvo lo stesso «${nomePagamento(m.pagamento)}»?\n\n(Annulla: non salvo e il modulo resta aperto)`)) return false;
        }
        return Object.keys(m).length ? m : null;
      });
    }, chiudiM, 'Salva', null));
    modulo.hidden = false;
    setTimeout(() => valore.focus(), 50);
  };
  const modifica = h('button', { type: 'button', class: 'cl-sez-azione', onclick: apriConto }, 'Modifica');
  // pagamenti: una riga ciascuno, il più recente in alto; swipe a destra Modifica, a sinistra Togli (con conferma).
  // L'importo si scrive come testo: sull'iPhone la tastiera italiana ha la virgola, che un campo numerico non legge.
  const moduloPagamento = (v = null, annulla = () => ridisegna()) => {
    const quanto = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', value: v ? String(v.importo).replace('.', ',') : '', placeholder: 'Es. 150 o 233,81' });
    const data = h('input', { type: 'date', value: v ? v.data || '' : oggiIso() });
    const nota = h('input', { type: 'text', maxlength: '120', value: v ? v.nota || '' : '', placeholder: 'Es. bonifico, acconto' });
    const tutto = !v && !abb && manca > 0 ? h('button', { type: 'button', class: 'cl-link-crema', onclick: () => { quanto.value = String(manca).replace('.', ','); } }, `Tutto quello che resta: ${euro(manca)}`) : null;
    // cliente portato da qualcuno: la sua parte è una commissione, il pagamento si segna intero (Luca 06/12)
    const via = !v && viaDi(c) ? h('small', { class: 'cl-aiuto' }, `Se ${viaDi(c)} ha trattenuto la sua parte, scrivi qui il pagamento intero e la sua parte in Spesa, voce «Commissioni».`) : null;
    setTimeout(() => quanto.focus(), 50);
    return svModulo([['Quanto (€)', quanto, tutto || via ? h('div', { class: 'cl-sotto-campo' }, tutto, via) : null], ['Quando', data], ['Nota', nota]], () => {
      const n = centesimiDa(quanto.value) / 100;
      if (!n || n <= 0) { avviso('Inserisci quanto ha pagato', true); quanto.focus(); return; }
      const voce = { data: data.value, importo: n, nota: nota.value.trim() };
      salva((x) => {
        const l = lista(x, 'incassi');
        if (!v) return pagamentoDaConfermare(x, l, voce) ? conStato(x, [...l, voce]) : null; // «no»: si ridisegna con i pagamenti veri
        const j = l.findIndex((y) => stessaVoce(y, v));
        if (j < 0) { avviso('Questo pagamento l’ha cambiato o rimosso qualcun altro: ricontrolla la lista', true); return null; }
        if (!pagamentoDaConfermare(x, l, voce, v)) return false;
        return conStato(x, l.map((y, k) => (k === j ? voce : y)));
      });
    }, annulla, v ? 'Salva' : 'Aggiungi', 'Niente dati personali: niente IBAN, numeri di carta o di conto.');
  };
  const rigaPag = (v) => {
    const togli = () => {
      if (!confirm(`Rimuovere il pagamento di ${euro(v.importo)}${v.data ? ' del ' + dataCorta(v.data) : ''}?`)) return;
      salva((x) => {
        const l = lista(x, 'incassi');
        const j = l.findIndex((y) => stessaVoce(y, v));
        if (j < 0) { avviso('Questo pagamento non c’è più: l’ha già rimosso o cambiato qualcun altro', true); return null; }
        return conStato(x, l.filter((_, k) => k !== j));
      });
    };
    // computer (piano PC 2, passo 7): lo swipe non c'è, «Rimuovi» compare passando col mouse sulla riga (come in Da fare)
    const r = h('div', { class: 'cl-riga pag-riga', role: 'button', tabindex: '0' },
      h('span', { class: 't' }, v.nota || 'Pagamento'), h('span', { class: 'd' }, v.data ? testoScadenza(v.data) : 'senza data'), h('b', null, euro(v.importo)),
      lite() ? null : h('span', { class: 'cmp-pc-az pag-az' }, h('button', { type: 'button', title: 'Rimuovi il pagamento', 'aria-label': 'Rimuovi il pagamento',
        onclick: (e) => { e.stopPropagation(); if (!svOccupato()) togli(); } }, iconaCmp('togli'))));
    let box = null;
    const mod = () => { if (svOccupato()) return; const el = moduloPagamento(v, () => el.replaceWith(box)); box.replaceWith(el); };
    r.addEventListener('click', mod);
    r.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target === r) mod(); });
    box = scorriAzioni(r, [['Rimuovi', 'togli', togli]], [['Modifica', 'modifica', mod]]);
    return box;
  };
  const aggiungi = h('div', null);
  const pulsanteAggiungi = h('button', { type: 'button', class: 'cl-aggiungi', onclick: () => { if (!svOccupato()) aggiungi.replaceChildren(moduloPagamento(null, () => aggiungi.replaceChildren(pulsanteAggiungi))); } }, '+ Aggiungi pagamento');
  aggiungi.append(pulsanteAggiungi);
  const ordinate = [...voci].sort((x, y) => String(y.data || '').localeCompare(String(x.data || '')));
  const sezionePagamenti = () => [
    svTitolo(`Pagamenti${voci.length ? ' · ' + voci.length : ''}`),
    voci.length ? h('div', { class: 'cl-gruppo' }, ordinate.map(rigaPag)) : h('p', { class: 'cl-nota-sotto sinistra' }, 'Nessun pagamento segnato.'),
    aggiungi,
  ];
  if (!comprato) {
    // non ha comprato: niente da incassare, ma i pagamenti già segnati (es. un acconto prima del rifiuto) si vedono e si tolgono
    return [svTitolo('Conto', modifica), h('div', { class: 'cl-gruppo' }, svRiga(abb ? 'Canone' : 'Importo', c.valore != null ? euro(c.valore) : '—')), modulo,
      h('p', { class: 'cl-nota-sotto' }, c.acquistato === 'Rifiutato' ? 'Ha rifiutato: niente da incassare.' : 'Non ha ancora comprato: si segna in «Acquistato», nella Scheda.'),
      ...(voci.length ? [svTitolo(`Pagamenti · ${voci.length}`), h('div', { class: 'cl-gruppo' }, ordinate.map(rigaPag))] : [])];
  }
  // abbonamenti: i mesi da spuntare (il prossimo, questo, i tre prima, tutti gli arretrati e quelli pagati nell'ultimo anno,
  // così un mese appena spuntato non sparisce e si può togliere); un tocco = pagato / non pagato
  const rinnovoDi = (m) => {
    if (!c.giorno_rinnovo) return '';
    const [y, mm] = m.split('-').map(Number);
    return isoGiorno(new Date(y, mm - 1, Math.min(c.giorno_rinnovo, new Date(y, mm, 0).getDate())));
  };
  // in ritardo: un mese passato, o il mese in corso col giorno del rinnovo già passato (come statoPagamento)
  const meseInRitardo = (m) => m < meseIso() || (m === meseIso() && !!rinnovoDi(m) && giorniFa(rinnovoDi(m)) > 0);
  const mesi = () => {
    const pagati = mesiPagati(c);
    const arr = mesiArretrati(c);
    return h('div', { class: 'cl-gruppo' }, mesiDaScegliere(c).map((m) => {
      const pagato = pagati.includes(m);
      const nome = daIso(m + '-01').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
      const val = pagato ? h('span', { class: 'lite-importo' }, iconaPag('tutto'), 'pagato')
        : arr.includes(m) ? h('span', { class: 'lite-importo ' + (meseInRitardo(m) ? 'ritardo' : 'attesa') }, iconaPag('attesa'), 'da pagare')
          : h('span', { class: 'cl-grigio' }, m > meseIso() ? 'non ancora' : '—'); // mesi passati fuori dall'abbonamento: niente da pagare
      return svRiga(maiuscola(nome), val, () => salva((x) => {
        const p = mesiPagati(x);
        return { mesi_pagati: pagato ? p.filter((y) => y !== m) : [...new Set([...p, m])] };
      }), 'mese');
    }));
  };
  const pagatoTesto = c.pagamento === 'Pagato' && !voci.length ? 'tutto'
    : c.pagamento === 'Pagato in parte' && !voci.length ? 'parziale · cifra da segnare' : euro(preso);
  const righeConto = abb
    ? [svRiga('Canone', c.valore != null ? euro(c.valore) + ' al mese' : '—'), svRiga('Rinnova il', c.giorno_rinnovo ? `${c.giorno_rinnovo} del mese` : 'da mettere'), svRiga('Resta', mancaVal), svRiga('Fattura', fatturaTesto)]
    : [svRiga('Importo', c.valore != null ? euro(c.valore) : '—'), svRiga('Pagato', pagatoTesto), svRiga('Resta', mancaVal), svRiga('Fattura', fatturaTesto)];
  const sotto = abb ? null
    : c.pagamento === 'Conto chiuso' && c.valore > preso
      ? h('button', { type: 'button', class: 'cl-area-spenta', onclick: () => salva((x) => ({ pagamento: statoDaPagamenti({ ...x, pagamento: '' }, lista(x, 'incassi')) })) },
        `Chiuso con ${euro(c.valore - preso)} di sconto · `, h('span', null, 'Riapri ›'))
      : c.pagamento === 'Pagato' && !voci.length ? h('p', { class: 'cl-nota-sotto' }, 'Saldato prima del gestionale: i pagamenti non sono segnati uno per uno.')
        : c.pagamento === 'Pagato in parte' && !voci.length ? h('p', { class: 'cl-nota-sotto' }, 'Pagamento parziale, ma la cifra non è segnata: aggiungila qui sotto, in «+ Aggiungi pagamento».')
          : null;
  return [
    svTitolo('Conto', modifica),
    h('div', { class: 'cl-gruppo' }, righeConto),
    sotto,
    modulo,
    abb ? svTitolo('Mesi') : null,
    abb ? mesi() : null,
    ...(!abb || voci.length ? sezionePagamenti() : []),
  ];
}

// Storico modifiche (dal fondo della Scheda): senza le righe «controllato» e senza la vecchia «prossima azione»; a gruppi per
// giorno e persona, date a parole. Lo vedono tutti, soldi compresi (Luca 05/12).
const NOMI_STORICO = { ...NOMI_CAMPO, incassi: 'Pagamenti', valore: 'Importo', scadenza: 'Consegna', data_richiesta: 'Richiesto il', chi: 'Responsabile' };
function storicoServizio(c) {
  const box = h('div', { class: 'cl-storico' }, h('p', { class: 'cl-vuoto' }, 'Sto leggendo…'));
  api('/clienti/' + c.id + '?storico=pulito').then(({ storico }) => {
    const righe = (storico || []).map(rigaDetta).filter((r) => r.prima !== r.dopo && !/^prossima_/.test(r.campo));
    if (!righe.length) { box.replaceChildren(h('p', { class: 'cl-vuoto' }, 'Nessuna modifica.')); return; }
    const gruppi = [];
    for (const r of righe) {
      const giorno = isoGiorno(new Date(r.quando));
      const chi = (r.utente || '').split('@')[0] || '—';
      const g = gruppi[gruppi.length - 1];
      if (g && g.giorno === giorno && g.chi === chi) g.righe.push(r); else gruppi.push({ giorno, chi, righe: [r] });
    }
    const valore = (r) => (r.prima === '' && r.dopo === 'Creato' ? 'creato'
      : CAMPI_LUNGHI.includes(r.campo) ? (['note', 'anteprime'].includes(r.campo) ? 'aggiornate' : 'aggiornati')
        : `${valoreAschermo(r.campo, r.prima) || '—'} → ${valoreAschermo(r.campo, r.dopo) || '—'}`);
    box.replaceChildren(...gruppi.flatMap((g) => [h('div', { class: 'st-testa' }, `${maiuscola(testoScadenza(g.giorno))} · ${g.chi}`),
      h('div', { class: 'cl-gruppo' }, g.righe.map((r) => svRiga(NOMI_STORICO[r.campo] || r.campo, valore(r))))]));
  }).catch((e) => { if (!(e instanceof Silenzioso)) box.replaceChildren(h('p', { class: 'cl-vuoto' }, 'Storico non disponibile: ' + e.message)); });
  return [box];
}

// Clienti sul telefono (piano clienti più chiari, passo 9): come il computer. In alto «Miei · Tutti · Chiusi» (testata), la
// ricerca e «Filtri», che apre un foglio dal basso con gli stessi gruppi del computer (al posto della fila di pillole); sotto
// i gruppi Tocca a Veniello · Senza prossimo passo · Tocca al cliente · Demo · Rifiutati (o i chiusi per stato), con il numero
// e la freccia, aperti e chiusi come sul computer. Stesso ordine del computer; le carte restano com'erano; il numero dei
// clienti sta solo in alto.
function liteClienti() {
  const elenco = h('div', { class: 'lite-gruppi-cl' });
  const disegnaElenco = () => {
    const righe = raggruppaPerCliente(ordina(filtratiCl(), null));
    // la ricerca trova altri clienti solo per note o servizi, nessuno con questo nome: «Aggiungi» in fondo (Luca 10/12);
    // con l'elenco vuoto lo offre vuotoClientiLite
    const nuovo = righe.length && clienteNuovoCercato(L.cerca) ? [aggiungiCercato(L.cerca)] : [];
    elenco.replaceChildren(...(righe.length ? inGruppi(righe).flatMap(({ g, righe: rr, clienti }) => {
      const chiuso = S.gruppiChiusi.has(g.k);
      const testa = h('div', { class: 'lite-gruppo-testa' }, pulsanteGruppo({ k: g.k, nome: g.nome, n: clienti, detto: dettoClienti(clienti), chiuso, tocca: () => { cambiaGruppo(g.k); vibra(); } }));
      if (chiuso) return [testa];
      const per = new Map();
      for (const c of rr) { const k = chiaveAzienda(c); if (!per.has(k)) per.set(k, { a: aziendaDi(c), righe: [] }); per.get(k).righe.push(c); }
      return [testa, h('div', { class: 'lite-lista' }, [...per.values()].map((x) => cartaCliente(x.a, x.righe)))];
    }).concat(nuovo) : vuotoClientiLite()));
    const st = $('#lite-sottotitolo');
    if (st) st.textContent = sottotitoloLite();
  };
  // sul telefono i clienti nuovi si aggiungono da qui (Luca 10/12): la scritta lo dice (corta: «un cliente» si tagliava a 375 px)
  const cerca = h('input', { class: 'cerca lite-cerca', type: 'search', placeholder: 'Cerca o aggiungi', 'aria-label': 'Cerca o aggiungi un cliente', value: L.cerca, autocomplete: 'off', enterkeyhint: 'search', oninput: (e) => { L.cerca = e.target.value; disegnaElenco(); } });
  // sul pulsante quanti filtri sono scelti (i nomi stanno nel foglio)
  const n = gruppiFiltriCl().scelti.length;
  const filtri = h('button', { type: 'button', class: 'lite-filtri-pulsante' + (n ? ' con-filtri' : ''), 'aria-label': n ? `Filtri: ${n} ${n === 1 ? 'scelto' : 'scelti'}` : 'Filtri', onclick: () => apriFiltriLite() },
    iconaFiltri(), h('span', null, 'Filtri'), n ? h('b', { class: 'lite-filtri-n', 'aria-hidden': 'true' }, String(n)) : null);
  disegnaElenco();
  return [h('div', { class: 'lite-oggi-testa' }, cerca, filtri), elenco];
}

// Carta di un servizio da incassare (Luca 05/12): nome e tipo, a destra la cifra con l'orologio (giallo = deve arrivare,
// rosso solo se in ritardo) o il «?» (da verificare); sotto lo stato del pagamento
function cartaSoldi(c) {
  const tardi = pagInRitardo(c);
  const icona = daVerificare(c) ? h('b', { class: 'pag-q', 'aria-hidden': 'true' }, '?') : iconaPag('attesa');
  return h('button', { type: 'button', class: 'lite-carta', onclick: () => apriServizio(c, 'soldi') },
    h('span', { class: 'lite-carta-riga' }, nomeConTipo(c), h('b', { class: 'lite-importo ' + (tardi ? 'ritardo' : 'attesa') }, icona, euro(daIncassare(c)))),
    h('span', { class: 'lite-frase' + (tardi ? ' ritardo' : '') }, statoPagamento(c).testo));
}
// pc (piano PC 2, passo 9): la stessa pagina è la prima vista di Conti sul computer, disposta in larghezza: in alto il
// mese, poi «Da incassare» a sinistra e «Agenda» a destra (con le azioni col mouse), sotto la Previsione dei prossimi 3 mesi
function liteGestione(pc = false) {
  const a = attivi();
  const daChiedere = a.filter((c) => daIncassare(c) > 0).sort((x, y) => daIncassare(y) - daIncassare(x));
  const eventi = eventiTutti().filter((e) => giorniFa(e.data) >= -14);
  const dopo = eventiTutti().filter((e) => giorniFa(e.data) < -14).length;
  const fisse = somma(a.filter(abbonamentoAttivo), (c) => c.valore || 0);
  const senzaGiorno = pc ? a.filter((c) => abbonamentoAttivo(c) && !c.giorno_rinnovo).length : 0;
  // Da incassare in gruppi (piano conti più chiari, passo 2): In ritardo · In attesa · Da verificare, come le icone; ognuno con
  // il numero, la somma e la freccia per chiuderlo. Prima un elenco solo, dove i tre casi si distinguevano solo dall'icona.
  const gruppiInc = GRUPPI_SOLDI.slice(0, 3).map((g) => ({ g, righe: daChiedere.filter((c) => gruppoSoldi(c) === g.k) })).filter((x) => x.righe.length);
  const parti = [
    h('section', { class: 'lite-sezione' }, h('h2', null, titoloMese()), rigaDelMese(),
      h('p', { class: 'lite-nota' }, `Entrate fisse: ${euro(fisse)} al mese.`)),
    h('section', { class: 'lite-sezione soldi-incassare' }, h('h2', null, 'Da incassare'),
      ...(gruppiInc.length ? gruppiInc.flatMap(({ g, righe }) => {
        const t = testaGruppoSoldi(g, righe);
        const testa = h('div', { class: 'lite-gruppo-testa' }, t.pulsante);
        return t.chiuso ? [testa] : [testa, h('div', { class: 'lite-lista' }, righe.map(cartaSoldi))];
      }) : [h('p', { class: 'lite-vuoto' }, 'Niente da incassare.')])),
    // l'Agenda mostra 14 giorni: quelli dopo si contano (piano «+», 06/12: un evento di gennaio sembrava non salvato)
    sezioneLite(`Agenda · ${eventi.length} ${eventi.length === 1 ? 'impegno' : 'impegni'}`, eventi.map((e) => rigaEventoLite(e, false, pc)), '',
      [dopo ? h('p', { class: 'lite-nota sm-dopo' }, `Più avanti: ${dopo} ${dopo === 1 ? 'evento' : 'eventi'}.`) : null,
        // prima tre righe con le istruzioni (passo 4: una riga)
        senzaGiorno ? h('p', { class: 'lite-nota' }, `${senzaGiorno} ${senzaGiorno === 1 ? 'abbonamento' : 'abbonamenti'} senza giorno del rinnovo: si mette nella scheda del servizio.`) : null]),
  ];
  parti[2].classList.add('soldi-agenda');
  if (pc) return [parti[0], h('div', { class: 'conti-colonne' }, parti[1], parti[2]), previsioneCassa()];
  return [...parti, h('p', { class: 'lite-nota' }, 'Pagamenti, spese ed eventi si aggiungono da «Aggiungi», in basso a destra.')];
}

/* ---------- «Aggiungi» in Soldi: pagamento, spesa, evento (Luca 06/12, piano gestionale/PIANO-piu-soldi.md) ----------
   Un foglio solo con tre linguette; le righe compaiono man mano. Lo stesso modulo Pagamento c'è sul computer (menu
   «Aggiungi» della Finanza, in una finestra al centro). Lo usano tutti quelli con la lettera (decisione 2).
   Abbonamenti: si spuntano i mesi e basta (scelta A di Luca): la cifra è il canone e i conti restano quelli di sempre. */

// Mesi che si possono spuntare di un abbonamento: il prossimo, questo, i tre prima, gli arretrati e quelli pagati
// nell'ultimo anno (così un mese appena spuntato non sparisce). Dal più recente. Li usano la scheda e «Aggiungi».
function mesiDaScegliere(c) {
  const oggi = new Date();
  const l = new Set(mesiArretrati(c));
  for (let k = 1; k >= -3; k--) l.add(meseIso(new Date(oggi.getFullYear(), oggi.getMonth() + k, 1)));
  const unAnnoFa = meseIso(new Date(oggi.getFullYear(), oggi.getMonth() - 11, 1));
  for (const m of mesiPagati(c)) if (m >= unAnnoFa) l.add(m);
  return [...l].sort().reverse();
}
// una cifra da scrivere in un campo: «259,50», «430» (con la virgola, come la legge centesimiDa)
const cifraTesto = (n) => { const x = Math.round(Number(n) * 100) / 100; return x % 1 ? x.toFixed(2).replace('.', ',') : String(x); };
// chi ci ha portato il cliente, se è scritto nel nome: «Kevin Milton (via Luca America)» → «Luca America»
const viaDi = (c) => (String(c?.cliente || '').match(/\(via ([^)]+)\)/i) || [])[1]?.trim() || '';
const nomeMeseAnno = (m) => maiuscola(daIso(m + '-01').toLocaleDateString('it-IT', { month: 'long', year: 'numeric' }));
const elencoMesi = (l) => { const n = [...l].sort().map(nomeMese); return n.length > 1 ? n.slice(0, -1).join(', ') + ' e ' + n[n.length - 1] : n[0] || ''; };
// Perché un servizio non si sceglie da «Aggiungi» ('' = si sceglie). Un pagamento in più su «Pagato prima del gestionale»
// (Pagato senza pagamenti segnati) farebbe risultare un debito finto: quelli si cambiano dalla scheda del servizio.
// chi non è G o L non vede la linguetta Soldi del servizio: gli si dice chi lo cambia
const doveSiCambia = (verbo = 'cambia') => `si ${verbo} dalla scheda del servizio, alla voce Conti`;
function motivoNonPagabile(c) {
  if (mensile(c)) return c.valore ? '' : 'canone da mettere';
  if (['Gratis / niente', 'Conto chiuso'].includes(c.pagamento)) return c.pagamento === 'Conto chiuso' ? 'conto chiuso' : 'gratis';
  if (c.pagamento === 'Pagato' && !lista(c, 'incassi').length) return 'saldato';
  return c.valore && daIncassare(c) === 0 ? 'saldato' : '';
}
// Clienti con servizi comprati e non archiviati: prima chi deve soldi (dal più alto), poi gli altri in ordine alfabetico
function clientiPagabili() {
  const gruppi = new Map();
  for (const c of attivi().filter((x) => COMPRATO.includes(x.acquistato))) {
    const k = chiaveAzienda(c);
    if (!gruppi.has(k)) gruppi.set(k, { a: aziendaDi(c), servizi: [] });
    gruppi.get(k).servizi.push(c);
  }
  const l = [...gruppi.values()].map((g) => ({ ...g, deve: Math.round(somma(g.servizi, daIncassare) * 100) / 100, tardi: g.servizi.some(pagInRitardo) }));
  return l.sort((x, y) => (y.deve > 0) - (x.deve > 0) || y.deve - x.deve || x.a.nome.localeCompare(y.a.nome, 'it'));
}

// Salva su un servizio con il controllo «cambiato dopo la lettura»: rilegge, calcola (domande comprese) e manda la versione
// letta («letto»). Se un altro ha salvato nel frattempo il server risponde 409: si rilegge e si ricomincia, e le domande si
// rifanno sui dati nuovi, così il suo pagamento non si perde. calcola(x) → modifiche | null (niente) | false (annullato).
async function salvaConControllo(c, calcola) {
  for (let giro = 0; giro < 3; giro++) {
    const x = await rileggiServizio(c);
    const m = calcola(x);
    if (!m) return m;
    try {
      Object.assign(c, await api('/clienti/' + c.id, { method: 'PUT', body: JSON.stringify({ ...m, letto: x.aggiornato ?? null }) }));
      aggiornaTutto();
      return m;
    } catch (e) {
      if (!e.cambiato) throw e;
      avviso('Nel frattempo qualcuno ha cambiato questo servizio: ricontrollo', true);
    }
  }
  throw new Error('Il servizio continua a cambiare: riprova tra un attimo');
}
const dopoSoldi = () => { aggiornaTutto(); aggiornaPallinoAgenda(); };
const scriviErrore = (e) => { if (!(e instanceof Silenzioso)) avviso(e.message, true); };
// Un salvataggio alla volta per «Aggiungi» (due tocchi veloci = una volta sola)
let smSalvataggio = false;
async function unaVolta(bottone, lavoro) {
  if (smSalvataggio) { avviso('Salvataggio in corso: riprova tra un attimo', true); return; }
  smSalvataggio = true;
  if (bottone) bottone.disabled = true;
  try { await lavoro(); } catch (e) { scriviErrore(e); } finally { smSalvataggio = false; if (bottone) bottone.disabled = false; }
}

// Pagamento di un lavoro singolo: stessi controlli della scheda, più «stessa cifra negli ultimi 10 giorni» (con l'accesso a
// tutti lo stesso bonifico può arrivare da due persone con date o note diverse). Annulla toglie quella voce e rimette lo
// stato di prima, se nessuno l'ha cambiato nel frattempo.
async function segnaPagamento(c, voce) {
  let prima = '';
  let dopo = '';
  let lPrima = [];
  const m = await salvaConControllo(c, (x) => {
    // intanto un altro può averlo segnato pagato (o reso un abbonamento): si ricontrolla sul servizio appena riletto
    const no = mensile(x) ? 'ora è un abbonamento' : motivoNonPagabile(x);
    if (no) { avviso(`${maiuscola(no)}: ${doveSiCambia()}`, true); return null; }
    const l = lista(x, 'incassi');
    if (!pagamentoDaConfermare(x, l, voce)) return false;
    const cent = Math.round(voce.importo * 100);
    const vicino = l.find((y) => !stessaVoce(y, voce) && Math.round(Number(y.importo) * 100) === cent && y.data && voce.data && Math.abs(giorniFa(y.data) - giorniFa(voce.data)) <= 10);
    if (vicino && !confirm(`C'è già un pagamento di ${euro(vicino.importo)} del ${dataCorta(vicino.data)}${vicino.nota ? ' («' + vicino.nota + '»)' : ''}.\nÈ un altro pagamento?`)) return false;
    prima = x.pagamento || '';
    lPrima = l;
    const mm = incassiConStato(x, [...l, voce]);
    dopo = mm.pagamento ?? prima;
    return mm;
  });
  if (!m) return false;
  vibra();
  dopoSoldi();
  annullabile('Pagamento segnato', () => unaVolta(null, async () => {
    const t = await salvaConControllo(c, (x) => {
      const l = lista(x, 'incassi');
      let j = -1;
      for (let k = l.length - 1; k >= 0; k--) if (stessaVoce(l[k], voce)) { j = k; break; }
      if (j < 0) { avviso('Questo pagamento non c’è più: l’ha già rimosso o cambiato qualcun altro', true); return null; }
      const nuove = l.filter((_, k) => k !== j);
      const intatto = (x.pagamento || '') === dopo && nuove.length === lPrima.length && nuove.every((v, k) => stessaVoce(v, lPrima[k]));
      return { incassi: nuove, pagamento: intatto ? prima : statoDaPagamenti(x, nuove) };
    });
    if (t) { avviso('Pagamento rimosso'); dopoSoldi(); }
  }));
  return true;
}
// Abbonamento: si spuntano i mesi scelti. Se un altro ne ha già spuntato qualcuno, si chiede; Annulla toglie solo i mesi
// spuntati da questo salvataggio.
async function segnaMesi(c, scelti) {
  let aggiunti = [];
  const m = await salvaConControllo(c, (x) => {
    if (!mensile(x) || motivoNonPagabile(x)) { avviso(`Questo servizio è cambiato: ${doveSiCambia()}`, true); return null; }
    const p = mesiPagati(x);
    aggiunti = scelti.filter((y) => !p.includes(y));
    const gia = scelti.filter((y) => p.includes(y));
    if (!aggiunti.length) { avviso(`${maiuscola(elencoMesi(gia))}: già ${gia.length === 1 ? 'segnato pagato' : 'segnati pagati'} da qualcun altro`, true); return null; }
    if (gia.length && !confirm(`${maiuscola(elencoMesi(gia))} ${gia.length === 1 ? 'l’ha' : 'li ha'} già ${gia.length === 1 ? 'segnato' : 'segnati'} qualcun altro.\nSegno solo ${elencoMesi(aggiunti)}?`)) return false;
    return { mesi_pagati: [...p, ...aggiunti] };
  });
  if (!m) return m === null ? null : false;
  vibra();
  dopoSoldi();
  const fatti = [...aggiunti];
  annullabile(fatti.length > 2 ? `${fatti.length} mesi segnati pagati` : `${maiuscola(elencoMesi(fatti))} ${fatti.length === 1 ? 'segnato pagato' : 'segnati pagati'}`, () => unaVolta(null, async () => {
    const t = await salvaConControllo(c, (x) => {
      const p = mesiPagati(x);
      const resta = p.filter((y) => !fatti.includes(y));
      if (resta.length === p.length) { avviso('Questi mesi non sono più segnati: li ha già rimossi qualcun altro', true); return null; }
      return { mesi_pagati: resta };
    });
    if (t) { avviso('Rimosso'); dopoSoldi(); }
  }));
  return true;
}

// Linguetta Pagamento (telefono e computer): cliente → servizio → quanto/quando/nota, oppure i mesi dell'abbonamento.
// chiudi(): chiude il contenitore dopo il salvataggio. Torna { el, cambiato }.
function pannelloPagamento({ chiudi }) {
  const st = { g: null, c: null, mesi: new Set(), quantoToccato: false, mesiToccati: false };
  const cerca = h('input', { type: 'search', class: 'cerca sm-cerca', placeholder: 'Cerca un cliente', 'aria-label': 'Cerca un cliente', autocomplete: 'off', enterkeyhint: 'search' });
  // l'importo è testo: sull'iPhone la tastiera italiana ha la virgola, che un campo numerico non legge
  const quanto = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: 'Es. 150 o 233,81', 'aria-label': 'Quanto (€)' });
  const quando = h('input', { type: 'date', value: oggiIso(), 'aria-label': 'Quando' });
  const nota = h('input', { type: 'text', maxlength: '120', placeholder: 'Es. bonifico, acconto', 'aria-label': 'Nota' });
  quanto.addEventListener('input', () => { st.quantoToccato = true; });
  const listaClienti = h('div', { class: 'cl-gruppo sm-lista' });
  const sezCliente = h('div');
  const sezServizio = h('div');
  const sezDettagli = h('div', { class: 'sm-dettagli' });
  const salva = h('button', { type: 'button', class: 'pulsante-primo' }, 'Aggiungi');
  const azioni = h('div', { class: 'cmp-modulo-azioni sm-azioni' }, salva);
  const el = h('div', { class: 'cmp-modulo grande sm-pannello' }, sezCliente, sezServizio, sezDettagli, azioni);
  const manca = (c) => daIncassare(c);
  const proponi = () => {
    const c = st.c;
    if (!c) return;
    if (mensile(c)) { if (!st.mesiToccati) st.mesi = new Set(primoNonPagato(c) ? [primoNonPagato(c)] : []); return; }
    if (!st.quantoToccato) quanto.value = manca(c) > 0 ? cifraTesto(manca(c)) : '';
  };
  const scegliServizio = (c) => {
    st.c = c;
    st.mesiToccati = false;
    proponi();
    disegna();
    // si rilegge dal server: se intanto è cambiato, cifra e mesi proposti si rifanno (solo se non li hai toccati). Se non è
    // cambiato niente, o stai scrivendo in un campo, non si ridisegna (il campo perdeva il cursore e la tastiera si chiudeva);
    // al salvataggio si rilegge comunque
    const letto = c.aggiornato;
    rileggiServizio(c).then(() => {
      if (st.c !== c || !el.isConnected || c.aggiornato === letto || el.contains(document.activeElement)) return;
      proponi();
      disegna();
    }).catch(() => {});
  };
  const disegnaClienti = () => {
    const q = cerca.value.trim().toLowerCase();
    const l = clientiPagabili().filter((g) => !q || `${g.a.nome} ${g.a.persona || ''} ${g.servizi.map((c) => `${c.cliente} ${c.servizio}`).join(' ')}`.toLowerCase().includes(q));
    listaClienti.replaceChildren(...(l.length ? l.map((g) => h('button', { type: 'button', class: 'cl-riga', onclick: () => {
      st.g = g;
      const si = g.servizi.filter((c) => !motivoNonPagabile(c));
      if (g.servizi.length === 1 || si.length === 1) scegliServizio(si[0] || g.servizi[0]); else { st.c = null; disegna(); }
    } }, h('span', { class: 'cl-riga-nome' }, g.a.nome),
      h('span', { class: 'cl-riga-valore' }, g.deve > 0 ? h('span', { class: 'lite-importo ' + (g.tardi ? 'ritardo' : 'attesa') }, euro(g.deve)) : null))) : [h('p', { class: 'cl-vuoto' }, 'Nessun cliente con questa ricerca.')]));
  };
  cerca.addEventListener('input', disegnaClienti);
  const valoreServizio = (c) => {
    const no = motivoNonPagabile(c);
    if (no) return h('span', { class: 'cl-grigio' }, no);
    if (mensile(c)) { const arr = mesiArretrati(c); return arr.length ? h('span', { class: 'lite-importo ' + (pagInRitardo(c) ? 'ritardo' : 'attesa') }, `${euro(manca(c))} · ${arr.map(nomeMese).join(', ')}`) : h('span', { class: 'cl-grigio' }, 'in regola'); }
    if (c.valore == null) return h('span', { class: 'cl-grigio' }, 'importo da mettere');
    return h('span', { class: 'lite-importo ' + (pagInRitardo(c) ? 'ritardo' : 'attesa') }, `restano ${euro(manca(c))}`);
  };
  const disegna = () => {
    // 1. cliente: l'elenco, oppure il cliente scelto (toccandolo si cambia)
    if (!st.g) {
      disegnaClienti();
      sezCliente.replaceChildren(svTitolo('Cliente'), cerca, listaClienti);
    } else {
      sezCliente.replaceChildren(svTitolo('Cliente'), h('div', { class: 'cl-gruppo' }, svRiga(st.g.a.nome, 'Cambia', () => { st.g = null; st.c = null; disegna(); })));
    }
    // 2. servizio: già scelto se è uno solo; quelli già pagati in grigio, con il perché
    sezServizio.replaceChildren();
    sezDettagli.replaceChildren();
    azioni.hidden = !st.c;
    if (!st.g) return;
    const servizi = st.g.servizi;
    if (st.c) {
      sezServizio.replaceChildren(svTitolo('Servizio'), h('div', { class: 'cl-gruppo' },
        servizi.length > 1 ? svRiga(nomeServizio(st.c), 'Cambia', () => { st.c = null; disegna(); }) : svRiga(nomeServizio(st.c), valoreServizio(st.c))));
    } else {
      sezServizio.replaceChildren(svTitolo('Servizio'), h('div', { class: 'cl-gruppo' }, servizi.map((c) => {
        const no = motivoNonPagabile(c);
        return h('button', { type: 'button', class: 'cl-riga' + (no ? ' sm-no' : ''), 'aria-disabled': no ? 'true' : null,
          onclick: () => (no ? avviso(`${maiuscola(no)}: ${doveSiCambia()}`, true) : scegliServizio(c)) },
        h('span', { class: 'cl-riga-nome' }, nomeServizio(c)), h('span', { class: 'cl-riga-valore' }, valoreServizio(c)));
      })));
      return;
    }
    const c = st.c;
    const no = motivoNonPagabile(c);
    if (no) {
      // un servizio solo, già pagato: si dice perché e dove si cambia
      sezDettagli.replaceChildren(h('p', { class: 'cl-nota-sotto sinistra' }, `${maiuscola(no)}: da qui non si aggiungono pagamenti (${doveSiCambia()}).`));
      azioni.hidden = true;
      return;
    }
    if (mensile(c)) {
      // 3a. abbonamento: i mesi, un tocco = scelto / non scelto; quelli già pagati non si toccano
      const pagati = mesiPagati(c);
      const arr = mesiArretrati(c);
      for (const m of [...st.mesi]) if (pagati.includes(m)) st.mesi.delete(m);
      const righe = mesiDaScegliere(c).map((m) => {
        const pagato = pagati.includes(m);
        const scelto = st.mesi.has(m);
        const val = pagato ? h('span', { class: 'cl-grigio' }, 'pagato')
          : arr.includes(m) ? h('span', { class: 'lite-importo attesa' }, 'da pagare')
            : h('span', { class: 'cl-grigio' }, m > meseIso() ? 'non ancora' : '—');
        return h('button', { type: 'button', class: 'cl-riga sm-mese' + (scelto ? ' scelto' : '') + (pagato ? ' sm-no' : ''), 'aria-pressed': String(scelto), 'aria-disabled': pagato ? 'true' : null,
          onclick: () => {
            if (pagato) { avviso(`${nomeMeseAnno(m)} è già pagato: ${doveSiCambia('rimuove')}`, true); return; }
            st.mesiToccati = true;
            if (scelto) st.mesi.delete(m); else st.mesi.add(m);
            disegna();
          } },
        h('span', { class: 'cl-riga-nome' }, scelto ? h('i', { class: 'sm-spunta', 'aria-hidden': 'true' }, '✓') : h('i', { class: 'sm-spunta vuota', 'aria-hidden': 'true' }), nomeMeseAnno(m)),
        h('span', { class: 'cl-riga-valore' }, val));
      });
      const n = st.mesi.size;
      sezDettagli.replaceChildren(svTitolo('Mesi pagati'), h('div', { class: 'cl-gruppo' }, righe),
        h('p', { class: 'cl-nota-sotto sinistra' }, n ? `${n} ${n === 1 ? 'mese' : 'mesi'} · ${euro(n * c.valore)} (canone ${euro(c.valore)} al mese)` : 'Tocca i mesi che ha pagato.'));
      salva.textContent = n === 1 ? `Segna pagato ${nomeMese([...st.mesi][0])}` : n > 1 ? `Segna pagati ${n} mesi` : 'Segna pagato';
      return;
    }
    // 3b. lavoro singolo: gli ultimi pagamenti segnati, poi quanto, quando e nota
    const voci = lista(c, 'incassi').slice().sort((x, y) => String(y.data || '').localeCompare(String(x.data || ''))).slice(0, 3);
    // replaceChildren scriverebbe «null» al posto dei pezzi mancanti: si tolgono prima
    sezDettagli.replaceChildren(...[
      voci.length ? h('p', { class: 'cl-nota-sotto sinistra sm-ultimi' }, 'Già segnati: ' + voci.map((v) => `${euro(v.importo)}${v.data ? ' del ' + dataCorta(v.data) : ''}${v.nota ? ' (' + v.nota + ')' : ''}`).join(' · ')) : null,
      h('label', { class: 'lite-campo' }, h('span', null, 'Quanto (€)'), quanto,
        // cliente portato da qualcuno («… (via Luca America)»): la sua parte è una commissione (Luca 06/12)
        viaDi(c) ? h('small', { class: 'cl-aiuto', id: 'sm-via' }, `Se ${viaDi(c)} ha trattenuto la sua parte, scrivi qui il pagamento intero e la sua parte in Spesa, voce «Commissioni».`) : null),
      h('div', { class: 'cmp-modulo-riga' }, h('label', { class: 'lite-campo' }, h('span', null, 'Quando'), quando), h('label', { class: 'lite-campo' }, h('span', null, 'Nota'), nota)),
      h('p', { class: 'cl-avviso' }, 'Niente dati personali: niente IBAN, numeri di carta o di conto.')].filter(Boolean));
    salva.textContent = 'Aggiungi';
  };
  salva.addEventListener('click', () => unaVolta(salva, async () => {
    const c = st.c;
    if (!c) { avviso('Scegli il servizio', true); return; }
    if (mensile(c)) {
      if (!st.mesi.size) { avviso('Scegli il mese che ha pagato', true); return; }
      const ok = await segnaMesi(c, [...st.mesi]);
      if (ok) { if (el.isConnected) chiudi(); return; }
      if (ok === null) { st.mesi = new Set(); st.mesiToccati = false; proponi(); }
      disegna(); // anche dopo un «no»: si vedono i mesi come sono adesso
      return;
    }
    const n = centesimiDa(quanto.value) / 100;
    if (!n || n <= 0) { avviso('Inserisci quanto ha pagato', true); quanto.focus(); return; }
    if (!quando.value) { avviso('Scegli quando ha pagato', true); return; }
    if (await segnaPagamento(c, { data: quando.value, importo: n, nota: nota.value.trim() })) { if (el.isConnected) chiudi(); }
    else disegna(); // domanda con «no» o pagamento cambiato: si ridisegna con i pagamenti veri
  }));
  disegna();
  // c'è qualcosa di scelto o scritto? (per la domanda prima di chiudere; la ricerca non conta)
  const cambiato = () => !!st.g || !!nota.value.trim() || (st.quantoToccato && !!quanto.value.trim()) || quando.value !== oggiIso();
  const mostrato = () => { if (!st.g) disegnaClienti(); };
  return { el, cambiato, mostrato };
}

// Linguetta Spesa: voce, cosa, quanto, quando, ogni quanto. Sotto «Cosa hai pagato» le spese già scritte di quella voce:
// toccandone una si riempiono il nome e, solo se sono vuoti, la cifra e ogni quanto.
function pannelloSpesa({ chiudi }) {
  let voce = '';
  let ricToccata = false;
  const descr = h('input', { type: 'text', maxlength: '120', placeholder: 'Es. Claude, Higgsfield, commercialista', 'aria-label': 'Descrizione' });
  const quanto = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: 'Es. 12,50', 'aria-label': 'Quanto (€)' });
  const quando = h('input', { type: 'date', value: oggiIso(), 'aria-label': 'Quando' });
  const ric = h('select', { 'aria-label': 'Ogni quanto' }, Object.entries(RICORRENZE).map(([k, t]) => h('option', { value: k }, t)));
  ric.addEventListener('change', () => { ricToccata = true; });
  const voci = h('div', { class: 'sm-chips', role: 'group', 'aria-label': 'Voce' });
  const suggeriti = h('div', { class: 'sm-chips sm-suggeriti' });
  // Commissioni (Luca 06/12): a chi (chi ci ha portato il cliente) e per quale cliente; le cifre sono decise per persona,
  // quindi scegliendo la persona si propone l'ultima cifra segnata per lei
  let aChi = '';
  const altroChi = h('input', { type: 'text', maxlength: '40', placeholder: 'Un altro nome', 'aria-label': 'A chi (un altro nome)' });
  const chips = h('div', { class: 'sm-chips', role: 'group', 'aria-label': 'A chi' });
  const clienteComm = h('select', { 'aria-label': 'Per quale cliente' });
  const gruppiComm = new Map();
  const disegnaClientiComm = () => {
    gruppiComm.clear();
    for (const c of attivi()) { const k = chiaveAzienda(c); if (!gruppiComm.has(k)) gruppiComm.set(k, aziendaDi(c)); }
    const scelto = clienteComm.value;
    clienteComm.replaceChildren(h('option', { value: '' }, 'Nessun cliente in particolare'),
      ...[...gruppiComm.entries()].filter(([, a]) => a.id).sort((x, y) => x[1].nome.localeCompare(y[1].nome, 'it')).map(([k, a]) => h('option', { value: String(a.id) }, a.nome)));
    clienteComm.value = scelto;
  };
  const pulito = (s) => String(s || '').trim().replace(/\s+/g, ' ');
  const nomiChi = () => [...new Map(['Luca America', 'Gordo', 'Giuseppe', ...S.spese.filter((x) => x.categoria === 'Commissioni').map((x) => pulito(x.a_chi)).filter(Boolean)].map((n) => [n.toLowerCase(), n])).values()];
  const ultimaDi = (n) => S.spese.filter((x) => x.categoria === 'Commissioni' && pulito(x.a_chi).toLowerCase() === n.toLowerCase()).sort((x, y) => y.data.localeCompare(x.data) || y.id - x.id)[0];
  let cifraChi = ''; // la cifra proposta per la persona scelta: cambia con la persona finché non la scrivi a mano
  const disegnaChi = () => chips.replaceChildren(...nomiChi().map((n) => h('button', { type: 'button', class: 'sm-chip' + (aChi === n ? ' scelto' : ''), 'aria-pressed': String(aChi === n),
    onclick: () => {
      aChi = aChi === n ? '' : n;
      altroChi.value = '';
      proponiCifra();
      disegnaChi();
      chips.querySelector('.scelto')?.focus();
    } }, n)));
  // le cifre sono decise per persona: scegliendone un'altra la cifra proposta cambia (o si svuota); una scritta a mano resta
  const proponiCifra = () => {
    const chi = aChi || pulito(altroChi.value);
    const ultima = chi ? ultimaDi(chi) : null;
    if (!quanto.value.trim() || quanto.value === cifraChi) { cifraChi = ultima ? cifraTesto(ultima.centesimi / 100) : ''; quanto.value = cifraChi; }
  };
  altroChi.addEventListener('input', () => { if (altroChi.value.trim()) { aChi = ''; disegnaChi(); } proponiCifra(); });
  const campiComm = h('div', { class: 'sm-comm', hidden: true },
    h('div', { class: 'lite-campo' }, h('span', null, 'A chi'), chips, altroChi),
    h('label', { class: 'lite-campo' }, h('span', null, 'Per quale cliente'), clienteComm));
  const commissione = () => voce === 'Commissioni';
  const campoRic = h('label', { class: 'lite-campo' }, h('span', null, 'Ogni quanto'), ric);
  const norma = (s) => String(s || '').trim().toLowerCase();
  const attiva = (sp) => !sp.fine || sp.fine > oggiIso();
  const disegnaVoci = () => {
    voci.replaceChildren(...CATEGORIE_SPESA.map((v) => h('button', { type: 'button', class: 'sm-chip' + (voce === v ? ' scelto' : ''), 'aria-pressed': String(voce === v),
      onclick: () => { voce = voce === v ? '' : v; disegnaVoci(); } }, v)));
    // con «Commissioni» compaiono «A chi» e «Per quale cliente»; una commissione si segna una volta (niente «Ogni quanto»)
    campiComm.hidden = !commissione();
    campoRic.hidden = commissione();
    if (commissione()) { disegnaChi(); disegnaClientiComm(); }
    // per ogni nome la più recente, prima quelle ancora attive (es. Claude 219,60 €, non la vecchia da 190 €)
    const per = new Map();
    for (const sp of [...S.spese].filter((x) => x.categoria === voce).sort((x, y) => attiva(y) - attiva(x) || y.data.localeCompare(x.data) || y.id - x.id)) {
      if (!per.has(norma(sp.descrizione))) per.set(norma(sp.descrizione), sp);
    }
    const l = [...per.values()].slice(0, 5);
    suggeriti.hidden = !l.length;
    suggeriti.replaceChildren(...l.map((sp) => h('button', { type: 'button', class: 'sm-chip quieto', onclick: () => {
      descr.value = sp.descrizione;
      if (!quanto.value.trim()) quanto.value = cifraTesto(sp.centesimi / 100);
      if (!ricToccata) ric.value = sp.ricorrenza || '';
    } }, `${sp.descrizione} · ${euroCent(sp.centesimi)}`)));
  };
  disegnaVoci();
  const salva = h('button', { type: 'button', class: 'pulsante-primo' }, 'Aggiungi');
  salva.addEventListener('click', () => unaVolta(salva, async () => {
    const cent = centesimiDa(quanto.value);
    if (!voce) { avviso('Scegli la voce', true); return; }
    // un nome scritto a mano che c'è già («gordo») diventa quello noto («Gordo»)
    const scritto = pulito(altroChi.value);
    const chi = commissione() ? (aChi || nomiChi().find((n) => n.toLowerCase() === scritto.toLowerCase()) || scritto) : '';
    if (commissione() && !chi) { avviso('Scegli a chi va la commissione', true); return; }
    // per una commissione il nome si scrive da solo, se è vuoto: «Commissione Luca America · Kevin» (calcolato adesso)
    const descrizione = descr.value.trim() || (commissione() ? `Commissione ${chi}${clienteComm.value ? ' · ' + (gruppiComm.get('a' + clienteComm.value)?.nome || '') : ''}` : '');
    if (!descrizione) { avviso('Inserisci la descrizione', true); descr.focus(); return; }
    if (!cent || cent <= 0) { avviso('Inserisci quanto hai pagato', true); quanto.focus(); return; }
    if (!quando.value) { avviso('Scegli quando', true); return; }
    // doppioni: si rileggono le spese (un altro può averla appena aggiunta)
    S.spese = await api('/spese');
    const nome = norma(descrizione);
    // una spesa fissa attiva con lo stesso nome si conta già da sola: si chiede sempre, anche per una spesa «Una volta»
    const fissa = S.spese.find((sp) => sp.ricorrenza && attiva(sp) && norma(sp.descrizione) === nome);
    if (fissa && !confirm(`C'è già «${fissa.descrizione}» (${euroCent(fissa.centesimi)}, ${RICORRENZE[fissa.ricorrenza].toLowerCase()}): si conta da sola ogni volta.\n${ric.value ? 'La aggiungo lo stesso?' : 'La segno anche come spesa singola?'}`)) return;
    if (!ric.value || commissione()) {
      const gia = S.spese.find((sp) => !sp.ricorrenza && norma(sp.descrizione) === nome && sp.centesimi === cent && sp.data === quando.value);
      if (gia && !confirm(`C'è già «${gia.descrizione}» di ${euroCent(cent)} del ${dataCorta(gia.data)}.\nLa segno un'altra volta?`)) return;
    }
    const nuova = await api('/spese', { method: 'POST', body: JSON.stringify({ data: quando.value, descrizione, categoria: voce, centesimi: cent,
      ricorrenza: commissione() ? '' : ric.value, ...(commissione() ? { a_chi: chi, azienda_id: clienteComm.value ? Number(clienteComm.value) : null } : {}) }) });
    S.spese.unshift(nuova);
    S.spese.sort((x, y) => y.data.localeCompare(x.data) || y.id - x.id);
    vibra();
    if (el.isConnected) chiudi();
    dopoSoldi();
    annullabile('Spesa aggiunta', () => unaVolta(null, async () => {
      await api('/spese/' + nuova.id, { method: 'DELETE', body: '{}' });
      S.spese = S.spese.filter((x) => x.id !== nuova.id);
      avviso('Spesa rimossa');
      dopoSoldi();
    }));
  }));
  const el = h('div', { class: 'cmp-modulo grande sm-pannello' },
    h('div', { class: 'lite-campo' }, h('span', null, 'Voce'), voci),
    campiComm,
    h('label', { class: 'lite-campo' }, h('span', null, 'Descrizione'), descr), suggeriti,
    h('div', { class: 'cmp-modulo-riga' }, h('label', { class: 'lite-campo' }, h('span', null, 'Quanto (€)'), quanto), h('label', { class: 'lite-campo' }, h('span', null, 'Quando'), quando)),
    campoRic,
    h('div', { class: 'cmp-modulo-azioni sm-azioni' }, salva));
  const cambiato = () => !!voce || !!descr.value.trim() || !!quanto.value.trim() || quando.value !== oggiIso() || !!ric.value || !!aChi || !!altroChi.value.trim();
  return { el, cambiato };
}

// Linguetta Evento: data, ora, cosa, tipo, cliente (facoltativo). L'evento si lega al primo servizio aperto del cliente,
// come nella Cronologia.
function pannelloEvento({ chiudi }) {
  const data = h('input', { type: 'date', value: oggiIso(), 'aria-label': 'Data' });
  const ora = h('input', { type: 'time', 'aria-label': 'Ora (facoltativa)' });
  const cosa = h('input', { type: 'text', maxlength: '160', placeholder: 'Es. call con Nunzio', 'aria-label': 'Descrizione' });
  // «Pagamento» qui è un promemoria: nel foglio si chiama «Scadenza di pagamento», per non confonderlo con la linguetta
  const tipo = h('select', { 'aria-label': 'Tipo' }, [['appuntamento', 'Appuntamento'], ['pagamento', 'Promemoria di pagamento'], ['altro', 'Altro']].map(([v, n]) => h('option', { value: v }, n)));
  // clienti con i loro servizi aperti (l'evento si lega al primo, come nella Cronologia); si rifanno quando la linguetta si
  // mostra, così un foglio aperto prima dei dati non resta vuoto
  let gruppi = new Map();
  const cliente = h('select', { 'aria-label': 'Cliente (facoltativo)' });
  const disegnaClienti = () => {
    const scelto = cliente.value;
    gruppi = new Map();
    for (const c of attivi()) { const k = chiaveAzienda(c); if (!gruppi.has(k)) gruppi.set(k, { a: aziendaDi(c), servizi: [] }); gruppi.get(k).servizi.push(c); }
    const l = [...gruppi.entries()].sort((x, y) => x[1].a.nome.localeCompare(y[1].a.nome, 'it'));
    cliente.replaceChildren(h('option', { value: '' }, 'Nessun cliente'), ...l.map(([k, g]) => h('option', { value: k }, g.a.nome)));
    cliente.value = gruppi.has(scelto) ? scelto : '';
  };
  disegnaClienti();
  const salva = h('button', { type: 'button', class: 'pulsante-primo' }, 'Aggiungi');
  salva.addEventListener('click', () => unaVolta(salva, async () => {
    if (!data.value) { avviso('Scegli la data', true); return; }
    if (!cosa.value.trim()) { avviso('Inserisci la descrizione', true); cosa.focus(); return; }
    let cid = null;
    if (cliente.value) {
      cid = gruppi.get(cliente.value)?.servizi[0]?.id || null;
      if (!cid) { avviso('Questo cliente non ha servizi a cui legare l’evento', true); return; }
    }
    // doppioni: se la rete è caduta dopo che il server l'aveva salvato, un secondo tocco lo rifarebbe
    S.eventi = await api('/eventi');
    const norma = (s) => String(s || '').trim().toLowerCase();
    const gia = S.eventi.find((e) => !e.fatto && e.data === data.value && norma(e.titolo) === norma(cosa.value) && (e.cliente_id ?? null) === cid);
    if (gia && !confirm(`C'è già «${gia.titolo}» del ${dataCorta(gia.data)}.\nLo aggiungo un'altra volta?`)) return;
    const nuovo = await api('/eventi', { method: 'POST', body: JSON.stringify({ data: data.value, ora: ora.value, titolo: cosa.value.trim(), tipo: tipo.value || 'appuntamento', cliente_id: cid }) });
    S.eventi.push(nuovo);
    vibra();
    if (el.isConnected) chiudi();
    dopoSoldi();
    annullabile(`Evento aggiunto · ${dataCorta(nuovo.data)}`, () => unaVolta(null, async () => {
      await api('/eventi/' + nuovo.id, { method: 'DELETE', body: '{}' });
      S.eventi = S.eventi.filter((x) => x.id !== nuovo.id);
      avviso('Evento eliminato');
      dopoSoldi();
    }));
  }));
  const el = h('div', { class: 'cmp-modulo grande sm-pannello' },
    h('div', { class: 'cmp-modulo-riga' }, h('label', { class: 'lite-campo' }, h('span', null, 'Data'), data), h('label', { class: 'lite-campo' }, h('span', null, 'Ora (facoltativa)'), ora)),
    h('label', { class: 'lite-campo' }, h('span', null, 'Descrizione'), cosa),
    h('div', { class: 'cmp-modulo-riga' }, h('label', { class: 'lite-campo' }, h('span', null, 'Tipo'), tipo), h('label', { class: 'lite-campo' }, h('span', null, 'Cliente'), cliente)),
    h('div', { class: 'cmp-modulo-azioni sm-azioni' }, salva));
  const cambiato = () => !!cosa.value.trim() || !!ora.value || !!cliente.value || data.value !== oggiIso();
  return { el, cambiato, mostrato: disegnaClienti };
}

// Telefono: il foglio «Aggiungi» con le tre linguette. Cambiando linguetta quello che hai scritto resta (i pannelli si
// nascondono, non si ridisegnano). La ×, il trascinamento e il tasto indietro chiedono se c'è qualcosa di scritto.
function apriAggiungiSoldi() {
  const fai = { pagamento: pannelloPagamento, spesa: pannelloSpesa, evento: pannelloEvento };
  // dopo un salvataggio: se in un'altra linguetta c'è una bozza il foglio resta aperto su quella (il pannello salvato si
  // rifà vuoto, sennò un secondo «Aggiungi» salverebbe due volte); sennò si chiude. Niente se il foglio mostra altro.
  const chiudiDa = (k) => () => {
    if (!radice.isConnected || !foglioAperto()) return;
    const altri = Object.entries(pannelli).filter(([kk, p]) => kk !== k && p.cambiato());
    if (!altri.length) { chiudiFoglio(true); return; }
    const nuovo = fai[k]({ chiudi: chiudiDa(k) });
    pannelli[k].el.replaceWith(nuovo.el);
    pannelli[k] = nuovo;
    mostra(altri[0][0]);
  };
  const pannelli = Object.fromEntries(Object.entries(fai).map(([k, f]) => [k, f({ chiudi: chiudiDa(k) })]));
  const nomi = { pagamento: 'Pagamento', spesa: 'Spesa', evento: 'Evento' };
  const bottoni = {};
  let radice = null;
  const mostra = (k) => {
    for (const [kk, p] of Object.entries(pannelli)) p.el.hidden = kk !== k;
    for (const [kk, b] of Object.entries(bottoni)) { b.classList.toggle('scelto', kk === k); b.setAttribute('aria-selected', String(kk === k)); }
    pannelli[k].mostrato?.();
  };
  const linguette = h('div', { class: 'lite-segmenti sm-linguette', role: 'tablist', 'aria-label': 'Cosa aggiungere' },
    Object.keys(pannelli).map((k) => { bottoni[k] = h('button', { type: 'button', role: 'tab', onclick: () => mostra(k) }, nomi[k]); return bottoni[k]; }));
  radice = h('div', { class: 'sm-foglio' },
    h('div', { class: 'lite-f-testa' }, h('div', null, h('h2', null, 'Aggiungi')),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: () => chiudiFoglio() }, '×')),
    linguette, ...Object.values(pannelli).map((p) => p.el));
  // computer (piano PC 2, passo 13): Invio in un campo salva, come negli altri moduli del pannello (passi 7, 8 e 10); la
  // ricerca del cliente e le caselle dei mesi no. È lo stesso clic su «Aggiungi»: un salvataggio alla volta (unaVolta)
  if (!lite()) radice.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.isComposing || e.defaultPrevented) return;
    const t = e.target;
    if (t.tagName !== 'INPUT' || ['search', 'checkbox', 'radio', 'button', 'submit'].includes(t.type)) return;
    e.preventDefault();
    t.closest('.sm-pannello')?.querySelector('.sm-azioni .pulsante-primo')?.click();
  });
  if (mostraFoglio(radice) === false) return;
  foglioCambiato = () => Object.values(pannelli).some((p) => p.cambiato());
  // mentre si salva il foglio non si chiude (prima si chiudeva e il salvataggio finiva lo stesso, chiudendo il foglio dopo)
  foglioBloccato = () => smSalvataggio;
  mostra('pagamento');
}

/* ---------- foglio dal basso: cliente o account ---------- */
const piuGiorni = (k) => isoGiorno(new Date(Date.now() + k * 864e5));
const foglioAperto = () => document.body.classList.contains('foglio-aperto');
// Computer (passo 7, difetto 3; corretto al passo 8): dopo un salvataggio il pannello si ridisegna e l'elemento che aveva il
// focus sparisce (o si spegne mentre salva): il focus finiva sulla pagina, fuori dal pannello. Ora torna su un elemento
// uguale del pannello ridisegnato (stesso tipo, classe e nome), altrimenti sul pannello stesso; Tab riparte da lì.
const chiaveFuoco = (x) => [x.tagName, x.className, x.getAttribute('aria-label') || (x.querySelector?.('.cl-riga-nome')?.textContent ?? x.textContent ?? '').trim().slice(0, 60)].join('|');
let fuocoFoglio = '';
function tieniFuocoNelFoglio() {
  const f = $('#lite-foglio');
  if (!f) return;
  f.addEventListener('focusin', (e) => { if (e.target !== f) fuocoFoglio = chiaveFuoco(e.target); });
  const rimetti = () => {
    if (lite() || !foglioAperto()) return;
    const a = document.activeElement;
    if (a && a !== document.body && a.isConnected && !a.disabled) return; // il focus c'è (anche su «Annulla» o su un'altra finestra)
    // solo un elemento visibile e unico: mai i pulsanti che compaiono col mouse sulle righe (con Invio si cambierebbe la riga
    // accanto, es. «Completata» di un'altra task)
    const uguali = !fuocoFoglio ? [] : [...f.querySelectorAll('button, [role="button"], a[href], input, select, textarea, [tabindex]')]
      .filter((x) => !x.disabled && !x.closest('.cmp-pc-az, .pag-az, .cmp-dietro, [hidden]') && x.checkVisibility?.({ visibilityProperty: true }) && chiaveFuoco(x) === fuocoFoglio);
    if (uguali.length === 1) uguali[0].focus({ preventScroll: true });
    if (document.activeElement !== uguali[0] || !uguali.length) { f.tabIndex = -1; f.focus({ preventScroll: true }); }
  };
  new MutationObserver(rimetti).observe(f, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'hidden'] });
}
function mostraFoglio(...contenuto) {
  const f = $('#lite-foglio');
  // computer: il pannello è una finestra (la pagina dietro non si raggiunge con Tab); alla chiusura il focus torna dov'era
  if (!lite() && !foglioAperto()) {
    fuocoFoglio = ''; // un pannello nuovo parte dal primo elemento, non da quello del pannello di prima (passo 8)
    L.fuocoPrima = document.activeElement;
    for (const s of ['.laterale', '.testata', 'main.pagina']) { const x = $(s); if (x) x.inert = true; }
    f.setAttribute('role', 'dialog');
    f.setAttribute('aria-modal', 'true');
    setTimeout(() => { if (foglioAperto() && (!f.contains(document.activeElement) || document.activeElement === f)) f.querySelector('.cl-riga, .sm-linguette button, button:not(.chiudi), input, select, textarea, .chiudi')?.focus(); }, 60);
  }
  // replaceChildren scriverebbe «null» al posto dei pezzi mancanti: si tolgono prima
  f.replaceChildren(h('div', { class: 'lite-maniglia', 'aria-hidden': 'true' }), ...contenuto.filter((x) => x != null && x !== false));
  f.classList.remove('trans');
  f.style.transform = '';
  if (!foglioAperto()) {
    document.body.classList.add('foglio-aperto');
    // il tasto «indietro» del telefono chiude il foglio
    voceStoria();
  }
  f.setAttribute('aria-hidden', 'false');
  f.scrollTop = 0;
  return true;
}

// Scheda del servizio sul telefono (Luca 29/11): in alto nome, persona, stato, ultimo messaggio, pagamento e «In breve»;
// sotto si cambia solo la prossima azione (testo, chi la fa, entro quando). Stato, soldi e persone dalla scheda completa.
// La vecchia scheda veloce del servizio (29/11) non c'è più (Luca 05/12 notte): tutto passa dalla scheda del servizio.
function apriLite(c) { apriServizio(c); }

/* ---------- Area cliente (02/12, piano gestionale/PIANO-area-clienti.md) ----------
   Riquadro sopra la pagina (computer e telefono): interruttore «area attiva», email a cui va il codice di accesso,
   calendario che vede il cliente (una riga per data, solo testo). Lo scrivono solo le persone, Claude no. */
const GIORNI_BREVI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
async function apriArea(a) {
  if (!a || !a.id) return;
  let dati;
  try { dati = await api(`/aziende/${a.id}/area`); } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); return; }
  document.querySelector('.area-velo')?.remove();
  // Esc chiude solo questa finestra: sul computer si apre sopra il pannello del cliente, che resta aperto (passo 8)
  const chiudiArea = () => {
    velo.remove();
    document.removeEventListener('keydown', esc, true);
    // la riga «Area cliente attiva / non attiva» della scheda dice subito com'è adesso; sul computer il focus torna lì
    const prima = !!a.area_attiva;
    a.area_attiva = dati.area_attiva ? 1 : 0;
    const b = $('#lite-foglio .cl-area-spenta.cl-area-cliente');
    if (b && prima !== !!a.area_attiva) b.firstChild.textContent = `Area cliente ${a.area_attiva ? 'attiva' : 'non attiva'} · `;
    if (b && !lite() && foglioAperto()) b.focus({ preventScroll: true });
  };
  const esc = (e) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); chiudiArea(); } };
  document.addEventListener('keydown', esc, true);

  const attiva = h('input', { type: 'checkbox' });
  attiva.checked = !!dati.area_attiva;
  const email = h('input', { type: 'email', value: dati.area_email || '', placeholder: 'email del cliente', maxlength: '120', autocomplete: 'off', 'aria-label': 'Email del cliente per il codice' });
  // Nomi in alto nell'area (Luca 03/12): «Ciao Giulia» + «Pasticceria Aurora». Si scrivono a mano; vuoto = non si mostra.
  const nomeAzienda = h('input', { type: 'text', value: dati.area_azienda || '', placeholder: 'Es. Pasticceria Aurora', maxlength: '60', autocomplete: 'off', 'aria-label': 'Nome dell’azienda che vede il cliente' });
  const nomePersona = h('input', { type: 'text', value: dati.area_persona || '', placeholder: 'Es. Giulia (solo il nome)', maxlength: '30', autocomplete: 'off', 'aria-label': 'Nome della persona che vede il cliente' });
  // Link personale del cliente (passo 6): si apre sull'area; da solo non basta, serve anche il codice via email.
  const boxLink = h('div', { class: 'area-link' });
  const indirizzo = () => `https://area.veniellostudio.it/?l=${encodeURIComponent(dati.area_link)}`;
  const disegnaLink = () => {
    if (!dati.area_attiva || !dati.area_link) { boxLink.replaceChildren(); return; } // il link compare quando l'accesso è attivo
    boxLink.replaceChildren(
      h('span', { class: 'area-campo-titolo' }, 'Link per il cliente'),
      h('code', { class: 'area-url' }, indirizzo()),
      h('div', { class: 'area-azioni' },
        h('button', { type: 'button', class: 'pulsante-primo', onclick: async () => {
          try { await navigator.clipboard.writeText(indirizzo()); avviso('Link copiato'); } catch { prompt('Copia il link:', indirizzo()); }
        } }, 'Copia link'),
        h('button', { type: 'button', class: 'pulsante-quieto', onclick: async () => {
          if (!confirm('Generare un nuovo link? Quello vecchio smette subito di funzionare e il cliente deve rientrare con il nuovo.')) return;
          try { const r = await api(`/aziende/${a.id}/area`, { method: 'PUT', body: JSON.stringify({ nuovo_link: true }) }); Object.assign(dati, r); disegnaLink(); avviso('Link nuovo pronto'); }
          catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
        } }, 'Genera nuovo link')));
  };
  const salvaArea = async () => {
    try {
      const r = await api(`/aziende/${a.id}/area`, { method: 'PUT', body: JSON.stringify({ area_attiva: attiva.checked, area_email: email.value.trim(), area_azienda: nomeAzienda.value.trim(), area_persona: nomePersona.value.trim() }) });
      Object.assign(dati, r);
      attiva.checked = !!r.area_attiva;
      disegnaLink();
      avviso(r.area_attiva ? 'Accesso al cliente attivo' : 'Modulo salvato (accesso al cliente non attivo)');
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); attiva.checked = !!dati.area_attiva; }
  };
  disegnaLink();

  const lista = h('div', { class: 'area-lista' });
  const oggi = oggiIso();
  const riga = (r) => {
    const d = daIso(r.data);
    const vista = h('div', { class: 'area-riga' + (r.data < oggi ? ' passata' : '') },
      h('span', { class: 'area-data' }, h('small', null, GIORNI_BREVI[d.getDay()]), dataCorta(r.data)),
      h('span', { class: 'area-testo' }, r.testo),
      h('button', { type: 'button', class: 'area-icona', title: 'Modifica', 'aria-label': 'Modifica la riga', onclick: () => vista.replaceWith(modifica(r)) }, '✎'),
      h('button', { type: 'button', class: 'area-icona', title: 'Rimuovi', 'aria-label': 'Rimuovi la riga', onclick: async () => {
        if (!confirm(`Rimuovere «${r.testo}» del ${dataCorta(r.data)} dal calendario del cliente?`)) return;
        try { await api(`/calendario/${r.id}`, { method: 'DELETE' }); dati.calendario = dati.calendario.filter((x) => x.id !== r.id); disegna(); }
        catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
      } }, '×'));
    return vista;
  };
  const modifica = (r) => {
    const d = h('input', { type: 'date', value: r.data, 'aria-label': 'Data' });
    const t = h('input', { type: 'text', value: r.testo, maxlength: '160', 'aria-label': 'Cosa succede' });
    const salva = async () => {
      try {
        const n = await api(`/calendario/${r.id}`, { method: 'PUT', body: JSON.stringify({ data: d.value, testo: t.value }) });
        Object.assign(r, n); disegna();
      } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
    };
    t.addEventListener('keydown', (e) => { if (e.key === 'Enter') salva(); });
    return h('div', { class: 'area-riga area-modifica' }, d, t,
      h('button', { type: 'button', class: 'pulsante-primo', onclick: salva }, 'Salva'),
      h('button', { type: 'button', class: 'pulsante-quieto', onclick: disegna }, 'Annulla'));
  };
  const disegna = () => {
    dati.calendario.sort((x, y) => (x.data < y.data ? -1 : x.data > y.data ? 1 : x.id - y.id));
    lista.replaceChildren(...(dati.calendario.length ? dati.calendario.map(riga) : [h('p', { class: 'area-vuoto' }, 'Ancora nessuna data.')]));
  };
  disegna();

  const nuovaData = h('input', { type: 'date', value: oggi, 'aria-label': 'Data' });
  const nuovoTesto = h('input', { type: 'text', maxlength: '160', placeholder: 'Es. Uscita del reel', 'aria-label': 'Cosa succede' });
  const aggiungi = async () => {
    try {
      const n = await api(`/aziende/${a.id}/calendario`, { method: 'POST', body: JSON.stringify({ data: nuovaData.value, testo: nuovoTesto.value }) });
      dati.calendario.push(n); nuovoTesto.value = ''; disegna(); nuovoTesto.focus();
    } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
  };
  nuovoTesto.addEventListener('keydown', (e) => { if (e.key === 'Enter') aggiungi(); });

  const pannello = h('div', { class: 'area-pannello', role: 'dialog', 'aria-modal': 'true', 'aria-label': `Area cliente di ${a.nome}` },
    h('div', { class: 'area-testa' },
      h('div', null, h('span', { class: 'piccolo' }, 'Area cliente'), h('h2', null, a.nome)),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: chiudiArea }, '×')),
    h('section', { class: 'area-sezione' },
      h('label', { class: 'area-interruttore' }, attiva, h('span', null, 'Accesso al cliente')),
      h('label', { class: 'area-campo' }, h('span', null, 'Email per il codice di accesso'), email),
      h('div', { class: 'area-nomi' },
        h('label', { class: 'area-campo' }, h('span', null, 'Nome dell’azienda'), nomeAzienda),
        h('label', { class: 'area-campo' }, h('span', null, 'Nome della persona'), nomePersona)),
      h('button', { type: 'button', class: 'pulsante-primo', onclick: salvaArea }, 'Salva'),
      boxLink),
    h('section', { class: 'area-sezione' },
      h('h3', null, 'Calendario'),
      lista,
      h('div', { class: 'area-riga area-nuova' }, nuovaData, nuovoTesto, h('button', { type: 'button', class: 'pulsante-primo', onclick: aggiungi }, 'Aggiungi'))));
  attiva.addEventListener('change', salvaArea);
  const velo = h('div', { class: 'area-velo', onclick: (e) => { if (e.target === velo) chiudiArea(); } }, pannello);
  document.body.append(velo);
}

// daStoria: chiusura chiesta dal tasto «indietro» (la voce della cronologia è già stata tolta)
function chiudiFoglio(forza = false, daStoria = false) {
  if (!foglioAperto()) return true;
  if (!forza && foglioBloccato()) { avviso('Salvataggio in corso: riprova tra un attimo', true); return false; }
  if (!forza && foglioCambiato() && !confirm('Ci sono modifiche non salvate. Chiudere senza salvare?')) return false;
  document.body.classList.remove('foglio-aperto');
  const f = $('#lite-foglio');
  f.setAttribute('aria-hidden', 'true');
  f.removeAttribute('role');
  f.removeAttribute('aria-modal');
  for (const s of ['.laterale', '.testata', 'main.pagina']) { const x = $(s); if (x) x.inert = false; }
  if (!lite() && L.fuocoPrima?.isConnected) L.fuocoPrima.focus();
  L.fuocoPrima = null;
  f.style.transform = '';
  foglioCambiato = () => false;
  foglioBloccato = () => false;
  // la pillola del servizio scelta nella Roadmap vale finché la scheda resta aperta (Luca 11/12, fase 5)
  L.roadmapServizio = null;
  // chiuso dal codice: si toglie la voce della storia (se sopra non resta aperto un pannello o un menu)
  if (!daStoria) togliVoceStoria();
  // una notifica toccata con il foglio aperto: i dati si rileggono adesso
  if (L.daRicaricare) { L.daRicaricare = false; carica().catch(() => {}); }
  if (L.paginaDopo) { const p = L.paginaDopo; L.paginaDopo = null; if (lite()) { vaiLite(p); return true; } }
  if (lite()) disegnaLite();
  return true;
}

/* ---------- account: app, notifiche, versione completa ---------- */
const iPhone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const pushSupportato = () => 'serviceWorker' in navigator && 'PushManager' in window && typeof Notification !== 'undefined';
const PUSH = { chiave: null, iscritto: false, soloMiei: false, caricato: false };

async function statoNotifiche() {
  PUSH.caricato = false;
  if (!pushSupportato()) return;
  try {
    const r = await api('/notifiche');
    PUSH.chiave = r.chiave;
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    const mia = sub && r.iscrizioni.find((i) => i.endpoint === sub.endpoint);
    PUSH.iscritto = Boolean(mia);
    PUSH.soloMiei = Boolean(mia?.solo_miei);
    PUSH.caricato = true;
  } catch { /* anteprima o server senza notifiche */ }
}

async function attivaNotifiche(soloMiei) {
  try {
    if (!PUSH.chiave) { avviso('Le notifiche non sono ancora configurate sul server', true); return; }
    const permesso = await Notification.requestPermission();
    if (permesso !== 'granted') { avviso(permesso === 'denied' ? 'Notifiche bloccate: vanno riattivate dalle impostazioni del telefono' : 'Notifiche non attivate', true); return; }
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: chiaveDaB64(PUSH.chiave) });
    const j = sub.toJSON();
    await api('/notifiche', { method: 'POST', body: JSON.stringify({ endpoint: j.endpoint, keys: j.keys, solo_miei: soloMiei, dispositivo: nomeDispositivo() }) });
    PUSH.iscritto = true;
    PUSH.soloMiei = soloMiei;
    avviso('Notifiche attive su questo telefono');
    vibra();
  } catch (e) { if (!(e instanceof Silenzioso)) avviso('Non riesco ad attivare le notifiche: ' + e.message, true); }
  apriAccount();
}

async function disattivaNotifiche() {
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    const sub = reg ? await reg.pushManager.getSubscription() : null;
    if (sub) {
      await api('/notifiche', { method: 'DELETE', body: JSON.stringify({ endpoint: sub.endpoint }) });
      await sub.unsubscribe();
    }
    PUSH.iscritto = false;
    avviso('Notifiche disattivate su questo telefono');
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
  apriAccount();
}

async function provaNotifica() {
  try {
    const r = await api('/notifiche/prova', { method: 'POST', body: '{}' });
    avviso(r.mandate ? 'Notifica di prova inviata: arriva tra pochi secondi' : 'Il servizio delle notifiche non l’ha presa: riprova', !r.mandate);
  } catch (e) { if (!(e instanceof Silenzioso)) avviso(e.message, true); }
}

function chiaveDaB64(t) {
  const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4));
  return Uint8Array.from(s, (x) => x.charCodeAt(0));
}
function nomeDispositivo() {
  const u = navigator.userAgent;
  if (/iPhone/.test(u)) return 'iPhone';
  if (/iPad/.test(u)) return 'iPad';
  const m = u.match(/Android[^;)]*;\s*([^;)]+)\)/);
  if (m) return m[1].replace(/Build.*/, '').trim().slice(0, 40) || 'Android';
  if (/Android/.test(u)) return 'Android';
  return 'Computer';
}

// Computer (piano PC 2, passo 5b): l'Account del telefono nel pannello a destra, con solo quello che serve sul computer
// (niente Statistiche, che sono nel menu, niente notifiche e niente «installa l'app»)
function apriAccountPc() {
  const versioneTelefono = () => { try { localStorage.removeItem('versione'); } catch { /* */ } chiudiFoglio(true); applicaModo(); scrollTo(0, 0); };
  mostraFoglio(h('div', { class: 'cl-foglio' },
    h('div', { class: 'lite-f-testa' },
      h('div', { class: 'lite-acc-io' }, h('span', { class: 'lite-acc-lettera', 'aria-hidden': 'true' }, io?.lettera || '•'), h('div', null, h('h2', null, io?.utente || 'Account'), h('span', { class: 'piccolo' }, 'Veniello Studio · gestionale'))),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: () => chiudiFoglio() }, '×')),
    svTitolo('Strumenti'),
    h('div', { class: 'cl-gruppo' },
      rigaCartellaMia(), // la cartella personale su Drive (Luca 10/12)
      // la cartella «Area clienti» su Drive (sul computer si apre la pagina web)
      h('button', { type: 'button', class: 'cl-riga', onclick: () => apriDrive(DRIVE_AREA) }, h('span', { class: 'cl-riga-nome' }, 'Drive'),
        h('span', { class: 'cl-riga-valore' }, 'Area clienti', h('i', { class: 'cl-freccia cl-esce', 'aria-hidden': 'true' }, '↗'))),
      svRiga('Scarica una copia di tutti i clienti', '', () => scaricaCopia()),
      // solo quando la versione completa è aperta su un telefono
      document.body.classList.contains('completa-telefono') ? svRiga('Versione telefono', '', versioneTelefono) : null),
    io?.lettera ? svTitolo('Account') : null,
    io?.lettera ? h('div', { class: 'cl-gruppo' }, svRiga('Cambia password o disconnetti', '', () => { chiudiFoglio(true); porta('cambia'); })) : null));
  foglioCambiato = () => false;
  foglioBloccato = () => false;
}
async function apriAccount() {
  if (!lite()) { apriAccountPc(); return; }
  if (pushSupportato() && !PUSH.caricato) await statoNotifiche();
  const riga = (titolo, ...cose) => h('div', { class: 'lite-acc-blocco' }, h('h3', null, titolo), ...cose);
  const notifiche = (() => {
    if (!pushSupportato()) {
      if (iPhone() && !inApp()) return [h('p', { class: 'lite-nota' }, 'Su iPhone le notifiche funzionano solo dall’app: prima installala (qui sopra), poi aprila dall’icona e torna qui.')];
      return [h('p', { class: 'lite-nota' }, 'Questo browser non supporta le notifiche.')];
    }
    if (typeof Notification !== 'undefined' && Notification.permission === 'denied') return [h('p', { class: 'lite-nota' }, 'Le notifiche sono bloccate per il gestionale: riattivale dalle impostazioni del telefono (app → notifiche), poi torna qui.')];
    if (!PUSH.chiave) return [h('p', { class: 'lite-nota' }, 'Le notifiche non sono disponibili qui (anteprima o server non ancora configurato).')];
    if (!PUSH.iscritto) {
      return [
        h('p', { class: 'lite-nota' }, 'Ricevi alle 8 il riepilogo della giornata e una notifica quando un cliente carica dei file.'),
        h('div', { class: 'lite-acc-scelte' },
          h('button', { type: 'button', class: 'pulsante-primo lite-largo', onclick: () => attivaNotifiche(false) }, 'Attiva: tutti i clienti'),
          io?.lettera ? h('button', { type: 'button', class: 'pulsante-quieto lite-largo', onclick: () => attivaNotifiche(true) }, `Attiva: solo i miei (${io.lettera})`) : null),
      ];
    }
    return [
      h('p', { class: 'lite-acc-ok' }, '✓ Attive su questo telefono · ' + (PUSH.soloMiei ? 'solo i tuoi clienti' : 'tutti i clienti')),
      h('div', { class: 'lite-acc-scelte' },
        h('button', { type: 'button', class: 'pulsante-quieto lite-largo', onclick: provaNotifica }, 'Invia una notifica di prova'),
        io?.lettera ? h('button', { type: 'button', class: 'pulsante-quieto lite-largo', onclick: () => attivaNotifiche(!PUSH.soloMiei) }, PUSH.soloMiei ? 'Passa a: tutti i clienti' : `Passa a: solo i miei (${io.lettera})`) : null,
        h('button', { type: 'button', class: 'lite-link', onclick: disattivaNotifiche }, 'Disattiva le notifiche')),
    ];
  })();
  const app = (() => {
    if (inApp()) return [h('p', { class: 'lite-acc-ok' }, '✓ Stai usando l’app')];
    if (L.installa) return [h('button', { type: 'button', class: 'pulsante-primo lite-largo', onclick: async () => { const e = L.installa; L.installa = null; e.prompt(); try { await e.userChoice; } catch { /* */ } apriAccount(); } }, 'Installa app')];
    if (iPhone()) return [h('p', { class: 'lite-nota' }, 'Su iPhone: apri il gestionale con Safari, tocca Condividi (il quadrato con la freccia), poi «Aggiungi alla schermata Home». L’icona «Gestionale» si apre a tutto schermo.')];
    return [h('p', { class: 'lite-nota' }, 'Dal menu del browser (⋮) scegli «Installa app» o «Aggiungi a schermata Home».')];
  })();
  void riga; void notifiche; void app; // le versioni di prima restano qui sopra per i casi senza notifiche o senza app
  // Account nello stile delle schede (Luca 05/12 notte): righe in riquadri, azioni come testo; via «Preferenze» (c'è già
  // «Tutte / Mie» nella pagina Da fare), «Spegni» diventa «Disattiva».
  const versioneCompleta = () => { try { localStorage.setItem('versione', 'completa'); } catch { /* */ } chiudiFoglio(true); applicaModo(); mostraVista('clienti'); scrollTo(0, 0); };
  const installa = async () => { const e = L.installa; L.installa = null; e.prompt(); try { await e.userChoice; } catch { /* */ } apriAccount(); };
  const rigaApp = inApp() ? svRiga('App', 'installata') : L.installa ? svRiga('App', 'Installa', installa) : null;
  const notaApp = inApp() || L.installa ? null : app; // istruzioni per installarla (iPhone o menu del browser)
  const giaIscritto = pushSupportato() && PUSH.chiave && PUSH.iscritto && !(typeof Notification !== 'undefined' && Notification.permission === 'denied');
  const nonIscritto = pushSupportato() && PUSH.chiave && !PUSH.iscritto && !(typeof Notification !== 'undefined' && Notification.permission === 'denied');
  const sezNotifiche = giaIscritto
    ? [h('div', { class: 'cl-gruppo' },
      svRiga('Su questo telefono', h('span', { class: 'lite-acc-ok' }, '✓ attive')),
      ...(io?.lettera ? svRigaScelta('Per quali clienti', PUSH.soloMiei ? `solo i miei (${io.lettera})` : 'tutti', () => [
        svOpzione('Tutti i clienti', !PUSH.soloMiei, () => { if (PUSH.soloMiei) attivaNotifiche(false); }),
        svOpzione(`Solo i miei (${io.lettera})`, PUSH.soloMiei, () => { if (!PUSH.soloMiei) attivaNotifiche(true); })]) : []),
      svRiga('Invia una notifica di prova', '', provaNotifica)),
    h('button', { type: 'button', class: 'cl-area-spenta', onclick: disattivaNotifiche }, h('span', null, 'Disattiva le notifiche'))]
    : nonIscritto
      ? [h('p', { class: 'cl-nota-sotto sinistra' }, 'Ricevi alle 8 il riepilogo della giornata e una notifica quando un cliente carica dei file.'),
        h('button', { type: 'button', class: 'cl-aggiungi', onclick: () => attivaNotifiche(false) }, '+ Attiva: tutti i clienti'),
        io?.lettera ? h('button', { type: 'button', class: 'cl-aggiungi', onclick: () => attivaNotifiche(true) }, `+ Attiva: solo i miei (${io.lettera})`) : null]
      : notifiche; // senza notifiche possibili: la spiegazione di prima
  mostraFoglio(h('div', { class: 'cl-foglio' },
    h('div', { class: 'lite-f-testa' },
      h('div', { class: 'lite-acc-io' }, h('span', { class: 'lite-acc-lettera', 'aria-hidden': 'true' }, io?.lettera || '•'), h('div', null, h('h2', null, io?.utente || 'Account'), h('span', { class: 'piccolo' }, 'Veniello Studio · gestionale'))),
      h('button', { type: 'button', class: 'chiudi', 'aria-label': 'Chiudi', onclick: () => chiudiFoglio() }, '×')),
    svTitolo('Strumenti'),
    h('div', { class: 'cl-gruppo' },
      rigaCartellaMia(), // la cartella personale su Drive (Luca 10/12: «quando premo sul mio account, un link alla mia pagina personale su Drive»)
      svRiga('Statistiche', '', () => { chiudiFoglio(true); vaiLite('statistiche'); }),
      // la cartella «Area clienti» su Drive, dove arrivano i file mandati dai clienti (Luca 04/12), aperta con l'account Veniello
      h('button', { type: 'button', class: 'cl-riga', onclick: () => apriDrive(DRIVE_AREA) }, h('span', { class: 'cl-riga-nome' }, 'Drive'),
        h('span', { class: 'cl-riga-valore' }, 'Area clienti', h('i', { class: 'cl-freccia cl-esce', 'aria-hidden': 'true' }, '↗'))),
      svRiga('Versione completa', '', versioneCompleta),
      rigaApp),
    ...(notaApp || []),
    svTitolo('Notifiche'),
    ...[].concat(sezNotifiche).filter(Boolean),
    io?.lettera ? svTitolo('Account') : null,
    io?.lettera ? h('div', { class: 'cl-gruppo' }, svRiga('Cambia password o disconnetti', '', () => { chiudiFoglio(true); porta('cambia'); })) : null));
}

// «+ Nuova» come Gmail (Luca 05/12): scorrendo in giù resta solo il «+», scorrendo in su (o in cima) torna la scritta
{
  let y0 = 0;
  addEventListener('scroll', () => {
    const b = $('#lite-piu');
    const y = scrollY;
    if (!b || Math.abs(y - y0) < 6) return;
    b.classList.toggle('stretto', y > y0 && y > 40);
    y0 = y;
  }, { passive: true });
}

/* ---------- gesti da app ---------- */
// Scorri a destra/sinistra sulla pagina per cambiare sezione; tira giù in cima per aggiornare.
{
  let t0 = null;
  const ricarica = $('#lite-ricarica');
  const fermo = (el) => el.closest('.lite-filtri, .colonne, input, textarea, select, .lite-foglio, .rapido, .porta, .lite-tab, .msg-contesto, .tabella');
  const libero = () => lite() && !foglioAperto() && $('#porta').hidden;
  document.addEventListener('touchstart', (e) => {
    if (!libero() || e.touches.length !== 1 || fermo(e.target)) { t0 = null; return; }
    const t = e.touches[0];
    t0 = { x: t.clientX, y: t.clientY, ora: Date.now(), cima: scrollY <= 0, tira: 0, verso: '' };
  }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (!t0 || !t0.cima) return;
    const t = e.touches[0];
    const dy = t.clientY - t0.y;
    const dx = Math.abs(t.clientX - t0.x);
    // Luca 05/12: strisciando una riga di lato si aggiornava anche la pagina. Il verso si decide una volta sola, ai primi
    // 10 px: se il dito va di lato (swipe di una riga) per tutto il gesto non si aggiorna niente.
    if (!t0.verso && (dx > 10 || Math.abs(dy) > 10)) t0.verso = dy > dx * 1.5 ? 'giu' : 'altro';
    if (t0.verso !== 'giu' || dy <= 0 || dx > dy || scrollY > 0) { t0.tira = 0; ricarica.style.transform = ''; ricarica.style.opacity = ''; ricarica.classList.remove('pronta'); return; }
    t0.tira = Math.min(dy * 0.5, 90);
    ricarica.style.opacity = String(Math.min(1, t0.tira / 35));
    ricarica.style.transform = `translate(-50%, ${t0.tira * 0.6}px) rotate(${t0.tira * 4}deg)`;
    ricarica.classList.toggle('pronta', t0.tira >= 60);
  }, { passive: true });
  document.addEventListener('touchend', async (e) => {
    if (!t0) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - t0.x;
    const dy = t.clientY - t0.y;
    const dt = Date.now() - t0.ora;
    const tirato = t0.tira >= 60 && t0.verso === 'giu';
    const bordo = t0.x < 20 || t0.x > innerWidth - 20; // i bordi sono del telefono (gesto «indietro»)
    t0 = null;
    if (tirato) {
      ricarica.style.transform = '';
      ricarica.classList.add('gira');
      try { await carica(); avviso('Aggiornato'); } catch { /* l'avviso lo dà carica */ }
      ricarica.classList.remove('gira', 'pronta');
      ricarica.style.transform = '';
      ricarica.style.opacity = '';
      return;
    }
    ricarica.style.transform = '';
    ricarica.style.opacity = '';
    ricarica.classList.remove('pronta');
    void dx; void dy; void dt; void bordo; // lo scorrimento tra le sezioni è stato tolto (Luca 29/11)
  }, { passive: true });
}
// Trascina giù il foglio (dalla maniglia o quando è in cima) per chiuderlo.
{
  const f = $('#lite-foglio');
  let s = null;
  f.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    const dallaTesta = e.target.closest('.lite-maniglia, .lite-f-testa');
    if (!dallaTesta && (f.scrollTop > 0 || e.target.closest('input, textarea, select'))) { s = null; return; }
    s = { y: e.touches[0].clientY, ora: Date.now(), dy: 0 };
  }, { passive: true });
  f.addEventListener('touchmove', (e) => {
    if (!s) return;
    const dy = e.touches[0].clientY - s.y;
    if (dy <= 0) { s.dy = 0; f.style.transform = ''; return; }
    s.dy = dy;
    f.style.transition = 'none';
    f.style.transform = `translateY(${dy}px)`;
    if (e.cancelable) e.preventDefault();
  }, { passive: false });
  f.addEventListener('touchend', () => {
    if (!s) return;
    const veloce = s.dy / Math.max(1, Date.now() - s.ora) > 0.6;
    const chiudi = s.dy > 120 || (s.dy > 50 && veloce);
    s = null;
    f.style.transition = '';
    if (chiudi && chiudiFoglio() !== false) { vibra(); return; }
    f.style.transform = '';
  });
}
// Tasto «indietro» del telefono: chiude il foglio invece di uscire dall'app.
// Controllo di Da fare del 09/12 (Luca, punto 5): vale anche per gli strati sopra la pagina o il foglio (pannello rapido,
// finestra «Per chi», menu ⋮), che prima non lo sentivano: Indietro chiudeva il foglio sotto o usciva dall'app.
// C'è una sola voce nella storia finché c'è qualcosa aperto; Indietro chiude prima lo strato più in alto, poi il foglio.
// Quando tutto si chiude dal codice (Salva, Annulla, tocco fuori) la voce si toglie con un «indietro» che non chiude niente.
const strati = []; // funzioni che chiudono gli strati aperti; l'ultima è quella dello strato più in alto
let popDaIgnorare = 0;
const qualcosaAperto = () => strati.length > 0 || foglioAperto();
function voceStoria() { if (!(history.state && history.state.ui)) history.pushState({ ui: 'foglio' }, ''); }
function togliVoceStoria() { if (!qualcosaAperto() && history.state && history.state.ui) { popDaIgnorare++; history.back(); } }
function apriStrato(chiudi) { if (!strati.includes(chiudi)) strati.push(chiudi); voceStoria(); }
// ogni funzione di chiusura chiama chiudiStrato con se stessa: così si toglie dall'elenco anche quando la chiude Indietro
function chiudiStrato(chiudi) { const i = strati.indexOf(chiudi); if (i < 0) return; strati.splice(i, 1); togliVoceStoria(); }
window.addEventListener('popstate', () => {
  if (popDaIgnorare) { popDaIgnorare--; if (qualcosaAperto()) voceStoria(); return; }
  if (strati.length) strati[strati.length - 1]();
  else if (foglioAperto()) {
    // Luca 11/12 («con il gesto indietro, dalla task aperta dentro la scheda, meglio tornare alla scheda e non alla sezione
    // Clienti»): Indietro fa quello che fa il pulsante in alto a sinistra del foglio. «‹ Torna indietro» (task aperta da una
    // scheda, task del cliente aperte dalla scheda, Storico del servizio) riporta al foglio di prima; la × «Torna alla task»
    // del modulo Modifica riporta alla task; con «←» («Chiudi») il foglio si chiude, come prima.
    const su = $('#lite-foglio .cmp-det-barra .cmp-det-indietro[aria-label="Torna indietro"], #lite-foglio .lite-f-testa .chiudi[aria-label="Torna alla task"]');
    if (su) su.click(); else chiudiFoglio(false, true);
  }
  // ancora qualcosa aperto (un altro strato, il foglio sotto, o il foglio con modifiche non salvate): la voce torna
  if (qualcosaAperto()) voceStoria();
});

/* ---------- app installabile e notifiche: il «motore» in sottofondo ---------- */
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); L.installa = e; if (suMessaggiLite()) disegnaLite(); });
window.addEventListener('appinstalled', () => { L.installa = null; avviso('App installata: la trovi tra le app del telefono'); });
if ('serviceWorker' in navigator && window.top === window && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
  // tocco su una notifica con l'app già aperta: va alla pagina giusta e rilegge i dati
  navigator.serviceWorker.addEventListener('message', (e) => {
    if (e.data?.tipo !== 'apri') return;
    const grezza = new URL(e.data.url, location.origin).searchParams.get('pagina');
    // telefono e computer uguali (passo 12): i nomi vecchi «messaggi» e «novita» portano a Da fare
    const p = paginaLite(grezza);
    // con il foglio aperto la pagina cambia solo dopo la chiusura (piano «+», 06/12: sotto il foglio cambiava pagina)
    if (lite() && p) { if (foglioAperto()) L.paginaDopo = p; else vaiLite(p); }
    else if (!lite() && p) mostraVista(p); // computer: la sezione giusta
    if (foglioAperto()) L.daRicaricare = true; else carica().catch(() => {});
  });
}
// Numerino sull'icona dell'app: contava i clienti con messaggi non letti. Dal 07/12 (passo 12) i messaggi non si leggono più
// nel gestionale, quindi il numero sarebbe solo salito: si toglie, e si spegne quello rimasto dalle versioni di prima.
try { navigator.clearAppBadge?.()?.catch?.(() => {}); } catch { /* */ }

$('#lite-io').addEventListener('click', () => apriAccount());
$('#lite-velo').addEventListener('click', () => chiudiFoglio());
tieniFuocoNelFoglio(); // computer: dopo un salvataggio il focus resta nel pannello (passo 8)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return; // telefono e computer (passo 5): Esc chiude il foglio o il pannello
  if (e.defaultPrevented || (e.target?.closest?.('.sm-cerca') && e.target.value)) return; // prima si svuota la ricerca
  if (foglioAperto()) chiudiFoglio();
});
// Computer (piano PC 2, passo 4f): si apre su Da fare, come il telefono; ?pagina= sceglie la sezione (paginaLite traduce i nomi
// vecchi: messaggi, oggi e novita portano a Da fare, gestione e conti a Conti; dal passo 12 anche sul computer)
if (!lite()) S.vista = paginaLite(new URLSearchParams(location.search).get('pagina')) || 'dafare';
applicaModo();


async function carica() {
  if (!S.ultimoCarico) disegnaTabella();
  try { S.aziende = await api('/aziende'); } catch (e) { if (e instanceof Silenzioso) throw e; S.aziende = S.aziende || []; }
  const [clienti, msg, ...altri] = await Promise.allSettled([api('/clienti'), api('/messaggi'), api('/spese'), api('/eventi'), api('/visite'), api('/compiti')]);
  if (clienti.status === 'rejected') throw clienti.reason;
  if (msg.status === 'rejected') throw msg.reason;
  const [spese, eventi, visite, compiti] = altri.map((x) => (x.status === 'fulfilled' ? x.value : null));
  S.compiti = compiti || [];
  if (altri.some((x) => x.status === 'rejected' && !(x.reason instanceof Silenzioso))) avviso('Alcuni dati non sono arrivati: ricarica la pagina', true);
  S.visite = visite || [];
  S.spese = spese || [];
  S.eventi = eventi || [];
  // gli oggetti già in memoria si aggiornano invece di essere sostituiti: una scheda aperta resta collegata al resto
  // dell'app (revisione 06/12: dopo il tocco su una notifica la scheda lavorava su una copia staccata)
  const vecchi = new Map((S.clienti || []).map((x) => [x.id, x]));
  S.clienti = clienti.value.map((x) => { const v = vecchi.get(x.id); return v ? Object.assign(v, x) : x; });
  const msgV = msg.value;
  S.ultimoCarico = Date.now();
  S.messaggi = (msgV.messaggi || []).map((m) => ({ ...m, riassunto: emojiNelRiassunto(m.riassunto) }));
  S.ultimoControllo = msgV.ultimo_controllo;
  avvisoWhatsapp();
  // le prossime azioni vengono dalle task appena arrivate, prima di ogni disegno (piano PC 2, passo 11): prima le Statistiche
  // («Per persona → In scadenza») usavano per un momento la vecchia prossima azione del database; disegnaTabella la rifà uguale
  derivaProssime();
  if (S.vista === 'soldi') disegnaSoldi();
  if (S.vista === 'statistiche') disegnaStatistiche();
  disegnaTabella();
  if (!lite() && S.vista === 'dafare') disegnaDaFarePc();
  aggiornaPallinoAgenda();
  aggiornaPallinoDaFare();
}

// Codice nuovo: un'app rimasta aperta in sottofondo continua a usare la versione vecchia. Quando la riapri e
// app.js o stile.css sono cambiati sul server, la pagina si ricarica da sola (mai mentre stai scrivendo in una scheda).
const firmaCodice = async () => {
  try {
    const r = await Promise.all(['/app.js', '/stile.css'].map((u) => fetch(u, { method: 'HEAD', cache: 'no-store' })));
    const x = r.map((y) => y.headers.get('etag') || '').join('|');
    return x.replace(/\|/g, '') ? x : null;
  } catch { return null; }
};
let firmaAvvio = null;
firmaCodice().then((x) => { firmaAvvio = x; });
document.addEventListener('visibilitychange', async () => {
  if (document.visibilityState !== 'visible' || !firmaAvvio) return;
  const x = await firmaCodice();
  if (!x || x === firmaAvvio) return;
  const occupato = document.body.classList.contains('con-porta') || document.body.classList.contains('foglio-aperto') || rapidoAperto || !!document.querySelector('.area-velo');
  if (!occupato) location.reload();
});

// Quando torni sulla pagina dopo un po', i dati si rileggono (senza timer visibili e senza toccare quello che stai scrivendo).
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !io || io.da_cambiare) return;
  if (Date.now() - S.ultimoCarico < 3 * 60 * 1000) return;
  const occupato = document.body.classList.contains('con-porta') || document.body.classList.contains('foglio-aperto') || rapidoAperto || !!document.querySelector('.area-velo');
  if (!occupato) carica().catch(() => {});
});

try {
  io = await api('/me');
  mostraIo();
  if (io.da_cambiare) porta('obbligo');
  else await carica();
} catch (e) {
  if (!(e instanceof Silenzioso)) avviso(e.message, true);
}
