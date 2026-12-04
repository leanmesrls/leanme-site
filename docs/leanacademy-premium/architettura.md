# Architettura

LeanAcademy Premium vive nel repository del sito LeanMe. Non è un sito separato.

```text
Pagine provvisorie /lean-academy/...
        |
        v
Server Actions e route /api/lean-academy
        |
        v
Better Auth + controlli in lib/lean-academy
        |
        v
Drizzle ORM -> schema PostgreSQL leanacademy
```

## Scelte

- Next.js, React e TypeScript già presenti nel sito.
- Better Auth self-hosted, adapter Drizzle, PostgreSQL. Nessun login social.
- Le email transazionali riusano l'account Brevo già usato da Teresa, con un modulo dedicato che non tocca i template di Teresa.
- In assenza di mittente o fuori dalla produzione il trasporto è simulato e scrive in `mail_outbox`. In produzione il simulatore è rifiutato.
- Cloudflare R2, FFmpeg e HLS restano l'architettura video approvata. Non sono collegati in questa fase.
- Jotform e PayPal Checkout restano il riferimento per gli acquisti. Il checkout non è implementato.
- Qonto resta manuale, senza API. Lo stato di fatturazione non sblocca le licenze.

## Confini

Il middleware esistente protegge solo Lean.Human. Le pagine e le API Premium controllano la sessione e i permessi sul server, a ogni richiesta. Il ruolo non arriva dal browser.

Better Auth è indipendente dalla password condivisa di Lean.Human.

## Ripristino

1. Conservare un backup del progetto Neon prima di una migration.
2. Applicare solo le migration in `drizzle/` con `npm run leanacademy:migrate`, usando `LEANACADEMY_DATABASE_URL_UNPOOLED`.
3. Non usare sincronizzazioni automatiche dello schema sul database di produzione.
4. Le migration già applicate non vanno riscritte. Una correzione è una migration nuova.
5. `drizzle/0001_guards.sql` contiene i trigger. Non va rigenerato da Drizzle Kit.
