/* Gestionale Veniello · anteprima «Telefono da zero» (Luca 12/12/2026, chat «VenS - gestionale - L»).
   Prima pagina = Da fare. In basso, come Linear: una capsula con le sezioni (Novità · Da fare · Clienti · Conti) e un tasto
   fisso a destra (nuova task). In alto: titolo, pillola con Cerca e Altro (tre puntini) e, sotto, una sola pillola in due
   parti (Luca 12/12): a sinistra la vista, che gira a ogni tocco (Solo mie ⇄ Tutte), a destra i Filtri.
   Dati inventati, tutto in memoria: ricaricando la pagina si riparte da capo (restano solo le scelte del menu). */
'use strict';

/* ── dati di prova ──────────────────────────────────────────────────────────── */
const IO = 'L';
const PERSONE = { N: 'Niccolò', L: 'Luca', G: 'Giuseppe', B: 'Barto', E: 'Elia', C: 'Il cliente' };
const CLIENTI = { 1: 'Hotel Belvedere', 2: 'Pizzeria Da Gino', 3: 'Bar Centrale', 4: 'Palestra FitZone', 5: 'Fiori di Lu', 6: 'Autofficina Neri', 7: 'Studio Rossi', 8: 'Gelateria Polo', 9: 'Ottica Lenti', 10: 'Agriturismo Il Poggio', 0: 'Veniello Studio' };
const TIPI = ['Sito', 'Landing', 'Social', 'Video IA', 'Video reale', 'Google'];

/* g = giorni da oggi (negativo = scaduta, null = senza scadenza). daClaude = anello arancione, l'unico segno di Claude nelle task
   (Luca 12/12: tolto il pallino arancione a destra del titolo, «nuova da Claude, non ancora vista»: le novità stanno in Novità) */
const TASK = [
  { id: 1, titolo: 'Mandare la v3 del sito', cliente: 1, tipo: 'Sito', chi: 'L', g: -2, dettagli: 'Con le foto nuove delle camere e il modulo per prenotare. Il link è sempre lo stesso.', note: [{ chi: 'N', testo: 'Il titolare vuole vedere prima le foto delle camere.', g: -1 }], sub: [{ titolo: 'Foto nuove delle camere', fatta: true }, { titolo: 'Modulo per prenotare', fatta: true }, { titolo: 'Prova sul telefono', fatta: false }] },
  { id: 2, titolo: 'Foto dei piatti nuovi', cliente: 2, tipo: 'Social', chi: 'L', g: -1, dettagli: 'Servono per il carosello di gennaio: 8 piatti, luce del giorno.' },
  { id: 3, titolo: 'Montare il reel di Natale', cliente: 3, tipo: 'Video IA', chi: 'L', g: 0, ora: '15:30', dettagli: '30 secondi, musica di Natale senza diritti. La prima versione va a Niccolò.', sub: [{ titolo: 'Scegliere la musica', fatta: true }, { titolo: 'Prima versione', fatta: false }, { titolo: 'Copertina', fatta: false }] },
  { id: 4, titolo: 'Fissare il giorno delle riprese', cliente: 4, tipo: 'Video reale', chi: 'L', g: 0, dettagli: 'Sentire il titolare: meglio di mattina, con la sala vuota.', note: [{ chi: 'G', testo: 'Il titolare risponde solo di mattina.', g: -2 }, { chi: 'L', testo: 'Proposti martedì o giovedì, aspetto lui.', g: 0 }] },
  { id: 5, titolo: 'Calendario dei post di gennaio', cliente: 5, tipo: 'Social', chi: 'L', g: 0, daClaude: true, dettagli: 'Proposta di Claude dal gruppo WhatsApp di ieri sera: 12 post e 4 reel.' },
  { id: 6, titolo: 'Preventivo per la landing', cliente: 6, tipo: 'Landing', chi: 'L', g: 2, note: [{ chi: 'G', testo: 'Vogliono tre prezzi: base, medio e completo.', g: -1 }] },
  { id: 7, titolo: 'Caricare il menu sul sito', cliente: 2, tipo: 'Sito', chi: 'L', g: 3 },
  { id: 8, titolo: 'Revisione del logo', cliente: 7, tipo: 'Social', chi: 'L', g: 5, daClaude: true, dettagli: 'Il cliente vuole il nero più caldo e la scritta più piccola.' },
  { id: 9, titolo: 'Report di dicembre', cliente: 1, tipo: 'Social', chi: 'L', g: 12, sub: [{ titolo: 'Raccogliere i numeri di novembre', fatta: true }, { titolo: 'Scrivere il report', fatta: false }, { titolo: 'Mandarlo al cliente', fatta: false }] },
  { id: 10, titolo: 'Rinnovare il dominio', cliente: 0, tipo: null, chi: 'L', g: 20, dettagli: 'Promemoria.' },
  { id: 11, titolo: 'Idee per il carosello', cliente: 5, tipo: 'Social', chi: 'L', g: null },
  { id: 12, titolo: 'Bozza della home approvata', cliente: 1, tipo: 'Sito', chi: 'L', g: -1, fatta: true },

  { id: 20, titolo: 'Registrare la voce', cliente: 3, tipo: 'Video IA', chi: 'N', g: -1 },
  { id: 21, titolo: 'Mandare il preventivo', cliente: 6, tipo: 'Landing', chi: 'G', g: 0, ora: '11:00' },
  { id: 22, titolo: 'Montare lo spot', cliente: 4, tipo: 'Video reale', chi: 'B', g: 1 },
  { id: 23, titolo: 'Foto del locale', cliente: 3, tipo: 'Social', chi: 'E', g: 3 },
  { id: 24, titolo: 'Sentire il commercialista', cliente: 0, tipo: null, chi: 'G', g: 6 },
  // i progetti di Veniello Studio (13/12 sera): obiettivi con i passi come subtask e la cartella su Drive («00 Studio / Progetti»);
  // cartella = il link di Drive, cartella_nome = il nome da mostrare (gli stessi campi del gestionale vero, task 398)
  { id: 40, titolo: 'Gestionale sul telefono', cliente: 0, tipo: null, chi: 'L', g: 6, cartella: 'https://drive.google.com/drive/folders/esempio-03', cartella_nome: '03 Gestionale', dettagli: 'Prima il telefono, poi il computer. Ogni schermata nuova prima su Figma.', sub: [{ titolo: 'Da fare', fatta: true }, { titolo: 'Clienti', fatta: true }, { titolo: 'Novità e Conti', fatta: true }, { titolo: 'Account e Statistiche', fatta: false }, { titolo: 'Prova su un telefono vero', fatta: false }] },
  { id: 41, titolo: 'Spot di Natale dello studio', cliente: 0, tipo: 'Video IA', chi: 'B', g: 4, cartella: 'https://drive.google.com/drive/folders/esempio-04', cartella_nome: '04 Spot di Natale', sub: [{ titolo: 'Copione', fatta: true }, { titolo: 'Scene con l’IA', fatta: true }, { titolo: 'Montaggio', fatta: false }, { titolo: 'Sottotitoli', fatta: false }] },
  { id: 42, titolo: 'Togliere Notion', cliente: 0, tipo: null, chi: 'N', g: 10, cartella: 'https://drive.google.com/drive/folders/esempio-02', cartella_nome: '02 Togliere Notion', sub: [{ titolo: 'Progetti vecchi su Drive', fatta: true }, { titolo: 'Pulsante Cartella nel gestionale', fatta: false }, { titolo: 'Archiviare le pagine', fatta: false }] },
  { id: 25, titolo: 'Scheda Google aggiornata', cliente: 2, tipo: 'Google', chi: 'N', g: null, daClaude: true },
  { id: 26, titolo: 'Locandina di Natale', cliente: 8, tipo: 'Social', chi: 'E', g: 2 }, // Gelateria Polo la segue solo Elia: serve a provare «Solo mie» e «Tutte»

  { id: 30, titolo: 'Mandare il logo in alta qualità', cliente: 6, tipo: 'Landing', chi: 'C', g: -4 },
  { id: 31, titolo: 'Mandare le foto dei piatti', cliente: 2, tipo: 'Social', chi: 'C', g: 0 },
  { id: 32, titolo: 'Approvare la bozza', cliente: 1, tipo: 'Sito', chi: 'C', g: 1 },
  { id: 33, titolo: 'Scegliere la musica dello spot', cliente: 4, tipo: 'Video reale', chi: 'C', g: 4 },
  { id: 34, titolo: 'Mandare il listino dei gusti', cliente: 8, tipo: 'Social', chi: 'C', g: 2 }
];
/* le task archiviate (Luca 13/12: «sì» alla proposta di Claude): quelle aperte che non servono più. Stanno qui, fuori da TASK,
   così nessun elenco, numero o Roadmap le conta; si vedono con «Mostra archiviate» (menu dei tre puntini) */
const ARCHIVIATE = [
  { id: 13, titolo: 'Prima bozza del menu', cliente: 2, tipo: 'Sito', chi: 'L', g: -9, archiviata: true, dettagli: 'Superata: il menu va direttamente sul sito.' }
];
let prossimoId = 1000; // sopra gli id dei dati di prova (i movimenti del mese scorso partono da 101)

/* Novità (13/12 notte, con il via libera di Luca): il posto unico per le novità. da = chi l'ha fatta ('claude', 'cliente' o
   la lettera della persona); g = il giorno (0 oggi, -1 ieri…) e ora; nuova = non letta (Luca 13/12: «Non lette», prima «da vedere»); mia = riguarda me (le mie task o i
   miei clienti); apre = cosa apre il tocco: { task }, { cliente } o { conti } */
const NOVITA = [
  { id: 1, cosa: 'Consegne', da: 'claude', cliente: 1, testo: 'Dal gruppo WhatsApp: la consegna del sito passa al 18/12', g: 0, ora: '10:40', nuova: true, mia: true, apre: { cliente: 1 } },
  { id: 2, cosa: 'File', da: 'cliente', cliente: 2, testo: 'Ha caricato 6 foto nell’area clienti', g: 0, ora: '09:15', nuova: true, mia: true, apre: { cliente: 2 } },
  { id: 3, cosa: 'Task', da: 'G', cliente: 6, testo: 'Giuseppe ti ha dato una task: Preventivo per la landing', g: 0, ora: '08:30', nuova: true, mia: true, apre: { task: 6 } },
  { id: 4, cosa: 'Pagamenti', da: 'cliente', cliente: 5, testo: 'Ha pagato l’abbonamento di dicembre: 150 €', g: -1, ora: '12:05', mia: true, apre: { conti: true } },
  { id: 5, cosa: 'Task', da: 'claude', cliente: 8, testo: 'Task nuova dal gruppo WhatsApp: «Mandare il listino dei gusti», tocca al cliente', g: -1, ora: '09:30', apre: { task: 34 } },
  { id: 6, cosa: 'Note', da: 'G', cliente: 4, testo: 'Giuseppe ha scritto una nota su «Fissare il giorno delle riprese»', g: -2, ora: '17:10', mia: true, apre: { task: 4 } },
  { id: 7, cosa: 'Consegne', da: 'N', cliente: 9, testo: 'Niccolò ha segnato consegnato il sito vetrina', g: -3, ora: '16:00', apre: { cliente: 9 } },
  { id: 8, cosa: 'Pagamenti', da: 'claude', cliente: 1, testo: 'L’abbonamento dei social si rinnova fra una settimana', g: -5, ora: '08:00', mia: true, apre: { conti: true } }
];

/* schede dei clienti (dati inventati). tocca = a chi tocca la prossima mossa: 'noi' (Veniello), 'cliente', 'fine' (lavori
   finiti); contatto = giorni dall'ultimo messaggio; breve = il riassunto di Claude dal gruppo WhatsApp; manca = euro da incassare. */
const SCHEDE = {
  1: { citta: 'Montecatini Terme', persone: ['L', 'N'], tocca: 'noi', contatto: -1, manca: 900, note: 'Per le foto e i testi si parla con la reception; per i pagamenti con il titolare. Le foto nuove delle camere arrivano a gennaio.', breve: ['Aspettano la v3 del sito con il modulo per prenotare.', 'Il report di dicembre lo vogliono entro il 24.'], servizi: [{ tipo: 'Sito', nome: 'Sito con prenotazioni', stato: 'In lavorazione' }, { tipo: 'Social', nome: 'Report e post ogni mese', stato: 'Abbonamento' }] },
  2: { citta: 'Pescia', persone: ['L', 'N'], tocca: 'noi', contatto: 0, manca: 0, breve: ['Oggi mandano le foto dei piatti nuovi.', 'Il menu va sul sito appena arrivano i prezzi.'], servizi: [{ tipo: 'Social', nome: 'Carosello di gennaio', stato: 'In lavorazione' }, { tipo: 'Sito', nome: 'Menu sul sito', stato: 'In lavorazione' }, { tipo: 'Google', nome: 'Scheda Google', stato: 'In lavorazione' }] },
  3: { citta: 'Montecatini Terme', persone: ['L', 'N', 'E'], tocca: 'noi', contatto: -2, manca: 350, breve: ['Reel di Natale di 30 secondi: la prima versione esce oggi.', 'Elia passa a fare le foto del locale giovedì.'], servizi: [{ tipo: 'Video IA', nome: 'Reel di Natale', stato: 'In lavorazione' }, { tipo: 'Social', nome: 'Foto del locale', stato: 'In lavorazione' }] },
  4: { citta: 'Monsummano Terme', persone: ['L', 'B'], tocca: 'cliente', contatto: -5, manca: 600, breve: ['Devono scegliere la musica dello spot.', 'Riprese di mattina, con la sala vuota: il giorno è da fissare.'], servizi: [{ tipo: 'Video reale', nome: 'Spot con riprese', stato: 'In attesa del cliente' }] },
  5: { citta: 'Pistoia', persone: ['L'], tocca: 'noi', contatto: -1, manca: 0, breve: ['Dal gruppo WhatsApp: calendario di gennaio con 12 post e 4 reel.'], servizi: [{ tipo: 'Social', nome: 'Post e reel ogni mese', stato: 'Abbonamento' }] },
  6: { citta: 'Lucca', persone: ['L', 'G'], tocca: 'noi', contatto: -4, manca: 0, breve: ["Vogliono una landing per le revisioni dell'auto.", 'Il logo in alta qualità non è ancora arrivato.'], servizi: [{ tipo: 'Landing', nome: 'Landing per le revisioni', stato: 'Preventivo da mandare' }] },
  7: { citta: 'Montecatini Terme', persone: ['L'], tocca: 'noi', contatto: -7, manca: 200, breve: ['Il logo va rivisto: nero più caldo, scritta più piccola.'], servizi: [{ tipo: 'Social', nome: 'Logo e post', stato: 'In lavorazione' }] },
  8: { citta: 'Pescia', persone: ['E'], tocca: 'cliente', contatto: -3, manca: 0, breve: ['Locandina di Natale quasi pronta: manca il listino dei gusti.'], servizi: [{ tipo: 'Social', nome: 'Locandina di Natale', stato: 'In attesa del cliente' }] },
  9: { citta: 'Montecatini Terme', persone: ['N'], tocca: 'fine', contatto: -40, manca: 0, breve: ['Sito consegnato a novembre, tutto pagato.'], servizi: [{ tipo: 'Sito', nome: 'Sito vetrina', stato: 'Consegnato' }] },
  10: { citta: 'Vinci', persone: ['B', 'L'], tocca: 'fine', contatto: -62, manca: 0, breve: ['Video della vendemmia consegnato a ottobre.'], servizi: [{ tipo: 'Video reale', nome: 'Video della vendemmia', stato: 'Consegnato' }] }
};
/* i dati della scheda del servizio (Luca 13/12, Figma colonna 13; inventati): inizio e consegna (g; la consegna è anche il
   traguardo della Roadmap), chi lo segue (di partenza chi segue il cliente), note (come nella task), prezzo (se manca, la
   somma dei pagamenti), da dove arriva, quando è stato chiesto e acquistato; sito = l'indirizzo del sito online, anteprima = il link
   della bozza da far vedere al cliente (si segnano da «Sito e anteprima» nel tasto modifica). id e chiave non cambiano: la chiave lega i
   pagamenti al servizio anche se il nome cambia */
const DATI_SERVIZI = {
  '1-0': { inizio: -20, consegna: 5, prezzo: 3600, anteprima: 'esempio.github.io/hotel-belvedere', arriva: 'Passaparola', richiesto: -23, acquistato: -20, note: [{ chi: 'N', g: -3, testo: 'Il modulo per prenotare va collegato al loro gestionale delle camere: le credenziali le dà il titolare.' }, { chi: 'L', g: -1, testo: 'Il titolare vuole vedere prima le foto delle camere nuove, poi la v3.' }] },
  '1-1': { inizio: -60, persone: ['L'], arriva: 'Era già cliente', richiesto: -62, acquistato: -60 },
  '2-0': { inizio: -14, consegna: 18, prezzo: 250, arriva: 'Instagram', richiesto: -16, acquistato: -14 },
  '2-1': { inizio: -10, consegna: 9, prezzo: 300, sito: 'pizzeriadagino.it', arriva: 'Era già cliente', richiesto: -11, acquistato: -10 },
  '2-2': { inizio: -10, consegna: 4, prezzo: 250, arriva: 'Era già cliente', richiesto: -11, acquistato: -10 },
  '3-0': { inizio: -8, consegna: 1, persone: ['L', 'E'], prezzo: 350, arriva: 'Passaparola', richiesto: -9, acquistato: -8 },
  '3-1': { inizio: -5, consegna: 4, persone: ['E'], prezzo: 200, arriva: 'Passaparola', richiesto: -6, acquistato: -5, note: [{ chi: 'E', g: -2, testo: 'Passo giovedì di mattina, prima che apra: mi servono venti minuti con il locale vuoto.' }] },
  '4-0': { inizio: -12, consegna: 20, prezzo: 1200, arriva: 'Sito di Veniello', richiesto: -15, acquistato: -12 },
  '5-0': { inizio: -30, arriva: 'Instagram', richiesto: -33, acquistato: -30 },
  '6-0': { inizio: -4, arriva: 'Sito di Veniello', richiesto: -4 },
  '7-0': { inizio: -15, consegna: 6, prezzo: 200, arriva: 'Passaparola', richiesto: -17, acquistato: -15 },
  '8-0': { inizio: -3, consegna: 2, prezzo: 120, arriva: 'Instagram', richiesto: -4, acquistato: -3 },
  '9-0': { inizio: -70, consegna: -40, prezzo: 2350, sito: 'otticalenti.it', arriva: 'Passaparola', richiesto: -74, acquistato: -70 },
  '10-0': { inizio: -80, consegna: -62, prezzo: 1200, arriva: 'Passaparola', richiesto: -85, acquistato: -80 }
};
Object.entries(SCHEDE).forEach(([c, s]) => s.servizi.forEach((x, i) => {
  Object.assign(x, { id: `${c}-${i}`, chiave: x.nome, persone: [...s.persone], consegna: null }, DATI_SERVIZI[`${c}-${i}`] || {});
  x.note = (x.note || []).map((n) => ({ ...n }));
}));

/* caselle dei clienti (Luca 12/12, scelta B su Figma): niente iniziale. Nella lista una sfumatura dei due colori principali
   del logo, senza nero e bianco puri (se il logo ha un colore solo, due toni di quello: così due loghi simili hanno quadrati
   diversi); nella scheda del cliente il logo, grande. Loghi e colori inventati come i clienti; Hotel e Pizzeria li ha scelti Luca. */
const MARCHI = {
  0: { colori: ['#D9CBB2', '#5B5247'], logo: '<rect width="20" height="20" rx="5" fill="#1C1B18"/><path d="M5.3 5.6h2.4L10 12.2l2.3-6.6h2.4L11.2 14.9H8.8Z" fill="#D9CBB2"/>' },
  1: { colori: ['#A0BC27', '#12233B'], logo: '<rect width="20" height="20" rx="5" fill="#1F3B63"/><path d="M4 14L6.5 7L10 11L13.5 7L16 14Z" fill="#D4AF37"/>' },
  2: { colori: ['#FF4638', '#8E1F1F'], logo: '<circle cx="10" cy="10" r="10" fill="#D32F2F"/><path d="M10 4L15 15H5Z" fill="#FFF3E0"/><circle cx="10" cy="11" r="1.2" fill="#D32F2F"/><circle cx="8" cy="13.2" r="1" fill="#D32F2F"/><circle cx="12" cy="13.4" r="1" fill="#D32F2F"/>' },
  3: { colori: ['#F5A623', '#A8661A'], logo: '<circle cx="10" cy="10" r="10" fill="#F5A623"/><rect x="5.5" y="7" width="7" height="7" rx="1.5" fill="#1A1A1A"/><path d="M12.5 8.5h1.2a1.8 1.8 0 0 1 0 3.6h-1.2" stroke="#1A1A1A" stroke-width="1.4" fill="none"/>' },
  4: { colori: ['#8BC34A', '#33691E'], logo: '<circle cx="10" cy="10" r="10" fill="#33691E"/><path d="M11 3L5.5 11H9.5L8.5 17L14.5 8.5H10.5Z" fill="#8BC34A"/>' },
  5: { colori: ['#EC6A9C', '#F9C74F'], logo: '<rect width="20" height="20" rx="10" fill="#FFF0F5"/><g fill="#EC6A9C"><circle cx="10" cy="5.8" r="3"/><circle cx="14" cy="8.8" r="3"/><circle cx="12.5" cy="13.6" r="3"/><circle cx="7.5" cy="13.6" r="3"/><circle cx="6" cy="8.8" r="3"/></g><circle cx="10" cy="10.3" r="2" fill="#F9C74F"/>' },
  6: { colori: ['#F57C00', '#546E7A'], logo: '<path d="M10 1L18 5.5V14.5L10 19L2 14.5V5.5Z" fill="#F57C00"/><rect x="5" y="8.8" width="10" height="2.4" rx="1.2" fill="#546E7A" transform="rotate(-35 10 10)"/>' },
  7: { colori: ['#C62828', '#E0C9A6'], logo: '<rect width="20" height="20" rx="4" fill="#E0C9A6"/><path d="M13.5 6.5c-1-1.2-5.5-1.5-5.5 1.2 0 2.8 6 1.6 6 4.6 0 2.8-4.8 2.6-6.2 1.2" stroke="#C62828" stroke-width="2" fill="none" stroke-linecap="round"/>' },
  8: { colori: ['#7EC8E3', '#F7A1C4'], logo: '<circle cx="10" cy="10" r="10" fill="#7EC8E3"/><circle cx="10" cy="8" r="3.6" fill="#F7A1C4"/><path d="M6.8 9.6L10 16.5L13.2 9.6Z" fill="#E8B77D"/>' },
  9: { colori: ['#2B6CB0', '#4FD1C5'], logo: '<rect width="20" height="20" rx="5" fill="#2B6CB0"/><circle cx="6.5" cy="10.5" r="3" stroke="#4FD1C5" stroke-width="1.6" fill="none"/><circle cx="13.5" cy="10.5" r="3" stroke="#4FD1C5" stroke-width="1.6" fill="none"/><path d="M9.5 10.3h1" stroke="#4FD1C5" stroke-width="1.6"/>' },
  10: { colori: ['#7C8B3A', '#C1693C'], logo: '<rect width="20" height="20" rx="10" fill="#F3E9D2"/><circle cx="13" cy="7.5" r="3" fill="#C1693C"/><path d="M1 15C5 9 10 9 19 14V20H1Z" fill="#7C8B3A"/>' }
};
const casellaCliente = (c, grande) => {
  const m = MARCHI[c];
  if (!m) return `<span class="av-cli${grande ? ' grande' : ''}">${esc((CLIENTI[c] || '?')[0])}</span>`;
  return grande ? `<span class="av-cli grande logo" aria-hidden="true"><svg viewBox="0 0 20 20">${m.logo}</svg></span>`
    : `<span class="av-cli colore" style="--c1:${m.colori[0]};--c2:${m.colori[1]}" aria-hidden="true"></span>`;
};

/* ── date ───────────────────────────────────────────────────────────────────── */
const OGGI = (() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; })();
const GIORNI = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const MESI = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic'];
const giorno = (g) => { const d = new Date(OGGI); d.setDate(d.getDate() + g); return d; };
const due = (n) => String(n).padStart(2, '0');
const dataCorta = (g) => { const d = giorno(g); return `${due(d.getDate())}/${due(d.getMonth() + 1)}/${String(d.getFullYear()).slice(2)}`; };
const giornoBreve = (d) => `${GIORNI[d.getDay()]} ${d.getDate()} ${MESI[d.getMonth()]}`;
const finoALunedi = () => { const n = (8 - OGGI.getDay()) % 7; return n === 0 ? 7 : n; };

/* la pillola in alto: due viste per sezione, un tocco passa all'altra (la prima è quella di partenza).
   «Tocca al cliente» non è più una vista: è nei Filtri (Luca 12/12). Le viste di Novità, Clienti e Conti sono proposte. */
const MESI_LUNGHI = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
const VISTE = {
  dafare: [['mie', 'Solo mie'], ['tutte', 'Tutte']],
  novita: [['tutte', 'Tutte'], ['mie', 'Solo mie']],
  clienti: [['miei', 'Solo miei'], ['tutti', 'Tutti']],
  conti: [['mese', MESI_LUNGHI[OGGI.getMonth()]], ['anno', String(OGGI.getFullYear())]]
};
const TITOLI = { dafare: 'Da fare', novita: 'Novità', clienti: 'Clienti', conti: 'Conti' };
const GRUPPI = [['scadenza', 'Data'], ['cliente', 'Cliente']]; // «Raggruppa per» nel menu dei tre puntini: anche lì una pillola che gira (Luca 12/12)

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
// tocca: 'noi' (di partenza) o 'cliente' (era la linguetta «Tocca al cliente»); persone = chi fa la task (Luca 12/12)
const filtriVuoti = () => ({ tocca: 'noi', persone: [], clienti: [], tipi: [] });
// i filtri di Clienti, Novità e Conti (Luca 13/12): ogni sezione i suoi; le scelte a due sono una pillola che gira
const filtriVuotiSez = () => ({
  clienti: { persone: [], tipi: [], stati: [], soldi: 'tutti' },
  novita: { da: [], clienti: [], cosa: [], vedere: 'tutte' },
  conti: { clienti: [], categorie: [], come: [], banca: 'tutti' }
});
const S = Object.assign({ sez: 'dafare', vista: { dafare: 'mie', novita: 'tutte', clienti: 'miei', conti: 'questo' }, gruppo: 'scadenza', compatte: false, completate: true, archiviate: true, filtri: filtriVuoti(), chiusi: { fatte: true, archiviate: true, 'cl-fine': true, 'mv-prog': true }, novitaViste: false, contiFiltro: null, contiPeriodo: 'mese', filtriSez: filtriVuotiSez(), notifiche: { riepilogo: true, assegnate: true, file: true, promemoria: true } },
  (() => { try { const s = JSON.parse(localStorage.getItem(CHIAVE)); return s ? { gruppo: s.gruppo, compatte: s.compatte, completate: s.completate, ...(s.mostraArchiviate != null ? { archiviate: s.mostraArchiviate } : {}), ...(s.notifiche ? { notifiche: s.notifiche } : {}), ...(s.barraGiu ? { barraGiu: true } : {}) } : {}; } catch (e) { return {}; } })());
S.sez = 'dafare'; // l'app si apre sempre su Da fare
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify({ gruppo: S.gruppo, compatte: S.compatte, completate: S.completate, mostraArchiviate: S.archiviate, notifiche: S.notifiche, barraGiu: !!S.barraGiu })); } catch (e) { /* niente */ } };

/* ── piccoli aiuti ──────────────────────────────────────────────────────────── */
const $ = (s, d = document) => d.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ic = (id, m = 20) => `<svg class="icona" width="${m}" height="${m}" aria-hidden="true"><use href="#${id}"/></svg>`;
const piano = matchMedia('(prefers-reduced-motion: reduce)');
const dopo = (ms, f) => setTimeout(f, piano.matches ? 0 : ms);
const euro = (n) => { const [i, d] = (Math.round(Math.abs(n) * 100) / 100).toFixed(2).split('.'); return `${n < 0 ? '-' : ''}${i.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${d === '00' ? '' : ',' + d} €`; }; // «1.200 €» (toLocaleString non mette il punto sotto i 10.000)
const ordine = (a, b) => (a.g ?? 9999) - (b.g ?? 9999) || (a.ora || '99').localeCompare(b.ora || '99') || a.titolo.localeCompare(b.titolo, 'it');
const nomeCliente = (t) => CLIENTI[t.cliente] ?? 'Veniello Studio';
const tipoDi = (t) => t.tipo || (t.cliente === 0 ? (t.sub?.length ? 'Progetto' : 'Promemoria') : '');

/* ── quali task si vedono ───────────────────────────────────────────────────── */
/* «Tutte» = le task del team. Quelle che toccano al cliente si vedono col filtro «A chi tocca: Al cliente»:
   in «Tutte» tutte, in «Solo mie» quelle dei clienti per cui lavori tu. */
const segue = (p, c) => TASK.some((t) => t.chi === p && t.cliente === c); // la persona p lavora per il cliente c
const lavoroPer = (c) => segue(IO, c);
// una task è «di» una persona se la fa lei; quelle del cliente, se lei segue quel cliente (come «Solo mie» con «Al cliente»)
const diPersona = (t, p) => (t.chi === 'C' ? segue(p, t.cliente) : t.chi === p);
// i filtri per persona, cliente e tipo; «salta» ne lascia fuori uno (serve a contare le scelte di quel filtro)
function passaFiltri(t, salta) {
  const F = S.filtri;
  return (salta === 'persone' || !F.persone.length || F.persone.some((p) => diPersona(t, p)))
    && (salta === 'clienti' || !F.clienti.length || F.clienti.includes(t.cliente))
    && (salta === 'tipi' || !F.tipi.length || F.tipi.includes(t.tipo));
}
function taskDellaVista(conFiltri = true, v = S.vista.dafare, fonte = TASK) {
  const F = S.filtri;
  return fonte.filter((t) => {
    if (F.tocca === 'cliente') { if (t.chi !== 'C' || (v === 'mie' && !lavoroPer(t.cliente))) return false; }
    else if (t.chi === 'C' || (v === 'mie' && t.chi !== IO)) return false;
    return !conFiltri || passaFiltri(t);
  });
}
// quanti filtri attivi = quante righe in «Filtri attivi» (come Linear): ogni cliente una riga, collaboratori e tipi una riga
const filtriAttivi = () => { const F = S.filtri; return (F.persone.length ? 1 : 0) + F.clienti.length + (F.tipi.length ? 1 : 0) + (F.tocca === 'cliente' ? 1 : 0); };

function gruppi(lista) {
  const aperte = lista.filter((t) => !t.fatta).sort(ordineVista());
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
  if (S.completate && !sulComputer()) out.push({ k: 'fatte', nome: 'Completate', righe: lista.filter((t) => t.fatta) }); // computer: sono voci del menu laterale
  if (S.archiviate && !sulComputer()) out.push({ k: 'archiviate', nome: 'Archiviate', righe: taskDellaVista(true, S.vista.dafare, ARCHIVIATE).sort(ordineVista()) }); // in fondo, in grigio (Luca 13/12)
  return out.filter((g) => g.righe.length);
}

/* ── disegno ────────────────────────────────────────────────────────────────── */
/* pillola che gira: le scritte stanno una sopra l'altra (così la larghezza non salta) e si vede solo quella scelta;
   al cambio la vecchia sale e sparisce, la nuova arriva da sotto. */
const altraDi = (coppie, k) => coppie.find(([x]) => x !== k);
const nomeDi = (coppie, k) => coppie.find(([x]) => x === k)[1];
const testiPillola = (coppie, scelta) => `<span class="pv-testi">${coppie.map(([k, nome]) => `<span class="pv-testo${k === scelta ? ' vis' : ''}" data-v="${k}"${k === scelta ? '' : ' aria-hidden="true"'}>${esc(nome)}</span>`).join('')}</span>`;
function giraPillola(box, scelta) {
  box.querySelectorAll('.pv-testo').forEach((s) => {
    if (s.dataset.v === scelta) {
      if (s.classList.contains('vis')) return;
      s.classList.remove('via'); s.style.transition = 'none'; void s.offsetWidth; s.style.transition = ''; // riparte da sotto
      s.classList.add('vis'); s.removeAttribute('aria-hidden');
    } else if (s.classList.contains('vis')) { s.classList.replace('vis', 'via'); s.setAttribute('aria-hidden', 'true'); }
  });
}

/* lo switch dei filtri veloci (Luca 13/12: «qui lo switch fallo così, con la Scheda | Roadmap»; prima una pillola che
   girava): le due scelte affiancate nel riquadro di vetro, la lente scorre sotto quella scelta. Le parti seguono la
   lunghezza delle scritte («Da contabilizzare» è lunga), quindi la lente cambia anche larghezza: --x e --w li mette
   posaLente. Nel menu dei tre puntini resta la pillola che gira: lì lo switch non ci sta */
const switchHTML = (coppie, scelta, nome, k = '', classe = '') => `<span class="sw-vista sw-filtro${classe}" role="radiogroup" aria-label="${esc(nome)}"${k ? ` data-k="${k}"` : ''}>${coppie.map(([k, n]) => `<button type="button" role="radio" data-sw="${k}" data-t="${esc(n)}" aria-checked="${k === scelta}">${esc(n)}</button>`).join('')}</span>`;
function posaLente(sw) {
  const b = sw.querySelector('[aria-checked="true"]'); if (!b) return;
  sw.style.setProperty('--x', `${b.offsetLeft}px`); sw.style.setProperty('--w', `${b.offsetWidth}px`);
  if (!sw.dataset.pronta) setTimeout(() => { sw.dataset.pronta = '1'; }, 60); // la prima volta è già al suo posto, senza scorrere
  if (document.fonts?.status === 'loading') document.fonts.ready.then(() => posaLente(sw)); // le misure giuste con Inter
}
function scegliSwitch(sw, scelta) {
  sw.querySelectorAll('[data-sw]').forEach((b) => b.setAttribute('aria-checked', b.dataset.sw === scelta));
  posaLente(sw);
}

/* computer (Luca 14/12: «la barra deve essere contestuale, si deve aggiornare con i pulsanti in base a dove sei»; «deve essere
   una barra contestuale veloce: capiterà 2 volte l'anno di scaricare un PDF»): nella barra solo i comandi veloci della
   sezione. Da fare: come raggruppare (Per data ⇄ Per cliente, la scritta gira come quella della vista), Completate e
   Archiviate col numero (Luca: «mettici anche Completate e Archiviate, solo nella sezione Da fare»; si aprono nel pannello,
   un altro clic lo chiude). Novità: Segna tutte lette. Conti: il periodo (Mese ⇄ Anno). Clienti: niente in più. Il PDF dei
   conti, che serve di rado, sta nell'Account, in Strumenti. Sul telefono restano i tre puntini */
const GRUPPI_BARRA = [['scadenza', 'Per data'], ['cliente', 'Per cliente']];
let elencoAperto = null; // Completate o Archiviate nel pannello: il suo tasto nella barra resta acceso
function disegnaComandiSezione() {
  const box = $('#ba-sezione'), k = S.sez; if (!box) return;
  const tasto = (attr, icona, testo, fine = '') => `<button type="button" class="ba-tasto" ${attr}>${ic(icona, 18)}<span class="ba-testo">${testo}</span>${fine}</button>`;
  if (box.dataset.sez !== k) {
    box.dataset.sez = k;
    box.innerHTML = k === 'dafare' ? tasto('data-ba="gruppo"', 'i-raggruppa', testiPillola(GRUPPI_BARRA, S.gruppo)) + tasto('data-ba="fatte" aria-pressed="false"', 'i-completate', 'Completate', '<span class="ba-n"></span>') + tasto('data-ba="archiviate" aria-pressed="false"', 'i-archivia', 'Archiviate', '<span class="ba-n"></span>')
      : k === 'novita' ? tasto('data-ba="lette" title="Segna tutte come lette"', 'i-spunta-doppia', 'Segna tutte lette')
      : k === 'conti' ? tasto('data-ba="periodo"', 'i-calendario', testiPillola(PERIODI, S.contiPeriodo))
      : '';
  }
  const g = box.querySelector('[data-ba="gruppo"]');
  if (g) { giraPillola(g, S.gruppo); g.title = `Raggruppate ${nomeDi(GRUPPI_BARRA, S.gruppo).toLowerCase()}: clic per raggrupparle ${altraDi(GRUPPI_BARRA, S.gruppo)[1].toLowerCase()}`; } // senza «per per» (controllo finale 14/12)
  if (k === 'dafare') { // quante sono le completate e le archiviate, accanto al nome
    const n = contaSottoViste();
    ['fatte', 'archiviate'].forEach((x) => { const b = box.querySelector(`[data-ba="${x}"]`); b.querySelector('.ba-n').textContent = n[x] || ''; b.title = `${x === 'fatte' ? 'Completate' : 'Archiviate'}: ${n[x] || 'nessuna'}`; });
  }
  const l = box.querySelector('[data-ba="lette"]'); if (l) l.disabled = !daVedere();
  const p = box.querySelector('[data-ba="periodo"]');
  if (p) { giraPillola(p, S.contiPeriodo); p.title = `Periodo: ${nomeDi(PERIODI, S.contiPeriodo).toLowerCase()} · clic per ${altraDi(PERIODI, S.contiPeriodo)[1].toLowerCase()}`; } // senza i due punti ripetuti (controllo finale 14/12)
  segnaElenco();
}
function segnaElenco() { document.querySelectorAll('#ba-sezione [aria-pressed]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ba === elencoAperto))); }
function cliccaComandoSezione(e) {
  const b = e.target.closest('[data-ba]'); if (!b || b.disabled) return;
  const k = b.dataset.ba;
  if (k === 'gruppo') { S.gruppo = altraDi(GRUPPI, S.gruppo)[0]; salva(); giraPillola(b, S.gruppo); renderMorbido(); }
  else if (k === 'fatte' || k === 'archiviate') { if (elencoAperto === k) chiudiFoglio(); else apriElencoPannello(k); }
  else if (k === 'lette') { const prima = NOVITA.filter((n) => n.nuova); prima.forEach((n) => { n.nuova = false; }); renderMorbido(); avviso('Tutte lette', () => { prima.forEach((n) => { n.nuova = true; }); render(); }); }
  else if (k === 'periodo') { S.contiPeriodo = altraDi(PERIODI, S.contiPeriodo)[0]; S.vista.conti = 'questo'; S.contiFiltro = null; giraPillola(b, S.contiPeriodo); $('#viste').dataset.sez = ''; renderMorbido(true); }
}
// computer: se la barra non sta nella parte libera (schermo stretto, pannello aperto), i tasti perdono la scritta e restano
// icona e numero (il suggerimento la dice); la vista e Nuova la tengono
function adattaBarra() {
  const b = $('#barra-azioni');
  if (!b || !sulComputer() || S.barraGiu) return;
  b.classList.remove('stretta');
  const pann = document.body.classList.contains('pannello-aperto') && innerWidth >= 1280 ? Math.min(640, Math.max(464, innerWidth - 900)) : 0;
  b.classList.toggle('stretta', b.offsetWidth > innerWidth - 240 - pann - 48);
}

/* 0e-0f · sotto il titolo: [vista | filtri] */
function disegnaPillola() {
  const sez = S.sez, box = $('#viste'), coppie = vistePer(sez), ora = S.vista[sez];
  if (box.dataset.sez !== sez) {
    box.dataset.sez = sez;
    box.innerHTML = `<div class="pillola-vista"><button type="button" class="pv-nome" id="btn-vista">${testiPillola(coppie, ora)}</button><button type="button" class="btn-filtri" id="btn-filtri" title="Filtri">${ic('i-filtri', 19)}<span class="bf-testo">Filtri</span><span class="n-filtri"></span></button></div>`;
  } else giraPillola(box, ora);
  const altra = altraDi(coppie, ora)[1], b = $('#btn-vista');
  b.setAttribute('aria-label', `${nomeDi(coppie, ora)}: tocca per vedere ${altra}`); b.title = `${sulComputer() ? 'Clic' : 'Tocca'} per vedere: ${altra}`; // sul computer «Clic» (controllo finale 14/12)
  const n = sez === 'dafare' ? filtriAttivi() : filtriAttiviSez(sez), f = $('#btn-filtri');
  f.classList.toggle('attivi', n > 0); f.querySelector('.n-filtri').textContent = n || ''; // come Linear: quanti filtri sono attivi
  f.setAttribute('aria-label', n ? `Filtri: ${n} attiv${n === 1 ? 'o' : 'i'}` : 'Filtri');
}

/* ── computer · passo 3: Da fare come tabella (Figma, pagina «Computer»). Nella riga ci sono anche le colonne del computer
   (cliente, tipo, responsabile, scadenza) e la casella per scegliere più task: sul telefono lo stile le nasconde, così la
   riga resta una sola funzione per tutti e due. ── */
const SCELTE = new Set(); // le task scelte (casella, Maiusc+clic, Ctrl+clic): la barra in basso agisce su tutte
let ancoraScelta = null, taskAperta = null; // la riga da cui parte Maiusc+clic; la task aperta nel pannello (evidenziata)
let ORDINA = { col: 'scadenza', giu: true }; // la colonna che ordina, dentro ogni gruppo; giu = dalla A alla Z, dalla prima scadenza
const COLONNE = [['titolo', 'Task'], ['cliente', 'Cliente'], ['tipo', 'Tipo'], ['chi', 'Responsabile'], ['scadenza', 'Scadenza']];
const celleTabella = (t, q) => {
  const tipo = tipoDi(t);
  return `<span class="tc tc-cliente">${casellaCliente(t.cliente)}<span>${esc(nomeCliente(t))}</span></span>` +
    `<span class="tc tc-tipo">${tipo ? ic(iconaTipo(tipo), 16) + `<span>${esc(tipo)}</span>` : '<span class="muto">—</span>'}</span>` +
    `<span class="tc tc-chi"><span class="lettera${t.chi === 'C' ? ' c' : ''}" data-p="${t.chi}">${t.chi}</span><span>${esc(PERSONE[t.chi] || t.chi)}</span></span>` +
    `<span class="tc tc-scad${q.ritardo ? ' ritardo' : ''}">${q.testo}</span>`;
};
const casellaScelta = (t) => `<button type="button" class="tc-scegli" data-azione="scegli" aria-pressed="${SCELTE.has(t.id)}" aria-label="Scegli: ${esc(t.titolo)}" tabindex="-1"><span class="tc-casella">${ic('i-spunta', 12)}</span></button>`;
function intestazioneHTML() {
  return `<div class="tab-testa"><span class="th-posto" aria-hidden="true"></span>${COLONNE.map(([k, nome]) => {
    const si = ORDINA.col === k;
    return `<button type="button" class="th th-${k}${si ? ' attiva' : ''}${si && !ORDINA.giu ? ' su' : ''}" data-ordina="${k}" aria-label="Ordina per ${nome.toLowerCase()}${si ? (ORDINA.giu ? ', ora dalla prima' : ', ora dall’ultima') : ''}">${nome}${si ? ic('i-giu', 14) : ''}</button>`;
  }).join('')}</div>`;
}
// l'ordine dentro i gruppi: sul computer lo decide la colonna scelta; sul telefono resta quello di sempre (per scadenza)
const confrontaColonna = (a, b) => {
  const k = ORDINA.col;
  let d = k === 'scadenza' ? ordine(a, b)
    : k === 'titolo' ? a.titolo.localeCompare(b.titolo, 'it')
    : k === 'cliente' ? nomeCliente(a).localeCompare(nomeCliente(b), 'it')
    : k === 'tipo' ? (tipoDi(a) || '~').localeCompare(tipoDi(b) || '~', 'it')
    : (PERSONE[a.chi] || '').localeCompare(PERSONE[b.chi] || '', 'it');
  if (!d) d = ordine(a, b);
  return ORDINA.giu ? d : -d;
};
const ordineVista = () => (sulComputer() ? confrontaColonna : ordine);
const segnaAperta = () => document.querySelectorAll('#lista .riga[data-id]').forEach((r) => r.classList.toggle('aperta', taskAperta != null && Number(r.dataset.id) === taskAperta));

function rigaHTML(t, gr = {}) {
  const q = quando(t, gr.inOggi);
  const cli = nomeCliente(t);
  const pezzi = [gr.perCliente ? '' : cli, tipoDi(t)].filter(Boolean);
  if (t.sub?.length) pezzi.push(`${t.sub.filter((s) => s.fatta).length}/${t.sub.length} subtask`);
  if (t.archiviata) pezzi.push('archiviata'); else if (t.fatta) pezzi.push('completata');
  if (gr.perCliente && q.testo === '' && t.g === 0) pezzi.push('oggi');
  const cerchio = ['cerchio', t.fatta && 'fatta', !t.fatta && t.app && 'appuntamento', !t.fatta && t.daClaude && 'claude', !t.fatta && t.chi === 'C' && 'cliente'].filter(Boolean).join(' ');
  const chi = S.vista.dafare === 'tutte' && S.filtri.tocca !== 'cliente' ? `<span class="chi" data-p="${t.chi}" title="${PERSONE[t.chi]}">${t.chi}</span>` : ''; // con «Al cliente» sarebbe sempre C: lo dice già il cerchio giallo
  const nome = `${t.titolo}, ${cli}${q.testo ? (q.ritardo ? ', scaduta ' : ', ') + q.testo : ''}`;
  if (t.archiviata) return `<div class="riga archiviata${t.id === taskAperta ? ' aperta' : ''}" data-id="${t.id}" role="button" tabindex="0" aria-label="${esc(nome)}, archiviata">
    <span class="tc-scegli-posto" aria-hidden="true"></span><span class="cerchio-btn" aria-hidden="true"><span class="cerchio archiviata">${ic('i-archivia', 14)}</span></span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(t.titolo)}</span>${gr.perCliente ? '' : `<span class="cli-inline">${esc(cli)}</span>`}</div>
      <div class="sotto">${esc(pezzi.join(' · '))}</div>
    </div>${chi}${celleTabella(t, q)}
  </div>`;
  return `<div class="riga${t.fatta ? ' chiusa' : ''}${SCELTE.has(t.id) ? ' scelta' : ''}${t.id === taskAperta ? ' aperta' : ''}" data-id="${t.id}" role="button" tabindex="0" aria-label="${esc(nome)}">
    ${casellaScelta(t)}<button type="button" class="cerchio-btn" data-azione="spunta" aria-label="${t.fatta ? 'Riattiva' : 'Completata'}: ${esc(t.titolo)}"><span class="${cerchio}">${ic(!t.fatta && t.app ? 'i-orologio' : 'i-spunta', 14)}</span></button>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(t.titolo)}</span>${gr.perCliente ? '' : `<span class="cli-inline">${esc(cli)}</span>`}${q.testo ? `<span class="quando${q.ritardo ? ' ritardo' : ''}">${q.testo}</span>` : ''}</div>
      <div class="sotto">${esc(pezzi.join(' · '))}</div>
    </div>${chi}${celleTabella(t, q)}
  </div>`;
}

/* computer (Luca 13/12): Completate e Archiviate si aprono dal menu dei tre puntini come elenchi a parte, al
   posto dei gruppi in fondo che si aprivano e chiudevano. sottoVista: null = Da fare, 'fatte' o 'archiviate' */
let sottoVista = null;
const contaSottoViste = () => ({ fatte: taskDellaVista().filter((t) => t.fatta).length, archiviate: taskDellaVista(true, S.vista.dafare, ARCHIVIATE).length });
function disegnaSottoVista() {
  const fatte = sottoVista === 'fatte';
  const righe = fatte ? taskDellaVista().filter((t) => t.fatta).sort((x, y) => (y.fattaG ?? -999) - (x.fattaG ?? -999) || ordineVista()(x, y))
    : taskDellaVista(true, S.vista.dafare, ARCHIVIATE).sort(ordineVista());
  const g = { k: sottoVista, nome: fatte ? 'Completate' : 'Archiviate', righe };
  $('#lista').innerHTML = righe.length
    ? intestazioneHTML() + `<section class="gruppo solo-righe" data-vista="${sottoVista}"><div class="righe">${righe.map((t) => rigaHTML(t, g)).join('')}</div></section>`
    : `<div class="vuoto"><b>${fatte ? 'Nessuna task completata.' : 'Nessuna task archiviata.'}</b>${filtriAttivi() ? 'Con questi filtri.' : ''}</div>`;
}
// computer (Luca 13/12: «Completate e Archiviate fai aprire la scheda laterale, basta titolo e cliente»): l'elenco nel pannello a
// destra, Da fare resta visibile accanto. Il clic apre la task nello stesso pannello; Esc (o Indietro) riporta all'elenco
function apriElencoPannello(k) {
  elencoAperto = k; // il suo tasto nella barra resta acceso finché l'elenco è nel pannello
  const fatte = k === 'fatte';
  const righe = fatte ? taskDellaVista().filter((t) => t.fatta).sort((x, y) => (y.fattaG ?? -999) - (x.fattaG ?? -999) || ordine(x, y))
    : taskDellaVista(true, S.vista.dafare, ARCHIVIATE).sort(ordine);
  const segno = fatte ? `<span class="cerchio fatta">${ic('i-spunta', 14)}</span>` : `<span class="cerchio archiviata">${ic('i-archivia', 14)}</span>`;
  apriFoglio('elenco', `<h2 class="f-titolo">${fatte ? 'Completate' : 'Archiviate'} <span class="el-n">· ${righe.length}</span></h2>` +
    (righe.length ? `<div class="riquadro el-righe">${righe.map((t) => `<button type="button" class="el-riga" data-task="${t.id}">${segno}<span class="el-testo"><b>${esc(t.titolo)}</b><small>${esc(nomeCliente(t))}</small></span></button>`).join('')}</div>`
      : `<p class="el-vuoto">${fatte ? 'Nessuna task completata.' : 'Nessuna task archiviata.'}</p>`), (f) => {
    f.onclick = (e) => { const b = e.target.closest('[data-task]'); const t = b && trova(b.dataset.task); if (!t) return; apriTask(t); tornaAlCliente = () => apriElencoPannello(k); };
  });
}
function apriSottoVista(k) { // di nuovo la stessa = torna a Da fare
  sottoVista = sottoVista === k ? null : k;
  if (strati.includes('menu')) chiudiMenu();
  if (strati.includes('foglio')) chiudiFoglio();
  togliScelte(); scrollTo(0, 0); renderMorbido();
}

function disegnaDaFare() {
  if (sulComputer() && sottoVista) { disegnaSottoVista(); return; }
  const lista = taskDellaVista();
  const gg = gruppi(lista);
  if (!gg.some((g) => g.k !== 'fatte' && g.k !== 'archiviate')) {
    const n = filtriAttivi();
    const testo = !n ? '<b>Niente da fare.</b>Ben fatto!' : S.filtri.tocca === 'cliente' && n === 1 ? '<b>Non aspettiamo niente dai clienti.</b>' : '<b>Nessuna task con questi filtri.</b>';
    $('#lista').innerHTML = `<div class="vuoto">${testo}${n ? '<button type="button" class="testo-crema" data-azione="togli-filtri">Togli i filtri</button>' : ''}</div>` +
      gg.map(gruppoHTML).join('');
    return;
  }
  $('#lista').innerHTML = intestazioneHTML() + gg.map(gruppoHTML).join('');
}
function gruppoHTML(g) {
  const chiuso = S.chiusi[g.k] && !(sulComputer() && S.sez === 'dafare'); // computer: i gruppi di Da fare non si chiudono (Luca 13/12)
  return `<section class="gruppo${chiuso ? ' chiuso' : ''}" data-gruppo="${g.k}">
    <button type="button" class="gruppo-testa${g.ritardo ? ' ritardo' : ''}" aria-expanded="${!chiuso}"><span>${esc(g.nome)}</span><span class="n">· ${g.righe.length}</span>${ic('i-giu', 18).replace('class="icona"', 'class="icona freccia"')}</button>
    <div class="righe">${g.righe.map((t) => rigaHTML(t, g)).join('')}</div>
  </section>`;
}

/* ── 8 · Clienti (Luca 12/12: «facciamo clienti») ──────────────────────────────
   Tutti i clienti in tre gruppi: Tocca a Veniello · Tocca al cliente · Completati (chiuso). La riga è quella di Da fare:
   l'iniziale del cliente (quadrata: le persone sono tonde), il nome, al massimo due cose (tipi di lavoro · stato, regola di
   Luca del 05/12), a destra la prossima scadenza (rossa se passata, scelta di Luca del 06/12), le lettere di chi lo segue
   solo in «Tutti». Niente task ripetute: nella scheda c'è solo quante sono, e il tocco porta a Da fare. */
const GRUPPI_CLIENTI = [['noi', 'Tocca a Veniello'], ['cliente', 'Tocca al cliente'], ['fine', 'Completati']]; // «Completati» e non «Finiti» (Luca 12/12): dentro solo lavori consegnati
const taskDelTeam = (c) => TASK.filter((t) => t.cliente === c && !t.fatta && t.chi !== 'C');
// la prossima scadenza di chi deve muoversi: le nostre task, o quelle del cliente se tocca a lui
function scadenzaDi(c) {
  const s = SCHEDE[c];
  if (s.tocca === 'fine') return null;
  const g = TASK.filter((t) => t.cliente === c && !t.fatta && (s.tocca === 'cliente' ? t.chi === 'C' : t.chi !== 'C') && t.g != null).map((t) => t.g);
  return g.length ? Math.min(...g) : null;
}
const segueIo = (c) => SCHEDE[c].persone.includes(IO);
const contattoTesto = (g) => (g === 0 ? 'oggi' : g === -1 ? 'ieri' : g >= -6 ? `${-g} giorni fa` : dataCorta(g));
const lettereHTML = (persone, classe) => persone.map((p) => `<span class="${classe}" data-p="${p}" title="${esc(PERSONE[p])}">${p}</span>`).join('');
function rigaClienteHTML(c) {
  const s = SCHEDE[c], nome = CLIENTI[c];
  const tipi = [...new Set(s.servizi.map((x) => x.tipo))].join(', '), stato = s.servizi[0]?.stato || 'Nessun servizio'; // lo stato del servizio principale
  const q = quando({ g: scadenzaDi(c) });
  const chi = S.vista.clienti === 'tutti' ? `<span class="chi-gruppo">${lettereHTML(s.persone, 'chi')}</span>` : '';
  const detto = `${nome}: ${tipi}, ${stato.toLowerCase()}${q.testo ? (q.ritardo ? '. In ritardo: ' : '. Prossima scadenza: ') + q.testo : ''}`;
  return `<div class="riga riga-cliente" data-cliente="${c}" role="button" tabindex="0" aria-label="${esc(detto)}">
    <span class="cli-av-posto">${casellaCliente(c)}</span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(nome)}</span>${q.testo ? `<span class="quando${q.ritardo ? ' ritardo' : ''}">${q.testo}</span>` : ''}</div>
      <div class="sotto">${esc(tipi)} · ${esc(stato)}</div>
    </div>${chi}
  </div>`;
}
function disegnaClienti() {
  const ids = Object.keys(SCHEDE).map(Number).filter((c) => (S.vista.clienti === 'tutti' || segueIo(c)) && passaSez('clienti', c));
  if (!ids.length && filtriAttiviSez('clienti')) { $('#lista').innerHTML = `<div class="vuoto"><b>Nessun cliente con questi filtri.</b><button type="button" class="testo-crema" data-azione="togli-filtri">Togli i filtri</button></div>`; return; }
  const ordine = (a, b) => (scadenzaDi(a) ?? 9999) - (scadenzaDi(b) ?? 9999) || SCHEDE[b].contatto - SCHEDE[a].contatto;
  $('#lista').innerHTML = GRUPPI_CLIENTI.map(([k, nome]) => {
    const righe = ids.filter((c) => SCHEDE[c].tocca === k).sort(ordine);
    if (!righe.length) return '';
    const chiuso = S.chiusi['cl-' + k];
    return `<section class="gruppo${chiuso ? ' chiuso' : ''}" data-gruppo="cl-${k}">
      <button type="button" class="gruppo-testa" aria-expanded="${!chiuso}"><span>${nome}</span><span class="n">· ${righe.length}</span>${ic('i-giu', 18).replace('class="icona"', 'class="icona freccia"')}</button>
      <div class="righe">${righe.map(rigaClienteHTML).join('')}</div>
    </section>`;
  }).join('');
}

/* il tasto «modifica» della scheda del cliente (Luca 12/12): il simbolo di Linear (quadrato con la matita) e il menu di
   Google Keep (video di Luca): un tocco scurisce tutto e sopra salgono le pillole con icona e nome; il tasto tiene il suo
   simbolo (Luca 13/12: «usa sempre il solito logo», niente ×).
   Si sceglie cosa modificare: note, servizi, chi lo segue (Luca). Le note, le più usate, vicino al tasto. */
const MODIFICA_CLIENTE = [['persone', 'Chi lo segue', 'i-team'], ['servizi', 'Servizi', 'i-valigetta'], ['note', 'Note', 'i-matita']];
const STATI_SERVIZIO = ['Preventivo da mandare', 'In lavorazione', 'In attesa del cliente', 'Abbonamento', 'Consegnato'];
let tornaAlCliente = null; // aperta una modifica dalla scheda: Indietro e «Fatto» riportano alla scheda
// a chi tocca si legge dai servizi: tutti consegnati = finito; il principale in attesa del cliente = tocca a lui
function aggiornaTocca(c) {
  const sv = SCHEDE[c].servizi;
  SCHEDE[c].tocca = sv.length && sv.every((x) => x.stato === 'Consegnato') ? 'fine' : sv[0]?.stato === 'In attesa del cliente' ? 'cliente' : 'noi';
}
function apriModifica(c, titolo, html, poi) {
  apriFoglio('modifica', `<div class="fm-testa"><button type="button" class="ff-indietro" data-azione="torna" aria-label="Torna alla scheda di ${esc(CLIENTI[c])}" title="Indietro">${ic('i-indietro', 20)}</button><h2 class="f-titolo">${titolo}</h2></div>${html}`, poi);
  tornaAlCliente = () => apriCliente(c);
}
function tornaAllaScheda() { const f = tornaAlCliente; tornaAlCliente = null; f && f(); }

// Note: un testo libero sul cliente (niente telefoni, email o dati personali, regola del gestionale)
function modificaNote(c) {
  apriModifica(c, `Note · ${esc(CLIENTI[c])}`, `
    <textarea class="fm-note" rows="6" placeholder="Cosa sapere di questo cliente" aria-label="Note">${esc(SCHEDE[c].note || '')}</textarea>
    <p class="ff-nota">Niente telefoni, email o dati personali.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva">Salva</button></div>`, (f) => {
    const t = f.querySelector('.fm-note'); t.focus(); t.setSelectionRange(t.value.length, t.value.length);
    f.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.azione;
      if (a === 'torna') tornaAllaScheda();
      else if (a === 'salva') { SCHEDE[c].note = t.value.trim(); tornaAllaScheda(); avviso('Note salvate'); }
    };
  });
}

// Chi lo segue: un tocco mette o toglie una persona (vale subito), almeno una resta
function modificaPersone(c) {
  const righe = () => [IO, ...Object.keys(PERSONE).filter((x) => x !== IO && x !== 'C')].map((p) => {
    const si = SCHEDE[c].persone.includes(p);
    return `<button type="button" class="ff-opz${si ? ' si' : ''}" data-p="${p}" aria-pressed="${si}"><span class="lettera" data-p="${p}">${p}</span><span class="ff-nome">${esc(PERSONE[p])}${p === IO ? '<small> · tu</small>' : ''}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`;
  }).join('');
  apriModifica(c, `Chi segue ${esc(CLIENTI[c])}`, `<div class="riquadro fm-elenco">${righe()}</div><div class="f-piede"><span></span><button type="button" class="pieno" data-azione="torna">Fatto</button></div>`, (f) => {
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.azione === 'torna') { tornaAllaScheda(); return; }
      const p = b.dataset.p; if (!p || b.classList.contains('lettera')) return;
      const l = SCHEDE[c].persone;
      if (l.includes(p)) { if (l.length === 1) { avviso('Almeno una persona deve seguirlo'); return; } l.splice(l.indexOf(p), 1); } else l.push(p);
      navigator.vibrate?.(6); render();
      f.querySelector('.fm-elenco').innerHTML = righe();
    };
  });
}

// Servizi: cambiare lo stato (tocco sullo stato = le scelte sotto) e aggiungerne uno (tipo + nome)
function modificaServizi(c) {
  let aperto = null; // il servizio con le scelte dello stato aperte
  const corpo = () => SCHEDE[c].servizi.map((x, i) => `<div class="fm-servizio">
      <div class="fm-riga">${ic(iconaTipo(x.tipo))}<span class="ff-nome">${esc(x.nome)}</span><button type="button" class="chip fm-stato" data-stato="${i}" aria-expanded="${aperto === i}">${esc(x.stato)}</button></div>
      ${aperto === i ? `<div class="chips fm-scelte">${STATI_SERVIZIO.map((st) => `<button type="button" class="chip${st === x.stato ? ' si' : ''}" data-i="${i}" data-nuovo="${esc(st)}">${esc(st)}</button>`).join('')}</div>` : ''}
    </div>`).join('');
  apriModifica(c, `Servizi · ${esc(CLIENTI[c])}`, `
    <div class="riquadro fm-elenco">${corpo()}</div>
    <div class="f-nome">Aggiungi un servizio</div>
    <div class="chips fm-tipi">${TIPI.map((x) => `<button type="button" class="chip" data-tipo="${esc(x)}">${ic(iconaTipo(x), 18)}${esc(x)}</button>`).join('')}</div>
    <input class="nv-dettagli fm-nome" placeholder="Nome del servizio (es. Sito con prenotazioni)" aria-label="Nome del servizio" autocomplete="off">
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="aggiungi" disabled>Aggiungi</button><button type="button" class="pieno" data-azione="torna">Fatto</button></div>`, (f) => {
    let tipo = null;
    const nomeIn = f.querySelector('.fm-nome'), aggiungi = f.querySelector('[data-azione="aggiungi"]');
    const puoi = () => { aggiungi.disabled = !(tipo && nomeIn.value.trim()); };
    nomeIn.addEventListener('input', puoi);
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (a === 'aggiungi') {
        const nomeNuovo = nomeIn.value.trim();
        SCHEDE[c].servizi.push({ id: `${c}-${Date.now()}`, chiave: nomeNuovo, tipo, nome: nomeNuovo, stato: 'Preventivo da mandare', persone: [...SCHEDE[c].persone], note: [], consegna: null, inizio: 0, richiesto: 0 });
        aggiornaTocca(c); render(); tornaAllaScheda(); avviso('Servizio aggiunto'); return;
      }
      if (b.dataset.stato) { const i = Number(b.dataset.stato); aperto = aperto === i ? null : i; f.querySelector('.fm-elenco').innerHTML = corpo(); return; }
      if (b.dataset.nuovo) {
        SCHEDE[c].servizi[Number(b.dataset.i)].stato = b.dataset.nuovo; aperto = null;
        aggiornaTocca(c); render(); navigator.vibrate?.(6);
        f.querySelector('.fm-elenco').innerHTML = corpo(); return;
      }
      if (b.dataset.tipo) {
        tipo = tipo === b.dataset.tipo ? null : b.dataset.tipo;
        f.querySelectorAll('.fm-tipi .chip').forEach((x) => x.classList.toggle('si', x.dataset.tipo === tipo));
        puoi();
      }
    };
  });
}
const piuAperto = () => $('#foglio').classList.contains('piu-aperto');
function chiudiPiu() {
  const f = $('#foglio');
  f.classList.remove('piu-aperto');
  f.querySelector('.fc-piu-btn')?.setAttribute('aria-expanded', 'false');
  f.querySelectorAll('.fc-piu-menu button').forEach((x) => { x.tabIndex = -1; });
}
// come Google Keep: sopra il tasto salgono le pillole (scheda del cliente e task aperta); il tasto tiene il suo simbolo
function giraPiu(f, b) {
  const si = !f.classList.contains('piu-aperto');
  f.classList.toggle('piu-aperto', si); b.setAttribute('aria-expanded', si);
  f.querySelectorAll('.fc-piu-menu button').forEach((x) => { x.tabIndex = si ? 0 : -1; });
  navigator.vibrate?.(6);
}

/* tappe del cliente oltre alle task, per la Roadmap (dati inventati): g = giorni da oggi, cosa = di che si tratta */
const TAPPE_CLIENTI = { // servizio = di quale servizio è (la sua Roadmap); consegna = il traguardo è la consegna di quel servizio
  1: [{ g: -20, titolo: 'Contratto firmato', cosa: 'Inizio', servizio: '1-0' }, { g: -9, titolo: 'Anteprima r2 mandata', cosa: 'Anteprima · Sito', servizio: '1-0' }, { consegna: '1-0', titolo: 'Consegna del sito', cosa: 'Traguardo' }],
  2: [{ g: -14, titolo: 'Primo carosello pubblicato', cosa: 'Social', servizio: '2-0' }, { g: 3, titolo: 'Riprese dei piatti', cosa: 'Appuntamento', servizio: '2-1' }],
  3: [{ g: -6, titolo: 'Idea del reel approvata', cosa: 'Video IA', servizio: '3-0' }, { consegna: '3-0', titolo: 'Consegna del reel', cosa: 'Traguardo' }],
  4: [{ g: -12, titolo: 'Preventivo accettato', cosa: 'Inizio', servizio: '4-0' }, { g: 9, titolo: 'Riprese in palestra', cosa: 'Appuntamento', servizio: '4-0' }],
  5: [{ g: -30, titolo: 'Abbonamento iniziato', cosa: 'Inizio', servizio: '5-0' }, { g: 19, titolo: "Rinnovo dell'abbonamento", cosa: 'Traguardo', servizio: '5-0' }],
  6: [{ g: -4, titolo: 'Primo contatto', cosa: 'Inizio', servizio: '6-0' }],
  7: [{ g: -15, titolo: 'Logo v1 mandato', cosa: 'Anteprima · Social', servizio: '7-0' }],
  8: [{ g: -3, titolo: 'Bozza della locandina', cosa: 'Anteprima · Social', servizio: '8-0' }],
  9: [{ g: -70, titolo: 'Contratto firmato', cosa: 'Inizio', servizio: '9-0' }, { consegna: '9-0', titolo: 'Sito consegnato', cosa: 'Traguardo' }],
  10: [{ g: -80, titolo: 'Riprese della vendemmia', cosa: 'Appuntamento', servizio: '10-0' }, { consegna: '10-0', titolo: 'Video consegnato', cosa: 'Traguardo' }],
  0: [{ g: -1, titolo: 'Notion tolto: tutto su Drive e nel gestionale', cosa: 'Traguardo' }, { g: 18, titolo: 'Gestionale nuovo per tutto il team', cosa: 'Traguardo' }]
};
const VISTE_CLIENTE = [['scheda', 'Scheda'], ['roadmap', 'Roadmap']];
const dataPassata = (g) => (g === -1 ? 'ieri' : g === 0 ? 'oggi' : g >= -6 ? `${-g} giorni fa` : dataCorta(g));

/* Roadmap del cliente (Luca 12/12, disegno su Figma): prima quello che arriva (il più vicino in cima, rosso se in ritardo),
   poi la riga di oggi, sotto quello che è fatto (il più recente in cima). Dentro le task, di Veniello e del cliente (il
   cerchio come in Da fare; il tocco apre la task), e le tappe: appuntamenti (orologio), traguardi (rombo, come le milestone
   di Linear), anteprime e inizio. Le task con subtask sono obiettivi: sotto hanno «Subtask · 2/3», un tocco apre l'elenco
   (Luca 12/12: chiuse di partenza, niente descrizioni; restano aperte finché non le richiudi). */
const subAperte = new Set();
function roadmapClienteHTML(c, sv = null) { // sv: solo le task (stesso tipo di lavoro) e le tappe di quel servizio
  const servizi = SCHEDE[c]?.servizi || [];
  const voci = [
    ...TASK.filter((t) => t.cliente === c && (!sv || t.tipo === sv.tipo)).map((t) => ({
      // fatta: il giorno in cui è stata fatta (fattaG, 0 = oggi); per quelle dei dati finti, la scadenza se è passata
      g: t.fatta ? (t.fattaG ?? (t.g != null && t.g < 0 ? t.g : 0)) : t.g, ora: t.ora, titolo: t.titolo, id: t.id, fatto: !!t.fatta, sub: t.sub,
      cosa: `${tipoDi(t) || 'Lavoro'} · ${t.chi === 'C' ? 'tocca al cliente' : PERSONE[t.chi]}`,
      classe: t.chi === 'C' ? 'cliente' : t.daClaude ? 'claude' : '', icona: t.app ? 'i-orologio' : ''
    })),
    ...(TAPPE_CLIENTI[c] || []).filter((x) => !sv || (x.servizio || x.consegna) === sv.id).flatMap((x) => {
      if (x.consegna) { // la consegna è quella del servizio: cambiandola nella sua scheda, il traguardo si sposta
        const sx = servizi.find((y) => y.id === x.consegna);
        return sx && sx.consegna != null ? [{ ...x, g: sx.consegna, fatto: sx.stato === 'Consegnato', icona: 'i-traguardo' }] : [];
      }
      return [{ ...x, fatto: x.g < 0, icona: x.cosa === 'Traguardo' ? 'i-traguardo' : x.cosa === 'Appuntamento' ? 'i-orologio' : '' }];
    })
  ];
  const arrivo = voci.filter((v) => !v.fatto).sort((a, b) => (a.g ?? 9999) - (b.g ?? 9999));
  const fatto = voci.filter((v) => v.fatto).sort((a, b) => b.g - a.g);
  const voce = (v) => {
    const q = v.fatto ? { testo: dataPassata(v.g), ritardo: false } : v.g == null ? { testo: 'senza data', ritardo: false } : quando({ g: v.g, ora: v.ora });
    const segno = v.fatto ? `<span class="rm-segno fatto">${ic('i-spunta-doppia', 18)}</span>`
      : v.icona ? `<span class="rm-segno tappa">${ic(v.icona, 18)}</span>`
      : `<span class="rm-segno${v.classe ? ' ' + v.classe : ''}"></span>`;
    const dentro = `${segno}<span class="rm-testo"><span class="rm-data">${q.testo}</span><b>${esc(v.titolo)}</b><small>${esc(v.cosa)}</small></span>`;
    const classe = `rm-voce${q.ritardo ? ' ritardo' : ''}`;
    const riga = v.id != null ? `<button type="button" class="${classe}" data-task="${v.id}">${dentro}</button>` : `<div class="${classe}">${dentro}</div>`;
    let sub = '';
    if (v.sub?.length) {
      const fatte = v.sub.filter((s) => s.fatta).length, aperta = subAperte.has(v.id);
      sub = `<div class="rm-sub${aperta ? ' aperta' : ''}">
        <button type="button" class="rm-sub-btn" data-sub="${v.id}" aria-expanded="${aperta}">${ic('i-avanti', 14)}<span>Subtask · ${fatte}/${v.sub.length}</span></button>
        <div class="rm-sub-elenco"${aperta ? '' : ' hidden'}>${v.sub.map((s) => `<div class="rm-sub-voce${s.fatta ? ' fatta' : ''}">${s.fatta ? `<span class="rm-sub-segno fatto">${ic('i-spunta-doppia', 14)}</span>` : '<span class="rm-sub-segno"></span>'}<span>${esc(s.titolo)}</span></div>`).join('')}</div>
      </div>`;
    }
    return `<div class="rm-item">${riga}${sub}</div>`;
  };
  return `<div class="f-nome">In arrivo · ${arrivo.length}</div>
    ${arrivo.length ? `<div class="rm-elenco">${arrivo.map(voce).join('')}</div>` : '<p class="rm-vuoto">Niente in arrivo.</p>'}
    <div class="rm-oggi"><span>Oggi · ${giornoBreve(OGGI)}</span></div>
    <div class="f-nome">Fatto · ${fatto.length}</div>
    ${fatto.length ? `<div class="rm-elenco rm-fatti">${fatto.map(voce).join('')}</div>` : '<p class="rm-vuoto">Ancora niente.</p>'}`;
}

/* ── 9 · scheda del cliente (foglio dal basso, come la task aperta) ─────────────
   In alto a destra lo switch Scheda | Roadmap (Luca 12/12; disegnato su Figma nello stile del gestionale: riquadro di vetro,
   la scelta piena in crema). Scheda: «In breve» scritto da Claude, note, servizi e i riassunti che portano altrove (Da fare
   filtrata sul cliente, Conti, chi lo segue), in fondo Sito e Drive e il tasto modifica. Roadmap: le tappe del cliente. */
function schedaClienteHTML(c) {
  const s = SCHEDE[c], nome = CLIENTI[c], aperte = taskDelTeam(c), scadute = aperte.filter((t) => t.g != null && t.g < 0).length;
  const classeStato = (x) => (x.stato === 'In attesa del cliente' ? ' cliente' : x.stato === 'Consegnato' ? ' fine' : '');
  const riga = (attr, icona, nomeRiga, valore, classe = '') => `<button type="button" class="fc-riga" ${attr}>${ic(icona)}<span class="ff-nome">${nomeRiga}</span><span class="fc-stato${classe}">${valore}</span>${ic('i-avanti', 18)}</button>`;
  return `
    <div class="riquadro fc-claude"><div class="fc-claude-testa">In breve · scritto da Claude stamattina</div><ul>${s.breve.map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>
    ${s.note ? `<div class="f-nome">Note</div><button type="button" class="riquadro fc-note" data-modifica="note" aria-label="Note: ${esc(s.note)}. Tocca per modificare">${esc(s.note)}</button>` : ''}
    <div class="f-nome">Servizi · ${s.servizi.length}</div>
    ${s.servizi.length ? '' : '<p class="fc-vuoto">Ancora nessun servizio: aggiungilo dal tasto modifica, «Servizi».</p>'}<div class="riquadro fc-servizi"${s.servizi.length ? '' : ' hidden'}>${s.servizi.map((x, i) => riga(`data-servizio="${i}"`, iconaTipo(x.tipo), esc(x.nome), esc(x.stato), classeStato(x))).join('')}</div>
    <div class="riquadro fc-altro">
      ${riga('data-azione="dafare"', 'i-dafare', 'Da fare', aperte.length ? `${aperte.length} apert${aperte.length === 1 ? 'a' : 'e'}${scadute ? ` · ${scadute} in ritardo` : ''}` : 'niente', scadute ? ' ritardo' : '')}
      ${riga('data-azione="conti"', 'i-conti', 'Conti', mancaDi(c) ? `mancano ${euro(mancaDi(c))}` : 'tutto pagato')}
      <div class="fc-riga fc-persone">${ic('i-team')}<span class="ff-nome">Lo seguono</span><span class="fc-lettere">${lettereHTML(s.persone, 'lettera')}</span></div>
    </div>
    <div class="fc-piede">
      <div class="fc-collegamenti" role="group" aria-label="Collegamenti del cliente"><button type="button" data-azione="link" aria-label="Apri il Drive del cliente">${ic('i-drive', 18)}<span>Drive</span></button><button type="button" data-azione="link" aria-label="Apri l’area clienti, dove il cliente ci manda i file sul Drive">${ic('i-nuvola', 18)}<span>Area clienti</span></button></div>
      <div class="fc-piu">
        <div class="fc-piu-menu" role="menu" aria-label="Modifica ${esc(nome)}">${MODIFICA_CLIENTE.map(([k, nomeV, icona]) => `<button type="button" role="menuitem" data-modifica="${k}" tabindex="-1">${ic(icona, 18)}<span>${nomeV}</span></button>`).join('')}</div>
        <button type="button" class="tondo fc-piu-btn" data-azione="piu" aria-label="Modifica ${esc(nome)}" aria-expanded="false"><span class="fc-piu-icone">${ic('i-modifica', 24)}</span></button>
      </div>
    </div>`;
}
/* Veniello Studio (13/12 sera, Luca: «portati avanti»): la scheda del cliente interno. Al posto dei servizi i Progetti, cioè
   gli obiettivi (la task principale con i passi come subtask: la regola dei progetti di Luca del 12/12), con l'anello che si
   riempie come su Linear; poi Da fare e Lo seguono (tutto il team); in fondo il Drive dello studio e il sito. Si apre dal nome
   «Veniello Studio» in una task e da Cerca */
const STUDIO = { persone: ['N', 'L', 'G', 'B', 'E'], sito: 'veniellostudio.it' };
const progettiDi = (c) => TASK.filter((t) => t.cliente === c && t.sub?.length && !t.fatta).sort((x, y) => (x.g ?? 9999) - (y.g ?? 9999));
const anello = (fatte, tutte) => { const giro = 2 * Math.PI * 8.5, pieno = tutte ? (fatte / tutte) * giro : 0; return `<svg class="st-anello" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" class="st-anello-fondo"/><circle cx="12" cy="12" r="8.5" class="st-anello-pieno" stroke-dasharray="${pieno.toFixed(1)} ${giro.toFixed(1)}" transform="rotate(-90 12 12)"/></svg>`; };
function schedaStudioHTML() {
  const progetti = progettiDi(0), aperte = taskDelTeam(0), scadute = aperte.filter((t) => t.g != null && t.g < 0).length;
  const progetto = (t) => {
    const fatte = t.sub.filter((x) => x.fatta).length, q = quando(t);
    return `<button type="button" class="fc-riga st-progetto" data-task="${t.id}">${anello(fatte, t.sub.length)}<span class="ac-testo"><span>${esc(t.titolo)}</span><small>${fatte}/${t.sub.length} subtask · <span class="${q.ritardo ? 'ritardo' : ''}">${t.g == null ? 'senza scadenza' : esc(q.testo)}</span></small></span><span class="lettera" data-p="${t.chi}">${t.chi}</span>${ic('i-avanti', 18)}</button>`;
  };
  return `
    <div class="f-nome">Progetti · ${progetti.length}</div>
    ${progetti.length ? `<div class="riquadro st-progetti">${progetti.map(progetto).join('')}</div>` : '<p class="fc-vuoto">Nessun progetto aperto.</p>'}
    <div class="riquadro fc-altro">
      <button type="button" class="fc-riga" data-azione="dafare">${ic('i-dafare')}<span class="ff-nome">Da fare</span><span class="fc-stato${scadute ? ' ritardo' : ''}">${aperte.length ? `${aperte.length} apert${aperte.length === 1 ? 'a' : 'e'}${scadute ? ` · ${scadute} in ritardo` : ''}` : 'niente'}</span>${ic('i-avanti', 18)}</button>
      <div class="fc-riga fc-persone">${ic('i-team')}<span class="ff-nome">Lo seguono</span><span class="fc-lettere">${lettereHTML(STUDIO.persone, 'lettera')}</span></div>
    </div>
    <div class="fc-piede">
      <div class="fc-collegamenti" role="group" aria-label="Collegamenti dello studio"><button type="button" data-azione="link" aria-label="Apri il Drive dello studio">${ic('i-drive', 18)}<span>Drive</span></button><button type="button" data-azione="link" aria-label="Apri il sito ${STUDIO.sito}">${ic('i-sito', 18)}<span>Sito</span></button></div>
    </div>`;
}
function apriCliente(c, vista = 'scheda') {
  const s = SCHEDE[c], studio = c === 0;
  if (!s && !studio) return;
  const nome = CLIENTI[c];
  const corpoDi = (v) => (v === 'roadmap' ? roadmapClienteHTML(c) : studio ? schedaStudioHTML() : schedaClienteHTML(c));
  const sotto = studio ? `Lo studio · ${STUDIO.persone.length} persone` : [s.citta, `ultimo contatto ${contattoTesto(s.contatto)}`].filter(Boolean).join(' · ');
  apriFoglio(studio ? 'cliente f-studio' : 'cliente', `
    <div class="fc-sopra"><div class="sw-vista" role="tablist" aria-label="Vista di ${esc(nome)}" data-scelta="${vista}">${VISTE_CLIENTE.map(([k, n]) => `<button type="button" role="tab" data-vista="${k}" aria-selected="${k === vista}">${n}</button>`).join('')}</div></div>
    <div class="fc-testa">${casellaCliente(c, true)}<div class="fc-chi-e"><h2 class="ft-titolo">${esc(nome)}</h2><div class="fc-sotto">${esc(sotto)}</div></div></div>
    <div class="fc-corpo">${corpoDi(vista)}</div>`, (f) => {
    f.dataset.cliente = c; delete f.dataset.servizio;
    f.onclick = (e) => {
      // con il menu aperto, un tocco fuori lo chiude e basta
      if (f.classList.contains('piu-aperto') && !e.target.closest('.fc-piu')) { chiudiPiu(); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.vista) { // Scheda | Roadmap: la parte crema scorre sull'altra, il foglio cambia altezza piano
        const sw = b.parentElement, v = b.dataset.vista; if (v === sw.dataset.scelta) return;
        sw.dataset.scelta = v;
        sw.querySelectorAll('button').forEach((x) => x.setAttribute('aria-selected', x === b));
        navigator.vibrate?.(6);
        const corpo = f.querySelector('.fc-corpo');
        altezzaMorbida(f, () => { corpo.innerHTML = corpoDi(v); corpo.classList.remove('entra'); void corpo.offsetWidth; corpo.classList.add('entra'); });
        return;
      }
      if (b.dataset.sub) { // le subtask dell'obiettivo: un tocco le apre o le chiude
        const id = Number(b.dataset.sub), blocco = b.parentElement, aperta = !subAperte.has(id);
        if (aperta) subAperte.add(id); else subAperte.delete(id);
        blocco.classList.toggle('aperta', aperta); b.setAttribute('aria-expanded', aperta);
        blocco.querySelector('.rm-sub-elenco').hidden = !aperta;
        return;
      }
      if (b.dataset.task) { // dalla Roadmap (o dai Progetti dello studio) alla task; Indietro torna dov'era
        const t = trova(b.dataset.task); if (!t) return;
        const v = f.querySelector('.sw-vista')?.dataset.scelta || 'scheda';
        apriTask(t); tornaAlCliente = () => apriCliente(c, v);
        return;
      }
      if (b.dataset.modifica) { // cosa modificare: note, servizi, chi lo segue
        const k = b.dataset.modifica; chiudiPiu();
        if (k === 'note') modificaNote(c); else if (k === 'servizi') modificaServizi(c); else modificaPersone(c);
        return;
      }
      if (b.dataset.servizio) { const x = SCHEDE[c].servizi[Number(b.dataset.servizio)]; if (x) apriServizio(c, x.id); return; } // la scheda del servizio (Luca 13/12, Figma colonna 13)
      const a = b.dataset.azione;
      if (a === 'piu') { giraPiu(f, b); return; } // come Google Keep: sopra il tasto salgono le pillole
      if (a === 'dafare') { // Da fare con il filtro di questo cliente, in «Tutte»: si vedono anche le task degli altri
        S.filtri = filtriVuoti(); S.filtri.clienti = [c]; S.vista.dafare = 'tutte'; S.sez = 'dafare';
        chiudiFoglio(); scrollTo(0, 0); renderMorbido(); return;
      }
      if (a === 'conti') { S.sez = 'conti'; S.contiPeriodo = 'mese'; S.vista.conti = 'questo'; chiudiFoglio(); scrollTo(0, 0); renderMorbido(); return; } // ai Conti (i suoi pagamenti sono in «Da incassare»)
      if (a === 'link') avviso('Nella prova i collegamenti non si aprono');
    };
  });
}

/* ── 9b · scheda del servizio (Luca 13/12: «VAI»; disegno su Figma colonna 13) ─────────────────────────────────────
   Dalla scheda del cliente, toccando un servizio: la scheda del cliente con dentro solo le cose del servizio (deciso il
   05/12). In alto «‹ cliente» (torna alla sua scheda) e lo switch Scheda | Roadmap: la Roadmap del cliente con le sole
   task e tappe di questo servizio. Scheda: stato, consegna, chi lo segue e da fare, che si cambiano con un tocco; i
   pagamenti del servizio (incassati con data, fattura e spunta; da incassare, rossi se in ritardo; il prossimo degli
   abbonamenti); le note come nella task (Luca 13/12: «la nota falla così»); i dettagli; in fondo «Sito» (solo siti e
   landing) e il tasto modifica: Nome e tipo, Pagamenti, Nota, Archivia. La consegna è anche il traguardo della Roadmap. */
const MODIFICA_SERVIZIO = [['nome', 'Nome e tipo', 'i-tipo'], ['sito', 'Sito e anteprima', 'i-sito'], ['nota', 'Nota', 'i-matita'], ['archivia', 'Archivia', 'i-archivia']]; // «Pagamenti» non c'è più: prezzo e rate si cambiano nel riquadro (Figma colonna 14)
const servizioDi = (c, id) => SCHEDE[c]?.servizi.find((x) => x.id === id);
const dataPiena = (g) => { const d = giorno(g); return `${due(d.getDate())}/${due(d.getMonth() + 1)}/${d.getFullYear()}`; };
// i pagamenti di un servizio: le entrate col suo lavoro (o col suo nome prima del «·»), quelli da incassare, gli abbonamenti
function pagamentiServizio(c, x) {
  const suo = (cosa, lavoro) => (lavoro || cosa.split(' · ')[0]) === x.chiave;
  return {
    incassati: [...MOVIMENTI_SCORSO, ...MOVIMENTI].filter((m) => m.tipo === 'entrata' && m.cliente === c && suo(m.cosa, m.lavoro)).sort((a, b) => a.g - b.g),
    daIncassare: PAGAMENTI.filter((p) => p.cliente === c && suo(p.cosa)).sort((a, b) => a.g - b.g),
    programmate: PROGRAMMATE.filter((p) => p.tipo === 'entrata' && p.cliente === c && p.cosa === x.chiave).sort((a, b) => a.g - b.g)
  };
}
const nomePagamento = (cosa) => { const pezzo = cosa.includes(' · ') ? cosa.split(' · ').slice(1).join(' · ') : cosa; return pezzo.charAt(0).toUpperCase() + pezzo.slice(1); };
function schedaServizioHTML(c, x) {
  const { incassati, daIncassare, programmate } = pagamentiServizio(c, x);
  const abbonamento = x.stato === 'Abbonamento' || programmate.length > 0 || !!x.disdetto; // canone e mesi; se no prezzo e rate
  const preso = somma(incassati), rateTot = preso + somma(daIncassare), prezzo = x.prezzo ?? null;
  const aperte = TASK.filter((t) => t.cliente === c && t.tipo === x.tipo && !t.fatta && t.chi !== 'C'), scadute = aperte.filter((t) => t.g != null && t.g < 0).length;
  const consegnaTardi = x.consegna != null && x.consegna < 0 && x.stato !== 'Consegnato';
  const riga = (k, icona, nome, valore, classe = '') => `<button type="button" class="fc-riga" data-sv="${k}">${ic(icona)}<span class="ff-nome">${nome}</span><span class="fc-stato${classe}">${valore}</span>${ic('i-avanti', 18)}</button>`;
  const incassato = (n) => (/rata|quota/i.test(n) ? 'incassata' : 'incassato');
  // i pagamenti (Luca 13/12: «PAGAMENTI», Figma colonna 14): si cambiano qui, non in un foglio a parte con la stessa lista.
  // In cima «Prezzo» (o «Canone»), poi i pagamenti, in fondo «+ Aggiungi una rata» (o «Disdici» / «Riattiva l'abbonamento»)
  const rigaIncassata = (m, nome) => `<button type="button" class="sv-pag" data-mov="${m.id}"><span class="sv-pag-testo"><b>${esc(nome)}</b><small>${incassato(nome)} il ${ggmm(m.g)} · ${m.fattura ? esc(m.fattura) : 'fattura da emettere'}${contanti(m) ? '' : ic(daContabilizzare(m) ? 'i-spunta' : 'i-spunta-doppia', 14)}</small></span><span class="sv-importo">${euroLeggero(m.importo)}</span></button>`;
  const rigaPrezzo = (nome, valore) => `<button type="button" class="sv-pag sv-prezzo" data-sv="prezzo"><span class="sv-pag-testo"><b>${nome}</b></span><span class="sv-importo">${valore}</span>${ic('i-avanti', 18)}</button>`;
  const meseDi = (m) => { const [anno, me] = m.mese || [giorno(m.g).getFullYear(), giorno(m.g).getMonth()]; return `${MESI_LUNGHI[me]} ${anno}`; };
  let pagamenti, titoloPag, avvisoPag = '';
  if (abbonamento) {
    const p = programmate[0];
    pagamenti = [
      rigaPrezzo('Canone', p ? `${euroLeggero(p.importo)} il ${giorno(p.g).getDate()} del mese` : 'disdetto'),
      ...(p ? [`<div class="sv-pag prog"><button type="button" class="sv-spunta" data-spunta="${p.id}" aria-label="Segna ${meseDi({ g: p.g })} come pagato" title="Segna come pagato"></button><button type="button" class="sv-pag-corpo" data-prog="${p.id}"><span class="sv-pag-testo"><b>${meseDi({ g: p.g })}</b><small>il ${ggmm(p.g)} · da spuntare quando arriva</small></span><span class="sv-importo">${euroLeggero(p.importo)}</span></button></div>`] : []),
      ...[...incassati].reverse().map((m) => rigaIncassata(m, meseDi(m))),
      x.disdetto ? `<button type="button" class="sv-pag sv-azione" data-sv="riattiva">${ic('i-abbonamento', 18)}<span>Riattiva l’abbonamento</span></button>` : '<button type="button" class="sv-pag sv-azione rosso" data-sv="disdici"><span>Disdici l’abbonamento</span></button>'
    ];
    titoloPag = p ? `Pagamenti · ${euro(p.importo)} ogni mese` : 'Pagamenti · abbonamento disdetto';
  } else {
    pagamenti = [
      rigaPrezzo('Prezzo', prezzo != null ? euroLeggero(prezzo) : 'da decidere'),
      ...incassati.map((m) => rigaIncassata(m, nomePagamento(m.cosa))),
      ...daIncassare.map((p) => { const n = nomePagamento(p.cosa); let [t, , cl] = quandoPag(p); if (/rata|quota/i.test(n)) t = t.replace(/^scaduto/, 'scaduta'); return `<button type="button" class="sv-pag" data-pag="${p.id}"><span class="sv-pag-testo"><b>${esc(n)}</b><small>${esc(t)}</small></span><span class="sv-importo${cl === 'ritardo' ? ' ritardo' : ''}">${euroLeggero(p.importo)}</span></button>`; }),
      `<button type="button" class="sv-pag sv-azione" data-sv="rata">${ic('i-piu', 18)}<span>Aggiungi una rata</span></button>`
    ];
    titoloPag = prezzo != null ? `Pagamenti · ${euro(preso)} di ${euro(prezzo)}` : 'Pagamenti';
    // le rate devono fare il prezzo: se no, una riga lo dice
    if (prezzo != null && rateTot > 0 && rateTot !== prezzo) avvisoPag = rateTot < prezzo ? `Le rate fanno ${euro(rateTot)}: mancano ${euro(prezzo - rateTot)} da mettere in una rata.` : `Le rate fanno ${euro(rateTot)}: superano il prezzo di ${euro(rateTot - prezzo)}.`;
  }
  const dettagli = [['Acquistato il', x.acquistato != null ? dataPiena(x.acquistato) : ''], ['Da dove arriva', x.arriva || ''], ['Richiesto il', x.richiesto != null ? dataPiena(x.richiesto) : '']].filter(([, v]) => v);
  // la capsula in fondo (Luca 13/12: «se non ha il sito cambia?»): «Sito» se c'è l'indirizzo del sito online, «Anteprima» se
  // c'è il link della bozza, tutte e due se ci sono tutti e due (come Drive · Area clienti del cliente), niente se mancano
  const links = [x.sito && ['Sito', 'i-sito', `Apri il sito ${x.sito}`], x.anteprima && ['Anteprima', 'i-occhio', 'Apri l’anteprima del sito']].filter(Boolean);
  const voci = MODIFICA_SERVIZIO.filter(([k]) => k !== 'sito' || TIPI_SITO.includes(x.tipo) || x.sito || x.anteprima);
  return `
    <div class="riquadro fc-altro sv-dati">
      ${riga('stato', 'i-traguardo', 'Stato', esc(x.stato), x.stato === 'In attesa del cliente' ? ' cliente' : x.stato === 'Consegnato' ? ' fine' : '')}
      ${riga('consegna', 'i-calendario', 'Consegna', x.consegna == null ? 'senza data' : ggmm(x.consegna), consegnaTardi ? ' ritardo' : '')}
      <button type="button" class="fc-riga" data-sv="persone">${ic('i-team')}<span class="ff-nome">Lo seguono</span><span class="fc-lettere">${lettereHTML(x.persone, 'lettera')}</span>${ic('i-avanti', 18)}</button>
      ${riga('dafare', 'i-dafare', 'Da fare', aperte.length ? `${aperte.length} apert${aperte.length === 1 ? 'a' : 'e'}${scadute ? ` · ${scadute} in ritardo` : ''}` : 'niente', scadute ? ' ritardo' : '')}
    </div>
    <div class="f-nome">${titoloPag}</div>
    <div class="riquadro sv-pagamenti">${pagamenti.join('')}</div>
    ${avvisoPag ? `<p class="sv-avviso-pag">${avvisoPag}</p>` : ''}
    ${x.note.length ? `<div class="ft-note"><div class="f-nome">Note · ${x.note.length}</div>${noteTaskHTML(x.note)}</div>` : ''}
    ${dettagli.length ? `<div class="f-nome">Dettagli</div><div class="riquadro ft-righe">${dettagli.map(([k, v]) => `<div class="r"><span>${k}</span><b>${esc(v)}</b></div>`).join('')}</div>` : ''}
    <div class="fc-piede">
      ${links.length ? `<div class="fc-collegamenti" role="group" aria-label="Collegamenti del servizio">${links.map(([nome, icona, etichetta]) => `<button type="button" data-azione="link" aria-label="${esc(etichetta)}">${ic(icona, 18)}<span>${nome}</span></button>`).join('')}</div>` : '<span></span>'}
      <div class="fc-piu">
        <div class="fc-piu-menu" role="menu" aria-label="Modifica ${esc(x.nome)}">${voci.map(([k, nomeV, icona]) => `<button type="button" role="menuitem" data-modifica="${k}" tabindex="-1">${ic(icona, 18)}<span>${nomeV}</span></button>`).join('')}</div>
        <button type="button" class="tondo fc-piu-btn" data-azione="piu" aria-label="Modifica ${esc(x.nome)}" aria-expanded="false"><span class="fc-piu-icone">${ic('i-modifica', 24)}</span></button>
      </div>
    </div>`;
}
function apriServizio(c, id, vista = 'scheda') {
  const x = servizioDi(c, id); if (!x) { apriCliente(c); return; }
  const nomeC = CLIENTI[c];
  const corpoDi = (v) => (v === 'roadmap' ? roadmapClienteHTML(c, x) : schedaServizioHTML(c, x));
  const torna = (v = 'scheda') => () => apriServizio(c, id, v);
  conNote(x, torna(), `Nota · ${esc(x.nome)}`);
  apriFoglio('cliente f-servizio', `
    <div class="fc-sopra"><button type="button" class="sv-torna" data-azione="cliente" aria-label="Torna alla scheda di ${esc(nomeC)}">${ic('i-indietro', 20)}<span>${esc(nomeC)}</span></button><div class="sw-vista" role="tablist" aria-label="Vista di ${esc(x.nome)}" data-scelta="${vista}">${VISTE_CLIENTE.map(([k, n]) => `<button type="button" role="tab" data-vista="${k}" aria-selected="${k === vista}">${n}</button>`).join('')}</div></div>
    <div class="sv-testa"><h2 class="ft-titolo">${esc(x.nome)}</h2><div class="fc-sotto sv-sotto">${ic(iconaTipo(x.tipo), 16)}<span>${esc(x.tipo)}${x.inizio != null ? ` · iniziato il ${ggmm(x.inizio)}` : ''}</span></div></div>
    <div class="fc-corpo">${corpoDi(vista)}</div>`, (f) => {
    f.dataset.cliente = c; f.dataset.servizio = id;
    f.onclick = (e) => {
      if (f.classList.contains('piu-aperto') && !e.target.closest('.fc-piu')) { chiudiPiu(); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.vista) { // come nella scheda del cliente: la lente scorre, il foglio cambia altezza piano
        const sw = b.parentElement, v = b.dataset.vista; if (v === sw.dataset.scelta) return;
        sw.dataset.scelta = v;
        sw.querySelectorAll('button').forEach((y) => y.setAttribute('aria-selected', y === b));
        navigator.vibrate?.(6);
        const corpo = f.querySelector('.fc-corpo');
        altezzaMorbida(f, () => { corpo.innerHTML = corpoDi(v); corpo.classList.remove('entra'); void corpo.offsetWidth; corpo.classList.add('entra'); });
        return;
      }
      if (b.dataset.sub) {
        const sid = Number(b.dataset.sub), blocco = b.parentElement, aperta = !subAperte.has(sid);
        if (aperta) subAperte.add(sid); else subAperte.delete(sid);
        blocco.classList.toggle('aperta', aperta); b.setAttribute('aria-expanded', aperta);
        blocco.querySelector('.rm-sub-elenco').hidden = !aperta;
        return;
      }
      // dalla Roadmap alla task, dai pagamenti al movimento o al pagamento: Indietro torna qui
      if (b.dataset.task) { const t = trova(b.dataset.task); if (t) { apriTask(t); tornaAlCliente = torna('roadmap'); } return; }
      if (b.dataset.mov) { const m = [...MOVIMENTI, ...MOVIMENTI_SCORSO].find((y) => y.id === Number(b.dataset.mov)); if (m) { apriMovimento(m); tornaAlCliente = torna(); } return; }
      if (b.dataset.pag) { const p = PAGAMENTI.find((y) => y.id === Number(b.dataset.pag)); if (p) { apriPagamento(p); tornaAlCliente = torna(); } return; }
      if (b.dataset.spunta) { spuntaMese(c, x, Number(b.dataset.spunta)); return; } // il mese dell'abbonamento: pagato
      if (b.dataset.prog) { const p = PROGRAMMATE.find((y) => y.id === Number(b.dataset.prog)); if (p) { apriProgrammata(p); tornaAlCliente = torna(); } return; }
      if (b.dataset.sv) { rigaServizio(c, x, b.dataset.sv); return; }
      if (b.dataset.modifica) {
        const k = b.dataset.modifica; chiudiPiu();
        if (k === 'nota') scriviNota(x, torna(), `Nota · ${esc(x.nome)}`);
        else if (k === 'nome') nomeServizio(c, x);
        else if (k === 'sito') sitoServizio(c, x);
        else if (k === 'archivia') archiviaServizio(c, x);
        return;
      }
      const a = b.dataset.azione;
      if (a === 'piu') giraPiu(f, b);
      else if (a === 'cliente') apriCliente(c);
      else if (a === 'link') avviso('Nella prova i collegamenti non si aprono');
    };
  });
  tornaAlCliente = () => apriCliente(c); // Indietro del telefono: alla scheda del cliente
}
// la scheda aperta si ridisegna (dopo un «Annulla»), se è ancora quella del servizio
function ridisegnaServizioAperto() {
  const f = $('#foglio');
  if (f.hidden || !f.classList.contains('f-servizio')) return;
  const su = f.scrollTop;
  apriServizio(Number(f.dataset.cliente), f.dataset.servizio, f.querySelector('.sw-vista')?.dataset.scelta || 'scheda');
  f.scrollTop = su;
}
// le righe dei dati: Stato e Lo seguono come le scelte dei filtri, Consegna col calendario di «Riprogramma», Da fare ai filtri
function rigaServizio(c, x, k) {
  const torna = () => apriServizio(c, x.id);
  if (k === 'prezzo') { prezzoServizio(c, x); return; }
  if (k === 'rata') { nuovaRata(c, x); return; }
  if (k === 'disdici') { disdiciAbbonamento(c, x); return; }
  if (k === 'riattiva') { riattivaAbbonamento(c, x); return; }
  if (k === 'dafare') { // Da fare con questo cliente e questo tipo di lavoro, in «Tutte»
    S.filtri = filtriVuoti(); S.filtri.clienti = [c]; S.filtri.tipi = [x.tipo]; S.vista.dafare = 'tutte'; S.sez = 'dafare';
    tornaAlCliente = null; chiudiFoglio(); scrollTo(0, 0); renderMorbido(); return;
  }
  if (k === 'consegna') {
    riprogrammaDi({ g: x.consegna }, torna, (g) => {
      const prima = x.consegna; x.consegna = g; render(); apriServizio(c, x.id);
      avviso(g == null ? 'Consegna senza data' : `Consegna: ${testoScadenza(g).toLowerCase()}`, () => { x.consegna = prima; render(); ridisegnaServizioAperto(); });
    }, { ora: false, titolo: 'Consegna' });
    return;
  }
  if (k === 'stato') {
    const righe = STATI_SERVIZIO.map((st) => `<button type="button" class="ff-opz${st === x.stato ? ' si' : ''}" data-stato="${esc(st)}" aria-pressed="${st === x.stato}"><span class="ff-nome">${esc(st)}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`).join('');
    apriModificaDi(torna, 'Stato', `<div class="riquadro fm-elenco">${righe}</div>`, (f) => {
      f.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.azione === 'torna') { tornaAllaScheda(); return; }
        const st = b.dataset.stato; if (!st) return;
        const prima = x.stato; x.stato = st; aggiornaTocca(c); navigator.vibrate?.(6); render(); tornaAllaScheda();
        if (st !== prima) avviso(`Stato: ${st}`, () => { x.stato = prima; aggiornaTocca(c); render(); ridisegnaServizioAperto(); });
      };
    });
    return;
  }
  if (k === 'persone') { // un tocco mette o toglie una persona (vale subito), almeno una resta
    const righe = () => [IO, ...Object.keys(PERSONE).filter((p) => p !== IO && p !== 'C')].map((p) => {
      const si = x.persone.includes(p);
      return `<button type="button" class="ff-opz${si ? ' si' : ''}" data-p="${p}" aria-pressed="${si}"><span class="lettera" data-p="${p}">${p}</span><span class="ff-nome">${esc(PERSONE[p])}${p === IO ? '<small> · tu</small>' : ''}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`;
    }).join('');
    apriModificaDi(torna, `Chi segue ${esc(x.nome)}`, `<div class="riquadro fm-elenco">${righe()}</div><div class="f-piede"><span></span><button type="button" class="pieno" data-azione="torna">Fatto</button></div>`, (f) => {
      f.onclick = (e) => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.azione === 'torna') { tornaAllaScheda(); return; }
        const p = b.dataset.p; if (!p) return;
        const l = x.persone;
        if (l.includes(p)) { if (l.length === 1) { avviso('Almeno una persona deve seguirlo'); return; } l.splice(l.indexOf(p), 1); } else l.push(p);
        navigator.vibrate?.(6); render();
        f.querySelector('.fm-elenco').innerHTML = righe();
      };
    });
  }
}
// Nome e tipo: il nome e il tipo di lavoro (le scelte come in «Aggiungi un servizio»)
function nomeServizio(c, x) {
  let tipo = x.tipo;
  apriModificaDi(() => apriServizio(c, x.id), 'Nome e tipo', `
    <input class="nv-dettagli fm-nome" value="${esc(x.nome)}" placeholder="Nome del servizio" aria-label="Nome del servizio" autocomplete="off">
    <div class="f-nome">Tipo di lavoro</div>
    <div class="chips fm-tipi">${TIPI.map((t) => `<button type="button" class="chip${t === tipo ? ' si' : ''}" data-tipo="${esc(t)}">${ic(iconaTipo(t), 18)}${esc(t)}</button>`).join('')}</div>
    <p class="ff-nota">Niente telefoni, email o dati personali.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva">Salva</button></div>`, (f) => {
    const nomeIn = f.querySelector('.fm-nome'), salva = f.querySelector('[data-azione="salva"]');
    nomeIn.addEventListener('input', () => { salva.disabled = !nomeIn.value.trim(); });
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (a === 'salva') { x.nome = nomeIn.value.trim() || x.nome; x.tipo = tipo; render(); tornaAllaScheda(); avviso('Servizio aggiornato'); return; }
      if (b.dataset.tipo) { tipo = b.dataset.tipo; f.querySelectorAll('.fm-tipi .chip').forEach((y) => y.classList.toggle('si', y.dataset.tipo === tipo)); }
    };
  });
}
// Sito e anteprima (Luca 13/12: «se non ha il sito cambia?», poi «portati avanti»): l'indirizzo del sito quando è online sul
// suo dominio e il link della bozza da far vedere al cliente. In fondo alla scheda compare quello che c'è
const TIPI_SITO = ['Sito', 'Landing'];
const pulisciLink = (v) => v.trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
function sitoServizio(c, x) {
  const campo = (k, icona, nome, segnaposto, valore) => `<label class="sv-link-riga">${ic(icona, 18)}<span class="sv-link-nome">${nome}</span><input class="sv-link-campo" data-campo="${k}" type="url" inputmode="url" placeholder="${segnaposto}" value="${esc(valore || '')}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="${nome}"><button type="button" class="sv-link-x" data-svuota="${k}" aria-label="Svuota: ${nome}"${valore ? '' : ' hidden'}>${ic('i-chiudi', 14)}</button></label>`;
  apriModificaDi(() => apriServizio(c, x.id), 'Sito e anteprima', `
    <div class="riquadro sv-link">${campo('sito', 'i-sito', 'Sito', `es. ${CLIENTI[c].toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')}.it`, x.sito)}${campo('anteprima', 'i-occhio', 'Anteprima', 'incolla il link', x.anteprima)}</div>
    <p class="sv-nota-campo">Il sito quando è online sul suo dominio; l’anteprima è la bozza da far vedere al cliente. In fondo alla scheda compare quello che c’è.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva">Salva</button></div>`, (f) => {
    const campi = [...f.querySelectorAll('.sv-link-campo')];
    const mostraX = (i) => { f.querySelector(`[data-svuota="${i.dataset.campo}"]`).hidden = !i.value.trim(); };
    campi.forEach((i) => i.addEventListener('input', () => mostraX(i)));
    f.onclick = (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.svuota) { const i = f.querySelector(`[data-campo="${b.dataset.svuota}"]`); i.value = ''; mostraX(i); i.focus(); return; }
      const a = b.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (a !== 'salva') return;
      const prima = { sito: x.sito, anteprima: x.anteprima };
      campi.forEach((i) => { x[i.dataset.campo] = pulisciLink(i.value) || null; });
      if (x.sito === prima.sito && x.anteprima === prima.anteprima) { tornaAllaScheda(); return; }
      render(); tornaAllaScheda();
      const detto = x.sito && x.anteprima ? 'Sito e anteprima salvati' : x.sito ? 'Sito salvato' : x.anteprima ? 'Anteprima salvata' : 'Sito e anteprima tolti';
      avviso(detto, () => { Object.assign(x, prima); render(); ridisegnaServizioAperto(); });
    };
  });
}
// Archivia: chiede conferma; il servizio sparisce dalla scheda del cliente (i pagamenti restano nei Conti), con «Annulla»
function archiviaServizio(c, x) {
  apriModificaDi(() => apriServizio(c, x.id), 'Archivia il servizio?', `
    <p class="sv-avviso">«${esc(x.nome)}» sparisce dalla scheda di ${esc(CLIENTI[c])}. I pagamenti restano nei Conti.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno rosso" data-azione="archivia">Archivia</button></div>`, (f) => {
    f.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (a !== 'archivia') return;
      const l = SCHEDE[c].servizi, i = l.indexOf(x); if (i < 0) return;
      l.splice(i, 1); aggiornaTocca(c); render();
      tornaAlCliente = null; apriCliente(c);
      avviso('Servizio archiviato', () => { l.splice(i, 0, x); aggiornaTocca(c); render(); const fo = $('#foglio'); if (!fo.hidden && fo.classList.contains('f-cliente') && !fo.classList.contains('f-servizio') && Number(fo.dataset.cliente) === c) apriCliente(c); });
    };
  });
}

// ── i pagamenti del servizio (Luca 13/12: «PAGAMENTI», disegno su Figma colonna 14, ok di Luca) ──────────────────────
// la fine del mese (se è oggi, quella del mese dopo): per «Fine mese» delle rate
const fineMese = () => { const g = gDaData(new Date(OGGI.getFullYear(), OGGI.getMonth() + 1, 0)); return g > 0 ? g : gDaData(new Date(OGGI.getFullYear(), OGGI.getMonth() + 2, 0)); };
const giornoLungo = (g) => `${GIORNI_LUNGHI[giorno(g).getDay()]} ${ggmm(g)}`;
// Prezzo (o Canone degli abbonamenti): l'importo grande come nel «+»; Salva vale subito, con «Annulla»
function prezzoServizio(c, x) {
  const p = pagamentiServizio(c, x).programmate[0];
  const canone = x.stato === 'Abbonamento' || !!p || !!x.disdetto;
  if (canone && !p) { avviso('L’abbonamento è disdetto: riattivalo per cambiare il canone'); return; }
  const valore = canone ? p.importo : x.prezzo;
  apriModificaDi(() => apriServizio(c, x.id), `${canone ? 'Canone' : 'Prezzo'} · ${esc(x.nome)}`, `
    <p class="sv-avviso">${canone ? `Quanto paga ${esc(CLIENTI[c])} ogni mese.` : 'Quanto costa in tutto: le rate dovrebbero arrivare qui.'}</p>
    <label class="nv-importo"><input class="sv-importo-campo" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Importo in euro" value="${valore ?? ''}"><span aria-hidden="true">€</span></label>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva">Salva</button></div>`, (f) => {
    const campo = f.querySelector('.sv-importo-campo'), salva = f.querySelector('[data-azione="salva"]');
    const aggiorna = () => { campo.style.width = `${Math.max(1, campo.value.length) + 0.6}ch`; salva.disabled = !importoDa(campo.value); };
    campo.addEventListener('input', aggiorna); aggiorna(); campo.focus();
    f.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (a !== 'salva') return;
      const n = importoDa(campo.value); if (!n) return;
      const obj = canone ? p : x, chiave = canone ? 'importo' : 'prezzo', prima = obj[chiave];
      obj[chiave] = n; render(); tornaAllaScheda();
      avviso(canone ? `Canone: ${euro(n)} al mese` : `Prezzo: ${euro(n)}`, () => { obj[chiave] = prima; render(); ridisegnaServizioAperto(); });
    };
  });
}
// Nuova rata: cosa (acconto, rata col suo numero, saldo), quanto (parte da quello che manca al prezzo), entro quando (fra
// una settimana, fine mese, o un giorno dal calendario). Diventa un pagamento da incassare (anche nei Conti)
function nuovaRata(c, x, b = null) {
  const { incassati, daIncassare } = pagamentiServizio(c, x);
  const nomi = [...incassati, ...daIncassare].map((y) => nomePagamento(y.cosa));
  const numero = nomi.filter((n) => /rata/i.test(n)).length + 1;
  const manca = x.prezzo != null ? x.prezzo - somma(incassati) - somma(daIncassare) : null;
  if (!b) b = { cosa: nomi.length ? 'rata' : 'acconto', importo: manca > 0 ? String(manca) : '', g: fineMese(), quando: 'fine', origine: tornaAlCliente };
  tornaAlCliente = b.origine; // tornando dal calendario, Indietro riporta sempre alla scheda del servizio
  const nomeDi = (k) => (k === 'rata' ? `${numero}ª rata` : k);
  const NomeDi = (k) => { const n = nomeDi(k); return n.charAt(0).toUpperCase() + n.slice(1); };
  const suggerimento = (n) => {
    if (manca == null) return 'Il prezzo non c’è ancora: lo metti dalla riga «Prezzo».';
    if (n > 0 && n > manca) return manca > 0 ? `Con questa le rate superano il prezzo di ${euro(n - manca)}.` : `Le rate fanno già il prezzo: con questa lo superano di ${euro(n)}.`;
    return manca > 0 ? `Mancano ${euro(manca)} al prezzo (${euro(x.prezzo)}).` : `Le rate fanno già il prezzo (${euro(x.prezzo)}).`;
  };
  apriModificaDi(() => apriServizio(c, x.id), `Nuova rata · ${esc(x.nome)}`, `
    <div class="f-nome">Cosa</div>
    <div class="chips sv-cosa">${[['acconto', 'Acconto'], ['rata', 'Rata'], ['saldo', 'Saldo']].map(([k, n]) => `<button type="button" class="chip${b.cosa === k ? ' si' : ''}" data-cosa="${k}" aria-pressed="${b.cosa === k}">${n}</button>`).join('')}</div>
    <p class="sv-nota-campo sv-nome-rata">Si chiamerà «${NomeDi(b.cosa)}»</p>
    <div class="f-nome">Quanto</div>
    <label class="nv-importo"><input class="sv-importo-campo" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Importo in euro" value="${esc(b.importo)}"><span aria-hidden="true">€</span></label>
    <p class="sv-nota-campo sv-manca"></p>
    <div class="f-nome">Entro quando</div>
    <div class="chips sv-quando">${[['settimana', 'Fra 7 giorni'], ['fine', 'Fine mese'], ['scegli', 'Scegli il giorno']].map(([k, n]) => `<button type="button" class="chip${b.quando === k ? ' si' : ''}" data-quando="${k}" aria-pressed="${b.quando === k}">${n}</button>`).join('')}</div>
    <p class="sv-nota-campo sv-giorno">${giornoLungo(b.g)}</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva">Salva</button></div>`, (f) => {
    const campo = f.querySelector('.sv-importo-campo'), salva = f.querySelector('[data-azione="salva"]');
    const aggiorna = () => { b.importo = campo.value; campo.style.width = `${Math.max(1, campo.value.length) + 0.6}ch`; salva.disabled = !importoDa(campo.value); f.querySelector('.sv-manca').textContent = suggerimento(importoDa(campo.value)); };
    campo.addEventListener('input', aggiorna); aggiorna();
    const scegli = (gruppo, bt) => f.querySelectorAll(`${gruppo} .chip`).forEach((y) => { y.classList.toggle('si', y === bt); y.setAttribute('aria-pressed', y === bt); });
    f.onclick = (e) => {
      const bt = e.target.closest('button'); if (!bt) return;
      const a = bt.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (bt.dataset.cosa) { b.cosa = bt.dataset.cosa; scegli('.sv-cosa', bt); f.querySelector('.sv-nome-rata').textContent = `Si chiamerà «${NomeDi(b.cosa)}»`; return; }
      if (bt.dataset.quando) {
        const k = bt.dataset.quando;
        if (k === 'scegli') { // il calendario di «Riprogramma»; scelto il giorno si torna qui, con quello che avevi scritto
          riprogrammaDi({ g: b.g }, () => nuovaRata(c, x, b), (g) => { if (g != null) { b.g = g; b.quando = 'scegli'; } nuovaRata(c, x, b); }, { titolo: 'Entro quando', senzaScadenza: false, ora: false });
          return;
        }
        b.quando = k; b.g = k === 'settimana' ? 7 : fineMese(); scegli('.sv-quando', bt);
        f.querySelector('.sv-giorno').textContent = giornoLungo(b.g);
        return;
      }
      if (a === 'salva') {
        const n = importoDa(campo.value); if (!n) return;
        const p = { id: prossimoId++, cliente: c, cosa: `${x.chiave} · ${nomeDi(b.cosa)}`, tipo: x.tipo, importo: n, g: b.g };
        PAGAMENTI.push(p); navigator.vibrate?.(8); render(); tornaAllaScheda();
        avviso(`${NomeDi(b.cosa)} aggiunt${b.cosa === 'rata' ? 'a' : 'o'}: ${euro(n)}`, () => { PAGAMENTI.splice(PAGAMENTI.indexOf(p), 1); render(); ridisegnaServizioAperto(); });
      }
    };
  });
}
// abbonamenti (deciso il 06/12 per il gestionale vero): il cerchio del mese si spunta quando arriva il pagamento; diventa un
// movimento e il prossimo va allo stesso giorno del mese dopo. Con «Annulla»
function spuntaMese(c, x, id) {
  const p = PROGRAMMATE.find((y) => y.id === id); if (!p) return;
  const d = giorno(p.g), prima = p.g, adesso = new Date();
  const m = { id: prossimoId++, tipo: 'entrata', cliente: c, cosa: `Abbonamento di ${MESI_LUNGHI[d.getMonth()].toLowerCase()}`, importo: p.importo, g: 0, ora: `${due(adesso.getHours())}:${due(adesso.getMinutes())}`, come: 'Bonifico', stato: 'da', lavoro: x.chiave, mese: [d.getFullYear(), d.getMonth()] };
  MOVIMENTI.push(m);
  p.g = gDaData(new Date(d.getFullYear(), d.getMonth() + 1, d.getDate()));
  navigator.vibrate?.(10); render(); ridisegnaServizioAperto();
  avviso(`${MESI_LUNGHI[d.getMonth()]} pagato: ${euro(m.importo)}`, () => { MOVIMENTI.splice(MOVIMENTI.indexOf(m), 1); p.g = prima; render(); ridisegnaServizioAperto(); });
}
// Disdici: chiede conferma; il prossimo mese sparisce (anche dai Conti), i mesi pagati restano. Si può riattivare
function disdiciAbbonamento(c, x) {
  apriModificaDi(() => apriServizio(c, x.id), 'Disdire l’abbonamento?', `
    <p class="sv-avviso">«${esc(x.nome)}» di ${esc(CLIENTI[c])} non si rinnova più: il prossimo mese sparisce anche dai Conti. I mesi già pagati restano.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno rosso" data-azione="disdici">Disdici</button></div>`, (f) => {
    f.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (a !== 'disdici') return;
      const tolte = PROGRAMMATE.filter((p) => p.tipo === 'entrata' && p.cliente === c && p.cosa === x.chiave), statoPrima = x.stato;
      tolte.forEach((p) => PROGRAMMATE.splice(PROGRAMMATE.indexOf(p), 1));
      x.disdetto = { programmate: tolte }; x.stato = 'Consegnato'; aggiornaTocca(c); render(); tornaAllaScheda();
      avviso('Abbonamento disdetto', () => { PROGRAMMATE.push(...tolte); x.disdetto = null; x.stato = statoPrima; aggiornaTocca(c); render(); ridisegnaServizioAperto(); });
    };
  });
}
function riattivaAbbonamento(c, x) {
  const rimesse = x.disdetto?.programmate || [], prima = x.disdetto;
  rimesse.forEach((p) => { while (p.g < 0) { const d = giorno(p.g); p.g = gDaData(new Date(d.getFullYear(), d.getMonth() + 1, d.getDate())); } });
  PROGRAMMATE.push(...rimesse);
  x.disdetto = null; x.stato = 'Abbonamento'; aggiornaTocca(c); render(); ridisegnaServizioAperto();
  avviso('Abbonamento riattivato', () => { rimesse.forEach((p) => PROGRAMMATE.splice(PROGRAMMATE.indexOf(p), 1)); x.disdetto = prima; x.stato = 'Consegnato'; aggiornaTocca(c); render(); ridisegnaServizioAperto(); });
}

/* ── 10 · Novità (13/12 notte, con il via libera di Luca: «fai anche le altre sezioni») ─────────────────
   Il posto unico per le novità (lo hanno tutti i 15 gestionali studiati), come l'Inbox di Linear: gruppi per giorno (Oggi,
   Ieri, Prima), la riga come Da fare. A sinistra chi l'ha fatta: la stella di Claude, la casella del cliente, la lettera
   della persona; il titolo è il cliente, sotto cosa è successo, a destra l'ora. Quelle non lette hanno il pallino blu e
   il titolo più forte; il tocco la segna vista e apre quello di cui parla. Nei tre puntini «Segna tutte come lette». */
const GRUPPI_NOVITA = [['oggi', 'Oggi'], ['ieri', 'Ieri'], ['prima', 'Precedenti']];
const gruppoNovita = (n) => (n.g === 0 ? 'oggi' : n.g === -1 ? 'ieri' : 'prima');
const tempoNovita = (n) => (n.g >= -1 ? n.ora : n.g >= -3 ? `${-n.g} giorni fa` : dataCorta(n.g)); // la regola delle date
function rigaNovitaHTML(n) {
  const av = n.da === 'claude' ? `<span class="nov-claude" title="Claude">${ic('i-scintilla', 16)}</span>`
    : n.da === 'cliente' ? casellaCliente(n.cliente)
    : `<span class="lettera nov-lettera" data-p="${n.da}" title="${esc(PERSONE[n.da])}">${n.da}</span>`;
  const titolo = CLIENTI[n.cliente] ?? 'Veniello Studio';
  return `<div class="riga riga-nov${n.nuova ? ' da-vedere' : ''}" data-nov="${n.id}" role="button" tabindex="0" aria-label="${esc(`${n.nuova ? 'Non letta. ' : ''}${titolo}: ${n.testo}, ${tempoNovita(n)}`)}">
    <span class="cli-av-posto">${av}</span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(titolo)}</span><span class="quando">${esc(tempoNovita(n))}</span></div>
      <div class="nov-testo">${esc(n.testo)}</div>
    </div>${n.nuova ? '<span class="nov-punto" aria-hidden="true"></span>' : ''}
  </div>`;
}
function disegnaNovita() {
  const lista = NOVITA.filter((n) => (S.vista.novita === 'tutte' || n.mia) && passaSez('novita', n)).sort((a, b) => b.g - a.g || b.ora.localeCompare(a.ora));
  if (!lista.length && filtriAttiviSez('novita')) { $('#lista').innerHTML = `<div class="vuoto"><b>Nessuna novità con questi filtri.</b><button type="button" class="testo-crema" data-azione="togli-filtri">Togli i filtri</button></div>`; return; }
  if (!lista.length) { $('#lista').innerHTML = '<div class="vuoto"><b>Niente di nuovo.</b>Qui arrivano le novità del team, dei clienti e di Claude.</div>'; return; }
  $('#lista').innerHTML = GRUPPI_NOVITA.map(([k, nome]) => {
    const righe = lista.filter((n) => gruppoNovita(n) === k);
    if (!righe.length) return '';
    const chiuso = S.chiusi['nv-' + k];
    return `<section class="gruppo${chiuso ? ' chiuso' : ''}" data-gruppo="nv-${k}">
      <button type="button" class="gruppo-testa" aria-expanded="${!chiuso}"><span>${nome}</span><span class="n">· ${righe.length}</span>${ic('i-giu', 18).replace('class="icona"', 'class="icona freccia"')}</button>
      <div class="righe">${righe.map(rigaNovitaHTML).join('')}</div>
    </section>`;
  }).join('');
}
const daVedere = () => NOVITA.some((n) => n.nuova);
function apriNovita(n) {
  if (n.nuova) { n.nuova = false; render(); }
  const a = n.apre || {};
  if (a.task != null) { const t = trova(a.task); if (t) apriTask(t); }
  else if (a.cliente != null) apriCliente(a.cliente);
  else if (a.conti) { S.sez = 'conti'; scrollTo(0, 0); renderMorbido(); }
}

/* ── 11 · Conti (13/12 notte, con il via libera di Luca: «fai anche le altre sezioni») ─────────────────
   Come i Conti del gestionale (PIANO-conti-piu-chiari): in alto le quattro caselle del mese o dell'anno (la pillola), poi
   «Da incassare» nei tre gruppi di sempre (In ritardo, In attesa, Da verificare) con la somma, e i movimenti come l'app
   della banca (nell'anno, i mesi). Sul telefono niente tabella. Il tocco su un pagamento apre la sua scheda: «Incassato»
   come tasto principale, il tasto modifica con Nota e Riprogramma, come la task. Dati inventati ma che tornano: quanto
   manca nella scheda di un cliente è la somma dei suoi pagamenti da incassare. */
const PAGAMENTI = [ // g = la scadenza; verificare = il cliente dice di aver pagato, da controllare in banca
  { id: 1, cliente: 1, cosa: 'Sito con prenotazioni · 2ª rata', tipo: 'Sito', importo: 900, g: -6 },
  { id: 2, cliente: 7, cosa: 'Logo e post', tipo: 'Social', importo: 200, g: -12, note: [{ chi: 'L', testo: 'Sentito il titolare: paga a fine mese.', g: -3 }] },
  { id: 3, cliente: 2, cosa: 'Carosello di gennaio', tipo: 'Social', importo: 250, g: -1, verificare: true },
  { id: 4, cliente: 3, cosa: 'Reel di Natale', tipo: 'Video IA', importo: 350, g: 5 },
  { id: 5, cliente: 4, cosa: 'Spot con riprese · acconto', tipo: 'Video reale', importo: 600, g: 10 }
];
const MOVIMENTI = [ // di questo mese; g = il giorno e ora; come = come è arrivata l'entrata, o la categoria della spesa (con metodo);
  // stato 'da' = da contabilizzare: pagato con la carta ma la banca non l'ha ancora registrato (✓); senza stato = contabilizzato
  // (✓✓); i contanti non passano in banca. lavoro = il servizio del cliente; fattura (entrate) o ricevuta (spese); banca = il
  // nome come arriva dalla banca (Luca 13/12)
  { id: 1, tipo: 'spesa', cosa: 'Pubblicità Instagram', importo: 120, g: 0, ora: '08:15', come: 'Pubblicità', metodo: 'Carta', stato: 'da', ricevuta: true, banca: 'META PLATFORMS IRELAND' },
  { id: 2, tipo: 'entrata', cliente: 5, cosa: 'Abbonamento di dicembre', importo: 150, g: -1, ora: '11:02', come: 'Bonifico', lavoro: 'Post e reel ogni mese', fattura: 'n. 47/2026', banca: 'BONIFICO DA FIORI DI LU' },
  { id: 3, tipo: 'spesa', cosa: 'Strumenti IA', importo: 220, g: -2, ora: '18:30', come: 'Strumenti e abbonamenti', metodo: 'Carta', ricevuta: true, banca: 'ABBONAMENTO STRUMENTI IA' },
  { id: 4, tipo: 'entrata', cliente: 1, cosa: 'Sito con prenotazioni · 1ª rata', importo: 1200, g: -3, ora: '10:15', come: 'Bonifico', lavoro: 'Sito con prenotazioni', fattura: 'n. 46/2026', banca: 'BONIFICO DA HOTEL BELVEDERE SRL' },
  { id: 5, tipo: 'spesa', cosa: 'Hosting dei siti', importo: 60, g: -4, ora: '07:00', come: 'Strumenti e abbonamenti', metodo: 'Carta', ricevuta: true, banca: 'HOSTING WEB' },
  { id: 6, tipo: 'entrata', cliente: 3, cosa: 'Foto del locale', importo: 450, g: -5, ora: '17:40', come: 'Contanti', lavoro: 'Foto del locale' },
  { id: 7, tipo: 'spesa', cliente: 4, cosa: 'Benzina per le riprese', importo: 90, g: -7, ora: '09:42', come: 'Trasferte', metodo: 'Carta', lavoro: 'Spot con riprese', ricevuta: false, banca: 'ENI STATION MONSUMMANO' },
  { id: 8, tipo: 'entrata', cliente: 2, cosa: 'Scheda Google e menu', importo: 800, g: -8, ora: '15:20', come: 'Bonifico', lavoro: 'Scheda Google', fattura: 'n. 45/2026', banca: 'BONIFICO DA PIZZERIA DA GINO' },
  { id: 9, tipo: 'spesa', cosa: 'Microfono nuovo', importo: 150, g: -9, ora: '12:10', come: 'Attrezzatura', metodo: 'Carta', ricevuta: true, banca: 'NEGOZIO ELETTRONICA' },
  { id: 10, tipo: 'entrata', cliente: 9, cosa: 'Saldo del sito vetrina', importo: 850, g: -11, ora: '09:05', come: 'Bonifico', lavoro: 'Sito vetrina', fattura: 'n. 44/2026', banca: 'BONIFICO DA OTTICA LENTI' }
];
const daContabilizzare = (m) => m.stato === 'da';
const contanti = (m) => m.come === 'Contanti' || m.metodo === 'Contanti'; // non passano in banca: niente spunte
/* Programmate (Luca 13/12, come Trade Republic): le entrate e le spese che si ripetono, calcolate dal gestionale (abbonamenti
   dei clienti, spese fisse); grigie con + e − finché non succedono. I pagamenti dei lavori restano in «Da incassare». */
const PROGRAMMATE = [
  { id: 1, tipo: 'entrata', cliente: 1, cosa: 'Report e post ogni mese', importo: 250, g: 7, ogni: 'ogni mese' },
  { id: 2, tipo: 'spesa', cosa: 'Hosting dei siti', importo: 60, g: 22, come: 'Strumenti e abbonamenti', ogni: 'ogni mese' },
  { id: 3, tipo: 'spesa', cosa: 'Strumenti IA', importo: 220, g: 28, come: 'Strumenti e abbonamenti', ogni: 'ogni mese' },
  { id: 4, tipo: 'entrata', cliente: 5, cosa: 'Post e reel ogni mese', importo: 150, g: 30, ogni: 'ogni mese' }
];
// un simbolo per categoria di spesa (legenda dei Conti, Luca 13/12)
const ICONE_CATEGORIA = { 'Strumenti e abbonamenti': 'i-abbonamento', Pubblicità: 'i-megafono', Attrezzatura: 'i-fotocamera', Trasferte: 'i-auto', Collaboratori: 'i-team', Altro: 'i-altro' };
const iconaCategoria = (c) => ICONE_CATEGORIA[c] || 'i-esce';
// i mesi prima di questo [entrate, spese], inventati: con dicembre fanno 38.400 € di entrate e 7.950 € di spese nell'anno
const MESI_FATTI = [[2400, 520], [2650, 580], [2900, 610], [3100, 640], [3300, 700], [3050, 660], [2800, 590], [2200, 480], [3500, 720], [3900, 760], [5150, 1050]];
/* la pillola dei Conti (Luca 13/12): «questo mese ⇄ mese scorso»; nel menu dei tre puntini il periodo «Mese ⇄ Anno», e
   nell'anno la pillola diventa «quest'anno ⇄ anno scorso». Dati di prova del mese scorso (novembre: 5.150 € di entrate e
   1.050 € di spese, come nei mesi dell'anno) e dell'anno scorso, inventati */
const MOVIMENTI_SCORSO = [
  { id: 101, tipo: 'entrata', cliente: 1, cosa: 'Sito con prenotazioni · acconto', importo: 1500, g: -40, ora: '10:20', come: 'Bonifico', lavoro: 'Sito con prenotazioni', fattura: 'n. 38/2026', banca: 'BONIFICO DA HOTEL BELVEDERE SRL' },
  { id: 102, tipo: 'spesa', cosa: 'Hosting dei siti', importo: 60, g: -35, ora: '07:00', come: 'Strumenti e abbonamenti', metodo: 'Carta', ricevuta: true, banca: 'HOSTING WEB' },
  { id: 103, tipo: 'entrata', cliente: 10, cosa: 'Saldo del video della vendemmia', importo: 1200, g: -33, ora: '16:45', come: 'Bonifico', lavoro: 'Video della vendemmia', fattura: 'n. 39/2026', banca: 'BONIFICO DA AGRITURISMO IL POGGIO' },
  { id: 104, tipo: 'spesa', cosa: 'Strumenti IA', importo: 220, g: -32, ora: '18:30', come: 'Strumenti e abbonamenti', metodo: 'Carta', ricevuta: true, banca: 'ABBONAMENTO STRUMENTI IA' },
  { id: 105, tipo: 'entrata', cliente: 5, cosa: 'Abbonamento di novembre', importo: 150, g: -31, ora: '11:00', come: 'Bonifico', lavoro: 'Post e reel ogni mese', fattura: 'n. 40/2026', banca: 'BONIFICO DA FIORI DI LU' },
  { id: 106, tipo: 'spesa', cosa: 'Pubblicità Instagram', importo: 300, g: -28, ora: '09:10', come: 'Pubblicità', metodo: 'Carta', ricevuta: true, banca: 'META PLATFORMS IRELAND' },
  { id: 107, tipo: 'entrata', cliente: 9, cosa: 'Sito vetrina · 1ª rata', importo: 1500, g: -25, ora: '12:30', come: 'Bonifico', lavoro: 'Sito vetrina', fattura: 'n. 41/2026', banca: 'BONIFICO DA OTTICA LENTI' },
  { id: 108, tipo: 'spesa', cosa: 'Treppiede nuovo', importo: 250, g: -22, ora: '15:00', come: 'Attrezzatura', metodo: 'Carta', ricevuta: true, banca: 'NEGOZIO FOTOGRAFIA' },
  { id: 109, tipo: 'spesa', cliente: 10, cosa: 'Benzina per la vendemmia', importo: 90, g: -20, ora: '08:20', come: 'Trasferte', metodo: 'Carta', lavoro: 'Video della vendemmia', ricevuta: true, banca: 'STAZIONE DI SERVIZIO VINCI' },
  { id: 110, tipo: 'entrata', cliente: 2, cosa: 'Carosello di novembre', importo: 800, g: -18, ora: '19:15', come: 'Contanti', fattura: 'n. 42/2026' },
  { id: 111, tipo: 'spesa', cosa: 'Fotografo per le riprese', importo: 130, g: -15, ora: '17:00', come: 'Collaboratori', metodo: 'Bonifico', ricevuta: false, banca: 'BONIFICO A FOTOGRAFO' }
];
const MESI_ANNO_SCORSO = [[1900, 450], [2100, 480], [2300, 500], [2500, 520], [2600, 560], [2400, 540], [2200, 500], [1700, 420], [2800, 600], [3000, 640], [3600, 700], [3900, 800]];
const PERIODI = [['mese', 'Mese'], ['anno', 'Anno']];
const mesePrima = () => (OGGI.getMonth() + 11) % 12;
/* la settimana scritta con le date (Luca 13/12: «scrivi direttamente 2 - 9 settembre, così si capisce meglio», al posto di
   «Settimana del 2 nov»): da lunedì a domenica, «2 – 8 novembre»; un pezzo di settimana a cavallo del mese ha solo i giorni
   del mese che si guarda («1 novembre», «30 novembre»), perché lì ci sono solo i suoi movimenti */
const settimanaDi = (l, g0, g1) => {
  const a = Math.max(l, g0), b = Math.min(l + 6, g1), mese = MESI_LUNGHI[giorno(a).getMonth()].toLowerCase();
  return a === b ? `${giorno(a).getDate()} ${mese}` : `${giorno(a).getDate()} – ${giorno(b).getDate()} ${mese}`;
};
const vistaConti = () => (S.contiPeriodo === 'anno'
  ? [['questo', String(OGGI.getFullYear())], ['scorso', 'Anno scorso']]
  : [['questo', MESI_LUNGHI[OGGI.getMonth()]], ['scorso', 'Mese scorso']]); // «Mese scorso» e non il nome del mese (Luca 13/12); così anche «Anno scorso»
const vistePer = (sez) => (sez === 'conti' ? vistaConti() : VISTE[sez]);
const lunediDi = (g) => g - ((giorno(g).getDay() + 6) % 7); // il lunedì della settimana di quel giorno
const GRUPPI_INCASSO = [['ritardo', 'In ritardo'], ['attesa', 'In attesa'], ['verificare', 'Da verificare']];
// i movimenti per settimana, da lunedì a domenica (Luca 13/12: «il punto della situazione lo facciamo ogni fine settimana»):
// niente gruppi Oggi e Ieri, il giorno lo dice già la riga a destra
const GRUPPI_MOVIMENTI = [['settimana', 'Questa settimana'], ['scorsa', 'Settimana scorsa'], ['prima', 'Precedenti']];
const somma = (l) => l.reduce((t, x) => t + x.importo, 0);
const mancaDi = (c) => somma(PAGAMENTI.filter((p) => p.cliente === c));
const statoPagamento = (p) => (p.verificare ? 'verificare' : p.g < 0 ? 'ritardo' : 'attesa');
const conSegno = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + euro(Math.abs(n));
// nelle righe dei Conti il € più piccolo e più chiaro, attaccato alle cifre (Luca 13/12): si legge il numero, il simbolo c'è ma non pesa
const euroLeggero = (n) => euro(n).replace(/ €$/, '<span class="valuta"> €</span>');
const giornoMov = (g) => (g === 0 ? 'oggi' : g === -1 ? 'ieri' : giornoBreve(giorno(g)));
const gruppoMov = (m) => { const lunedi = -((OGGI.getDay() + 6) % 7); return m.g >= lunedi ? 'settimana' : m.g >= lunedi - 7 ? 'scorsa' : 'prima'; };
function scadenzaPag(p) { // la regola delle date: a parole fino a 3 giorni, poi gg/mm/aa
  if (p.verificare) return 'dicono di aver pagato';
  if (p.g < 0) return p.g >= -3 ? `scaduto ${p.g === -1 ? 'ieri' : `${-p.g} giorni fa`}` : `scaduto il ${dataCorta(p.g)}`;
  return p.g === 0 ? 'scade oggi' : p.g === 1 ? 'scade domani' : p.g <= 3 ? `scade fra ${p.g} giorni` : `scade il ${dataCorta(p.g)}`;
}
// il confronto del P/L con la media mensile (Luca 13/12: «lo metterei in relazione alla media dell'intero mese»): la media dei mesi
// già chiusi dell'anno; nella vista dell'anno, la media al mese
const mediaMensile = () => { const m = MESI_FATTI.slice(0, OGGI.getMonth()); return m.length ? Math.round(m.reduce((t, x) => t + x[0] - x[1], 0) / m.length) : 0; };
function numeriConti() {
  const anno = S.contiPeriodo === 'anno', scorso = S.vista.conti === 'scorso';
  const tot = (l, tipo) => somma(l.filter((m) => m.tipo === tipo));
  let e, s;
  if (anno && scorso) { e = MESI_ANNO_SCORSO.reduce((t, m) => t + m[0], 0); s = MESI_ANNO_SCORSO.reduce((t, m) => t + m[1], 0); }
  else if (anno) { const prima = MESI_FATTI.slice(0, OGGI.getMonth()); e = tot(MOVIMENTI, 'entrata') + prima.reduce((t, m) => t + m[0], 0); s = tot(MOVIMENTI, 'spesa') + prima.reduce((t, m) => t + m[1], 0); }
  else { const l = scorso ? MOVIMENTI_SCORSO : MOVIMENTI; e = tot(l, 'entrata'); s = tot(l, 'spesa'); }
  return { entrate: e, spese: s, crediti: somma(PAGAMENTI), pl: e - s };
}
// l'andamento del P/L (Luca 13/12): giorno per giorno nel mese (dal primo a oggi, o tutto il mese scorso), mese per mese
// nell'anno; una linea sottile, verde se si va sopra la media, rossa se sotto; niente numeri
function puntiPL() {
  const anno = S.contiPeriodo === 'anno', scorso = S.vista.conti === 'scorso';
  let c = 0;
  if (anno) {
    const dic = [somma(MOVIMENTI.filter((m) => m.tipo === 'entrata')), somma(MOVIMENTI.filter((m) => m.tipo === 'spesa'))];
    const mesi = scorso ? MESI_ANNO_SCORSO : [...MESI_FATTI.slice(0, OGGI.getMonth()), dic];
    return [0, ...mesi.map(([e, s]) => (c += e - s))];
  }
  const lista = scorso ? MOVIMENTI_SCORSO : MOVIMENTI;
  const g0 = gDaData(new Date(OGGI.getFullYear(), OGGI.getMonth() - (scorso ? 1 : 0), 1));
  const g1 = scorso ? gDaData(new Date(OGGI.getFullYear(), OGGI.getMonth(), 0)) : 0;
  const punti = [0];
  for (let g = g0; g <= g1; g++) {
    lista.filter((m) => m.g === g).forEach((m) => { c += m.tipo === 'entrata' ? m.importo : -m.importo; });
    punti.push(c);
  }
  return punti;
}
function lineaPL(punti, sopra) {
  const w = 120, hh = 44, min = Math.min(0, ...punti), max = Math.max(0, ...punti), spazio = max - min || 1;
  const xy = punti.map((v, i) => `${(i / Math.max(1, punti.length - 1) * w).toFixed(1)},${(hh - 3 - (v - min) / spazio * (hh - 6)).toFixed(1)}`).join(' ');
  return `<svg class="linea-pl${sopra ? '' : ' sotto'}" viewBox="0 0 ${w} ${hh}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${xy}"/></svg>`;
}
const frecciaGruppo = () => ic('i-giu', 18).replace('class="icona"', 'class="icona freccia"');
function gruppoContiHTML(k, nome, righe, rigaHTML, extra = '', rosso = false) {
  const chiuso = S.chiusi[k];
  return `<section class="gruppo${chiuso ? ' chiuso' : ''}" data-gruppo="${k}">
    <button type="button" class="gruppo-testa${rosso ? ' ritardo' : ''}" aria-expanded="${!chiuso}"><span>${nome}</span><span class="n">· ${righe.length}${extra}</span>${frecciaGruppo()}</button>
    <div class="righe">${righe.map(rigaHTML).join('')}</div>
  </section>`;
}
// a destra, sotto l'importo, il giorno con il suo simbolo (legenda dei Conti): ✓✓ contabilizzato, ✓ da contabilizzare, orologio, «?»
const statoHTML = (testo, icona, classe = '') => `<span class="stato${classe ? ' ' + classe : ''}">${esc(testo)}${icona ? ic(icona, 15) : ''}</span>`;
const giornoCorto = (g) => (g === 0 ? 'oggi' : g === -1 ? 'ieri' : `${giorno(g).getDate()} ${MESI[giorno(g).getMonth()]}`);
// nelle righe dei Conti la data senza l'anno, gg/mm (Luca 13/12: il testo era lungo; solo in questa sezione)
const ggmm = (g) => { const d = giorno(g); return `${due(d.getDate())}/${due(d.getMonth() + 1)}`; };
const quandoProg = (g, lunga) => (g === 0 ? 'oggi' : g === 1 ? 'domani' : g <= 3 ? `fra ${g} giorni` : lunga ? dataCorta(g) : ggmm(g));
function quandoPag(p) { // [testo, simbolo, classe]
  if (p.verificare) return ['dicono di aver pagato', 'i-domanda', ''];
  if (p.g < 0) return [p.g >= -3 ? `scaduto ${p.g === -1 ? 'ieri' : `${-p.g} giorni fa`}` : `scaduto il ${ggmm(p.g)}`, 'i-orologio', 'ritardo'];
  return [quandoProg(p.g), 'i-orologio', ''];
}
function rigaPagamentoHTML(p) {
  const [t, icona, cl] = quandoPag(p), nome = CLIENTI[p.cliente];
  return `<div class="riga riga-conto" data-pag="${p.id}" role="button" tabindex="0" aria-label="${esc(`${nome}, ${p.cosa}: ${euro(p.importo)}, ${scadenzaPag(p)}`)}">
    <span class="cli-av-posto">${casellaCliente(p.cliente)}</span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(nome)}</span><span class="importo${cl ? ' ritardo' : ''}">${euroLeggero(p.importo)}</span></div>
      <div class="linea2"><span class="sotto">${esc(p.cosa)}</span>${statoHTML(t, icona)}</div> <!-- «scaduto il…» grigio come le altre date (Luca 13/12: troppo colorata); rosso solo l'importo -->
    </div>
  </div>`;
}
function rigaMovimentoHTML(m) {
  const entrata = m.tipo === 'entrata', cli = m.cliente != null ? CLIENTI[m.cliente] : '', da = daContabilizzare(m), cash = contanti(m);
  const av = entrata && m.cliente != null ? casellaCliente(m.cliente) : `<span class="mov-ic">${ic(entrata ? 'i-entra' : iconaCategoria(m.come), 16)}</span>`;
  const sotto = (entrata ? [cli, m.come] : [m.come, m.metodo, cli]).filter(Boolean).join(' · ');
  return `<div class="riga riga-conto" data-mov="${m.id}" role="button" tabindex="0" aria-label="${esc(`${entrata ? 'Entrata' : 'Spesa'}: ${m.cosa}, ${euro(m.importo)}, ${giornoMov(m.g)}, ${cash ? 'contanti' : da ? 'da contabilizzare' : 'contabilizzato'}`)}">
    <span class="cli-av-posto">${av}</span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(m.cosa)}</span><span class="importo">${entrata ? '+' : ''}${euroLeggero(m.importo)}</span></div>
      <div class="linea2"><span class="sotto">${esc(sotto)}</span>${statoHTML(giornoCorto(m.g), cash ? '' : da ? 'i-spunta' : 'i-spunta-doppia')}</div>
    </div>
  </div>`;
}
function rigaProgrammataHTML(p) {
  const entrata = p.tipo === 'entrata', cli = p.cliente != null ? CLIENTI[p.cliente] : '';
  const av = entrata && p.cliente != null ? casellaCliente(p.cliente) : `<span class="mov-ic">${ic(entrata ? 'i-entra' : iconaCategoria(p.come), 16)}</span>`;
  const sotto = [entrata ? cli : p.come, p.ogni].filter(Boolean).join(' · ');
  return `<div class="riga riga-conto prog" data-prog="${p.id}" role="button" tabindex="0" aria-label="${esc(`Programmata: ${p.cosa}, ${entrata ? 'entrata' : 'spesa'} di ${euro(p.importo)}, ${quandoProg(p.g)}`)}">
    <span class="cli-av-posto">${av}</span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${esc(p.cosa)}</span><span class="importo">${entrata ? '+' : '−'}${euroLeggero(p.importo)}</span></div>
      <div class="linea2"><span class="sotto">${esc(sotto)}</span>${statoHTML(quandoProg(p.g), 'i-orologio')}</div>
    </div>
  </div>`;
}
function rigaMeseHTML(i, e, s, attuale) {
  return `<div class="riga riga-conto riga-mese${attuale ? '' : ' ferma'}"${attuale ? ` data-mese-conti="1" role="button" tabindex="0" aria-label="${MESI_LUNGHI[i]}: apri i movimenti del mese"` : ''}>
    <span class="cli-av-posto"><span class="mov-ic">${ic('i-calendario', 16)}</span></span>
    <div class="corpo">
      <div class="linea1"><span class="titolo">${MESI_LUNGHI[i]}</span><span class="importo">${(e - s > 0 ? '+' : e - s < 0 ? '−' : '') + euroLeggero(Math.abs(e - s))}</span></div>
      <div class="sotto">Entrate ${euro(e)} · Spese ${euro(s)}</div>
    </div>
  </div>`;
}
function disegnaConti() {
  const anno = S.contiPeriodo === 'anno', scorso = S.vista.conti === 'scorso', N = numeriConti();
  const media = mediaMensile(), diff = media ? Math.round((N.pl - media) / Math.abs(media) * 100) : 0;
  // la frase corta (Luca 13/12: «accorciamo la frase sotto»)
  const confronto = anno ? `Media: ${conSegno(Math.round(N.pl / (scorso ? 12 : OGGI.getMonth() + 1)))} al mese`
    : media ? `${diff >= 0 ? '↑' : '↓'} ${Math.abs(diff)}% sulla media` : '';
  const sopra = anno ? N.pl >= 0 : diff >= 0;
  const tasto = (k, nome, icona, v) => `<button type="button" class="casella-tasto" data-filtro-conti="${k}" aria-pressed="${S.contiFiltro === k}" aria-label="${nome}: ${euro(v)}. Tocca per vedere solo ${nome.toLowerCase()}"><span class="ct-testa">${ic(icona, 17)}<span>${nome}</span>${ic('i-avanti', 14)}</span><b>${euro(v)}</b></button>`;
  let html = `<div class="conti-riassunto">
    <div class="conti-due">${tasto('entrata', 'Entrate', 'i-entra', N.entrate)}${tasto('spesa', 'Spese', 'i-esce', N.spese)}</div>
    <div class="casella casella-pl"><div class="pl-testo"><small>P/L</small><b>${conSegno(N.pl)}</b><span class="confronto">${confronto}</span></div><span class="pl-grafico"><span class="pl-riga" aria-hidden="true"></span>${lineaPL(puntiPL(), sopra)}</span></div>
  </div>`;
  const conFiltri = filtriAttiviSez('conti') > 0, pagF = PAGAMENTI.filter((p) => passaSez('conti', p, 'pag'));
  if (!scorso && (pagF.length || !conFiltri)) html += `<h2 class="conti-titolo">Da incassare<span>${euro(somma(pagF))}</span></h2>`;
  if (!scorso && (pagF.length || !conFiltri)) html += pagF.length ? GRUPPI_INCASSO.map(([k, nome]) => {
    const righe = pagF.filter((p) => statoPagamento(p) === k).sort((a, b) => a.g - b.g);
    return righe.length ? gruppoContiHTML('ct-' + k, nome, righe, rigaPagamentoHTML, ` · ${euro(somma(righe))}`, k === 'ritardo') : '';
  }).join('') : '<p class="conti-vuoto">Tutto incassato.</p>';
  if (anno) {
    const e = somma(MOVIMENTI.filter((m) => m.tipo === 'entrata')), s = somma(MOVIMENTI.filter((m) => m.tipo === 'spesa'));
    const mesi = scorso ? MESI_ANNO_SCORSO.map(([me, ms], i) => [i, me, ms, false]).reverse()
      : [[OGGI.getMonth(), e, s, true], ...MESI_FATTI.slice(0, OGGI.getMonth()).map(([me, ms], i) => [i, me, ms, false]).reverse()];
    html += `<h2 class="conti-titolo">Mesi<span>${OGGI.getFullYear() - (scorso ? 1 : 0)}</span></h2><div class="righe">${mesi.map((x) => rigaMeseHTML(...x)).join('')}</div>`;
  } else {
    const solo = S.contiFiltro, tipoOk = (x) => !solo || x.tipo === solo;
    html += `<h2 class="conti-titolo" id="conti-movimenti">Movimenti<span>${MESI_LUNGHI[scorso ? mesePrima() : OGGI.getMonth()]}${solo ? ` · solo le ${solo === 'entrata' ? 'entrate' : 'spese'}` : ''}</span></h2>`;
    const prog = PROGRAMMATE.filter((p) => p.g >= 0 && p.g <= 30 && tipoOk(p) && passaSez('conti', p, 'prog')).sort((a, b) => a.g - b.g);
    if (prog.length && !scorso) html += gruppoContiHTML('mv-prog', 'Programmate', prog, rigaProgrammataHTML, ' · prossimi 30 giorni');
    const lista = (scorso ? MOVIMENTI_SCORSO : MOVIMENTI).filter((m) => tipoOk(m) && passaSez('conti', m, 'mov')).sort((a, b) => b.g - a.g);
    if (scorso) { // il mese scorso: una settimana per gruppo, da lunedì, scritta con le date («2 – 8 novembre»)
      const settimane = [...new Set(lista.map((m) => lunediDi(m.g)))].sort((a, b) => b - a);
      const g0 = gDaData(new Date(OGGI.getFullYear(), OGGI.getMonth() - 1, 1)), g1 = gDaData(new Date(OGGI.getFullYear(), OGGI.getMonth(), 0));
      html += settimane.map((l) => gruppoContiHTML('ms-' + l, settimanaDi(l, g0, g1), lista.filter((m) => lunediDi(m.g) === l), rigaMovimentoHTML)).join('') || '<p class="conti-vuoto">Nessun movimento.</p>';
    } else html += lista.length ? GRUPPI_MOVIMENTI.map(([k, nome]) => {
      const righe = lista.filter((m) => gruppoMov(m) === k);
      return righe.length ? gruppoContiHTML('mv-' + k, nome, righe, rigaMovimentoHTML) : '';
    }).join('') : `<p class="conti-vuoto">${conFiltri ? 'Nessun movimento con questi filtri.' : 'Ancora nessun movimento questo mese.'}</p>`;
  }
  $('#lista').innerHTML = html;
}
function filtraConti(e) {
  const b = e.target.closest('[data-filtro-conti]'); if (!b) return false;
  const k = b.dataset.filtroConti;
  S.contiFiltro = S.contiFiltro === k ? null : k;
  if (S.contiPeriodo === 'anno') { S.contiPeriodo = 'mese'; S.vista.conti = 'questo'; $('#viste').dataset.sez = ''; disegnaPillola(); }
  navigator.vibrate?.(6); render();
  if (S.contiFiltro) $('#conti-movimenti')?.scrollIntoView({ block: 'start', behavior: piano.matches ? 'auto' : 'smooth' });
  return true;
}
function apriRigaConti(e) {
  const r = e.target.closest('[data-pag], [data-mov], [data-prog], [data-mese-conti]'); if (!r) return false;
  if (r.dataset.pag) { const p = PAGAMENTI.find((x) => x.id === Number(r.dataset.pag)); if (p) apriPagamento(p); }
  else if (r.dataset.mov) { const m = [...MOVIMENTI, ...MOVIMENTI_SCORSO].find((x) => x.id === Number(r.dataset.mov)); if (m) apriMovimento(m); }
  else if (r.dataset.prog) { const p = PROGRAMMATE.find((x) => x.id === Number(r.dataset.prog)); if (p) apriProgrammata(p); }
  else { S.contiPeriodo = 'mese'; S.vista.conti = 'questo'; $('#viste').dataset.sez = ''; disegnaPillola(); renderMorbido(true); }
  return true;
}

// la scheda di un pagamento: come la task aperta
const MODIFICA_PAGAMENTO = [['nota', 'Nota', 'i-matita'], ['riprogramma', 'Riprogramma', 'i-riprogramma']];
function apriPagamento(p) {
  conNote(p, () => apriPagamento(p), `Nota · ${esc(p.cosa)}`);
  const st = statoPagamento(p);
  apriFoglio('pagamento', `
    <div class="ft-testa"><button type="button" class="ft-cliente" data-azione="cliente">${esc(CLIENTI[p.cliente])} · ${esc(p.tipo)} <span aria-hidden="true">›</span></button></div>
    <h2 class="ft-titolo">${esc(p.cosa)}</h2>
    <div class="riquadro ft-righe">
      <div class="r"><span>Importo</span><b>${euro(p.importo)}</b></div>
      <div class="r"><span>Scadenza</span><b class="${st === 'ritardo' ? 'ritardo' : ''}">${esc(scadenzaPag(p))}</b></div>
      <div class="r"><span>Stato</span><b>${nomeDi(GRUPPI_INCASSO, st)}</b></div>
    </div>
    ${p.note?.length ? `<div class="ft-note"><div class="f-nome">Note · ${p.note.length}</div>${noteTaskHTML(p.note)}</div>` : ''}
    <div class="ft-piede">
      <button type="button" class="ft-completa" data-azione="incassato">Incassato</button>
      <div class="fc-piu ft-piu">
        <div class="fc-piu-menu" role="menu" aria-label="Modifica il pagamento">${MODIFICA_PAGAMENTO.map(([k, nome, icona]) => `<button type="button" role="menuitem" data-modifica="${k}" tabindex="-1">${ic(icona, 18)}<span>${nome}</span></button>`).join('')}</div>
        <button type="button" class="tondo fc-piu-btn" data-azione="piu" aria-label="Modifica il pagamento" aria-expanded="false"><span class="fc-piu-icone">${ic('i-modifica', 22)}</span></button>
      </div>
    </div>`, (f) => {
    f.onclick = (e) => {
      if (f.classList.contains('piu-aperto') && !e.target.closest('.fc-piu')) { chiudiPiu(); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.modifica) {
        chiudiPiu();
        if (b.dataset.modifica === 'nota') scriviNota(p, () => apriPagamento(p), `Nota · ${esc(p.cosa)}`);
        else riprogrammaDi(p, () => apriPagamento(p), (g) => spostaScadenza(p, g), { senzaScadenza: false, ora: false });
        return;
      }
      const a = b.dataset.azione;
      if (a === 'piu') giraPiu(f, b);
      else if (a === 'incassato') incassa(p);
      else if (a === 'cliente') apriCliente(p.cliente);
    };
  });
}
function incassa(p) {
  const i = PAGAMENTI.indexOf(p); if (i < 0) return;
  PAGAMENTI.splice(i, 1);
  const adesso = new Date(), ora = `${due(adesso.getHours())}:${due(adesso.getMinutes())}`;
  const m = { id: prossimoId++, tipo: 'entrata', cliente: p.cliente, cosa: p.cosa, importo: p.importo, g: 0, ora, come: 'Bonifico', stato: 'da', lavoro: p.cosa.split(' · ')[0] };
  MOVIMENTI.push(m);
  if (tornaAlCliente) tornaAllaScheda(); else chiudiFoglio();
  navigator.vibrate?.(10); render();
  avviso(`Incassati ${euro(p.importo)}`, () => { MOVIMENTI.splice(MOVIMENTI.indexOf(m), 1); PAGAMENTI.splice(i, 0, p); render(); });
}
function spostaScadenza(p, g) {
  const prima = p.g;
  p.g = g; delete p.verificare;
  if (tornaAlCliente) tornaAllaScheda(); else chiudiFoglio();
  render();
  avviso(`Scadenza: ${testoScadenza(g).toLowerCase()}`, () => { p.g = prima; render(); });
}
// un movimento (Luca 13/12): importo, giorno e ora, come o categoria, lavoro collegato, fattura o ricevuta, nome in banca,
// contabilizzato o no; il tasto modifica con Nota e, per le spese, Ricevuta (la foto) o, per le entrate, Fattura (il numero)
function apriMovimento(m) {
  conNote(m, () => apriMovimento(m), `Nota · ${esc(m.cosa)}`);
  const entrata = m.tipo === 'entrata', da = daContabilizzare(m), cash = contanti(m);
  const voci = [['nota', 'Nota', 'i-matita'], entrata ? ['fattura', 'Fattura', 'i-righe'] : ['ricevuta', m.ricevuta ? 'Cambia la ricevuta' : 'Ricevuta', 'i-fotocamera']];
  const r = (nome, valore, classe = '') => `<div class="r"><span>${nome}</span><b${classe ? ` class="${classe}"` : ''}>${valore}</b></div>`;
  apriFoglio('movimento', `
    <div class="ft-testa">${m.cliente != null ? `<button type="button" class="ft-cliente" data-azione="cliente">${esc(CLIENTI[m.cliente])} <span aria-hidden="true">›</span></button>` : `<span class="ft-cliente">${entrata ? 'Entrata' : 'Spesa'}</span>`}</div>
    <h2 class="ft-titolo">${esc(m.cosa)}</h2>
    <div class="riquadro ft-righe">
      ${r(entrata ? 'Entrata' : 'Spesa', (entrata ? '+' : '') + euro(m.importo))}
      ${r('Giorno', esc(giornoMov(m.g) + (m.ora ? ', ' + m.ora : '')))}
      ${r(entrata ? 'Come' : 'Categoria', esc(m.come))}
      ${m.metodo ? r('Pagata con', esc(m.metodo)) : ''}
      ${m.lavoro ? r('Lavoro', esc(m.lavoro)) : ''}
      ${entrata ? r('Fattura', m.fattura ? esc(m.fattura) : 'da emettere') : r('Ricevuta', m.ricevuta ? 'c’è' : 'manca')}
      ${m.banca ? r('Nome in banca', esc(m.banca), 'ft-nome-banca') : ''}
      ${r('Banca', cash ? 'contanti, non passa in banca' : `${da ? 'Da contabilizzare' : 'Contabilizzato'}${ic(da ? 'i-spunta' : 'i-spunta-doppia', 16)}`, cash ? '' : 'ft-banca')}
    </div>
    ${m.note?.length ? `<div class="ft-note"><div class="f-nome">Note · ${m.note.length}</div>${noteTaskHTML(m.note)}</div>` : ''}
    <div class="ft-piede">
      <span></span>
      <div class="fc-piu ft-piu">
        <div class="fc-piu-menu" role="menu" aria-label="Modifica il movimento">${voci.map(([k, nome, icona]) => `<button type="button" role="menuitem" data-modifica="${k}" tabindex="-1">${ic(icona, 18)}<span>${nome}</span></button>`).join('')}</div>
        <button type="button" class="tondo fc-piu-btn" data-azione="piu" aria-label="Modifica il movimento" aria-expanded="false"><span class="fc-piu-icone">${ic('i-modifica', 22)}</span></button>
      </div>
    </div>`, (f) => {
    f.onclick = (ev) => {
      if (f.classList.contains('piu-aperto') && !ev.target.closest('.fc-piu')) { chiudiPiu(); return; }
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.modifica) {
        const k = b.dataset.modifica; chiudiPiu();
        if (k === 'nota') scriviNota(m, () => apriMovimento(m), `Nota · ${esc(m.cosa)}`);
        else if (k === 'fattura') numeroFattura(m);
        else { m.ricevuta = true; apriMovimento(m); avviso('Nella prova la foto non si carica: ricevuta segnata come presente'); }
        return;
      }
      if (b.dataset.azione === 'piu') giraPiu(f, b);
      else if (b.dataset.azione === 'cliente') apriCliente(m.cliente);
    };
  });
}
// Fattura: il numero, scritto a mano (nel gestionale vero arriverà dalla fatturazione)
function numeroFattura(m) {
  apriModificaDi(() => apriMovimento(m), `Fattura · ${esc(m.cosa)}`, `
    <label class="fm-nota-campo">${ic('i-righe', 18)}<input class="fm-fattura" value="${esc(m.fattura || '')}" placeholder="Numero, es. n. 48/2026" autocomplete="off" aria-label="Numero della fattura"></label>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva">Salva</button></div>`, (f) => {
    const campo = f.querySelector('.fm-fattura'); campo.focus();
    f.onclick = (ev) => {
      const az = ev.target.closest('button')?.dataset.azione;
      if (az === 'torna') tornaAllaScheda();
      else if (az === 'salva') { m.fattura = campo.value.trim() || null; tornaAllaScheda(); avviso(m.fattura ? 'Fattura segnata' : 'Fattura tolta'); }
    };
  });
}
function apriProgrammata(p) {
  const entrata = p.tipo === 'entrata';
  apriFoglio('movimento', `
    <div class="ft-testa">${p.cliente != null ? `<button type="button" class="ft-cliente" data-azione="cliente">${esc(CLIENTI[p.cliente])} <span aria-hidden="true">›</span></button>` : '<span class="ft-cliente">Programmata</span>'}</div>
    <h2 class="ft-titolo">${esc(p.cosa)}</h2>
    <div class="riquadro ft-righe">
      <div class="r"><span>${entrata ? 'Entrata prevista' : 'Spesa prevista'}</span><b>${entrata ? '+' : '−'}${euro(p.importo)}</b></div>
      <div class="r"><span>Giorno</span><b>${esc(quandoProg(p.g, true))}</b></div>
      <div class="r"><span>Si ripete</span><b>${esc(p.ogni)}</b></div>
      ${entrata ? '' : `<div class="r"><span>Categoria</span><b>${esc(p.come)}</b></div>`}
    </div>
    <p class="ft-dettagli">Calcolata dal gestionale: quando passa in banca diventa un movimento.</p>`, (f) => {
    f.onclick = (e) => { if (e.target.closest('[data-azione="cliente"]')) apriCliente(p.cliente); };
  });
}

function aggiornaBarra() {
  aggiornaPiu();
  const sez = $('#sezioni'), tasti = [...sez.querySelectorAll('button[data-sez]')];
  sez.style.setProperty('--i', Math.max(0, tasti.findIndex((b) => b.dataset.sez === S.sez))); // la lente va lì (scorre)
  if (!sez.dataset.pronta) { void sez.offsetWidth; setTimeout(() => { sez.dataset.pronta = '1'; }, 60); } // la prima volta senza scorrere
  document.querySelectorAll('#sezioni button').forEach((b) => {
    const si = b.dataset.sez === S.sez;
    b.classList.toggle('attiva', si);
    if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  const scadute = TASK.filter((t) => t.chi === IO && !t.fatta && t.g != null && t.g < 0).length;
  const n = $('#numerino');
  n.hidden = !scadute; // il pallino rosso, senza numero (Luca 13/12, scelta B): il numero è in «Scadute» e qui sotto per il lettore dello schermo
  $('#sezioni [data-sez="dafare"]').setAttribute('aria-label', scadute ? `Da fare: ${scadute} task scadute` : 'Da fare');
  $('#pallino-novita').hidden = !daVedere(); // finché c'è una novità non letta
  // il menu laterale del computer: la sezione scelta e gli stessi pallini (rosso = tue task in ritardo, blu = novità non lette)
  document.querySelectorAll('#laterale [data-sez]').forEach((b) => {
    const si = b.dataset.sez === S.sez;
    b.classList.toggle('attiva', si);
    if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  $('#lat-ritardo').hidden = !scadute; $('#lat-novita').hidden = !daVedere();
  $('#laterale [data-sez="dafare"]').setAttribute('aria-label', scadute ? `Da fare: ${scadute} task scadute` : 'Da fare');
}

/* ── computer (da 1024 px): passo 2 del piano «computer da zero» (Luca 13/12: «VAI»; disegno su Figma, pagina «Computer»).
   Lo stesso codice del telefono: qui solo quello che il computer fa diverso. Le schede si aprono nel pannello a destra, senza
   velo e con l'elenco visibile accanto: si chiudono con ×, Esc, Indietro o un clic sul vuoto dell'elenco. I menu si aprono
   sotto i loro tasti; il menu laterale prende il posto della barra in basso; Cerca è una finestra al centro. ── */
const SCHERMO_PC = matchMedia('(min-width: 1024px)');
let vicino = null; // passo 4: la cella della tabella da cui si apre la prossima scheda (finestrella lì sotto, non il pannello)
const sulComputer = () => SCHERMO_PC.matches;
// computer (Luca 14/12): vista e filtri e Nuova nella barra in basso; sotto i 1024 px tornano nella testata. I tre puntini
// restano in alto, nascosti sul computer: i loro comandi sono tasti della barra (disegnaComandiSezione)
function posaComandi() {
  const b = $('#barra-azioni');
  if (sulComputer()) { b.prepend($('#viste')); b.querySelector('.ba-riga-sez').after($('#nuova-pc')); posaPillola(); }
  else { $('.testa-riga').append($('#testa-azioni'), $('#nuova-pc')); $('#testata').append($('#viste')); }
}
SCHERMO_PC.addEventListener('change', posaComandi);
/* computer (Luca 14/12: «se la barra al posto di chiudersi verso il basso si accorciasse fino a diventare una pillola andando
   verso sinistra nel menu, e diventasse un vero tasto con scritto H Espandi?»): H o «Nascondi» la stringono e la fanno
   scivolare nel menu a sinistra, sopra Statistiche, dove resta la pillola «H Espandi»; H o un clic sulla pillola la riaprono.
   La larghezza da «auto» non scorre da sola: la si misura prima e dopo e la si fa scorrere con un'animazione */
function posaPillola() { // 12 px sopra Statistiche: il fondo del menu è sempre alla stessa distanza dal basso
  const f = document.querySelector('.lat-fondo'); if (!f || !sulComputer()) return;
  document.body.style.setProperty('--ba-giu-y', `${Math.round(innerHeight - f.getBoundingClientRect().top + 12)}px`);
}
function giraBarra(giu = !S.barraGiu) {
  const daEspandi = document.activeElement === $('#btn-espandi'); // prima di chiudere il pannello, che toglie il fuoco (verifica 14/12)
  if (!giu && matchMedia('(max-width: 1279px)').matches && document.body.classList.contains('pannello-aperto')) chiudiFoglio(); // sotto i 1280 px col pannello aperto la barra è nascosta: riaprendola si chiude il pannello, se no resterebbe invisibile (controllo finale 14/12)
  const b = $('#barra-azioni');
  if (giu && strati.includes('menu')) chiudiMenu();
  if (giu && strati.includes('foglio') && $('#foglio').classList.contains('f-filtri')) chiudiFoglio(); // i filtri aperti sopra la barra
  S.barraGiu = giu; salva();
  posaPillola();
  const da = b.offsetWidth;
  b.anima?.cancel();
  document.body.classList.toggle('barra-giu', giu);
  if (!giu) adattaBarra();
  const fine = b.offsetWidth; // la larghezza d'arrivo: la pillola o tutta la barra
  if (sulComputer() && !piano.matches && da && fine && da !== fine && b.animate) {
    b.style.overflow = 'hidden';
    const an = b.animate([{ width: `${da}px` }, { width: `${fine}px` }], { duration: 380, easing: 'cubic-bezier(.2, .7, .2, 1)' });
    b.anima = an;
    an.onfinish = an.oncancel = () => { if (b.anima === an) { b.style.overflow = ''; b.anima = null; } };
  }
  $('#btn-espandi').tabIndex = giu ? 0 : -1; $('#btn-nascondi').tabIndex = giu ? -1 : 0;
  if (giu && document.activeElement?.closest?.('#barra-azioni')) $('#btn-espandi').focus({ preventScroll: true });
  if (!giu && daEspandi) $('#btn-nascondi').focus({ preventScroll: true }); // riaperta con Invio su «Espandi», il fuoco passa a «Nascondi» invece di restare su un tasto che sparisce (controllo finale 14/12)
}
const NUOVA_PC = { task: 'Nuova task', appuntamento: 'Nuovo appuntamento', cliente: 'Nuovo cliente', servizio: 'Nuovo servizio', spesa: 'Nuova spesa', entrata: 'Nuova entrata' };
// Luca 13/12: «scrivi direttamente Esc dentro il pulsante al posto della x» (prima la x con «Esc» accanto). Fa quello che fa
// il tasto Esc (faiEsc): da una modifica, dal servizio o dal PDF torna indietro, se no chiude (controllo finale 14/12)
const testaPannello = () => `<div class="pannello-testa"><button type="button" class="pannello-chiudi" data-azione="chiudi-pannello" aria-label="Indietro o chiudi (Esc)" title="Indietro o chiudi (Esc)">Esc</button></div>`;
// un menu sotto il suo tasto, allineato a destra (sul telefono resta dove lo mette lo stile)
function posaMenuPc(m, tasto) {
  m.style.bottom = ''; m.style.transformOrigin = ''; // l'elenco delle persone della barra delle scelte si apre sopra
  if (!sulComputer() || !tasto) { m.style.top = m.style.right = ''; return; }
  const r = tasto.getBoundingClientRect();
  if (tasto.closest('#barra-azioni')) { // nella barra in basso: il menu si apre sopra il tasto (Luca 14/12)
    m.style.top = 'auto'; m.style.bottom = `${Math.round(innerHeight - r.top + 8)}px`; m.style.right = `${Math.round(Math.max(12, innerWidth - r.right))}px`; m.style.transformOrigin = 'bottom right';
    return;
  }
  m.style.top = `${Math.round(r.bottom + 8)}px`; m.style.right = `${Math.round(innerWidth - r.right)}px`;
}

function render() {
  document.body.dataset.sez = S.sez; // lo stile del computer dà a ogni sezione la sua larghezza
  // la colonna Responsabile solo in «Tutte» (con «Solo mie» o «Al cliente» sarebbe sempre la stessa lettera), come sul telefono
  document.body.classList.toggle('senza-chi', S.vista.dafare === 'mie' || S.filtri.tocca === 'cliente');
  if (S.sez !== 'dafare') SCELTE.clear();
  document.body.classList.toggle('compatte', S.compatte);
  if (S.sez !== 'dafare' || !sulComputer()) sottoVista = null;
  document.body.classList.toggle('sotto-vista', !!sottoVista);
  $('#titolo').textContent = sottoVista === 'fatte' ? 'Completate' : sottoVista === 'archiviate' ? 'Archiviate' : TITOLI[S.sez];
  disegnaPillola();
  if (S.sez === 'dafare') disegnaDaFare(); else if (S.sez === 'clienti') disegnaClienti(); else if (S.sez === 'novita') disegnaNovita(); else disegnaConti();
  aggiornaBarra();
  disegnaComandiSezione(); adattaBarra(); // computer: i tasti della sezione nella barra in basso; se non ci sta, senza scritte
  ridisegnaRoadmapAperta();
  // computer: Completate o Archiviate aperte nel pannello seguono l'elenco (vista, filtri, task completate o archiviate,
  // «Annulla»), restando dov'erano nello scorrere; prima il pannello restava com'era all'apertura (controllo finale 14/12)
  const fe = $('#foglio'); if (elencoAperto && !fe.hidden && fe.classList.contains('f-elenco')) { const y = fe.scrollTop; apriElencoPannello(elencoAperto); fe.scrollTop = y; }
  aggiornaScelte();
  segnaFuoco();
}
// la Roadmap aperta segue le task: completata, riprogrammata o rimessa da fare (anche con «Annulla»), si sposta subito
function ridisegnaRoadmapAperta() {
  const f = $('#foglio'), sw = f.querySelector('.sw-vista');
  if (f.hidden || !f.classList.contains('f-cliente') || sw?.dataset.scelta !== 'roadmap') return;
  const c = Number(f.dataset.cliente);
  f.querySelector('.fc-corpo').innerHTML = roadmapClienteHTML(c, f.classList.contains('f-servizio') ? servizioDi(c, f.dataset.servizio) : null);
}
function renderMorbido(inCima) {
  const l = $('#lista');
  l.classList.add('cambia');
  dopo(120, () => { render(); if (inCima) scrollTo(0, 0); l.classList.remove('cambia'); });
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
  // dentro un filtro (o con una ricerca) Indietro torna all'elenco dei filtri, e il foglio resta aperto
  if (cima === 'foglio' && dentroUnFiltro()) { history.pushState({ strato: 'foglio' }, ''); tornaAiFiltri(); return; }
  // con il menu del tasto modifica aperto, Indietro chiude solo il menu; dentro una modifica, torna alla scheda del cliente
  if (cima === 'foglio' && piuAperto()) { history.pushState({ strato: 'foglio' }, ''); chiudiPiu(); return; }
  if (cima === 'foglio' && schedaNuovaAperta()) { history.pushState({ strato: 'foglio' }, ''); chiudiSchedaNuova?.(); return; }
  if (cima === 'foglio' && sulComputer() && SP?.scegli && $('#foglio').classList.contains('f-scarica')) { history.pushState({ strato: 'foglio' }, ''); SP.scegli = null; disegnaScarica($('#foglio')); return; } // computer: da «Anno», «Da», «A» Indietro torna al foglio del PDF, come Esc (verifica 14/12)
  if (cima === 'foglio' && tornaAlCliente) { history.pushState({ strato: 'foglio' }, ''); tornaAllaScheda(); return; }
  if (cima === 'foglio') chiudiFoglio(true);
  else if (cima === 'menu') chiudiMenu(true);
  else if (cima === 'cerca') chiudiCerca(true);
  else if (cima === 'aggiungi') chiudiAggiungi(true);
  else if (cima === 'comandi') chiudiComandi(true);
});
// Esc in un posto solo, per il tasto Esc e per il tasto «Esc» del pannello (la regola di Luca del 13/12: il tasto che dice
// «Esc» fa quello che fa Esc). Dentro un filtro torna ai filtri; chiude il menu del tasto modifica o la scheda di un campo;
// da «Anno», «Da» o «A» torna al foglio del PDF; da una modifica torna alla scheda; se no chiude (controllo finale 14/12)
function faiEsc(e) {
  const cima = strati[strati.length - 1], f = $('#foglio');
  if (cima === 'foglio' && dentroUnFiltro()) { e?.preventDefault(); tornaAiFiltri(); return; }
  if (cima === 'foglio' && piuAperto()) { chiudiPiu(); return; }
  if (cima === 'foglio' && schedaNuovaAperta()) { chiudiSchedaNuova?.(); return; }
  if (cima === 'foglio' && sulComputer() && SP?.scegli && f.classList.contains('f-scarica')) { SP.scegli = null; disegnaScarica(f); return; } // computer: da «Anno», «Da», «A» si torna al foglio del PDF (sul telefono Esc resta com'era)
  if (cima === 'foglio' && tornaAlCliente) { tornaAllaScheda(); return; }
  if (cima === 'foglio') chiudiFoglio(); else if (cima === 'menu') chiudiMenu(); else if (cima === 'cerca') chiudiCerca(); else if (cima === 'aggiungi') chiudiAggiungi(); else if (cima === 'comandi') chiudiComandi();
}
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!strati.length && SCELTE.size) { togliScelte(); return; } // computer: prima si toglie la scelta delle righe
  faiEsc(e);
});

/* ── foglio dal basso ───────────────────────────────────────────────────────── */
let alChiudere = null;
function apriFoglio(tipo, html, poi) {
  if (tipo !== 'filtri') { FF = null; FS = null; } // un foglio nuovo al posto dei filtri: Esc e Indietro non devono più tornare ai filtri (controllo finale 14/12)
  const f = $('#foglio'), v = $('#velo');
  const giaAperto = strati.includes('foglio');
  tornaAlCliente = null; // un foglio nuovo: se è una modifica della scheda del cliente, apriModifica lo rimette
  const ancora = vicino; vicino = null; // aperta da una cella della tabella: una finestrella lì sotto (passo 4)
  const suPc = sulComputer(), finestrella = suPc && (tipo === 'filtri' || !!ancora), pannello = suPc && !finestrella; // sul computer filtri e modifiche nella riga sono finestrelle
  f.className = `foglio f-${tipo}${suPc && ancora ? ' f-vicino' : ''}${giaAperto ? ' su' : ''}`;
  f.style.bottom = ''; f.style.height = ''; f.style.maxHeight = ''; clearTimeout(f.timerAltezza);
  f.innerHTML = '<div class="maniglia" aria-hidden="true"></div>' + (pannello && tipo !== 'nuova' ? testaPannello() : '') + html;
  f.onclick = null; // ogni foglio mette i suoi clic: quelli del foglio di prima non devono restare
  if (pannello) { // computer (Luca 14/12: «qui i tasti vanno staccati meglio»): Scheda | Roadmap nella riga di Esc, a sinistra
    const sw = f.querySelector('.fc-sopra > .sw-vista'), testa = f.querySelector('.pannello-testa');
    if (sw && testa) { testa.prepend(sw); const sopra = f.querySelector('.fc-sopra'); if (!sopra.children.length) sopra.remove(); }
  }
  f.scrollTop = 0;
  document.querySelector('.tc.in-modifica')?.classList.remove('in-modifica');
  f.hidden = false;
  if (suPc) { v.hidden = true; v.classList.remove('su'); } // sul computer niente velo: l'elenco resta visibile e cliccabile accanto
  else { v.hidden = false; v.classList.remove('trasparente'); document.body.classList.add('bloccato'); }
  document.body.classList.toggle('pannello-aperto', pannello);
  if (tipo !== 'elenco') elencoAperto = null; adattaBarra(); segnaElenco(); // col pannello la barra forse non ci sta più
  // la finestrella si posa dopo aver tolto il pannello: con «fermo» barra e tabella vanno subito al loro posto invece di
  // scorrere, e la misura le vede dove restano (i filtri sopra il loro tasto, la data sotto la sua cella) (controllo finale 14/12)
  if (finestrella) document.body.classList.add('fermo');
  if (suPc && ancora) { // sotto la cella, allineata a destra; sotto se c'è posto (600 px) o più posto che sopra, se no sopra
    const r = ancora.getBoundingClientRect(), giu = innerHeight - r.bottom - 18, su = r.top - 18, sotto = giu >= 600 || giu >= su;
    f.style.setProperty('--fx', `${Math.round(Math.max(16, Math.min(r.right - 358, innerWidth - 374)))}px`);
    f.style.setProperty('--fy', sotto ? `${Math.round(r.bottom + 6)}px` : 'auto'); f.style.setProperty('--fyb', sotto ? 'auto' : `${Math.round(innerHeight - r.top + 6)}px`);
    f.style.setProperty('max-height', `${Math.round(Math.min(620, sotto ? giu : su))}px`, 'important'); // alta al massimo lo spazio di quel lato, poi scorre dentro: niente più fuori dallo schermo; f.style.maxHeight = '' qui sopra lo toglie alla prossima apertura (controllo finale 14/12)
    ancora.classList.add('in-modifica');
  } else if (suPc && finestrella) { const r = $('#btn-filtri')?.getBoundingClientRect(); if (r) { f.style.setProperty('--fx', `${Math.round(Math.max(16, Math.min(r.left, innerWidth - 396)))}px`); f.style.setProperty('--fy', 'auto'); f.style.setProperty('--fyb', `${Math.round(innerHeight - r.top + 8)}px`); } } // i filtri sopra il loro tasto, nella barra in basso (Luca 14/12)
  if (finestrella) requestAnimationFrame(() => document.body.classList.remove('fermo'));
  if (tipo !== 'task' && tipo !== 'modifica') taskAperta = null; // un'altra scheda: nessuna riga evidenziata
  segnaAperta();
  if (!giaAperto) {
    apriStrato('foglio');
    void f.offsetHeight;
    f.classList.add('su'); if (!suPc) v.classList.add('su');
  }
  f.noteDi = noteProssime?.x || null; f.riapriNote = noteProssime?.riapri || null; f.titoloNote = noteProssime?.titolo || ''; noteProssime = null;
  poi && poi(f);
}
// di chi sono le note del prossimo foglio: chi apre una task, un servizio, un pagamento o un movimento lo dice prima
let noteProssime = null;
const conNote = (x, riapri, titolo) => { noteProssime = { x, riapri, titolo }; };
// tocco sul testo di una nota = la cambi nel foglio «Nota»; × = la togli subito, con «Annulla» (vale in tutte le schede)
$('#foglio').addEventListener('click', (e) => {
  const f = e.currentTarget, b = e.target.closest('[data-nota], [data-togli-nota]');
  if (!b || !f.noteDi || f.classList.contains('piu-aperto')) return;
  e.stopImmediatePropagation();
  const x = f.noteDi;
  if (b.dataset.togliNota != null) {
    const i = Number(b.dataset.togliNota), n = x.note[i]; if (!n) return;
    x.note.splice(i, 1); navigator.vibrate?.(6); ridisegnaNote(f);
    avviso('Nota eliminata', () => { x.note.splice(i, 0, n); if (f.noteDi === x) ridisegnaNote(f); });
    return;
  }
  if (sulComputer()) { notaSulPosto(f, x, Number(b.dataset.nota), b); return; } // computer: la nota si cambia lì (Luca 13/12)
  scriviNota(x, f.riapriNote, f.titoloNote, Number(b.dataset.nota));
}, true);
function ridisegnaNote(f) { // solo il riquadro delle note: la scheda resta dov'era
  const x = f.noteDi, box = f.querySelector('.ft-note'); if (!box) return;
  box.hidden = !x.note.length;
  box.innerHTML = x.note.length ? `<div class="f-nome">Note · ${x.note.length}</div>${noteTaskHTML(x.note)}` : '';
}
function chiudiFoglio(daIndietro) {
  if (!strati.includes('foglio')) return;
  chiudiStrato('foglio', daIndietro);
  tornaAlCliente = null;
  const f = $('#foglio'), v = $('#velo');
  f.classList.remove('su'); v.classList.remove('su');
  document.body.classList.remove('pannello-aperto');
  elencoAperto = null; adattaBarra(); segnaElenco();
  taskAperta = null; segnaAperta();
  document.querySelector('.tc.in-modifica')?.classList.remove('in-modifica');
  document.activeElement?.blur?.();
  if (!strati.length) document.body.classList.remove('bloccato');
  dopo(280, () => { if (!strati.includes('foglio')) { f.hidden = true; f.innerHTML = ''; if (!strati.includes('menu')) v.hidden = true; } });
  const fn = alChiudere; alChiudere = null; fn && fn();
}
$('#velo').addEventListener('click', () => { const cima = strati[strati.length - 1]; if (cima === 'aggiungi') chiudiAggiungi(); else if (cima === 'menu') chiudiMenu(); else if (cima === 'cerca') chiudiCerca(); else if (cima === 'comandi') chiudiComandi(); else chiudiFoglio(); });
// computer: il tasto «Esc» in alto nel pannello fa quello che fa il tasto Esc (faiEsc: torna indietro o chiude; prima chiudeva
// sempre) (controllo finale 14/12); un clic sul vuoto dell'elenco lo chiude (le righe e i tasti fanno la loro cosa)
$('#foglio').addEventListener('click', (e) => { if (e.target.closest('[data-azione="chiudi-pannello"]')) faiEsc(); });
document.addEventListener('click', (e) => {
  if (!sulComputer() || strati[strati.length - 1] !== 'foglio' || !e.target.closest('.app')) return;
  if (e.target.closest('button, a, input, textarea, select, label, [role="button"], [tabindex], .riga')) return;
  chiudiFoglio();
});

/* trascinare giù il foglio lo chiude (oltre 120 px, o 50 px se veloce) */
(function trascina() {
  const f = $('#foglio');
  let y0 = null, dy = 0, t0 = 0, attivo = false;
  f.addEventListener('touchstart', (e) => {
    if (f.scrollTop > 0 || e.target.closest('input, textarea, .nv-scheda, .nv-campi, .nv-velo') || e.target.closest('.ff-corpo')?.scrollTop > 0) { y0 = null; return; } // nei filtri scorre l'elenco dentro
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
  const scrive = f.classList.contains('scrive'); // la scheda di una nota (Luca 13/12): Annulla e Salva restano sopra la tastiera
  if (!vv || !(f.classList.contains('f-nuova') || scrive)) { f.style.bottom = ''; return; }
  f.style.bottom = Math.max(0, innerHeight - vv.height - vv.offsetTop) + 'px';
  if (scrive) { f.style.maxHeight = Math.max(240, vv.height - 24) + 'px'; return; }
  f.style.height = Math.max(320, vv.height - 40) + 'px'; // la scheda alta resta tutta sopra la tastiera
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
const trova = (id) => TASK.find((t) => t.id === Number(id)) || ARCHIVIATE.find((t) => t.id === Number(id));
function completa(t, riga) {
  t.fatta = true; t.fattaG = 0; // fatta oggi: la Roadmap del cliente la mette in cima a «Fatto»
  navigator.vibrate?.(10);
  if (riga) riga.classList.add('appena-fatta');
  dopo(riga ? 650 : 0, render);
  avviso('Task completata', () => { t.fatta = false; render(); });
}
// Archivia (task aperte che non servono più: segnarle completate sarebbe falso, finirebbero nel «Fatto» della Roadmap e nelle
// statistiche) e Ripristina (la rimette com'era). Tutte e due con «Annulla»
const spostaTask = (t, inArchivio) => {
  const da = inArchivio ? TASK : ARCHIVIATE, a = inArchivio ? ARCHIVIATE : TASK, i = da.indexOf(t);
  if (i < 0) return false;
  da.splice(i, 1); a.push(t); t.archiviata = inArchivio; return true;
};
function archiviaTask(t) {
  if (!spostaTask(t, true)) return;
  navigator.vibrate?.(8); render();
  avviso('Task archiviata', () => { spostaTask(t, false); render(); });
}
function ripristinaTask(t) {
  if (!spostaTask(t, false)) return;
  navigator.vibrate?.(8); render();
  avviso('Task ripristinata', () => { spostaTask(t, true); render(); });
}
function rifai(t) {
  t.fatta = false; render();
  avviso('Task riattivata', () => { t.fatta = true; render(); });
}
// «Riprogrammata a domani», «… a giovedì», «… al 21 dic», con l'ora se c'è; senza scadenza: «Tolta la scadenza»
function testoRiprogrammata(g, ora) {
  if (g == null) return 'Tolta la scadenza';
  let quando;
  if (g === 0) quando = 'a oggi';
  else if (g === 1) quando = 'a domani';
  else if (g > 1 && g < 7) quando = 'a ' + GIORNI_LUNGHI[giorno(g).getDay()].toLowerCase();
  else { const d = giorno(g), n = d.getDate(); quando = `${n === 8 || n === 11 ? "all'" : 'al '}${n === 1 ? '1°' : n} ${MESI[d.getMonth()]}`; }
  return `Riprogrammata ${quando}${ora ? ', alle ' + ora : ''}`;
}
function rimanda(t, g, ora) {
  const prima = { g: t.g, ora: t.ora };
  t.g = g;
  if (g != null && ora) t.ora = ora; else delete t.ora;
  if (tornaAlCliente) tornaAllaScheda(); else chiudiFoglio(); // aperta dalla Roadmap: si torna lì
  render();
  avviso(testoRiprogrammata(g, t.ora), () => { t.g = prima.g; if (prima.ora) t.ora = prima.ora; else delete t.ora; render(); });
}

/* ── 3 · la task aperta (Luca 13/12: scelta C su Figma, colonna 9) ───────────────
   Come la scheda del cliente: le righe da leggere, i dettagli, le subtask e le note del team (chi le ha scritte e quando).
   In fondo «Completata» larga e il tasto modifica, un filo più piccolo (46 px contro 50, Luca), con il menu alla Google
   Keep: Nota, Responsabile (prima «Chi la fa», Luca 13/12) e Riprogramma, la più usata, vicino al tasto (come le Note nella scheda del cliente). Ogni voce
   apre la sua scheda con la freccia per tornare alla task; Riprogramma, scelto il giorno, chiude con «Annulla» come prima.
   «Riprogramma», non «Rimanda» (Luca 12/12). */
const MODIFICA_TASK = [['archivia', 'Archivia', 'i-archivia'], ['nota', 'Nota', 'i-matita'], ['chi', 'Responsabile', 'i-persona'], ['riprogramma', 'Riprogramma', 'i-riprogramma']];
// le note di fila della stessa persona nello stesso giorno stanno sotto un solo cerchio, una sotto l'altra, con la riga come
// le subtask (Luca 13/12: «per evitare troppi cerchi»); il testo resta uguale per tutte («con la stessa importanza»)
function noteTaskHTML(note) {
  const gruppi = [];
  note.forEach((n, i) => {
    const ultimo = gruppi[gruppi.length - 1];
    if (ultimo && ultimo.chi === n.chi && ultimo.g === n.g) ultimo.testi.push([n.testo, i]);
    else gruppi.push({ chi: n.chi, g: n.g, testi: [[n.testo, i]] });
  });
  // Luca 13/12: «non c'è modo di modificare le note? Al massimo una piccola x per eliminarle»: il tocco sul testo la riapre
  // nel foglio «Nota» per cambiarla, la × la toglie subito (con «Annulla»)
  return gruppi.map((x) => `<div class="ft-nota${x.testi.length > 1 ? ' piu' : ''}"><span class="lettera" data-p="${x.chi}">${x.chi}</span><div class="ft-nota-testo"><small>${esc(PERSONE[x.chi])} · ${dataPassata(x.g)}</small>${x.testi.map(([testo, i]) => `<div class="ft-nota-riga"><button type="button" class="ft-nota-p" data-nota="${i}" aria-label="Nota: ${esc(testo)}. Tocca per cambiarla">${esc(testo)}</button><button type="button" class="ft-nota-x" data-togli-nota="${i}" aria-label="Elimina la nota" title="Elimina la nota">${ic('i-chiudi', 14)}</button></div>`).join('')}</div></div>`).join('');
}
function apriTask(t) {
  taskAperta = t.id; // computer: la sua riga resta evidenziata finché il pannello è aperto
  conNote(t, () => apriTask(t), `Nota · ${esc(t.titolo)}`);
  const q = quando(t);
  const scadenza = t.archiviata ? 'archiviata' : t.fatta ? 'completata' : t.g == null ? 'nessuna' : q.testo;
  const sub = t.sub?.length ? `<div class="ft-sub"><div class="sez">Subtask · ${t.sub.filter((s) => s.fatta).length}/${t.sub.length}</div>${t.sub.map((s) => `<div class="s${s.fatta ? ' fatta' : ''}"><span class="cerchio${s.fatta ? ' fatta' : ''}">${ic('i-spunta', 12)}</span><span>${esc(s.titolo)}</span></div>`).join('')}</div>` : '';
  const voci = MODIFICA_TASK.filter(([k]) => !((t.fatta || t.archiviata) && (k === 'riprogramma' || k === 'archivia'))); // completata o archiviata: niente da riprogrammare né da archiviare
  const aperta = !t.fatta && !t.archiviata; // computer: le pillole e i dettagli da scrivere solo per le task aperte
  apriFoglio('task', `
    <div class="ft-testa"><button type="button" class="ft-cliente" data-azione="cliente">${esc(nomeCliente(t))}${tipoDi(t) ? ' · ' + esc(tipoDi(t)) : ''} <span aria-hidden="true">›</span></button></div>
    <h2 class="ft-titolo">${esc(t.titolo)}</h2>
    <div class="riquadro ft-righe">
      <div class="r"><span>${t.app ? 'Chi ci va' : 'Responsabile'}</span><b${aperta ? ' class="solo-tel"' : ''}>${PERSONE[t.chi]}</b>${aperta ? `<button type="button" class="ft-pillola" data-azione="pill-chi" title="Cambia (A)">${PERSONE[t.chi]}</button>` : ''}</div>
      <div class="r"><span>${t.app ? 'Quando' : 'Scadenza'}</span><b class="${q.ritardo ? 'ritardo' : ''}${aperta ? ' solo-tel' : ''}">${esc(scadenza)}</b>${aperta ? `<button type="button" class="ft-pillola${q.ritardo ? ' ritardo' : ''}" data-azione="pill-scad" title="Cambia (R)">${esc(scadenza)}</button>` : ''}</div>
      ${t.cartella ? `<button type="button" class="r ft-cartella" data-azione="cartella" aria-label="Apri la cartella del progetto su Drive: ${esc(t.cartella_nome || 'Drive')}"><span>Cartella</span><b>${ic('i-drive', 16)}<span>${esc(t.cartella_nome || 'Drive')}</span><span class="ft-freccia" aria-hidden="true">↗</span></b></button>` : ''}
    </div>
    ${t.dettagli ? `<p class="ft-dettagli${aperta ? ' solo-tel' : ''}">${esc(t.dettagli)}</p>` : ''}
    ${aperta ? `<button type="button" class="ft-dett-pc${t.dettagli ? '' : ' vuoto'}" data-azione="dettagli">${t.dettagli ? esc(t.dettagli) : 'Aggiungi dettagli…'}</button>` : ''}
    ${sub}
    <div class="ft-note"${t.note?.length ? '' : ' hidden'}>${t.note?.length ? `<div class="f-nome">Note · ${t.note.length}</div>${noteTaskHTML(t.note)}` : ''}</div>
    <div class="ft-nota-nuova"><textarea rows="3" placeholder="Aggiungi nota…" aria-label="Aggiungi nota"></textarea></div>
    <div class="ft-piede">
      <button type="button" class="ft-completa" data-azione="completa">${t.archiviata ? 'Ripristina' : t.fatta ? 'Riattiva' : t.app ? 'Fatto' : 'Completata'}</button>
      <div class="fc-piu ft-piu">
        <div class="fc-piu-menu" role="menu" aria-label="Modifica la task">${voci.map(([k, nome, icona]) => `<button type="button" role="menuitem" data-modifica="${k}" tabindex="-1">${ic(icona, 18)}<span>${nome}</span></button>`).join('')}</div>
        <button type="button" class="tondo fc-piu-btn" data-azione="piu" aria-label="Modifica la task" aria-expanded="false"><span class="fc-piu-icone">${ic('i-modifica', 22)}</span></button>
      </div>
    </div>`, (f) => {
    f.dataset.task = t.id;
    if (sulComputer() && aperta) f.querySelector('.pannello-testa')?.insertAdjacentHTML('afterbegin', `<button type="button" class="pannello-archivia" data-azione="archivia-pc" title="Archivia" aria-label="Archivia la task">${ic('i-archivia', 18)}</button>`);
    const nuova = f.querySelector('.ft-nota-nuova textarea');
    nuova.addEventListener('keydown', (e) => { // Invio aggiunge la nota (Maiusc+Invio va a capo), Esc svuota il campo
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); const v = nuova.value.trim(); if (!v) return; (t.note ||= []).push({ chi: IO, testo: v, g: 0 }); nuova.value = ''; ridisegnaNote(f); avviso('Nota aggiunta', () => { t.note.pop(); if (f.noteDi === t) ridisegnaNote(f); }); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); if (nuova.value) nuova.value = ''; else nuova.blur(); }
    });
    f.onclick = (e) => {
      // con il menu aperto, un tocco fuori lo chiude e basta
      if (f.classList.contains('piu-aperto') && !e.target.closest('.fc-piu')) { chiudiPiu(); return; }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.modifica) {
        const k = b.dataset.modifica; chiudiPiu();
        if (k === 'nota') notaTask(t); else if (k === 'chi') chiTask(t);
        else if (k === 'archivia') { if (tornaAlCliente) tornaAllaScheda(); else chiudiFoglio(); archiviaTask(t); } // aperta dalla Roadmap: si torna lì
        else riprogrammaTask(t);
        return;
      }
      const a = b.dataset.azione;
      if (a === 'piu') giraPiu(f, b);
      else if (a === 'completa') { // aperta dalla Roadmap del cliente: si torna lì e la task cambia posto
        if (tornaAlCliente) tornaAllaScheda(); else chiudiFoglio();
        t.archiviata ? ripristinaTask(t) : t.fatta ? rifai(t) : completa(t);
      }
      else if (a === 'cliente') apriCliente(t.cliente); // dalla task alla scheda del suo cliente (o di Veniello Studio)
      else if (a === 'pill-chi') apriMenuCella(b, 'chi', t); // computer: la pillola apre il menu sotto
      else if (a === 'pill-scad') apriMenuScadenza(b, t);
      else if (a === 'dettagli') dettagliSulPosto(f, t, b);
      else if (a === 'archivia-pc') { if (tornaAlCliente) tornaAllaScheda(); else chiudiFoglio(); archiviaTask(t); } // aperta dalla Roadmap: si torna lì
      else if (a === 'cartella') avviso('Nella prova i collegamenti non si aprono');
    };
  });
}

/* computer (Luca 13/12): la scheda della task si cambia sui blocchi. La scadenza: le date veloci in un menu sotto la pillola,
   «Scegli un giorno…» apre il calendario nel pannello e poi torna alla task */
function apriMenuScadenza(pill, t) {
  const m = $('#menu-altro'), v = $('#velo');
  const voce = (g, nome, icona) => `<button type="button" role="menuitem" data-scad-task="${t.id}" data-g="${g}">${ic(icona, 20)}<span>${nome}</span>${g === '' ? '' : `<span class="m-n">${GIORNI[giorno(g).getDay()]} ${giorno(g).getDate()}</span>`}</button>`;
  m.innerHTML = '<p class="m-titoletto">Scadenza</p>' + voce(0, 'Oggi', 'i-calendario') + voce(1, 'Domani', 'i-calendario') + voce(7, 'Fra una settimana', 'i-calendario') + voce('', 'Senza scadenza', 'i-nessuna') +
    `<hr class="m-sempre"><button type="button" role="menuitem" data-scad-task="${t.id}" data-scegli="1">${ic('i-riprogramma', 20)}<span>Scegli un giorno…</span></button>`;
  const r = pill.getBoundingClientRect();
  m.style.transformOrigin = 'top right'; m.style.bottom = ''; m.style.top = `${Math.round(r.bottom + 6)}px`; m.style.right = `${Math.round(Math.max(12, innerWidth - r.right))}px`;
  m.hidden = false; v.hidden = false; v.classList.add('trasparente');
  void m.offsetHeight; m.classList.add('su'); v.classList.add('su');
  pill.classList.add('in-modifica');
  apriStrato('menu');
  m.querySelector('button')?.focus({ preventScroll: true });
}
function cambiaScadenza(t, g, ora) {
  const prima = { g: t.g, ora: t.ora };
  t.g = g; if (g != null && ora) t.ora = ora; else delete t.ora;
  if (strati.includes('foglio')) apriTask(t); // dal menu o dal calendario si resta sulla task (Esc torna alla Roadmap, se era aperta da lì)
  render();
  avviso(testoRiprogrammata(g, t.ora), () => { t.g = prima.g; if (prima.ora) t.ora = prima.ora; else delete t.ora; render(); if (taskAperta === t.id && strati.includes('foglio')) apriTask(t); });
}
// i dettagli: il clic li trasforma in un campo; Invio salva (Maiusc+Invio va a capo), Esc lascia com'erano
function dettagliSulPosto(f, t, el) {
  const ta = document.createElement('textarea'); ta.className = 'campo-sul-posto'; ta.rows = 3; ta.value = t.dettagli || ''; ta.placeholder = 'Aggiungi dettagli…';
  el.replaceWith(ta); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  let fatto = false;
  const fine = (salva) => { if (fatto) return; fatto = true; const v = ta.value.trim(); const prima = t.dettagli;
    if (salva && v !== (prima || '')) { if (v) t.dettagli = v; else delete t.dettagli; apriTask(t); avviso(v ? 'Dettagli salvati' : 'Dettagli tolti', () => { if (prima) t.dettagli = prima; else delete t.dettagli; if (taskAperta === t.id) apriTask(t); }); }
    else apriTask(t); };
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fine(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fine(false); } });
  ta.addEventListener('blur', () => fine(true));
}
// una nota: il clic sul testo la trasforma in un campo, lì; Invio salva, Esc annulla (vale in tutte le schede con le note)
function notaSulPosto(f, x, i, el) {
  const n = x.note?.[i]; if (!n) return;
  const ta = document.createElement('textarea'); ta.className = 'campo-sul-posto'; ta.value = n.testo; ta.rows = Math.max(2, Math.ceil(n.testo.length / 46));
  const aiuto = document.createElement('small'); aiuto.className = 'campo-aiuto'; aiuto.textContent = 'Invio salva · Esc annulla';
  const box = document.createElement('div'); box.className = 'nota-sul-posto'; box.append(ta, aiuto);
  el.replaceWith(box); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  let fatto = false;
  const fine = (salva) => { if (fatto) return; fatto = true; const v = ta.value.trim(), prima = n.testo;
    if (salva && v && v !== prima) { n.testo = v; ridisegnaNote(f); avviso('Nota cambiata', () => { n.testo = prima; if (f.noteDi === x) ridisegnaNote(f); }); }
    else ridisegnaNote(f); };
  ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); fine(true); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fine(false); } });
  ta.addEventListener('blur', () => fine(true));
}

// le modifiche (di una task, di un pagamento) si aprono come quelle del cliente: la freccia in alto e «Annulla»/«Salva»
// riportano indietro; riapri = come si torna a quello che si stava guardando
function apriModificaDi(riapri, titolo, html, poi) {
  const origine = tornaAlCliente; // era aperta dalla Roadmap? Tornati indietro, Indietro riporta ancora lì
  apriFoglio('modifica', `<div class="fm-testa"><button type="button" class="ff-indietro" data-azione="torna" aria-label="Torna indietro" title="Indietro">${ic('i-indietro', 20)}</button><h2 class="f-titolo">${titolo}</h2></div>${html}`, poi);
  tornaAlCliente = () => { riapri(); tornaAlCliente = origine; };
  return origine;
}
const apriModificaTask = (t, titolo, html, poi) => apriModificaDi(() => apriTask(t), titolo, html, poi);

// Nota: due righe per il team, con chi l'ha scritta e quando (niente telefoni, email o dati personali, regola del gestionale)
function scriviNota(x, riapri, titolo, i = null) {
  const vecchia = i != null ? x.note?.[i] : null; // una nota da cambiare (tocco sul suo testo)
  apriModificaDi(riapri, titolo, `
    <label class="fm-nota-campo">${ic('i-matita', 18)}<textarea class="fm-nota-testo" rows="6" placeholder="Aggiungi nota…" aria-label="Nota">${vecchia ? esc(vecchia.testo) : ''}</textarea></label>
    <p class="ff-nota">Niente telefoni, email o dati personali.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva" disabled>Salva</button></div>`, (f) => {
    f.classList.add('scrive'); // con la tastiera aperta la scheda resta sopra (vedi seguiTastiera)
    const testo = f.querySelector('.fm-nota-testo'), salva = f.querySelector('[data-azione="salva"]');
    testo.addEventListener('input', () => { salva.disabled = !testo.value.trim(); });
    salva.disabled = !testo.value.trim();
    testo.focus(); testo.setSelectionRange(testo.value.length, testo.value.length); seguiTastiera();
    f.onclick = (e) => {
      const a = e.target.closest('button')?.dataset.azione;
      if (a === 'torna') tornaAllaScheda();
      else if (a === 'salva' && testo.value.trim()) {
        if (vecchia) vecchia.testo = testo.value.trim(); else (x.note ||= []).push({ chi: IO, testo: testo.value.trim(), g: 0 });
        tornaAllaScheda(); avviso(vecchia ? 'Nota cambiata' : 'Nota aggiunta');
      }
    };
  });
}
const notaTask = (t) => scriviNota(t, () => apriTask(t), `Nota · ${esc(t.titolo)}`);

// Responsabile (Luca 13/12, prima «Chi la fa»): un tocco sceglie e si torna alla task
function chiTask(t) {
  const righe = [IO, ...Object.keys(PERSONE).filter((p) => p !== IO)].map((p) => {
    const si = t.chi === p, nota = p === IO ? ' · tu' : p === 'C' ? ' · tocca a lui' : '';
    return `<button type="button" class="ff-opz${si ? ' si' : ''}" data-p="${p}" aria-pressed="${si}"><span class="lettera${p === 'C' ? ' c' : ''}" data-p="${p}">${p}</span><span class="ff-nome">${esc(PERSONE[p])}${nota ? `<small>${nota}</small>` : ''}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`;
  }).join('');
  apriModificaTask(t, 'Responsabile', `<div class="riquadro fm-elenco">${righe}</div>`, (f) => {
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.azione === 'torna') { tornaAllaScheda(); return; }
      const p = b.dataset.p; if (!p) return;
      const cambia = p !== t.chi;
      t.chi = p; navigator.vibrate?.(6); render(); tornaAllaScheda();
      if (cambia) avviso(p === 'C' ? 'Ora tocca al cliente' : p === IO ? 'Ora il responsabile sei tu' : `Responsabile: ${PERSONE[p]}`);
    };
  });
}

// Riprogramma: le scelte veloci e il calendario di «Nuova task»; scelto il giorno si chiude (o si torna alla Roadmap).
// opz: senzaScadenza / ora a false le tolgono (un pagamento ha sempre una scadenza e non ha l'ora)
function riprogrammaDi(x, riapri, scelto, opz = {}) {
  const bozza = { g: x.g, ora: x.ora || '' };
  const d0 = giorno(x.g ?? 0);
  let mese = new Date(d0.getFullYear(), d0.getMonth(), 1);
  const origine = apriModificaDi(riapri, opz.titolo || 'Riprogramma', `<div class="fm-scadenza">${scadenzaHTML(bozza, mese, opz)}</div>`, (f) => {
    const el = f.querySelector('.fm-scadenza'), ridisegna = () => { el.innerHTML = scadenzaHTML(bozza, mese, opz); };
    el.addEventListener('change', (e) => { if (e.target.matches('.nv-ora input')) bozza.ora = e.target.value; });
    f.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.azione;
      if (a === 'torna') { tornaAllaScheda(); return; }
      if (b.dataset.mese) { mese = new Date(mese.getFullYear(), mese.getMonth() + Number(b.dataset.mese), 1); ridisegna(); return; }
      if (a === 'aggiungi-ora') { bozza.ora = '09:00'; ridisegna(); return; }
      if (a === 'togli-ora') { bozza.ora = ''; ridisegna(); return; }
      const v = b.dataset.g ?? b.dataset.valore; if (v == null) return;
      tornaAlCliente = origine; // si chiude tutto, o si torna alla Roadmap se era aperta da lì
      scelto(v === '' ? null : Number(v), bozza.ora);
    };
  });
}
const riprogrammaTask = (t) => riprogrammaDi(t, () => apriTask(t), (g, ora) => rimanda(t, g, ora));

/* ── 5 · filtri (Luca 12/12, come Linear) ─────────────────────────────────────
   Si apre l'elenco dei filtri: Responsabili / Collaboratori (Luca 13/12, prima «Collaboratori / Dipendenti»), Clienti, Tipo di lavoro, più «A chi tocca» con la pillola che
   gira. Toccandone uno il foglio si allarga quasi fino in cima con le sue scelte. La ricerca in alto cerca in tutti i
   filtri (dall'elenco) o solo in quello aperto. Ogni scelta vale subito: l'elenco dietro si aggiorna. */
const TOCCA = [['noi', 'A Veniello'], ['cliente', 'Al cliente']]; // «A Veniello» al posto di «A noi» (Luca 12/12)
// un simbolo per ogni tipo di lavoro (Luca 12/12); l'etichetta resta per la riga «Tipo di lavoro» senza filtro
const ICONE_TIPO = { Sito: 'i-sito', Landing: 'i-landing', Social: 'i-social', 'Video IA': 'i-video-ia', 'Video reale': 'i-video', Google: 'i-google' };
const iconaTipo = (x) => ICONE_TIPO[x] || 'i-tipo';
const FILTRI = [
  { k: 'persone', nome: 'Responsabili / Collaboratori', breve: 'Responsabile', icona: 'i-team', cerca: 'Cerca una persona', tanti: 'persone' },
  { k: 'clienti', nome: 'Clienti', breve: 'Cliente', icona: 'i-valigetta', cerca: 'Cerca un cliente', tanti: 'clienti' },
  { k: 'tipi', nome: 'Tipo di lavoro', breve: 'Tipo', icona: 'i-tipo', cerca: 'Cerca un tipo di lavoro', tanti: 'tipi' }
];
const filtroDi = (k) => FILTRI.find((x) => x.k === k);
const piatto = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); // senza accenti: «niccolo» trova Niccolò
let FF = null; // il foglio dei filtri aperto: { k: il filtro aperto (null = l'elenco), q: il testo cercato }

// le scelte di un filtro, ognuna con quante task aperte trova insieme agli altri filtri già messi
function scelteDi(k) {
  const F = S.filtri, conta = (base, campo, v) => base.filter((t) => t[campo] === v).length;
  if (k === 'persone') { // scegliere qualcuno fa passare a «Tutte»: si conta lì
    const base = taskDellaVista(false, 'tutte').filter((t) => !t.fatta && passaFiltri(t, 'persone'));
    return [IO, ...Object.keys(PERSONE).filter((x) => x !== IO && x !== 'C')].map((v) => ({ v, nome: PERSONE[v], n: base.filter((t) => diPersona(t, v)).length, si: F.persone.includes(v) }));
  }
  const tutte = taskDellaVista(false), base = tutte.filter((t) => !t.fatta && passaFiltri(t, k));
  if (k === 'clienti') {
    return [...new Set([...tutte.map((t) => t.cliente), ...F.clienti])].sort((a, b) => CLIENTI[a].localeCompare(CLIENTI[b], 'it'))
      .map((v) => ({ v, nome: CLIENTI[v], n: conta(base, 'cliente', v), si: F.clienti.includes(v) }));
  }
  return TIPI.filter((x) => F.tipi.includes(x) || tutte.some((t) => t.tipo === x)).map((v) => ({ v, nome: v, n: conta(base, 'tipo', v), si: F.tipi.includes(v) }));
}
function segnaTesto(nome, q) { // evidenzia il pezzo cercato (senza accenti gli indici restano quelli del nome)
  const i = q ? piatto(nome).indexOf(q) : -1;
  return i < 0 ? esc(nome) : `${esc(nome.slice(0, i))}<mark>${esc(nome.slice(i, i + q.length))}</mark>${esc(nome.slice(i + q.length))}`;
}
function sceltaHTML(k, s, q) {
  const av = k === 'persone' ? `<span class="lettera" data-p="${s.v}">${s.v}</span>` : k === 'clienti' ? casellaCliente(s.v) : `<span class="ff-av ff-tipo">${ic(iconaTipo(s.v), 20)}</span>`; // ogni cliente con la sua casella colorata, come nel resto del gestionale (controllo finale 14/12; prima la valigetta)
  return `<button type="button" class="ff-opz${s.si ? ' si' : ''}" data-cat="${k}" data-v="${esc(s.v)}" aria-pressed="${s.si}">${av}<span class="ff-nome">${segnaTesto(s.nome, q)}${k === 'persone' && s.v === IO ? '<small> · tu</small>' : ''}</span><span class="ff-n" title="Task aperte">${s.n}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`;
}
function sezioneScelte(k, q, dentro) {
  const x = filtroDi(k), l = scelteDi(k).filter((s) => !q || piatto(s.nome).includes(q));
  if (!l.length) return dentro ? `<div class="f-nome">${esc(x.nome)}</div><p class="ff-vuoto">${q ? `Niente con «${esc(FF.q.trim())}».` : 'Niente da scegliere.'}</p>` : '';
  const nota = k !== 'persone' ? '' : [S.vista.dafare === 'mie' && 'Scegliendo qualcuno la vista passa a «Tutte».', S.filtri.tocca === 'cliente' && 'Con «Al cliente»: le task dei clienti che segue.'].filter(Boolean).map((x) => `<p class="ff-nota">${x}</p>`).join('');
  return `<div class="f-nome">${esc(x.nome)}</div>${nota}<div class="riquadro ff-elenco" role="group" aria-label="${esc(x.nome)}">${l.map((s) => sceltaHTML(k, s, q)).join('')}</div>`;
}
/* in alto i filtri messi, come Linear (Luca 12/12), senza «è» («si capisce»); tocco sulla riga = lo cambi, × = lo togli.
   Ogni cliente scelto ha la sua riga («Cliente  Hotel Belvedere  ×»); collaboratori e tipi di lavoro stanno su una riga
   sola con accanto solo i simboli: le lettere colorate e le icone (Luca). Al posto del vecchio «Mostra N task». */
function filtriMessiHTML() {
  const F = S.filtri, righe = [];
  const riga = (nome, dentro, cat, togli, detto) => `<div class="ff-messo"><button type="button" class="ff-messo-apri" data-cat="${cat}" aria-label="${esc(detto)}. Tocca per cambiare"><span class="ff-messo-nome">${nome}</span>${dentro}</button><button type="button" class="ff-togli" ${togli} aria-label="Togli: ${esc(detto)}" title="Togli">${ic('i-chiudi', 18)}</button></div>`;
  if (F.persone.length) righe.push(riga(F.persone.length > 1 ? 'Responsabili' : 'Responsabile', `<span class="ff-simboli">${F.persone.map((p) => `<span class="lettera" data-p="${p}" title="${esc(PERSONE[p])}">${p}</span>`).join('')}</span>`, 'persone', 'data-togli="persone"', `Responsabili: ${F.persone.map((p) => PERSONE[p]).join(', ')}`));
  F.clienti.forEach((c) => righe.push(riga('Cliente', `<span class="ff-val">${ic('i-valigetta', 16)}<span>${esc(CLIENTI[c])}</span></span>`, 'clienti', `data-togli="clienti" data-v="${c}"`, `Cliente: ${CLIENTI[c]}`)));
  if (F.tipi.length) righe.push(riga(F.tipi.length > 1 ? 'Tipi' : 'Tipo', `<span class="ff-simboli">${F.tipi.map((x) => `<span class="ff-simbolo" title="${esc(x)}">${ic(iconaTipo(x), 16)}</span>`).join('')}</span>`, 'tipi', 'data-togli="tipi"', `Tipo di lavoro: ${F.tipi.join(', ')}`));
  if (F.tocca === 'cliente') righe.push(`<div class="ff-messo"><span class="ff-messo-apri"><span class="ff-messo-nome">A chi tocca</span><span class="ff-val">${ic('i-passa', 16)}<span>Al cliente</span></span></span><button type="button" class="ff-togli" data-togli="tocca" aria-label="Togli il filtro A chi tocca" title="Togli">${ic('i-chiudi', 18)}</button></div>`);
  return righe.length ? `<div class="f-nome">Filtri attivi</div><div class="riquadro ff-messi">${righe.join('')}</div>` : '';
}
function disegnaFiltri(f, soloCorpo) {
  const k = FF.k, q = piatto(FF.q.trim());
  f.classList.toggle('alto', !!(k || q));
  if (!soloCorpo) {
    f.querySelector('.ff-sx').innerHTML = k ? `<button type="button" class="ff-indietro" data-azione="indietro" aria-label="Torna a tutti i filtri" title="Tutti i filtri">${ic('i-indietro', 20)}</button>` : ic('i-filtri', 20);
    const campo = f.querySelector('.ff-cerca input');
    campo.placeholder = k ? filtroDi(k).cerca : 'Cerca tra i filtri';
    campo.setAttribute('aria-label', campo.placeholder);
    campo.value = FF.q;
  }
  const corpo = f.querySelector('.ff-corpo');
  if (k) corpo.innerHTML = sezioneScelte(k, q, true);
  else if (q) corpo.innerHTML = FILTRI.map((x) => sezioneScelte(x.k, q, false)).join('') || `<p class="ff-vuoto">Nessun filtro con «${esc(FF.q.trim())}».</p>`;
  else {
    const righe = FILTRI.map((x) => { // come Linear, qui solo i nomi: le scelte stanno in «Filtri attivi»
      const icona = x.k === 'tipi' && S.filtri.tipi.length === 1 ? iconaTipo(S.filtri.tipi[0]) : x.icona; // un tipo scelto: il suo simbolo (Luca)
      return `<button type="button" class="ff-riga" data-cat="${x.k}" aria-label="${esc(x.nome)}">${ic(icona)}<span class="ff-nome">${esc(x.nome)}</span>${ic('i-avanti', 18)}</button>`;
    }).join('');
    corpo.innerHTML = `${filtriMessiHTML()}<div class="f-nome">Tutti i filtri</div><div class="riquadro ff-elenco">${righe}<div class="ff-riga ff-tocca">${ic('i-passa')}<span class="ff-nome">A chi tocca</span>${switchHTML(TOCCA, S.filtri.tocca, 'A chi tocca')}</div></div>`;
  }
  corpo.querySelectorAll('.sw-filtro').forEach(posaLente);
}
// il foglio cambia altezza con un'animazione (elenco ⇄ allargato)
function altezzaMorbida(f, cambia) {
  const da = f.getBoundingClientRect().height;
  cambia();
  if (piano.matches) return;
  clearTimeout(f.timerAltezza); f.style.height = '';
  const a = f.getBoundingClientRect().height;
  if (Math.abs(a - da) < 2) return;
  f.style.height = `${da}px`; void f.offsetHeight; f.style.height = `${a}px`;
  f.timerAltezza = setTimeout(() => { f.style.height = ''; }, 330);
}
const dentroUnFiltro = () => !!((FF && (FF.k || FF.q.trim())) || (FS && (FS.k || FS.q.trim())));
function tornaAiFiltri() {
  const f = $('#foglio');
  if (FS) { FS.k = null; FS.q = ''; altezzaMorbida(f, () => disegnaFiltriSez(f)); return; }
  FF.k = null; FF.q = '';
  altezzaMorbida(f, () => disegnaFiltri(f));
}
function apriFiltri() {
  FF = { k: null, q: '' };
  apriFoglio('filtri', `
    <div class="ff-testa">
      <label class="cerca-campo ff-cerca"><span class="ff-sx"></span><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"></label>
      <button type="button" class="ff-chiudi" data-azione="chiudi" aria-label="Chiudi i filtri" title="Chiudi (Esc)">${ic('i-chiudi', 20)}<span class="testo-esc">Esc</span></button>
    </div>
    <div class="ff-corpo"></div>`, (f) => {
    disegnaFiltri(f);
    const campo = f.querySelector('.ff-cerca input');
    campo.addEventListener('input', () => {
      const prima = f.classList.contains('alto');
      FF.q = campo.value;
      if (dentroUnFiltro() !== prima) altezzaMorbida(f, () => disegnaFiltri(f, true)); else disegnaFiltri(f, true);
    });
    f.onclick = (e) => {
      const riga = e.target.closest('.ff-tocca');
      if (riga) { // A chi tocca, switch come Scheda | Roadmap (Luca 13/12): tocco su una parte = quella, sul nome = l'altra; poi in alto compare (o sparisce) il filtro attivo
        const p = e.target.closest('[data-sw]'), v = p ? p.dataset.sw : altraDi(TOCCA, S.filtri.tocca)[0];
        if (v === S.filtri.tocca) return;
        S.filtri.tocca = v; scegliSwitch(riga.querySelector('.sw-filtro'), v);
        navigator.vibrate?.(6); render();
        dopo(300, () => { if (FF && !dentroUnFiltro()) altezzaMorbida(f, () => disegnaFiltri(f)); });
        return;
      }
      const b = e.target.closest('button'); if (!b) return;
      const azione = b.dataset.azione;
      if (azione === 'chiudi') { chiudiFoglio(); return; }
      if (azione === 'indietro') { tornaAiFiltri(); return; }
      if (b.dataset.togli) { // la × di un filtro attivo: via subito, l'elenco dietro si aggiorna
        const k = b.dataset.togli;
        if (k === 'tocca') S.filtri.tocca = 'noi';
        else if (k === 'clienti' && b.dataset.v) S.filtri.clienti = S.filtri.clienti.filter((c) => c !== Number(b.dataset.v)); // solo quel cliente
        else S.filtri[k] = [];
        navigator.vibrate?.(6); render();
        altezzaMorbida(f, () => disegnaFiltri(f));
        return;
      }
      if (b.dataset.cat && (b.classList.contains('ff-riga') || b.classList.contains('ff-messo-apri'))) { FF.k = b.dataset.cat; FF.q = ''; altezzaMorbida(f, () => disegnaFiltri(f)); f.querySelector('.ff-corpo').scrollTop = 0; return; }
      if (b.classList.contains('ff-opz')) { // come Linear: la scelta vale subito e si torna all'elenco, con il filtro in alto
        const k = b.dataset.cat, v = k === 'clienti' ? Number(b.dataset.v) : b.dataset.v, l = S.filtri[k], si = !l.includes(v);
        if (si) l.push(v); else l.splice(l.indexOf(v), 1);
        if (k === 'persone' && si && S.vista.dafare === 'mie') S.vista.dafare = 'tutte'; // in «Solo mie» ci sono solo le tue
        navigator.vibrate?.(6); render();
        b.classList.toggle('si', si); b.setAttribute('aria-pressed', si);
        dopo(150, () => { if (FF) tornaAiFiltri(); });
      }
    };
  });
  alChiudere = () => { FF = null; };
}

/* ── 5b · filtri di Clienti, Novità e Conti (Luca 13/12: «fai i filtri come avevi proposto tu + la mia idea del filtro
   veloce») ────────────────────────────────────────────────────────────────────────────────────────────────────────
   Lo stesso foglio di Da fare, come Linear: l'elenco dei filtri, toccandone uno le sue scelte con la ricerca e quanti
   risultati dà ognuna, «Filtri attivi» in alto con la ×, il numero sul cerchio. Le scelte a due sono il «filtro veloce» di
   Luca (come «A chi tocca»): dal 13/12 uno switch come Scheda | Roadmap, prima una pillola che girava. Entrate e Spese restano le caselle in cima ai Conti. */
const COSA_NOVITA = ['Task', 'Note', 'Pagamenti', 'File', 'Consegne'];
const ICONE_COSA = { Task: 'i-dafare', Note: 'i-matita', Pagamenti: 'i-conti', File: 'i-nuvola', Consegne: 'i-traguardo' };
const clientiOrdinati = () => Object.keys(CLIENTI).map(Number).filter((c) => c !== 0).sort((x, y) => CLIENTI[x].localeCompare(CLIENTI[y], 'it'));
const avIcona = (icona, classe = '') => `<span class="ff-av${classe}">${ic(icona, 15)}</span>`;
const listaClienti = { k: 'clienti', nome: 'Clienti', breve: 'Cliente', icona: 'i-valigetta', cerca: 'Cerca un cliente', numeri: true, scelte: () => clientiOrdinati().map((v) => ({ v, nome: CLIENTI[v] })), av: (x) => casellaCliente(x.v) }; // la casella colorata del cliente, come in Da fare (controllo finale 14/12; prima la valigetta)
const metodoDi = (x, kind) => (kind === 'pag' ? null : x.tipo === 'spesa' ? x.metodo : x.come);
const FILTRI_SEZ = {
  clienti: {
    liste: [
      { k: 'persone', nome: 'Responsabili / Collaboratori', breve: 'Responsabile', icona: 'i-team', cerca: 'Cerca una persona', scelte: () => [IO, ...Object.keys(PERSONE).filter((p) => p !== IO && p !== 'C')].map((v) => ({ v, nome: PERSONE[v] })), av: (x) => `<span class="lettera" data-p="${x.v}">${x.v}</span>` },
      { k: 'tipi', nome: 'Tipo di lavoro', breve: 'Tipo', icona: 'i-tipo', cerca: 'Cerca un tipo di lavoro', scelte: () => TIPI_LAVORO.map((v) => ({ v, nome: v })), av: (x) => `<span class="ff-av ff-tipo">${ic(iconaTipo(x.v), 20)}</span>` },
      { k: 'stati', nome: 'Stato del servizio', breve: 'Stato', icona: 'i-traguardo', cerca: 'Cerca uno stato', scelte: () => STATI_SERVIZIO.map((v) => ({ v, nome: v })), av: () => avIcona('i-traguardo') }
    ],
    pillola: { k: 'soldi', nome: 'Pagamenti', icona: 'i-conti', coppie: [['tutti', 'Tutti'], ['incassare', 'Da incassare']] },
    tutti: (k) => Object.keys(SCHEDE).map(Number).filter((c) => k === 'persone' || S.vista.clienti === 'tutti' || segueIo(c)).map((c) => ({ x: c })),
    passa: ({ x: c }, F, salta) => (salta === 'persone' || !F.persone.length || F.persone.some((p) => SCHEDE[c].persone.includes(p)))
      && (salta === 'tipi' || !F.tipi.length || SCHEDE[c].servizi.some((x) => F.tipi.includes(x.tipo)))
      && (salta === 'stati' || !F.stati.length || SCHEDE[c].servizi.some((x) => F.stati.includes(x.stato)))
      && (F.soldi !== 'incassare' || mancaDi(c) > 0),
    conta: ({ x: c }, k, v) => (k === 'persone' ? SCHEDE[c].persone.includes(v) : k === 'tipi' ? SCHEDE[c].servizi.some((x) => x.tipo === v) : SCHEDE[c].servizi.some((x) => x.stato === v))
  },
  novita: {
    liste: [
      { k: 'da', nome: 'Da chi', icona: 'i-team', cerca: 'Cerca chi', scelte: () => [['claude', 'Claude'], ['cliente', 'I clienti'], ...Object.keys(PERSONE).filter((p) => p !== 'C').map((p) => [p, PERSONE[p]])].map(([v, nome]) => ({ v, nome })),
        av: (x) => (x.v === 'claude' ? avIcona('i-scintilla', ' ff-claude') : x.v === 'cliente' ? avIcona('i-valigetta') : `<span class="lettera" data-p="${x.v}">${x.v}</span>`) },
      listaClienti,
      { k: 'cosa', nome: 'Cosa', icona: 'i-tipo', cerca: 'Cerca', scelte: () => COSA_NOVITA.map((v) => ({ v, nome: v })), av: (x) => avIcona(ICONE_COSA[x.v]) }
    ],
    pillola: { k: 'vedere', nome: 'Non lette', icona: 'i-novita', coppie: [['tutte', 'Tutte'], ['davedere', 'Non lette']] }, // Luca 13/12: «Non lette» (prima «Da vedere»)
    tutti: () => NOVITA.filter((n) => S.vista.novita === 'tutte' || n.mia).map((n) => ({ x: n })),
    passa: ({ x: n }, F, salta) => (salta === 'da' || !F.da.length || F.da.includes(n.da))
      && (salta === 'clienti' || !F.clienti.length || F.clienti.includes(n.cliente))
      && (salta === 'cosa' || !F.cosa.length || F.cosa.includes(n.cosa))
      && (F.vedere !== 'davedere' || n.nuova),
    conta: ({ x: n }, k, v) => (k === 'da' ? n.da === v : k === 'clienti' ? n.cliente === v : n.cosa === v)
  },
  conti: {
    liste: [
      listaClienti,
      { k: 'categorie', nome: 'Categoria delle spese', breve: 'Categoria', icona: 'i-esce', cerca: 'Cerca una categoria', scelte: () => CATEGORIE_SPESA.map((v) => ({ v, nome: v })), av: (x) => avIcona(iconaCategoria(x.v)) },
      { k: 'come', nome: 'Come', icona: 'i-conti', cerca: 'Cerca', scelte: () => METODI.map((v) => ({ v, nome: v })), av: () => avIcona('i-conti') }
    ],
    pillola: { k: 'banca', nome: 'Banca', icona: 'i-spunta', coppie: [['tutti', 'Tutti'], ['da', 'Da contabilizzare']] },
    tutti: () => [...MOVIMENTI.map((x) => ({ x, kind: 'mov' })), ...PROGRAMMATE.map((x) => ({ x, kind: 'prog' })), ...PAGAMENTI.map((x) => ({ x, kind: 'pag' }))],
    passa: ({ x, kind }, F, salta) => (salta === 'clienti' || !F.clienti.length || F.clienti.includes(x.cliente))
      && (salta === 'categorie' || !F.categorie.length || (kind !== 'pag' && x.tipo === 'spesa' && F.categorie.includes(x.come)))
      && (salta === 'come' || !F.come.length || F.come.includes(metodoDi(x, kind)))
      && (F.banca !== 'da' || (kind === 'mov' && daContabilizzare(x) && !contanti(x))),
    conta: ({ x, kind }, k, v) => (k === 'clienti' ? x.cliente === v : k === 'categorie' ? kind !== 'pag' && x.tipo === 'spesa' && x.come === v : metodoDi(x, kind) === v)
  }
};
const passaSez = (sez, x, kind) => FILTRI_SEZ[sez].passa({ x, kind }, S.filtriSez[sez]);
function filtriAttiviSez(sez = S.sez) {
  const C = FILTRI_SEZ[sez]; if (!C) return 0;
  const F = S.filtriSez[sez];
  return C.liste.filter((L) => F[L.k].length).length + (F[C.pillola.k] !== C.pillola.coppie[0][0] ? 1 : 0);
}
let FS = null; // il foglio dei filtri di Clienti, Novità o Conti: { k: il filtro aperto, q: il testo cercato }
function scelteSez(k) {
  const C = FILTRI_SEZ[S.sez], F = S.filtriSez[S.sez], L = C.liste.find((x) => x.k === k);
  const base = C.tutti(k).filter((it) => C.passa(it, F, k));
  return L.scelte().map((x) => ({ ...x, n: base.filter((it) => C.conta(it, k, x.v)).length, si: F[k].includes(x.v) }));
}
function sezioneScelteSez(k, q, dentro) {
  const L = FILTRI_SEZ[S.sez].liste.find((x) => x.k === k), l = scelteSez(k).filter((x) => !q || piatto(x.nome).includes(q));
  if (!l.length) return dentro ? `<div class="f-nome">${esc(L.nome)}</div><p class="ff-vuoto">${q ? `Niente con «${esc(FS.q.trim())}».` : 'Niente da scegliere.'}</p>` : '';
  return `<div class="f-nome">${esc(L.nome)}</div><div class="riquadro ff-elenco" role="group" aria-label="${esc(L.nome)}">${l.map((x) => `<button type="button" class="ff-opz${x.si ? ' si' : ''}" data-cat="${k}" data-v="${esc(x.v)}" aria-pressed="${x.si}">${L.av(x)}<span class="ff-nome">${segnaTesto(x.nome, q)}${k === 'persone' && x.v === IO ? '<small> · tu</small>' : ''}</span><span class="ff-n" title="Risultati">${x.n}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`).join('')}</div>`;
}
function filtriMessiSez() {
  const C = FILTRI_SEZ[S.sez], F = S.filtriSez[S.sez], righe = [];
  const riga = (cat, nome, valore, detto, apri = true) => `<div class="ff-messo">${apri ? `<button type="button" class="ff-messo-apri" data-cat="${cat}" aria-label="${esc(detto)}. Tocca per cambiare">` : '<span class="ff-messo-apri">'}<span class="ff-messo-nome">${esc(nome)}</span><span class="ff-val"><span>${esc(valore)}</span></span>${apri ? '</button>' : '</span>'}<button type="button" class="ff-togli" data-togli="${cat}" aria-label="Togli: ${esc(detto)}" title="Togli">${ic('i-chiudi', 18)}</button></div>`;
  C.liste.forEach((L) => {
    if (!F[L.k].length) return;
    const nomi = L.scelte().filter((x) => F[L.k].includes(x.v)).map((x) => x.nome).join(', ');
    righe.push(riga(L.k, L.breve || L.nome, nomi, `${L.nome}: ${nomi}`)); // il nome corto, come in Da fare
  });
  const P = C.pillola;
  if (F[P.k] !== P.coppie[0][0]) righe.push(riga(P.k, P.nome, nomeDi(P.coppie, F[P.k]), `${P.nome}: ${nomeDi(P.coppie, F[P.k])}`, false));
  return righe.length ? `<div class="f-nome">Filtri attivi</div><div class="riquadro ff-messi">${righe.join('')}</div>` : '';
}
function disegnaFiltriSez(f, soloCorpo) {
  const C = FILTRI_SEZ[S.sez], F = S.filtriSez[S.sez], k = FS.k, q = piatto(FS.q.trim());
  f.classList.toggle('alto', !!(k || q));
  if (!soloCorpo) {
    f.querySelector('.ff-sx').innerHTML = k ? `<button type="button" class="ff-indietro" data-azione="indietro" aria-label="Torna a tutti i filtri" title="Tutti i filtri">${ic('i-indietro', 20)}</button>` : ic('i-filtri', 20);
    const campo = f.querySelector('.ff-cerca input');
    campo.placeholder = k ? C.liste.find((x) => x.k === k).cerca : 'Cerca tra i filtri';
    campo.setAttribute('aria-label', campo.placeholder);
    campo.value = FS.q;
  }
  const corpo = f.querySelector('.ff-corpo'), P = C.pillola;
  if (k) corpo.innerHTML = sezioneScelteSez(k, q, true);
  else if (q) corpo.innerHTML = C.liste.map((L) => sezioneScelteSez(L.k, q, false)).join('') || `<p class="ff-vuoto">Nessun filtro con «${esc(FS.q.trim())}».</p>`;
  else corpo.innerHTML = `${filtriMessiSez()}<div class="f-nome">Tutti i filtri</div><div class="riquadro ff-elenco">${C.liste.map((L) => `<button type="button" class="ff-riga" data-cat="${L.k}" aria-label="${esc(L.nome)}">${ic(L.icona)}<span class="ff-nome">${esc(L.nome)}</span>${ic('i-avanti', 18)}</button>`).join('')}<div class="ff-riga ff-tocca">${ic(P.icona)}<span class="ff-nome">${esc(P.nome)}</span>${switchHTML(P.coppie, F[P.k], P.nome)}</div></div>`;
  corpo.querySelectorAll('.sw-filtro').forEach(posaLente);
}
function apriFiltriSez() {
  FS = { k: null, q: '' };
  apriFoglio('filtri', `
    <div class="ff-testa">
      <label class="cerca-campo ff-cerca"><span class="ff-sx"></span><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="search"></label>
      <button type="button" class="ff-chiudi" data-azione="chiudi" aria-label="Chiudi i filtri" title="Chiudi (Esc)">${ic('i-chiudi', 20)}<span class="testo-esc">Esc</span></button>
    </div>
    <div class="ff-corpo"></div>`, (f) => {
    disegnaFiltriSez(f);
    const campo = f.querySelector('.ff-cerca input');
    campo.addEventListener('input', () => {
      const prima = f.classList.contains('alto');
      FS.q = campo.value;
      if (dentroUnFiltro() !== prima) altezzaMorbida(f, () => disegnaFiltriSez(f, true)); else disegnaFiltriSez(f, true);
    });
    f.onclick = (e) => {
      const C = FILTRI_SEZ[S.sez], F = S.filtriSez[S.sez], P = C.pillola, riga = e.target.closest('.ff-tocca');
      if (riga) { // il filtro veloce (Luca), switch come Scheda | Roadmap (13/12): tocco su una parte = quella, sul nome = l'altra
        const p = e.target.closest('[data-sw]'), v = p ? p.dataset.sw : altraDi(P.coppie, F[P.k])[0];
        if (v === F[P.k]) return;
        F[P.k] = v; scegliSwitch(riga.querySelector('.sw-filtro'), v);
        navigator.vibrate?.(6); render();
        dopo(300, () => { if (FS && !dentroUnFiltro()) altezzaMorbida(f, () => disegnaFiltriSez(f)); });
        return;
      }
      const b = e.target.closest('button'); if (!b) return;
      const azione = b.dataset.azione;
      if (azione === 'chiudi') { chiudiFoglio(); return; }
      if (azione === 'indietro') { tornaAiFiltri(); return; }
      if (b.dataset.togli) { // la × di un filtro attivo: via subito, l'elenco dietro si aggiorna
        const k = b.dataset.togli;
        F[k] = k === P.k ? P.coppie[0][0] : [];
        navigator.vibrate?.(6); render();
        altezzaMorbida(f, () => disegnaFiltriSez(f));
        return;
      }
      if (b.dataset.cat && (b.classList.contains('ff-riga') || b.classList.contains('ff-messo-apri'))) { FS.k = b.dataset.cat; FS.q = ''; altezzaMorbida(f, () => disegnaFiltriSez(f)); f.querySelector('.ff-corpo').scrollTop = 0; return; }
      if (b.classList.contains('ff-opz')) { // come Linear: la scelta vale subito e si torna all'elenco, con il filtro in alto
        const k = b.dataset.cat, L = C.liste.find((x) => x.k === k), v = L.numeri ? Number(b.dataset.v) : b.dataset.v, l = F[k], si = !l.includes(v);
        if (si) l.push(v); else l.splice(l.indexOf(v), 1);
        if (S.sez === 'clienti' && k === 'persone' && si && v !== IO && S.vista.clienti === 'miei') S.vista.clienti = 'tutti'; // in «Solo miei» ci sono solo i tuoi
        navigator.vibrate?.(6); render();
        b.classList.toggle('si', si); b.setAttribute('aria-pressed', si);
        dopo(150, () => { if (FS) tornaAiFiltri(); });
      }
    };
  });
  alChiudere = () => { FS = null; };
}

/* ── 6 · nuova task (tasto fisso a destra) ──────────────────────────────────── */
// da.cliente = cliente già scelto, da.poi = dove tornare dopo il salvataggio (dal + della scheda del cliente)
/* ── 6 · Nuova task come Linear (Luca 12/12, disegno su Figma colonna 7, dal suo video di Linear) ──────
   La scheda prende tutta l'altezza: × in alto a sinistra, la freccia per salvare in alto a destra (crema quando c'è il
   titolo), titolo e dettagli; in basso, sopra la tastiera, le pillole dei campi (cliente, scadenza, chi la fa, tipo) che
   scorrono di lato. Ogni pillola apre una scheda al centro: titolo, ×, ricerca quando le voci sono tante, l'elenco con la ✓
   sulla scelta; toccare una voce la sceglie e chiude. La scadenza ha le scelte veloci, il calendario per un giorno preciso e
   l'ora (lì la tastiera si chiude). Indietro chiude solo la scheda. */
const GIORNI_LUNGHI = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
const TIPI_LAVORO = ['Sito', 'Landing', 'Social', 'Google', 'Video reale', 'Video IA'];
const gDaData = (d) => Math.round((d - OGGI) / 864e5);
const testoScadenza = (g, ora) => {
  if (g == null) return 'Senza scadenza';
  const base = g === 0 ? 'Oggi' : g === 1 ? 'Domani' : g > 1 && g < 7 ? GIORNI_LUNGHI[giorno(g).getDay()] : dataCorta(g);
  return ora ? base + ', ' + ora : base;
};
// una voce delle schede dei campi (cliente, scadenza, chi la fa, tipo); usata anche da Riprogramma nella task aperta
const voceCampo = (valore, segno, nome, scelta, sotto) => '<button type="button" class="nv-voce' + (scelta ? ' si' : '') + '" data-valore="' + esc(valore) + '"><span class="nv-v-segno">' + segno + '</span><span class="nv-v-nome">' + esc(nome) + '</span>' + (sotto ? '<span class="nv-v-sotto">' + esc(sotto) + '</span>' : '') + (scelta ? '<span class="nv-v-ok">' + ic('i-spunta', 18) + '</span>' : '') + '</button>';
// la scadenza: scelte veloci, il calendario del mese (b = { g, ora }) e l'ora facoltativa
function scadenzaHTML(b, mese, opz = {}) {
  // «Fra una settimana» tolto (Luca 12/12): per i giorni più in là c'è il calendario; di domenica «Lunedì» è già «Domani»
  const veloci = opz.veloci || [[0, 'Oggi'], [1, 'Domani'], ...(finoALunedi() > 1 ? [[finoALunedi(), 'Lunedì']] : [])];
  let html = veloci.map(([g, n]) => voceCampo(g, ic(g < 2 && g >= 0 ? 'i-orologio' : 'i-calendario', 20), n, b.g === g, giornoBreve(giorno(g)))).join('') +
    (opz.senzaScadenza === false ? '' : voceCampo('', ic('i-nessuna', 20), 'Senza scadenza', b.g == null));
  const y = mese.getFullYear(), m = mese.getMonth(), primo = (new Date(y, m, 1).getDay() + 6) % 7, nGiorni = new Date(y, m + 1, 0).getDate();
  let celle = ['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((x) => '<span class="gs">' + x + '</span>').join('') + '<span></span>'.repeat(primo);
  for (let d = 1; d <= nGiorni; d++) {
    const g = gDaData(new Date(y, m, d));
    celle += '<button type="button" class="' + [g < 0 && 'passato', g === 0 && 'oggi', g === b.g && 'si'].filter(Boolean).join(' ') + '" data-g="' + g + '" aria-label="' + d + ' ' + MESI_LUNGHI[m] + '"><span>' + d + '</span></button>';
  }
  html += '<div class="nv-cal"><div class="nv-cal-testa"><b>' + MESI_LUNGHI[m] + ' ' + y + '</b><button type="button" data-mese="-1" aria-label="Mese prima">' + ic('i-indietro', 18) + '</button><button type="button" data-mese="1" aria-label="Mese dopo">' + ic('i-avanti', 18) + '</button></div><div class="nv-cal-griglia">' + celle + '</div></div>';
  if (opz.ora === false) return html;
  html += b.ora
    ? '<div class="nv-voce nv-ora"><span class="nv-v-segno">' + ic('i-orologio', 20) + '</span><span class="nv-v-nome">Ora</span><input type="time" value="' + b.ora + '" aria-label="Ora"><button type="button" class="nv-ora-togli" data-azione="togli-ora" aria-label="Togli l\'ora">' + ic('i-chiudi', 16) + '</button></div>'
    : '<button type="button" class="nv-voce" data-azione="aggiungi-ora"><span class="nv-v-segno">' + ic('i-orologio', 20) + '</span><span class="nv-v-nome">Aggiungi un\'ora</span><span class="nv-v-sotto">facoltativa</span></button>';
  return html;
}
/* le aggiunte del «+» (13/12 notte, con il via libera di Luca): tutte come «Nuova task» (Linear). Per ognuna i testi, le
   pillole dei campi e cosa fa la freccia; la task resta com'era. Spesa ed entrata hanno l'importo grande in alto. */
const CATEGORIE_SPESA = ['Strumenti e abbonamenti', 'Pubblicità', 'Attrezzatura', 'Trasferte', 'Collaboratori', 'Contributi INPS', 'Altro']; // «Contributi INPS» (13/12): il PDF dei Conti li conta a parte
const METODI = ['Bonifico', 'Contanti', 'Carta', 'PayPal'];
const MODI_NUOVA = {
  task: { titolo: 'Nuova task', dettagli: 'Aggiungi dettagli', campi: ['cliente', 'scadenza', 'chi', 'tipo'], salva: 'Salva la task' },
  appuntamento: { titolo: 'Nuovo appuntamento', dettagli: 'Dove, cosa portare', campi: ['cliente', 'scadenza', 'chi'], nomi: { scadenza: 'Giorno e ora', chi: 'Chi ci va' }, bozza: { ora: '10:00' }, salva: 'Salva l’appuntamento' },
  cliente: { titolo: 'Nome del cliente', dettagli: 'Città', campi: ['chi', 'tipo'], nomi: { chi: 'Chi lo segue', tipo: 'Primo servizio' }, salva: 'Salva il cliente' },
  servizio: { titolo: 'Nome del servizio', dettagli: 'Note (facoltative)', campi: ['cliente', 'tipo', 'stato'], salva: 'Salva il servizio', servono: ['cliente', 'tipo'] },
  spesa: { titolo: 'Cosa hai pagato', importo: true, campi: ['scadenza', 'categoria', 'cliente'], nomi: { scadenza: 'Giorno', cliente: 'Per chi' }, bozza: { cliente: 0 }, passato: true, salva: 'Salva la spesa' },
  entrata: { titolo: 'Cosa è entrato', importo: true, campi: ['cliente', 'scadenza', 'metodo'], nomi: { scadenza: 'Giorno' }, passato: true, salva: 'Salva l’entrata', servono: ['cliente'] }
};
const importoDa = (s) => { const n = Number(String(s).replace(/\s|€/g, '').replace(/\./g, '').replace(',', '.')); return Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : 0; };
let chiudiSchedaNuova = null; // c'è quando una scheda dei campi è aperta: Indietro chiude quella
const schedaNuovaAperta = () => { const x = document.querySelector('#foglio.f-nuova .nv-scheda'); return !!x && !x.hidden; };
function apriNuova(da = {}) {
  const M = MODI_NUOVA[da.modo] || MODI_NUOVA.task, modo = MODI_NUOVA[da.modo] ? da.modo : 'task';
  const bozza = { cliente: da.cliente ?? null, g: 0, ora: '', chi: IO, tipo: null, stato: STATI_SERVIZIO[0], categoria: null, metodo: METODI[0], ...M.bozza };
  if (da.cliente != null) bozza.cliente = da.cliente;
  let mese = null, campo = null; // il mese del calendario, il campo con la scheda aperta
  const TITOLI_CAMPI = { cliente: 'Cliente', scadenza: 'Scadenza', chi: 'Responsabile', tipo: 'Tipo di lavoro', stato: 'Stato', categoria: 'Categoria', metodo: 'Come', ...M.nomi };
  const CERCA_CAMPI = { cliente: 'Cerca un cliente…', chi: 'Assegna a…' };
  const opzScadenza = M.passato ? { veloci: [[0, 'Oggi'], [-1, 'Ieri']], senzaScadenza: false, ora: false } : modo === 'appuntamento' ? { senzaScadenza: false } : {};
  const lettera = (p) => '<span class="lettera' + (p === 'C' ? ' c' : '') + '" data-p="' + p + '">' + p + '</span>';
  apriFoglio('nuova', '<div class="nv-tutto" data-modo="' + modo + '">' +
    '<div class="nv-testa"><button type="button" class="nv-chiudi" data-azione="chiudi" aria-label="Chiudi senza salvare" title="Chiudi (Esc)">' + ic('i-chiudi', 22) + '<span class="testo-esc">Esc</span></button>' +
    '<button type="button" class="nv-salva" data-azione="salva" aria-label="' + M.salva + '" title="Salva" disabled>' + ic('i-su', 20) + '</button></div>' +
    (M.importo ? '<label class="nv-importo"><input id="nv-importo" inputmode="decimal" placeholder="0" autocomplete="off" aria-label="Importo in euro"><span aria-hidden="true">€</span></label>' : '') +
    '<input class="nv-titolo" id="nv-titolo" placeholder="' + M.titolo + '" autocomplete="off" enterkeyhint="done" aria-label="' + M.titolo + '">' +
    (M.dettagli ? '<input class="nv-dettagli" id="nv-dettagli" placeholder="' + M.dettagli + '" autocomplete="off" aria-label="' + M.dettagli + '">' : '') +
    '<div class="nv-spazio"></div>' +
    '<div class="nv-campi" role="group" aria-label="Campi">' + M.campi.map((k) => '<button type="button" class="nv-campo" data-campo="' + k + '"></button>').join('') + '</div>' +
    '<div class="nv-velo" hidden></div><div class="nv-scheda" role="dialog" aria-modal="true" hidden></div></div>', (f) => {
    const tutto = f.querySelector('.nv-tutto'), titolo = f.querySelector('#nv-titolo'), salvaBtn = f.querySelector('.nv-salva');
    const importo = f.querySelector('#nv-importo'), dettagli = f.querySelector('#nv-dettagli');
    const velo = f.querySelector('.nv-velo'), scheda = f.querySelector('.nv-scheda');
    const pillola = (k) => {
      if (k === 'cliente') { const c = bozza.cliente; return c == null ? [ic('i-valigetta', 16), TITOLI_CAMPI.cliente, true] : [casellaCliente(c), c === 0 ? (modo === 'spesa' ? 'Veniello Studio' : 'Veniello Studio') : CLIENTI[c], false]; }
      if (k === 'scadenza') return [ic(bozza.g == null ? 'i-nessuna' : 'i-calendario', 16), bozza.g === -1 ? 'Ieri' : testoScadenza(bozza.g, bozza.ora), false];
      if (k === 'chi') return [lettera(bozza.chi), PERSONE[bozza.chi], false];
      if (k === 'stato') return [ic('i-traguardo', 16), bozza.stato, false];
      if (k === 'categoria') return bozza.categoria ? [ic(iconaCategoria(bozza.categoria), 16), bozza.categoria, false] : [ic('i-esce', 16), 'Categoria', true];
      if (k === 'metodo') return [ic('i-entra', 16), bozza.metodo, false];
      return bozza.tipo ? [ic(iconaTipo(bozza.tipo), 16), bozza.tipo, false] : [ic('i-tipo', 16), modo === 'task' ? 'Tipo' : TITOLI_CAMPI.tipo, true];
    };
    const pronto = () => !!titolo.value.trim() && (!M.importo || importoDa(importo.value) > 0);
    const aggiorna = () => {
      f.querySelectorAll('[data-campo]').forEach((b) => {
        const [icona, testo, vuoto] = pillola(b.dataset.campo);
        b.innerHTML = icona + '<span>' + esc(testo) + '</span>'; b.classList.toggle('vuoto', vuoto);
        b.setAttribute('aria-label', TITOLI_CAMPI[b.dataset.campo] + ': ' + testo);
      });
      salvaBtn.disabled = !pronto();
    };
    const voceHTML = voceCampo; // le stesse voci le usa Riprogramma, nella task aperta
    const elenchi = {
      cliente: () => [[0, 'Veniello Studio', modo === 'spesa' ? 'nessun cliente' : 'interno'], ...Object.keys(CLIENTI).map(Number).filter((c) => c !== 0).sort((a, b) => CLIENTI[a].localeCompare(CLIENTI[b], 'it')).map((c) => [c, CLIENTI[c], ''])]
        .filter(([v]) => !(v === 0 && (modo === 'servizio' || modo === 'entrata')))
        .map(([v, n, sotto]) => ({ html: voceHTML(v, casellaCliente(v), n, bozza.cliente === v, sotto), cerca: n })),
      chi: () => Object.keys(PERSONE).filter((p) => modo === 'task' || p !== 'C').map((p) => ({ html: voceHTML(p, lettera(p), PERSONE[p], bozza.chi === p, p === 'C' ? 'tocca a lui' : p === IO ? 'tu' : ''), cerca: PERSONE[p] })),
      tipo: () => [...(modo === 'task' ? [['', ic('i-nessuna', 20), 'Nessun tipo']] : []), ...TIPI_LAVORO.map((t) => [t, ic(iconaTipo(t), 20), t])]
        .map(([v, segno, n]) => ({ html: voceHTML(v, segno, n, (bozza.tipo || '') === v), cerca: n })),
      stato: () => STATI_SERVIZIO.map((s) => ({ html: voceHTML(s, ic('i-traguardo', 20), s, bozza.stato === s), cerca: s })),
      categoria: () => CATEGORIE_SPESA.map((s) => ({ html: voceHTML(s, ic(iconaCategoria(s), 20), s, bozza.categoria === s), cerca: s })),
      metodo: () => METODI.map((s) => ({ html: voceHTML(s, ic('i-entra', 20), s, bozza.metodo === s), cerca: s }))
    };
    const disegnaElenco = (q = '') => {
      const voci = elenchi[campo]().filter((x) => !q || piatto(x.cerca).includes(piatto(q)));
      scheda.querySelector('.nv-elenco').innerHTML = voci.length ? voci.map((x) => x.html).join('') : '<p class="nv-vuoto">Nessun risultato.</p>';
    };
    const schedaScadenza = () => scadenzaHTML(bozza, mese, opzScadenza);
    const chiudiScheda = () => {
      if (!campo) return;
      campo = null; chiudiSchedaNuova = null;
      scheda.classList.remove('su'); velo.classList.remove('su');
      dopo(200, () => { if (!campo) { scheda.hidden = true; velo.hidden = true; scheda.innerHTML = ''; } });
    };
    const apriScheda = (k) => {
      campo = k; chiudiSchedaNuova = () => { chiudiScheda(); };
      const testa = '<div class="nv-scheda-testa"><span>' + TITOLI_CAMPI[k] + '</span><button type="button" data-azione="chiudi-scheda" aria-label="Chiudi" title="Chiudi (Esc)">' + ic('i-chiudi', 20) + '<span class="testo-esc">Esc</span></button></div>';
      if (k === 'scadenza') {
        if (!mese) { const d = giorno(bozza.g ?? 0); mese = new Date(d.getFullYear(), d.getMonth(), 1); }
        scheda.innerHTML = testa + '<div class="nv-elenco">' + schedaScadenza() + '</div>';
      } else {
        scheda.innerHTML = testa + (CERCA_CAMPI[k] ? '<label class="nv-cerca">' + ic('i-lente', 18) + '<input type="search" placeholder="' + CERCA_CAMPI[k] + '" autocomplete="off" enterkeyhint="search" aria-label="' + CERCA_CAMPI[k] + '"></label>' : '') + '<div class="nv-elenco"></div>';
        disegnaElenco();
      }
      scheda.setAttribute('aria-label', TITOLI_CAMPI[k]);
      scheda.hidden = false; velo.hidden = false; void scheda.offsetHeight;
      scheda.classList.add('su'); velo.classList.add('su');
      const cerca = scheda.querySelector('.nv-cerca input');
      if (cerca) cerca.focus({ preventScroll: true }); else document.activeElement?.blur?.(); // la tastiera serve solo per cercare
      navigator.vibrate?.(6);
    };
    const salvaTask = () => {
      const testo = titolo.value.trim(); if (!testo) { titolo.focus(); return; }
      const t = { id: prossimoId++, titolo: testo, cliente: bozza.cliente ?? 0, tipo: bozza.tipo, chi: bozza.chi, g: bozza.g, dettagli: dettagli ? dettagli.value.trim() : '' };
      if (bozza.ora && bozza.g != null) t.ora = bozza.ora;
      if (modo === 'appuntamento') { t.app = true; t.tipo = 'Appuntamento'; if (t.g == null) t.g = 0; }
      TASK.push(t);
      const detto = modo === 'appuntamento' ? 'Appuntamento aggiunto' : 'Task aggiunta';
      if (da.poi) { // aggiunta dalla scheda del cliente: si torna lì, con il conto delle task già aggiornato
        render(); da.poi();
        avviso(detto, () => { TASK.splice(TASK.indexOf(t), 1); render(); if ($('#foglio').classList.contains('f-cliente')) da.poi(); });
        return;
      }
      S.filtri = filtriVuoti(); // la task nuova deve vedersi
      if (t.chi === 'C') { S.filtri.tocca = 'cliente'; if (S.vista.dafare === 'mie' && !lavoroPer(t.cliente)) S.vista.dafare = 'tutte'; }
      else if (S.vista.dafare === 'mie' && t.chi !== IO) S.vista.dafare = 'tutte';
      if (S.sez !== 'dafare') S.sez = 'dafare';
      chiudiFoglio(); render();
      const riga = document.querySelector('.riga[data-id="' + t.id + '"]');
      if (riga) { riga.classList.add('aggiunta'); riga.scrollIntoView({ block: 'center', behavior: piano.matches ? 'auto' : 'smooth' }); }
      avviso(detto, () => { TASK.splice(TASK.indexOf(t), 1); render(); });
    };
    const salvaCliente = () => {
      const nome = titolo.value.trim(); if (!nome) { titolo.focus(); return; }
      const c = Math.max(...Object.keys(CLIENTI).map(Number)) + 1;
      CLIENTI[c] = nome;
      SCHEDE[c] = { citta: dettagli.value.trim(), persone: [bozza.chi], tocca: 'noi', contatto: 0, manca: 0, breve: ['Cliente nuovo: qui Claude scriverà il riassunto quando arrivano i primi messaggi.'], servizi: bozza.tipo ? [{ tipo: bozza.tipo, nome: bozza.tipo, stato: STATI_SERVIZIO[0] }] : [] };
      if (S.vista.clienti === 'miei' && bozza.chi !== IO) S.vista.clienti = 'tutti';
      S.sez = 'clienti'; chiudiFoglio(); render();
      dopo(300, () => apriCliente(c));
      avviso('Cliente aggiunto', () => { delete CLIENTI[c]; delete SCHEDE[c]; if ($('#foglio').dataset.cliente == c) chiudiFoglio(); render(); });
    };
    const salvaServizio = () => {
      const nome = titolo.value.trim(); if (!nome) { titolo.focus(); return; }
      const c = bozza.cliente, s = { tipo: bozza.tipo, nome, stato: bozza.stato };
      SCHEDE[c].servizi.push(s); aggiornaTocca(c);
      S.sez = 'clienti'; chiudiFoglio(); render();
      dopo(300, () => apriCliente(c));
      avviso(`Servizio aggiunto a ${CLIENTI[c]}`, () => { const l = SCHEDE[c].servizi; l.splice(l.indexOf(s), 1); aggiornaTocca(c); render(); if ($('#foglio').dataset.cliente == c) apriCliente(c); });
    };
    const salvaMovimento = () => {
      const n = importoDa(importo.value), cosa = titolo.value.trim();
      if (!n) { importo.focus(); return; } if (!cosa) { titolo.focus(); return; }
      const m = { id: prossimoId++, tipo: modo, cosa, importo: n, g: bozza.g ?? 0, come: modo === 'spesa' ? (bozza.categoria || 'Altro') : bozza.metodo, stato: 'da' };
      if ((bozza.g ?? 0) === 0) { const adesso = new Date(); m.ora = `${due(adesso.getHours())}:${due(adesso.getMinutes())}`; }
      if (modo === 'spesa') m.ricevuta = false;
      if (modo === 'spesa') m.metodo = 'Carta';
      if (bozza.cliente) m.cliente = bozza.cliente;
      MOVIMENTI.push(m);
      S.sez = 'conti'; S.contiPeriodo = 'mese'; S.vista.conti = 'questo'; $('#viste').dataset.sez = ''; chiudiFoglio(); scrollTo(0, 0); render();
      const riga = document.querySelector('[data-mov="' + m.id + '"]');
      if (riga) { riga.classList.add('aggiunta'); riga.scrollIntoView({ block: 'center', behavior: piano.matches ? 'auto' : 'smooth' }); }
      avviso(modo === 'spesa' ? `Spesa aggiunta: ${euro(n)}` : `Entrata aggiunta: ${euro(n)}`, () => { MOVIMENTI.splice(MOVIMENTI.indexOf(m), 1); render(); });
    };
    const salva = () => {
      if (!pronto()) { (M.importo && !importoDa(importo.value) ? importo : titolo).focus(); return; }
      const manca = (M.servono || []).find((k) => (k === 'cliente' ? bozza.cliente == null : !bozza[k]));
      if (manca) { apriScheda(manca); avviso(`Scegli ${manca === 'cliente' ? 'il cliente' : manca === 'tipo' ? 'il tipo di lavoro' : 'come'}`); return; }
      if (modo === 'cliente') salvaCliente(); else if (modo === 'servizio') salvaServizio(); else if (M.importo) salvaMovimento(); else salvaTask();
    };
    const scegli = (fai) => { fai(); aggiorna(); chiudiScheda(); titolo.focus({ preventScroll: true }); };
    tutto.addEventListener('click', (e) => {
      if (e.target === velo) { chiudiScheda(); return; }
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.azione;
      if (a === 'chiudi') { chiudiFoglio(); return; }
      if (a === 'salva') { salva(); return; }
      if (a === 'chiudi-scheda') { chiudiScheda(); titolo.focus({ preventScroll: true }); return; }
      if (b.dataset.campo) { if (campo === b.dataset.campo) chiudiScheda(); else apriScheda(b.dataset.campo); return; }
      if (b.dataset.mese) { mese = new Date(mese.getFullYear(), mese.getMonth() + Number(b.dataset.mese), 1); scheda.querySelector('.nv-elenco').innerHTML = schedaScadenza(); return; }
      if (a === 'aggiungi-ora') { bozza.ora = '09:00'; aggiorna(); scheda.querySelector('.nv-elenco').innerHTML = schedaScadenza(); return; }
      if (a === 'togli-ora') { bozza.ora = ''; aggiorna(); scheda.querySelector('.nv-elenco').innerHTML = schedaScadenza(); return; }
      if (b.dataset.g != null) { scegli(() => { bozza.g = Number(b.dataset.g); }); return; }
      if (b.dataset.valore == null || !campo) return;
      const v = b.dataset.valore;
      if (campo === 'cliente') scegli(() => { bozza.cliente = Number(v); });
      else if (campo === 'scadenza') scegli(() => { bozza.g = v === '' ? null : Number(v); });
      else if (campo === 'chi') scegli(() => { bozza.chi = v; });
      else if (campo === 'tipo') scegli(() => { bozza.tipo = v || null; });
      else scegli(() => { bozza[campo] = v; }); // stato, categoria, come
    });
    scheda.addEventListener('input', (e) => { if (e.target.matches('.nv-cerca input')) disegnaElenco(e.target.value); });
    scheda.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.nv-cerca input')) { e.preventDefault(); scheda.querySelector('.nv-voce')?.click(); } });
    scheda.addEventListener('change', (e) => { if (e.target.matches('.nv-ora input')) { bozza.ora = e.target.value; aggiorna(); } });
    titolo.addEventListener('input', aggiorna);
    titolo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); salva(); } });
    if (importo) {
      const larghezza = () => { importo.style.width = (Math.max(1, importo.value.length) + .6) + 'ch'; }; // il simbolo € resta attaccato alle cifre
      larghezza(); importo.addEventListener('input', () => { larghezza(); aggiorna(); });
      importo.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); titolo.focus(); } });
    }
    aggiorna();
    (importo || titolo).focus(); // subito, dentro il tocco: così sul telefono si apre la tastiera
    seguiTastiera();
  });
}

/* ── 5c · Scarica i Conti in PDF (Luca 13/12; disegno su Figma colonna 12, approvato con «Annuale» e «Mensile») ─────────
   Nel menu dei tre puntini dei Conti, per vedere più mesi di fila. Si sceglie il periodo («Annuale»: un anno; «Mensile»:
   da un mese a un altro, anche a cavallo di due anni) e il riepilogo («Generale»: il totale di ogni mese; «Dettagliato»:
   ogni entrata e spesa, mese per mese) e si scarica un PDF A4 schematico, bianco, senza icone (pdf.js).
   Numeri di prova: i movimenti uno per uno ci sono solo per questo mese e per quello scorso; per gli altri l'anteprima se
   li inventa dai totali del mese (sempre uguali), e il piede del PDF lo dice. */
const PERIODI_PDF = [['annuale', 'Annuale'], ['mensile', 'Mensile']];
const RIEPILOGHI_PDF = [['generale', 'Generale'], ['dettagliato', 'Dettagliato']];
const ANNO_ORA = OGGI.getFullYear(), MESE_ORA = OGGI.getMonth();
let SP = null; // le scelte del foglio: restano per la volta dopo
const nomeMesePDF = ([y, m]) => `${MESI_LUNGHI[m]} ${y}`;
const distanzaMesi = (a, b) => (a[0] - b[0]) * 12 + (a[1] - b[1]);
const ggmmPDF = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
const mesiDellAnno = (y) => { const l = []; for (let m = y === ANNO_ORA ? MESE_ORA : 11; m >= 0; m--) l.push([y, m]); return l; }; // dal più nuovo
function totaliMese(y, m) { // [entrate, spese]
  if (y === ANNO_ORA && m === MESE_ORA) return [somma(MOVIMENTI.filter((x) => x.tipo === 'entrata')), somma(MOVIMENTI.filter((x) => x.tipo === 'spesa'))];
  return (y === ANNO_ORA ? MESI_FATTI : MESI_ANNO_SCORSO)[m] || [0, 0];
}
const rigaPDF = (x) => ({ data: giorno(x.g), cosa: x.cosa, importo: x.tipo === 'entrata' ? x.importo : -x.importo,
  dettaglio: (x.tipo === 'entrata' ? [CLIENTI[x.cliente], x.come] : [x.come, x.metodo]).filter(Boolean).join(' · '),
  fattura: x.tipo === 'entrata' ? x.fattura || null : null, categoria: x.tipo === 'spesa' ? x.come : null });
function movimentiMese(y, m) { // in ordine di data
  const dal = (l) => l.map(rigaPDF).filter((r) => r.data.getFullYear() === y && r.data.getMonth() === m).sort((a, b) => a.data - b.data);
  if (y === ANNO_ORA && m === MESE_ORA) return dal(MOVIMENTI);
  if (distanzaMesi([y, m], [ANNO_ORA, MESE_ORA]) === -1) return dal(MOVIMENTI_SCORSO);
  return inventaMovimenti(y, m);
}
// i movimenti di prova di un mese senza dettaglio: l'abbonamento, due o tre lavori, l'hosting, gli strumenti e una o due
// spese, che fanno esattamente i totali del mese; sempre uguali, perché il caso parte dal mese
const PROVA_MESI = {}; // i mesi inventati: fatti una volta sola
function inventaMovimenti(y, m) {
  if (PROVA_MESI[`${y}-${m}`]) return PROVA_MESI[`${y}-${m}`];
  const [e, s] = totaliMese(y, m);
  let seme = (y * 100 + m + 1) >>> 0;
  const caso = () => { seme = (seme + 0x6d2b79f5) >>> 0; let t = seme; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pesca = (l) => l[Math.floor(caso() * l.length)];
  const ultimo = Math.min(28, new Date(y, m + 1, 0).getDate()), quando = (g) => new Date(y, m, g || 1 + Math.floor(caso() * ultimo));
  const dividi = (totale, pezzi, passo, minimo) => {
    const l = []; let resto = totale;
    for (let i = pezzi; i > 1; i--) { let x = Math.round(((resto / i) * (0.6 + caso() * 0.8)) / passo) * passo; x = Math.max(minimo, Math.min(x, resto - minimo * (i - 1))); l.push(x); resto -= x; }
    l.push(resto); return l;
  };
  const out = [];
  let restoE = e;
  if (e >= 800) { out.push({ data: quando(12), cosa: `Abbonamento di ${MESI_LUNGHI[m].toLowerCase()}`, dettaglio: 'Fiori di Lu · Bonifico', importo: 150 }); restoE -= 150; }
  const lavori = ['Sito vetrina · rata', 'Video promozionale', 'Scheda Google e menu', 'Foto per i social', 'Carosello del mese', 'Logo e biglietti da visita', 'Sito con prenotazioni · rata'].sort(() => caso() - 0.5); // mescolati: nello stesso mese lavori diversi
  const clienti = [1, 2, 3, 4, 6, 7, 8, 9, 10];
  if (restoE > 0) dividi(restoE, restoE > 2500 ? 3 : 2, 50, 200).forEach((x, i) => out.push({ data: quando(), cosa: lavori[i], dettaglio: `${CLIENTI[pesca(clienti)]} · ${caso() < 0.15 ? 'Contanti' : 'Bonifico'}`, importo: x }));
  let restoS = s;
  if (s >= 60) { out.push({ data: quando(8), cosa: 'Hosting dei siti', dettaglio: 'Strumenti e abbonamenti · Carta', importo: -60 }); restoS -= 60; }
  if (restoS >= 400) { out.push({ data: quando(11), cosa: 'Strumenti IA', dettaglio: 'Strumenti e abbonamenti · Carta', importo: -220 }); restoS -= 220; }
  const spese = [['Pubblicità Instagram', 'Pubblicità · Carta'], ['Benzina per le riprese', 'Trasferte · Carta'], ['Treppiede nuovo', 'Attrezzatura · Carta'], ['Fotografo per le riprese', 'Collaboratori · Bonifico'], ['Luci per le foto', 'Attrezzatura · Carta']];
  if (restoS > 0) dividi(restoS, restoS > 200 ? 2 : 1, 10, 30).forEach((x) => { const [cosa, dettaglio] = pesca(spese); out.push({ data: quando(), cosa, dettaglio, importo: -x }); });
  out.sort((a, b) => a.data - b.data);
  out.forEach((r) => { if (r.importo < 0) r.categoria = r.dettaglio.split(' · ')[0]; });
  // le fatture di prova: numerate in ordine nell'anno, dopo quelle dei mesi prima (inventati anche loro)
  let n = 0;
  for (let mm = 0; mm < m; mm++) n += inventaMovimenti(y, mm).filter((r) => r.importo > 0).length;
  out.filter((r) => r.importo > 0).forEach((r) => { r.fattura = `n. ${++n}/${y}`; });
  return (PROVA_MESI[`${y}-${m}`] = out);
}
// il PDF: la testata (chi, periodo, che riepilogo, quando), poi Generale (una riga per mese, totale e media) o Dettagliato
// (totale del periodo, poi per ogni mese il suo totale e ogni movimento in ordine di data); in fondo a ogni pagina il piede
function pdfDeiConti(o) {
  const mesi = [];
  if (o.periodo === 'annuale') for (let m = 0; m <= (o.anno === ANNO_ORA ? MESE_ORA : 11); m++) mesi.push([o.anno, m]);
  else for (let x = [...o.da]; distanzaMesi(x, o.a) <= 0; x = x[1] === 11 ? [x[0] + 1, 0] : [x[0], x[1] + 1]) mesi.push(x);
  const unAnno = mesi.every(([y]) => y === mesi[0][0]), primo = mesi[0], ultimo = mesi[mesi.length - 1];
  const periodo = mesi.length === 1 ? nomeMesePDF(primo) : unAnno ? `${MESI_LUNGHI[primo[1]]} – ${MESI_LUNGHI[ultimo[1]]} ${primo[0]}` : `${nomeMesePDF(primo)} – ${nomeMesePDF(ultimo)}`;
  const inCorso = ([y, m]) => y === ANNO_ORA && m === MESE_ORA, finoA = `fino al ${ggmmPDF(OGGI)}`;
  const dett = o.riepilogo === 'dettagliato';
  const dati = mesi.map((x) => {
    if (!dett) { const [e, s] = totaliMese(...x); return { x, e, s }; }
    const righe = movimentiMese(...x);
    return { x, righe, e: righe.filter((r) => r.importo > 0).reduce((t, r) => t + r.importo, 0), s: -righe.filter((r) => r.importo < 0).reduce((t, r) => t + r.importo, 0) };
  });
  const E = dati.reduce((t, d) => t + d.e, 0), U = dati.reduce((t, d) => t + d.s, 0);
  const M = 48, DX = PDF_A4[0] - 48, FONDO = 782, pagine = [];
  let p, y;
  const pagina = (prima) => {
    p = new PaginaPDF(); pagine.push(p);
    if (!prima) { p.testo(`Conti · ${periodo} · segue`, M, 56, 10, { grassetto: true, grigio: 0.27 }); y = 86; return; }
    p.testo('Veniello Studio', M, 56, 9, { grigio: 0.47 });
    p.testo(`Conti · ${periodo}`, M, 80, 18, { grassetto: true });
    p.testo(`Riepilogo ${dett ? 'dettagliato' : 'generale'} · creato il ${ggmmPDF(OGGI)}/${ANNO_ORA}${mesi.some(inCorso) ? ` · ${MESI_LUNGHI[MESE_ORA].toLowerCase()} ${finoA}` : ''}`, M, 98, 9, { grigio: 0.47 });
    y = 134;
  };
  pagina(true);
  // «Fatture e forfettario» (Luca 13/12: «va bene come dici tu… serve più a noi che al commercialista»): i controlli del
  // regime forfettario, in alto. La soglia degli 85.000 € è sull'anno intero, non sul periodo; «Da incassare» solo se il
  // periodo arriva a oggi; le fatture da emettere sono le entrate senza numero di fattura
  const tutti = mesi.flatMap((x) => movimentiMese(...x));
  const daEmettere = tutti.filter((r) => r.importo > 0 && !r.fattura);
  const inps = -tutti.filter((r) => r.importo < 0 && r.categoria === 'Contributi INPS').reduce((t, r) => t + r.importo, 0);
  const incassatoAnno = (anno) => mesiDellAnno(anno).reduce((t, [aa, mm]) => t + totaliMese(aa, mm)[0], 0);
  p.testo('Fatture e forfettario', M, y, 9, { grassetto: true, grigio: 0.27 });
  p.riga(M, DX, y + 7, { spessore: 0.75 });
  y += 24;
  const voce = (nome, valore, forte) => { p.testo(nome, M, y, 10); p.testo(valore, DX, y, 10, { destra: true, grassetto: !!forte }); p.riga(M, DX, y + 8, { grigio: 0.88 }); y += 23; };
  [...new Set(mesi.map(([anno]) => anno))].forEach((anno) => { const inc = incassatoAnno(anno); voce(`Incassato nel ${anno}${anno === ANNO_ORA ? `, ${finoA}` : ''}`, `${euro(inc)} su 85.000 € · ${Math.round(inc / 850)}%`); });
  voce(daEmettere.length ? `Entrate con la fattura da emettere (${dett ? 'segnate sotto' : 'elenco in fondo'})` : 'Entrate con la fattura da emettere', daEmettere.length ? `${daEmettere.length} · ${euro(daEmettere.reduce((t, r) => t + r.importo, 0))}` : 'nessuna', daEmettere.length > 0);
  if (mesi.some(inCorso)) voce('Da incassare oggi', euro(somma(PAGAMENTI)));
  voce('Contributi INPS versati', inps ? euro(inps) : 'nessuno');
  p.testo('Nel forfettario contano gli incassi, nel giorno in cui arrivano; le spese non si scaricano, i contributi INPS sì.', M, y - 6, 8, { grigio: 0.47 });
  y += 30;
  if (!dett) { // Generale: una riga per mese, poi il totale e la media al mese
    const X = [380, 465, DX];
    const testa = () => { p.testo('Mese', M, y, 9, { grassetto: true, grigio: 0.27 }); ['Entrate', 'Spese', 'P/L'].forEach((t, i) => p.testo(t, X[i], y, 9, { grassetto: true, grigio: 0.27, destra: true })); p.riga(M, DX, y + 7, { spessore: 0.75 }); y += 24; };
    const riga = (nome, e, s, pl, opz = {}) => { p.testo(nome, M, y, 10, opz); [euro(e), euro(s), conSegno(pl)].forEach((t, i) => p.testo(t, X[i], y, 10, { ...opz, destra: true })); };
    testa();
    dati.forEach((d, i) => {
      if (y > FONDO - 50) { pagina(false); testa(); }
      riga(`${unAnno ? MESI_LUNGHI[d.x[1]] : nomeMesePDF(d.x)}${inCorso(d.x) ? ` (${finoA})` : ''}`, d.e, d.s, d.e - d.s);
      if (i < dati.length - 1) p.riga(M, DX, y + 8, { grigio: 0.88 });
      y += 23;
    });
    p.riga(M, DX, y - 14, { spessore: 0.75 });
    y += 4;
    riga('Totale', E, U, E - U, { grassetto: true });
    y += 20;
    const n = dati.length;
    riga('Media al mese', Math.round(E / n), Math.round(U / n), Math.round((E - U) / n), { grigio: 0.27 });
    if (daEmettere.length) { // le entrate senza fattura, da sistemare
      y += 34;
      if (y + 30 + daEmettere.length * 17 > FONDO) pagina(false);
      p.testo('Fatture da emettere', M, y, 9, { grassetto: true, grigio: 0.27 });
      p.riga(M, DX, y + 7, { spessore: 0.75 });
      y += 24;
      daEmettere.forEach((r) => {
        p.testo(unAnno ? ggmmPDF(r.data) : `${ggmmPDF(r.data)}/${String(r.data.getFullYear()).slice(2)}`, M, y, 9, { grigio: 0.47 });
        p.testo(accorciaPDF(r.cosa, 9.5, false, 175), 86, y, 9.5);
        p.testo(accorciaPDF(r.dettaglio, 9, false, 150), 268, y, 9, { grigio: 0.47 });
        p.testo(conSegno(r.importo), DX, y, 9.5, { destra: true });
        y += 17;
      });
    }
  } else { // Dettagliato: il totale del periodo, poi per ogni mese il suo totale e ogni entrata e spesa
    p.testo('Totale del periodo', M, y, 9, { grassetto: true, grigio: 0.27 });
    p.testo(`Entrate ${euro(E)}   ·   Spese ${euro(U)}   ·   P/L ${conSegno(E - U)}`, DX, y, 9.5, { destra: true });
    p.riga(M, DX, y + 7, { spessore: 0.75 });
    y += 36;
    for (const d of dati) {
      if (y + 41 > FONDO) pagina(false);
      p.testo(`${nomeMesePDF(d.x)}${inCorso(d.x) ? ` · ${finoA}` : ''}`, M, y, 12, { grassetto: true });
      p.testo(`Entrate ${euro(d.e)}  ·  Spese ${euro(d.s)}  ·  P/L ${conSegno(d.e - d.s)}`, DX, y, 9, { grigio: 0.27, destra: true });
      p.riga(M, DX, y + 7, { grigio: 0.6 });
      y += 24;
      if (!d.righe.length) { p.testo('Nessun movimento.', 86, y, 9.5, { grigio: 0.47 }); y += 17; }
      for (const r of d.righe) {
        if (y > FONDO) { pagina(false); p.testo(`${nomeMesePDF(d.x)} · segue`, M, y, 10, { grassetto: true, grigio: 0.27 }); y += 22; }
        p.testo(ggmmPDF(r.data), M, y, 9, { grigio: 0.47 });
        p.testo(accorciaPDF(r.cosa, 9.5, false, 175), 86, y, 9.5);
        p.testo(accorciaPDF(r.dettaglio, 9, false, 150), 268, y, 9, { grigio: 0.47 });
        if (r.importo > 0) p.testo(r.fattura || 'da emettere', 425, y, 8.5, r.fattura ? { grigio: 0.47 } : { grassetto: true });
        p.testo(conSegno(r.importo), DX, y, 9.5, { destra: true });
        y += 17;
      }
      y += 18;
    }
  }
  pagine.forEach((pg, i) => pg.testo(`Veniello Studio · Conti · ${periodo} · pagina ${i + 1} di ${pagine.length} · anteprima con numeri di prova`, M, 812, 8, { grigio: 0.6 }));
  return { nome: `Conti Veniello ${periodo} (${dett ? 'dettagliato' : 'generale'}).pdf`.replace(/ – /g, ' - '), byte: creaPDF(pagine, `Conti Veniello · ${periodo}`) };
}
function scaricaFile(nome, byte, tipo) {
  const url = URL.createObjectURL(new Blob([byte], { type: tipo }));
  const a = document.createElement('a');
  a.href = url; a.download = nome; a.rel = 'noopener';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
// il foglio: come su Figma (colonna 12). Le scelte di «Anno», «Da» e «A» si aprono dentro lo stesso foglio, come i filtri
const opzionePDF = (attr, nome, si) => `<button type="button" class="ff-opz${si ? ' si' : ''}" ${attr} aria-pressed="${si}"><span class="ff-nome">${nome}</span><span class="ff-spunta">${ic('i-spunta', 18)}</span></button>`;
function disegnaScarica(f) {
  const c = f.querySelector('.sp-corpo');
  if (SP.scegli) {
    const titolo = { anno: 'Anno', da: 'Da', a: 'A' }[SP.scegli];
    const elenco = SP.scegli === 'anno'
      ? `<div class="riquadro ff-elenco">${[ANNO_ORA, ANNO_ORA - 1].map((y) => opzionePDF(`data-anno="${y}"`, String(y), SP.anno === y)).join('')}</div>`
      : [ANNO_ORA, ANNO_ORA - 1].map((y) => `<div class="f-nome">${y}</div><div class="riquadro ff-elenco">${mesiDellAnno(y).map((x) => opzionePDF(`data-mese="${x.join('-')}"`, MESI_LUNGHI[x[1]], distanzaMesi(x, SP[SP.scegli]) === 0)).join('')}</div>`).join('');
    c.innerHTML = `<div class="sp-testa"><button type="button" class="ff-indietro" data-azione="indietro" aria-label="Torna al foglio" title="Indietro">${ic('i-indietro', 20)}</button><h2 class="sp-titolo piccolo">${titolo}</h2></div>${elenco}`;
    return;
  }
  const riga = (k, nome, val) => `<button type="button" class="ff-riga sp-riga" data-scegli="${k}" aria-label="${nome}: ${val}. Tocca per cambiare"><span class="ff-nome">${nome}</span><span class="sp-val">${val}</span>${ic('i-avanti', 18)}</button>`;
  c.innerHTML = `
    <h2 class="sp-titolo">Scarica i Conti</h2>
    <p class="sp-spiega">Un PDF semplice, senza icone, per vedere più mesi di fila.</p>
    <div class="f-nome">Periodo</div>
    ${switchHTML(PERIODI_PDF, SP.periodo, 'Periodo', 'periodo', ' sw-largo')}
    <div class="riquadro sp-righe">${SP.periodo === 'annuale' ? riga('anno', 'Anno', SP.anno) : riga('da', 'Da', nomeMesePDF(SP.da)) + riga('a', 'A', nomeMesePDF(SP.a))}</div>
    <div class="f-nome">Riepilogo</div>
    ${switchHTML(RIEPILOGHI_PDF, SP.riepilogo, 'Riepilogo', 'riepilogo', ' sw-largo')}
    <p class="sp-spiega sp-nota">${SP.riepilogo === 'generale' ? 'Solo il totale di ogni mese: entrate, spese e P/L.' : 'Ogni entrata e spesa, mese per mese, con il totale di ogni mese.'}</p>
    <button type="button" class="sp-scarica" data-azione="scarica">Scarica il PDF</button>`;
  c.querySelectorAll('.sw-filtro').forEach(posaLente);
}
function apriScaricaPDF() {
  SP = SP || { periodo: 'annuale', anno: ANNO_ORA, da: MESE_ORA ? [ANNO_ORA, MESE_ORA - 1] : [ANNO_ORA - 1, 11], a: [ANNO_ORA, MESE_ORA], riepilogo: 'generale' };
  SP.scegli = null;
  apriFoglio('scarica', '<div class="sp-corpo"></div>', (f) => {
    disegnaScarica(f);
    f.onclick = (e) => {
      const parte = e.target.closest('[data-sw]');
      if (parte) { // i due switch (come Scheda | Roadmap): la lente scorre, poi il foglio si aggiorna
        const box = parte.closest('.sw-filtro'), k = box.dataset.k, v = parte.dataset.sw;
        if (SP[k] === v) return;
        SP[k] = v; scegliSwitch(box, v); navigator.vibrate?.(6);
        dopo(300, () => { if (SP && !SP.scegli && f.classList.contains('f-scarica')) altezzaMorbida(f, () => disegnaScarica(f)); });
        return;
      }
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.scegli) { SP.scegli = b.dataset.scegli; altezzaMorbida(f, () => disegnaScarica(f)); f.scrollTop = 0; return; }
      if (b.dataset.azione === 'indietro') { SP.scegli = null; altezzaMorbida(f, () => disegnaScarica(f)); return; }
      if (b.dataset.anno || b.dataset.mese) { // la scelta vale subito e si torna al foglio, come nei filtri
        if (b.dataset.anno) SP.anno = Number(b.dataset.anno);
        else {
          SP[SP.scegli] = b.dataset.mese.split('-').map(Number);
          if (distanzaMesi(SP.da, SP.a) > 0) [SP.da, SP.a] = [SP.a, SP.da]; // «Da» dopo «A»: si scambiano
        }
        f.querySelectorAll('.ff-opz.si').forEach((x) => x.classList.remove('si'));
        b.classList.add('si'); navigator.vibrate?.(6);
        dopo(150, () => { if (!SP || !f.classList.contains('f-scarica')) return; SP.scegli = null; altezzaMorbida(f, () => disegnaScarica(f)); });
        return;
      }
      if (b.dataset.azione === 'scarica') {
        const { nome, byte } = pdfDeiConti(SP);
        scaricaFile(nome, byte, 'application/pdf');
        navigator.vibrate?.(8);
        chiudiFoglio();
        avviso('PDF scaricato');
      }
    };
  });
  alChiudere = () => { if (SP) SP.scegli = null; };
}

/* ── 4 · menu dei tre puntini ───────────────────────────────────────────────── */
// le voci del menu dei tre puntini (telefono e computer; sul computer in più Completate e Archiviate, che aprono il loro elenco)
function vociMenuHTML() {
  const voce = (attr, icona, nome, fine) => `<button type="button" role="menuitem" ${attr}>${ic(icona, 20)}<span>${nome}</span>${fine || ''}</button>`;
  const leva = (si) => `<span class="interruttore${si ? ' si' : ''}" aria-hidden="true"></span>`;
  return `
    ${S.sez === 'conti' ? `<button type="button" role="menuitem" class="m-periodo" data-azione="periodo" aria-label="Periodo: ${nomeDi(PERIODI, S.contiPeriodo)}: tocca per ${altraDi(PERIODI, S.contiPeriodo)[1]}">${ic('i-calendario', 20)}<span>Periodo</span><span class="pillola-mini">${testiPillola(PERIODI, S.contiPeriodo)}</span></button>${voce('data-azione="scarica-pdf"', 'i-scarica', 'Scarica PDF')}<hr class="m-sempre">` : ''}
    ${S.sez === 'novita' ? `${voce(`data-azione="tutte-viste"${daVedere() ? '' : ' disabled'}`, 'i-spunta-doppia', 'Segna tutte come lette')}<hr class="m-sempre">` : ''}
    <button type="button" role="menuitem" class="m-gruppo" data-azione="gruppo" aria-label="Raggruppa per ${nomeDi(GRUPPI, S.gruppo)}: tocca per ${altraDi(GRUPPI, S.gruppo)[1]}">${ic('i-raggruppa', 20)}<span>Raggruppa per</span><span class="pillola-mini">${testiPillola(GRUPPI, S.gruppo)}</span></button>
    <hr>
    ${voce(`data-toggle="compatte" role="menuitemcheckbox" aria-checked="${S.compatte}"`, 'i-righe', 'Righe compatte', leva(S.compatte))}
    ${voce(`data-toggle="completate" role="menuitemcheckbox" aria-checked="${S.completate}"`, 'i-completate', 'Mostra completate', leva(S.completate))}
    ${voce(`data-toggle="archiviate" role="menuitemcheckbox" aria-checked="${S.archiviate}"`, 'i-archivia', 'Mostra archiviate', leva(S.archiviate))}
    <hr>
    <div class="m-altro">
      ${voce('data-azione="statistiche"', 'i-barre', 'Statistiche')}
      <button type="button" role="menuitem" data-azione="account"><span class="lettera" data-p="${IO}">${IO}</span><span>Account · ${PERSONE[IO]}</span></button>
    </div>`;
}
function apriMenu() {
  if (sulComputer() && S.sez === 'clienti') return; // sul computer qui il menu non ha voci (Luca 14/12: «apre un menu vuoto»)
  const m = $('#menu-altro'), v = $('#velo');
  const voce = (attr, icona, nome, fine) => `<button type="button" role="menuitem" ${attr}>${ic(icona, 20)}<span>${nome}</span>${fine || ''}</button>`;
  const leva = (si) => `<span class="interruttore${si ? ' si' : ''}" aria-hidden="true"></span>`;
  m.innerHTML = vociMenuHTML();
  if (sulComputer() && S.sez === 'dafare') { // computer: Completate e Archiviate aprono il loro elenco (al posto di «Mostra…» e dei gruppi in fondo)
    const n = contaSottoViste(), voce = (k, icona, nome) => `<button type="button" role="menuitem" data-sotto="${k}" class="${sottoVista === k ? 'attiva' : ''}"${sottoVista === k ? ' aria-current="page"' : ''}>${ic(icona, 20)}<span>${nome}</span><span class="m-n">${n[k] || ''}</span></button>`;
    m.querySelector('.m-gruppo')?.insertAdjacentHTML('afterend', '<hr class="m-sempre">' + voce('fatte', 'i-completate', 'Completate') + voce('archiviate', 'i-archivia', 'Archiviate'));
  }
  if (S.sez !== 'dafare') m.querySelectorAll('.m-gruppo, [data-toggle], hr:not(.m-sempre)').forEach((x) => { x.hidden = true; });
  posaMenuPc(m, $('#btn-altro')); // computer: sotto il tasto (Statistiche e Account stanno nel menu laterale)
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
  m.classList.remove('su'); $('#btn-altro').setAttribute('aria-expanded', 'false'); $('#btn-nuova-pc-altre').setAttribute('aria-expanded', 'false');
  document.querySelectorAll('.tc.in-modifica, .ft-pillola.in-modifica').forEach((x) => x.classList.remove('in-modifica'));
  if (!strati.includes('foglio')) { v.classList.remove('su', 'trasparente'); }
  dopo(200, () => { if (!strati.includes('menu')) { m.hidden = true; if (!strati.includes('foglio')) v.hidden = true; } });
}
// computer: la freccia accanto a «Nuova task» apre qui le altre cose da aggiungere della sezione
function apriMenuNuova() {
  const m = $('#menu-altro'), v = $('#velo'), b = $('#btn-nuova-pc-altre');
  m.innerHTML = vociAggiungi().map(([k, , icona]) => `<button type="button" role="menuitem" data-aggiungi="${k}">${ic(icona, 20)}<span>${NUOVA_PC[k]}</span></button>`).join('');
  posaMenuPc(m, b);
  m.hidden = false; v.hidden = false; v.classList.add('trasparente');
  void m.offsetHeight; m.classList.add('su'); v.classList.add('su');
  b.setAttribute('aria-expanded', 'true');
  apriStrato('menu');
  m.querySelector('button')?.focus({ preventScroll: true });
}
function cliccaMenu(e) {
  const b = e.target.closest('button'); if (!b || b.disabled) return;
  if (b.dataset.sotto) { const k = b.dataset.sotto; chiudiMenu(); dopo(140, () => apriElencoPannello(k)); return; } // computer: Completate e Archiviate nel pannello a destra (Luca 13/12)
  if (b.dataset.aggiungi) { const k = b.dataset.aggiungi; chiudiMenu(); dopo(140, () => faiAggiungi(k)); return; }
  if (b.dataset.scadTask) { // computer: la scadenza dal menu della pillola
    const t = trova(b.dataset.scadTask); chiudiMenu();
    if (b.dataset.scegli) { dopo(140, () => riprogrammaDi(t, () => apriTask(t), (g, ora) => cambiaScadenza(t, g, ora), { titolo: 'Scadenza' })); return; }
    cambiaScadenza(t, b.dataset.g === '' ? null : Number(b.dataset.g), '');
    return;
  }
  if (b.dataset.chiTask) { // computer, modifica nella riga: il responsabile di una task, con «Annulla»
    const t = trova(b.dataset.chiTask), p = b.dataset.p, prima = t.chi;
    chiudiMenu();
    if (p !== prima) { t.chi = p; render(); if (taskAperta === t.id && strati.includes('foglio')) apriTask(t); avviso(p === 'C' ? 'Ora tocca al cliente' : p === IO ? 'Ora il responsabile sei tu' : `Responsabile: ${PERSONE[p]}`, () => { t.chi = prima; render(); if (taskAperta === t.id && strati.includes('foglio')) apriTask(t); }); }
    return;
  }
  if (b.dataset.tipoTask) { // computer, modifica nella riga: il tipo di lavoro, con «Annulla»
    const t = trova(b.dataset.tipoTask), x = b.dataset.tipo, prima = t.tipo;
    chiudiMenu();
    if (x !== prima) { t.tipo = x; render(); avviso(`Tipo: ${x}`, () => { t.tipo = prima; render(); }); }
    return;
  }
  if (b.dataset.chi) { // computer: Responsabile per tutte le task scelte, con «Annulla»
    const p = b.dataset.chi, tt = [...SCELTE].map(trova).filter(Boolean), prima = tt.map((t) => [t, t.chi]);
    tt.forEach((t) => { t.chi = p; });
    chiudiMenu(); togliScelte(); render();
    const n = tt.length, aChi = p === 'C' ? 'al cliente' : p === IO ? 'a te' : `a ${PERSONE[p]}`;
    avviso(p === 'C' ? (n > 1 ? `Ora ${n} task toccano al cliente` : 'Ora tocca al cliente') : (n > 1 ? `${n} task date ${aChi}` : `Task data ${aChi}`), () => { prima.forEach(([t, c]) => { t.chi = c; }); render(); });
    return;
  }
  if (b.dataset.azione === 'gruppo') { // la pillola gira (Data ⇄ Cliente), poi il menu si chiude e l'elenco si raggruppa
    S.gruppo = altraDi(GRUPPI, S.gruppo)[0]; salva();
    giraPillola(b, S.gruppo); navigator.vibrate?.(6);
    b.setAttribute('aria-label', `Raggruppa per ${nomeDi(GRUPPI, S.gruppo)}: tocca per ${altraDi(GRUPPI, S.gruppo)[1]}`);
    if (sulComputer()) { renderMorbido(); return; } // computer (Luca 13/12): il menu resta aperto, l'elenco dietro cambia subito
    dopo(280, () => { chiudiMenu(); renderMorbido(); });
    return;
  }
  if (b.dataset.toggle) {
    S[b.dataset.toggle] = !S[b.dataset.toggle];
    if (sulComputer()) { // computer (Luca 13/12: «non togliere la tabella a comparsa ogni volta», chiudersi è una cosa da telefono)
      salva(); b.setAttribute('aria-checked', S[b.dataset.toggle]); b.querySelector('.interruttore')?.classList.toggle('si', S[b.dataset.toggle]);
      renderMorbido(); return;
    }
  }
  else if (b.dataset.azione === 'periodo') { // Conti: il periodo gira (Mese ⇄ Anno), poi il menu si chiude e la pagina cambia
    S.contiPeriodo = altraDi(PERIODI, S.contiPeriodo)[0]; S.vista.conti = 'questo'; S.contiFiltro = null;
    giraPillola(b, S.contiPeriodo); navigator.vibrate?.(6);
    b.setAttribute('aria-label', `Periodo: ${nomeDi(PERIODI, S.contiPeriodo)}: tocca per ${altraDi(PERIODI, S.contiPeriodo)[1]}`);
    if (sulComputer()) { $('#viste').dataset.sez = ''; renderMorbido(true); return; } // computer: il menu resta aperto
    dopo(280, () => { chiudiMenu(); $('#viste').dataset.sez = ''; renderMorbido(true); });
    return;
  }
  else if (b.dataset.azione === 'tutte-viste') { // Novità: via tutti i puntini, con «Annulla»
    const prima = NOVITA.filter((n) => n.nuova);
    prima.forEach((n) => { n.nuova = false; });
    chiudiMenu(); renderMorbido();
    avviso('Tutte lette', () => { prima.forEach((n) => { n.nuova = true; }); render(); });
    return;
  }
  else if (b.dataset.azione === 'scarica-pdf') { chiudiMenu(); dopo(140, apriScaricaPDF); return; } // prima si chiude il menu (anche nella cronologia), poi si apre il foglio
  else if (b.dataset.azione === 'statistiche') { chiudiMenu(); dopo(140, apriStatistiche); return; }
  else if (b.dataset.azione === 'account') { chiudiMenu(); dopo(140, apriAccount); return; }
  salva(); chiudiMenu(); renderMorbido();
}
$('#menu-altro').addEventListener('click', cliccaMenu);

/* ── Statistiche (13/12 sera, Luca: «portati avanti»): dal menu dei tre puntini, da guardare (niente da modificare). I
   contenuti scelti da Luca il 06/12 per il gestionale vecchio nello stile nuovo: barre grigie, il mese scelto in crema, i
   colori degli stati (giallo = tocca al cliente, verde = completati). I numeri dei Conti sono quelli dei Conti e del PDF
   (totaliMese, movimentiMese): l'anno fino a oggi ── */
const MESI_INIZIALI = ['G', 'F', 'M', 'A', 'M', 'G', 'L', 'A', 'S', 'O', 'N', 'D'];
let statMese = null; // il mese scelto nel grafico (di partenza quello di adesso)
const tipoDaCosa = (cosa) => (/abbonamento|canone|ogni mese/i.test(cosa) ? 'Abbonamenti' : /landing/i.test(cosa) ? 'Landing' : /sito/i.test(cosa) ? 'Sito'
  : /video|reel|spot/i.test(cosa) ? 'Video' : /google|menu/i.test(cosa) ? 'Google' : /carosello|post|foto|logo|social|locandina|report/i.test(cosa) ? 'Social' : 'Altro');
const iconaStat = (k) => ({ Abbonamenti: 'i-abbonamento', Video: 'i-video', Altro: 'i-altro' }[k] || ICONE_TIPO[k] || 'i-tipo');
function datiStatistiche() {
  const mesi = [], righe = [];
  for (let m = 0; m <= MESE_ORA; m++) { mesi.push(totaliMese(ANNO_ORA, m)); righe.push(...movimentiMese(ANNO_ORA, m)); }
  const conta = (l, chiave, valore = () => 1) => { const o = {}; l.forEach((x) => { const k = chiave(x); o[k] = (o[k] || 0) + valore(x); }); return Object.entries(o).sort((p, q) => q[1] - p[1]); };
  const servizi = Object.values(SCHEDE).flatMap((sc) => sc.servizi);
  const lavori = servizi.filter((x) => x.prezzo != null && x.stato !== 'Abbonamento' && !x.disdetto);
  const prezzi = conta(lavori, (x) => x.tipo).map(([k, n]) => [k, Math.round(lavori.filter((x) => x.tipo === k).reduce((tot, x) => tot + x.prezzo, 0) / n), n]).sort((p, q) => q[1] - p[1]);
  const stati = { noi: 0, cliente: 0, fine: 0 }; Object.values(SCHEDE).forEach((sc) => { stati[sc.tocca] = (stati[sc.tocca] || 0) + 1; });
  const persone = ['N', 'L', 'G', 'B', 'E'].map((p) => { const aperte = TASK.filter((x) => !x.fatta && x.chi === p); return [p, aperte.length, aperte.filter((x) => x.g != null && x.g < 0).length]; });
  return {
    mesi,
    perTipo: conta(righe.filter((r) => r.importo > 0), (r) => tipoDaCosa(r.cosa), (r) => r.importo),
    perVoce: conta(righe.filter((r) => r.importo < 0), (r) => r.categoria || 'Altro', (r) => -r.importo),
    prezzi, stati, persone,
    arrivo: conta(servizi.filter((x) => x.arriva), (x) => x.arriva)
  };
}
// le barre in orizzontale: a sinistra il simbolo (o la lettera) e il nome, poi la barra e il numero
const barreHTML = (righe) => {
  const max = Math.max(1, ...righe.map((r) => r.v));
  return righe.map((r) => `<div class="st-riga">${r.av}<span class="st-nome">${esc(r.nome)}</span><span class="st-barra" aria-hidden="true"><span style="width:${Math.max(3, Math.round((r.v / max) * 100))}%"></span></span><span class="st-num">${r.testo}</span></div>`).join('');
};
// entrate e spese mese per mese: due colonne per mese; il tocco su un mese ne scrive i numeri sopra (di partenza adesso)
function mesiHTML(mesi) {
  const max = Math.max(1, ...mesi.flat()), sc = statMese ?? mesi.length - 1, [e, sp] = mesi[sc], resta = e - sp;
  return `<div class="st-dettaglio" aria-live="polite"><b>${MESI_LUNGHI[sc]}</b><span>entrate ${euro(e)} · spese ${euro(sp)} · resta <b class="${resta < 0 ? 'neg' : ''}">${conSegno(resta)}</b></span></div>
    <div class="st-colonne" role="group" aria-label="Entrate e spese mese per mese">${mesi.map(([me, ms], i) => `<button type="button" class="st-mese${i === sc ? ' si' : ''}" data-mese="${i}" aria-pressed="${i === sc}" aria-label="${MESI_LUNGHI[i]}: entrate ${euro(me)}, spese ${euro(ms)}"><span class="st-barre"><span class="st-e" style="height:${((me / max) * 100).toFixed(1)}%"></span><span class="st-s" style="height:${((ms / max) * 100).toFixed(1)}%"></span></span><span class="st-m">${MESI_INIZIALI[i]}</span></button>`).join('')}</div>
    <div class="st-legenda"><span><i class="st-e"></i>Entrate</span><span><i class="st-s"></i>Spese</span></div>`;
}
function statisticheHTML() {
  const d = datiStatistiche(), tot = d.stati.noi + d.stati.cliente + d.stati.fine;
  const av = (icona) => ic(icona, 18);
  const stati = [['noi', 'Tocca a Veniello'], ['cliente', 'Tocca al cliente'], ['fine', 'Completati']];
  return `
    <div class="st-testa"><h2 class="ft-titolo">Statistiche</h2><div class="fc-sotto">${ANNO_ORA}, fino a oggi · da guardare</div></div>
    <div class="f-nome">Conti</div>
    <div class="riquadro st-carta"><div class="st-titolo">Entrate e spese mese per mese</div><div class="st-mesi">${mesiHTML(d.mesi)}</div></div>
    <div class="riquadro st-carta st-tipi"><div class="st-titolo">Entrate per tipo di lavoro</div>${barreHTML(d.perTipo.map(([k, v]) => ({ av: av(iconaStat(k)), nome: k, v, testo: euro(v) })))}</div>
    <div class="riquadro st-carta st-voci-spese"><div class="st-titolo">Spese per voce</div>${barreHTML(d.perVoce.map(([k, v]) => ({ av: av(iconaCategoria(k)), nome: k, v, testo: euro(v) })))}</div>
    <div class="riquadro st-carta st-prezzi"><div class="st-titolo">Prezzo medio per tipo di lavoro</div>${barreHTML(d.prezzi.map(([k, v, n]) => ({ av: av(iconaTipo(k)), nome: `${k} · ${n}`, v, testo: euro(v) })))}<p class="st-nota">Il numero accanto al tipo = quanti lavori. Abbonamenti esclusi.</p></div>
    <div class="f-nome">Clienti</div>
    <div class="riquadro st-carta st-stati"><div class="st-titolo">Clienti per stato · ${tot}</div>
      <div class="st-pila" aria-hidden="true">${stati.filter(([k]) => d.stati[k]).map(([k]) => `<span class="${k}" style="flex:${d.stati[k]}"></span>`).join('')}</div>
      <div class="st-legenda-righe">${stati.map(([k, nome]) => `<div class="st-voce"><i class="${k}"></i><span>${nome}</span><b>${d.stati[k]}</b></div>`).join('')}</div>
    </div>
    <div class="riquadro st-carta st-arrivo"><div class="st-titolo">Da dove arrivano i lavori</div>${barreHTML(d.arrivo.map(([k, v]) => ({ av: av(k === 'Instagram' ? 'i-social' : k === 'Passaparola' ? 'i-team' : k === 'Era già cliente' ? 'i-persona' : 'i-sito'), nome: k, v, testo: String(v) })))}</div>
    <div class="f-nome">Lavoro</div>
    <div class="riquadro st-carta st-persone"><div class="st-titolo">Task aperte per persona</div>${barreHTML(d.persone.map(([p, n, r]) => ({ av: `<span class="lettera" data-p="${p}">${p}</span>`, nome: PERSONE[p], v: n, testo: `${n}${r ? ` · <span class="ritardo">${r} in ritardo</span>` : ''}` })))}</div>`;
}
function apriStatistiche() {
  statMese = null;
  apriFoglio('statistiche', statisticheHTML(), (f) => {
    f.onclick = (ev) => {
      const b = ev.target.closest('[data-mese]'); if (!b) return;
      statMese = Number(b.dataset.mese); navigator.vibrate?.(5);
      f.querySelector('.st-mesi').innerHTML = mesiHTML(datiStatistiche().mesi);
      f.querySelector(`[data-mese="${statMese}"]`)?.focus({ preventScroll: true });
    };
  });
}

/* ── Account (13/12 sera, Luca: «portati avanti»): dal menu dei tre puntini. Le cose dell'Account del gestionale vecchio
   (06/12: notifiche a righe, strumenti, password, disconnetti) nello stile delle schede. Il Drive di Veniello sta nella scheda
   di Veniello Studio, non qui (niente ripetizioni). Niente email né telefoni ── */
const NOTIFICHE = [
  ['riepilogo', 'i-orologio', 'Riepilogo delle 8', 'Le tue task di oggi e quelle in ritardo'],
  ['assegnate', 'i-persona', 'Task nuove per te', 'Quando qualcuno ti dà una task'],
  ['file', 'i-nuvola', 'File dei clienti', 'Quando un cliente carica dei file nell’area clienti'],
  ['promemoria', 'i-calendario', 'Promemoria', 'Il giorno della scadenza, alle 8']
];
const VERSIONE = (document.querySelector('script[src*="app.js"]')?.src.match(/v=([\w.]+)/) || [])[1] || '';
function accountHTML() {
  const n = S.notifiche, spente = NOTIFICHE.every(([k]) => !n[k]);
  const riga = (azione, icona, nome, fine = '', classe = '') => `<button type="button" class="fc-riga${classe}" data-azione="${azione}">${ic(icona)}<span class="ff-nome">${nome}</span>${fine}</button>`;
  return `
    <div class="fc-testa ac-testa"><span class="lettera grande" data-p="${IO}" aria-hidden="true">${IO}</span><div class="fc-chi-e"><h2 class="ft-titolo">${PERSONE[IO]}</h2><div class="fc-sotto">Account di Veniello Studio</div></div></div>
    <div class="f-nome">Notifiche</div>
    <div class="riquadro ac-notifiche">
      ${NOTIFICHE.map(([k, icona, nome, sotto]) => `<button type="button" class="fc-riga ac-riga" data-notifica="${k}" role="switch" aria-checked="${!!n[k]}">${ic(icona)}<span class="ac-testo"><span>${nome}</span><small>${sotto}</small></span><span class="interruttore${n[k] ? ' si' : ''}" aria-hidden="true"></span></button>`).join('')}
      <button type="button" class="fc-riga" data-azione="prova"${spente ? ' disabled' : ''}>${ic('i-campana')}<span class="ff-nome">Invia una notifica di prova</span></button>
    </div>
    <div class="f-nome">Strumenti</div>
    <div class="riquadro ac-strumenti">
      ${riga('copia', 'i-scarica', 'Scarica una copia di tutti i clienti')}
      ${sulComputer() ? riga('pdf', 'i-scarica', 'Scarica il PDF dei conti', ic('i-avanti', 18)) : ''}
      ${riga('installa', 'i-telefono', 'Installa app', ic('i-avanti', 18))}
    </div>
    <div class="f-nome">Accesso</div>
    <div class="riquadro ac-accesso">
      ${riga('password', 'i-chiave', 'Cambia password', ic('i-avanti', 18))}
      ${riga('esci', 'i-disconnetti', 'Disconnetti', '', ' ac-esci')}
    </div>
    <p class="ac-versione">Versione ${VERSIONE} · anteprima con dati di prova</p>`;
}
function apriAccount() {
  apriFoglio('account', accountHTML(), (f) => {
    f.onclick = (ev) => {
      const b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.notifica) { // l'interruttore cambia subito e resta (anche ricaricando)
        const k = b.dataset.notifica; S.notifiche[k] = !S.notifiche[k]; salva(); navigator.vibrate?.(6);
        b.setAttribute('aria-checked', S.notifiche[k]); b.querySelector('.interruttore').classList.toggle('si', S.notifiche[k]);
        f.querySelector('[data-azione="prova"]').disabled = NOTIFICHE.every(([x]) => !S.notifiche[x]);
        return;
      }
      const a = b.dataset.azione;
      if (a === 'prova') avviso('Nella prova le notifiche non partono');
      else if (a === 'copia') { scaricaFile(`clienti-veniello-${OGGI.getFullYear()}-${due(OGGI.getMonth() + 1)}-${due(OGGI.getDate())}.csv`, copiaClienti(), 'text/csv;charset=utf-8'); navigator.vibrate?.(8); avviso('Copia scaricata'); }
      else if (a === 'pdf') { apriScaricaPDF(); tornaAlCliente = apriAccount; } // computer (Luca 14/12: «mettilo qui insieme all'altro PDF»); Esc torna all'Account
      else if (a === 'installa') installaApp();
      else if (a === 'password') cambiaPassword();
      else if (a === 'esci') disconnetti();
    };
  });
}
// la copia di tutti i clienti: un file che si apre con Excel o Fogli Google, una riga per servizio
function copiaClienti() {
  const cella = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const righe = [['Cliente', 'Città', 'Servizio', 'Tipo di lavoro', 'Stato', 'Prezzo', 'Lo seguono', 'Sito', 'Anteprima']];
  Object.entries(SCHEDE).forEach(([c, sc]) => sc.servizi.forEach((x) => righe.push([CLIENTI[c], sc.citta, x.nome, x.tipo, x.stato, x.prezzo ?? '', x.persone.map((p) => PERSONE[p]).join(', '), x.sito || '', x.anteprima || ''])));
  return '\ufeff' + righe.map((r) => r.map(cella).join(';')).join('\r\n');
}
// Installa app: come si mette sulla schermata Home (è un sito che si installa, niente store)
function installaApp() {
  apriModificaDi(apriAccount, 'Installa app', `
    <p class="sv-avviso">Il gestionale si installa dal browser, senza store: poi si apre dalla schermata Home come un’app.</p>
    <div class="riquadro ft-righe ac-passi">
      <div class="r"><span>iPhone</span><b>Safari › Condividi › Aggiungi alla schermata Home</b></div>
      <div class="r"><span>Android</span><b>Chrome › tre puntini › Installa app</b></div>
    </div>
    <div class="f-piede"><span></span><button type="button" class="pieno" data-azione="torna">Fatto</button></div>`, (f) => {
    f.onclick = (ev) => { if (ev.target.closest('[data-azione="torna"]')) tornaAllaScheda(); };
  });
}
// Cambia password: la vecchia e due volte la nuova; Salva si accende quando le due nuove sono uguali (nella prova non cambia niente)
function cambiaPassword() {
  apriModificaDi(apriAccount, 'Cambia password', `
    <div class="riquadro ac-password">
      <input type="password" class="sv-link-campo ac-pw" autocomplete="current-password" placeholder="Password di adesso" aria-label="Password di adesso">
      <input type="password" class="sv-link-campo ac-pw" autocomplete="new-password" placeholder="Nuova password" aria-label="Nuova password">
      <input type="password" class="sv-link-campo ac-pw" autocomplete="new-password" placeholder="Ripeti la nuova" aria-label="Ripeti la nuova password">
    </div>
    <p class="sv-nota-campo ac-pw-nota">Almeno 10 caratteri.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno" data-azione="salva" disabled>Salva</button></div>`, (f) => {
    const [vecchia, nuova, ancora] = f.querySelectorAll('.ac-pw'), salva = f.querySelector('[data-azione="salva"]'), nota = f.querySelector('.ac-pw-nota');
    const controlla = () => {
      const corta = nuova.value.length > 0 && nuova.value.length < 10, diverse = ancora.value && ancora.value !== nuova.value;
      nota.textContent = corta ? 'Almeno 10 caratteri.' : diverse ? 'Le due nuove non sono uguali.' : 'Almeno 10 caratteri.';
      nota.classList.toggle('ritardo', !!(corta || diverse));
      salva.disabled = !vecchia.value || nuova.value.length < 10 || nuova.value !== ancora.value;
    };
    f.addEventListener('input', controlla);
    f.onclick = (ev) => {
      const b = ev.target.closest('button'); if (!b || b.disabled) return;
      if (b.dataset.azione === 'torna') { tornaAllaScheda(); return; }
      if (b.dataset.azione === 'salva') { tornaAllaScheda(); avviso('Nella prova la password non cambia'); }
    };
  });
}
// Disconnetti: chiede prima
function disconnetti() {
  apriModificaDi(apriAccount, 'Disconnettersi?', `
    <p class="sv-avviso">Per rientrare in questo telefono servirà la password.</p>
    <div class="f-piede"><button type="button" class="testo-crema" data-azione="torna">Annulla</button><button type="button" class="pieno rosso" data-azione="esci">Disconnetti</button></div>`, (f) => {
    f.onclick = (ev) => {
      const a = ev.target.closest('button')?.dataset.azione;
      if (a === 'torna') tornaAllaScheda();
      else if (a === 'esci') { tornaAllaScheda(); avviso('Nella prova non si esce'); }
    };
  });
}

/* ── 7 · cerca ──────────────────────────────────────────────────────────────── */
function apriCerca() {
  const c = $('#cerca');
  c.innerHTML = `
    <div class="cerca-testa">
      <label class="cerca-campo">${ic('i-lente', 19)}<input id="cerca-input" type="search" placeholder="Cerca una task o un cliente" autocomplete="off" enterkeyhint="search" aria-label="Cerca"></label>
      <button type="button" class="testo-crema cerca-annulla" data-azione="annulla"><span class="testo-annulla">Annulla</span><span class="testo-esc">Esc</span></button>
    </div>
    <div class="cerca-risultati" id="cerca-risultati"><p class="aiuto">Scrivi una parola: cerca nei titoli delle task e nei nomi dei clienti.</p></div>`;
  c.hidden = false;
  if (sulComputer()) { const v = $('#velo'); v.hidden = false; v.classList.remove('trasparente'); void v.offsetHeight; v.classList.add('su'); } // computer: una finestra al centro, l'elenco scurito dietro
  else document.body.classList.add('bloccato');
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
  const clienti = Object.keys(CLIENTI).map(Number).filter((c) => CLIENTI[c].toLowerCase().includes(q)); // anche Veniello Studio, che ha la sua scheda (13/12 sera)
  if (!task.length && !clienti.length) { r.innerHTML = '<p class="aiuto">Nessun risultato.</p>'; return; }
  r.innerHTML =
    (clienti.length ? `<div class="gruppo"><div class="gruppo-testa"><span>Clienti</span><span class="n">· ${clienti.length}</span></div>${clienti.map((c) => `<button type="button" class="riga-cli" data-cliente="${c}">${casellaCliente(c)}<span><b>${segna(CLIENTI[c])}</b><small>${TASK.filter((t) => t.cliente === c && !t.fatta).length} task aperte</small></span></button>`).join('')}</div>` : '') + // il cliente con la sua casella colorata, non il cerchio con la valigetta (controllo finale 14/12)
    (task.length ? `<div class="gruppo"><div class="gruppo-testa"><span>Task</span><span class="n">· ${task.length}</span></div>${task.map((t) => rigaHTML(t).replace(`<span class="titolo">${esc(t.titolo)}</span>`, `<span class="titolo">${segna(t.titolo)}</span>`)).join('')}</div>` : '');
}
function chiudiCerca(daIndietro) {
  if (!strati.includes('cerca')) return;
  chiudiStrato('cerca', daIndietro);
  const c = $('#cerca'); c.hidden = true; c.innerHTML = '';
  if (!strati.length) document.body.classList.remove('bloccato');
  if (sulComputer() && !strati.includes('menu')) { const v = $('#velo'); v.classList.remove('su'); dopo(240, () => { if (!strati.includes('cerca') && !strati.includes('menu')) v.hidden = true; }); }
}
$('#cerca').addEventListener('click', (e) => {
  if (e.target.closest('[data-azione="annulla"]')) { chiudiCerca(); return; }
  const cli = e.target.closest('[data-cliente]');
  if (cli) { // prima si chiude Cerca (e il suo passo nella cronologia del telefono), poi si apre la scheda
    const c = Number(cli.dataset.cliente);
    chiudiCerca(); setTimeout(() => apriCliente(c), 150);
    return;
  }
  const riga = e.target.closest('.riga'); if (!riga) return;
  const t = trova(riga.dataset.id);
  if (e.target.closest('[data-azione="spunta"]')) { t.fatta ? rifai(t) : completa(t); risultati($('#cerca-input').value); return; }
  apriTask(t);
});

/* ── tocchi sulla pagina ────────────────────────────────────────────────────── */
$('#lista').addEventListener('click', (e) => {
  const th = e.target.closest('[data-ordina]');
  if (th) { const k = th.dataset.ordina; ORDINA = ORDINA.col === k ? { col: k, giu: !ORDINA.giu } : { col: k, giu: true }; render(); return; }
  if (e.target.closest('[data-azione="togli-filtri"]')) { if (S.sez === 'dafare') S.filtri = filtriVuoti(); else S.filtriSez[S.sez] = filtriVuotiSez()[S.sez]; renderMorbido(); return; }
  const testa = e.target.closest('.gruppo-testa');
  if (testa && testa.closest('.gruppo')?.dataset.gruppo && !(sulComputer() && S.sez === 'dafare')) { // i gruppi si chiudono in tutte le sezioni
    const g = testa.closest('.gruppo'), k = g.dataset.gruppo;
    S.chiusi[k] = !S.chiusi[k];
    g.classList.toggle('chiuso', S.chiusi[k]); testa.setAttribute('aria-expanded', !S.chiusi[k]);
    return;
  }
  const rc = e.target.closest('.riga-cliente');
  if (rc) { apriCliente(Number(rc.dataset.cliente)); return; }
  const rn = e.target.closest('.riga-nov');
  if (rn) { const n = NOVITA.find((x) => x.id === Number(rn.dataset.nov)); if (n) apriNovita(n); return; }
  if (filtraConti(e) || apriRigaConti(e)) return;
  const riga = e.target.closest('.riga'); if (!riga) return;
  const t = trova(riga.dataset.id); if (!t) return;
  // computer: la casella, Maiusc+clic (un tratto) e Ctrl+clic (una alla volta) scelgono senza aprire
  if (e.target.closest('[data-azione="scegli"]') || (sulComputer() && S.sez === 'dafare' && (e.shiftKey || e.ctrlKey || e.metaKey))) { scegliRiga(t, e.shiftKey); return; }
  // computer (passo 4): data, responsabile e tipo si cambiano lì, senza aprire la task; il cliente apre la sua scheda
  if (sulComputer() && S.sez === 'dafare' && !t.fatta && !t.archiviata) {
    const cella = e.target.closest('.tc');
    if (cella?.classList.contains('tc-cliente')) { apriCliente(t.cliente); return; }
    if (cella?.classList.contains('tc-scad')) { vicino = cella; riprogrammaDi(t, () => chiudiFoglio(), (g, ora) => rimanda(t, g, ora), { titolo: 'Scadenza' }); return; }
    if (cella?.classList.contains('tc-chi') || cella?.classList.contains('tc-tipo')) { apriMenuCella(cella, cella.classList.contains('tc-chi') ? 'chi' : 'tipo', t); return; }
  }
  if (e.target.closest('[data-azione="spunta"]')) { t.fatta ? rifai(t) : completa(t, riga); return; }
  apriTask(t);
});

/* ── computer · più task scelte insieme (passo 3; Figma, pagina «Computer», schermata 2): la barra in basso con Completata,
   Responsabile, Riprogramma e Archivia; ogni azione ha «Annulla»; Esc o la × tolgono la scelta ── */
function scegliRiga(t, tratto) {
  if (t.archiviata || sottoVista) return; // le archiviate (e le viste Completate e Archiviate del computer) non si scelgono: si apre la scheda e si ripristinano
  if (matchMedia('(max-width: 1279px)').matches && document.body.classList.contains('pannello-aperto')) chiudiFoglio(); // sotto i 1280 px il pannello coprirebbe metà della barra delle scelte: si chiude (controllo finale 14/12)
  if (tratto && ancoraScelta != null) { // Maiusc+clic: tutte le righe tra quella di prima e questa, nell'ordine dell'elenco
    const ids = [...document.querySelectorAll('#lista .riga[data-id]:not(.archiviata)')].map((r) => Number(r.dataset.id));
    const i = ids.indexOf(ancoraScelta), j = ids.indexOf(t.id);
    if (i >= 0 && j >= 0) ids.slice(Math.min(i, j), Math.max(i, j) + 1).forEach((id) => SCELTE.add(id));
    else SCELTE.add(t.id);
  } else if (SCELTE.has(t.id)) SCELTE.delete(t.id);
  else SCELTE.add(t.id);
  ancoraScelta = t.id;
  aggiornaScelte();
}
function aggiornaScelte() {
  for (const id of [...SCELTE]) { const t = trova(id); if (!t || t.archiviata) SCELTE.delete(id); } // sparite (archiviate, tolte)
  document.querySelectorAll('#lista .riga[data-id]').forEach((r) => {
    const si = SCELTE.has(Number(r.dataset.id));
    r.classList.toggle('scelta', si); r.querySelector('.tc-scegli')?.setAttribute('aria-pressed', si);
  });
  const n = SCELTE.size, b = $('#barra-scelte');
  b.hidden = !n || S.sez !== 'dafare' || !sulComputer();
  b.querySelector('.bs-n').textContent = n === 1 ? '1 scelta' : `${n} scelte`;
  document.body.classList.toggle('con-scelte', !b.hidden);
}
const togliScelte = () => { SCELTE.clear(); ancoraScelta = null; aggiornaScelte(); };
function azioneScelte(k, tasto) {
  const tt = [...SCELTE].map(trova).filter(Boolean);
  if (k === 'togli' || !tt.length) { togliScelte(); return; }
  const n = tt.length, piu = n > 1;
  if (k === 'completa') {
    const prima = tt.map((t) => [t, t.fatta, t.fattaG]);
    tt.forEach((t) => { if (!t.fatta) { t.fatta = true; t.fattaG = 0; } });
    navigator.vibrate?.(10); togliScelte(); render();
    avviso(piu ? `${n} task completate` : 'Task completata', () => { prima.forEach(([t, f, g]) => { t.fatta = f; t.fattaG = g; }); render(); });
  } else if (k === 'archivia') { // solo le aperte: quelle completate sono già fuori dai piedi
    const mosse = tt.filter((t) => !t.fatta && spostaTask(t, true));
    togliScelte(); render();
    if (mosse.length) avviso(mosse.length > 1 ? `${mosse.length} task archiviate` : 'Task archiviata', () => { mosse.forEach((t) => spostaTask(t, false)); render(); });
    else avviso('Le task completate non si archiviano');
  } else if (k === 'riprogramma') { // il foglio di Riprogramma della task, una volta per tutte
    riprogrammaDi({ g: tt[0].g, ora: '' }, () => chiudiFoglio(), (g, ora) => {
      const prima = tt.map((t) => [t, t.g, t.ora]);
      tt.forEach((t) => { t.g = g; if (g != null && ora) t.ora = ora; else delete t.ora; });
      tornaAlCliente = null; chiudiFoglio(); togliScelte(); render();
      avviso(piu ? `${n} task riprogrammate` : testoRiprogrammata(g, ora), () => { prima.forEach(([t, g0, o0]) => { t.g = g0; if (o0) t.ora = o0; else delete t.ora; }); render(); });
    }, { titolo: piu ? `Riprogramma ${n} task` : 'Riprogramma' });
  } else if (k === 'chi') apriMenuChiScelte(tasto);
}
// l'elenco delle persone, sopra il tasto «Responsabile» della barra
function apriMenuChiScelte(tasto) {
  const m = $('#menu-altro'), v = $('#velo'), n = SCELTE.size;
  const persone = [IO, ...Object.keys(PERSONE).filter((p) => p !== IO)];
  m.innerHTML = `<p class="m-titoletto">${n === 1 ? 'Dai la task a…' : `Dai le ${n} task a…`}</p>` + persone.map((p) => `${p === 'C' ? '<hr class="m-sempre">' : ''}<button type="button" role="menuitem" data-chi="${p}"><span class="lettera${p === 'C' ? ' c' : ''}" data-p="${p}">${p}</span><span>${esc(PERSONE[p])}${p === IO ? ' · tu' : p === 'C' ? ' · tocca a lui' : ''}</span></button>`).join('');
  const r = tasto.getBoundingClientRect();
  m.style.top = 'auto'; m.style.bottom = `${Math.round(innerHeight - r.top + 8)}px`; m.style.right = `${Math.round(innerWidth - r.right - 40)}px`; m.style.transformOrigin = 'bottom center';
  m.hidden = false; v.hidden = false; v.classList.add('trasparente');
  void m.offsetHeight; m.classList.add('su'); v.classList.add('su');
  apriStrato('menu');
  m.querySelector('button')?.focus({ preventScroll: true });
}
// passo 4: l'elenco delle persone o dei tipi, sotto la cella (sopra se in fondo allo schermo)
function apriMenuCella(cella, k, t) {
  const m = $('#menu-altro'), v = $('#velo'), spunta = ic('i-spunta', 18).replace('class="icona"', 'class="icona fine"');
  if (k === 'chi') {
    const persone = [IO, ...Object.keys(PERSONE).filter((p) => p !== IO)];
    m.innerHTML = '<p class="m-titoletto">Responsabile</p>' + persone.map((p) => `${p === 'C' ? '<hr class="m-sempre">' : ''}<button type="button" role="menuitem" data-chi-task="${t.id}" data-p="${p}"><span class="lettera${p === 'C' ? ' c' : ''}" data-p="${p}">${p}</span><span>${esc(PERSONE[p])}${p === IO ? ' · tu' : p === 'C' ? ' · tocca a lui' : ''}</span>${t.chi === p ? spunta : ''}</button>`).join('');
  } else {
    m.innerHTML = '<p class="m-titoletto">Tipo di lavoro</p>' + TIPI_LAVORO.map((x) => `<button type="button" role="menuitem" data-tipo-task="${t.id}" data-tipo="${esc(x)}">${ic(iconaTipo(x), 20)}<span>${esc(x)}</span>${t.tipo === x ? spunta : ''}</button>`).join('');
  }
  const r = cella.getBoundingClientRect();
  const pill = cella.classList.contains('ft-pillola'); // la pillola Responsabile della task: il menu allineato al suo bordo destro, come quello della Scadenza; tutti a 6 px (controllo finale 14/12)
  m.style.transformOrigin = pill ? 'top right' : 'top left'; m.style.bottom = ''; m.style.top = `${Math.round(r.bottom + 6)}px`; m.style.right = `${Math.round(Math.max(12, pill ? innerWidth - r.right : innerWidth - r.left - 268))}px`;
  m.hidden = false; v.hidden = false; v.classList.add('trasparente');
  if (r.bottom + 6 + m.offsetHeight > innerHeight - 12) { m.style.top = 'auto'; m.style.bottom = `${Math.round(innerHeight - r.top + 6)}px`; m.style.transformOrigin = pill ? 'bottom right' : 'bottom left'; }
  void m.offsetHeight; m.classList.add('su'); v.classList.add('su');
  document.querySelector('.tc.in-modifica')?.classList.remove('in-modifica'); cella.classList.add('in-modifica');
  apriStrato('menu');
  m.querySelector('button')?.focus({ preventScroll: true });
}
$('#barra-scelte').addEventListener('click', (e) => { const b = e.target.closest('[data-scelte]'); if (b) azioneScelte(b.dataset.scelte, b); });
$('#lista').addEventListener('keydown', (e) => {
  if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.classList.contains('riga')) return;
  e.preventDefault();
  if (e.target.classList.contains('riga-cliente')) apriCliente(Number(e.target.dataset.cliente));
  else if (e.target.dataset.nov) apriNovita(NOVITA.find((x) => x.id === Number(e.target.dataset.nov)));
  else if (e.target.dataset.pag || e.target.dataset.mov || e.target.dataset.prog || e.target.dataset.meseConti) e.target.click(); // Conti: come il tocco
  else apriTask(trova(e.target.dataset.id));
});

$('#viste').addEventListener('click', (e) => {
  const p = e.target.closest('.pillola-vista'); if (!p) return;
  // i filtri sono il cerchio a destra (tondo anche per il tocco); fuori dal cerchio vale la vista, che gli passa sotto.
  // Sul bordo sottile della pillola: a destra del centro del cerchio i filtri, prima la vista.
  const c = $('#btn-filtri').getBoundingClientRect();
  const filtri = e.target.closest('#btn-filtri') || (e.target === p && e.clientX >= c.left + c.width / 2);
  if (filtri) { if (sulComputer() && strati.includes('foglio') && $('#foglio').classList.contains('f-filtri')) { chiudiFoglio(); return; } S.sez === 'dafare' ? apriFiltri() : apriFiltriSez(); return; } // computer: coi filtri aperti un secondo clic li chiude, come Completate e Archiviate, invece di riaprirli da capo (controllo finale 14/12)
  S.vista[S.sez] = altraDi(vistePer(S.sez), S.vista[S.sez])[0]; // i filtri restano: valgono in tutte e due le viste
  navigator.vibrate?.(6);
  disegnaPillola(); // la scritta gira subito, l'elenco segue
  renderMorbido(true);
});

$('#sezioni').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sez]'); if (!b) return;
  if (b.dataset.sez === S.sez) { scrollTo({ top: 0, behavior: piano.matches ? 'auto' : 'smooth' }); return; }
  S.sez = b.dataset.sez;
  aggiornaBarra(); // la lente scorre subito, l'elenco segue
  scrollTo(0, 0);
  renderMorbido();
});
/* ── il «+» in basso a destra cambia con la sezione (Luca 12/12) ──────────────
   Una cosa sola da aggiungere: il tocco la apre subito. Più cose: il menu come Google Keep (come il tasto modifica della
   scheda del cliente): pillole di vetro nero con le icone crema che salgono dal tasto, la più usata vicino al tasto; il tasto resta
   nero col suo + (Luca 13/12, come il tasto modifica); il resto si scurisce; Indietro o un tocco fuori lo chiudono.
   Ogni voce apre la sua aggiunta, tutte come «Nuova task» (13/12 notte). */
const AGGIUNGI = { // [chiave, nome, icona]; la prima è la più usata
  dafare: [['task', 'Task', 'i-dafare'], ['appuntamento', 'Appuntamento', 'i-orologio']],
  clienti: [['cliente', 'Cliente', 'i-valigetta'], ['servizio', 'Servizio', 'i-tipo']],
  novita: [['task', 'Task', 'i-dafare']],
  conti: [['spesa', 'Spesa', 'i-esce'], ['entrata', 'Entrata', 'i-entra']]
};
const aggiungiAperto = () => strati.includes('aggiungi');
const vociAggiungi = () => AGGIUNGI[S.sez] || AGGIUNGI.dafare;
function aggiornaPiu() { // il nome del tasto dice cosa fa, sezione per sezione
  const voci = vociAggiungi(), b = $('#btn-nuova');
  const nome = voci.length === 1 ? `Nuova ${voci[0][1].toLowerCase()}` : `Aggiungi: ${voci.map((v) => v[1]).join(', ')}`;
  b.setAttribute('aria-label', nome); b.title = nome;
  if (voci.length === 1) b.removeAttribute('aria-haspopup'); else b.setAttribute('aria-haspopup', 'menu');
  $('#np-testo').textContent = NUOVA_PC[voci[0][0]]; $('#btn-nuova-pc').title = `${NUOVA_PC[voci[0][0]]} (C)`; // la scorciatoia nel suggerimento, non scritta sul tasto (Luca 13/12)
  $('#btn-nuova-pc-altre').hidden = voci.length < 2; // computer: subito la prima, la freccia per le altre
}
function faiAggiungi(k) {
  apriNuova({ modo: k }); // task, appuntamento, cliente, servizio, spesa, entrata: tutte come «Nuova task»
}
function apriAggiungi() {
  const voci = vociAggiungi();
  if (voci.length === 1) { faiAggiungi(voci[0][0]); return; }
  const m = $('#aggiungi-menu'), v = $('#velo');
  m.innerHTML = [...voci].reverse().map(([k, nome, icona]) => `<button type="button" role="menuitem" data-aggiungi="${k}">${ic(icona, 18)}<span>${nome}</span></button>`).join('');
  m.hidden = false; v.hidden = false; v.classList.remove('trasparente');
  void m.offsetHeight;
  document.body.classList.add('aggiungi-aperto'); v.classList.add('su');
  $('#btn-nuova').setAttribute('aria-expanded', 'true');
  navigator.vibrate?.(6);
  apriStrato('aggiungi');
}
function chiudiAggiungi(daIndietro) {
  if (!aggiungiAperto()) return;
  chiudiStrato('aggiungi', daIndietro);
  document.body.classList.remove('aggiungi-aperto');
  $('#btn-nuova').setAttribute('aria-expanded', 'false');
  const v = $('#velo');
  if (!strati.includes('foglio') && !strati.includes('menu')) v.classList.remove('su');
  dopo(220, () => { if (!aggiungiAperto()) { $('#aggiungi-menu').hidden = true; if (!strati.includes('foglio') && !strati.includes('menu')) v.hidden = true; } });
}
$('#aggiungi-menu').addEventListener('click', (e) => {
  const b = e.target.closest('[data-aggiungi]'); if (!b) return;
  const k = b.dataset.aggiungi;
  chiudiAggiungi();
  dopo(140, () => faiAggiungi(k)); // prima si chiude il menu (anche nella cronologia), poi si apre il foglio
});
$('#btn-nuova').addEventListener('click', () => (aggiungiAperto() ? chiudiAggiungi() : apriAggiungi()));
$('#btn-cerca').addEventListener('click', apriCerca);
$('#btn-altro').addEventListener('click', () => (strati.includes('menu') ? chiudiMenu() : apriMenu()));
$('#btn-nuova-pc').addEventListener('click', () => faiAggiungi(vociAggiungi()[0][0]));
$('#btn-nascondi').addEventListener('click', () => giraBarra(true));
$('#barra-azioni').addEventListener('click', (e) => { if (S.barraGiu) { e.stopPropagation(); giraBarra(false); } }, true); // stretta, tutta la pillola è il tasto «Espandi»
$('#ba-sezione').addEventListener('click', cliccaComandoSezione);
posaComandi(); document.body.classList.add('fermo'); document.body.classList.toggle('barra-giu', !!S.barraGiu); void $('#barra-azioni').offsetWidth; requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('fermo'))); $('#btn-espandi').tabIndex = S.barraGiu ? 0 : -1; $('#btn-nascondi').tabIndex = S.barraGiu ? -1 : 0; // all'apertura della pagina la barra è già dove l'hai lasciata, senza scorrere
addEventListener('resize', () => { posaPillola(); adattaBarra(); });
$('#btn-nuova-pc-altre').addEventListener('click', () => (strati.includes('menu') ? chiudiMenu() : apriMenuNuova()));
// il menu laterale del computer: le sezioni come la barra del telefono; cambiando sezione il pannello si chiude
$('#laterale').addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.azione === 'cerca') { apriCerca(); return; }
  if (b.dataset.sez) {
    if (strati.includes('foglio')) chiudiFoglio();
    if (b.dataset.sez === 'dafare' && S.sez === 'dafare' && sottoVista) { sottoVista = null; togliScelte(); scrollTo(0, 0); renderMorbido(); return; } // da Completate o Archiviate si torna a Da fare
    if (b.dataset.sez === S.sez) { scrollTo({ top: 0, behavior: piano.matches ? 'auto' : 'smooth' }); return; }
    S.sez = b.dataset.sez;
    aggiornaBarra(); scrollTo(0, 0); renderMorbido();
    return;
  }
  if (b.dataset.azione === 'studio') apriCliente(0);
  else if (b.dataset.azione === 'statistiche') apriStatistiche();
  else if (b.dataset.azione === 'account') apriAccount();
  else if (b.dataset.azione === 'scorciatoie') apriScorciatoie();
});
/* ── computer · passo 5: scorciatoie da tastiera e menu dei comandi (Ctrl+K), come Linear (Figma, pagina «Computer»,
   schermata 4). Non valgono mentre si scrive in un campo; sul telefono non ci sono. ── */
const staScrivendo = (e) => !!e.target.closest?.('input, textarea, select, [contenteditable="true"]');
let rigaFuoco = null; // la task col bordo chiaro, scelta con J/K o le frecce
const segnaFuoco = () => document.querySelectorAll('#lista .riga[data-id]').forEach((r) => r.classList.toggle('fuoco', Number(r.dataset.id) === rigaFuoco));
function muoviFuoco(d) {
  const righe = [...document.querySelectorAll('#lista .riga[data-id]')].filter((r) => r.offsetParent); // i gruppi chiusi no
  if (!righe.length) return;
  let i = righe.findIndex((r) => Number(r.dataset.id) === rigaFuoco);
  i = i < 0 ? (d > 0 ? 0 : righe.length - 1) : Math.max(0, Math.min(righe.length - 1, i + d));
  rigaFuoco = Number(righe[i].dataset.id);
  segnaFuoco(); righe[i].scrollIntoView({ block: 'nearest' });
  if (taskAperta != null && strati.includes('foglio')) apriTask(trova(rigaFuoco)); // col pannello aperto si passa alla task dopo
}
const taskDiTurno = () => (taskAperta != null && strati.includes('foglio') ? trova(taskAperta) : rigaFuoco != null ? trova(rigaFuoco) : null);
// E, R, A: sulle task scelte se ci sono; se no sulla task aperta nel pannello o su quella col bordo
function faiSuTask(k) {
  const azione = k === 'e' ? 'completa' : k === 'r' ? 'riprogramma' : 'chi';
  if (SCELTE.size) { azioneScelte(azione, $(`#barra-scelte [data-scelte="${azione}"]`)); return; }
  const t = taskDiTurno(); if (!t || t.archiviata) return;
  const aperta = taskAperta === t.id && strati.includes('foglio'), riga = document.querySelector(`#lista .riga[data-id="${t.id}"]`);
  if (k === 'e') { if (aperta) chiudiFoglio(); if (t.fatta) rifai(t); else completa(t, aperta ? null : riga); return; }
  if (k === 'r') { if (aperta && sulComputer() && document.querySelector('#foglio [data-azione="pill-scad"]')) { apriMenuScadenza(document.querySelector('#foglio [data-azione="pill-scad"]'), t); return; } if (aperta) { riprogrammaTask(t); return; } vicino = riga?.querySelector('.tc-scad') || null; riprogrammaDi(t, () => chiudiFoglio(), (g, ora) => rimanda(t, g, ora), { titolo: 'Scadenza' }); return; }
  if (aperta && sulComputer() && document.querySelector('#foglio [data-azione="pill-chi"]')) { apriMenuCella(document.querySelector('#foglio [data-azione="pill-chi"]'), 'chi', t); return; }
  if (aperta) { chiTask(t); return; }
  const c = [...(riga?.querySelectorAll('.tc-chi, .tc-scad') || [])].find((x) => x.offsetParent);
  if (c) apriMenuCella(c, 'chi', t);
}
function vaiSezione(k) {
  if (strati.includes('foglio')) chiudiFoglio();
  if (k === 'dafare' && sottoVista) { sottoVista = null; renderMorbido(); return; }
  if (k === S.sez) return;
  S.sez = k; aggiornaBarra(); scrollTo(0, 0); renderMorbido();
}
// l'elenco dei comandi: prima le azioni sulla task di turno, poi Crea, Vai a, Aiuto (ognuno col suo tasto, se ce l'ha)
function comandi() {
  const t = taskDiTurno(), lista = [], prima = vociAggiungi()[0][0];
  if (S.sez === 'dafare' && (SCELTE.size || (t && !t.archiviata))) {
    const g = SCELTE.size ? (SCELTE.size === 1 ? '1 task scelta' : `${SCELTE.size} task scelte`) : `Task scelta · ${t.titolo}`;
    lista.push({ g, nome: !SCELTE.size && t.fatta ? 'Riattiva' : 'Completata', icona: 'i-completate', tasti: ['E'], fai: () => faiSuTask('e') });
    lista.push({ g, nome: 'Riprogramma', icona: 'i-riprogramma', tasti: ['R'], fai: () => faiSuTask('r') });
    lista.push({ g, nome: 'Responsabile', icona: 'i-persona', tasti: ['A'], fai: () => faiSuTask('a') });
    lista.push({ g, nome: 'Archivia', icona: 'i-archivia', fai: () => { if (SCELTE.size) azioneScelte('archivia'); else if (t && !t.fatta) { if (taskAperta === t.id) chiudiFoglio(); archiviaTask(t); } } });
  }
  [['task', 'i-dafare'], ['appuntamento', 'i-orologio'], ['cliente', 'i-valigetta'], ['servizio', 'i-tipo'], ['spesa', 'i-esce'], ['entrata', 'i-entra']]
    .forEach(([k, icona]) => lista.push({ g: 'Crea', nome: NUOVA_PC[k], icona, tasti: k === prima ? ['C'] : null, fai: () => faiAggiungi(k) }));
  [['novita', 'Novità', 'i-novita'], ['dafare', 'Da fare', 'i-dafare'], ['clienti', 'Clienti', 'i-clienti'], ['conti', 'Conti', 'i-conti']]
    .forEach(([k, nome, icona]) => lista.push({ g: 'Vai a', nome, icona, fai: () => vaiSezione(k) }));
  lista.push({ g: 'Vai a', nome: 'Statistiche', icona: 'i-barre', fai: apriStatistiche });
  lista.push({ g: 'Vai a', nome: 'Veniello Studio', icona: 'i-valigetta', fai: () => apriCliente(0) });
  lista.push({ g: 'Vai a', nome: 'Account', icona: 'i-persona', fai: apriAccount });
  lista.push({ g: 'Aiuto', nome: S.barraGiu ? 'Espandi la barra in basso' : 'Nascondi la barra in basso', icona: 'i-giu', tasti: ['H'], fai: () => giraBarra() });
  lista.push({ g: 'Aiuto', nome: 'Tutte le scorciatoie', icona: 'i-domanda', tasti: ['?'], fai: apriScorciatoie });
  return lista;
}
let elencoComandi = [], comandoScelto = 0;
const kbd = (k) => `<kbd>${esc(k)}</kbd>`;
function apriComandi() {
  if (strati.includes('comandi')) return;
  if (strati.includes('menu')) chiudiMenu();
  const c = $('#comandi'), v = $('#velo');
  elencoComandi = comandi(); comandoScelto = 0;
  c.innerHTML = `<label class="cm-cerca">${ic('i-lente', 20)}<input id="cm-input" type="text" placeholder="Cosa vuoi fare?" autocomplete="off" aria-label="Cosa vuoi fare?"><span class="cm-tasti">${kbd('Ctrl')}${kbd('K')}</span></label>
    <div class="cm-elenco" id="cm-elenco" role="listbox" aria-label="Comandi"></div>
    <div class="cm-piede"><span>${kbd('↑')}${kbd('↓')} per muoverti</span><span>${kbd('Invio')} per scegliere</span><span>${kbd('Esc')} per chiudere</span><span class="cm-aiuto">${kbd('?')} tutte le scorciatoie</span></div>`;
  disegnaComandi('');
  c.hidden = false; v.hidden = false; v.classList.remove('trasparente');
  void c.offsetHeight; c.classList.add('su'); v.classList.add('su');
  apriStrato('comandi');
  const inp = c.querySelector('input');
  inp.focus();
  inp.addEventListener('input', () => { comandoScelto = 0; disegnaComandi(inp.value); });
  inp.addEventListener('keydown', (e) => {
    const n = c.querySelectorAll('.cm-voce').length;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && n) { e.preventDefault(); comandoScelto = (comandoScelto + (e.key === 'ArrowDown' ? 1 : -1) + n) % n; segnaComando(true); }
    else if (e.key === 'Enter') { e.preventDefault(); eseguiComando(comandoScelto); }
  });
}
function disegnaComandi(q) {
  const qq = piatto(q.trim());
  const visibili = elencoComandi.map((x, i) => ({ ...x, i })).filter((x) => !qq || piatto(x.nome).includes(qq) || piatto(x.g).includes(qq));
  let html = '', gruppo = null, n = 0;
  for (const x of visibili) {
    if (x.g !== gruppo) { gruppo = x.g; html += `<p class="cm-gruppo">${esc(gruppo)}</p>`; }
    html += `<button type="button" class="cm-voce" role="option" data-i="${x.i}" data-n="${n++}" tabindex="-1">${ic(x.icona, 18)}<span class="cm-nome">${esc(x.nome)}</span>${x.tasti ? `<span class="cm-tasti">${x.tasti.map(kbd).join('')}</span>` : ''}</button>`;
  }
  $('#cm-elenco').innerHTML = html || '<p class="cm-vuoto">Nessun comando con queste parole.</p>';
  segnaComando(true);
}
function segnaComando(scorri) {
  $('#comandi').querySelectorAll('.cm-voce').forEach((b) => {
    const si = Number(b.dataset.n) === comandoScelto;
    b.classList.toggle('scelto', si); b.setAttribute('aria-selected', si);
    if (si && scorri) b.scrollIntoView({ block: 'nearest' });
  });
}
function eseguiComando(n) {
  const b = $('#comandi').querySelector(`.cm-voce[data-n="${n}"]`); if (!b) return;
  const x = elencoComandi[Number(b.dataset.i)];
  chiudiComandi(); dopo(120, x.fai); // prima si chiude il menu (anche nella cronologia), poi si fa
}
function chiudiComandi(daIndietro) {
  if (!strati.includes('comandi')) return;
  chiudiStrato('comandi', daIndietro);
  const c = $('#comandi'), v = $('#velo');
  c.classList.remove('su');
  if (!strati.includes('menu') && !strati.includes('cerca')) v.classList.remove('su');
  dopo(200, () => { if (!strati.includes('comandi')) { c.hidden = true; c.innerHTML = ''; if (!strati.includes('menu') && !strati.includes('cerca')) v.hidden = true; } });
}
$('#comandi').addEventListener('click', (e) => { const b = e.target.closest('.cm-voce'); if (b) eseguiComando(Number(b.dataset.n)); });
$('#comandi').addEventListener('mousemove', (e) => { const b = e.target.closest('.cm-voce'); if (b && Number(b.dataset.n) !== comandoScelto) { comandoScelto = Number(b.dataset.n); segnaComando(false); } });
// «?»: l'elenco di tutte le scorciatoie, nel pannello
const SCORCIATOIE = [[['C'], 'Nuova task (in ogni sezione: la cosa più usata)'], [['/'], 'Cerca'], [['Ctrl', 'K'], 'Menu dei comandi'], [['J', 'K'], 'Giù e su tra le task (anche con le frecce)'], [['Invio'], 'Apri la task'], [['X'], 'Scegli la task (Maiusc+X: tutto il tratto)'], [['E'], 'Completata'], [['R'], 'Riprogramma'], [['A'], 'Responsabile'], [['H'], 'Nascondi o espandi la barra in basso'], [['Esc'], 'Chiudi, o togli la scelta'], [['?'], 'Questo elenco']];
function apriScorciatoie() {
  apriFoglio('scorciatoie', `<h2 class="f-titolo">Scorciatoie</h2><p class="sc-nota">Solo sul computer; non valgono mentre scrivi in un campo.</p>
    <div class="riquadro sc-elenco">${SCORCIATOIE.map(([kk, nome]) => `<div class="r"><span>${esc(nome)}</span><b>${kk.map(kbd).join('')}</b></div>`).join('')}</div>`);
}
addEventListener('keydown', (e) => {
  if (!sulComputer() || e.defaultPrevented) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (strati.includes('comandi')) chiudiComandi(); else apriComandi(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey || staScrivendo(e)) return;
  const solo = !strati.length, conPannello = strati.length === 1 && strati[0] === 'foglio' && document.body.classList.contains('pannello-aperto');
  if (!solo && !conPannello) return; // con un menu, Cerca o una finestrella aperti i tasti valgono lì (Esc chiude)
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (k === '/') { e.preventDefault(); apriCerca(); return; }
  if (e.key === '?') { e.preventDefault(); apriScorciatoie(); return; }
  if (k === 'c') { e.preventDefault(); faiAggiungi(vociAggiungi()[0][0]); return; }
  if (k === 'h') { e.preventDefault(); giraBarra(); return; } // la barra in basso: giù e su (Luca 14/12)
  if (S.sez !== 'dafare') return;
  if (k === 'j' || k === 'ArrowDown') { e.preventDefault(); muoviFuoco(1); return; }
  if (k === 'k' || k === 'ArrowUp') { e.preventDefault(); muoviFuoco(-1); return; }
  if (k === 'Enter' && solo && rigaFuoco != null && !e.target.closest?.('button')) { e.preventDefault(); apriTask(trova(rigaFuoco)); return; }
  if (k === 'x' && rigaFuoco != null && solo) { e.preventDefault(); scegliRiga(trova(rigaFuoco), e.shiftKey); return; }
  if (k === 'e' || k === 'r' || k === 'a') { e.preventDefault(); faiSuTask(k); }
});
// passando sopra o sotto i 1024 px (finestra stretta o allargata) si chiude quello che è aperto e si ridisegna
SCHERMO_PC.addEventListener('change', () => { chiudiComandi(); chiudiMenu(); chiudiCerca(); chiudiFoglio(); render(); });

addEventListener('scroll', () => $('#testata').classList.toggle('scorsa', scrollY > 2), { passive: true });

render();
