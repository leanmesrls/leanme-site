"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Asset in public/assets/leanlab/progetti-olografia-eventi-phygital/
 * Immagini dimostrative ispirate alla newsletter Behind the Lab (rappresentazioni illustrative).
 */
const ASSET = "/assets/leanlab/progetti-olografia-eventi-phygital";

const COMPONENTS = [
  {
    title: "Presenza olografica",
    body: "Riproduzione del relatore a grandezza naturale, integrata nello spazio scenico.",
    icon: "holo",
  },
  {
    title: "Connessione remota",
    body: "Acquisizione e trasmissione del segnale audiovisivo dalla postazione del relatore.",
    icon: "signal",
  },
  {
    title: "Interazione live",
    body: "Comunicazione bidirezionale tra relatore, moderatore e pubblico.",
    icon: "talk",
  },
  {
    title: "Regia integrata",
    body: "Gestione coordinata di audio, video, collegamenti e contributi multimediali.",
    icon: "regia",
  },
  {
    title: "Esperienza phygital",
    body: "Integrazione tra ambiente fisico e digitale.",
    icon: "blend",
  },
  {
    title: "Progettazione tecnica",
    body: "Configurazione della soluzione in funzione della location, della scenografia e delle esigenze dell'evento.",
    icon: "design",
  },
] as const;

const APPLICATIONS = [
  {
    title: "Congressi scientifici e medico-sanitari",
    icon: "science",
  },
  {
    title: "Tavole rotonde internazionali",
    icon: "roundtable",
  },
  {
    title: "Convention ed eventi corporate",
    icon: "corporate",
  },
  {
    title: "Interviste e talk show",
    icon: "mic",
  },
  {
    title: "Presentazioni di prodotti e brand experience",
    icon: "brand",
  },
  {
    title: "Eventi istituzionali e formativi",
    icon: "learn",
  },
] as const;

const APPROACH = [
  "Analisi delle esigenze del cliente.",
  "Valutazione della fattibilità tecnica.",
  "Progettazione della soluzione.",
  "Configurazione degli ambienti fisici e remoti.",
  "Prove tecniche e coordinamento.",
  "Regia e gestione dell'esperienza live.",
] as const;

const COLLAGE = [
  {
    src: `${ASSET}/collage-remoto.jpg`,
    title: "Postazione remota",
    note: "Londra · acquisizione live",
    alt: "Rappresentazione illustrativa: relatore in postazione remota con headset, pronto per la trasmissione.",
  },
  {
    src: `${ASSET}/collage-palco.jpg`,
    title: "Presenza olografica",
    note: "Grandezza naturale sul palco",
    alt: "Rappresentazione illustrativa: presenza olografica a grandezza naturale integrata nello spazio scenico.",
  },
  {
    src: `${ASSET}/collage-dialogo.jpg`,
    title: "Dialogo live",
    note: "Moderatore ↔ relatore",
    alt: "Rappresentazione illustrativa: dialogo sul palco tra moderatrice e presenza olografica del relatore.",
  },
  {
    src: `${ASSET}/collage-regia.jpg`,
    title: "Regia integrata",
    note: "Audio · video · sync",
    alt: "Rappresentazione illustrativa: regia tecnica LeanMe con multi-monitor e coordinamento audiovisivo.",
  },
] as const;

function Kicker({ children, onLight = false }: { children: string; onLight?: boolean }) {
  return (
    <p
      className={`text-[11px] font-bold uppercase tracking-[0.16em] ${
        onLight ? "text-[#7a1b8a]" : "text-[#c4b5fd]"
      }`}
    >
      {children}
    </p>
  );
}

