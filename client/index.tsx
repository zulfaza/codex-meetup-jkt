import { useEffect, useRef, useState } from "preact/hooks";
import { Route, Router, Routes, useMutation, useQuery } from "lakebed/client";
import {
  codexBg,
  codexRemote,
  codexRemoteQr,
  connectQr,
  problemBag,
  problemKrl,
  problemMules,
  profileCard,
  setupClaude,
  setupCodex,
  setupCursor,
  setupKitty,
  setupOpenai,
  setupOpencode,
  setupT3,
  setupTailscale,
} from "./assets";
import { config } from "../shared/config";

const EVENT_LABEL = "Codex Meetup JKT - Jun 2026";

type Slide =
  | {
      type: "title";
      kicker: string;
      title: string;
      lead: string;
      image: string;
      qr: string;
    }
  | {
      type: "bio";
      kicker: string;
      name: string;
      roles: string[];
      image: string;
    }
  | { type: "problem"; images: string[] }
  | { type: "diagram"; title: string }
  | { type: "simple_heading"; title: string }
  | { type: "setup"; title: string; subtitle?: string }
  | {
      type: "connect";
      kicker: string;
      title: string;
      qr: string;
      link: string;
    };

const slides: Slide[] = [
  {
    type: "title",
    kicker: EVENT_LABEL,
    title: "Use Codex on Remote Development",
    lead: "Run the agent where the work lives, then connect from the device you use.",
    image: codexRemote,
    qr: codexRemoteQr,
  },
  {
    type: "bio",
    kicker: "About me",
    name: "Zul Faza Makarima",
    roles: ["Software Engineer in Icelandic startup"],
    image: profileCard,
  },
  {
    type: "problem",
    images: [problemMules, problemBag, problemKrl],
  },
  {
    type: "diagram",
    title: "Remote development in codex",
  },
  {
    type: "simple_heading",
    title: "Trivia",
  },
  {
    type: "setup",
    title: "Setup remote dev",
    subtitle: "*but with other models and harness",
  },
  {
    type: "connect",
    kicker: "Next",
    title: "Let's connect",
    qr: connectQr,
    link: "https://makarima.dev/links",
  },
];

