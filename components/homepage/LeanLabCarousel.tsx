"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowIcon } from "@/components/homepage/Icons";
import { SectionTitle } from "@/components/homepage/SectionTitle";
import { LeanLabPreviewCtas } from "@/components/leanlab/NewsletterEpisodeActions";
import { leanLabPreviewCtas } from "@/lib/leanlab-preview";
import { FuchsiaGlowCard } from "@/components/motion/FuchsiaGlowCard";
import { RevealOnScroll } from "@/components/motion/RevealOnScroll";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";
import type { LeanLabArticle } from "@/types/content";
import type { HomepageData } from "@/types/homepage";
import { ASSETS } from "@/lib/assets";
import { categoryBadgeClass, leanLabCategoryBadge } from "@/lib/leanlab-category";

interface LeanLabCarouselProps {
  data: HomepageData["leanLab"];
  articles: LeanLabArticle[];
  compactTop?: boolean;
  showNewsletterCta?: boolean;
  /** Pagina LeanLab: tutti gli articoli filtrati restano visibili, senza paginazione. */
  showAll?: boolean;
  className?: string;
}

const categoryLabels: Record<string, string> = {
  "progetti-conclusi": "PROGETTI",
  "ricerca-e-innovazione": "RICERCA & INNOVAZIONE",
  "vita-in-leanme": "VITA IN LEANME",
};

function ArticleCard({ article }: { article: LeanLabArticle }) {
  const visual = article.cardImage ?? article.image;
  const imageSrc = visual?.src ?? ASSETS.decorative.bannerAmbient;
  const contain =
    !article.cardImage && visual?.fit === "contain" && visual.width && visual.height;
  const articleHref = `/leanlab/articolo/${article.slug}`;

  return (
    <FuchsiaGlowCard
      variant="card"
      className="leanlab-article-card flex flex-col rounded-lg border border-white/[0.08] bg-leanme-card"
      contentClassName="flex flex-col"
    >
      <Link
        href={articleHref}
        className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leanme-fuchsia"
      >
        <div
          className="relative aspect-[4/3] overflow-hidden bg-black"
          style={contain ? { aspectRatio: `${visual.width} / ${visual.height}` } : undefined}
        >
          <div className="leanlab-article-card-media absolute inset-0">
            <Image
              src={imageSrc}
              alt={visual?.alt ?? article.title}
              fill
              className={contain ? "object-contain" : "object-cover object-top"}
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 25vw"
            />
          </div>
          <div className="leanlab-article-card-overlay pointer-events-none absolute inset-0 z-[1]" />
        </div>
        <div className="flex flex-1 flex-col space-y-2 p-4 pb-0">
          <span className={categoryBadgeClass(article.category)}>
            {categoryLabels[article.category] ?? "ARTICOLO"}
          </span>
          <h3 className="min-h-[2.75rem] flex-1 text-sm font-semibold leading-snug text-white">
            {article.title}
          </h3>
          <p className="text-xs text-white/45">{article.readTime} di lettura</p>
        </div>
      </Link>
      <LeanLabPreviewCtas
        {...leanLabPreviewCtas(article)}
        builder={
          article.cta?.href === "/prompt-builder"
            ? { href: "/prompt-builder", label: "Prova il Prompt Builder v.1" }
            : undefined
        }
      />
    </FuchsiaGlowCard>
  );
}

function sortByDateDesc(items: LeanLabArticle[]) {
  return [...items].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );
}

function closestSlideIndex(scroller: HTMLDivElement) {
  const left = scroller.scrollLeft;
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;

  Array.from(scroller.children).forEach((child, index) => {
    const distance = Math.abs((child as HTMLElement).offsetLeft - left);
    if (distance < bestDistance) {
      bestDistance = distance;
      best = index;
    }
  });

  return best;
}

