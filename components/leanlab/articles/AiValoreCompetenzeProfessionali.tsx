import Image from "next/image";
import Link from "next/link";

import articleBodyJson from "@/data/leanlab/ai-valore-competenze-professionali.json";
import { categoryBadgeClass } from "@/lib/leanlab-category";
import { getLeanLabArticle } from "@/lib/content";
import type { LeanLabArticleCta } from "@/types/content";

type ParagraphBlock = { type: "p"; text: string };
type StrongBlock = { type: "strong"; text: string };
type QuoteBlock = { type: "quote"; text: string };
type HeadingBlock = { type: "h3"; id: string; text: string };
type ListBlock = { type: "ul"; items: string[] };
type ArticleBlock = ParagraphBlock | StrongBlock | QuoteBlock | HeadingBlock | ListBlock;

interface ArticleBody {
  series: string;
  with: string;
  introTitle: string;
  intro: string[];
  video: {
    kicker: string;
    title: string;
    description: string;
    /** Anteprima ufficiale, solo se il file è nel repository. */
    poster?: string;
    posterAlt?: string;
  };
  sections: Array<{ id: string; title: string; blocks: ArticleBlock[] }>;
  signoff: string[];
}

const articleBody = articleBodyJson as ArticleBody;

const ACADEMY_HREF = "/lean-academy/ai-valore-competenze-professionali";
const VIDEO_LABEL = "Guarda il video su LeanAcademy";

const prose =
  "text-base leading-relaxed text-white/85 md:text-[1.0625rem] md:leading-8";

const sectionShell: Record<string, string> = {
  "la-velocita":
    "border-[#3ec6ff]/40 bg-[#04141c] shadow-[inset_0_1px_0_rgba(62,198,255,0.25)]",
  "saper-utilizzare-gli-strumenti":
    "border-leanme-fuchsia/45 bg-[#160810] shadow-[inset_0_1px_0_rgba(230,0,126,0.28)]",
  "la-stessa-macchina-fotografica": "border-white/15 bg-[#121216]",
  "ai-amplifica-competenze-ed-errori": "border-[#c4b5fd]/35 bg-[#120c18]",
  "stesso-strumento": "border-[#8adfff]/25 bg-[#0c1214]",
  "valore-efficienza":
    "border-leanme-fuchsia/30 bg-gradient-to-br from-[#160810] to-[#07141a]",
  "oltre-gli-stereotipi": "border-[#3ec6ff]/30 bg-[#04141c]",
  "professionalita-era-ai": "border-white/15 bg-[#101014]",
  conclusioni:
    "border-[#3ec6ff]/30 bg-gradient-to-br from-[#07141a] via-[#100812] to-[#160810]",
  "e-tu-cosa-ne-pensi": "border-leanme-fuchsia/45 bg-[#14060e]",
};

function QuoteBox({ text }: { text: string }) {
  return (
    <blockquote className="rounded-2xl border border-leanme-fuchsia/45 bg-black/40 px-5 py-5 md:px-6">
      <p className="text-lg font-medium leading-snug text-white md:text-xl">{text}</p>
    </blockquote>
  );
}

