import { useLang } from "../i18n";

/*
  The problem, told like a ship's log gone wrong. Dark graphite band between
  the light sections — the storm before the platform. Strictly on-palette:
  graphite base, yellow signal accent, ocean-blue support. No red.
*/
const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

const Problem = () => {
  const { t } = useLang();
  return (
    <section className="relative overflow-hidden" style={{ background: C.graphite }}>
      {/* faint ocean-blue depth glow, bottom left */}
      <div
        className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full"
        style={{ background: `radial-gradient(circle, ${C.ocean}30 0%, transparent 70%)` }}
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
        <div className="grid gap-16 lg:grid-cols-[1fr_1.1fr] lg:gap-24">

          {/* Left — editorial statement, sticky on desktop */}
          <div data-reveal className="lg:sticky lg:top-32 lg:self-start">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8" style={{ background: C.signal }} aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>
                {t.problem.eyebrow}
              </span>
            </div>
            <h2
              className="font-semibold leading-[1.04] tracking-tight text-white"
              style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)" }}
            >
              {t.problem.lead}
              <em className="not-italic" style={{ color: C.signal }}>
                {t.problem.emphasis}
              </em>
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
              {t.problem.note ?? ""}
            </p>
          </div>

          {/* Right — pain points as a season log: ruled rows, not cards */}
          <div data-reveal data-reveal-stagger role="list">
            {t.problem.items.map(([title, body], i) => (
              <div
                key={i}
                role="listitem"
                className="group grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t py-8 transition-colors duration-300 sm:gap-x-10"
                style={{ borderColor: "rgba(255,255,255,0.12)" }}
              >
                {/* log number — tabular, like a ledger entry */}
                <span
                  className="pt-1 font-semibold tabular-nums leading-none transition-colors duration-300"
                  style={{ fontSize: "2rem", color: "rgba(255,255,255,0.22)" }}
                >
                  0{i + 1}
                </span>
                <div>
                  <h3 className="mb-2 text-lg font-medium text-white transition-transform duration-300 group-hover:translate-x-1.5 sm:text-xl">
                    {title}
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.55)" }}>
                    {body}
                  </p>
                </div>
              </div>
            ))}
            {/* closing rule with signal dot — the log ends, the fix begins */}
            <div className="flex items-center gap-3 border-t pt-8" style={{ borderColor: "rgba(255,255,255,0.12)" }}>
              <span className="bura-dot h-2 w-2 rounded-full" style={{ background: C.signal }} />
              <span className="text-xs font-bold uppercase tracking-[0.18em]" style={{ color: "rgba(255,255,255,0.45)" }}>
                {t.problem.outro ?? "BuraCrew fixes this"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Problem;
