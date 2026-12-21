# Decisioni

## Prese in questa fase

- Autenticazione solo con Better Auth. Nessun sistema parallelo e nessun social login.
- Schema PostgreSQL `leanacademy`, tabelle Better Auth più i vincoli di licenza e di unicità economica già necessari.
- Il catalogo, gli ordini completi e il player restano fuori dalle migration.
- Inviti solo verso il ruolo partecipante. Un secondo referente non si crea da un invito.
- Le email di prova non escono verso indirizzi reali. Il trasporto simulato è vietato quando `VERCEL_ENV=production`.
- La 2FA degli amministratori è predisposta e diventa obbligatoria con un flag, prima della pubblicazione.
- Le variabili di LeanAcademy hanno il prefisso `LEANACADEMY_`. Non si usa `DATABASE_URL`, così un altro database Neon dello stesso account non viene letto per errore.
- Il database dedicato sta a Francoforte. Le funzioni Vercel del sito restano su Washington (`iad1`); solo le route LeanAcademy Premium chiedono `fra1`.
- PostgreSQL 17. Il compute di collaudo resta a 0,25 CU con spegnimento automatico. Nessuna replica e nessuna integrazione Neon-Vercel.

## Ancora aperte

- Durata commerciale delle licenze.
- Regole definitive di assegnazione e riassegnazione dei posti aziendali.
- Gestione commerciale di rimborso, contestazione e chargeback.
- Politiche di conservazione dei dati. La struttura delle richieste c'è. I termini no.
- Informative e condizioni contrattuali.
- Verifica server-to-server dei pagamenti sui form definitivi.
- Compatibilità Safari e iPhone, rinnovo delle firme durante una lezione lunga, leggibilità di una registrazione reale, configurazione video definitiva.

Queste voci non bloccano database e autenticazione. Non sono state trasformate in regole non modificabili.
