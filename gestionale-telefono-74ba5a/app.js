/* Gestionale Veniello · anteprima «Telefono da zero» (Luca 12/12/2026, chat «VenS - gestionale - L»).
   Prima pagina = Da fare. In basso, come Linear: una capsula con le sezioni (Novità · Da fare · Clienti · Conti) e un tasto
   fisso a destra (nuova task). In alto: titolo, pillola con Cerca e Altro (tre puntini), linguette con i Filtri.
   Dati inventati, tutto in memoria: ricaricando la pagina si riparte da capo (restano solo le scelte del menu). */
'use strict';

/* ── dati di prova ──────────────────────────────────────────────────────────── */
const IO = 'L';
const PERSONE = { N: 'Niccolò', L: 'Luca', G: 'Giuseppe', B: 'Barto', E: 'Elia', C: 'Il cliente' };
const CLIENTI = { 1: 'Hotel Belvedere', 2: 'Pizzeria Da Gino', 3: 'Bar Centrale', 4: 'Palestra FitZone', 5: 'Fiori di Lu', 6: 'Autofficina Neri', 7: 'Studio Rossi', 0: 'Veniello Studio' };
const TIPI = ['Sito', 'Landing', 'Social', 'Video IA', 'Video reale', 'Google'];

/* g = giorni da oggi (negativo = scaduta, null = senza scadenza). daClaude = anello arancione, nuova = pallino (mai vista) */
const TASK = [
  { id: 1, titolo: 'Mandare la v3 del sito', cliente: 1, tipo: 'Sito', chi: 'L', g: -2, dettagli: 'Con le foto nuove delle camere e il modulo per prenotare. Il link è sempre lo stesso.' },
  { id: 2, titolo: 'Foto dei piatti nuovi', cliente: 2, tipo: 'Social', chi: 'L', g: -1, dettagli: 'Servono per il carosello di gennaio: 8 piatti, luce del giorno.' },
  { id: 3, titolo: 'Montare il reel di Natale', cliente: 3, tipo: 'Video IA', chi: 'L', g: 0, ora: '15:30', dettagli: '30 secondi, musica di Natale senza diritti. La prima versione va a Niccolò.', sub: [{ titolo: 'Scegliere la musica', fatta: true }, { titolo: 'Prima versione', fatta: false }, { titolo: 'Copertina', fatta: false }] },
  { id: 4, titolo: 'Fissare il giorno delle riprese', cliente: 4, tipo: 'Video reale', chi: 'L', g: 0, dettagli: 'Sentire il titolare: meglio di mattina, con la sala vuota.' },
  { id: 5, titolo: 'Calendario dei post di gennaio', cliente: 5, tipo: 'Social', chi: 'L', g: 0, daClaude: true, nuova: true, dettagli: 'Proposta di Claude dal gruppo WhatsApp di ieri sera: 12 post e 4 reel.' },
  { id: 6, titolo: 'Preventivo per la landing', cliente: 6, tipo: 'Landing', chi: 'L', g: 2 },
  { id: 7, titolo: 'Caricare il menu sul sito', cliente: 2, tipo: 'Sito', chi: 'L', g: 3 },
  { id: 8, titolo: 'Revisione del logo', cliente: 7, tipo: 'Social', chi: 'L', g: 5, daClaude: true, dettagli: 'Il cliente vuole il nero più caldo e la scritta più piccola.' },
  { id: 9, titolo: 'Report di dicembre', cliente: 1, tipo: 'Social', chi: 'L', g: 12 },
  { id: 10, titolo: 'Rinnovare il dominio', cliente: 0, tipo: null, chi: 'L', g: 20, dettagli: 'Promemoria.' },
  { id: 11, titolo: 'Idee per il carosello', cliente: 5, tipo: 'Social', chi: 'L', g: null },
  { id: 12, titolo: 'Bozza della home approvata', cliente: 1, tipo: 'Sito', chi: 'L', g: -1, fatta: true },

  { id: 20, titolo: 'Registrare la voce', cliente: 3, tipo: 'Video IA', chi: 'N', g: -1 },
  { id: 21, titolo: 'Mandare il preventivo', cliente: 6, tipo: 'Landing', chi: 'G', g: 0, ora: '11:00' },
  { id: 22, titolo: 'Montare lo spot', cliente: 4, tipo: 'Video reale', chi: 'B', g: 1 },
  { id: 23, titolo: 'Foto del locale', cliente: 3, tipo: 'Social', chi: 'E', g: 3 },
  { id: 24, titolo: 'Sentire il commercialista', cliente: 0, tipo: null, chi: 'G', g: 6 },
  { id: 25, titolo: 'Scheda Google aggiornata', cliente: 2, tipo: 'Google', chi: 'N', g: null, daClaude: true, nuova: true },

  { id: 30, titolo: 'Mandare il logo in alta qualità', cliente: 6, tipo: 'Landing', chi: 'C', g: -4 },
  { id: 31, titolo: 'Mandare le foto dei piatti', cliente: 2, tipo: 'Social', chi: 'C', g: 0 },
  { id: 32, titolo: 'Approvare la bozza', cliente: 1, tipo: 'Sito', chi: 'C', g: 1 },
  { id: 33, titolo: 'Scegliere la musica dello spot', cliente: 4, tipo: 'Video reale', chi: 'C', g: 4 }
];
let prossimoId = 100;

