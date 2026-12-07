"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Confetti } from "../confetti";
import { slides, type PhotoSlide } from "../slides";

type Phase = "closed" | "opening" | "leaving" | "open";

// Which photos (by position in slides.ts) belong to each chapter.
const CHAPTERS = [
  { numeral: "I", title: "How it started", from: 0, to: 3 },
  { numeral: "II", title: "You & me", from: 4, to: 10 },
  { numeral: "III", title: "Budapest, & other sweet things", from: 11, to: 18 },
];

const ROTATIONS = [-3, 2.5, -1.5, 3, -2.5, 1.5, -1, 2];
/** Auto-scroll speed in pixels per second. Lower = slower, dreamier. */
const AUTO_SPEED = 55;
const ROSE = ["#c4566b", "#e7a1ae", "#8a2438", "#f3c9cf", "#b8925a"];

export function Love() {
  const [phase, setPhase] = useState<Phase>("closed");
  const [playing, setPlaying] = useState(false);
  const [lightbox, setLightbox] = useState<PhotoSlide | null>(null);
  const [auto, setAuto] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const open = () => {
    if (phase !== "closed") return;
    setPhase("opening");
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 0;
      audio
        .play()
        .then(() => {
          setPlaying(true);
          const id = setInterval(() => {
            audio.volume = Math.min(0.8, audio.volume + 0.04);
            if (audio.volume >= 0.8) clearInterval(id);
          }, 120);
        })
        .catch(() => setPlaying(false));
    }
    setTimeout(() => setPhase("leaving"), 2100);
    setTimeout(() => setPhase("open"), 2900);
    // Give her a moment with the opening title, then start drifting down.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTimeout(() => setAuto(true), 5500);
    }
  };

  // Cinematic auto-scroll. Pauses while she scrolls or touches the page,
  // picks up again a few seconds later, and stops at the birthday cake.
  useEffect(() => {
    if (!auto || lightbox) return;
    let raf = 0;
    let last = performance.now();
    let pos = window.scrollY;
    let held = false;
    let resumeTimer: ReturnType<typeof setTimeout> | undefined;

    const stopPoint = () => {
      const wish = document.getElementById("wish");
      if (!wish) return document.documentElement.scrollHeight - window.innerHeight;
      const r = wish.getBoundingClientRect();
      return r.top + window.scrollY + r.height / 2 - window.innerHeight / 2;
    };

    const step = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!held) {
        const stopAt = stopPoint();
        if (window.scrollY > stopAt + 2) {
          setAuto(false);
          return;
        }
        pos += (AUTO_SPEED * dt) / 1000;
        if (pos >= stopAt) {
          window.scrollTo(0, stopAt);
          setAuto(false);
          return;
        }
        window.scrollTo(0, pos);
      }
      raf = requestAnimationFrame(step);
    };

    const hold = () => {
      held = true;
      clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => {
        held = false;
        pos = window.scrollY;
        last = performance.now();
      }, 4000);
    };

    const events = ["wheel", "touchstart", "keydown"] as const;
    events.forEach((e) => window.addEventListener(e, hold, { passive: true }));
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resumeTimer);
      events.forEach((e) => window.removeEventListener(e, hold));
    };
  }, [auto, lightbox]);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play().then(() => setPlaying(true)).catch(() => {});
    else {
      audio.pause();
      setPlaying(false);
    }
  };

  // Reveal elements as they scroll into view
  useEffect(() => {
    if (phase !== "open" && phase !== "leaving") return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.setAttribute("data-shown", "");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [phase]);

  const unlocked = phase === "open" || phase === "leaving";

  return (
    <div
      className={`love relative bg-blush text-cocoa ${unlocked ? "" : "h-dvh overflow-hidden"}`}
      data-unlocked={unlocked || undefined}
    >
      <audio ref={audioRef} src="/legalize.mp3" loop preload="auto" />
      <Petals />

      {phase !== "open" && <Envelope phase={phase} onOpen={open} />}

      <main className="relative z-10">
        <Hero />

        {CHAPTERS.map((c) => (
          <section key={c.numeral} className="relative mx-auto max-w-5xl px-5 py-16 sm:py-24">
            <header data-reveal className="reveal mb-14 text-center sm:mb-20">
              <p className="font-serif text-sm uppercase tracking-[0.5em] text-rose">
                Chapter {c.numeral}
              </p>
              <h2 className="mt-2 font-script text-5xl leading-tight text-wine sm:text-7xl">
                {c.title}
              </h2>
              <Flourish />
            </header>

            {/* The red thread */}
            <div className="thread pointer-events-none absolute bottom-0 left-1/2 top-56 hidden w-px -translate-x-1/2 md:block" />

            <ol className="relative space-y-16 sm:space-y-24">
              {slides.slice(c.from, c.to + 1).map((s, i) => {
                const n = c.from + i;
                return (
                  <Memory
                    key={s.src}
                    slide={s}
                    side={n % 2 === 0 ? "left" : "right"}
                    rotate={ROTATIONS[n % ROTATIONS.length]}
                    onOpen={() => setLightbox(s)}
                  />
                );
              })}
            </ol>
          </section>
        ))}

        <Letter />
        <Wish />

        <footer className="pb-16 pt-4 text-center">
          <p className="font-hand text-2xl text-wine/70">
            made with all my love, by Adim
          </p>
          <Link
            href="/case"
            className="mt-3 inline-block font-serif text-sm italic text-cocoa/50 underline-offset-4 hover:underline"
          >
            open the case file →
          </Link>
        </footer>
      </main>

      {unlocked && <MusicDisc playing={playing} onToggle={toggleMusic} />}
      {unlocked && (
        <button
          onClick={() => setAuto((a) => !a)}
          aria-label={auto ? "Pause auto-scroll" : "Start auto-scroll"}
          className="fixed bottom-8 left-5 z-40 flex items-center gap-2 rounded-full bg-white/75 px-4 py-2 font-serif text-sm italic text-cocoa shadow-[0_8px_24px_-10px_rgba(70,20,30,0.5)] backdrop-blur transition hover:bg-white"
        >
          <span className="text-[10px] not-italic text-rose">{auto ? "❚❚" : "▼"}</span>
          {auto ? "pause scroll" : "auto scroll"}
        </button>
      )}
      {lightbox && <Lightbox slide={lightbox} onClose={() => setLightbox(null)} />}
    </div>
  );
}