// Raw CSS for the parts Tailwind can't express: fonts, theme variables on
// [data-theme], the layered slide background + grid/frame pseudo-elements,
// reveal stagger keyed off .visible, and print layout.
const deckCss = `
@import url("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap");

.deck-root {
  --stage-bg: #1729a8;
  --slide-bg: #203fd0;
  --glow: #d3dcf2;
  --ink: #f7f9ff;
  --muted: #d7def8;
  --soft: #eef3ff;
  --after: #a5c5f5;
  --font-display: "Plus Jakarta Sans", sans-serif;
  --font-body: "IBM Plex Sans", sans-serif;
  --font-mono: "JetBrains Mono", monospace;
  --ease: cubic-bezier(0.16, 1, 0.3, 1);
  --slide-layer-1: linear-gradient(120deg, rgba(22, 34, 162, 0.88), rgba(38, 70, 211, 0.64) 46%, rgba(28, 33, 156, 0.86));
  --slide-layer-2: radial-gradient(circle at 74% 34%, rgba(211, 220, 242, 0.34), transparent 24%);
  --slide-layer-3: radial-gradient(circle at 16% 78%, rgba(139, 114, 245, 0.28), transparent 34%);
  --grid-spot: rgba(247, 249, 255, 0.38);
  --grid-line: rgba(247, 249, 255, 0.045);
  --grid-line-v: rgba(247, 249, 255, 0.035);
  --frame-border: rgba(247, 249, 255, 0.18);
  --frame-glow: rgba(165, 197, 245, 0.08);
  --panel-hi: rgba(247, 249, 255, 0.14);
  --panel-lo: rgba(18, 35, 150, 0.3);
  --panel-border: rgba(247, 249, 255, 0.28);
  --panel-shadow: 0 24px 90px rgba(36, 44, 172, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  --card-hi: rgba(247, 249, 255, 0.16);
  --card-lo: rgba(18, 35, 150, 0.32);
  --card-border: rgba(247, 249, 255, 0.24);
  --card-shadow: 0 30px 110px rgba(36, 44, 172, 0.36), inset 0 1px 0 rgba(255, 255, 255, 0.16);
  --chip-hi: rgba(247, 249, 255, 0.14);
  --chip-lo: rgba(18, 35, 150, 0.26);
  --chip-shadow: 0 18px 70px rgba(36, 44, 172, 0.2);
  --img-bg: rgba(21, 35, 130, 0.28);
  --img-bg-strong: rgba(18, 35, 150, 0.42);
  --img-shadow: 0 24px 90px rgba(36, 44, 172, 0.3);
  --qr-border: rgba(247, 249, 255, 0.42);
  --ctrl-border: rgba(247, 249, 255, 0.22);
  --ctrl-bg: rgba(21, 35, 130, 0.52);
  --ctrl-btn-border: rgba(247, 249, 255, 0.24);
  --ctrl-btn-bg: rgba(247, 249, 255, 0.1);
  --arrow-shadow: 0 0 24px rgba(211, 220, 242, 0.52);
  --title-qr-border: rgba(247, 249, 255, 0.36);
  --title-qr-shadow: 0 22px 70px rgba(18, 35, 150, 0.36);
  --text-shadow: 0 2px 28px rgba(21, 35, 130, 0.55);
}

.deck-root[data-theme="dark"] {
  --stage-bg: #0b0f19;
  --slide-bg: #111827;
  --glow: #94a3b8;
  --ink: #f1f5f9;
  --muted: #94a3b8;
  --soft: #e2e8f0;
  --after: #38bdf8;
  --slide-layer-1: linear-gradient(120deg, rgba(11, 15, 25, 0.94), rgba(17, 24, 39, 0.78) 46%, rgba(11, 15, 25, 0.92));
  --slide-layer-2: radial-gradient(circle at 74% 34%, rgba(148, 163, 184, 0.18), transparent 24%);
  --slide-layer-3: radial-gradient(circle at 16% 78%, rgba(56, 189, 248, 0.14), transparent 34%);
  --grid-spot: rgba(241, 245, 249, 0.22);
  --grid-line: rgba(241, 245, 249, 0.03);
  --grid-line-v: rgba(241, 245, 249, 0.025);
  --frame-border: rgba(241, 245, 249, 0.12);
  --frame-glow: rgba(56, 189, 248, 0.06);
  --panel-hi: rgba(241, 245, 249, 0.08);
  --panel-lo: rgba(15, 23, 42, 0.35);
  --panel-border: rgba(241, 245, 249, 0.16);
  --panel-shadow: 0 24px 90px rgba(0, 0, 0, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --card-hi: rgba(241, 245, 249, 0.1);
  --card-lo: rgba(15, 23, 42, 0.4);
  --card-border: rgba(241, 245, 249, 0.14);
  --card-shadow: 0 30px 110px rgba(0, 0, 0, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  --chip-hi: rgba(241, 245, 249, 0.08);
  --chip-lo: rgba(15, 23, 42, 0.35);
  --chip-shadow: 0 18px 70px rgba(0, 0, 0, 0.25);
  --img-bg: rgba(15, 23, 42, 0.35);
  --img-bg-strong: rgba(15, 23, 42, 0.45);
  --img-shadow: 0 24px 90px rgba(0, 0, 0, 0.25);
  --qr-border: rgba(241, 245, 249, 0.2);
  --ctrl-border: rgba(241, 245, 249, 0.14);
  --ctrl-bg: rgba(15, 23, 42, 0.65);
  --ctrl-btn-border: rgba(241, 245, 249, 0.14);
  --ctrl-btn-bg: rgba(241, 245, 249, 0.06);
  --arrow-shadow: 0 0 24px rgba(148, 163, 184, 0.35);
  --title-qr-border: rgba(241, 245, 249, 0.2);
  --title-qr-shadow: 0 22px 70px rgba(0, 0, 0, 0.3);
}

.deck-root img, .deck-root svg { max-width: 100%; max-height: 100%; }

.slide {
  position: absolute;
  inset: 0;
  width: 1920px;
  height: 1080px;
  overflow: hidden;
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
  color: var(--ink);
  font-family: var(--font-body);
  background:
    var(--slide-layer-1),
    var(--slide-layer-2),
    var(--slide-layer-3),
    var(--codex-bg);
  background-size: cover;
  background-position: center;
  isolation: isolate;
}

.slide-on > .slide {
  visibility: visible;
  opacity: 1;
  pointer-events: auto;
  z-index: 1;
}

.slide::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -2;
  background-image:
    radial-gradient(circle at 64% 36%, var(--grid-spot), transparent 22%),
    linear-gradient(var(--grid-line) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-line-v) 1px, transparent 1px);
  background-size: auto, 58px 58px, 58px 58px;
  opacity: 0.8;
  mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.92), transparent 86%);
}

.slide::after {
  content: "";
  position: absolute;
  inset: 28px;
  z-index: -1;
  border: 1px solid var(--frame-border);
  box-shadow: inset 0 0 140px var(--frame-glow);
  pointer-events: none;
}

.glass-panel {
  border: 2px solid var(--panel-border);
  border-radius: 24px;
  background: linear-gradient(145deg, var(--panel-hi), var(--panel-lo));
  box-shadow: var(--panel-shadow);
  backdrop-filter: blur(18px);
}

.glass-card {
  border: 1px solid var(--card-border);
  background: linear-gradient(145deg, var(--card-hi), var(--card-lo));
  box-shadow: var(--card-shadow);
  backdrop-filter: blur(18px);
}

.role-chip {
  border-left: 5px solid var(--after);
  background: linear-gradient(135deg, var(--chip-hi), var(--chip-lo));
  box-shadow: var(--chip-shadow);
  backdrop-filter: blur(14px);
}

.qr-frame {
  border: 1px dashed var(--qr-border);
  background: linear-gradient(145deg, var(--panel-hi), var(--panel-lo));
  box-shadow: var(--panel-shadow);
  backdrop-filter: blur(18px);
}

.reveal {
  opacity: 0;
  transform: translateY(26px);
  transition: opacity 0.58s var(--ease), transform 0.58s var(--ease);
}

.slide-on .reveal { opacity: 1; transform: translateY(0); }
.slide-on .reveal:nth-child(2) { transition-delay: 0.08s; }
.slide-on .reveal:nth-child(3) { transition-delay: 0.16s; }
.slide-on .reveal:nth-child(4) { transition-delay: 0.24s; }

@media print {
  html, body { width: 1920px; height: auto; overflow: visible; background: #fff; }
  .deck-viewport { position: static; overflow: visible; background: #fff; }
  .deck-stage { position: static; width: auto; height: auto; transform: none !important; background: none; }
  .slide {
    position: relative;
    visibility: visible !important;
    opacity: 1 !important;
    pointer-events: auto !important;
    break-after: page;
    page-break-after: always;
  }
  .slide:last-child { break-after: auto; page-break-after: auto; }
  .deck-controls { display: none !important; }
}

@media (prefers-reduced-motion: reduce) {
  .deck-root *, .deck-root *::before, .deck-root *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.2s !important;
  }
}
`;

