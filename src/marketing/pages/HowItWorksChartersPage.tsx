import { Link } from "react-router-dom";
import FinalCTA from "../sections/FinalCTA";
import StepScroller from "./StepScroller";
import { useLang } from "../i18n";
import charterHeroVideo from "../assets/charter-hero.mp4";

const C = { blue: "#093C80", ocean: "#3a6399", signal: "#fff27d", graphite: "#2b3537", bg: "#f0f3f8" };

const HowItWorksChartersPage = () => {
  const { t } = useLang();
  const p = t.howChartersPage;

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden" style={{ background: "#093c80" }}>
        <video
          poster="/charter-poster.jpg"
          className="bura-kenburns pointer-events-none absolute inset-0 h-full w-full object-cover"
          src={charterHeroVideo}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(150deg, rgba(9,60,128,0.9) 0%, rgba(9,60,128,0.74) 55%, rgba(9,60,128,0.86) 100%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-16 -top-16 h-80 w-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,242,125,0.12) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-5xl px-6 pb-24 pt-40 sm:px-10 sm:pb-32 sm:pt-52" data-reveal>
          <Link
            to="/how-it-works"
            className="mb-8 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest transition-colors hover:text-white"
            style={{ color: "rgba(255,255,255,0.5)" }}
          >
            ← {p.back}
          </Link>
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8" style={{ background: C.signal }} aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>{p.eyebrow}</span>
          </div>
          <h1 className="mb-6 max-w-2xl font-semibold leading-[1.02] tracking-tight text-white" style={{ fontSize: "clamp(2.2rem, 5vw, 4rem)" }}>
            {p.title} <span style={{ color: "rgba(255,255,255,0.5)" }}>{p.highlight}</span>
          </h1>
          <p className="mb-9 max-w-lg text-base leading-relaxed text-white/65 sm:text-lg">{p.subtitle}</p>
          {/* Primary CTA — Become a partner */}
          <a
            href="/register.html"
            className="inline-flex items-center gap-2 rounded-full px-9 py-4 text-base font-medium transition-all hover:scale-[1.03]"
            style={{ background: C.signal, color: C.blue, boxShadow: "0 10px 30px -8px rgba(255,242,125,0.5)" }}
          >
            {p.becomePartner} →
          </a>
        </div>
      </section>

      {/* Steps — scroll-driven */}
      <StepScroller steps={p.steps} accent={C.blue} eyebrow={p.stepsEyebrow} heading={p.stepsHeading} flow="charter" />

      {/* cross-link */}
      <section style={{ background: "#fff" }}>
        <div className="mx-auto max-w-7xl px-6 pb-16 sm:px-10">
          <Link
            to="/how-it-works/crew"
            className="inline-flex rounded-full px-8 py-3.5 text-sm font-semibold transition-all hover:scale-[1.03]"
            style={{ border: `1.5px solid ${C.ocean}`, color: C.ocean }}
          >
            {p.ctaSecondary}
          </Link>
        </div>
      </section>

      <FinalCTA />
    </main>
  );
};

export default HowItWorksChartersPage;
