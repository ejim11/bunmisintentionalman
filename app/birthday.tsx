"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Confetti } from "./confetti";
import { slides } from "./slides";

const SLIDE_MS = 7000;
const TOTAL = slides.length + 2; // opening + photos + finale
const FINALE = TOTAL - 1;

export function Birthday() {
  const [opened, setOpened] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const touchX = useRef<number | null>(null);

  const go = useCallback((n: number) => {
    setIndex(Math.max(0, Math.min(FINALE, n)));
  }, []);
  const next = useCallback(() => setIndex((i) => Math.min(FINALE, i + 1)), []);
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  const fadeIn = (audio: HTMLAudioElement) => {
    audio.volume = 0;
    const id = setInterval(() => {
      audio.volume = Math.min(0.85, audio.volume + 0.05);
      if (audio.volume >= 0.85) clearInterval(id);
    }, 120);
  };

  const open = () => {
    setOpened(true);
    const audio = audioRef.current;
    if (audio) {
      audio
        .play()
        .then(() => {
          setPlaying(true);
          fadeIn(audio);
        })
        .catch(() => setPlaying(false));
    }
  };

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    } else {
      audio.pause();
      setPlaying(false);
    }
  };

  // Keyboard controls
  useEffect(() => {
    if (!opened) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === "m") toggleMusic();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [opened, next, prev]);

  // Pause the slideshow while the tab is hidden
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const photo = index >= 1 && index <= slides.length ? slides[index - 1] : null;
  const upcoming = index < slides.length ? slides[index] : null;
  const bg = photo ?? (index === FINALE ? slides[slides.length - 1] : slides[4]);

  return (
    <main className="relative h-dvh w-full overflow-hidden bg-ink text-cream select-none">
      <audio ref={audioRef} src="/legalize.mp3" loop preload="auto" />

      {/* Ambient blurred backdrop */}
      <div key={bg.src} className="absolute inset-0 animate-fade">
        <Image
          src={bg.src}
          alt=""
          fill
          sizes="40vw"
          quality={40}
          className="scale-125 object-cover opacity-70 blur-3xl saturate-150"
        />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(14,14,30,0.35)_0%,rgba(14,14,30,0.65)_60%,rgba(14,14,30,0.95)_100%)]" />
      <div className="grain pointer-events-none absolute inset-0" />

      {!opened ? (
        <Gate onOpen={open} />
      ) : (
        <div
          className="relative z-10 flex h-full flex-col"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
            touchX.current = null;
          }}
        >
          {/* Story-style progress */}
          <div className="flex gap-1 px-4 pt-4 sm:px-8 sm:pt-6">
            {Array.from({ length: TOTAL }).map((_, i) => (
              <button
                key={i}
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => go(i)}
                className="group relative h-4 flex-1 cursor-pointer"
              >
                <span className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 overflow-hidden rounded-full bg-cream/20 transition group-hover:bg-cream/35">
                  {(i < index || index === FINALE) && (
                    <span className="absolute inset-0 bg-cream" />
                  )}
                  {i === index && index !== FINALE && (
                    <span
                      key={index}
                      data-progress
                      className="absolute inset-0 origin-left bg-cream animate-progress"
                      style={{
                        animationDuration: `${SLIDE_MS}ms`,
                        animationPlayState: paused ? "paused" : "running",
                      }}
                      onAnimationEnd={next}
                    />
                  )}
                </span>
              </button>
            ))}
          </div>

          {/* Top bar */}
          <header className="flex items-center justify-between px-4 pt-3 sm:px-8">
            <p className="font-display text-sm italic tracking-wide text-cream/80 sm:text-base">
              The Bunmi Files
            </p>
            <div className="flex items-center gap-2">
              <IconButton
                label={paused ? "Resume slideshow" : "Pause slideshow"}
                onClick={() => setPaused((p) => !p)}
              >
                {paused ? <PlayIcon /> : <PauseIcon />}
              </IconButton>
              <IconButton
                label={playing ? "Mute music" : "Play music"}
                onClick={toggleMusic}
              >
                <Equalizer active={playing} />
              </IconButton>
            </div>
          </header>

          {/* Stage */}
          <section className="relative flex min-h-0 flex-1 items-center justify-center px-4 py-4 sm:px-8">
            {index === 0 && <Opening onStart={next} />}
            {photo && (
              <PhotoStage key={index} number={index} photo={photo} />
            )}
            {index === FINALE && (
              <Finale
                onReplay={() => {
                  setPaused(false);
                  go(0);
                }}
              />
            )}

            {/* Tap zones (mobile-friendly, like stories) */}
            {photo && (
              <>
                <button
                  aria-label="Previous"
                  onClick={prev}
                  className="absolute inset-y-0 left-0 w-1/4 cursor-w-resize sm:hidden"
                />
                <button
                  aria-label="Next"
                  onClick={next}
                  className="absolute inset-y-0 right-0 w-1/4 cursor-e-resize sm:hidden"
                />
              </>
            )}
          </section>

          {/* Bottom controls */}
          <footer className="flex items-center justify-between px-4 pb-5 sm:px-8 sm:pb-7">
            <button
              onClick={prev}
              disabled={index === 0}
              className="rounded-full border border-cream/20 px-4 py-2 text-sm text-cream/85 backdrop-blur transition hover:border-peach hover:text-peach disabled:opacity-30 disabled:hover:border-cream/20 disabled:hover:text-cream/85"
            >
              ← Prev
            </button>
            <p className="font-mono text-xs tracking-[0.25em] text-cream/60">
              {String(index + 1).padStart(2, "0")} / {TOTAL}
            </p>
            <button
              onClick={next}
              disabled={index === FINALE}
              className="rounded-full bg-peach px-4 py-2 text-sm font-medium text-ink transition hover:bg-cream disabled:opacity-30"
            >
              Next →
            </button>
          </footer>
        </div>
      )}

      {/* Preload the next photo so transitions feel instant */}
      {opened && upcoming && (
        <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
          <Image
            src={upcoming.src}
            alt=""
            width={upcoming.width}
            height={upcoming.height}
            sizes="(min-width: 768px) 40vw, 90vw"
          />
        </div>
      )}
    </main>
  );
}