function Icon({
  name,
}: {
  name:
    | (typeof COMPONENTS)[number]["icon"]
    | (typeof APPLICATIONS)[number]["icon"];
}) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    className: "h-5 w-5",
    "aria-hidden": true as const,
  };

  switch (name) {
    case "holo":
      return (
        <svg {...common}>
          <path d="M12 3v18" />
          <path d="M8 7c2.2 1.4 5.8 1.4 8 0" />
          <path d="M7 12c2.8 1.8 7.2 1.8 10 0" />
          <path d="M8 17c2.2 1.2 5.8 1.2 8 0" />
        </svg>
      );
    case "signal":
      return (
        <svg {...common}>
          <path d="M5 12a7 7 0 0 1 14 0" />
          <path d="M8 12a4 4 0 0 1 8 0" />
          <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      );
    case "talk":
      return (
        <svg {...common}>
          <path d="M5 16.5V7.5A2.5 2.5 0 0 1 7.5 5h6A2.5 2.5 0 0 1 16 7.5V12a2.5 2.5 0 0 1-2.5 2.5H9L5 18v-1.5Z" />
          <path d="M16 9.5h.5A2.5 2.5 0 0 1 19 12v2.2L16.8 16" />
        </svg>
      );
    case "regia":
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="10" rx="2" />
          <path d="M8 8V6M16 8V6M7 13h4M14 13h3" />
        </svg>
      );
    case "blend":
      return (
        <svg {...common}>
          <circle cx="9" cy="12" r="5" />
          <circle cx="15" cy="12" r="5" />
        </svg>
      );
    case "design":
      return (
        <svg {...common}>
          <path d="M4 19h16" />
          <path d="M7 19V9l5-4 5 4v10" />
          <path d="M10 19v-5h4v5" />
        </svg>
      );
    case "science":
      return (
        <svg {...common}>
          <path d="M9 3h6" />
          <path d="M10 3v5l-4 9a3 3 0 0 0 2.7 4.4h6.6A3 3 0 0 0 18 17l-4-9V3" />
        </svg>
      );
    case "roundtable":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2" />
          <path d="M12 5v2M12 17v2M5 12h2M17 12h2" />
        </svg>
      );
    case "corporate":
      return (
        <svg {...common}>
          <rect x="4" y="8" width="16" height="12" rx="1.5" />
          <path d="M9 8V5h6v3M8 12h2M14 12h2M8 16h2M14 16h2" />
        </svg>
      );
    case "mic":
      return (
        <svg {...common}>
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M6 11a6 6 0 0 0 12 0M12 17v4M9 21h6" />
        </svg>
      );
    case "brand":
      return (
        <svg {...common}>
          <path d="M4 18 12 4l8 14H4Z" />
          <path d="M9.5 14h5" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="4" y="5" width="16" height="14" rx="2" />
          <path d="M8 10h8M8 14h5" />
        </svg>
      );
  }
}

