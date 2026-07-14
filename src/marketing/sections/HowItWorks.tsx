import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

const icons = [
  (
    <svg viewBox="0 0 40 40" fill="none" className="h-10 w-10">
      <rect x="6" y="8" width="28" height="24" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 16h16M12 20h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="29" cy="27" r="5" fill="currentColor" fillOpacity=".12" stroke="currentColor" strokeWidth="1.5" />
      <path d="M27 27l1.5 1.5L31 25.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  (
    <svg viewBox="0 0 40 40" fill="none" className="h-10 w-10">
      <path d="M20 5 C20 5 8 11 8 21 C8 27.627 13.373 33 20 33 C26.627 33 32 27.627 32 21 C32 11 20 5 20 5Z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M15 21l3.5 3.5L26 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  (
    <svg viewBox="0 0 40 40" fill="none" className="h-10 w-10">
      <path d="M20 32 L8 26 L20 8 L32 26 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M8 26 L32 26" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 26 L20 32" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
];

const HowItWorks = () => {
  const { t } = useLang();
  return (
    <section id="how" style={{ background: "#fff" }}>
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">

        <div className="mb-16 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between" data-reveal>
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: `${C.graphite}55` }}>
              {t.how.eyebrow}
            </p>
            <h2
              className="font-semibold leading-tight tracking-tight"
              style={{ fontSize: "clamp(2rem, 4vw, 3.2rem)", color: C.graphite }}
            >
              {t.how.line1}<br />
              <span style={{ color: C.blue }}>{t.how.line2}</span>
            </h2>
          </div>
          <a
            href="/register.html"
            className="bura-btn group shrink-0 self-start rounded-full px-7 py-3.5 text-sm font-bold text-white sm:self-auto"
          >
            <span className="relative z-10 inline-flex items-center gap-2">
              {t.how.startNow} <span className="bura-arrow" aria-hidden="true">→</span>
            </span>
          </a>
        </div>

        <div className="relative grid gap-0 lg:grid-cols-3" data-reveal>
          {/* Connector line on desktop */}
          <div
            className="absolute left-0 right-0 hidden lg:block"
            style={{ top: 52, height: 1, background: `${C.graphite}14` }}
            aria-hidden="true"
          />

          {t.how.steps.map(([title, body], i) => (
            <div key={i} className="group relative border-t pt-8 lg:border-none lg:pr-12 lg:pt-0">
              {/* Dot on the connector */}
              <div
                className="hidden lg:block"
                aria-hidden="true"
                style={{
                  position: "absolute",
                  top: 44,
                  left: 0,
                  width: 16,
                  height: 16,
                  borderRadius: "50%",
                  background: i === 0 ? C.blue : "#fff",
                  border: `2px solid ${C.blue}`,
                }}
              />

              <div
                className="mb-6 transition-transform duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:-translate-y-1.5 group-hover:scale-105 lg:ml-8"
                style={{ color: C.blue }}
              >
                {icons[i]}
              </div>

              <div className="lg:ml-8">
                <div className="mb-1 text-xs font-semibold tracking-[0.18em] uppercase" style={{ color: `${C.blue}55` }}>
                  {`0${i + 1}`}
                </div>
                <h3 className="mb-3 text-lg font-medium transition-colors duration-300 group-hover:text-[#093C80]" style={{ color: C.graphite }}>
                  {title}
                </h3>
                <p className="text-sm leading-relaxed" style={{ color: `${C.graphite}99` }}>
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