function Kicker({ text }: { text: string }) {
  return (
    <div className="reveal inline-flex items-center gap-4 font-[family-name:var(--font-mono)] text-[22px] uppercase text-[var(--muted)] [text-shadow:0_2px_22px_rgba(18,35,150,0.52)]">
      <span
        aria-hidden="true"
        className="h-[2px] w-[54px] bg-[var(--glow)] shadow-[0_0_22px_rgba(211,220,242,0.8)]"
      />
      {text}
    </div>
  );
}

function MetaRow({ index }: { index: number }) {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    <div className="absolute bottom-[56px] left-[88px] right-[88px] flex items-center justify-between font-[family-name:var(--font-mono)] text-[18px] text-[var(--muted)]">
      <span>{EVENT_LABEL}</span>
      <span className="text-[var(--ink)]">
        {pad(index + 1)} / {pad(slides.length)}
      </span>
    </div>
  );
}

function DisplayHeading({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <h1
      className={`reveal m-0 font-[family-name:var(--font-display)] font-extrabold ${className}`}
    >
      {text}
    </h1>
  );
}

function IconTile({
  src,
  alt,
  dark,
  className,
}: {
  src: string;
  alt: string;
  dark?: boolean;
  className: string;
}) {
  return (
    <div
      className={`absolute grid place-items-center overflow-hidden rounded-[22px] border border-[rgba(247,249,255,0.24)] p-4 shadow-[0_18px_54px_rgba(21,35,130,0.26)] ${dark ? "bg-[#050505]" : "bg-[rgba(247,249,255,0.92)]"} ${className}`}
    >
      <img alt={alt} className="h-full w-full object-contain" src={src} />
    </div>
  );
}

function BoxLabel({ text }: { text: string }) {
  return (
    <div className="absolute inset-x-0 top-[56px] text-center font-[family-name:var(--font-display)] text-[38px] font-extrabold leading-none text-[var(--ink)]">
      {text}
    </div>
  );
}

function SetupArrow({ className }: { className: string }) {
  return (
    <div
      className={`absolute h-[3px] origin-left bg-[var(--glow)] [box-shadow:var(--arrow-shadow)] ${className}`}
    >
      <span
        aria-hidden="true"
        className="absolute -right-[2px] top-1/2 block h-[30px] w-[30px] -translate-y-1/2 rotate-45 border-r-[3px] border-t-[3px] border-[var(--glow)]"
      />
    </div>
  );
}

function TitleSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "title" }>;
  index: number;
}) {
  return (
    <section className="slide grid grid-cols-[1fr_720px] items-center gap-[52px] px-[88px] py-[76px]">
      <div>
        <Kicker text={slide.kicker} />
        <DisplayHeading
          className="mt-[34px] max-w-[1280px] text-[118px] leading-[0.94]"
          text={slide.title}
        />
        <p className="reveal mt-[34px] w-[640px] text-[36px] leading-[1.35] text-[var(--soft)] [text-shadow:var(--text-shadow)]">
          {slide.lead}
        </p>
      </div>
      <aside className="reveal relative h-[760px] w-[880px] -translate-x-[44px]">
        <img
          alt="Codex remote development preview"
          className="absolute right-[141px] top-[92px] h-[667px] w-[985px] object-cover [filter:drop-shadow(0_30px_80px_rgba(18,35,150,0.34))]"
          src={slide.image}
        />
        <img
          alt="QR code"
          className="absolute right-[167px] top-[521px] w-[211px] border border-[var(--title-qr-border)] object-contain [box-shadow:var(--title-qr-shadow)]"
          src={slide.qr}
        />
      </aside>
      <MetaRow index={index} />
    </section>
  );
}

function BioSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "bio" }>;
  index: number;
}) {
  return (
    <section className="slide grid grid-cols-[minmax(0,760px)_minmax(0,1fr)] items-center gap-[76px] px-[88px] py-[76px]">
      <div>
        <Kicker text={slide.kicker} />
        <DisplayHeading
          className="mt-[34px] max-w-[740px] text-[96px] leading-[0.98]"
          text={slide.name}
        />
        <div className="reveal mt-11 grid max-w-[680px] gap-[22px]">
          {slide.roles.map((role) => (
            <span
              className="role-chip block px-7 py-6 text-[34px] leading-[1.2] text-[var(--soft)]"
              key={role}
            >
              {role}
            </span>
          ))}
        </div>
      </div>
      <aside className="glass-card reveal relative h-[620px] overflow-hidden">
        <img
          alt={`Codex profile card for ${slide.name}`}
          className="absolute inset-9 h-[calc(100%-72px)] w-[calc(100%-72px)] object-contain [filter:drop-shadow(0_24px_48px_rgba(18,35,150,0.3))]"
          src={slide.image}
        />
      </aside>
      <MetaRow index={index} />
    </section>
  );
}

function ProblemSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "problem" }>;
  index: number;
}) {
  return (
    <section className="slide px-[88px] py-[64px]">
      <div className="reveal grid h-[900px] grid-cols-[1.16fr_0.58fr_0.96fr] items-stretch gap-6">
        {slide.images.map((image, i) => (
          <img
            alt="Remote development problem image"
            className={`h-full w-full border border-[var(--card-border)] [box-shadow:var(--img-shadow)] ${
              i === 1
                ? "bg-[var(--img-bg-strong)] object-contain p-[18px]"
                : "bg-[var(--img-bg)] object-cover"
            }`}
            key={image}
            src={image}
          />
        ))}
      </div>
      <MetaRow index={index} />
    </section>
  );
}

function SectionTitle({ text }: { text: string }) {
  return (
    <div className="reveal absolute left-[88px] top-[76px] font-[family-name:var(--font-display)] text-[58px] font-extrabold leading-none text-[var(--ink)] [text-shadow:var(--text-shadow)]">
      {text}
    </div>
  );
}

function DiagramSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "diagram" }>;
  index: number;
}) {
  return (
    <section className="slide px-[88px] py-[76px]">
      <SectionTitle text={slide.title} />
      <div
        aria-label="OpenAI proxy and SSH connection diagram"
        className="reveal absolute bottom-[98px] left-[88px] right-[88px] top-[166px]"
      >
        <div className="glass-panel absolute left-[42px] top-[28px] h-[748px] w-[462px]">
          <BoxLabel text="Server" />
        </div>
        <div className="glass-panel absolute right-[42px] top-0 h-[806px] w-[462px]">
          <BoxLabel text="client" />
        </div>
        <div className="absolute left-[740px] top-[188px] z-[2] w-[360px] text-center font-[family-name:var(--font-display)] text-[44px] font-extrabold leading-none text-[var(--ink)] [text-shadow:var(--text-shadow)]">
          openai proxy
        </div>
        <div className="absolute left-[846px] top-[560px] z-[2] w-[144px] text-center font-[family-name:var(--font-display)] text-[44px] font-extrabold leading-none text-[var(--ink)] [text-shadow:var(--text-shadow)]">
          ssh
        </div>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible text-[var(--glow)]"
          viewBox="0 0 1744 816"
        >
          <defs>
            <marker
              id="proxyArrow"
              markerHeight="16"
              markerWidth="16"
              orient="auto-start-reverse"
              refX="13"
              refY="8"
              viewBox="0 0 16 16"
            >
              <path
                d="M 2 2 L 14 8 L 2 14"
                fill="none"
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2.4"
              />
            </marker>
          </defs>
          <path
            className="[filter:drop-shadow(0_0_18px_rgba(211,220,242,0.34))]"
            d="M 500 386 C 740 266, 840 226, 986 246 S 1244 342, 1390 392"
            fill="none"
            marker-end="url(#proxyArrow)"
            stroke="currentColor"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="4"
          />
          <path
            className="opacity-[0.82] [filter:drop-shadow(0_0_18px_rgba(211,220,242,0.34))]"
            d="M 500 418 C 724 548, 826 616, 1018 598 S 1254 510, 1390 420"
            fill="none"
            marker-end="url(#proxyArrow)"
            stroke="currentColor"
            stroke-dasharray="18 24"
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="4"
          />
        </svg>
        <IconTile
          alt="OpenAI"
          className="left-[214px] top-[318px] h-[144px] w-[144px]"
          dark
          src={setupOpenai}
        />
        <IconTile
          alt="Codex"
          className="right-[204px] top-[358px] h-[144px] w-[144px]"
          src={setupCodex}
        />
      </div>
      <MetaRow index={index} />
    </section>
  );
}

function SimpleHeadingSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "simple_heading" }>;
  index: number;
}) {
  return (
    <section className="slide grid place-items-center px-[88px] py-[76px] text-center">
      <DisplayHeading
        className="max-w-[1320px] text-[132px] leading-[0.96]"
        text={slide.title}
      />
      <MetaRow index={index} />
    </section>
  );
}

function SetupSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "setup" }>;
  index: number;
}) {
  return (
    <section className="slide px-[88px] py-[76px]">
      <SectionTitle text={slide.title} />
      {slide.subtitle ? (
        <div className="reveal absolute left-[88px] top-[142px] text-[24px] leading-[1.2] text-[rgba(247,249,255,0.62)] [text-shadow:0_2px_28px_rgba(21,35,130,0.45)]">
          {slide.subtitle}
        </div>
      ) : null}
      <div className="reveal absolute bottom-[98px] left-[88px] right-[88px] top-[166px]">
        <div className="glass-panel absolute left-[42px] top-[28px] h-[748px] w-[462px]">
          <BoxLabel text="Server" />
        </div>
        <div className="glass-panel absolute left-[744px] top-[186px] h-[430px] w-[330px]">
          <BoxLabel text="tailscale" />
        </div>
        <div className="glass-panel absolute right-[42px] top-0 h-[806px] w-[462px]">
          <BoxLabel text="client" />
        </div>
        <SetupArrow className="left-[510px] top-[402px] w-[194px]" />
        <SetupArrow className="left-[1082px] top-[402px] w-[218px]" />
        <IconTile
          alt="OpenAI"
          className="left-[98px] top-[228px] h-[128px] w-[128px]"
          dark
          src={setupOpenai}
        />
        <IconTile
          alt="Claude"
          className="left-[273px] top-[223px] h-[128px] w-[128px]"
          dark
          src={setupClaude}
        />
        <IconTile
          alt="opencode"
          className="left-[98px] top-[466px] h-[128px] w-[128px]"
          src={setupOpencode}
        />
        <IconTile
          alt="Cursor"
          className="left-[284px] top-[462px] h-[128px] w-[128px]"
          src={setupCursor}
        />
        <IconTile
          alt="Tailscale"
          className="left-[846px] top-[374px] h-[128px] w-[128px]"
          dark
          src={setupTailscale}
        />
        <IconTile
          alt="Codex"
          className="right-[286px] top-[254px] h-[128px] w-[128px]"
          src={setupCodex}
        />
        <IconTile
          alt="T3"
          className="right-[98px] top-[276px] h-[128px] w-[128px]"
          dark
          src={setupT3}
        />
        <IconTile
          alt="Kitty terminal"
          className="bottom-[179px] right-[209px] h-[128px] w-[128px]"
          dark
          src={setupKitty}
        />
      </div>
      <MetaRow index={index} />
    </section>
  );
}

function ConnectSlide({
  slide,
  index,
}: {
  slide: Extract<Slide, { type: "connect" }>;
  index: number;
}) {
  return (
    <section className="slide grid grid-cols-[minmax(0,1fr)_520px] items-center gap-[120px] px-[88px] py-[76px]">
      <div>
        <Kicker text={slide.kicker} />
        <DisplayHeading
          className="mt-[34px] max-w-[840px] text-[118px] leading-[0.94]"
          text={slide.title}
        />
      </div>
      <aside className="reveal grid justify-items-center gap-14">
        <div aria-label="QR code" className="qr-frame grid place-items-center">
          <img
            alt="QR code"
            className="h-auto w-full object-contain"
            src={slide.qr}
          />
        </div>
        <div className="font-[family-name:var(--font-display)] text-[30px] font-extrabold leading-none text-[var(--soft)]">
          {slide.link}
        </div>
      </aside>
      <MetaRow index={index} />
    </section>
  );
}

function SlideView({ slide, index }: { slide: Slide; index: number }) {
  switch (slide.type) {
    case "title":
      return <TitleSlide index={index} slide={slide} />;
    case "bio":
      return <BioSlide index={index} slide={slide} />;
    case "problem":
      return <ProblemSlide index={index} slide={slide} />;
    case "diagram":
      return <DiagramSlide index={index} slide={slide} />;
    case "simple_heading":
      return <SimpleHeadingSlide index={index} slide={slide} />;
    case "setup":
      return <SetupSlide index={index} slide={slide} />;
    case "connect":
      return <ConnectSlide index={index} slide={slide} />;
  }
}
function clampIndex(index: number) {
  return Math.max(0, Math.min(index, slides.length - 1));
}

type Theme = "light" | "dark";
type DeckRow = { id: string; activeSlide?: string; theme?: string };
type NoteRow = { id: string; slideIndex?: string; text?: string };
type PointerRow = { id: string; x?: string; y?: string; on?: string };
type PointerState = { x: number; y: number; on: boolean };

function useDeck() {
  const rows = useQuery<DeckRow[]>("deck");
  const row = Array.isArray(rows) ? rows[0] : undefined;
  const parsed = Number(row?.activeSlide ?? 0);
  return {
    activeSlide: clampIndex(Number.isFinite(parsed) ? parsed : 0),
    theme: (row?.theme === "dark" ? "dark" : "light") as Theme
  };
}

function usePointer(): PointerState {
  const rows = useQuery<PointerRow[]>("pointer");
  const row = Array.isArray(rows) ? rows[0] : undefined;
  const x = Number(row?.x ?? 0);
  const y = Number(row?.y ?? 0);
  return {
    x: Number.isFinite(x) ? x : 0,
    y: Number.isFinite(y) ? y : 0,
    on: row?.on === "true"
  };
}

