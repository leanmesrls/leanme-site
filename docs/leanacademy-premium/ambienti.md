# Ambienti

## Variabili dedicate

LeanAcademy non legge `DATABASE_URL`, `BETTER_AUTH_SECRET` e `BETTER_AUTH_URL`. Quei nomi restano liberi per gli altri progetti dello stesso account Vercel e dello stesso account Neon.

| Nome | Uso |
| --- | --- |
| `LEANACADEMY_DATABASE_URL` | Applicazione, connection pooling, ruolo `leanacademy_app` |
| `LEANACADEMY_DATABASE_URL_UNPOOLED` | Migration, connessione diretta, ruolo `leanacademy_migrator` |
| `LEANACADEMY_NEON_ADMIN_URL` | Stringa diretta del ruolo owner, solo per creare i ruoli. Non si pubblica su Vercel |
| `LEANACADEMY_BETTER_AUTH_SECRET` | Segreto applicativo generato in locale, mai nel repository |
| `LEANACADEMY_BETTER_AUTH_URL` | Origine attendibile. In sviluppo `http://localhost:3011` |
| `LEANACADEMY_MAIL_TRANSPORT` | `simulate` oppure `brevo` |
| `BREVO_API_KEY` | Chiave già usata da Teresa. Non si crea un secondo account Brevo |
| `LEANACADEMY_BREVO_SENDER_EMAIL` | Mittente verificato di LeanAcademy, distinto da `TERESA_NOTIFY_FROM` |
| `LEANACADEMY_BREVO_SENDER_NAME` | Nome mittente |
| `LEANACADEMY_REQUIRE_ADMIN_2FA` | `1` solo prima della pubblicazione |

I valori stanno in `.env.local`, escluso da Git. `.env.example` contiene solo i nomi.

Sviluppo, preview e produzione usano connection string diverse. Il seed si ferma se `NODE_ENV` o `VERCEL_ENV` è `production`, e anche se lo schema è marcato `environment=production`.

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

Gli account sintetici di collaudo finiscono solo nel database di sviluppo. La password sta in `.env.collaudo`, escluso da Git.

## Neon

Il progetto si crea nell'account Neon già esistente. Non si crea un account nuovo e non si tocca il database degli altri progetti.

Configurazione da usare nella console, sul progetto nuovo:

| Voce | Valore |
| --- | --- |
| Nome progetto | `leanacademy-premium` |
| Regione | AWS Europe Frankfurt, `aws-eu-central-1` |
| PostgreSQL | 17 |
| Database | `leanacademy` |
| Branch di collaudo | `development`, figlio del branch root |
| Branch futuro di produzione | root `production`, senza seed e senza connection string nell'applicazione |
| Compute | minimo 0,25 CU, massimo 0,25 CU, spegnimento dopo 5 minuti, su entrambi i branch |
| Repliche | nessuna |
| Integrazione Vercel di Neon | non va attivata: può scrivere variabili anche in produzione |

Le funzioni del sito LeanMe oggi sono eseguite da Vercel nella regione `iad1` (Washington). È il valore letto dall'header `x-vercel-id` di `https://leanme.it/api/rebuild-visits`. Francoforte non è la regione più vicina a `iad1`, ma è la regione europea richiesta per i dati di LeanAcademy. Per non spostare il resto del sito, solo le pagine e le API Premium dichiarano `preferredRegion = "fra1"`.

### Ruoli

- Il ruolo owner mostrato da Neon serve soltanto a creare gli altri due ruoli. La sua stringa non va nelle variabili di Vercel.
- `leanacademy_migrator` crea lo schema e applica le migration, solo via connessione diretta.
- `leanacademy_app` legge e scrive i dati, via connessione pooled. Non può eliminare le tabelle.

### Costo

Non è un nuovo abbonamento. Neon misura il progetto in più sul piano già attivo. Un progetto è compreso fino a 100 sull'attuale piano Launch. Il compute si paga a consumo: 0,106 USD per CU-ora su Launch, 0,222 USD per CU-ora su Scale. Lo storage è 0,35 USD per GB-mese. Due branch sono dentro la quota inclusa.

Con il tetto a 0,25 CU e lo spegnimento dopo 5 minuti, un'ora di collaudo vale circa 0,03 USD su Launch. Un compute lasciato sempre acceso a 0,25 CU costerebbe circa 19 USD al mese su Launch. Per questo il massimo va tenuto a 0,25 CU e lo scale-to-zero va lasciato attivo. Non ho autorizzato alcun costo e non ho creato il progetto.

### Connection string

Dal branch `development`, non dal branch `production`:

- diretta, host senza `-pooler`, database `leanacademy`: va nel modulo segreto come `LEANACADEMY_NEON_ADMIN_URL`;
- dopo la creazione dei ruoli, la stringa pooled di `leanacademy_app` diventa `LEANACADEMY_DATABASE_URL`;
- la stringa diretta di `leanacademy_migrator` diventa `LEANACADEMY_DATABASE_URL_UNPOOLED`.

Le stringhe non vanno incollate in chat. In preview Vercel si impostano solo `LEANACADEMY_DATABASE_URL`, `LEANACADEMY_DATABASE_URL_UNPOOLED`, `LEANACADEMY_BETTER_AUTH_SECRET` e `LEANACADEMY_BETTER_AUTH_URL`. L'ambiente Production non si modifica.

Finché la stringa del branch `development` non è disponibile, le migration restano verificate sul PostgreSQL locale, non su Neon.
