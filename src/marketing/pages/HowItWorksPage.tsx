import { Link } from "react-router-dom";
import PageHero from "./PageHero";
import FinalCTA from "../sections/FinalCTA";
import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d", cream: "#f0f3f8" };

const HowItWorksPage = () => {
  const { t } = useLang();
  const p = t.howPage;
  const sides = [
    { ...p.charters, color: C.blue, ctaHref: "/register.html", to: "/how-it-works/charters" },
    { ...p.crew, color: C.ocean, ctaHref: "/register.html", to: "/how-it-works/crew" },
  ];

  return (
    <main>
      <PageHero eyebrow={p.eyebrow} title={p.title} highlight={p.highlight} subtitle={p.subtitle} />

      {/* ── Both sides of the deck ── */}
      <section style={{ background: C.cream }}>
        <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-28">
          <div className="mb-14 text-center" data-reveal>
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: `${C.graphite}55` }}>
              {p.sidesEyebrow}
            </p>
            <h2 className="font-semibold leading-tight tracking-tight" style={{ fontSize: "clamp(1.9rem, 3.6vw, 2.8rem)", color: C.graphite }}>
              {p.sidesHeading}
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-2" data-reveal data-reveal-stagger>
            {sides.map(({ label, color, points, cta, learn, ctaHref, to }) => (
              <div
                key={label}
                className="bura-lift flex flex-col rounded-3xl bg-white p-8 sm:p-10"
                style={{ border: "1px solid rgba(9,60,128,0.1)", boxShadow: "0 24px 60px -28px rgba(9,60,128,0.25)" }}
              >
                <span
                  className="mb-6 inline-flex w-fit items-center rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white"
                  style={{ background: color }}
                >
                  {label}
                </span>
                <ul className="flex flex-1 flex-col gap-4">
                  {points.map((pt) => (
                    <li key={pt} className="flex items-start gap-3 text-base" style={{ color: C.graphite }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href={ctaHref}
                    className="group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium text-white transition-all duration-300 hover:scale-[1.04]"
                    style={{ background: color, boxShadow: `0 10px 26px -12px ${color}` }}
                  >
                    {cta}
                    <span className="bura-arrow" aria-hidden="true">→</span>
                  </a>
                  <Link to={to} className="bura-underline text-sm font-semibold" style={{ color }}>
                    {learn} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
    </main>
  );
};

export default HowItWorksPage;