function Blocks({ blocks }: { blocks: ArticleBlock[] }) {
  return (
    <div className="mt-5 space-y-4">
      {blocks.map((block, index) => {
        if (block.type === "p") {
          return (
            <p key={`${block.text.slice(0, 32)}-${index}`} className={prose}>
              {block.text}
            </p>
          );
        }

        if (block.type === "strong") {
          return (
            <p
              key={`${block.text.slice(0, 32)}-${index}`}
              className="text-lg font-semibold leading-snug text-white md:text-xl"
            >
              {block.text}
            </p>
          );
        }

        if (block.type === "quote") {
          return <QuoteBox key={`${block.text.slice(0, 32)}-${index}`} text={block.text} />;
        }

        if (block.type === "h3") {
          return (
            <h3
              key={block.id}
              id={block.id}
              className="scroll-mt-28 pt-2 text-xl font-semibold leading-snug text-white md:text-2xl"
            >
              {block.text}
            </h3>
          );
        }

        return (
          <ul
            key={`ul-${index}`}
            className="list-disc space-y-2 pl-5 text-base leading-relaxed text-white/85 marker:text-leanme-fuchsia md:text-[1.0625rem] md:leading-8"
          >
            {block.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        );
      })}
    </div>
  );
}

function VideoPreview({ videoCta }: { videoCta?: LeanLabArticleCta }) {
  const href = videoCta?.href ?? ACADEMY_HREF;
  const label = videoCta?.label ?? VIDEO_LABEL;
  const poster = articleBody.video.poster;

  return (
    <section
      aria-labelledby="ma-e-vero-che-video"
      className="overflow-hidden rounded-2xl border border-leanme-fuchsia/40 bg-[#14040c]"
    >
      <Link
        href={href}
        className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-leanme-fuchsia"
        aria-label={label}
      >
        {poster ? (
          <div className="relative aspect-video">
            <Image
              src={poster}
              alt={articleBody.video.posterAlt ?? articleBody.video.title}
              fill
              className="object-cover transition duration-500 group-hover:scale-[1.02]"
              sizes="(max-width: 1024px) 100vw, 896px"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <PlayButton />
            </span>
          </div>
        ) : null}
        <div className="px-5 py-6 md:px-8 md:py-7">
          {poster ? null : (
            <div className="mb-5">
              <PlayButton />
            </div>
          )}
          <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
            <span>{articleBody.video.kicker}</span>
            <span className={categoryBadgeClass("ricerca-e-innovazione")}>
              Ricerca & Innovazione
            </span>
          </p>
          <h2
            id="ma-e-vero-che-video"
            className="mt-3 max-w-2xl text-2xl font-bold leading-tight text-white md:text-3xl"
          >
            {articleBody.video.title}
          </h2>
          <p className={`mt-3 max-w-2xl ${prose}`}>{articleBody.video.description}</p>
          <span className="mt-6 inline-flex min-h-12 items-center rounded-full bg-leanme-fuchsia px-6 text-sm font-semibold uppercase tracking-[0.08em] text-white transition group-hover:brightness-110">
            {label}
          </span>
        </div>
      </Link>
    </section>
  );
}

function PlayButton() {
  return (
    <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-leanme-fuchsia text-white shadow-[0_0_0_10px_rgba(230,0,126,0.2)] transition group-hover:scale-105 md:h-20 md:w-20">
      <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-current md:h-8 md:w-8" aria-hidden="true">
        <path d="M8 5.5v13l11-6.5z" />
      </svg>
    </span>
  );
}

/**
 * Articolo «Se l'hai fatto con l'AI, vale di meno?» — format MA È VERO CHE…?, con Luana.AI.
 * Il riquadro video apre la puntata già prevista in Lean Academy. Non monta un player.
 */
export function AiValoreCompetenzeProfessionali({
  videoCta,
}: {
  videoCta?: LeanLabArticleCta;
}) {
  const tags = getLeanLabArticle("ai-valore-competenze-professionali")?.tags ?? [];

  return (
    <article className="max-w-4xl">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#8adfff]">
        {articleBody.series}
        <span className="text-white/45"> · {articleBody.with}</span>
      </p>
      <h2 className="mt-4 text-2xl font-semibold leading-tight text-white md:text-3xl">
        {articleBody.introTitle}
      </h2>
      <div className="mt-6 space-y-4">
        {articleBody.intro.map((paragraph, index) =>
          index === 0 ? (
            <p
              key={paragraph}
              className="text-xl font-medium leading-snug text-white md:text-2xl"
            >
              {paragraph}
            </p>
          ) : (
            <p key={paragraph} className={prose}>
              {paragraph}
            </p>
          )
        )}
      </div>

      <div className="mt-10">
        <VideoPreview videoCta={videoCta} />
      </div>

      <div className="mt-10 space-y-6 md:mt-12 md:space-y-8">
        {articleBody.sections.map((section) => (
          <section
            key={section.id}
            aria-labelledby={section.id}
            className={`scroll-mt-28 rounded-3xl border p-5 md:p-8 ${sectionShell[section.id] ?? "border-white/10 bg-[#111]"}`}
          >
            <h2
              id={section.id}
              className="text-2xl font-semibold leading-tight text-white md:text-3xl"
            >
              {section.title}
            </h2>
            <Blocks blocks={section.blocks} />
          </section>
        ))}
      </div>

      <footer className="mt-10 rounded-2xl border border-white/10 bg-[#0c0c0c] px-5 py-6 md:px-7">
        {articleBody.signoff.map((line, index) => (
          <p
            key={line}
            className={
              index === 0
                ? "text-sm font-semibold text-white"
                : "mt-1 text-sm text-white/70"
            }
          >
            {line}
          </p>
        ))}
        {tags.length > 0 ? (
          <ul aria-label="Tag" className="mt-5 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full border border-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/75"
              >
                {tag}
              </li>
            ))}
          </ul>
        ) : null}
      </footer>
    </article>
  );
}