const NOVITA = [
  { da: 'claude', testo: 'Hotel Belvedere: la consegna del sito passa al 18/12', quando: '10 minuti fa', nuova: true },
  { da: 'cliente', testo: 'Pizzeria Da Gino ha condiviso 6 file', quando: '1 ora fa', nuova: true },
  { da: 'G', testo: 'Giuseppe ti ha dato una task: Preventivo per la landing', quando: 'ieri' },
  { da: 'claude', testo: 'Bar Centrale: 2 task nuove dal gruppo WhatsApp', quando: 'ieri' }
];

const VISTE = {
  dafare: [['mie', 'Solo mie'], ['tutte', 'Tutte'], ['cliente', 'Tocca al cliente']],
  novita: [['tutte', 'Tutte'], ['claude', 'Da Claude'], ['clienti', 'Dai clienti']],
  clienti: [['miei', 'Miei'], ['tutti', 'Tutti'], ['chiusi', 'Chiusi']],
  conti: [['mese', 'Mese'], ['transazioni', 'Transazioni'], ['spese', 'Spese']]
};
const TITOLI = { dafare: 'Da fare', novita: 'Novità', clienti: 'Clienti', conti: 'Conti' };

/* ── date ───────────────────────────────────────────────────────────────────── */
const OGGI = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const giorno = (g) => { const d = new Date(OGGI); d.setDate(d.getDate() + g); return d; };
const due = (n) => String(n).padStart(2, '0');
const dataCorta = (g) => { const d = giorno(g); return `${due(d.getDate())}/${due(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`; };
const giornoBreve = (d) => `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
const finoALunedi = () => { const n = (8 - OGGI.getDay()) % 7; return n === 0 ? 7 : n; };

/* a parole fino a 3 giorni, poi gg/mm/aa (regola del gestionale); in «Oggi» solo l'ora */
function quando(t, inOggi) {
  if (t.fatta || t.g == null) return { testo: '', ritardo: false };
  const ora = t.ora || '';
  if (t.g === 0) return { testo: inOggi ? ora : ora ? `oggi, ${ora}` : 'oggi', ritardo: false };
  if (t.g < 0) return { testo: t.g === -1 ? 'ieri' : t.g >= -3 ? `${-t.g} giorni fa` : dataCorta(t.g), ritardo: true };
  if (t.g === 1) return { testo: ora ? `domani, ${ora}` : 'domani', ritardo: false };
  if (t.g <= 3) return { testo: `fra ${t.g} giorni`, ritardo: false };
  return { testo: dataCorta(t.g), ritardo: false };
}

/* ── stato (le scelte del menu restano anche ricaricando) ───────────────────── */
const CHIAVE = 'gestionale-telefono-da-zero';
const S = Object.assign({ sez: 'dafare', vista: { dafare: 'mie', novita: 'tutte', clienti: 'miei', conti: 'mese' }, gruppo: 'scadenza', compatte: false, completate: true, filtri: { clienti: [], tipi: [] }, chiusi: { fatte: true }, novitaViste: false },
  (() => { try { const s = JSON.parse(localStorage.getItem(CHIAVE)); return s ? { gruppo: s.gruppo, compatte: s.compatte, completate: s.completate } : {}; } catch (e) { return {}; } })());
S.sez = 'dafare'; // l'app si apre sempre su Da fare
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify({ gruppo: S.gruppo, compatte: S.compatte, completate: S.completate })); } catch (e) { /* niente */ } };

/* ── piccoli aiuti ──────────────────────────────────────────────────────────── */
const $ = (s, d = document) => d.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (id, m = 20) => `<svg class="icona" width="${m}" height="${m}" aria-hidden="true"><use href="#${id}"/></svg>`;
const piano = matchMedia('(prefers-reduced-motion: reduce)');
const dopo = (ms, f) => setTimeout(f, piano.matches ? 0 : ms);
const euro = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')} €`; // «1.200 €» (toLocaleString non mette il punto sotto i 10.000)
const ordine = (a, b) => (a.g ?? 9999) - (b.g ?? 9999) || (a.ora || '99').localeCompare(b.ora || '99') || a.titolo.localeCompare(b.titolo, 'it');
const nomeCliente = (t) => CLIENTI[t.cliente] ?? 'Veniello Studio';
const tipoDi = (t) => t.tipo || (t.cliente === 0 ? 'Promemoria' : '');

/* ── quali task si vedono ───────────────────────────────────────────────────── */
function taskDellaVista(conFiltri = true) {
  const v = S.vista.dafare;
  return TASK.filter((t) => {
    if (v === 'mie' && t.chi !== IO) return false;
    if (v === 'tutte' && t.chi === 'C') return false;
    if (v === 'cliente' && t.chi !== 'C') return false;
    if (!conFiltri) return true;
    if (S.filtri.clienti.length && !S.filtri.clienti.includes(t.cliente)) return false;
    if (S.filtri.tipi.length && !S.filtri.tipi.includes(t.tipo)) return false;
    return true;
  });
}
const filtriAttivi = () => S.filtri.clienti.length + S.filtri.tipi.length;

