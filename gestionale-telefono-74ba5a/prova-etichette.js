/* ETICHETTE DI PROVA — gestionale, anteprima «Telefono da zero» (12/12/2026, chat «VenS - gestionale - L»).
   Motore copiato dall'anteprima «Clienti più chiari» (che lo aveva dall'anteprima N di Veniello): cambia solo la tabella.
   Numeri verdi = blocchi (0 testata, 1 elenco, 2 barra in basso, 3-7 fogli e menu); numero + lettera = una parte.
   Le lettere piccole (es. 1c) si vedono solo con «Ispeziona» acceso; con ?etichette=0 nell'indirizzo non si vede niente.
   Da togliere nella versione vera: cancellare questo file e la riga <script src="prova-etichette.js"></script>. */
(function () {
  'use strict';
  if (window.ETICHETTE) return;
  try { if (/(?:^|&)etichette=0(?:&|$)/.test(location.search.slice(1))) return; } catch (e) {}

  /* [selettore, etichetta, descrizione, opzioni]. Etichetta di sole cifre = blocco grande; cifre + lettera = sua parte.
     Se il selettore trova più elementi si usa il riquadro che li contiene tutti (per le parti: solo quelli visibili; la
     lettera va sopra il primo il cui angolo in alto si vede). Opzioni:
       vedi      si vede solo se si vede anche quell'elemento;     nonSe  non si vede se si vede quell'elemento;
       dentro    la lettera sta dentro l'angolo (nel margine in alto della riga) invece che appena sopra: per le righe
                 separate da un filo (domande, passi), dove sopra sarebbe sul filo della riga prima;
       resta     parte grande (pannello, telefono, card): quando il suo angolo in alto passa sotto la testata la lettera
                 resta nell'angolo, sotto la testata; senza, la lettera va via insieme all'angolo;
       gruppo    parti che stanno una sopra l'altra e si danno il cambio (le frasi delle scene): si vede solo la lettera di
                 quella più visibile;
       cerchio   la parte è un cerchio (l'arancio dell'apertura): la lettera sta dentro, in basso a destra;
       copertoDa un cerchio: la lettera non si vede quando quel cerchio copre tutta la parte;
       riq       [sinistra, su, destra, giù] in frazioni del riquadro: dove sta davvero il disegno (la V grande) o dove il
                 pannello si vede ancora (i pannelli del Virtual Assistant e della Campagna sfumano nel fondo: sotto c'è il titolo). */
  var TABELLA = [
    ['#testata', '0', 'La testata: titolo, pulsanti in alto a destra, vista e filtri'],
    ['#titolo', '0a', 'Il titolo della sezione («Da fare»)'],
    ['#testa-azioni', '0b', 'La pillola in alto a destra: Cerca e Altro'],
    ['#btn-cerca', '0c', 'Cerca (lente): task e clienti'],
    ['#btn-altro', '0d', 'Altro (tre puntini): raggruppa, righe compatte, completate, statistiche, account'],
    ['#btn-vista', '0e', 'La vista: un tocco la cambia (Da fare: Solo mie ⇄ Tutte; Conti: questo mese ⇄ mese scorso, o quest’anno ⇄ anno scorso col periodo «Anno», Luca 13/12)'],
    ['#btn-filtri', '0f', 'Filtri: il numero accanto all’icona = quanti filtri sono attivi. In ogni sezione i suoi (Luca 13/12): Clienti (Responsabili, Tipo, Stato, switch Pagamenti), Novità (Da chi, Clienti, Cosa, switch Non lette), Conti (Clienti, Categoria, Come, switch Banca)'],

    ['#lista', '1', 'L’elenco delle task, in gruppi'],
    ['#lista .gruppo-testa', '1a', 'Il titolo di un gruppo (Scadute, Oggi, Prossimi 7 giorni…): tocco = chiude e riapre'],
    ['#lista .riga', '1b', 'Una task: tocco = si apre'],
    ['#lista .riga .cerchio', '1c', 'Il cerchio: tocco = Completata (anello arancione = l’ha creata Claude; tratteggio giallo = tocca al cliente)'],
    ['#lista .riga .titolo', '1d', 'Il titolo della task'],
    ['#lista .riga .sotto', '1e', 'Cliente e tipo di lavoro (con le subtask fatte, se ci sono)'],
    ['#lista .riga .quando', '1f', 'La scadenza, a parole fino a 3 giorni (rossa se scaduta)'],
    ['#lista .riga .chi', '1g', 'Chi la fa (solo in «Tutte»): la lettera con lo sfondo sfumato della persona'],
    ['#lista .cerchio.appuntamento', '1j', 'Un appuntamento (13/12 notte): l’orologio al posto del cerchio; tocco = fatto. Compare anche nella Roadmap del cliente'],
    ['#lista .tab-testa', '1m', 'Computer: l’intestazione della tabella; clic su un nome = ordina dentro ogni gruppo (di nuovo = al contrario), la freccia dice quale colonna comanda'],
    ['#lista .tc-scegli', '1n', 'Computer: la casella per scegliere più task (compare passando col mouse); anche Maiusc+clic (un tratto) e Ctrl+clic (una alla volta)'],
    ['#barra-scelte', '1p', 'Computer: la barra delle task scelte: Completata, Responsabile, Riprogramma, Archivia, sempre con «Annulla»; × o Esc tolgono la scelta'],

    ['#barra', '2', 'La barra in basso'],
    ['#sezioni', '2a', 'Le sezioni: Novità · Da fare · Clienti · Conti'],
    ['#sezioni [data-sez="novita"]', '2b', 'Novità (pallino blu #0088FF = ci sono novità non lette; Luca 13/12, prima arancione)'],
    ['#sezioni [data-sez="dafare"]', '2c', 'Da fare (pallino rosso = hai task in ritardo; Luca 13/12, prima il numero)'],
    ['#sezioni [data-sez="clienti"]', '2d', 'Clienti'],
    ['#sezioni [data-sez="conti"]', '2e', 'Conti'],
    ['#btn-nuova', '2f', 'Il + cambia con la sezione (Da fare: Task, Appuntamento · Clienti: Cliente, Servizio · Novità: Task · Conti: Spesa, Entrata); menu di vetro nero, icone crema, il + resta + (Luca 13/12); ogni voce apre la sua aggiunta come «Nuova task»'],
    ['#laterale', '2g', 'Computer (da 1024 px): il menu laterale al posto della barra in basso. In cima Veniello Studio (apre la scheda dello studio, coi progetti); le sezioni coi pallini; in fondo Statistiche e Account'],
    ['#nuova-pc', '2h', 'Computer: il + diventa il tasto in alto a destra; fa subito la cosa più usata della sezione (Nuova task, Nuovo cliente, Nuova spesa), la freccia apre le altre'],
    ['#foglio .pannello-testa', '2i', 'Computer: le schede si aprono nel pannello a destra, con l’elenco accanto; si chiude col tasto «Esc» in alto (Luca 13/12, prima la ×), col tasto Esc, con Indietro o con un clic sul vuoto dell’elenco'],
    ['#laterale [data-azione="scorciatoie"]', '2j', 'Computer: Scorciatoie (anche il tasto ?): C nuova task, / cerca, Ctrl+K comandi, J e K su e giù, Invio apre, X sceglie, E completata, R riprogramma, A responsabile, Esc chiude'],
    ['#comandi', '2k', 'Computer: il menu dei comandi (Ctrl+K): scrivi cosa vuoi fare; in alto le azioni sulla task scelta, poi Crea, Vai a, Aiuto'],
    ['#laterale .lat-cerca', '2l', 'Computer: Cerca (anche col tasto /), nel menu laterale: in alto a destra non c’è più la pillola (Luca 13/12)'],
    ['#lat-opzioni-sez', '2m', 'Computer: «Opzioni · <sezione>»: le impostazioni che sul telefono stanno nei tre puntini (Da fare: Raggruppa per, Mostra completate, Mostra archiviate; Novità: Segna tutte come lette; Conti: Periodo, Scarica PDF). Cambiandole il menu resta com’è (Luca 13/12)'],
    ['#lista .tc-scad', '1q', 'Computer: clic sulla data = il calendario lì sotto, senza aprire la task (così anche Responsabile e Tipo; il cliente apre la sua scheda)'],

    ['#foglio.f-task', '3', 'La task aperta'],
    ['#foglio.f-task .ft-cliente', '3a', 'Cliente e tipo di lavoro: porterà alla scheda del cliente'],
    ['#foglio.f-task .ft-titolo', '3b', 'Il titolo'],
    ['#foglio.f-task .ft-righe', '3c', 'Responsabile (prima «Chi la fa», Luca 13/12) e Scadenza'],
    ['#foglio.f-task .ft-dettagli', '3d', 'I dettagli (se ci sono; «Nessun dettaglio» tolto, Luca 13/12)'],
    ['#foglio.f-task .ft-sub', '3e', 'Le subtask'],
    ['#foglio.f-task [data-azione="completa"]', '3f', 'Completata (o Riattiva se è già completata, Luca 13/12, prima «Da rifare»; Ripristina se è archiviata): vetro nero, bordo un filo più chiaro e testo crema, 188 px (Luca 13/12, su Figma)'],
    ['#foglio.f-task .ft-piu', '3g', 'Modifica: quadrato con gli angoli arrotondati, 48 px, sempre col suo simbolo (Luca 13/12): Archivia (in rosso, solo le aperte, con Annulla) · Nota · Responsabile · Riprogramma (pillole un po’ più grandi, Luca 13/12), la più usata vicino al tasto'],
    ['#foglio.f-task .ft-note', '3h', 'Le note del team, con più aria: chi e quando; più note di fila della stessa persona sotto un cerchio solo, con la riga come le subtask (Luca 13/12); tocco sul testo = la cambi, × = la elimini (con Annulla)'],
    ['#foglio.f-modifica .fm-nota-campo', '3j', 'Nota: niente riquadro, il simbolo e «Aggiungi nota…» (Luca 13/12); con la tastiera la scheda resta sopra'],
    ['#foglio.f-modifica .fm-scadenza', '3i', 'Riprogramma: le scelte veloci e il calendario di «Nuova task»; scelto il giorno si chiude, con «Annulla»'],

    ['#menu-altro', '4', 'Il menu dei tre puntini'],
    ['#menu-altro .m-gruppo', '4a', 'Raggruppa per: un tocco cambia (Data ⇄ Cliente)'],
    ['#menu-altro .m-periodo', '4e', 'Conti: Periodo, un tocco cambia (Mese ⇄ Anno), come «Raggruppa per» nelle task (Luca 13/12)'],
    ['#menu-altro [data-toggle="compatte"]', '4b', 'Righe compatte: una riga sola per task'],
    ['#menu-altro [data-toggle="completate"]', '4c', 'Mostra completate'],
    ['#menu-altro [data-toggle="archiviate"]', '4f', 'Mostra archiviate (Luca 13/12): acceso di partenza; spento toglie il gruppo «Archiviate» da Da fare'],
    ['#lista .gruppo[data-gruppo="archiviate"] .gruppo-testa', '1k', 'Archiviate: le task aperte che non servivano più, in fondo a Da fare, chiuse come Completate (Luca 13/12: «dove vanno?»); il tocco sul titolo apre il gruppo, sulla task la scheda con «Ripristina»'],
    ['#menu-altro .m-altro', '4d', 'Statistiche e Account (13/12 sera)'],

    ['#foglio.f-filtri', '5', 'Filtri (Luca 12/12, come Linear): prima l’elenco dei filtri, poi il foglio si allarga con le scelte'],
    ['#foglio.f-filtri .ff-cerca', '5a', 'Cerca: dall’elenco cerca in tutti i filtri, dentro un filtro solo lì (‹ torna all’elenco)'],
    ['#foglio.f-filtri .ff-riga[data-cat="persone"]', '5b', 'Responsabili / Collaboratori (Luca 13/12): chi è responsabile della task (scegliendo qualcuno la vista passa a «Tutte»)'],
    ['#foglio.f-filtri .ff-riga[data-cat="clienti"]', '5c', 'Clienti'],
    ['#foglio.f-filtri .ff-riga[data-cat="tipi"]', '5d', 'Tipo di lavoro (con un tipo scelto, al posto dell’etichetta c’è il suo simbolo)'],
    ['#foglio.f-filtri .ff-tocca', '5e', 'A chi tocca: «A Veniello» (di partenza) | «Al cliente», switch come Scheda | Roadmap: la lente scorre sotto la scelta (Luca 13/12)'],
    ['#foglio.f-filtri .ff-opz', '5f', 'Una scelta: tocco = la mette o la toglie; il numero = quante task aperte trova'],
    ['#foglio.f-filtri .ff-messi', '5g', 'Filtri attivi (come Linear): tocco = lo cambi, × = lo togli; niente da confermare'],
    ['#foglio.f-filtri .ff-chiudi', '5h', 'Chiudi i filtri'],

    ['#foglio.f-nuova', '6', 'Nuova task (tasto fisso a destra)'],
    ['#foglio.f-nuova .nv-titolo', '6a', 'Il titolo'],
    ['#foglio.f-nuova .nv-dettagli', '6b', 'I dettagli'],
    ['#foglio.f-nuova .nv-campi', '6c', 'Come Linear (Luca 12/12): cliente, scadenza, chi la fa, tipo; pillole sopra la tastiera, ognuna apre una scheda al centro (ricerca, elenco, ✓; la scadenza ha calendario e ora)'],
    ['#foglio.f-nuova .nv-salva', '6d', 'Salva: la freccia in alto a destra; con il titolo diventa di vetro nero col bordo chiaro e la freccia crema (Luca 13/12)'],
    ['#foglio.f-nuova .nv-chiudi', '6e', 'Chiudi senza salvare'],
    ['#foglio.f-nuova .nv-importo', '6f', 'Spesa ed entrata: l’importo grande in alto, come le app delle banche (13/12 notte)'],

    ['#cerca', '7', 'Cerca'],
    ['#cerca .cerca-campo', '7a', 'Il campo'],
    ['#cerca .cerca-risultati', '7b', 'I risultati: task e clienti (tocco su un cliente = la sua scheda)'],

    ['#lista .gruppo[data-gruppo^="cl-"] .gruppo-testa', '8', 'Clienti in tre gruppi: Tocca a Veniello · Tocca al cliente · Completati (chiuso)'],
    ['#lista .riga-cliente', '8a', 'Un cliente: nome, tipi di lavoro · stato; a destra la prossima scadenza (rossa se passata); tocco = scheda'],
    ['#lista .riga-cliente .av-cli', '8b', 'L’iniziale del cliente: quadrata, le persone sono tonde'],
    ['#lista .riga-cliente .chi-gruppo', '8c', 'Chi lo segue (solo in «Tutti»)'],

    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio)', '9', 'Scheda del cliente (anche dal nome del cliente in una task e da Cerca)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .fc-claude', '9a', 'In breve, scritto da Claude (pallino arancione)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .fc-servizi', '9b', 'I servizi: tipo, nome, stato (giallo = tocca al cliente); tocco = la scheda del servizio (9k)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) [data-azione="dafare"]', '9c', 'Da fare: quante task; tocco = Da fare con il filtro di questo cliente'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) [data-azione="conti"]', '9d', 'Conti: quanto manca da incassare (prossimo giro)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .fc-persone', '9e', 'Chi lo segue'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .fc-collegamenti', '9f', 'Drive e Area clienti (Luca 12/12): capsula come la barra, icona e nome; il sito sta nella scheda del servizio (9o)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .fc-piu-btn', '9g', 'Modifica (simbolo di Linear, sempre quello anche col menu aperto; menu di Google Keep di vetro nero con le icone crema, Luca 13/12): Note · Servizi · Chi lo segue'],
    ['#lista .riga-nov', '11', 'Novità (13/12 notte): gruppi per giorno, la riga di Clienti; tocco = segna vista e apre la task, il cliente o i Conti'],
    ['#lista .riga-nov .cli-av-posto', '11a', 'Chi l’ha fatta: la stella di Claude, la casella del cliente, la lettera della persona'],
    ['#lista .nov-punto', '11b', 'Non letta (Luca 13/12, prima «da vedere»): pallino blu #0088FF e titolo più forte; «Segna tutte come lette» nei tre puntini'],
    ['#lista .conti-riassunto', '12', 'Conti, in alto (Luca 13/12, scelta B, come Hype): Entrate e Spese si toccano e i movimenti mostrano solo quelle (un altro tocco le toglie); sotto, larga, il P/L col confronto; «Crediti» tolto, è il totale di Da incassare'],
    ['#lista .riga-conto[data-pag]', '12a', 'Da incassare nei tre gruppi del gestionale (In ritardo, In attesa, Da verificare); tocco = scheda con «Incassato»'],
    ['#lista .riga-conto[data-mov]', '12b', 'I movimenti come la banca (legenda dei Conti, Luca 13/12): niente verde, il + solo sulle entrate; sotto l’importo il giorno con ✓✓ (contabilizzato) o ✓ (da contabilizzare), niente per i contanti; un simbolo per categoria di spesa; la scheda ha lavoro, fattura o ricevuta, nome in banca, ora e note'],
    ['#lista .riga-conto.prog', '12d', 'Programmate (come Trade Republic): abbonamenti e spese fisse dei prossimi 30 giorni, grigie con + e −; i lavori restano in Da incassare'],
    ['#foglio.f-pagamento .ft-completa', '12c', 'Incassato: il pagamento passa nei movimenti, con Annulla; il tasto modifica ha Nota e Riprogramma'],
    ['#menu-altro [data-azione="scarica-pdf"]', '12e', 'Scarica PDF (Luca 13/12, Figma colonna 12): apre il foglio per scaricare i Conti'],
    ['#foglio.f-scarica', '12f', 'Scarica i Conti: periodo «Annuale» (un anno) o «Mensile» (da un mese a un altro), riepilogo «Generale» (il totale di ogni mese) o «Dettagliato» (ogni movimento); il PDF è A4, bianco, senza icone (numeri di prova)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .fc-note', '9h', 'Le note del cliente (tocco = modifica)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .sw-vista', '9i', 'Switch Scheda | Roadmap: la scelta è una lastra di vetro che scorre sopra (Luca 13/12, prima crema)'],
    ['#foglio.f-cliente:not(.f-servizio):not(.f-studio) .rm-elenco', '9j', 'Roadmap: prima quello che arriva (rosso = in ritardo, rombo = traguardo, orologio = appuntamento), poi la riga di oggi e quello che è fatto; tocco su una task = la apre, Indietro o Completata tornano alla Roadmap'],
    ['#foglio.f-servizio', '9k', 'Scheda del servizio (Luca 13/12, Figma colonna 13): dal tocco su un servizio; ‹ torna alla scheda del cliente; switch Scheda | Roadmap (la Roadmap con le sole task e tappe del servizio)'],
    ['#foglio.f-servizio .sv-dati', '9l', 'Stato, Consegna (è anche il traguardo della Roadmap), Lo seguono, Da fare (tocco = Da fare con il cliente e il tipo di lavoro)'],
    ['#foglio.f-servizio .sv-pagamenti', '9m', 'Pagamenti del servizio (Luca 13/12, Figma colonna 14): in cima Prezzo (o Canone; tocco = lo cambi), incassati con data, fattura e spunte, da incassare (rosso se in ritardo), in fondo + Aggiungi una rata (foglio Nuova rata); sotto, se le rate non fanno il prezzo, una riga lo dice. Abbonamenti: il mese da spuntare quando arriva, Disdici / Riattiva'],
    ['#foglio.f-servizio .ft-note', '9n', 'Note come nella task (Luca 13/12: «la nota falla così»): si aggiungono da «Nota» nel tasto modifica; tocco sul testo = la cambi, × = la elimini (con Annulla)'],
    ['#foglio.f-servizio .fc-piede', '9o', 'In fondo la capsula con «Sito» (il sito online) e «Anteprima» (la bozza per il cliente), quello che c’è, niente se mancano (Luca 13/12) e il tasto modifica: Nome e tipo · Sito e anteprima (solo siti e landing) · Nota · Archivia (prezzo e rate si cambiano nel riquadro Pagamenti)'],
    ['#foglio.f-statistiche', '15', 'Statistiche (13/12 sera, dal menu dei tre puntini): da guardare, l’anno fino a oggi; gli stessi numeri dei Conti e del PDF'],
    ['#foglio.f-statistiche .st-mesi', '15a', 'Entrate e spese mese per mese: tocco su un mese = sopra i suoi numeri (entrate, spese, quanto resta, rosso se meno di zero); di partenza il mese di adesso, in crema'],
    ['#foglio.f-statistiche .st-tipi', '15b', 'Entrate per tipo di lavoro (anche gli abbonamenti), poi Spese per voce (le categorie dei Conti) e Prezzo medio per tipo di lavoro (abbonamenti esclusi)'],
    ['#foglio.f-statistiche .st-stati', '15c', 'Clienti per stato: tocca a Veniello (grigio), tocca al cliente (giallo), completati (verde); poi da dove arrivano i lavori'],
    ['#foglio.f-statistiche .st-persone', '15d', 'Task aperte per persona, con quelle in ritardo in rosso'],
    ['#foglio.f-studio', '14', 'Veniello Studio (13/12 sera): la scheda del cliente interno, dal nome in una task o da Cerca; switch Scheda | Roadmap'],
    ['#foglio.f-studio .st-progetti', '14a', 'Progetti: gli obiettivi dello studio (la task principale, i passi come subtask) con l’anello che si riempie, quante subtask fatte, la scadenza e chi lo segue; tocco = l’obiettivo'],
    ['#foglio.f-studio .fc-piede', '14b', 'In fondo il Drive dello studio («00 Studio») e il sito'],
    ['#foglio.f-task .ft-cartella', '3k', 'Cartella (13/12 sera): negli obiettivi con una cartella su Drive, il logo di Drive, il suo nome e ↗ (Luca 13/12 su Figma); tocco = la apre (la regola dei progetti di Luca)'],
    ['#foglio.f-account', '13', 'Account (13/12 sera, dal menu dei tre puntini): la lettera e il nome, poi Notifiche, Strumenti, Accesso'],
    ['#foglio.f-account .ac-notifiche', '13a', 'Notifiche: riepilogo delle 8, task nuove per te, file dei clienti, promemoria, ognuna col suo interruttore (resta come la lasci); Invia una notifica di prova'],
    ['#foglio.f-account .ac-strumenti', '13b', 'Strumenti: Scarica una copia di tutti i clienti (un file per Excel, una riga per servizio), Installa app (come metterlo sulla schermata Home)'],
    ['#foglio.f-account .ac-accesso', '13c', 'Accesso: Cambia password, Disconnetti (chiede prima)'],
    ['#foglio.f-modifica .sv-link', '9p', 'Sito e anteprima (13/12 sera): l’indirizzo del sito online e il link dell’anteprima, si incollano; la × svuota; Salva vale subito, con Annulla'],
    ['#foglio.f-modifica', '10', 'Modifica dalla scheda del cliente: note, servizi (stato e aggiungi), chi lo segue; ‹ o Indietro tornano alla scheda']
  ];

  var ATTESA_LENTA = 150;     /* ogni quanto si ricontrolla se un elemento è nascosto (ms) */
  var ATTESA_CERCA = 1000;    /* ogni quanto si ricercano gli elementi (il sito ne crea o ne copia alcuni da sé) */
  var MIN_LARGO = 40;         /* una parte merita la lettera se se ne vede almeno questa larghezza (o il 30% di lei) */
  var COPRE = 0.25;           /* una lettera «copre» un'altra parte se ci sta sopra per almeno questa parte di sé */

  var voci = [], blocchi = {}, host, radice, strati = {}, acceso = true, avvisati = {};

  function crea() {
    host = document.createElement('etichette-prova');
    host.setAttribute('aria-hidden', 'true');
    /* l'ospite è un punto (0×0) nell'angolo in alto a sinistra della pagina: non occupa spazio e non sposta niente */
    host.style.cssText = 'all:initial!important;position:absolute!important;left:0!important;top:0!important;width:0!important;height:0!important;' +
      'display:block!important;overflow:visible!important;pointer-events:none!important;z-index:2147483647!important;' +
      'margin:0!important;padding:0!important;border:0!important;background:none!important;transform:none!important';
    radice = host.attachShadow ? host.attachShadow({ mode: 'open' }) : host;
    var st = document.createElement('style');
    st.textContent =
      '.doc{position:absolute;left:0;top:0;width:0;height:0;overflow:visible}' +
      '.fisso{position:fixed;left:0;top:0;right:0;bottom:0;overflow:hidden}' +
      '.e{position:absolute;left:0;top:0;display:none;box-sizing:border-box;white-space:nowrap;' +
      'font:500 9px/1 "Geist Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;letter-spacing:.02em;' +
      'color:#39FF14;opacity:.85;background:none;border:0;border-radius:0;padding:0;box-shadow:none;' +
      'text-shadow:0 0 1px rgba(0,0,0,.95),0 0 3px rgba(0,0,0,.7),0 1px 1px rgba(0,0,0,.8);' +
      '-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision;will-change:transform}' +
      '.e.m{font-size:10px}' +
      '.e.on{display:block}';
    radice.appendChild(st);
    strati.doc = document.createElement('div'); strati.doc.className = 'doc';
    strati.fisso = document.createElement('div'); strati.fisso.className = 'fisso';
    radice.appendChild(strati.doc); radice.appendChild(strati.fisso);
    document.documentElement.appendChild(host);

    TABELLA.forEach(function (r, i) {
      var m = /^(\d+)([a-z]*)$/.exec(r[1]);
      if (!m) { console.warn('Etichette di prova: etichetta strana', r[1]); return; }
      var v = { i: i, sel: r[0], et: r[1], desc: r[2], opz: r[3] || {}, num: +m[1], macro: !m[2], els: [], ok: [], clip: [],
                lab: document.createElement('span'), w: 0, h: 0, on: false, x: -1, y: -1, dx: NaN, dy: NaN, strato: 'doc',
                vis: false, op: 0, fissa: false, vicino: false, m: null, modo: '', anc: null, cop: null };
      v.lab.className = 'e on' + (v.macro ? ' m' : '');
      v.lab.textContent = v.et;
      strati.doc.appendChild(v.lab);
      voci.push(v);
      if (v.macro) blocchi[v.num] = v;
    });
    voci.forEach(function (v) { v.w = v.lab.offsetWidth; v.h = v.lab.offsetHeight; v.lab.classList.remove('on'); });
  }

  function cerca() {
    voci.forEach(function (v) {
      var l = [];
      try { l = [].slice.call(document.querySelectorAll(v.sel)); } catch (e) { l = []; }
      if (!l.length && !avvisati[v.et]) { avvisati[v.et] = 1; console.warn('Etichette di prova: non trovo «' + v.sel + '» (' + v.et + '), la salto'); }
      if (l.length && avvisati[v.et]) delete avvisati[v.et];
      var cambiato = l.length !== v.els.length || l.some(function (x, i) { return x !== v.els[i]; });
      if (cambiato) { v.els = l; v.ok = l.map(function () { return false; }); v.clip = l.map(function () { return []; }); }
    });
  }

  /* ── è nascosto? ── */
  function insetVia(s, el) {
    var c = s.clipPath || s.webkitClipPath;
    if (!c || c === 'none' || c.indexOf('inset(') !== 0) return false;
    var a = c.slice(6, c.indexOf(')')).split(' round ')[0].trim().split(/\s+/);
    if (a.length === 1) a = [a[0], a[0], a[0], a[0]];
    else if (a.length === 2) a = [a[0], a[1], a[0], a[1]];
    else if (a.length === 3) a = [a[0], a[1], a[2], a[1]];
    function pc(x, lato) { var n = parseFloat(x) || 0; return /%$/.test(x) ? n : n / Math.max(1, lato) * 100; }
    var w = el.offsetWidth || 1, h = el.offsetHeight || 1;
    return pc(a[1], w) + pc(a[3], w) >= 99 || pc(a[0], h) + pc(a[2], h) >= 99;
  }
  /* quanto si vede (opacità; 0 = non si vede) e se sta dentro qualcosa di fisso o sticky (le scene a palco fermo) */
  function guarda(el) {
    var r = { op: 0, fissa: false };
    if (!el || !el.isConnected || !el.getClientRects().length) return r;
    var s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.visibility === 'collapse') return r;
    var op = 1, fissa = false;
    for (var n = el; n && n.nodeType === 1 && n !== document.documentElement; n = n.parentElement) {
      var t = n === el ? s : getComputedStyle(n);
      if (t.display === 'none') return r;
      op *= parseFloat(t.opacity); if (!(op >= .06)) return r;
      if (insetVia(t, n)) return r;
      if (t.position === 'fixed' || t.position === 'sticky') fissa = true;
    }
    r.op = op; r.fissa = fissa;
    return r;
  }
  /* i genitori che tagliano quello che esce (overflow diverso da visible), fino al body */
  function tagli(el) {
    var l = [];
    for (var n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      var t = getComputedStyle(n);
      if (t.position === 'fixed') break;
      if (t.overflowX !== 'visible' || t.overflowY !== 'visible') l.push(n);
    }
    return l;
  }
  function primo(sel) { try { return document.querySelector(sel); } catch (e) { return null; } }

  function lenta() {
    voci.forEach(function (v) {
      if (!v.vicino) { v.vis = false; v.op = 0; return; }
      var tutto = false, op = 0, fissa = null;
      v.els.forEach(function (el, i) {
        var g = guarda(el); v.ok[i] = g.op > 0;
        if (g.op > 0) { tutto = true; v.clip[i] = tagli(el); if (g.op > op) op = g.op; if (fissa === null) fissa = g.fissa; }
      });
      if (tutto && v.opz.vedi && !(guarda(primo(v.opz.vedi)).op > 0)) tutto = false;
      if (tutto && v.opz.nonSe && guarda(primo(v.opz.nonSe)).op > 0) tutto = false;
      v.vis = tutto; v.op = tutto ? op : 0; v.fissa = !!fissa;
      if (v.opz.copertoDa) { var c = primo(v.opz.copertoDa); v.cop = c && guarda(c).op > 0 ? c : null; }
    });
  }

  /* ── i riquadri (in px dello schermo) di una voce: per ogni elemento g = intero, q = tagliato dai genitori che tagliano ── */
  function misura(v, soloVisibili) {
    var elems = [], tutto = null;
    for (var i = 0; i < v.els.length; i++) {
      if (soloVisibili && !v.ok[i]) continue;
      var b = v.els[i].getBoundingClientRect(), L = b.left, T = b.top, R = b.right, B = b.bottom;
      if (v.opz.riq) { var f = v.opz.riq, bw = R - L, bh = B - T; L = b.left + f[0] * bw; T = b.top + f[1] * bh; R = b.left + f[2] * bw; B = b.top + f[3] * bh; }
      var g = { l: L, t: T, r: R, b: B };
      if (soloVisibili) {
        var c = v.clip[i] || [];
        for (var k = 0; k < c.length; k++) {
          var q = c[k].getBoundingClientRect();
          if (q.left > L) L = q.left; if (q.top > T) T = q.top; if (q.right < R) R = q.right; if (q.bottom < B) B = q.bottom;
        }
      }
      if (R - L < 1 || B - T < 1) continue;
      var e = { l: L, t: T, r: R, b: B, largo: g.r - g.l, g: g };
      elems.push(e);
      if (!tutto) tutto = { l: L, t: T, r: R, b: B, largo: e.largo };
      else { if (L < tutto.l) tutto.l = L; if (T < tutto.t) tutto.t = T; if (R > tutto.r) tutto.r = R; if (B > tutto.b) tutto.b = B; if (e.largo > tutto.largo) tutto.largo = e.largo; }
    }
    return tutto ? { tutto: tutto, elems: elems } : null;
  }
  /* se ne vede abbastanza (non una striscia di pochi px, come la card precedente del carosello) */
  function abbastanza(q, W, H, sopra) {
    var l = Math.max(q.l, 0), r = Math.min(q.r, W), t = Math.max(q.t, sopra), b = Math.min(q.b, H);
    return r - l >= Math.min(MIN_LARGO, 0.3 * q.largo) && b - t >= 6;
  }
  function cerchioDi(g) { return { x: (g.l + g.r) / 2, y: (g.t + g.b) / 2, r: (g.r - g.l) / 2 }; }
  function nelCerchio(c, x, y, margine) { var dx = x - c.x, dy = y - c.y, r = c.r - (margine || 0); return r > 0 && dx * dx + dy * dy <= r * r; }
  function angoliNelCerchio(c, l, t, r, b, margine) {
    return nelCerchio(c, l, t, margine) && nelCerchio(c, r, t, margine) && nelCerchio(c, l, b, margine) && nelCerchio(c, r, b, margine);
  }
  function contiene(a, b) { return a.l <= b.l + 2 && a.t <= b.t + 2 && a.r >= b.r - 2 && a.b >= b.b - 2; }
  /* la lettera di v messa in (x, y) starebbe sopra un'altra parte (che non contiene v)? */
  function copre(v, x, y, parti) {
    var minimo = COPRE * v.w * v.h;
    for (var i = 0; i < parti.length; i++) {
      var p = parti[i];
      if (p === v || (v.opz.gruppo && p.opz.gruppo === v.opz.gruppo)) continue;
      var s = p.m.vis;
      if (contiene(s, v.m.vis)) continue;
      var ix = Math.min(x + v.w, s.r) - Math.max(x, s.l), iy = Math.min(y + v.h, s.b) - Math.max(y, s.t);
      if (ix > 0 && iy > 0 && ix * iy >= minimo) return true;
    }
    return false;
  }

  /* dove va la lettera di una parte: [v, x, y, strato, modo, ancora] oppure null (non si vede) */
  function posto(v, W, H, parti) {
    var m = v.m, sopra = m.sopra, w = v.w, h = v.h, o = v.opz, strato = v.fissa ? 'fisso' : 'doc';
    function xin(x) { return Math.min(Math.max(x, 2), W - w - 2); }

    if (o.cerchio) {
      var c = cerchioDi(m.elems[0].g), x, y;
      if (c.r < 40) { x = c.x + 0.71 * c.r + 2; y = c.y + 0.71 * c.r + 2; }
      else {
        x = Math.min(Math.max(c.x + 0.55 * c.r - w / 2, 4), W - w - 4);
        y = Math.min(Math.max(c.y + 0.55 * c.r - h / 2, sopra + 4), H - h - 4);
        if (!angoliNelCerchio(c, x, y, x + w, y + h, 2)) return null;
      }
      if (x < 2 || x + w > W - 2 || y < sopra + 2 || y + h > H - 2) return null;
      return [v, x, y, strato, 'cerchio', [c.x, c.y]];
    }

    /* 1 · l'angolo in alto (del primo elemento che lo mostra) si vede: la lettera sta lì */
    var alti = null;
    m.elems.forEach(function (q) {
      var yy = o.dentro ? q.t + 1 : q.t - h - 1;
      if (yy < sopra + 2 || q.t > H - 6 || q.r < 0 || q.l > W || !abbastanza(q, W, H, sopra)) return;
      if (!alti) alti = { l: q.l, t: q.t, r: q.r, b: q.b };
      else { if (q.l < alti.l) alti.l = q.l; if (q.t < alti.t) alti.t = q.t; if (q.r > alti.r) alti.r = q.r; if (q.b > alti.b) alti.b = q.b; }
    });
    if (alti) {
      var ya = o.dentro ? alti.t + 1 : alti.t - h - 1;
      if (ya + h > H - 2) return null;                 /* entra dal basso: la lettera arriva appena c'è posto */
      var xa = xin(Math.max(alti.l, 0) - 3), xb = xin(Math.min(alti.r, W) - w + 3);
      if (copre(v, xa, ya, parti) && !copre(v, xb, ya, parti)) return [v, xb, ya, strato, 'sopra-destra', [alti.r, alti.t]];
      return [v, xa, ya, strato, o.dentro ? 'dentro' : 'sopra', [alti.l, alti.t]];
    }

    /* 2 · l'angolo è passato sotto la testata: solo le parti grandi (e quelle della testata) tengono la lettera */
    if (o.resta || v.num === 0) {
      var s = m.vis;
      if (s.b - s.t >= (v.num === 0 ? 1 : 2 * h + 10) && abbastanza(m.tutto, W, H, sopra)) {
        /* ferma sotto la testata (strato fisso); se lì starebbe sopra un'altra parte (il telefono piccolo davanti al
           computer), nell'angolo a destra */
        var xs = xin(s.l - 3), xd = xin(s.r - w + 3);
        if (v.num !== 0 && copre(v, xs, sopra + 2, parti) && !copre(v, xd, sopra + 2, parti)) return [v, xd, sopra + 2, 'fisso', 'resta-destra', [s.r, sopra]];
        return [v, xs, sopra + 2, 'fisso', 'resta', [s.l, sopra]];
      }
    }
    return null;
  }

  var piazzate = [];
  function libera(x, y, w, h) {
    for (var i = 0; i < piazzate.length; i++) {
      var p = piazzate[i];
      if (x < p.x + p.w + 2 && x + w + 2 > p.x && y < p.y + p.h + 2 && y + h + 2 > p.y) return p;
    }
    return null;
  }
  function sistema(v, x, y, W) {
    var x0 = x;
    for (var n = 0; n < 40; n++) {
      var p = libera(x, y, v.w, v.h);
      if (!p) break;
      x = p.x + p.w + 3;
      if (x + v.w > W - 2) { x = x0; y = p.y + p.h + 2; }
    }
    piazzate.push({ x: x, y: y, w: v.w, h: v.h });
    return [x, y];
  }

  function scrivi(v, on, x, y, strato, modo, anc) {
    /* gestionale, Luca 09/12: le sigle piccole si vedono solo con «Ispeziona» acceso, così non coprono la grafica */
    if (!v.macro && !document.documentElement.classList.contains('ispeziona')) on = false;
    if (on) {
      if (strato !== v.strato) { strati[strato].appendChild(v.lab); v.strato = strato; v.dx = v.dy = NaN; }
      /* nello strato che scorre la posizione è quella nella pagina: se la parte non si muove, l'etichetta non va riscritta */
      var dx = Math.round(x + (strato === 'doc' ? (window.scrollX || window.pageXOffset || 0) : 0));
      var dy = Math.round(y + (strato === 'doc' ? (window.scrollY || window.pageYOffset || 0) : 0));
      if (dx !== v.dx || dy !== v.dy) { v.dx = dx; v.dy = dy; v.lab.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)'; }
      v.x = Math.round(x); v.y = Math.round(y); v.modo = modo; v.anc = anc;
    }
    if (on !== v.on) { v.on = on; v.lab.classList.toggle('on', on); }
  }

  var testata = null;
  function fotogramma() {
    requestAnimationFrame(fotogramma);
    if (!acceso) return;
    var W = document.documentElement.clientWidth || innerWidth, H = innerHeight;
    if (!testata || !testata.isConnected) testata = document.getElementById('testata');
    var hb = 0;
    if (testata) { var tr = testata.getBoundingClientRect(); if (tr.bottom > 0 && tr.bottom < H / 3) hb = tr.bottom; }
    piazzate.length = 0;
    var attivi = {}, mete = [];

    /* 1 · i blocchi grandi: il numero nell'angolo in alto a sinistra; quando l'inizio del blocco è passato sotto la
           testata, nella testata al centro (uno solo alla volta: il blocco che sta passando sotto la testata) */
    voci.forEach(function (v) {
      if (!v.macro) return;
      var m = misura(v, false), q = m && m.tutto;
      v.vicino = !!q && q.b > -H && q.t < 2 * H;
      if (!q || !v.vis || q.b <= (v.num ? hb : 0) || q.t >= H) return;
      attivi[v.num] = true;
      if (v.num === 0) { mete.push([v, Math.max(q.l, 0) + 2, Math.max(q.t, 0) + 2, 'fisso', 'blocco', [q.l, q.t]]); return; }
      if (q.t >= hb && q.t + 2 + v.h <= H - 1)
        mete.push([v, Math.min(Math.max(q.l, 0) + 2, W - v.w - 2), q.t + 2, v.fissa ? 'fisso' : 'doc', 'blocco', [q.l, q.t]]);
      else if (q.t < hb && q.b >= hb + 2 * v.h + 10)
        mete.push([v, Math.round((W - v.w) / 2), Math.max(1, Math.round((hb - v.h) / 2)), 'fisso', 'testata', [W / 2, 0]]);
    });

    /* 2 · le parti */
    var parti = [];
    voci.forEach(function (v) {
      if (v.macro) return;
      var b = blocchi[v.num];
      v.vicino = !!(b && b.vicino);
      v.m = null;
      if (!attivi[v.num] || !v.vis) return;
      var m = misura(v, true); if (!m) return;
      var sopra = v.num === 0 ? 0 : hb, q = m.tutto;
      var vis = { l: Math.max(q.l, 0), t: Math.max(q.t, sopra), r: Math.min(q.r, W), b: Math.min(q.b, H) };
      if (vis.r - vis.l < 1 || vis.b - vis.t < 1) return;
      m.vis = vis; m.sopra = sopra; v.m = m; parti.push(v);
    });
    var migliore = {};
    parti.forEach(function (v) { var g = v.opz.gruppo; if (g && (!migliore[g] || v.op > migliore[g].op)) migliore[g] = v; });
    parti = parti.filter(function (v) {
      if (v.opz.gruppo && migliore[v.opz.gruppo] !== v) return false;
      if (v.cop) {
        var g = v.cop.getBoundingClientRect(), c = cerchioDi({ l: g.left, t: g.top, r: g.right, b: g.bottom }), s = v.m.vis;
        if (angoliNelCerchio(c, s.l, s.t, s.r, s.b, 0)) return false;
      }
      return true;
    });
    parti.forEach(function (v) { var p = posto(v, W, H, parti); if (p) mete.push(p); });

    /* 3 · se due si toccano si sposta quella che viene dopo nella tabella (così l'ordine non cambia mentre si scorre) */
    mete.sort(function (a, b) { return a[0].i - b[0].i; });
    var accese = {};
    mete.forEach(function (p) { var s = sistema(p[0], p[1], p[2], W); scrivi(p[0], true, s[0], s[1], p[3], p[4], p[5]); accese[p[0].i] = 1; });
    voci.forEach(function (v) { if (!accese[v.i]) scrivi(v, false); });
  }

  function avvia() {
    if (host) return;
    crea(); cerca();
    /* il primo giro: posizioni e visibilità subito, poi i controlli a tempo */
    voci.forEach(function (v) { if (v.macro) { var m = misura(v, false); v.vicino = !!m; } });
    voci.forEach(function (v) { if (!v.macro) { var b = blocchi[v.num]; v.vicino = !!(b && b.vicino); } });
    lenta();
    setInterval(lenta, ATTESA_LENTA);
    setInterval(cerca, ATTESA_CERCA);
    requestAnimationFrame(fotogramma);
  }

  window.ETICHETTE = {
    tabella: TABELLA,
    mostra: function (si) { acceso = si !== false; if (host) host.style.setProperty('display', acceso ? 'block' : 'none', 'important'); },
    /* per gli strumenti di prova: le etichette che si vedono adesso, con posizione (sullo schermo) e misura */
    stato: function () {
      return voci.filter(function (v) { return v.on; }).map(function (v) { return { et: v.et, x: v.x, y: v.y, w: v.w, h: v.h }; });
    },
    /* in più: come è stata messa (modo), in quale strato, il riquadro visibile della parte e il punto a cui si appoggia */
    dettagli: function () {
      function r(n) { return Math.round(n); }
      return voci.filter(function (v) { return v.on; }).map(function (v) {
        var s = v.m && v.m.vis;
        return { et: v.et, x: v.x, y: v.y, w: v.w, h: v.h, modo: v.modo, strato: v.strato,
                 riq: s ? [r(s.l), r(s.t), r(s.r), r(s.b)] : null, anc: v.anc ? [r(v.anc[0]), r(v.anc[1])] : null };
      });
    },
    mancanti: function () { return voci.filter(function (v) { return !v.els.length; }).map(function (v) { return v.et + ' ' + v.sel; }); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', avvia);
  else avvia();
})();
