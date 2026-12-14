# Ruoli e autorizzazioni

## Piattaforma

| Ruolo | Area personale | Area staff | Cambia ruoli | Contenuti Premium |
| --- | --- | --- | --- | --- |
| Utente | Sì | No | No | Solo con licenza valida |
| Staff | Sì | Sì, senza modifiche ai ruoli | No | Solo con licenza valida |
| Amministratore | Sì | Sì | Sì, mai sul proprio account | Solo con licenza valida |

Il ruolo di piattaforma nasce sempre come `user`. Il client non può impostarlo in registrazione. Un amministratore lo cambia rileggendo il proprio ruolo dal database.

Prima della pubblicazione, `LEANACADEMY_REQUIRE_ADMIN_2FA=1` impedisce l'area amministrativa se l'amministratore non ha attivato il secondo fattore. Il plugin è già installato. Il flag resta spento finché la pubblicazione non lo richiede.

## Azienda

Il ruolo aziendale vale solo per quella organizzazione.

| Ruolo | Vede l'organizzazione | Invita partecipanti | Assegna licenze | Vede altre aziende |
| --- | --- | --- | --- | --- |
| Referente | Sì | Sì, solo come partecipante | Non in questa fase | No |
| Partecipante | Sì | No | No | No |

Un utente può avere licenze personali e appartenere a più aziende. L'email aziendale e la ragione sociale non creano appartenenze.

L'invito è nominativo, dura 7 giorni, richiede l'email verificata e si accetta una sola volta. Un invito con ruolo diverso da partecipante viene rifiutato.

## Flussi

1. Registrazione con email e password di almeno 12 caratteri.
2. Email di verifica. Senza verifica non c'è sessione utile né organizzazione.
3. Accesso, uscita, revoca e scadenza della sessione.
4. Recupero password. Il token dura 30 minuti e viene consumato.
5. Il referente crea l'organizzazione e invita. Il partecipante accetta.

Le risposte di login e di recupero password non dicono se l'email esiste. Una seconda registrazione con la stessa email non crea un secondo utente.