function gruppi(lista) {
  const aperte = lista.filter((t) => !t.fatta).sort(ordine);
  let out;
  if (S.gruppo === 'cliente') {
    const per = new Map();
    aperte.forEach((t) => { if (!per.has(t.cliente)) per.set(t.cliente, []); per.get(t.cliente).push(t); });
    out = [...per.entries()].map(([c, righe]) => ({ k: 'c' + c, nome: CLIENTI[c], righe, perCliente: true }));
  } else {
    out = [
      { k: 'scadute', nome: 'Scadute', righe: aperte.filter((t) => t.g != null && t.g < 0), ritardo: true },
      { k: 'oggi', nome: `Oggi · ${giornoBreve(OGGI)}`, righe: aperte.filter((t) => t.g === 0), inOggi: true },
      { k: 'settimana', nome: 'Prossimi 7 giorni', righe: aperte.filter((t) => t.g > 0 && t.g <= 7) },
      { k: 'avanti', nome: 'Più avanti', righe: aperte.filter((t) => t.g > 7) },
      { k: 'senza', nome: 'Senza scadenza', righe: aperte.filter((t) => t.g == null) }
    ];
  }
  if (S.completate) out.push({ k: 'fatte', nome: 'Completate', righe: lista.filter((t) => t.fatta) });
  return out.filter((g) => g.righe.length);
}

/* ── disegno ────────────────────────────────────────────────────────────────── */
function disegnaLinguette() {
  const sez = S.sez, scelta = S.vista[sez];
  const filtri = sez === 'dafare' && filtriAttivi() ? ' attivi' : '';
  $('#linguette').innerHTML = VISTE[sez].map(([k, nome]) => k === scelta
    ? `<div class="linguetta scelta" role="presentation"><button type="button" class="lg-nome" role="tab" aria-selected="true" data-vista="${k}">${nome}</button><span class="divisore"></span><button type="button" class="btn-filtri${filtri}" id="btn-filtri" aria-label="Filtri${filtri ? ' (attivi)' : ''}" title="Filtri">${ic('i-filtri', 19)}</button></div>`
    : `<div class="linguetta" role="presentation"><button type="button" class="lg-nome" role="tab" aria-selected="false" data-vista="${k}">${nome}</button></div>`).join('');
}

function rigaHTML(t, gr = {}) {
  const q = quando(t, gr.inOggi);
  const cli = nomeCliente(t);
  const pezzi = [gr.perCliente ? '' : cli, tipoDi(t)].filter(Boolean);
  if (t.sub?.length) pezzi.push(`${t.sub.filter((s) => s.fatta).length}/${t.sub.length} subtask`);
  if (t.fatta) pezzi.push('completata');
  if (gr.perCliente && q.testo === '' && t.g === 0) pezzi.push('oggi');
  const cerchio = ['cerchio', t.fatta && 'fatta', !t.fatta && t.daClaude && 'claude', !t.fatta && t.chi === 'C' && 'cliente'].filter(Boolean).join(' ');
  const chi = S.vista.dafare === 'tutte' ? `<span class="chi" title="${PERSONE[t.chi]}">${t.chi}</span>` : '';
  const nome = `${t.titolo}, ${cli}${q.testo ? (q.ritardo ? ', scaduta ' : ', ') + q.testo : ''}`;
  return `<div class="riga${t.fatta ? ' chiusa' : ''}" data-id="${t.id}" role="button" tabindex="0" aria-label="${esc(nome)}">
    <button type="button" class="cerchio-btn" data-azione="spunta" aria-label="${t.fatta ? 'Da rifare' : 'Completata'}: ${esc(t.titolo)}"><span class="${cerchio}">${ic('i-spunta', 14)}</span></button>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(t.titolo)}</span>${t.nuova ? '<span class="nuova" title="Nuova: l’ha proposta Claude"></span>' : ''}${gr.perCliente ? '' : `<span class="cli-inline">${esc(cli)}</span>`}${q.testo ? `<span class="quando${q.ritardo ? ' ritardo' : ''}">${q.testo}</span>` : ''}</div>
      <div class="sotto">${esc(pezzi.join(' · '))}</div>
    </div>${chi}
  </div>`;
}

function disegnaDaFare() {
  const lista = taskDellaVista();
  const gg = gruppi(lista);
  if (!gg.some((g) => g.k !== 'fatte')) {
    $('#lista').innerHTML = `<div class="vuoto"><b>Niente da fare.</b>${filtriAttivi() ? 'Con questi filtri non c’è niente: toccali per toglierli.' : S.vista.dafare === 'cliente' ? 'Non aspettiamo niente dai clienti.' : 'Ben fatto!'}</div>` +
      gg.map(gruppoHTML).join('');
    return;
  }
  $('#lista').innerHTML = gg.map(gruppoHTML).join('');
}
function gruppoHTML(g) {
  const chiuso = S.chiusi[g.k];
  return `<section class="gruppo${chiuso ? ' chiuso' : ''}" data-gruppo="${g.k}">
    <button type="button" class="gruppo-testa${g.ritardo ? ' ritardo' : ''}" aria-expanded="${!chiuso}"><span>${esc(g.nome)}</span><span class="n">· ${g.righe.length}</span>${ic('i-giu', 18).replace('class="icona"', 'class="icona freccia"')}</button>
    <div class="righe">${g.righe.map((t) => rigaHTML(t, g)).join('')}</div>
  </section>`;
}

