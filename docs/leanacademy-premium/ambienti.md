# Ambienti

## Variabili

| Nome | Uso |
| --- | --- |
| `DATABASE_URL` | Applicazione, connection pooling |
| `DATABASE_URL_UNPOOLED` | Migration, connessione diretta |
| `BETTER_AUTH_SECRET` | Segreto applicativo, generato in locale, mai nel repository |
| `BETTER_AUTH_URL` | Origine attendibile, in sviluppo `http://localhost:3011` |
| `LEANACADEMY_MAIL_TRANSPORT` | `simulate` oppure `brevo` |
| `BREVO_API_KEY` | Già usata da Teresa. Non va duplicata in un nuovo account |
| `BREVO_SENDER_EMAIL` | Mittente verificato per LeanAcademy |
| `BREVO_SENDER_NAME` | Nome mittente |
| `LEANACADEMY_REQUIRE_ADMIN_2FA` | `1` solo prima della pubblicazione |

I valori stanno in `.env.local`, escluso da Git. `.env.example` contiene solo i nomi.

Sviluppo, preview e produzione usano connection string diverse. Il seed si ferma se `NODE_ENV` o `VERCEL_ENV` è `production`.

## Locale

PostgreSQL 16 sulla macchina di sviluppo, database `leanacademy_premium_dev`.

- `leanacademy_migrator` applica le migration.
- `leanacademy_app` ha solo lettura e scrittura sulle tabelle. Non può eliminarle.

Comandi:

```text
npm run leanacademy:migrate
npm run leanacademy:seed
npm run test:leanacademy
```

## Neon

Il progetto dedicato non è stato creato. Non c'è accesso all'account e non è stato possibile verificare, sulla fattura reale, se un progetto in più abbia un costo oltre al piano già pagato. Nessun costo è stato autorizzato.

Procedura minima, sull'account Neon già esistente:

1. Aprire la console Neon dell'account LeanMe, senza creare un account nuovo.
2. Creare il progetto `leanacademy-premium` solo se il piano attuale include un altro progetto senza un nuovo abbonamento. Regione europea, preferibilmente Francoforte, vicina all'esecuzione Vercel.
3. Tenere un branch di sviluppo separato dal branch che in futuro sarà di produzione. Non collegare gli altri database LeanMe.
4. Creare un ruolo applicativo con privilegi minimi, distinto dal ruolo che esegue le migration.
5. Copiare la stringa pooled in `DATABASE_URL` e la stringa diretta in `DATABASE_URL_UNPOOLED`, nel modulo segreti dell'ambiente. Non incollarle in chat.
6. Dare conferma. Le migration si applicano solo sul branch di sviluppo.

Finché queste stringhe non ci sono, le migration sono verificate sul PostgreSQL locale, non su Neon.