// Renders the full 1920x1080 deck scaled to fit its container. Optionally
// shows a laser pointer dot (stage coords) and reports normalized cursor
// position over the stage via onPointer.
function ScaledDeck({
  current,
  pointer,
  onPointer
}: {
  current: number;
  pointer?: PointerState;
  onPointer?: (x: number, y: number, on: boolean) => void;
}) {
  const outerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const stage = stageRef.current;
    if (!outer || !stage) return;
    const scale = () => {
      const factor = Math.min(outer.clientWidth / 1920, outer.clientHeight / 1080);
      const x = (outer.clientWidth - 1920 * factor) / 2;
      const y = (outer.clientHeight - 1080 * factor) / 2;
      stage.style.transform = `translate(${x}px, ${y}px) scale(${factor})`;
    };
    scale();
    const observer = new ResizeObserver(scale);
    observer.observe(outer);
    return () => observer.disconnect();
  }, []);

  const trackPointer = (event: MouseEvent) => {
    const stage = stageRef.current;
    if (!stage || !onPointer) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    onPointer(Math.max(0, Math.min(1, x)), Math.max(0, Math.min(1, y)), true);
  };

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onMouseLeave={onPointer ? () => onPointer(0, 0, false) : undefined}
      onMouseMove={onPointer ? trackPointer : undefined}
      ref={outerRef}
    >
      <div
        className="deck-stage absolute left-0 top-0 h-[1080px] w-[1920px] origin-top-left overflow-hidden bg-[var(--slide-bg)]"
        ref={stageRef}
      >
        {slides.map((slide, index) => (
          <div className={`contents ${index === current ? "slide-on" : ""}`} key={index}>
            <SlideView index={index} slide={slide} />
          </div>
        ))}
        {pointer?.on && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute z-10 h-[28px] w-[28px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#ff2d2d] shadow-[0_0_24px_8px_rgba(255,45,45,0.55)] transition-[left,top] duration-75 ease-linear"
            style={{ left: `${pointer.x * 1920}px`, top: `${pointer.y * 1080}px` }}
          />
        )}
      </div>
    </div>
  );
}

const controlBtn =
  "cursor-pointer rounded-lg border border-white/15 bg-white/[0.07] px-4 py-2 font-mono text-[13px] text-slate-100 transition-colors hover:bg-white/[0.14] disabled:cursor-default disabled:opacity-35";

function DeckControls({
  current,
  theme,
  onPrev,
  onNext,
  onTheme,
}: {
  current: number;
  theme: Theme;
  onPrev: () => void;
  onNext: () => void;
  onTheme: () => void;
}) {
  return (
    <div className="deck-controls pointer-events-auto flex items-center gap-2 rounded-lg border border-white/15 bg-[#0a0d16]/90 p-2 text-slate-100 shadow-lg shadow-black/30">
      <button className={controlBtn} disabled={current === 0} onClick={onPrev} type="button">
        &#8249; Prev
      </button>
      <span className="px-2 font-mono text-[13px] text-slate-200">
        {current + 1} / {slides.length}
      </span>
      <button className={controlBtn} disabled={current >= slides.length - 1} onClick={onNext} type="button">
        Next &#8250;
      </button>
      <button className={controlBtn} onClick={onTheme} type="button">
        Theme: {theme}
      </button>
    </div>
  );
}

function AudienceView() {
  if (!config.syncPresenterAndViewer) return <LocalAudienceView />;
  return <SyncedAudienceView />;
}

function SyncedAudienceView() {
  const deck = useDeck();
  const pointer = usePointer();
  const setSlide = useMutation<[number]>("setSlide");
  const setTheme = useMutation<[string]>("setTheme");
  const updateSlide = (index: number) => {
    setSlide(clampIndex(index));
  };
  const updateTheme = (next: Theme) => {
    setTheme(next);
  };

  return (
    <AudienceDeck
      current={deck.activeSlide}
      onNext={() => updateSlide(deck.activeSlide + 1)}
      onPrev={() => updateSlide(deck.activeSlide - 1)}
      onTheme={() => updateTheme(deck.theme === "dark" ? "light" : "dark")}
      pointer={pointer}
      theme={deck.theme}
    />
  );
}

function LocalAudienceView() {
  const [current, setCurrent] = useState(0);
  const [theme, setTheme] = useState<Theme>("light");
  const updateSlide = (index: number) => setCurrent(clampIndex(index));

  return (
    <AudienceDeck
      current={current}
      onNext={() => updateSlide(current + 1)}
      onPrev={() => updateSlide(current - 1)}
      onTheme={() => setTheme(theme === "dark" ? "light" : "dark")}
      theme={theme}
    />
  );
}

