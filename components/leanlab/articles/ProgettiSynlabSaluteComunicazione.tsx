"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Asset in public/assets/leanlab/progetti-synlab-salute-comunicazione/
 * Card listing: newsletter.jpg (intera).
 * Articolo: hero-monitor-bg.jpg (sfondo full-bleed Prevenzione Prostata) +
 * sezione-strumenti-metodo-closing.jpg (videopillole → metodo LeanMe, con padding).
 */
const ASSET = "/assets/leanlab/progetti-synlab-salute-comunicazione";

const TOOLS = [
  {
    title: "Videopillole informative",
    body: "Contenuti audiovisivi progettati per un pubblico specifico, con struttura narrativa e gerarchia delle informazioni.",
    icon: "video" as const,
  },
  {
    title: "Percorsi tematici di salute",
    body: "Approfondimenti organizzati per argomenti, pensati per accompagnare le aziende nella promozione della prevenzione.",
    icon: "path" as const,
  },
  {
    title: "Flyer e materiali coordinati",
    body: "Folder, flyer e supporti grafici con identità visiva comune, icone e codici cromatici riconoscibili.",
    icon: "docs" as const,
  },
  {
    title: "Comunicazione integrata",
    body: "Un unico ecosistema: stesso messaggio, formati differenti, stessa chiarezza.",
    icon: "screen" as const,
  },
] as const;

const PRINCIPLES = [
  "Semplificare senza banalizzare.",
  "Informare senza allarmare.",
  "Sensibilizzare senza essere invasivi.",
] as const;

const PROSTATE_POINTS = [
  "I possibili segnali da non trascurare.",
  "L'importanza di una valutazione personalizzata.",
  "Età, familiarità e stile di vita.",
  "Il ruolo del PSA nel percorso di valutazione clinica.",
] as const;

const METHOD = [
  {
    n: "01",
    title: "Competenza scientifica",
    body: "Comprendere la terminologia, il contesto sanitario e la natura delle informazioni da comunicare, nel rispetto delle competenze e delle responsabilità dei professionisti sanitari.",
  },
  {
    n: "02",
    title: "Analisi del pubblico",
    body: "Individuare i destinatari, il loro livello di conoscenza, le esigenze informative e il contesto nel quale saranno fruiti i contenuti.",
  },
  {
    n: "03",
    title: "Strategia comunicativa",
    body: "Definire il linguaggio, il tono di voce, i messaggi chiave e la struttura narrativa più adeguata.",
  },
  {
    n: "04",
    title: "Video production",
    body: "Progettare il formato audiovisivo, integrare gli interventi degli specialisti e curare montaggio, grafica video e post-produzione.",
  },
  {
    n: "05",
    title: "Graphic design",
    body: "Trasformare le informazioni in materiali visivi coordinati: layout, infografiche, icone e gerarchia dei contenuti studiata per la lettura.",
  },
  {
    n: "06",
    title: "Comunicazione integrata",
    body: "Coordinare i differenti strumenti, affinché ogni contenuto contribuisca allo stesso obiettivo comunicativo.",
  },
] as const;

const AUDIENCES = [
  { label: "Medico", note: "Linguaggio tecnico, precisione clinica." },
  { label: "Lavoratore", note: "Chiarezza, contesto quotidiano, call to action." },
  { label: "Bambino", note: "Esempi semplici, tono rassicurante." },
] as const;

const APPLICATIONS = [
  "Programmi aziendali di salute e prevenzione.",
  "Campagne di sensibilizzazione.",
  "Comunicazione per centri medici e poliambulatori.",
  "Progetti di società scientifiche e associazioni di pazienti.",
  "Materiali informativi a supporto dei percorsi di cura.",
  "Contenuti educativi e divulgativi.",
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

function Icon({ name }: { name: (typeof TOOLS)[number]["icon"] }) {
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    className: "h-5 w-5",
    "aria-hidden": true as const,
  };

  switch (name) {
    case "video":
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m10 9 5 3-5 3V9Z" />
        </svg>
      );
    case "path":
      return (
        <svg {...common}>
          <path d="M6 4h8l4 4v12H6z" />
          <path d="M14 4v4h4M8 12h8M8 16h5" />
        </svg>
      );
    case "docs":
      return (
        <svg {...common}>
          <path d="M7 4h7l4 4v12H7z" />
          <path d="M14 4v4h4M9 13h6M9 17h4" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="12" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      );
  }
}

