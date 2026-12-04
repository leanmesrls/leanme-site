const messages: Record<string, string> = {
  dati: "Controlla i campi. La password deve avere almeno 12 caratteri.",
  email: "Questa email è già registrata.",
  credenziali: "Email o password non corretti, oppure l'email non è ancora verificata.",
  limite: "Troppi tentativi. Riprova tra qualche minuto.",
  token: "Il collegamento non è più valido.",
  organizzazione: "Non è stato possibile creare l'organizzazione.",
  invito: "L'invito non è utilizzabile.",
  ruolo: "Il ruolo non è stato modificato.",
  forbidden: "Operazione non consentita.",
  self_escalation: "Non puoi modificare il tuo ruolo.",
  admin_two_factor_required: "Per gli amministratori serve l'autenticazione a due fattori.",
  sessione: "La sessione non è valida.",
};

export function AuthPanel({
  title,
  intro,
  error,
  children,
}: {
  title: string;
  intro: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mx-auto flex min-h-[70vh] w-full max-w-lg items-center px-5 py-16">
      <div className="w-full rounded-3xl border border-white/15 bg-white/[0.04] p-8 shadow-card">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-leanme-fuchsia">
          Lean Academy
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-white">{title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-white/70">{intro}</p>
        {error && messages[error] ? (
          <p className="mt-4 rounded-2xl border border-leanme-fuchsia/40 bg-leanme-fuchsia/10 px-4 py-3 text-sm text-white" role="alert">
            {messages[error]}
          </p>
        ) : null}
        <div className="mt-6">{children}</div>
      </div>
    </section>
  );
}

export const fieldClass =
  "mt-2 w-full rounded-2xl border border-white/15 bg-black px-4 py-3 text-sm text-white outline-none focus-visible:ring-2 focus-visible:ring-leanme-fuchsia";

export const labelClass = "block text-sm font-medium text-white/80";

export const submitClass =
  "inline-flex w-full items-center justify-center rounded-full bg-leanme-purple px-6 py-3 text-sm font-medium text-white shadow-lg shadow-leanme-purple/20 transition hover:bg-leanme-purple/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-leanme-purple focus-visible:ring-offset-2 focus-visible:ring-offset-black";