/* sezioni non ancora fatte: segnaposto, solo per vedere la barra e la testata */
function disegnaSegnaposto() {
  const sez = S.sez;
  const nota = `<div class="segnaposto"><b>Prova.</b> ${TITOLI[sez]} la rifacciamo dopo Da fare: per ora servono solo a vedere la barra in basso e la testata.</div>`;
  if (sez === 'novita') {
    const v = S.vista.novita;
    const righe = NOVITA.filter((n) => v === 'tutte' || (v === 'claude' && n.da === 'claude') || (v === 'clienti' && n.da === 'cliente'));
    $('#lista').innerHTML = nota + righe.map((n) => `<div class="riga-nov">
      <span class="av${n.da === 'claude' ? ' claude' : n.da === 'cliente' ? ' cliente' : ''}">${n.da === 'claude' ? ic('i-scintilla', 16) : n.da === 'cliente' ? 'C' : esc(n.da)}</span>
      <div class="testo">${esc(n.testo)}<small>${esc(n.quando)}</small></div>${n.nuova ? '<span class="nuova"></span>' : ''}</div>`).join('');
  } else if (sez === 'clienti') {
    const ids = Object.keys(CLIENTI).map(Number).filter((c) => c !== 0);
    $('#lista').innerHTML = nota + ids.map((c) => {
      const aperte = TASK.filter((t) => t.cliente === c && !t.fatta && t.chi !== 'C');
      const scadute = aperte.filter((t) => t.g != null && t.g < 0).length;
      const frase = !aperte.length ? 'niente' : `${aperte.length} task${scadute ? `, di cui ${scadute} scadut${scadute === 1 ? 'a' : 'e'}` : ''}`;
      return `<button type="button" class="riga-cli" data-cliente="${c}"><span class="av">${ic('i-valigetta', 17)}</span><span><b>${esc(CLIENTI[c])}</b><small>${frase}</small></span></button>`;
    }).join('');
  } else {
    $('#lista').innerHTML = nota + `<div class="f-nome" style="margin:14px var(--lato) 2px">Dicembre 2026 · numeri inventati</div>
      <div class="caselle">${[['Incassato', 3450], ['Crediti', 1200], ['Spese', 640], ['P/L', 2810]].map(([n, v]) => `<div class="casella"><small>${n}</small><b>${euro(v)}</b></div>`).join('')}</div>`;
  }
}

function aggiornaBarra() {
  document.querySelectorAll('#sezioni button').forEach((b) => {
    const si = b.dataset.sez === S.sez;
    b.classList.toggle('attiva', si);
    if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  const scadute = TASK.filter((t) => t.chi === IO && !t.fatta && t.g != null && t.g < 0).length;
  const n = $('#numerino');
  n.hidden = !scadute; n.textContent = scadute > 99 ? '99+' : scadute;
  $('#sezioni [data-sez="dafare"]').setAttribute('aria-label', scadute ? `Da fare: ${scadute} task scadute` : 'Da fare');
  $('#pallino-novita').hidden = S.novitaViste;
}

function render() {
  document.body.classList.toggle('compatte', S.compatte);
  $('#titolo').textContent = TITOLI[S.sez];
  disegnaLinguette();
  if (S.sez === 'dafare') disegnaDaFare(); else disegnaSegnaposto();
  aggiornaBarra();
}
function renderMorbido() {
  const l = $('#lista');
  l.classList.add('cambia');
  dopo(120, () => { render(); l.classList.remove('cambia'); });
}

/* ── strati (fogli, menu, cerca) e tasto Indietro del telefono ─────────────── */
const strati = [];
let popDaIgnorare = 0;
function apriStrato(nome) { strati.push(nome); history.pushState({ strato: nome }, ''); }
function chiudiStrato(nome, daIndietro) {
  const i = strati.lastIndexOf(nome);
  if (i < 0) return;
  strati.splice(i, 1);
  if (!daIndietro) { popDaIgnorare++; history.back(); }
}
addEventListener('popstate', () => {
  if (popDaIgnorare) { popDaIgnorare--; return; }
  const cima = strati[strati.length - 1];
  if (cima === 'foglio') chiudiFoglio(true);
  else if (cima === 'menu') chiudiMenu(true);
  else if (cima === 'cerca') chiudiCerca(true);
});
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  const cima = strati[strati.length - 1];
  if (cima === 'foglio') chiudiFoglio(); else if (cima === 'menu') chiudiMenu(); else if (cima === 'cerca') chiudiCerca();
});

/* ── foglio dal basso ───────────────────────────────────────────────────────── */
let alChiudere = null;
function apriFoglio(tipo, html, poi) {
  const f = $('#foglio'), v = $('#velo');
  const giaAperto = strati.includes('foglio');
  f.className = `foglio f-${tipo}${giaAperto ? ' su' : ''}`;
  f.style.bottom = '';
  f.innerHTML = '<div class="maniglia" aria-hidden="true"></div>' + html;
  f.scrollTop = 0;
  f.hidden = false; v.hidden = false; v.classList.remove('trasparente');
  document.body.classList.add('bloccato');
  if (!giaAperto) {
    apriStrato('foglio');
    void f.offsetHeight;
    f.classList.add('su'); v.classList.add('su');
  }
  poi && poi(f);
}
function chiudiFoglio(daIndietro) {
  if (!strati.includes('foglio')) return;
  chiudiStrato('foglio', daIndietro);
  const f = $('#foglio'), v = $('#velo');
  f.classList.remove('su'); v.classList.remove('su');
  document.activeElement?.blur?.();
  if (!strati.length) document.body.classList.remove('bloccato');
  dopo(280, () => { if (!strati.includes('foglio')) { f.hidden = true; f.innerHTML = ''; if (!strati.includes('menu')) v.hidden = true; } });
  const fn = alChiudere; alChiudere = null; fn && fn();
}
$('#velo').addEventListener('click', () => { if (strati[strati.length - 1] === 'menu') chiudiMenu(); else chiudiFoglio(); });

