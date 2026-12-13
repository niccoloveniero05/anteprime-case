/* Server finto dell'anteprima «Clienti più chiari» (10/12/2026, chat «VenS - Clienti UI - L»).
   Clienti, servizi e task INVENTATI (nessun dato vero), con le date contate da oggi: l'anteprima resta sensata anche nei
   giorni dopo. Risponde alle chiamate /api/... del gestionale dentro la pagina; le modifiche valgono finché non si ricarica.
   Si entra come Luca (L). */
(() => {
  const p2 = (x) => String(x).padStart(2, '0');
  const giorno = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
  const ora = () => new Date().toISOString();
  const fa = (n) => new Date(Date.now() + n * 864e5).toISOString();
  const mese = (n) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}`; };

  const aziende = [
    [1, 'Pasticceria Lumi', 'Sara Lumi'], [2, 'Officina Bertelli', 'Pistoia'], [3, 'Studio Dentistico Vela', 'Elisa Vela'],
    [4, 'Bar Centrale', 'Lucca'], [5, 'Hotel Miramonti', 'Abetone'], [6, 'Gelateria Nord', 'Marco Neri'],
    [7, 'Palestra FitZone', 'Prato'], [8, 'Ristorante Da Pino', 'Pino Ferri'], [9, 'Agenzia Casa Blu', 'Firenze'],
    [10, 'Fioreria Petali', 'Anna Rossi'], [11, 'Ottica Sguardi', 'Pescia'], [12, 'Libreria Pagine', 'Empoli'],
    [13, 'Autoscuola Verde', 'Pisa'], [14, 'Cantina Colli', 'Montalcino'], [15, 'Tabaccheria Sole', 'Lucca'],
    [16, 'Studio Yoga Respiro', 'Livorno'],
  ].map(([id, nome, persona]) => ({ id, nome, persona, note: '', creato: fa(-40), aggiornato: fa(-1), area_attiva: 0, area_email: '', area_link: '',
    area_azienda: '', area_persona: '', notion_link: '', drive_link: '' }));

  const base = { posizione: 0, acquistato: 'Niente', chi: '', stato: '', ultimo_messaggio: '', ultimo_da: '', data_richiesta: giorno(-30), scadenza: '',
    valore: null, pagamento: '', note: '', prossima_azione: '', prossima_data: '', prossima_chi: '', fonte: 'Passaparola', incassi: '[]', anteprime: '[]',
    mesi_pagati: '', giorno_rinnovo: null, archiviato: 0, fattura: '', punti: '', link: '', aggiornato: fa(-1), da_claude: [] };
  const nomeDi = (az) => { const a = aziende.find((x) => x.id === az); return a.persona ? `${a.nome} (${a.persona})` : a.nome; };
  // [id, cliente, servizio, stato, chi, ultimo messaggio (giorni), chi ha scritto, altro]
  const clienti = [
    [1, 1, 'Sito vetrina con gli ordini delle torte', 'In lavorazione', 'L/G', -4, 'cliente', { scadenza: giorno(5), acquistato: 'Servizio singolo', valore: 900, pagamento: 'Pagato in parte' }],
    [2, 2, 'Spot IA di 20 secondi', 'In lavorazione', 'N', 0, 'noi', { acquistato: 'Servizio singolo', valore: 400, pagamento: 'Da verificare' }],
    [3, 3, 'Sito + Google Business', 'Preventivo da mandare', 'L', -2, 'cliente', {}],
    [4, 4, 'Reel ogni mese per Instagram', 'In attesa del cliente', 'G', -1, 'noi', { acquistato: 'Abbonamento Crescita', valore: 850, giorno_rinnovo: 5, mesi_pagati: mese(-1) }],
    [5, 5, 'Sito nuovo in tre lingue', 'Preventivo mandato', 'L', -9, 'noi', { valore: 1800 }],
    [6, 6, 'Landing page per l’estate', 'Anteprima / prova', 'G', -3, 'noi', {}],
    [7, 7, 'Riprese in palestra per 4 reel', 'Contatto', 'B', -3, 'cliente', {}],
    [8, 8, 'Sito con il menu', 'In lavorazione', 'L', -1, 'cliente', { scadenza: giorno(-2), acquistato: 'Servizio singolo', valore: 700, pagamento: 'Pagato' }],
    [9, 8, 'Social: post e storie', 'In attesa del cliente', 'G', -6, 'noi', { acquistato: 'Abbonamento Presenza', valore: 430, mesi_pagati: mese(-1), anteprime: JSON.stringify([{ nome: 'post di Natale', data: giorno(-2), link: '' }]) }],
    [10, 9, 'Campagna Google Ads', 'In lavorazione', 'E', -12, 'noi', { acquistato: 'Servizio singolo', valore: 300 }],
    [11, 10, 'Render 3D del negozio', 'Anteprima / prova', 'N', -15, 'noi', { acquistato: 'Rifiutato', valore: 350 }],
    [12, 11, 'Sito vetrina', 'Consegnato', 'L', -20, 'noi', { acquistato: 'Servizio singolo', valore: 800, pagamento: 'Pagato in parte' }],
    [13, 12, 'Post e storie', 'Chiuso', 'G', -35, 'noi', { acquistato: 'Servizio singolo', valore: 250, pagamento: 'Pagato' }],
    [14, 13, 'Video di presentazione', 'Fermo', 'N', -50, 'cliente', {}],
    [15, 14, 'Sito + video in vigna', 'In attesa del cliente', 'L', -5, 'noi', { scadenza: giorno(20), acquistato: 'Servizio singolo', valore: 2200, pagamento: 'Pagato in parte' }],
    [16, 15, 'Google Business', 'Consegnato', 'G', -60, 'noi', { archiviato: 1, acquistato: 'Servizio singolo', valore: 150, pagamento: 'Pagato' }],
    [17, 16, 'Sito', 'Contatto', 'N', -20, 'cliente', { acquistato: 'Rifiutato' }],
  ].map(([id, az, servizio, stato, chi, msg, da, altro]) => ({ ...base, id, azienda_id: az, cliente: nomeDi(az), servizio, stato, chi,
    ultimo_messaggio: giorno(msg), ultimo_da: da, ...altro, incassi: altro.pagamento === 'Pagato in parte' ? JSON.stringify([{ data: giorno(-3), importo: Math.round((altro.valore || 0) / 2), nota: 'Acconto' }]) : '[]' }));

  const baseTask = { testo: '', fatto: 0, fatto_quando: '', fatto_da: '', autore: 'L', da_claude: 0, visto: 1, creato: fa(-5), aggiornato: fa(-1),
    archiviato: 0, padre_id: null, promemoria: 0, avvisato: '', preferiti: '', ora: '', servizio_id: null, cartella: '', cartella_nome: '' };
  // [id, cliente, titolo, giorni da oggi (null = senza data), chi, altro]
  const compiti = [
    [1, 1, 'Mandare la v3 del sito', -4, 'G', {}],
    [2, 1, 'Chiedere le foto delle torte', 2, 'L', {}],
    [3, 1, 'Preparare il menu delle torte', 6, 'L', {}],
    [4, 2, 'Montare lo spot', 0, 'N', {}],
    [5, 2, 'Scrivere il copione dello spot', -3, 'N', { fatto: 1, fatto_quando: fa(-2), fatto_da: 'N', padre_id: 20 }],
    [6, 4, 'Sentire per le foto di dicembre', 3, 'L', {}],
    [7, 5, 'Richiamare per il preventivo', 8, 'L', {}],
    [8, 6, 'Chiedere com’è andata la demo', 1, 'G', {}],
    [9, 7, 'Fissare il giorno delle riprese', -1, 'B', {}],
    // Roadmap per servizio (11/12): Ristorante Da Pino ha due servizi, Sito (8) e Social (9); la 33 vale per tutto il cliente
    [10, 8, 'Caricare il menu sul sito', 0, 'L', { servizio_id: 8 }],
    [11, 8, 'Mandare il calendario dei post', 4, 'G', { servizio_id: 9 }],
    [12, 14, 'Mandare il promemoria per i testi', 6, 'L', {}],
    [13, 14, 'Testi della cantina', 10, 'C', {}],
    [14, 11, 'Consegnare il sito', -20, 'L', { fatto: 1, fatto_quando: fa(-20), fatto_da: 'L' }],
    // Mappa (10/12 sera): l'Officina Bertelli ha passi fatti in giorni diversi: oggi aperto, i giorni passati chiusi
    // (ieri c'è anche un obiettivo con i suoi passi e un passo di Claude non ancora visto, col pallino arancione)
    // 13/12: l'obiettivo ha la sua cartella su Drive (riga «Cartella» della task aperta); il link è finto, l'obiettivo 31 no
    [20, 2, 'Spot IA per Natale', 5, 'N', { testo: 'Spot di 20 secondi per i social, con le foto dell’officina',
      cartella: 'https://drive.google.com/drive/folders/cartella-finta-dell-anteprima', cartella_nome: '01 Spot IA per Natale' }],
    [21, 2, 'Scegliere la musica', -2, 'N', { padre_id: 20, fatto: 1, fatto_quando: fa(-2), fatto_da: 'N', testo: 'Tre basi senza diritti da far scegliere al cliente' }],
    [22, 2, 'Mandare la prima bozza', -1, 'N', { padre_id: 20, fatto: 1, fatto_quando: fa(-1), fatto_da: 'Claude', visto: 0, testo: 'Bozza di 20 secondi con la voce provvisoria' }],
    [23, 2, 'Raccogliere le foto dell’officina', -1, 'L', { fatto: 1, fatto_quando: fa(-1), fatto_da: 'L' }],
    [24, 2, 'Chiamare per il logo', -5, 'G', { fatto: 1, fatto_quando: fa(-5), fatto_da: 'G', testo: 'Il logo arriva in PDF dal tipografo' }],
    [25, 2, 'Mandare il preventivo', -12, 'L', { fatto: 1, fatto_quando: fa(-12), fatto_da: 'L' }],
    // passo di oggi dell'obiettivo 20 (11/12): così l'obiettivo sta in cima ai Completati, nel giorno aperto
    [26, 2, 'Rivedere i testi con il cliente', 0, 'N', { padre_id: 20, fatto: 1, fatto_quando: fa(0), fatto_da: 'N', testo: 'Chiamata di mezz’ora con il titolare. Tolta la frase sui prezzi: preferisce che i clienti chiamino per un preventivo.\nIl finale resta con il numero dell’officina e l’indirizzo, scritti grandi.\nDa cambiare anche la musica: vuole qualcosa di meno allegro, più «da garage».\nLa voce resta quella provvisoria finché non sceglie tra le due proposte.' }],
    [27, 2, 'Aggiornare il listino', 0, 'L', { fatto: 1, fatto_quando: fa(0), fatto_da: 'Claude', visto: 0 }],
    // Roadmap (11/12, «ogni stato con i suoi segnalini»): due sottotask ancora aperte dell'obiettivo, una scaduta (rossa in
    // cima, sopra OGGI) e una da fare; nei Completati l'obiettivo dice «· 2 da fare»
    [28, 2, 'Registrare la voce definitiva', -2, 'N', { padre_id: 20 }],
    [29, 2, 'Mandare la versione finale al cliente', 3, 'N', { padre_id: 20 }],
    // task del cliente spuntata da Luca: nei Completati dice «Il cliente» (11/12)
    [30, 2, 'Mandare il logo in alta qualità', -8, 'C', { fatto: 1, fatto_quando: fa(-8), fatto_da: 'L' }],
    // Ristorante Da Pino: principale chiusa da Claude con una sottotask ancora aperta (11/12): nei Completati «Obiettivo in
    // corso · 1 da fare», in In arrivo «sottotask di Menu di Natale»
    [31, 8, 'Menu di Natale', -1, 'G', { fatto: 1, fatto_quando: fa(-1), fatto_da: 'Claude', servizio_id: 8 }],
    [32, 8, 'Foto dei piatti nuovi', 2, 'G', { padre_id: 31 }],
    [33, 8, 'Fattura di dicembre', 5, 'N', {}],
    // 13/12: un obiettivo aperto SENZA cartella (riga «Cartella · Aggiungi» e voce del ⋮), accanto al 20 che ce l'ha
    [34, 1, 'Sito nuovo della pasticceria', 9, 'L', { testo: 'Home, menu delle torte e pagina degli ordini' }],
    [35, 1, 'Scegliere le foto per la home', 4, 'L', { padre_id: 34 }],
  ].map(([id, az, titolo, g, chi, altro]) => ({ ...baseTask, id, azienda_id: az, titolo, data: g == null ? '' : giorno(g), chi, ...altro }));

  // Agenda e spese di Conti (anteprima «Conti più chiari»): inventate anche queste
  const eventi = [
    { id: 1, data: giorno(1), ora: '15:00', titolo: 'Call per il preventivo del sito', tipo: 'appuntamento', cliente_id: 3, fatto: 0, utente: 'Luca', creato: fa(-2) },
    { id: 2, data: giorno(-1), ora: '', titolo: 'Chiedere il saldo del sito', tipo: 'pagamento', cliente_id: 12, fatto: 0, utente: 'Luca', creato: fa(-4) },
    { id: 3, data: giorno(6), ora: '', titolo: 'Foto del menu per il sito', tipo: 'altro', cliente_id: 8, fatto: 0, utente: 'Giuseppe', creato: fa(-1) },
    { id: 4, data: giorno(-1), ora: '', titolo: 'Riprese in officina', tipo: 'altro', cliente_id: 2, fatto: 1, utente: 'Niccolò', creato: fa(-3) },
    // passato e non segnato fatto (11/12): nella Roadmap resta in «In arrivo», rosso, «da segnare come fatto»
    { id: 5, data: giorno(-3), ora: '10:00', titolo: 'Sopralluogo per le riprese', tipo: 'altro', cliente_id: 2, fatto: 0, utente: 'Niccolò', creato: fa(-6) },
    // oggi (dice «oggi», «Fatto» c'è) e fra 4 giorni («Fatto» non c'è finché non arriva il giorno) (11/12)
    { id: 6, data: giorno(0), ora: '18:00', titolo: 'Call con il titolare', tipo: 'altro', cliente_id: 2, fatto: 0, utente: 'Niccolò', creato: fa(-2) },
    { id: 7, data: giorno(4), ora: '', titolo: 'Presentazione dello spot', tipo: 'altro', cliente_id: 2, fatto: 0, utente: 'Niccolò', creato: fa(-1) },
    // Ristorante Da Pino, servizio Social (11/12, Roadmap per servizio)
    { id: 8, data: giorno(2), ora: '11:00', titolo: 'Shooting per i post di Natale', tipo: 'altro', cliente_id: 9, fatto: 0, utente: 'Giuseppe', creato: fa(-1) },
  ];
  const spese = [
    { id: 1, data: giorno(-40), descrizione: 'Abbonamento a uno strumento IA', centesimi: 2000, categoria: 'Software e abbonamenti', ricorrenza: 'mensile', fine: '', utente: 'Luca' },
    { id: 2, data: giorno(-4), descrizione: 'Microfono per le riprese', centesimi: 8900, categoria: 'Strumenti e attrezzatura', ricorrenza: '', fine: '', utente: 'Giuseppe' },
    { id: 3, data: giorno(-70), descrizione: 'Dominio e hosting', centesimi: 4800, categoria: 'Software e abbonamenti', ricorrenza: 'annuale', fine: '', utente: 'Luca' },
  ];
  let prossimoId = 100;
  const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json' } });
  const corpo = (opt) => { try { return JSON.parse(opt.body || '{}'); } catch { return {}; } };
  const originale = window.fetch.bind(window);
  window.fetch = async (url, opt = {}) => {
    const u = new URL(typeof url === 'string' ? url : url.url, location.href);
    const i = u.pathname.indexOf('/api/');
    if (i < 0) return originale(url, opt);
    const via = u.pathname.slice(i + 4); // «/clienti/3»
    const metodo = (opt.method || 'GET').toUpperCase();
    const pezzi = via.split('/').filter(Boolean);
    const id = Number(pezzi[1]);
    await new Promise((r) => setTimeout(r, 120)); // come la rete: le carte grigie si vedono un attimo
    if (via === '/me') return json({ utente: 'Luca', lettera: 'L', da_cambiare: false });
    if (via === '/messaggi') return json({ messaggi: [], ultimo_controllo: { quando: ora(), whatsapp_ultimo: ora() } });
    if (via === '/visite') return json([]);
    if (via === '/notifiche') return json({ chiave: '', iscrizioni: [] });
    if (pezzi[0] === 'aziende') {
      if (!pezzi[1]) {
        if (metodo === 'POST') { const a = { ...aziende[0], ...corpo(opt), id: prossimoId++, creato: ora(), aggiornato: ora() }; aziende.push(a); return json(a, 201); }
        return json(aziende);
      }
      const a = aziende.find((x) => x.id === id);
      if (!a) return json({ errore: 'Cliente non trovato' }, 404);
      if (pezzi[2] === 'mappa') return json(compiti.filter((t) => t.azienda_id === id));
      if (pezzi[2] === 'area') return json({ ...a, calendario: [] });
      if (pezzi[2] === 'calendario') return json({ id: prossimoId++, ...corpo(opt) }, 201);
      if (metodo === 'PUT') { Object.assign(a, corpo(opt), { aggiornato: ora() }); return json(a); }
      // «Elimina cliente» (10/12): come il server vero, per sempre solo chi non ha mai comprato niente; gli altri 409 (l'app
      // propone di archiviarli)
      if (metodo === 'DELETE') {
        if (corpo(opt).conferma !== a.nome) return json({ errore: 'Conferma con il nome del cliente' }, 400);
        if (a.nome.trim().toLowerCase() === 'veniello studio') return json({ errore: '«Veniello Studio» non si elimina' }, 403);
        const suoi = clienti.filter((c) => c.azienda_id === id);
        const pieno = (v) => { if (Array.isArray(v)) return v.length > 0; try { const x = JSON.parse(v || '[]'); return Array.isArray(x) ? x.length > 0 : !!x; } catch { return !!v; } };
        const soldi = suoi.some((c) => !['', 'Niente', 'Rifiutato'].includes(c.acquistato || '') || pieno(c.incassi) || c.mesi_pagati || c.fattura || c.pagamento === 'Pagato')
          || spese.some((s) => s.azienda_id === id);
        if (soldi) return json({ errore: 'Ha comprato o ha soldi registrati: si archivia, non si elimina', comprato: true }, 409);
        const togli = (arr, f) => { for (let k = arr.length - 1; k >= 0; k--) if (f(arr[k])) arr.splice(k, 1); };
        togli(clienti, (c) => c.azienda_id === id);
        togli(compiti, (t) => t.azienda_id === id);
        togli(aziende, (x) => x.id === id);
        return json({ ok: true, servizi: suoi.length });
      }
      return json(a);
    }
    if (pezzi[0] === 'clienti') {
      if (!pezzi[1]) {
        if (metodo === 'POST') {
          const c = { ...base, ...corpo(opt), id: prossimoId++, aggiornato: ora(), da_claude: [] };
          // come il server vero (lib/aziende.js, 10/12 per «Aggiungi» dalla ricerca): senza azienda_id il cliente nasce dal
          // nome «Nome (persona)», o si collega a quello che ha già lo stesso nome
          if (!c.azienda_id) {
            const t = String(c.cliente || '').trim();
            const m = t.match(/^(.*?)\s*\(([^()]*)\)\s*$/);
            const nome = m && m[1].trim() ? m[1].trim() : t;
            const persona = m && m[1].trim() ? m[2].trim() : '';
            const k = (n) => String(n || '').toLowerCase().replace(/[^a-z0-9àèéìòù]+/g, ' ').trim();
            let a = aziende.find((x) => k(x.nome) === k(nome));
            if (!a) { a = { ...aziende[0], nome, persona, note: '', id: prossimoId++, creato: ora(), aggiornato: ora() }; aziende.push(a); }
            c.azienda_id = a.id;
          }
          clienti.push(c); return json(c, 201);
        }
        return json(clienti);
      }
      const c = clienti.find((x) => x.id === id);
      if (!c) return json({ errore: 'Cliente non trovato' }, 404);
      if (metodo === 'PUT') {
        const b = corpo(opt);
        delete b.conferma; delete b.letto_il;
        Object.assign(c, b, { aggiornato: ora(), da_claude: [] });
        return json(c);
      }
      return json({ cliente: c, storico: [] });
    }
    if (pezzi[0] === 'compiti') {
      if (pezzi[1] === 'visti') return json({ ok: true });
      if (!pezzi[1]) {
        if (metodo === 'POST') { const t = { ...baseTask, ...corpo(opt), id: prossimoId++, creato: ora(), aggiornato: ora() }; compiti.push(t); return json(t, 201); }
        return json(compiti);
      }
      const t = compiti.find((x) => x.id === id);
      if (!t) return json({ errore: 'Task non trovata' }, 404);
      if (metodo === 'PUT') {
        const b = corpo(opt);
        // come il server vero (functions/api/compiti/[id].js): «fatto» vero o falso (anche true/false) scrive o toglie quando e chi
        // (11/12: con `=== 1` il «Completata» del computer, che manda true, lasciava il passo alla data della scadenza)
        if ('fatto' in b) Object.assign(b, { fatto: b.fatto ? 1 : 0, fatto_quando: b.fatto ? ora() : '', fatto_da: b.fatto ? 'L' : '' });
        Object.assign(t, b, { aggiornato: ora() });
        return json(t);
      }
      return json(t);
    }
    if (pezzi[0] === 'eventi') {
      if (metodo === 'POST') { const e = { id: prossimoId++, ...corpo(opt), fatto: 0, utente: 'Luca', creato: ora() }; eventi.push(e); return json(e, 201); }
      if (metodo === 'PUT') { const e = eventi.find((x) => x.id === id); if (e) Object.assign(e, corpo(opt)); return json(e || {}); }
      if (metodo === 'DELETE') return json({ ok: true });
      return json(eventi);
    }
    if (pezzi[0] === 'spese') return json(metodo === 'GET' ? spese : { ok: true });
    return json({ errore: 'Nell’anteprima questa parte non c’è' }, 404);
  };
})();