function QuoteBar({ children }: { children: ReactNode }) {
  return (
    <blockquote className="border-l-4 border-leanme-fuchsia pl-5">
      <p className="text-xl font-extrabold leading-snug tracking-tight text-white md:text-2xl">
        {children}
      </p>
    </blockquote>
  );
}

export function ProgettiSynlabSaluteComunicazione() {
  return (
    <article className="space-y-14 md:space-y-20">
      {/* Hero full-bleed: Prevenzione Prostata come sfondo dietro il titolo */}
      <section
        aria-label="Behind the Lab – comunicazione salute"
        className="relative isolate min-h-[420px] overflow-hidden rounded-3xl border border-white/10 bg-[#06020c] md:min-h-[520px] lg:min-h-[560px]"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(5,2,10,0.88) 0%, rgba(5,2,10,0.55) 40%, rgba(5,2,10,0.15) 65%, rgba(5,2,10,0.35) 100%), url(${ASSET}/hero-monitor-bg.jpg)`,
          backgroundSize: "cover",
          backgroundPosition: "right center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="relative z-10 flex min-h-[420px] flex-col justify-between p-6 md:min-h-[520px] md:p-10 lg:min-h-[560px]">
          <div className="flex flex-wrap gap-2">
            <p className="inline-flex rounded-full bg-[#0c0614]/85 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#c4b5fd] ring-1 ring-[#7c4dff]/80">
              Progetti – Behind the Lab
            </p>
            <p className="inline-flex rounded-full bg-black/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ff8ac4] ring-1 ring-leanme-fuchsia/50">
              Comunicazione | Salute &amp; prevenzione
            </p>
          </div>
          <div className="max-w-xl lg:max-w-2xl">
            <h2 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.55)] md:text-5xl lg:text-6xl">
              La salute passa anche{" "}
              <span className="text-leanme-fuchsia">dalle parole.</span>
            </h2>
            <p className="mt-5 max-w-lg text-base font-semibold text-white/90 md:text-lg">
              Informare è importante. Farsi capire è fondamentale.
            </p>
            <p className="mt-4 text-sm text-white/55">Progetto SYNLAB · LeanMe</p>
          </div>
        </div>
      </section>

      {/* Contesto */}
      <section aria-labelledby="contesto-title" className="space-y-6">
        <Kicker>Il contesto</Kicker>
        <h2
          id="contesto-title"
          className="max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Comunicare la salute non è solo condividere informazioni.
        </h2>
        <QuoteBar>
          Sempre più aziende desiderano offrire ai propri lavoratori strumenti per
          prendersi cura della propria salute e promuovere la cultura della prevenzione.
        </QuoteBar>
        <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            Ma comunicare la salute non significa semplicemente mettere a disposizione
            informazioni scientifiche.
          </p>
          <p>
            Significa individuare il linguaggio, il formato e gli strumenti più adatti per
            raggiungere le persone, rendendo accessibili anche argomenti complessi, senza
            perdere il rigore scientifico.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-3">
          {PRINCIPLES.map((item) => (
            <li
              key={item}
              className="rounded-2xl border border-leanme-fuchsia/35 bg-[#1a0a14] px-4 py-4 text-sm font-semibold leading-snug text-white"
            >
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Progetto SYNLAB */}
      <section
        aria-labelledby="synlab-title"
        className="rounded-3xl border border-white/10 bg-[#222228] p-5 md:p-8"
      >
        <Kicker>Il progetto SYNLAB</Kicker>
        <h2
          id="synlab-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Comunicare la salute in azienda.
        </h2>
        <div className="mt-5 max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            Nell&apos;ambito delle iniziative dedicate alla medicina del lavoro, LeanMe ha
            sviluppato per SYNLAB materiali di comunicazione sanitaria pensati per
            accompagnare le aziende nella promozione della salute e della prevenzione tra i
            propri lavoratori.
          </p>
          <p>
            Un progetto che integra differenti strumenti e formati, costruiti attorno a
            un&apos;identità visiva coordinata e a una strategia orientata alla chiarezza.
          </p>
          <p>
            L&apos;obiettivo è favorire una maggiore consapevolezza sui temi della salute e
            incoraggiare un dialogo informato con i professionisti sanitari.
          </p>
        </div>
        <ul className="mt-8 grid gap-3 sm:grid-cols-2">
          {TOOLS.map((tool) => (
            <li
              key={tool.title}
              className="flex h-full flex-col rounded-2xl border border-white/10 bg-black/40 p-5"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-leanme-fuchsia/15 text-leanme-fuchsia">
                <Icon name={tool.icon} />
              </span>
              <span className="mt-4 text-lg font-extrabold tracking-tight text-white">
                {tool.title}
              </span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-white/70">
                {tool.body}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Videopillole */}
      <section aria-labelledby="videopillole-title" className="space-y-6">
        <Kicker>Videopillole</Kicker>
        <h2
          id="videopillole-title"
          className="max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Non semplici video, ma contenuti progettati per informare.
        </h2>
        <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            Una videopillola sanitaria non è necessariamente una versione più breve di una
            relazione scientifica.
          </p>
          <p>
            È un contenuto progettato per uno specifico pubblico, con una propria struttura
            narrativa, un linguaggio adeguato e una precisa gerarchia delle informazioni.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            {
              title: "Specialista + layout",
              body: "L'intervento dello specialista è integrato in un layout grafico dedicato.",
            },
            {
              title: "Elementi di orientamento",
              body: "Icone, messaggi chiave e richiami visivi aiutano a orientarsi tra le informazioni.",
            },
            {
              title: "Fruibilità",
              body: "I sottotitoli, quando previsti, rendono il contenuto più fruibile in contesti differenti.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#7c4dff]/35 bg-[#140c22] px-4 py-5"
            >
              <p className="text-sm font-extrabold text-[#c4b5fd]">{item.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">{item.body}</p>
            </div>
          ))}
        </div>
        <p className="max-w-3xl text-base font-semibold text-white md:text-lg">
          Il video diventa così uno strumento di comunicazione sanitaria, non soltanto un
          contenuto audiovisivo.
        </p>
      </section>

      {/* Due esempi */}
      <section
        aria-labelledby="esempi-title"
        className="rounded-3xl border border-white/10 bg-[#222228] p-5 md:p-8"
      >
        <Kicker>Due esempi</Kicker>
        <h2
          id="esempi-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Due tematiche di salute. Un unico messaggio.
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-[#3ec6ff]/30 bg-[#04141c] p-5 md:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8adfff]">
              Esempio 01
            </p>
            <h3 className="mt-2 text-xl font-extrabold tracking-tight text-white md:text-2xl">
              Salute della prostata e prevenzione maschile
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Come affrontare un tema sanitario delicato attraverso una comunicazione
              semplice, professionale e non allarmistica?
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              La videopillola integra l&apos;intervento dello specialista in urologia con
              elementi grafici sui temi trattati:
            </p>
            <ul className="mt-4 space-y-2">
              {PROSTATE_POINTS.map((point) => (
                <li
                  key={point}
                  className="rounded-xl border border-white/10 bg-black/35 px-3 py-2.5 text-sm text-white/85"
                >
                  <span className="mr-2 text-[#8adfff]" aria-hidden>
                    →
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm font-semibold leading-relaxed text-[#8adfff]">
              Il messaggio conclusivo invita a informarsi, confrontarsi con il medico e
              compiere scelte consapevoli.
            </p>
          </article>

          <article className="rounded-2xl border border-leanme-fuchsia/35 bg-[#1a0a14] p-5 md:p-6">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-leanme-fuchsia">
              Esempio 02
            </p>
            <h3 className="mt-2 text-xl font-extrabold tracking-tight text-white md:text-2xl">
              Benessere e alimentazione
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-white/70">
              Un secondo esempio riguarda la comunicazione dedicata al benessere alimentare.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              La videopillola è affiancata da un folder informativo coordinato: sezioni
              riconoscibili, icone, codici cromatici e indicazioni di approfondimento.
            </p>
            <div className="mt-5 space-y-3">
              <div className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white/85">
                Distinzione chiara tra informazione e valutazione medica.
              </div>
              <div className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white/85">
                Richiamo all&apos;importanza del confronto con uno specialista.
              </div>
              <div className="rounded-xl border border-leanme-fuchsia/40 bg-leanme-fuchsia/10 px-4 py-3 text-sm font-semibold text-white">
                Due strumenti differenti — video e materiale grafico — con lo stesso
                linguaggio e la stessa identità.
              </div>
            </div>
          </article>
        </div>
        <p className="mt-6 text-center text-base font-extrabold text-white md:text-lg">
          Un unico messaggio.{" "}
          <span className="text-leanme-fuchsia">Più strumenti per comunicarlo.</span>
        </p>
      </section>

      {/* Metodo */}
      <section aria-labelledby="metodo-title" className="space-y-6">
        <Kicker>Dietro le quinte</Kicker>
        <h2
          id="metodo-title"
          className="max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Il metodo LeanMe.
        </h2>
        <div className="max-w-3xl space-y-4 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            La comunicazione settoriale richiede competenze specifiche. Nel settore
            sanitario, in particolare, è fondamentale comprendere la materia prima ancora
            di scegliere come raccontarla.
          </p>
          <p>Il nostro approccio nasce dall&apos;integrazione di sei aree di competenza.</p>
        </div>
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {METHOD.map((item) => (
            <li
              key={item.n}
              className="flex h-full flex-col rounded-2xl border border-white/10 bg-black/40 p-5"
            >
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-leanme-fuchsia">
                {item.n}
              </span>
              <span className="mt-2 text-lg font-extrabold tracking-tight text-white">
                {item.title}
              </span>
              <span className="mt-2 flex-1 text-sm leading-relaxed text-white/70">
                {item.body}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Pubblico */}
      <section className="rounded-3xl bg-[#f4efff] px-6 py-12 text-[#1c1230] md:px-10 md:py-16">
        <Kicker onLight>Stesso contenuto, diverso interlocutore</Kicker>
        <h2 className="mt-3 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight md:text-4xl">
          Come spiegheremmo la stessa informazione a un medico, a un lavoratore o a un
          bambino?
        </h2>
        <p className="mt-5 max-w-3xl text-sm leading-relaxed text-[#1c1230]/80 md:text-base">
          Utilizzeremmo parole differenti, esempi differenti e probabilmente anche
          strumenti differenti. Non perché cambi l&apos;informazione scientifica, ma perché
          cambia il destinatario.
        </p>
        <ul className="mt-8 grid gap-3 sm:grid-cols-3">
          {AUDIENCES.map((item) => (
            <li
              key={item.label}
              className="rounded-2xl border border-[#7a1b8a]/20 bg-white/70 px-4 py-5"
            >
              <p className="text-lg font-extrabold text-[#1c1230]">{item.label}</p>
              <p className="mt-2 text-sm leading-relaxed text-[#1c1230]/75">{item.note}</p>
            </li>
          ))}
        </ul>
        <blockquote className="mt-8 border-l-4 border-leanme-fuchsia pl-5">
          <p className="text-xl font-extrabold leading-snug tracking-tight text-[#1c1230] md:text-2xl">
            La semplicità non è una rinuncia alla qualità. È il risultato di un lavoro di
            progettazione.
          </p>
        </blockquote>
      </section>

      {/* Ambiti */}
      <section
        aria-labelledby="ambiti-title"
        className="rounded-3xl border border-white/10 bg-[#222228] p-5 md:p-8"
      >
        <Kicker>Un approccio applicabile</Kicker>
        <h2
          id="ambiti-title"
          className="mt-2 max-w-3xl text-3xl font-extrabold tracking-tight text-white md:text-4xl"
        >
          Dal progetto SYNLAB ad altri contesti.
        </h2>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/75 md:text-base">
          Il progetto sviluppato per SYNLAB mostra come competenze scientifiche,
          comunicative e multimediali possano integrarsi nella progettazione di iniziative
          dedicate alla salute.
        </p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {APPLICATIONS.map((item) => (
            <li
              key={item}
              className="rounded-xl border border-white/10 bg-black/35 px-4 py-3 text-sm text-white/85"
            >
              <span className="mr-2 font-extrabold text-leanme-fuchsia" aria-hidden>
                ·
              </span>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-base font-semibold leading-snug text-[#c4b5fd] md:text-lg">
          Ogni progetto richiede strumenti differenti, ma parte dalla stessa domanda: come
          possiamo rendere questa informazione realmente comprensibile e utile per chi la
          riceve?
        </p>
      </section>

      {/* Chiusura visuale: strumenti + metodo (padding generoso, non a filo) */}
      <figure className="overflow-hidden rounded-3xl border border-white/10 bg-[#f4f3f7] px-4 pb-4 pt-6 md:px-8 md:pb-6 md:pt-10">
        <img
          src={`${ASSET}/sezione-strumenti-metodo-closing.jpg`}
          alt="Dal progetto SYNLAB: videopillole informative, percorsi tematici, flyer coordinati, comunicazione integrata e il metodo LeanMe."
          className="mx-auto h-auto w-full max-w-4xl"
        />
        <figcaption className="mt-5 px-1 text-sm text-[#1c1230]/65 md:px-2">
          Strumenti del progetto e metodo LeanMe — dal ritaglio della newsletter Behind the
          Lab.
        </figcaption>
      </figure>

      {/* Closing claim */}
      <section className="rounded-3xl border border-white/10 bg-black px-6 py-10 md:px-10">
        <p className="text-2xl font-extrabold tracking-tight text-white md:text-3xl">
          La comunicazione settoriale non si improvvisa.{" "}
          <span className="text-leanme-fuchsia">Si progetta.</span>
        </p>
        <div className="mt-5 max-w-3xl space-y-3 text-sm leading-relaxed text-white/75 md:text-base">
          <p>
            In LeanMe uniamo competenze scientifiche, strategia comunicativa, graphic design
            e produzione multimediale per progettare contenuti capaci di raggiungere le
            persone.
          </p>
          <p>
            Non partiamo dal formato da realizzare, ma dal messaggio da trasmettere, dal
            pubblico a cui ci rivolgiamo e dall&apos;obiettivo che vogliamo raggiungere.
          </p>
          <p>
            Perché comunicare la salute significa anche contribuire a costruire una cultura
            della consapevolezza e della prevenzione.
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-3xl border border-leanme-fuchsia/50 bg-[linear-gradient(160deg,#1a0a14_0%,#050308_55%,#000_100%)] px-6 py-12 md:px-10 md:py-16">
        <p className="inline-flex rounded-full bg-[#3ec6ff]/15 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#8adfff] ring-1 ring-[#3ec6ff]/40">
          E tu?
        </p>
        <h2 className="mt-4 max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-white md:text-5xl">
          Come comunichi la salute nella tua organizzazione?
        </h2>
        <p className="mt-5 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
          Sei un&apos;azienda, un centro medico, una società scientifica o
          un&apos;organizzazione sanitaria? Progettiamo insieme contenuti e strumenti di
          comunicazione professionali, accessibili e coordinati.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/prenota-consulenza"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-leanme-fuchsia px-6 text-sm font-semibold uppercase tracking-[0.08em] text-white transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Parliamone →
          </Link>
          <Link
            href="/leanlab/progetti-conclusi"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/25 px-6 text-sm font-semibold uppercase tracking-[0.08em] text-white transition hover:border-leanme-fuchsia focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leanme-fuchsia"
          >
            Altri progetti →
          </Link>
        </div>
        <p className="mt-10 text-sm font-extrabold uppercase tracking-[0.08em] text-white/50">
          LeanMe – Open Innovation Hub
        </p>
        <p className="mt-2 text-sm font-semibold text-leanme-fuchsia">
          Powered by Human Intelligence. Amplified by AI.
        </p>
      </section>
    </article>
  );
}