/* trascinare giù il foglio lo chiude (oltre 120 px, o 50 px se veloce) */
(function trascina() {
  const f = $('#foglio');
  let y0 = null, dy = 0, t0 = 0, attivo = false;
  f.addEventListener('touchstart', (e) => {
    if (f.scrollTop > 0 || e.target.closest('input, textarea')) { y0 = null; return; }
    y0 = e.touches[0].clientY; dy = 0; t0 = performance.now(); attivo = false;
  }, { passive: true });
  f.addEventListener('touchmove', (e) => {
    if (y0 == null) return;
    dy = e.touches[0].clientY - y0;
    if (!attivo) {
      if (dy > 8 && f.scrollTop <= 0) { attivo = true; f.classList.add('trascina'); }
      else { if (dy < -4) y0 = null; return; }
    }
    e.preventDefault();
    f.style.transform = `translate(-50%, ${Math.max(0, dy)}px)`;
  }, { passive: false });
  const fine = () => {
    if (!attivo) { y0 = null; return; }
    const veloce = dy / Math.max(1, performance.now() - t0) > 0.6;
    f.classList.remove('trascina'); f.style.transform = '';
    attivo = false; y0 = null;
    if (dy > 120 || (dy > 50 && veloce)) { navigator.vibrate?.(8); chiudiFoglio(); }
  };
  f.addEventListener('touchend', fine);
  f.addEventListener('touchcancel', fine);
})();

/* con la tastiera aperta il foglio «Nuova task» resta appena sopra */
function seguiTastiera() {
  const f = $('#foglio'), vv = window.visualViewport;
  if (!vv || !f.classList.contains('f-nuova')) { f.style.bottom = ''; return; }
  f.style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px';
}
window.visualViewport?.addEventListener('resize', seguiTastiera);
window.visualViewport?.addEventListener('scroll', seguiTastiera);

/* ── avvisi in basso con «Annulla» per 5 s ──────────────────────────────────── */
let timerAvviso = null;
function avviso(testo, annulla) {
  const a = $('#avviso');
  a.innerHTML = `<span>${esc(testo)}</span>${annulla ? '<button type="button">Annulla</button>' : ''}`;
  if (annulla) a.querySelector('button').onclick = () => { annulla(); chiudiAvviso(); };
  a.hidden = false; void a.offsetHeight; a.classList.add('su');
  clearTimeout(timerAvviso); timerAvviso = setTimeout(chiudiAvviso, annulla ? 5000 : 2600);
}
function chiudiAvviso() { const a = $('#avviso'); a.classList.remove('su'); clearTimeout(timerAvviso); dopo(250, () => { if (!a.classList.contains('su')) a.hidden = true; }); }
const prossimamente = (cosa) => avviso(`${cosa}: arriva in un prossimo giro`);

/* ── azioni sulle task ──────────────────────────────────────────────────────── */
const trova = (id) => TASK.find((t) => t.id === Number(id));
function completa(t, riga) {
  t.fatta = true; t.nuova = false;
  navigator.vibrate?.(10);
  if (riga) riga.classList.add('appena-fatta');
  dopo(riga ? 650 : 0, render);
  avviso('Task completata', () => { t.fatta = false; render(); });
}
function rifai(t) {
  t.fatta = false; render();
  avviso('Rimessa tra le cose da fare', () => { t.fatta = true; render(); });
}
function rimanda(t, g) {
  const prima = t.g;
  t.g = g; t.nuova = false;
  chiudiFoglio(); render();
  avviso(`Rimandata a ${g === 1 ? 'domani' : g === finoALunedi() ? 'lunedì' : 'fra una settimana'}`, () => { t.g = prima; render(); });
}

/* ── 3 · la task aperta ─────────────────────────────────────────────────────── */
function apriTask(t) {
  const q = quando(t);
  const scadenza = t.fatta ? 'completata' : t.g == null ? 'nessuna' : q.testo;
  const sub = t.sub?.length ? `<div class="ft-sub"><div class="sez">Subtask · ${t.sub.filter((s) => s.fatta).length}/${t.sub.length}</div>${t.sub.map((s) => `<div class="s${s.fatta ? ' fatta' : ''}"><span class="cerchio${s.fatta ? ' fatta' : ''}">${ic('i-spunta', 12)}</span><span>${esc(s.titolo)}</span></div>`).join('')}</div>` : '';
  apriFoglio('task', `
    <div class="ft-testa"><button type="button" class="ft-cliente" data-azione="cliente">${esc(nomeCliente(t))}${tipoDi(t) ? ' · ' + esc(tipoDi(t)) : ''} <span aria-hidden="true">›</span></button></div>
    <h2 class="ft-titolo">${esc(t.titolo)}${t.nuova ? '<span class="nuova" title="Nuova: l’ha proposta Claude"></span>' : ''}</h2>
    <div class="riquadro ft-righe">
      <div class="r"><span>Chi la fa</span><b>${PERSONE[t.chi]}</b></div>
      <div class="r"><span>Scadenza</span><b class="${q.ritardo ? 'ritardo' : ''}">${esc(scadenza)}</b></div>
    </div>
    <p class="ft-dettagli">${t.dettagli ? esc(t.dettagli) : '<span class="muto">Nessun dettaglio.</span>'}</p>
    ${sub}
    <div class="ft-azioni">
      <button type="button" class="pieno" data-azione="completa">${t.fatta ? 'Da rifare' : 'Completata'}</button>
      <button type="button" class="quieto" data-azione="rimanda"${t.fatta ? ' disabled' : ''}>Rimanda</button>
    </div>
    <div class="ft-rimanda chips" hidden>
      <button type="button" class="chip" data-g="1">Domani</button>
      <button type="button" class="chip" data-g="${finoALunedi()}">Lunedì</button>
      <button type="button" class="chip" data-g="7">Fra una settimana</button>
    </div>`, (f) => {
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.azione === 'completa') { chiudiFoglio(); t.fatta ? rifai(t) : completa(t); }
      else if (b.dataset.azione === 'rimanda') { const r = f.querySelector('.ft-rimanda'); r.hidden = !r.hidden; }
      else if (b.dataset.g) rimanda(t, Number(b.dataset.g));
      else if (b.dataset.azione === 'cliente') prossimamente('La scheda del cliente');
    };
  });
  if (t.nuova) { alChiudere = () => { t.nuova = false; render(); }; }
}

