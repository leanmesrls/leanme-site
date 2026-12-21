# Registro

Aggiornato il 4 dicembre 2026, 17:55 circa (Europe/Rome).

## POC precedenti

Streaming: architettura approvata, Cloudflare R2 privato, FFmpeg, HLS adattivo, HLS.js. In Chrome sono stati verificati CORS, riproduzione, cambio qualità, scadenza, rinnovo e revoca degli URL firmati. Il bucket di prova non è pubblico.

Pagamenti: Jotform con PayPal Checkout è il riferimento già usato da LeanMe e verificato dalla titolare. Il checkout non è stato ritestato. Non sono stati creati account sandbox, form temporanei o transazioni. I 19 test simulati del motore di attivazione restano validi come logica, non come prova dell'integrazione. La verifica server-to-server è rinviata ai form definitivi. La procedura manuale resta distinta dalla verifica API.

I dettagli operativi dei POC, senza segreti, URL firmati o media di prova, sono conservati anche nella cartella di laboratorio `/home/ubuntu/leanacademy-poc`. La documentazione che serve al progetto è questa cartella nel repository.

## Questa fase

Branch `cursor/leanacademy-premium-1d35`.

Implementati database di sviluppo locale, Drizzle, Better Auth, organizzazioni, inviti, pagine provvisorie e test sul PostgreSQL locale. Il sito esistente non è stato unito al branch principale e non è stato pubblicato.

## Verifiche aperte

Da completare in sviluppo e collaudo, senza bloccare questa fase:

- Compatibilità Safari e iPhone.
- Rinnovo delle autorizzazioni durante una lezione lunga su Safari.
- Leggibilità di una registrazione didattica reale.
- Configurazione video definitiva.
- Verifica server-to-server dei pagamenti sui form definitivi LeanAcademy.
- Gestione commerciale dei rimborsi.
- Gestione delle contestazioni.
- Gestione dei chargeback.
- Durata commerciale delle licenze.
- Regole definitive di assegnazione e riassegnazione delle licenze aziendali.
- Politiche di conservazione dei dati.
- Progetto Neon `leanacademy-premium` da creare sull'account già pagato. Non è un nuovo abbonamento: il consumo di compute e storage del progetto nuovo è misurato sul piano attuale. Con compute fermo a 0,25 CU e spegnimento dopo 5 minuti il collaudo resta minimo. La connessione non è ancora stata verificata, perché le credenziali non sono arrivate.

## Prossimo passo

Il PROMPT 05, back office amministrativo, non parte senza approvazione.