/** Telefono: una slide per articolo, scorrimento laterale nativo. I pallini desktop restano pagine da 4. */
function MobileArticleCarousel({
  articles,
  reducedMotion,
}: {
  articles: LeanLabArticle[];
  reducedMotion: boolean;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const pendingIndex = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [trackHeight, setTrackHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const slide = scrollerRef.current?.children[activeIndex] as HTMLElement | undefined;
    if (!slide) return;
    const update = () => setTrackHeight(slide.offsetHeight);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(slide);
    return () => observer.disconnect();
  }, [activeIndex, articles]);

  function syncIndex() {
    const scroller = scrollerRef.current;
    if (!scroller || articles.length === 0) return;
    const index = closestSlideIndex(scroller);
    if (pendingIndex.current !== null) {
      if (index === pendingIndex.current) pendingIndex.current = null;
      return;
    }
    setActiveIndex(index);
  }

  function goTo(index: number) {
    const scroller = scrollerRef.current;
    const slide = scroller?.children[index] as HTMLElement | undefined;
    if (!scroller || !slide) return;
    setActiveIndex(index);
    const target = slide.offsetLeft;
    if (Math.abs(scroller.scrollLeft - target) < 2) {
      pendingIndex.current = null;
      return;
    }
    pendingIndex.current = index;
    scroller.scrollTo({
      left: target,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }

  if (articles.length === 0) {
    return (
      <p className="text-sm text-white/45">
        Nessun articolo in questa categoria al momento.
      </p>
    );
  }

  return (
    <div>
      <div
        ref={scrollerRef}
        onScroll={syncIndex}
        onPointerDown={() => {
          pendingIndex.current = null;
        }}
        onScrollEnd={syncIndex}
        className="flex w-full min-w-0 max-w-full snap-x snap-mandatory items-start overflow-x-auto overflow-y-hidden overscroll-x-contain [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={trackHeight ? { height: trackHeight } : undefined}
        aria-label="Articoli LeanLab"
      >
        {articles.map((article) => (
          <div
            key={article.slug}
            className="w-full min-w-0 shrink-0 grow-0 basis-full snap-start"
            role="group"
            aria-roledescription="slide"
            aria-label={article.title}
          >
            <ArticleCard article={article} />
          </div>
        ))}
      </div>

      {articles.length > 1 ? (
        <div
          className="mt-6 flex flex-wrap items-center justify-center gap-2"
          aria-label="Scorri gli articoli"
        >
          {articles.map((article, index) => (
            <button
              key={article.slug}
              type="button"
              aria-current={activeIndex === index ? "true" : undefined}
              aria-label={`Articolo ${index + 1} di ${articles.length}`}
              onClick={() => goTo(index)}
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-all duration-300",
                activeIndex === index
                  ? "scale-125 bg-leanme-fuchsia"
                  : "bg-white/20 hover:bg-white/40"
              )}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function defaultLeanLabTab(tabs: HomepageData["leanLab"]["tabs"]) {
  return tabs.find((tab) => tab.id === "all" || tab.category === "all")?.id
    ?? tabs[0]?.id
    ?? "all";
}

export function LeanLabCarousel({
  data,
  articles,
  compactTop = false,
  showNewsletterCta = true,
  showAll = false,
  className,
}: LeanLabCarouselProps) {
  const reducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState(() => defaultLeanLabTab(data.tabs));
  const [page, setPage] = useState(0);

  const activeCategory = data.tabs.find((tab) => tab.id === activeTab)?.category;
  const filtered = useMemo(() => {
    const list =
      activeCategory === "all" || !activeCategory
        ? articles
        : articles.filter((article) => article.category === activeCategory);
    return sortByDateDesc(list);
  }, [articles, activeCategory]);

  const pageSize = 4;
  const totalPages = showAll
    ? 1
    : Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = showAll
    ? filtered
    : filtered.slice(page * pageSize, page * pageSize + pageSize);

  function selectTab(id: string) {
    setActiveTab(id);
    setPage(0);
  }

  return (
    <section
      aria-labelledby="leanlab-heading"
      className={cn(
        "bg-black px-5 md:px-10 lg:px-16",
        compactTop
          ? "pb-16 pt-6 md:pb-20 md:pt-8 lg:pb-24 lg:pt-10"
          : "section-padding",
        className
      )}
    >
      <div className="mx-auto max-w-[1440px]">
        <RevealOnScroll>
          <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
            <div>
              <SectionTitle id="leanlab-heading" align="left" underline={false}>
                {data.title}
              </SectionTitle>
              {showNewsletterCta ? (
                <div className="mt-4">
                  <Link
                    href={data.newsletter.href}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-leanme-fuchsia px-7 py-3.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition hover:bg-leanme-fuchsia-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-leanme-fuchsia md:text-[11px]"
                  >
                    {data.newsletter.label}
                    <ArrowIcon />
                  </Link>
                </div>
              ) : null}
            </div>
            <Link
              href={data.viewAll.href}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-leanme-fuchsia transition hover:text-white md:mt-1 md:shrink-0"
            >
              {data.viewAll.label}
              <ArrowIcon />
            </Link>
          </div>
        </RevealOnScroll>

        <RevealOnScroll delay={0.1}>
          <div
            role="tablist"
            aria-label="Categorie LeanLab"
            className="mt-8 flex gap-5 overflow-x-auto border-b border-white/[0.08] px-0.5 pb-0 pt-2 [-ms-overflow-style:none] [scrollbar-width:none] md:gap-8 [&::-webkit-scrollbar]:hidden"
          >
            {data.tabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const badge = leanLabCategoryBadge[tab.category];
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => selectTab(tab.id)}
                  className="relative shrink-0 pb-3 text-[10px] font-semibold uppercase tracking-[0.1em] md:text-[11px]"
                >
                  <span
                    className={
                      badge
                        ? `${badge.chip} inline-flex items-center rounded-full px-2.5 py-1.5 leading-normal`
                        : isActive
                          ? "text-white"
                          : "text-white/45 hover:text-white/75"
                    }
                  >
                    {tab.label}
                  </span>
                  {isActive &&
                    (reducedMotion ? (
                      <span
                        className={cn(
                          "absolute inset-x-0 bottom-0 h-1 rounded-full",
                          badge?.bar ?? "bg-leanme-fuchsia"
                        )}
                        aria-hidden="true"
                      />
                    ) : (
                      <motion.span
                        layoutId="leanlab-tab-underline"
                        className={cn(
                          "absolute inset-x-0 bottom-0 h-1 rounded-full",
                          badge?.bar ?? "bg-leanme-fuchsia"
                        )}
                        transition={{ type: "spring", stiffness: 420, damping: 30 }}
                      />
                    ))}
                </button>
              );
            })}
          </div>
        </RevealOnScroll>

        <div className="relative mt-8 md:mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={showAll ? activeTab : `${activeTab}-${page}`}
              initial={reducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] as const }}
              className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4 lg:gap-5"
            >
              {visible.length > 0 ? (
                visible.map((article, index) => (
                  <RevealOnScroll key={article.slug} delay={index * 0.06}>
                    <ArticleCard article={article} />
                  </RevealOnScroll>
                ))
              ) : (
                <p className="col-span-full text-sm text-white/45">
                  Nessun articolo in questa categoria al momento.
                </p>
              )}
            </motion.div>
          </AnimatePresence>

          <div className="md:hidden">
            {showAll ? (
              <div className="grid gap-4">
                {filtered.length > 0 ? (
                  filtered.map((article) => (
                    <ArticleCard key={article.slug} article={article} />
                  ))
                ) : (
                  <p className="text-sm text-white/45">
                    Nessun articolo in questa categoria al momento.
                  </p>
                )}
              </div>
            ) : (
              <MobileArticleCarousel
                key={activeTab}
                articles={filtered}
                reducedMotion={reducedMotion}
              />
            )}
          </div>

          {!showAll ? (
            <div className="mt-6 hidden items-center justify-center gap-2 md:flex">
              {Array.from({ length: totalPages }).map((_, index) => (
                <button
                  key={index}
                  type="button"
                  aria-label={`Pagina ${index + 1}`}
                  aria-current={page === index ? "true" : undefined}
                  onClick={() => setPage(index)}
                  className={cn(
                    "h-2.5 w-2.5 rounded-full transition-all duration-300",
                    page === index
                      ? "scale-125 bg-leanme-fuchsia"
                      : "bg-white/20 hover:bg-white/40"
                  )}
                />
              ))}
            </div>
          ) : null}

          {!showAll && totalPages > 1 && (
            <div className="pointer-events-none absolute inset-y-0 hidden w-full items-center justify-between lg:flex">
              <button
                type="button"
                aria-label="Articoli precedenti"
                onClick={() => setPage((current) => Math.max(0, current - 1))}
                disabled={page === 0}
                className="pointer-events-auto rounded-full border border-white/20 bg-black/80 px-3 py-2 text-lg text-white transition hover:border-leanme-fuchsia disabled:opacity-30"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Articoli successivi"
                onClick={() =>
                  setPage((current) => Math.min(totalPages - 1, current + 1))
                }
                disabled={page >= totalPages - 1}
                className="pointer-events-auto rounded-full border border-white/20 bg-black/80 px-3 py-2 text-lg text-white transition hover:border-leanme-fuchsia disabled:opacity-30"
              >
                ›
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