/* ── 5 · filtri ─────────────────────────────────────────────────────────────── */
function apriFiltri() {
  const base = taskDellaVista(false);
  const clienti = [...new Set(base.map((t) => t.cliente))].sort((a, b) => CLIENTI[a].localeCompare(CLIENTI[b], 'it'));
  const tipi = TIPI.filter((x) => base.some((t) => t.tipo === x));
  const disegna = (f) => {
    const n = taskDellaVista().filter((t) => !t.fatta).length;
    f.querySelectorAll('[data-cliente]').forEach((c) => { const si = S.filtri.clienti.includes(Number(c.dataset.cliente)); c.classList.toggle('si', si); c.setAttribute('aria-pressed', si); });
    f.querySelectorAll('[data-tipo]').forEach((c) => { const si = S.filtri.tipi.includes(c.dataset.tipo); c.classList.toggle('si', si); c.setAttribute('aria-pressed', si); });
    f.querySelector('[data-azione="togli"]').disabled = !filtriAttivi();
    f.querySelector('[data-azione="mostra"]').textContent = n === 1 ? 'Mostra 1 task' : `Mostra ${n} task`;
  };
  apriFoglio('filtri', `
    <h2 class="f-titolo">Filtri</h2>
    <div class="f-gruppo fg-clienti"><div class="f-nome">Cliente</div><div class="chips">${clienti.map((c) => `<button type="button" class="chip" data-cliente="${c}">${esc(CLIENTI[c])}</button>`).join('')}</div></div>
    <div class="f-gruppo fg-tipi"><div class="f-nome">Tipo di lavoro</div><div class="chips">${tipi.map((x) => `<button type="button" class="chip" data-tipo="${esc(x)}">${esc(x)}</button>`).join('')}</div></div>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="togli">Togli i filtri</button><button type="button" class="pieno" data-azione="mostra">Mostra</button></div>`, (f) => {
    disegna(f);
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.cliente) { const c = Number(b.dataset.cliente), l = S.filtri.clienti; l.includes(c) ? l.splice(l.indexOf(c), 1) : l.push(c); }
      else if (b.dataset.tipo) { const x = b.dataset.tipo, l = S.filtri.tipi; l.includes(x) ? l.splice(l.indexOf(x), 1) : l.push(x); }
      else if (b.dataset.azione === 'togli') { S.filtri = { clienti: [], tipi: [] }; }
      else if (b.dataset.azione === 'mostra') { chiudiFoglio(); return; }
      else return;
      render(); disegna(f);
    };
  });
}

/* ── 6 · nuova task (tasto fisso a destra) ──────────────────────────────────── */
function apriNuova() {
  const bozza = { cliente: null, g: 0, chi: IO };
  const etichetta = { cliente: () => bozza.cliente == null ? 'Cliente' : CLIENTI[bozza.cliente], quando: () => bozza.g == null ? 'Senza scadenza' : bozza.g === 0 ? 'Oggi' : bozza.g === 1 ? 'Domani' : 'Lunedì', chi: () => PERSONE[bozza.chi] };
  const opzioni = {
    cliente: () => Object.keys(CLIENTI).map(Number).sort((a, b) => (a === 0) - (b === 0) || CLIENTI[a].localeCompare(CLIENTI[b], 'it')).map((c) => [c, c === 0 ? 'Veniello Studio (interno)' : CLIENTI[c]]),
    quando: () => [[0, 'Oggi'], [1, 'Domani'], [finoALunedi(), 'Lunedì'], ['', 'Senza scadenza']],
    chi: () => Object.keys(PERSONE).map((k) => [k, PERSONE[k]])
  };
  apriFoglio('nuova', `
    <input class="nv-titolo" id="nv-titolo" placeholder="Nuova task" autocomplete="off" enterkeyhint="done" aria-label="Titolo">
    <input class="nv-dettagli" id="nv-dettagli" placeholder="Aggiungi dettagli" autocomplete="off" aria-label="Dettagli">
    <div class="nv-etichette">
      <div class="chips">
        <button type="button" class="chip" data-scelta="cliente">${ic('i-valigetta', 18)}<span></span></button>
        <button type="button" class="chip" data-scelta="quando">${ic('i-orologio', 18)}<span></span></button>
        <button type="button" class="chip" data-scelta="chi">${ic('i-persona', 18)}<span></span></button>
      </div>
      <button type="button" class="nv-salva" disabled>Salva</button>
    </div>
    <div class="nv-opzioni chips" hidden></div>`, (f) => {
    const titolo = f.querySelector('#nv-titolo'), salvaBtn = f.querySelector('.nv-salva'), op = f.querySelector('.nv-opzioni');
    let aperta = null;
    const aggiorna = () => {
      f.querySelectorAll('[data-scelta]').forEach((b) => { b.querySelector('span').textContent = etichetta[b.dataset.scelta](); });
      salvaBtn.disabled = !titolo.value.trim();
    };
    const salvaTask = () => {
      const testo = titolo.value.trim(); if (!testo) return;
      const t = { id: prossimoId++, titolo: testo, cliente: bozza.cliente ?? 0, tipo: null, chi: bozza.chi, g: bozza.g, dettagli: f.querySelector('#nv-dettagli').value.trim() };
      TASK.push(t);
      if (S.vista.dafare === 'mie' && t.chi !== IO) S.vista.dafare = 'tutte';
      if (t.chi === 'C') S.vista.dafare = 'cliente';
      S.filtri = { clienti: [], tipi: [] };
      chiudiFoglio(); render();
      const riga = document.querySelector(`.riga[data-id="${t.id}"]`);
      if (riga) { riga.classList.add('aggiunta'); riga.scrollIntoView({ block: 'center', behavior: piano.matches ? 'auto' : 'smooth' }); }
      avviso('Task aggiunta', () => { TASK.splice(TASK.indexOf(t), 1); render(); });
    };
    titolo.addEventListener('input', aggiorna);
    titolo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); salvaTask(); } });
    salvaBtn.addEventListener('click', salvaTask);
    f.querySelector('.nv-etichette .chips').addEventListener('click', (e) => {
      const b = e.target.closest('[data-scelta]'); if (!b) return;
      if (aperta === b.dataset.scelta) { op.hidden = true; aperta = null; return; }
      aperta = b.dataset.scelta;
      const attuale = bozza[aperta === 'quando' ? 'g' : aperta];
      op.innerHTML = opzioni[aperta]().map(([v, nome]) => `<button type="button" class="chip${String(v) === String(attuale ?? '') ? ' si' : ''}" data-valore="${esc(v)}">${esc(nome)}</button>`).join('');
      op.hidden = false;
    });
    op.addEventListener('click', (e) => {
      const b = e.target.closest('[data-valore]'); if (!b) return;
      const v = b.dataset.valore;
      if (aperta === 'cliente') bozza.cliente = Number(v);
      else if (aperta === 'quando') bozza.g = v === '' ? null : Number(v);
      else bozza.chi = v;
      op.hidden = true; aperta = null; aggiorna(); titolo.focus();
    });
    aggiorna();
    titolo.focus(); // subito, dentro il tocco: così sul telefono si apre la tastiera
    seguiTastiera();
  });
}