/* ───────────────────────── Envelope gate ───────────────────────── */

function Envelope({ phase, onOpen }: { phase: Phase; onOpen: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-blush px-6 transition-opacity duration-700"
      style={{ opacity: phase === "leaving" ? 0 : 1 }}
    >
      <div className="text-center">
        <p className="anim-rise font-hand text-3xl text-wine/80">To Bunmi, with love</p>

        <button
          onClick={onOpen}
          data-phase={phase}
          aria-label="Open the envelope"
          className="envelope anim-rise mx-auto mt-10 block [animation-delay:200ms]"
        >
          <span className="env-back" />
          <span className="env-letter">
            <span className="font-script text-4xl text-wine">Happy Birthday</span>
            <span className="mt-1 font-serif text-sm italic text-cocoa/70">my love</span>
          </span>
          <span className="env-front" />
          <span className="env-flap" />
          <span className="env-seal">
            <span className="font-script text-3xl">B</span>
          </span>
        </button>

        <p className="anim-rise mt-12 font-serif text-xs uppercase tracking-[0.35em] text-cocoa/55 [animation-delay:400ms]">
          Tap the seal to open · sound on ♪
        </p>
      </div>
    </div>
  );
}

/* ───────────────────────── Sections ───────────────────────── */

function Hero() {
  return (
    <section className="relative flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <p className="anim-rise font-serif text-sm uppercase tracking-[0.5em] text-rose [animation-delay:200ms]">
        For my baby girl
      </p>
      <h1 className="anim-rise mt-4 font-script text-7xl leading-[1.1] text-wine [animation-delay:400ms] sm:text-9xl">
        Happy Birthday
      </h1>
      <p className="anim-rise font-serif text-5xl italic text-cocoa [animation-delay:600ms] sm:text-7xl">
        Bunmi
      </p>
      <Flourish />
      <p className="anim-rise mx-auto mt-6 max-w-lg font-serif text-xl leading-relaxed text-cocoa/80 [animation-delay:800ms] sm:text-2xl">
        A little scrapbook of us. Every like, every promise, every plate of
        food, and every mirror selfie that led us here.
      </p>
      <div className="anim-rise absolute bottom-10 flex flex-col items-center gap-2 text-cocoa/50 [animation-delay:1200ms]">
        <span className="font-serif text-xs uppercase tracking-[0.4em]">Scroll</span>
        <span className="scroll-cue h-10 w-px bg-gradient-to-b from-rose to-transparent" />
      </div>
    </section>
  );
}