function AudienceDeck({
  current,
  theme,
  pointer,
  onPrev,
  onNext,
  onTheme,
}: {
  current: number;
  theme: Theme;
  pointer?: PointerState;
  onPrev: () => void;
  onNext: () => void;
  onTheme: () => void;
}) {
  useEffect(() => {
    document.title = `Use Codex on Remote Development - ${EVENT_LABEL}`;
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable)) return;
      if (["ArrowRight", " ", "PageDown", "Enter"].includes(event.key)) {
        event.preventDefault();
        onNext();
      }
      if (["ArrowLeft", "PageUp", "Backspace"].includes(event.key)) {
        event.preventDefault();
        onPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onNext, onPrev]);

  return (
    <div className="deck-root" data-theme={theme} style={`--codex-bg: url("${codexBg}")`}>
      <style>{deckCss}</style>
      <div className="deck-viewport fixed inset-0 overflow-hidden bg-[var(--stage-bg)]">
        <main aria-live="polite" className="h-full w-full">
          <ScaledDeck current={current} pointer={pointer} />
        </main>
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <DeckControls current={current} onNext={onNext} onPrev={onPrev} onTheme={onTheme} theme={theme} />
        </div>
      </div>
    </div>
  );
}

type PresenterScreenProps = {
  activeSlide: number;
  theme: Theme;
  notes: NoteRow[];
  notesDisabled: boolean;
  setSlide: (index: number) => void;
  setTheme: (theme: Theme) => void;
  saveNote: (slideIndex: number, noteText: string) => void;
  setPointer: (x: number, y: number, on: boolean) => void;
};

function PresenterView() {
  if (!config.syncPresenterAndViewer) return <LocalPresenterView />;
  return <SyncedPresenterView />;
}

function SyncedPresenterView() {
  const deck = useDeck();
  const notes = useQuery<NoteRow[]>("notes");
  const setSlide = useMutation<[number]>("setSlide");
  const setTheme = useMutation<[string]>("setTheme");
  const saveNote = useMutation<[number, string]>("saveNote");
  const setPointer = useMutation<[number, number, boolean]>("setPointer");

  return (
    <PresenterScreen
      activeSlide={deck.activeSlide}
      notes={Array.isArray(notes) ? notes : []}
      notesDisabled={false}
      saveNote={saveNote}
      setPointer={setPointer}
      setSlide={(index) => setSlide(clampIndex(index))}
      setTheme={setTheme}
      theme={deck.theme}
    />
  );
}

function LocalPresenterView() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [theme, setTheme] = useState<Theme>("light");

  return (
    <PresenterScreen
      activeSlide={activeSlide}
      notes={[]}
      notesDisabled
      saveNote={() => undefined}
      setPointer={() => undefined}
      setSlide={(index) => setActiveSlide(clampIndex(index))}
      setTheme={setTheme}
      theme={theme}
    />
  );
}