function Gate({ onOpen }: { onOpen: () => void }) {
  return (
    <div className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center">
      <p className="animate-rise text-xs uppercase tracking-[0.5em] text-peach [animation-delay:100ms]">
        Classified · Top Secret
      </p>
      <h1 className="mt-6 animate-rise font-display text-4xl leading-tight [animation-delay:250ms] sm:text-6xl">
        A file has been prepared
        <br />
        <span className="italic text-peach">for Bunmi</span>
      </h1>
      <p className="mt-5 max-w-md animate-rise text-cream/70 [animation-delay:400ms]">
        Thoroughly researched. Completely unbiased. Opened only on her birthday.
      </p>

      <button
        onClick={onOpen}
        className="group relative mt-12 animate-rise [animation-delay:600ms]"
        aria-label="Open the file"
      >
        <span className="absolute inset-0 animate-ping-slow rounded-full bg-peach/30" />
        <span className="relative flex h-28 w-28 flex-col items-center justify-center rounded-full bg-gradient-to-br from-[#f2b98f] via-peach to-[#c97f56] font-display text-ink shadow-[0_10px_40px_-5px_rgba(232,168,124,0.6),inset_0_-6px_12px_rgba(0,0,0,0.2),inset_0_4px_10px_rgba(255,255,255,0.35)] transition duration-300 group-hover:scale-105 group-active:scale-95">
          <span className="text-3xl italic leading-none">B</span>
          <span className="mt-1 text-[10px] uppercase tracking-[0.3em]">Open</span>
        </span>
      </button>
      <p className="mt-8 animate-rise text-xs text-cream/50 [animation-delay:800ms]">
        🎧 Sound on for the full experience
      </p>
    </div>
  );
}

function Opening({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex max-w-3xl flex-col items-center text-center">
      <p className="animate-rise text-xs uppercase tracking-[0.5em] text-peach">
        Opening Statement
      </p>
      <h1 className="mt-6 animate-rise font-display text-5xl leading-[1.05] [animation-delay:150ms] sm:text-7xl md:text-8xl">
        Happy Birthday,
        <br />
        <span className="italic text-peach">Bunmi</span>
      </h1>
      <p className="mt-8 max-w-xl animate-rise text-base leading-relaxed text-cream/75 [animation-delay:300ms] sm:text-lg">
        Today, the court will hear the case for why I deserve to be your
        favourite person. Nineteen exhibits. One verdict. Zero bias.
      </p>
      <button
        onClick={onStart}
        className="mt-10 animate-rise rounded-full border border-peach/60 px-6 py-3 text-sm tracking-wide text-peach transition [animation-delay:450ms] hover:bg-peach hover:text-ink"
      >
        Present the evidence →
      </button>
    </div>
  );
}

