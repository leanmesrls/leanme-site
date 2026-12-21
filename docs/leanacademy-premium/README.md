# LeanAcademy Premium

Fase avviata con il PROMPT 04: database e autenticazione, dentro il sito LeanMe.

Branch: `cursor/leanacademy-premium-1d35`.

Non è stato fatto il merge su `main` e non c'è un deploy in produzione.

## In questa fase

- Drizzle ORM e migration versionate nello schema PostgreSQL `leanacademy`.
- Better Auth 1.7 con email e password, verifica email, recupero password, sessioni e 2FA predisposta.
- Organizzazioni, ruoli aziendali e inviti nominativi.
- Controllo server-side: senza licenza non si entra nei contenuti Premium.
- Pagine provvisorie, non indicizzate. La voce Coming Soon di `/lean-academy` resta com'è.

## Non in questa fase

Catalogo, checkout, form Jotform definitivi, PayPal, back office completo, dashboard Academy Business, player, upload dei corsi, fatturazione automatica, pacchetti e abbonamenti acquistabili.

Il PROMPT 05 non è iniziato.

## Dove leggere

- [Architettura](./architettura.md)
- [Modello dati](./modello-dati.md)
- [Autorizzazioni](./autorizzazioni.md)
- [Ambienti](./ambienti.md)
- [Test](./test.md)
- [Decisioni](./decisioni.md)
- [Registro](./registro.md)