function Memory({
  slide,
  side,
  rotate,
  onOpen,
}: {
  slide: PhotoSlide;
  side: "left" | "right";
  rotate: number;
  onOpen: () => void;
}) {
  const ratio = slide.height / slide.width;
  // Tall screenshots get a narrower polaroid, the landscape deck a wider one.
  const width = ratio > 2 ? 270 : ratio < 1 ? 500 : 360;

  return (
    <li
      className={`relative flex ${side === "left" ? "md:justify-start md:pr-[52%]" : "md:justify-end md:pl-[52%]"} justify-center`}
    >
      {/* Heart on the thread */}
      <span
        data-reveal
        className="reveal-pop absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 text-rose md:block"
        aria-hidden
      >
        ♥
      </span>

      <button
        data-reveal
        onClick={onOpen}
        className={`polaroid reveal group relative shrink-0 bg-white p-3 pb-4 text-left shadow-[0_18px_40px_-14px_rgba(70,20,30,0.45)] transition-shadow hover:shadow-[0_26px_50px_-14px_rgba(70,20,30,0.55)] sm:p-4 sm:pb-5 ${side === "left" ? "md:ml-auto" : "md:mr-auto"}`}
        style={
          {
            width: `min(${width}px, 86vw)`,
            "--r": `${rotate}deg`,
          } as React.CSSProperties
        }
      >
        <span className="tape" />
        <span className="block overflow-hidden bg-blush/50">
          <Image
            src={slide.src}
            alt={slide.label}
            width={slide.width}
            height={slide.height}
            sizes={`(min-width: 768px) ${width}px, 86vw`}
            className="zoom-out h-auto w-full"
          />
        </span>
        <span className="mt-3 block font-hand text-[1.45rem] leading-snug text-cocoa sm:text-[1.6rem]">
          {slide.caption}
        </span>
        <span className="mt-1 block text-right font-serif text-xs italic tracking-wide text-rose">
          {slide.label}
        </span>
      </button>
    </li>
  );
}

function Letter() {
  return (
    <section className="relative mx-auto max-w-3xl px-5 py-20 sm:py-28">
      <div
        data-reveal
        className="letter reveal relative bg-paper px-7 py-12 shadow-[0_25px_60px_-20px_rgba(70,20,30,0.4)] sm:px-14 sm:py-16"
        style={{ "--r": "-0.6deg" } as React.CSSProperties}
      >
        <span className="tape" />
        <p className="font-script text-5xl text-wine sm:text-6xl">My Bunmi,</p>
        <div className="mt-6 space-y-5 font-hand text-[1.6rem] leading-[2.2rem] text-cocoa sm:text-[1.8rem] sm:leading-[2.5rem]">
          <p>
            It started with a like (you were quick, don&apos;t deny it), a few
            lines that somehow secured the digits, and a promise of cold ice
            cream. Since then you&apos;ve given me mirror selfies, food reviews,
            a 2baba night, a chimney cake I&apos;ll never admit I enjoyed,
            Arabian tea, and Budapest under the lights.
          </p>
          <p>Somewhere in all of it, you became my favourite place.</p>
          <p>
            Thank you for that smile, the contagious one that started all of
            this. I don&apos;t take a single moment of it for granted.
          </p>
          <p>
            Today is all about you. I hope this year is soft on you, loud with
            joy, and full of everything you&apos;ve been praying for. I&apos;ll
            be right here, keeping promises, the way I always do.
          </p>
          <p>Happy birthday, my baby.</p>
        </div>
        <p className="mt-10 text-right font-serif text-xl italic text-cocoa/80">
          Forever yours,
        </p>
        <p className="text-right font-script text-5xl text-wine">Adim x</p>
      </div>
    </section>
  );
}

function Wish() {
  const [blown, setBlown] = useState(false);

  return (
    <section id="wish" className="relative flex min-h-[90dvh] flex-col items-center justify-center px-6 py-20 text-center">
      {blown && <Confetti colors={ROSE} />}

      <p data-reveal className="reveal font-serif text-sm uppercase tracking-[0.5em] text-rose">
        One last thing
      </p>
      <h2 data-reveal className="reveal mt-3 font-script text-6xl text-wine sm:text-7xl">
        {blown ? "May it all come true" : "Make a wish, my love"}
      </h2>

      <div data-reveal className="reveal mt-14">
        <Cake blown={blown} />
      </div>

      {!blown ? (
        <button
          data-reveal
          onClick={() => setBlown(true)}
          className="reveal mt-14 rounded-full bg-wine px-8 py-3.5 font-serif text-lg italic text-blush shadow-[0_12px_30px_-10px_rgba(109,26,43,0.7)] transition hover:bg-rose active:scale-95"
        >
          Close your eyes, wish, then blow ✨
        </button>
      ) : (
        <div className="anim-rise mt-12 max-w-md">
          <p className="font-serif text-2xl italic leading-relaxed text-cocoa">
            Whatever you wished for, I&apos;ll be right here helping it come
            true.
          </p>
          <p className="mt-4 font-hand text-3xl text-wine">Happy birthday, Bunmi ♥</p>
          <button
            onClick={() => setBlown(false)}
            className="mt-6 font-serif text-sm italic text-cocoa/50 underline-offset-4 hover:underline"
          >
            relight the candle
          </button>
        </div>
      )}
    </section>
  );
}

