"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FortuneCookie } from "@/components/future-cookie/FortuneCookie";
import { LockedCookieHero } from "@/components/future-cookie/LockedCookieHero";
import { SuperpowerIcon } from "@/components/future-cookie/SuperpowerIcon";
import { drawSocialCard } from "@/components/future-cookie/drawSocialCard";
import { InPocheParoleBox } from "@/components/seo/InPocheParoleBox";
import { ASSETS } from "@/lib/assets";
import {
  FUTURE_COOKIE,
  FUTURE_COOKIE_UNLOCK_MS,
  buildShareCopy,
  cardFileName,
  formatDisplayName,
  validatePersonName,
  type Superpower,
} from "@/lib/future-cookie";

type Phase = "locked" | "open" | "choose" | "commit" | "unlock" | "share";

interface FutureCookieExperienceProps {
  serverNowMs: number;
  initiallyUnlocked: boolean;
  previewActive: boolean;
  summary: string[];
}

interface Remaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

function remainingFrom(nowMs: number): Remaining {
  const total = Math.max(0, FUTURE_COOKIE_UNLOCK_MS - nowMs);
  const secondsTotal = Math.floor(total / 1000);
  return {
    total,
    days: Math.floor(secondsTotal / 86400),
    hours: Math.floor((secondsTotal % 86400) / 3600),
    minutes: Math.floor((secondsTotal % 3600) / 60),
    seconds: secondsTotal % 60,
  };
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function FutureCookieExperience({
  serverNowMs,
  initiallyUnlocked,
  previewActive,
  summary,
}: FutureCookieExperienceProps) {
  const cookieTitleId = useId();
  const nameErrorId = useId();
  const [phase, setPhase] = useState<Phase>(initiallyUnlocked ? "open" : "locked");
  const [remaining, setRemaining] = useState<Remaining>(() =>
    remainingFrom(serverNowMs)
  );
  const [broken, setBroken] = useState(false);
  const [showFortune, setShowFortune] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [personName, setPersonName] = useState("");
  const [cardUrl, setCardUrl] = useState<string | null>(null);
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clockOffsetRef = useRef(serverNowMs - Date.now());

  const selected = useMemo(
    () => FUTURE_COOKIE.superpowers.find((item) => item.id === selectedId) ?? null,
    [selectedId]
  );

  useEffect(() => {
    clockOffsetRef.current = serverNowMs - Date.now();
  }, [serverNowMs]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [phase, showFortune]);

  useEffect(() => {
    if (phase !== "locked") return undefined;
    const tick = () => {
      const now = Date.now() + clockOffsetRef.current;
      const next = remainingFrom(now);
      setRemaining(next);
      if (next.total <= 0) {
        setPhase("open");
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    return () => {
      if (cardUrl) URL.revokeObjectURL(cardUrl);
    };
  }, [cardUrl]);

  function landingUrl(): string {
    return `${window.location.origin}${FUTURE_COOKIE.path}`;
  }

  async function openCookie() {
    setBroken(true);
    if (prefersReducedMotion()) {
      setShowFortune(true);
      return;
    }
    window.setTimeout(() => setShowFortune(true), 720);
  }

  async function generateCard(superpower: Superpower, name: string) {
    const canvas = canvasRef.current;
    if (!canvas) {
      throw new Error("Canvas mancante");
    }
    const blob = await drawSocialCard({ canvas, superpower, personName: name });
    if (cardUrl) URL.revokeObjectURL(cardUrl);
    const url = URL.createObjectURL(blob);
    setCardBlob(blob);
    setCardUrl(url);
  }

  async function unlockPower() {
    const result = validatePersonName(nameInput);
    if (!result.ok) {
      setNameError(result.error ?? "Controlla il nome.");
      return;
    }
    if (!selected) return;
    setNameError(null);
    setPersonName(result.value);
    setPhase("unlock");
    setBusy(true);
    try {
      await generateCard(selected, result.value);
      const wait = prefersReducedMotion() ? 200 : 1600;
      window.setTimeout(() => {
        setPhase("share");
        setBusy(false);
      }, wait);
    } catch {
      setBusy(false);
      setToast("Non è stato possibile generare la card. Riprova.");
      setPhase("commit");
    }
  }

  function downloadCard() {
    if (!cardBlob || !selected) return;
    const url = URL.createObjectURL(cardBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = cardFileName(selected, formatDisplayName(personName));
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    setToast(FUTURE_COOKIE.share.downloaded);
  }

  async function copyPost() {
    if (!selected) return;
    const text = buildShareCopy(selected, landingUrl());
    try {
      await navigator.clipboard.writeText(text);
      setToast(FUTURE_COOKIE.share.copied);
    } catch {
      setToast("Copia non riuscita. Seleziona il testo e copialo manualmente.");
    }
  }

  async function shareCommitment() {
    if (!selected || !cardBlob) return;
    const text = buildShareCopy(selected, landingUrl());
    const file = new File(
      [cardBlob],
      cardFileName(selected, formatDisplayName(personName)),
      { type: "image/png" }
    );
    const payload: ShareData = {
      title: "The Future Cookie 2027",
      text,
      files: [file],
    };
    try {
      if (navigator.canShare?.(payload)) {
        await navigator.share(payload);
        setToast(FUTURE_COOKIE.share.shared);
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: payload.title, text });
        setToast(FUTURE_COOKIE.share.shared);
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
    }
    downloadCard();
    await copyPost();
    setToast(FUTURE_COOKIE.share.shareFallback);
  }

  function chooseAnother() {
    setSelectedId(null);
    setPhase("choose");
    setToast(null);
    setBroken(true);
    setShowFortune(true);
  }

  return (
    <div className="fc-root">
      <div className="fc-shell">
        <header className="fc-top">
          <Link href="/" aria-label="LeanMe — Home">
            <Image
              src={ASSETS.logo.pinkWhite}
              alt="LeanMe Open Innovation Hub"
              width={931}
              height={250}
              className="fc-logo"
              priority
              unoptimized
            />
          </Link>
          <Link href="/" className="fc-home">
            leanme.it
          </Link>
        </header>

        {previewActive ? (
          <p className="fc-preview-banner">
            ANTEPRIMA TEAM — esperienza sbloccata prima del 1° gennaio 2027.
          </p>
        ) : null}

        {phase === "locked" ? (
          <section className="fc-locked fc-center" aria-labelledby="fc-locked-title">
            <p className="fc-kicker">{FUTURE_COOKIE.presents}</p>
            <h1 id="fc-locked-title" className="fc-title">
              {FUTURE_COOKIE.title}
            </h1>
            <p className="fc-edition">{FUTURE_COOKIE.edition}</p>
            <p className="fc-locked-claim">
              <span>{FUTURE_COOKIE.locked.claimLine1}</span>
              <span className="fc-locked-claim-accent">
                {FUTURE_COOKIE.locked.claimLine2}
              </span>
            </p>
            <p className="fc-locked-question">{FUTURE_COOKIE.locked.question}</p>
            <LockedCookieHero />
            <p className="fc-locked-gift">{FUTURE_COOKIE.locked.gift}</p>
            <div className="fc-locked-lines">
              {FUTURE_COOKIE.locked.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <p className="fc-locked-unlock">{FUTURE_COOKIE.locked.unlockDateLabel}</p>
            <div
              className="fc-countdown"
              role="timer"
              aria-live="polite"
              aria-atomic="true"
            >
              {(
                [
                  ["days", remaining.days],
                  ["hours", remaining.hours],
                  ["minutes", remaining.minutes],
                  ["seconds", remaining.seconds],
                ] as const
              ).map(([key, value]) => (
                <div key={key} className="fc-count-cell">
                  <span className="fc-count-value">{pad(value)}</span>
                  <span className="fc-count-label">
                    {FUTURE_COOKIE.locked.units[key]}
                  </span>
                </div>
              ))}
            </div>
            <p className="fc-locked-ready">{FUTURE_COOKIE.locked.readyHint}</p>
          </section>
        ) : null}

        {phase === "open" ? (
          <section className="fc-center" aria-labelledby="fc-open-title">
            <h1 id="fc-open-title" className="fc-title">
              {FUTURE_COOKIE.title}
            </h1>
            <p className="fc-edition">{FUTURE_COOKIE.edition}</p>
            <p className="fc-lead">{FUTURE_COOKIE.open.lead}</p>
            <p className="fc-lead">{FUTURE_COOKIE.open.follow}</p>
            <div className="fc-cookie-stage">
              <div className="fc-cookie-glow" />
              {broken ? (
                <div className="fc-crumbs" aria-hidden="true">
                  {Array.from({ length: 14 }).map((_, index) => (
                    <span
                      key={index}
                      className="fc-crumb"
                      style={{
                        ["--dx" as string]: `${(index - 7) * 16}px`,
                        ["--dy" as string]: `${40 + (index % 5) * 18}px`,
                        animationDelay: `${index * 20}ms`,
                      }}
                    />
                  ))}
                </div>
              ) : null}
              <button
                type="button"
                className="fc-cookie-btn"
                onClick={openCookie}
                aria-label={FUTURE_COOKIE.open.cta}
              >
                <FortuneCookie broken={broken} labelledBy={cookieTitleId} />
              </button>
            </div>
            {!showFortune ? (
              <div className="fc-actions">
                <button type="button" className="fc-btn fc-btn-gold" onClick={openCookie}>
                  {FUTURE_COOKIE.open.cta}
                </button>
              </div>
            ) : (
              <>
                <div className="fc-paper">
                  {FUTURE_COOKIE.open.fortune.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
                <div className="fc-actions">
                  <button
                    type="button"
                    className="fc-btn fc-btn-primary"
                    onClick={() => setPhase("choose")}
                  >
                    {FUTURE_COOKIE.open.next}
                  </button>
                </div>
              </>
            )}
          </section>
        ) : null}

        {phase === "choose" ? (
          <section aria-labelledby="fc-choose-title">
            <div className="fc-center">
              <h1 id="fc-choose-title" className="fc-title" style={{ fontSize: "clamp(1.6rem, 5vw, 2.8rem)" }}>
                {FUTURE_COOKIE.choose.title}
              </h1>
              <p className="fc-lead" style={{ whiteSpace: "pre-line" }}>
                {FUTURE_COOKIE.choose.subtitle}
              </p>
            </div>
            <div className="fc-sticky-cta">
              <button
                type="button"
                className="fc-btn fc-btn-primary"
                disabled={!selected}
                onClick={() => setPhase("commit")}
              >
                {FUTURE_COOKIE.choose.cta}
              </button>
            </div>
            <div className="fc-grid" role="radiogroup" aria-label={FUTURE_COOKIE.choose.title}>
              {FUTURE_COOKIE.superpowers.map((power) => (
                <button
                  key={power.id}
                  type="button"
                  role="radio"
                  aria-checked={selectedId === power.id}
                  className="fc-power"
                  style={{ ["--power" as string]: power.color }}
                  onClick={() => setSelectedId(power.id)}
                >
                  <span className="fc-power-icon">
                    <SuperpowerIcon id={power.id} className="h-6 w-6" />
                  </span>
                  <span className="fc-power-name">{power.name}</span>
                  <span className="fc-power-commit">{power.commitment}</span>
                  <span className="fc-power-claim">{power.claim}</span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {phase === "commit" && selected ? (
          <section className="fc-center" aria-labelledby="fc-commit-title">
            <div
              className="fc-selected"
              style={{ ["--power" as string]: selected.color }}
            >
              <span className="fc-power-icon" style={{ color: selected.color }}>
                <SuperpowerIcon id={selected.id} className="h-6 w-6" />
              </span>
              <div style={{ textAlign: "left" }}>
                <p className="fc-power-name" style={{ color: selected.color }}>
                  {selected.name}
                </p>
                <p className="fc-power-commit">{selected.commitment}</p>
              </div>
            </div>
            <h1 id="fc-commit-title" className="fc-title" style={{ fontSize: "clamp(1.7rem, 5vw, 3rem)", marginTop: "1.4rem" }}>
              {FUTURE_COOKIE.commit.title}
            </h1>
            {FUTURE_COOKIE.commit.lines.map((line) => (
              <p key={line} className="fc-lead">
                {line}
              </p>
            ))}
            <p className="fc-lead">{FUTURE_COOKIE.commit.invite}</p>
            <label className="fc-field">
              <span>{FUTURE_COOKIE.commit.nameLabel}</span>
              <input
                type="text"
                name="future-cookie-name"
                autoComplete="given-name"
                maxLength={FUTURE_COOKIE.name.max}
                value={nameInput}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? nameErrorId : undefined}
                onChange={(event) => {
                  setNameInput(event.target.value);
                  setNameError(null);
                }}
              />
            </label>
            <p className="fc-lead fc-muted">{FUTURE_COOKIE.commit.nameHint}</p>
            {nameError ? (
              <p id={nameErrorId} className="fc-error" role="alert">
                {nameError}
              </p>
            ) : null}
            <div className="fc-actions">
              <button
                type="button"
                className="fc-btn fc-btn-primary"
                onClick={unlockPower}
                disabled={busy}
              >
                {FUTURE_COOKIE.commit.cta}
              </button>
            </div>
          </section>
        ) : null}

        {phase === "unlock" && selected ? (
          <section className="fc-unlock-overlay" aria-live="polite">
            <div className="fc-unlock">
            <div className="fc-unlock-burst" aria-hidden="true">
              {Array.from({ length: 16 }).map((_, index) => (
                <span
                  key={index}
                  className="fc-spark"
                  style={{
                    ["--dx" as string]: `${Math.cos(index) * 120}px`,
                    ["--dy" as string]: `${Math.sin(index * 1.7) * 90}px`,
                    background: index % 2 ? selected.color : "#f3d48a",
                    animationDelay: `${index * 30}ms`,
                  }}
                />
              ))}
            </div>
            <p className="fc-kicker">ACHIEVEMENT UNLOCKED</p>
            <p className="fc-title" style={{ fontSize: "clamp(1.5rem, 5vw, 2.4rem)" }}>
              {formatDisplayName(personName)}
            </p>
            <p className="fc-edition" style={{ color: selected.color }}>
              {selected.name}
            </p>
            <p className="fc-lead">{FUTURE_COOKIE.commit.unlocked}</p>
            </div>
          </section>
        ) : null}

        {phase === "share" && selected ? (
          <section className="fc-center" aria-labelledby="fc-share-title">
            <h1 id="fc-share-title" className="fc-title" style={{ fontSize: "clamp(1.6rem, 5vw, 2.8rem)" }}>
              {FUTURE_COOKIE.share.title}
            </h1>
            <p className="fc-edition">{FUTURE_COOKIE.share.subtitle}</p>
            <p className="fc-lead">{FUTURE_COOKIE.share.body}</p>
            <p className="fc-lead fc-muted">{FUTURE_COOKIE.share.hashtagHint}</p>
            {cardUrl ? (
              // Preview blob locale: niente ottimizzazione Next.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cardUrl}
                alt={`Card personalizzata di ${formatDisplayName(personName)}: superpotere ${selected.name}`}
                className="fc-card-preview"
              />
            ) : null}
            <div className="fc-actions">
              <button type="button" className="fc-btn fc-btn-gold" onClick={downloadCard}>
                {FUTURE_COOKIE.share.download}
              </button>
              <button type="button" className="fc-btn fc-btn-primary" onClick={shareCommitment}>
                {FUTURE_COOKIE.share.share}
              </button>
              <button type="button" className="fc-btn fc-btn-ghost" onClick={copyPost}>
                {FUTURE_COOKIE.share.copy}
              </button>
              <button type="button" className="fc-btn fc-btn-ghost" onClick={chooseAnother}>
                {FUTURE_COOKIE.share.again}
              </button>
            </div>
            {toast ? (
              <p className="fc-toast" role="status">
                {toast}
              </p>
            ) : null}
            <p className="fc-lead fc-muted" style={{ whiteSpace: "pre-wrap", textAlign: "left" }}>
              {buildShareCopy(selected, typeof window === "undefined" ? FUTURE_COOKIE.siteUrl + FUTURE_COOKIE.path : landingUrl())}
            </p>

            <div className="fc-finale">
              <p className="fc-title" style={{ fontSize: "clamp(1.5rem, 5vw, 2.6rem)" }}>
                {FUTURE_COOKIE.finale.line1}
              </p>
              <p className="fc-title" style={{ fontSize: "clamp(1.5rem, 5vw, 2.6rem)", color: "#e6007e" }}>
                {FUTURE_COOKIE.finale.line2}
              </p>
              <p className="fc-lead">{FUTURE_COOKIE.finale.start}</p>
              <p className="fc-lead">{FUTURE_COOKIE.finale.concrete}</p>
              <p className="fc-lead fc-hand" style={{ fontSize: "1.6rem" }}>
                {FUTURE_COOKIE.finale.wish}
              </p>
              <p className="fc-lead">{FUTURE_COOKIE.finale.claimHuman}</p>
              <p className="fc-lead">{FUTURE_COOKIE.finale.claimAi}</p>
              <div className="fc-actions">
                <Image
                  src={ASSETS.logo.pinkWhite}
                  alt="LeanMe Open Innovation Hub"
                  width={931}
                  height={250}
                  className="fc-logo"
                  unoptimized
                />
              </div>
              <p className="fc-lead">
                <a href={FUTURE_COOKIE.siteUrl} className="fc-home">
                  {FUTURE_COOKIE.siteLabel}
                </a>
              </p>
            </div>
          </section>
        ) : null}

        {phase === "share" && summary.length > 0 ? (
          <div className="fc-seo">
            <InPocheParoleBox paragraphs={summary} />
          </div>
        ) : null}

        <canvas ref={canvasRef} hidden />
      </div>
    </div>
  );
}