function Frame({
  src,
  alt,
  className,
  imgClassName = "object-cover",
  children,
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative overflow-hidden bg-black ${className ?? ""}`}>
      <img src={src} alt={alt} className={`absolute inset-0 h-full w-full ${imgClassName}`} />
      <span
        aria-hidden
        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.12)_48%,rgba(0,0,0,0.28)_100%)]"
      />
      {children}
    </div>
  );
}

function BidirectionalFlow() {
  const steps = [
    { label: "Postazione remota", tone: "border-[#3ec6ff]/50 bg-[#04141c] text-[#8adfff]" },
    { label: "Connessione audiovideo", tone: "border-[#c4b5fd]/45 bg-[#120c18] text-[#d4c4ff]" },
    { label: "Regia integrata", tone: "border-leanme-fuchsia/50 bg-[#1a0a14] text-leanme-fuchsia" },
    {
      label: "Presenza olografica sul palco",
      tone: "border-[#3ec6ff]/50 bg-[#041018] text-[#8adfff]",
    },
  ] as const;

  return (
    <div className="mt-8" role="img" aria-label="Flusso bidirezionale: postazione remota, connessione audiovideo, regia integrata, presenza olografica sul palco">
      <ol className="grid gap-3 lg:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.label} className="relative">
            <div className={`h-full rounded-2xl border px-4 py-5 text-center ${step.tone}`}>
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/55">
                Passaggio {index + 1}
              </p>
              <p className="mt-2 text-base font-extrabold leading-snug text-white">{step.label}</p>
            </div>
            {index < steps.length - 1 ? (
              <p
                aria-hidden
                className="hidden text-center text-xl font-bold text-[#3ec6ff] lg:absolute lg:-right-2 lg:top-1/2 lg:block lg:-translate-y-1/2"
              >
                ↔
              </p>
            ) : null}
          </li>
        ))}
      </ol>
      <p aria-hidden className="mt-3 text-center text-sm font-bold uppercase tracking-[0.12em] text-[#8adfff] lg:hidden">
        ↔ comunicazione bidirezionale ↔
      </p>
      <p className="mt-5 max-w-3xl text-sm leading-relaxed text-white/65 md:text-base">
        La freccia a doppio senso evidenzia la bidirezionalità della comunicazione: necessaria
        per consentire il dialogo tra relatore, moderatore e pubblico. Lo schema è
        illustrativo e non rappresenta una specifica architettura hardware.
      </p>
      <svg className="mt-6 hidden h-16 w-full md:block" viewBox="0 0 800 64" aria-hidden>
        <defs>
          <marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
            <path d="M0,0 L6,3 L0,6 Z" fill="#3ec6ff" />
          </marker>
        </defs>
        <line
          x1="40"
          y1="32"
          x2="760"
          y2="32"
          stroke="#3ec6ff"
          strokeWidth="2"
          markerEnd="url(#arrow)"
          opacity="0.8"
        />
        <line
          x1="760"
          y1="48"
          x2="40"
          y2="48"
          stroke="#e6007e"
          strokeWidth="2"
          markerEnd="url(#arrow)"
          opacity="0.8"
        />
        <text x="400" y="18" textAnchor="middle" fill="#8adfff" fontSize="12" fontWeight="700">
          SEGNALE VERSO IL PALCO
        </text>
        <text x="400" y="62" textAnchor="middle" fill="#ff8ac4" fontSize="12" fontWeight="700">
          RITORNO AUDIO / INTERAZIONE
        </text>
      </svg>
    </div>
  );
}

export function ProgettiOlografiaEventiPhygital() {
  return (
    <article className="space-y-16 md:space-y-20">
      <section aria-label="Hero phygital">
        <Frame
          src={`${ASSET}/hero.jpg`}
          alt="Rappresentazione illustrativa di un palco congressuale: moderatrice in sala e relatore a grandezza naturale riprodotto con telepresenza olografica."
          imgClassName="object-cover object-center"
          className="min-h-[560px] rounded-3xl md:min-h-[640px]"
        >
          <div className="relative flex min-h-[560px] flex-col justify-between p-6 md:min-h-[640px] md:p-10">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="inline-flex w-fit rounded-full bg-[#0c0614]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd] ring-1 ring-[#7c4dff]/80">
                Progetti – Behind the Lab
              </p>
              <p className="inline-flex w-fit rounded-full bg-black/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#8adfff] ring-1 ring-[#3ec6ff]/60">
                Problema → Soluzione | Eventi / Phygital
              </p>
            </div>
            <div className="max-w-3xl">
              <p className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-6xl">
                PHYGITAL.
                <span className="mt-2 block">A distanza, ma sullo stesso palco.</span>
              </p>
              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/85 md:text-base">
                Non solo un relatore collegato da remoto. Una presenza con cui dialogare,
                interagire e condividere la scena.
              </p>
              <p className="mt-4 text-xs font-semibold uppercase tracking-[0.12em] text-[#8adfff]/90">
                Rappresentazione illustrativa · non un case study di un evento già realizzato
              </p>
            </div>
          </div>
        </Frame>
      </section>

      <section aria-labelledby="problema-title">
        <Kicker>Il problema</Kicker>
        <h2
          id="problema-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Quando la distanza limita l&apos;esperienza.
        </h2>
        <blockquote className="mt-8 border-l-4 border-[#7c4dff] pl-5">
          <p className="text-2xl font-extrabold leading-snug tracking-tight text-white md:text-4xl">
            Il relatore è a Londra.
            <span className="mt-2 block">Il pubblico è in sala.</span>
            <span className="mt-2 block text-[#c4b5fd]">
              E l&apos;evento deve sembrare uno solo.
            </span>
          </p>
        </blockquote>
        <div className="mt-6 max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            Gli eventi ibridi permettono di coinvolgere professionisti e relatori da
            qualsiasi parte del mondo. Tuttavia, il tradizionale collegamento video mantiene
            una separazione evidente tra chi è fisicamente presente e chi partecipa da remoto.
          </p>
          <p>
            Il relatore appare su uno schermo, il moderatore si rivolge a una telecamera e il
            pubblico percepisce due ambienti distinti.
          </p>
        </div>
        <p className="mt-8 max-w-2xl text-2xl font-extrabold leading-snug tracking-tight text-[#c4b5fd] md:text-3xl">
          E se potessimo portarli sullo stesso palco?
          <span aria-hidden className="ml-2 inline-block text-leanme-fuchsia">
            →
          </span>
        </p>
        <p className="mt-3 text-xs text-white/45">
          Londra è uno scenario esemplificativo, non il riferimento a un evento specifico.
        </p>
      </section>

      <section
        aria-labelledby="soluzione-title"
        className="rounded-3xl border border-white/10 bg-[#222228] p-5 md:p-8"
      >
        <Kicker>La soluzione</Kicker>
        <h2
          id="soluzione-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Dalla connessione alla presenza.
        </h2>
        <div className="mt-5 max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            La tecnologia olografica applicata agli eventi permette di ripensare il
            tradizionale concetto di videocollegamento, riproducendo l&apos;immagine del
            relatore a grandezza naturale e integrandola nello spazio scenico.
          </p>
          <p>
            Il relatore, pur trovandosi fisicamente in un altro luogo, può dialogare con il
            moderatore, rispondere alle domande del pubblico e partecipare a una tavola
            rotonda in tempo reale, attraverso un sistema audiovisivo bidirezionale
            opportunamente configurato.
          </p>
          <p>
            L&apos;obiettivo non è semplicemente mostrare una persona a distanza, ma creare
            una percezione di presenza condivisa.
          </p>
        </div>
        <div className="mt-8 grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)_minmax(0,1fr)]">
          <aside className="hidden space-y-8 pt-10 lg:block" aria-hidden>
            <p className="-rotate-6 font-[cursive] text-lg leading-snug text-[#c4b5fd]">
              La distanza è fisica.
              <span className="mt-1 block text-leanme-fuchsia">
                L&apos;interazione è reale. →
              </span>
            </p>
            <p className="rotate-3 font-[cursive] text-base leading-snug text-[#8adfff]">
              Due luoghi.
              <span className="mt-1 block">Un unico palco. ↓</span>
            </p>
          </aside>

          <div className="overflow-hidden rounded-2xl border border-white/15 bg-white shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
            <div className="flex items-center gap-2 border-b border-black/5 bg-[#f4f4f6] px-4 py-3">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" aria-hidden />
              <span className="ml-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-black/40">
                Behind the Lab · demo
              </span>
            </div>
            <ul className="grid gap-2 bg-white p-2 sm:grid-cols-2 sm:p-3">
              {COLLAGE.map((item) => (
                <li key={item.title} className="overflow-hidden rounded-xl bg-black">
                  <figure>
                    <div className="relative aspect-[4/3]">
                      <img
                        src={item.src}
                        alt={item.alt}
                        className="absolute inset-0 h-full w-full object-cover"
                      />
                      <span
                        aria-hidden
                        className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.08)_48%,rgba(0,0,0,0.2)_100%)]"
                      />
                      <figcaption className="absolute inset-x-0 bottom-0 p-3">
                        <span className="block text-sm font-extrabold text-white">
                          {item.title}
                        </span>
                        <span className="mt-0.5 block text-[11px] font-semibold uppercase tracking-[0.1em] text-[#8adfff]">
                          {item.note}
                        </span>
                      </figcaption>
                    </div>
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          <aside className="hidden space-y-8 pt-16 lg:block" aria-hidden>
            <p className="rotate-6 text-right font-[cursive] text-lg leading-snug text-leanme-fuchsia">
              ← Non uno schermo.
              <span className="mt-1 block text-[#c4b5fd]">Una presenza.</span>
            </p>
            <p className="-rotate-3 text-right font-[cursive] text-base leading-snug text-[#8adfff]">
              Regia + scena
              <span className="mt-1 block text-white/70">nello stesso flusso.</span>
            </p>
          </aside>
        </div>
        <p className="mt-4 text-center text-sm font-semibold text-white/80 lg:hidden">
          La distanza è fisica.{" "}
          <span className="text-[#8adfff]">L&apos;interazione è reale.</span>
        </p>
        <p className="mt-3 text-xs text-white/45">
          Immagini dimostrative ispirate alla newsletter: rappresentazioni illustrative, non
          fotografie di un evento già realizzato.
        </p>
      </section>

      <section aria-labelledby="come-funziona-title">
        <Kicker>Come funziona</Kicker>
        <h2
          id="come-funziona-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Due luoghi. Un unico palco.
        </h2>
        <BidirectionalFlow />
      </section>

      <section
        aria-labelledby="componenti-title"
        className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#222228] p-5 md:p-8"
      >
        <Kicker>Le componenti della soluzione</Kicker>
        <h2
          id="componenti-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Dietro l&apos;effetto visivo, una progettazione integrata.
        </h2>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {COMPONENTS.map((item) => (
            <li
              key={item.title}
              className="flex h-full flex-col rounded-2xl border border-white/10 bg-black/40 p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#3ec6ff]/15 text-[#8adfff]">
                <Icon name={item.icon} />
              </span>
              <span className="mt-4 text-lg font-extrabold tracking-tight text-white">
                {item.title}
              </span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-white/70">{item.body}</span>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/70 md:text-base">
          La qualità dell&apos;esperienza dipende non soltanto dalla tecnologia di
          visualizzazione, ma anche dall&apos;illuminazione, dall&apos;acquisizione video,
          dalla stabilità della connessione, dalla sincronizzazione audiovisiva e dalla
          progettazione della scena.
        </p>
      </section>

      <section aria-labelledby="ambiti-title">
        <Kicker>Ambiti di applicazione</Kicker>
        <h2
          id="ambiti-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Non solo un effetto WOW.
        </h2>
        <div className="mt-5 max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            L&apos;impatto scenografico è uno degli elementi distintivi della tecnologia
            olografica, ma il suo valore va oltre la spettacolarità.
          </p>
          <p>
            Immaginiamo un congresso scientifico in cui un esperto internazionale possa
            confrontarsi con altri specialisti direttamente sul palco, senza affrontare un
            viaggio intercontinentale.
          </p>
          <p>
            Oppure una convention aziendale in cui un dirigente possa dialogare con i propri
            collaboratori da un&apos;altra sede.
          </p>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {APPLICATIONS.map((item) => (
            <li
              key={item.title}
              className="flex items-start gap-3 rounded-2xl border border-[#3ec6ff]/25 bg-[#04141c] p-4"
            >
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-leanme-fuchsia/15 text-leanme-fuchsia">
                <Icon name={item.icon} />
              </span>
              <span className="text-sm font-semibold leading-snug text-white md:text-base">
                {item.title}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/75 md:text-base">
          Una soluzione che può contribuire a ridurre gli spostamenti, superare alcuni
          vincoli logistici e facilitare il coinvolgimento di ospiti internazionali,
          preservando la dimensione relazionale dell&apos;evento.
        </p>
      </section>

      <section className="rounded-3xl bg-[#f4efff] px-6 py-12 text-[#1c1230] md:px-10 md:py-16">
        <Kicker onLight>Phygital</Kicker>
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
          Quando fisico e digitale diventano un&apos;unica esperienza.
        </h2>
        <div className="mt-6 max-w-3xl space-y-4 text-sm leading-relaxed text-[#1c1230]/80 md:text-base">
          <p>
            Il termine phygital nasce dall&apos;unione delle parole physical e digital e
            identifica un approccio in cui la tecnologia digitale si integra nell&apos;esperienza
            fisica.
          </p>
          <p>
            Applicato agli eventi, significa andare oltre la semplice coesistenza di un
            pubblico in presenza e di partecipanti online.
          </p>
          <p>
            Significa progettare un&apos;esperienza in cui ambienti differenti possano
            dialogare, interagire e contribuire allo stesso momento comunicativo.
          </p>
          <p>
            L&apos;olografia rappresenta una delle possibili evoluzioni di questo modello.
          </p>
        </div>
      </section>

      <section aria-labelledby="approccio-title">
        <Kicker>L&apos;approccio LeanMe</Kicker>
        <h2
          id="approccio-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          L&apos;innovazione non parte dalla tecnologia. Parte dal problema.
        </h2>
        <div className="mt-5 max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            Integrare una presenza olografica in un evento significa ripensare la regia, le
            dinamiche di interazione, la scenografia e l&apos;esperienza del pubblico.
          </p>
          <p>L&apos;approccio LeanMe prevede una progettazione integrata:</p>
        </div>
        <ol className="mt-6 grid gap-2 sm:grid-cols-2">
          {APPROACH.map((item, index) => (
            <li
              key={item}
              className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white/85"
            >
              <span className="mr-2 font-extrabold text-leanme-fuchsia">{index + 1}.</span>
              {item}
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl text-sm leading-relaxed text-white/75 md:text-base">
          Non si tratta semplicemente di introdurre un nuovo dispositivo, ma di costruire
          una soluzione coerente con gli obiettivi comunicativi e organizzativi del cliente.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <Link
            href="/come-possiamo-aiutarti/partner-eventi"
            className="rounded-full border border-[#3ec6ff]/50 px-4 py-2 font-semibold text-[#8adfff] transition hover:bg-[#3ec6ff]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3ec6ff]"
          >
            Partner per i tuoi eventi →
          </Link>
          <Link
            href="/leanlab/articolo/le-parole-che-curano"
            className="rounded-full border border-white/20 px-4 py-2 font-semibold text-white/80 transition hover:border-[#c4b5fd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c4b5fd]"
          >
            Behind the Lab: Le parole che curano →
          </Link>
        </div>
      </section>

      <section className="rounded-3xl border border-leanme-fuchsia/50 bg-black px-6 py-12 md:px-10 md:py-16">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-leanme-fuchsia">
          Prossimo passo
        </p>
        <h2 className="mt-3 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
          Non portiamo un relatore su uno schermo.
          <span className="mt-2 block text-leanme-fuchsia">Lo portiamo sul palco.</span>
        </h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
          Una nuova dimensione degli eventi ibridi, in cui la tecnologia riduce la
          percezione della distanza e crea nuove possibilità di interazione.
        </p>
        <p className="mt-6 text-xl font-extrabold tracking-tight text-white md:text-2xl">
          E TU? Chi vorresti portare sul tuo prossimo{" "}
          <span className="text-leanme-fuchsia">palco</span>?
        </p>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/70 md:text-base">
          Scopri come integrare la tecnologia olografica nei tuoi congressi, convention ed
          eventi aziendali.
        </p>
        <div className="mt-8">
          <Link
            href="/prenota-consulenza"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-leanme-fuchsia px-6 text-sm font-semibold uppercase tracking-[0.08em] text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Parliamone →
          </Link>
        </div>
      </section>
    </article>
  );
}