/* ───────────────────────── Pieces ───────────────────────── */

function Cake({ blown }: { blown: boolean }) {
  return (
    <div className="cake relative mx-auto h-[230px] w-[260px]" data-blown={blown || undefined}>
      <div className="candle">
        <span className="flame" />
        <span className="smoke" />
      </div>
      <div className="tier tier-top">
        <span className="drip" />
      </div>
      <div className="tier tier-bottom">
        <span className="dots" />
      </div>
      <div className="plate" />
    </div>
  );
}

function Flourish() {
  return (
    <svg
      data-reveal
      className="reveal mx-auto mt-4 h-6 w-48 text-rose/70"
      viewBox="0 0 200 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden
    >
      <path d="M2 12 H80 M120 12 H198" />
      <path d="M100 19 C 90 12, 86 6, 92 4 C 96 3, 99 6, 100 8 C 101 6, 104 3, 108 4 C 114 6, 110 12, 100 19 Z" fill="currentColor" />
    </svg>
  );
}

function MusicDisc({ playing, onToggle }: { playing: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      aria-label={playing ? "Pause music" : "Play music"}
      title={playing ? "Pause music" : "Play music"}
      className="group fixed bottom-5 right-5 z-40 flex items-center gap-3"
    >
      <span className="hidden rounded-full bg-white/80 px-3 py-1.5 font-serif text-sm italic text-cocoa shadow backdrop-blur transition group-hover:opacity-100 sm:block sm:opacity-0">
        {playing ? "Legalize · Mr Eazi" : "play our song"}
      </span>
      <span
        className="vinyl relative flex h-14 w-14 items-center justify-center rounded-full shadow-[0_8px_24px_-6px_rgba(0,0,0,0.5)]"
        style={{ animationPlayState: playing ? "running" : "paused" }}
      >
        <span className="h-5 w-5 rounded-full bg-rose ring-2 ring-[#2a1418]" />
        <span className="absolute h-1.5 w-1.5 rounded-full bg-blush" />
      </span>
    </button>
  );
}

function Lightbox({ slide, onClose }: { slide: PhotoSlide; onClose: () => void }) {
  const close = useCallback(() => onClose(), [onClose]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [close]);

  return (
    <div
      onClick={close}
      className="anim-fade fixed inset-0 z-[60] flex flex-col items-center justify-center gap-5 bg-[#1e0d11]/85 p-5 backdrop-blur-md"
    >
      <Image
        src={slide.src}
        alt={slide.label}
        width={slide.width}
        height={slide.height}
        sizes="90vw"
        className="anim-pop h-auto max-h-[78dvh] w-auto max-w-full rounded-lg shadow-2xl"
      />
      <p className="max-w-xl text-center font-hand text-3xl text-blush">{slide.caption}</p>
      <button className="absolute right-5 top-5 font-serif text-sm uppercase tracking-[0.3em] text-blush/70 hover:text-blush">
        Close ✕
      </button>
    </div>
  );
}

function Petals() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = w < 640 ? 16 : 28;
    const petals = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      s: 6 + Math.random() * 9,
      vy: 0.35 + Math.random() * 0.7,
      sway: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      vr: -0.015 + Math.random() * 0.03,
      color: ["#e7a1ae", "#d9788b", "#f3c9cf", "#c4566b"][Math.floor(Math.random() * 4)],
      alpha: 0.35 + Math.random() * 0.4,
    }));

    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.y += p.vy;
        p.sway += 0.012;
        p.x += Math.sin(p.sway) * 0.5;
        p.rot += p.vr;
        if (p.y > h + 20) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        // A soft petal: two curves meeting at a point
        ctx.moveTo(0, -p.s);
        ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.6, p.s * 0.7, 0, p.s);
        ctx.bezierCurveTo(-p.s * 0.6, p.s * 0.7, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
        ctx.fill();
        ctx.restore();
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[5] h-full w-full" aria-hidden />;
}