/* ── 4 · menu dei tre puntini ───────────────────────────────────────────────── */
function apriMenu() {
  const m = $('#menu-altro'), v = $('#velo');
  const voce = (attr, icona, nome, fine) => `<button type="button" role="menuitem" ${attr}>${ic(icona, 20)}<span>${nome}</span>${fine || ''}</button>`;
  const spunta = (si) => si ? `<span class="fine">${ic('i-spunta', 18)}</span>` : '';
  const leva = (si) => `<span class="interruttore${si ? ' si' : ''}" aria-hidden="true"></span>`;
  m.innerHTML = `
    <div class="m-gruppo"><div class="m-titolo">Raggruppa per</div>
      ${voce('data-gruppo="scadenza"', 'i-orologio', 'Scadenza', spunta(S.gruppo === 'scadenza'))}
      ${voce('data-gruppo="cliente"', 'i-valigetta', 'Cliente', spunta(S.gruppo === 'cliente'))}</div>
    <hr>
    ${voce(`data-toggle="compatte" role="menuitemcheckbox" aria-checked="${S.compatte}"`, 'i-righe', 'Righe compatte', leva(S.compatte))}
    ${voce(`data-toggle="completate" role="menuitemcheckbox" aria-checked="${S.completate}"`, 'i-completate', 'Mostra completate', leva(S.completate))}
    <hr>
    <div class="m-altro">
      ${voce('data-azione="statistiche"', 'i-barre', 'Statistiche')}
      <button type="button" role="menuitem" data-azione="account"><span class="lettera">${IO}</span><span>Account · ${PERSONE[IO]}</span></button>
    </div>`;
  if (S.sez !== 'dafare') m.querySelectorAll('.m-gruppo, [data-toggle], hr:first-of-type').forEach((x) => { x.hidden = true; });
  m.hidden = false; v.hidden = false; v.classList.add('trasparente');
  void m.offsetHeight; m.classList.add('su'); v.classList.add('su');
  $('#btn-altro').setAttribute('aria-expanded', 'true');
  apriStrato('menu');
  m.querySelector('button:not([hidden])')?.focus({ preventScroll: true });
}
function chiudiMenu(daIndietro) {
  if (!strati.includes('menu')) return;
  chiudiStrato('menu', daIndietro);
  const m = $('#menu-altro'), v = $('#velo');
  m.classList.remove('su'); $('#btn-altro').setAttribute('aria-expanded', 'false');
  if (!strati.includes('foglio')) { v.classList.remove('su', 'trasparente'); }
  dopo(200, () => { if (!strati.includes('menu')) { m.hidden = true; if (!strati.includes('foglio')) v.hidden = true; } });
}
$('#menu-altro').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.gruppo) { S.gruppo = b.dataset.gruppo; }
  else if (b.dataset.toggle) { S[b.dataset.toggle] = !S[b.dataset.toggle]; }
  else if (b.dataset.azione === 'statistiche') { chiudiMenu(); prossimamente('Statistiche'); return; }
  else if (b.dataset.azione === 'account') { chiudiMenu(); prossimamente('Account'); return; }
  salva(); chiudiMenu(); renderMorbido();
});