function PresenterScreen({
  activeSlide,
  theme,
  notes,
  notesDisabled,
  setSlide,
  setTheme,
  saveNote,
  setPointer,
}: PresenterScreenProps) {
  const [pointerMode, setPointerMode] = useState(false);
  const [localPointer, setLocalPointer] = useState<PointerState>({ x: 0, y: 0, on: false });
  const pointerSendAt = useRef(0);
  const pointerTrailing = useRef<number>();
  const sendPointer = (x: number, y: number, on: boolean) => {
    setLocalPointer({ x, y, on });
    const send = () => {
      pointerSendAt.current = Date.now();
      setPointer(x, y, on);
    };
    window.clearTimeout(pointerTrailing.current);
    const wait = pointerSendAt.current + 50 - Date.now();
    if (wait <= 0) send();
    else pointerTrailing.current = window.setTimeout(send, wait);
  };
  const togglePointerMode = () => {
    setPointerMode((value) => {
      if (value) sendPointer(0, 0, false);
      return !value;
    });
  };

  const [draft, setDraft] = useState("");
  const dirtyRef = useRef(false);
  const saveTimer = useRef<number>();
  const activeRef = useRef(activeSlide);
  activeRef.current = activeSlide;

  const noteFor = (index: number) =>
    notes.find((n) => n.slideIndex === String(index))?.text ?? "";

  useEffect(() => {
    document.title = `Presenter - ${EVENT_LABEL}`;
  }, []);

  useEffect(() => {
    dirtyRef.current = false;
    setDraft(noteFor(activeSlide));
  }, [activeSlide]);

  useEffect(() => {
    if (!dirtyRef.current) setDraft(noteFor(activeSlide));
  }, [notes]);

  const onNoteInput = (event: Event) => {
    if (notesDisabled) return;
    const value = (event.currentTarget as HTMLTextAreaElement).value;
    const index = activeSlide;
    setDraft(value);
    dirtyRef.current = true;
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveNote(index, value);
      dirtyRef.current = false;
    }, 400);
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable)) return;
      if (["ArrowRight", " ", "PageDown", "Enter"].includes(event.key)) {
        event.preventDefault();
        setSlide(activeRef.current + 1);
      }
      if (["ArrowLeft", "PageUp", "Backspace"].includes(event.key)) {
        event.preventDefault();
        setSlide(activeRef.current - 1);
      }
      if (event.key === "Home") setSlide(0);
      if (event.key === "End") setSlide(slides.length - 1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const hasNext = activeSlide < slides.length - 1;

  return (
    <div className="fixed inset-0 flex flex-col gap-4 overflow-hidden bg-[#0a0d16] p-4 font-sans text-slate-100">
      <style>{deckCss}</style>

      <header className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="font-mono text-[13px] uppercase tracking-wider text-slate-400">Presenter</span>
          <span className="font-mono text-[13px] text-slate-200">
            Slide {activeSlide + 1} / {slides.length}
          </span>
          <SlideJumpDropdown activeSlide={activeSlide} onPick={setSlide} theme={theme} />
        </div>
        <div className="flex items-center gap-2">
          <button className={presenterBtn} disabled={activeSlide === 0} onClick={() => setSlide(activeSlide - 1)} type="button">
            &#8249; Prev
          </button>
          <button className={presenterBtn} disabled={!hasNext} onClick={() => setSlide(activeSlide + 1)} type="button">
            Next &#8250;
          </button>
          <button className={presenterBtn} onClick={togglePointerMode} type="button">
            Pointer: {pointerMode ? "on" : "off"}
          </button>
          <button className={presenterBtn} onClick={() => setTheme(theme === "dark" ? "light" : "dark")} type="button">
            Theme: {theme}
          </button>
          <a className={presenterBtn} href="/" rel="noreferrer" target="_blank">
            Audience view
          </a>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,2fr)_minmax(0,1fr)] gap-4">
        <div className="deck-root min-h-0 overflow-hidden rounded-xl border border-white/10" data-theme={theme} style={`--codex-bg: url("${codexBg}")`}>
          <ScaledDeck current={activeSlide} onPointer={pointerMode ? sendPointer : undefined} pointer={localPointer} />
        </div>

        <div className="flex min-h-0 flex-col gap-4">
          <div className="flex min-h-0 flex-col gap-2">
            <span className="font-mono text-[12px] uppercase tracking-wider text-slate-400">
              {hasNext ? `Next: slide ${activeSlide + 2}` : "End of deck"}
            </span>
            <div className="deck-root aspect-video overflow-hidden rounded-xl border border-white/10" data-theme={theme} style={`--codex-bg: url("${codexBg}")`}>
              {hasNext ? (
                <ScaledDeck current={activeSlide + 1} />
              ) : (
                <div className="grid h-full w-full place-items-center bg-black/40 font-mono text-[13px] text-slate-500">
                  Last slide
                </div>
              )}
            </div>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2">
            <span className="font-mono text-[12px] uppercase tracking-wider text-slate-400">
              Notes (only you can see this)
            </span>
            <textarea
              className="min-h-0 flex-1 resize-none rounded-xl border border-white/10 bg-white/[0.05] p-4 text-[15px] leading-relaxed text-slate-100 outline-none placeholder:text-slate-600 focus:border-white/25 disabled:cursor-default disabled:opacity-55"
              disabled={notesDisabled}
              onInput={onNoteInput}
              placeholder={notesDisabled ? "Notes disabled while sync is off" : "Write speaker notes for this slide..."}
              value={draft}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

const presenterBtn = controlBtn;

const slideLabel = (slide: Slide) => {
  if ("title" in slide) return slide.title;
  if ("name" in slide) return slide.name;
  return slide.type;
};

// Fixed-size thumbnail of a single slide (240px wide, 1920/240 = 0.125 scale).
function SlideThumb({ index, theme }: { index: number; theme: Theme }) {
  return (
    <div
      className="deck-root pointer-events-none aspect-video w-[240px] overflow-hidden rounded-md"
      data-theme={theme}
      style={`--codex-bg: url("${codexBg}")`}
    >
      <div
        className="deck-stage relative h-[1080px] w-[1920px] origin-top-left overflow-hidden bg-[var(--slide-bg)]"
        style="transform: scale(0.125)"
      >
        <div className="contents slide-on">
          <SlideView index={index} slide={slides[index]} />
        </div>
      </div>
    </div>
  );
}

// Dropdown that previews every slide and jumps to the picked one.
function SlideJumpDropdown({ activeSlide, theme, onPick }: { activeSlide: number; theme: Theme; onPick: (index: number) => void }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="relative" ref={rootRef}>
      <button className={presenterBtn} onClick={() => setOpen((value) => !value)} type="button">
        {activeSlide + 1}. {slideLabel(slides[activeSlide])} {open ? "▴" : "▾"}
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 max-h-[70vh] w-[560px] overflow-y-auto rounded-xl border border-white/15 bg-[#0e1220] p-3 shadow-2xl shadow-black/60">
          <div className="grid grid-cols-2 gap-3">
            {slides.map((slide, index) => (
              <button
                className={`flex cursor-pointer flex-col gap-1.5 rounded-lg border p-2 text-left transition-colors hover:bg-white/[0.08] ${
                  index === activeSlide ? "border-sky-400/60 bg-white/[0.06]" : "border-white/10"
                }`}
                key={index}
                onClick={() => {
                  onPick(index);
                  setOpen(false);
                }}
                type="button"
              >
                <SlideThumb index={index} theme={theme} />
                <span className="truncate font-mono text-[12px] text-slate-300">
                  {index + 1}. {slideLabel(slide)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <Router>
      <Routes>
        <Route element={<PresenterView />} path="/presenter" />
        <Route element={<AudienceView />} path="/" />
      </Routes>
    </Router>
  );
}