function PhotoStage({
  number,
  photo,
}: {
  number: number;
  photo: (typeof slides)[number];
}) {
  return (
    <div className="flex h-full w-full max-w-6xl flex-col items-center justify-center gap-5 md:flex-row md:gap-14">
      {/* Photo */}
      <div className="flex min-h-0 w-full flex-1 animate-photo items-center justify-center md:h-full md:max-h-[80vh]">
        <Image
          src={photo.src}
          alt={photo.label}
          width={photo.width}
          height={photo.height}
          sizes="(min-width: 768px) 45vw, 90vw"
          loading="eager"
          className="h-auto max-h-full w-auto max-w-full rounded-2xl object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.85)] ring-1 ring-white/10"
        />
      </div>

      {/* Caption */}
      <div className="w-full max-w-md shrink-0 text-center md:text-left">
        <p className="animate-rise font-mono text-[11px] uppercase tracking-[0.35em] text-peach [animation-delay:150ms]">
          Exhibit {String(number).padStart(2, "0")} · {photo.label}
        </p>
        <p className="mt-3 animate-rise font-display text-xl leading-snug [animation-delay:300ms] sm:text-2xl md:mt-5 md:text-4xl md:leading-tight">
          {photo.caption}
        </p>
      </div>
    </div>
  );
}

const DATA = [
  { who: "Me", value: 100 },
  { who: "Jellof", value: 78 },
  { who: "Ice cream", value: 64 },
  { who: "Mirror selfies", value: 51 },
  { who: "Wasabi", value: 3 },
];

function Finale({ onReplay }: { onReplay: () => void }) {
  return (
    <div className="relative flex h-full w-full max-w-5xl flex-col items-center justify-center overflow-y-auto">
      <Confetti />
      <div className="grid w-full items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="text-center md:text-left">
          <p className="animate-rise text-xs uppercase tracking-[0.5em] text-peach">
            The Verdict
          </p>
          <h2 className="mt-5 animate-rise font-display text-5xl leading-[1.05] [animation-delay:150ms] sm:text-6xl md:text-7xl">
            Case closed.
            <br />
            <span className="italic text-peach">Happy Birthday.</span>
          </h2>
          <p className="mt-6 animate-rise leading-relaxed text-cream/80 [animation-delay:300ms]">
            From a like, to the digits, to ice cream, tea nights and Budapest
            lights: every promise kept, and many more on the way. Happy
            birthday to my baby girl. Here&apos;s to the next chapter, and
            every one after it.
          </p>
          <p className="mt-4 animate-rise font-display text-lg italic text-peach [animation-delay:400ms]">
            — Your favourite person x
          </p>
        </div>

        {/* "The data shows that" */}
        <figure className="animate-rise rounded-2xl border border-cream/10 bg-white/[0.04] p-6 backdrop-blur-md [animation-delay:500ms] sm:p-8">
          <figcaption className="font-mono text-[11px] uppercase tracking-[0.3em] text-cream/60">
            Bunmi&apos;s favourite things · n = 1
          </figcaption>
          <ul className="mt-6 space-y-4">
            {DATA.map((d, i) => (
              <li key={d.who}>
                <div className="flex justify-between text-sm">
                  <span className={i === 0 ? "font-semibold text-peach" : "text-cream/80"}>
                    {d.who}
                  </span>
                  <span className="font-mono text-cream/60">{d.value}%</span>
                </div>
                <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-cream/10">
                  <div
                    className={`h-full origin-left rounded-full animate-bar ${i === 0 ? "bg-peach" : "bg-cream/45"}`}
                    style={{ width: `${d.value}%`, animationDelay: `${700 + i * 150}ms` }}
                  />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs italic text-cream/50">
            Source: Budapest, the elevator mirror, and an independent panel of
            one (me).
          </p>
        </figure>
      </div>

      <button
        onClick={onReplay}
        className="mt-10 animate-rise rounded-full border border-cream/25 px-5 py-2.5 text-sm text-cream/85 transition [animation-delay:900ms] hover:border-peach hover:text-peach"
      >
        ↺ Replay the evidence
      </button>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={onClick}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-cream/20 bg-white/5 text-cream backdrop-blur transition hover:border-peach hover:text-peach"
    >
      {children}
    </button>
  );
}

function Equalizer({ active }: { active: boolean }) {
  return (
    <span className="flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2, 3].map((i) => (
        <span
          key={i}
          className={`w-[3px] rounded-sm bg-current ${active ? "animate-eq" : ""}`}
          style={{
            height: active ? "100%" : "30%",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </span>
  );
}

function PauseIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <rect x="2" y="1" width="3" height="10" rx="1" />
      <rect x="7" y="1" width="3" height="10" rx="1" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
      <path d="M3 1.5v9a.5.5 0 0 0 .77.42l7-4.5a.5.5 0 0 0 0-.84l-7-4.5A.5.5 0 0 0 3 1.5Z" />
    </svg>
  );
}
