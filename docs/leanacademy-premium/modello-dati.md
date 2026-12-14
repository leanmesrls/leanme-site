# Modello dati

Lo schema PostgreSQL si chiama `leanacademy`. È isolato dagli altri database LeanMe perché sta in un progetto Neon dedicato, ancora da creare sull'account esistente.

## Implementato e migrato

```mermaid
erDiagram
  user ||--o{ session : ha
  user ||--o{ account : ha
  user ||--o{ member : appartiene
  organization ||--o{ member : include
  organization ||--o{ invitation : invita
  user ||--o{ invitation : invia
  user ||--o{ personal_license : possiede
  organization ||--o{ license_pool : acquista
  license_pool ||--o{ license_seat : assegna
  user ||--o{ license_seat : riceve
  user ||--o{ audit_log : compie
  user ||--o{ data_subject_request : chiede
```

Tabelle Better Auth, nella forma richiesta dalla versione 1.7.29:

- `user`, `session`, `account`, `verification`
- `organization`, `member`, `invitation`
- `two_factor`, `rate_limit`

Tabelle LeanAcademy di questa fase:

- `personal_license` — licenza personale. La registrazione non ne crea.
- `license_pool` e `license_seat` — pool aziendale e posti nominativi.
- `commerce_reservation` — unicità di checkout, submission Jotform e capture PayPal. Non è il checkout.
- `audit_log` — operazioni amministrative, senza segreti.
- `data_subject_request` — accesso, rettifica, esportazione, cancellazione o anonimizzazione. I tempi di conservazione non sono decisi.
- `mail_outbox` — solo trasporto simulato.

## Vincoli sul database

- Email utente unica.
- Token di sessione unico.
- Slug organizzazione unico.
- Un utente ha un solo ruolo per organizzazione.
- I ruoli aziendali ammessi sono `referente` e `partecipante`.
- Checkout, submission e capture non possono ripetersi.
- Un ordine non può essere marcato attivato due volte: lo impedisce un trigger.
- I posti attivi non possono superare la quantità del pool: il trigger blocca la riga e serializza gli inserimenti sullo stesso pool.
- Il ruolo applicativo non può cancellare le tabelle.

La riassegnazione di un posto, se in futuro sarà vietata, si aggiunge senza cambiare il tetto di quantità. Oggi il posto revocato non conta nel tetto. La regola commerciale resta aperta.

## Progettato, non migrato

Queste entità arrivano con le fasi successive, per non creare tabelle ancora inutili:

- Catalogo: categorie, corsi, docenti, moduli, lezioni, risorse, video, allegati, versioni, stato di pubblicazione.
- Commerciale: prodotti, prezzi, tipologie, collegamento prodotto-corso, configurazione offerte.
- Ordini completi: righe, pagamenti, eventi webhook, tentativi di verifica, coda di revisione, storico modifiche.
- Formazione: avanzamento, posizione video, completamento, sessioni di riproduzione, storico accessi, attestati.
- Preferenze e notifiche.

Pacchetti tematici e abbonamento annuale sono previsti come tipologie future e non sono acquistabili.

Gli ordini, quando arriveranno, conserveranno il prezzo del momento dell'acquisto. Stato ordine, stato pagamento, fonte della verifica, stato attivazione e stato fatturazione restano campi distinti. La verifica manuale non viene registrata come verifica API.