/* ── 7 · cerca ──────────────────────────────────────────────────────────────── */
function apriCerca() {
  const c = $('#cerca');
  c.innerHTML = `
    <div class="cerca-testa">
      <label class="cerca-campo">${ic('i-lente', 19)}<input id="cerca-input" type="search" placeholder="Cerca una task o un cliente" autocomplete="off" enterkeyhint="search" aria-label="Cerca"></label>
      <button type="button" class="testo-crema" data-azione="annulla">Annulla</button>
    </div>
    <div class="cerca-risultati" id="cerca-risultati"><p class="aiuto">Scrivi una parola: cerca nei titoli delle task e nei nomi dei clienti.</p></div>`;
  c.hidden = false;
  document.body.classList.add('bloccato');
  apriStrato('cerca');
  const input = c.querySelector('input');
  input.focus();
  input.addEventListener('input', () => risultati(input.value));
}
function risultati(testo) {
  const r = $('#cerca-risultati'), q = testo.trim().toLowerCase();
  if (!q) { r.innerHTML = '<p class="aiuto">Scrivi una parola: cerca nei titoli delle task e nei nomi dei clienti.</p>'; return; }
  const segna = (s) => esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), (x) => `<mark>${x}</mark>`);
  const task = TASK.filter((t) => t.titolo.toLowerCase().includes(q) || nomeCliente(t).toLowerCase().includes(q)).sort((a, b) => !!a.fatta - !!b.fatta || ordine(a, b));
  const clienti = Object.keys(CLIENTI).map(Number).filter((c) => c !== 0 && CLIENTI[c].toLowerCase().includes(q));
  if (!task.length && !clienti.length) { r.innerHTML = '<p class="aiuto">Nessun risultato.</p>'; return; }
  r.innerHTML =
    (clienti.length ? `<div class="gruppo"><div class="gruppo-testa"><span>Clienti</span><span class="n">· ${clienti.length}</span></div>${clienti.map((c) => `<button type="button" class="riga-cli" data-cliente="${c}"><span class="av">${ic('i-valigetta', 17)}</span><span><b>${segna(CLIENTI[c])}</b><small>${TASK.filter((t) => t.cliente === c && !t.fatta).length} task aperte</small></span></button>`).join('')}</div>` : '') +
    (task.length ? `<div class="gruppo"><div class="gruppo-testa"><span>Task</span><span class="n">· ${task.length}</span></div>${task.map((t) => rigaHTML(t).replace(`<span class="titolo">${esc(t.titolo)}</span>`, `<span class="titolo">${segna(t.titolo)}</span>`)).join('')}</div>` : '');
}
function chiudiCerca(daIndietro) {
  if (!strati.includes('cerca')) return;
  chiudiStrato('cerca', daIndietro);
  const c = $('#cerca'); c.hidden = true; c.innerHTML = '';
  if (!strati.length) document.body.classList.remove('bloccato');
}
$('#cerca').addEventListener('click', (e) => {
  if (e.target.closest('[data-azione="annulla"]')) { chiudiCerca(); return; }
  if (e.target.closest('[data-cliente]')) { prossimamente('La scheda del cliente'); return; }
  const riga = e.target.closest('.riga'); if (!riga) return;
  const t = trova(riga.dataset.id);
  if (e.target.closest('[data-azione="spunta"]')) { t.fatta ? rifai(t) : completa(t); risultati($('#cerca-input').value); return; }
  apriTask(t);
});

/* ── tocchi sulla pagina ────────────────────────────────────────────────────── */
$('#lista').addEventListener('click', (e) => {
  const testa = e.target.closest('.gruppo-testa');
  if (testa && S.sez === 'dafare') {
    const g = testa.closest('.gruppo'), k = g.dataset.gruppo;
    S.chiusi[k] = !S.chiusi[k];
    g.classList.toggle('chiuso', S.chiusi[k]); testa.setAttribute('aria-expanded', !S.chiusi[k]);
    return;
  }
  if (e.target.closest('[data-cliente]')) { prossimamente('La scheda del cliente'); return; }
  const riga = e.target.closest('.riga'); if (!riga) return;
  const t = trova(riga.dataset.id); if (!t) return;
  if (e.target.closest('[data-azione="spunta"]')) { t.fatta ? rifai(t) : completa(t, riga); return; }
  apriTask(t);
});
$('#lista').addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('riga')) { e.preventDefault(); apriTask(trova(e.target.dataset.id)); }
});

$('#linguette').addEventListener('click', (e) => {
  if (e.target.closest('#btn-filtri')) { S.sez === 'dafare' ? apriFiltri() : prossimamente('I filtri di questa sezione'); return; }
  const b = e.target.closest('[data-vista]'); if (!b || b.getAttribute('aria-selected') === 'true') return;
  S.vista[S.sez] = b.dataset.vista;
  if (S.sez === 'dafare') S.filtri = { clienti: [], tipi: [] };
  renderMorbido();
  b.scrollIntoView({ inline: 'nearest', block: 'nearest' });
});

$('#sezioni').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sez]'); if (!b) return;
  if (b.dataset.sez === S.sez) { scrollTo({ top: 0, behavior: piano.matches ? 'auto' : 'smooth' }); return; }
  S.sez = b.dataset.sez;
  if (S.sez === 'novita') S.novitaViste = true;
  scrollTo(0, 0);
  renderMorbido();
});
$('#btn-nuova').addEventListener('click', apriNuova);
$('#btn-cerca').addEventListener('click', apriCerca);
$('#btn-altro').addEventListener('click', () => (strati.includes('menu') ? chiudiMenu() : apriMenu()));

addEventListener('scroll', () => $('#testata').classList.toggle('scorsa', scrollY > 2), { passive: true });

render();
