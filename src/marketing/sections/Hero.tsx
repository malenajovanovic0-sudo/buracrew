const C = {
  blue: "#093C80",
  graphite: "#2b3537",
  ocean: "#3a6399",
  signal: "#fff27d",
};

import heroVideo from "../assets/hero.mp4";
import logoCream from "../assets/buracrew-cream.svg";
import { useLang } from "../i18n";
const VIDEO_SRC = heroVideo;

const Hero = () => {
  const { t } = useLang();
  return (
    <section
      aria-label="BuraCrew hero"
      className="relative isolate h-screen min-h-[600px] overflow-hidden"
    >
      {/* ── VIDEO BACKGROUND with a slow Ken Burns drift ── */}
      {VIDEO_SRC ? (
        <video
          poster="/hero-poster.jpg"
          className="bura-kenburns absolute inset-0 h-full w-full object-cover"
          src={VIDEO_SRC}
          autoPlay
          loop
          muted
          playsInline
        />
      ) : (
        <div className="bura-ocean-bg absolute inset-0" aria-hidden="true" />
      )}

      {/* Dark cinematic overlay */}
      <div
        className="absolute inset-0"
        style={{ background: "linear-gradient(to bottom, rgba(9,16,28,0.52) 0%, rgba(9,16,28,0.38) 50%, rgba(9,16,28,0.72) 100%)" }}
        aria-hidden="true"
      />

      {/* ── MAIN CONTENT — logo-led, everything in one column ── */}
      <div className="relative z-10 flex h-full flex-col justify-center px-6 pb-16 pt-24 sm:px-14 sm:pb-20 sm:pt-28">

        {/* Eyebrow */}
        <div
          className="bura-rise mb-6 flex items-center gap-3 opacity-0"
          style={{ animationDelay: "0.08s" }}
        >
          <span className="h-px w-8" style={{ background: C.signal }} aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>
            {t.hero.eyebrow}
          </span>
        </div>

        {/* THE STAR — big BURA logo, seen at first glimpse */}
        <img
          src={logoCream}
          alt="BuraCrew"
          className="bura-rise opacity-0"
          style={{
            width: "clamp(260px, 44vw, 560px)",
            height: "auto",
            filter: "drop-shadow(0 6px 30px rgba(7,20,40,0.45))",
            animationDelay: "0.14s",
          }}
        />

        {/* Supporting headline — refined, secondary to the logo */}
        <h1
          className="mt-7 max-w-2xl"
          style={{
            fontSize: "clamp(1.6rem, 3.4vw, 2.9rem)",
            fontWeight: 800,
            lineHeight: 1.05,
            letterSpacing: "-0.01em",
            color: "#FFFFFF",
            textShadow: "0 1px 12px rgba(7,20,40,0.4)",
          }}
        >
          <span className="bura-rise inline opacity-0" style={{ animationDelay: "0.30s" }}>
            {t.hero.line1}{" "}
          </span>
          <span className="bura-rise inline opacity-0" style={{ animationDelay: "0.40s", color: "rgba(255,255,255,0.6)" }}>
            {t.hero.line2}
          </span>
        </h1>

        {/* Subtitle + CTAs */}
        <div
          className="bura-rise mt-8 flex flex-col gap-6 opacity-0 sm:flex-row sm:items-center sm:justify-between"
          style={{ animationDelay: "0.56s" }}
        >
          <p
            className="max-w-sm text-base leading-relaxed sm:text-lg"
            style={{ color: "rgba(255,255,255,0.65)" }}
          >
            {t.hero.subtitle}
          </p>

          {/* Two equal calls to action — charters and crew matter the same */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-3">
            <a
              href="/register.html"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-medium transition-all duration-300 hover:scale-[1.04]"
              style={{
                background: "linear-gradient(135deg, #fff27d 0%, #fff27d 100%)",
                color: C.blue,
                boxShadow: "0 8px 30px rgba(255,242,125,0.35), inset 0 1px 0 rgba(255,255,255,0.55)",
              }}
            >
              {t.hero.findCrew}
              <span className="bura-arrow" aria-hidden="true">→</span>
            </a>
            <a
              href="/register.html"
              className="group inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-base font-medium transition-all duration-300 hover:scale-[1.04]"
              style={{
                background: "#FFFFFF",
                color: C.blue,
                boxShadow: "0 8px 30px rgba(7,32,63,0.28), inset 0 1px 0 rgba(255,255,255,0.7)",
              }}
            >
              {t.hero.joinCrew}
              <span className="bura-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>

        {/* Scroll hint */}
        <div
          className="bura-rise absolute bottom-6 right-6 opacity-0 sm:bottom-8 sm:right-10"
          style={{ animationDelay: "0.7s" }}
          aria-hidden="true"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="h-8 w-px" style={{ background: "rgba(255,255,255,0.3)" }} />
            <span
              className="text-[10px] font-bold uppercase tracking-[0.2em]"
              style={{ color: "rgba(255,255,255,0.35)", writingMode: "vertical-rl" }}
            >
              {t.hero.scroll}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
