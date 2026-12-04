# Test

Comando: `npm run test:leanacademy`.

Eseguiti il 4 dicembre 2026 sul PostgreSQL locale `leanacademy_premium_dev`, con trasporto email simulato. Non sono test su Neon. I 19 test del POC pagamenti restano una simulazione separata e non dimostrano questi vincoli.

Risultato: 6 test, tutti superati.

- Registrazione, verifica email, login, password errata, logout. Nessuna licenza alla registrazione.
- Seconda registrazione con la stessa email: un solo utente.
- Login prima della verifica rifiutato.
- Recupero password. Un indirizzo sconosciuto non produce un messaggio. Il token di reset non funziona due volte.
- Pagina Premium senza sessione: 401. Con sessione e senza licenza: 403. Con licenza: 200.
- Sessione revocata e sessione scaduta non sono più valide.
- Il ruolo iniziale è `user`. Staff e utente non elevano privilegi. L'amministratore non cambia il proprio ruolo e può cambiare quello di un altro account.
- Organizzazione solo dopo l'email verificata. Un estraneo riceve 404. L'invito a partecipante si accetta una volta. L'invito come referente è rifiutato. L'invito scaduto è rifiutato. Il partecipante non invita. Lo stesso utente può avere due organizzazioni con ruoli diversi.
- Due assegnazioni concorrenti su un pool da un posto: una sola riesce.
- Checkout e capture PayPal duplicati rifiutati. La seconda attivazione dello stesso checkout è rifiutata.
- Il ruolo applicativo non può eliminare la tabella utenti.
- Quattro tentativi di login ravvicinati, attraverso il gestore HTTP: l'ultimo risponde 429. Il contatore sta nel database.

## Regressione

Eseguiti il 4 dicembre 2026, dopo i test:

- `tsc --noEmit` superato.
- `npm run lint` superato. Restano avvisi già presenti su alcune immagini di LeanLab e del Prompt Builder, non toccati.
- `npm run build` superato con Next.js 15.5.20. Durante la build compare un avviso già presente: `jose`, usato da Lean.Human, non è compatibile con l'Edge Runtime.
- Sul server di preview locale: homepage, `/lean-academy` con Coming Soon, `/leanlab` e `/lean-human/login` rispondono 200.
- Le pagine di accesso sono `noindex`. `/lean-academy/area`, `/staff` e `/premium` senza sessione reindirizzano all'accesso.
- La sitemap pubblica contiene `/lean-academy` e non contiene `/lean-academy/accesso`.

## Riesecuzione con variabili dedicate

Il 4 dicembre 2026, dopo il passaggio a `LEANACADEMY_DATABASE_URL` e `LEANACADEMY_BETTER_AUTH_*`, gli stessi 6 test sono stati rieseguiti sul PostgreSQL locale. Risultato: 6 superati, 0 falliti. `tsc --noEmit` superato. Il seed sintetico è stato eseguito due volte sullo stesso database locale ed è idempotente.

Questi risultati non sono ancora una prova sul progetto Neon. La build completa e il lint non sono stati rilanciati in questo passaggio: l'ultima esecuzione completa resta quella del paragrafo precedente.
