import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d", cream: "#f0f3f8" };

const Proof = () => {
  const { t } = useLang();
  return (
  <section style={{ background: C.cream }}>
    <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">

      <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20" data-reveal>

        {/* Left — big pull quote */}
        <figure className="lg:sticky lg:top-24 lg:self-start">
          <span className="block font-semibold leading-none" style={{ fontSize: "5rem", color: `${C.blue}22`, marginBottom: "-1.5rem" }}>
            &ldquo;
          </span>
          <blockquote
            className="font-bold leading-snug tracking-tight"
            style={{ fontSize: "clamp(1.5rem, 2.6vw, 2.1rem)", color: C.graphite }}
          >
            {t.proof.bigQuote}
          </blockquote>
          <figcaption className="mt-7 flex items-center gap-3">
            <span className="h-10 w-10 rounded-full" style={{ background: `linear-gradient(140deg, ${C.blue}, ${C.ocean})` }} />
            <span>
              <span className="block text-sm font-bold" style={{ color: C.graphite }}>{t.proof.bigName}</span>
              <span className="block text-xs" style={{ color: `${C.graphite}80` }}>{t.proof.bigRole}</span>
            </span>
          </figcaption>
        </figure>

        {/* Right — smaller proof cards */}
        <div className="grid gap-5 sm:grid-cols-2" data-reveal-stagger>
          {t.proof.cards.map(([quote, name, role], i) => (
            <div
              key={i}
              className="bura-lift flex flex-col justify-between rounded-2xl border bg-white p-6"
              style={{ borderColor: `${C.graphite}12`, boxShadow: "0 12px 40px -28px rgba(9,60,128,0.4)" }}
            >
              <div className="mb-5 flex gap-0.5" style={{ color: C.signal }} aria-hidden="true">
                {Array.from({ length: 5 }).map((_, s) => (
                  <svg key={s} viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="currentColor">
                    <path d="M10 1l2.6 5.3 5.9.9-4.2 4.1 1 5.8L10 14.4 4.7 17.2l1-5.8L1.5 7.2l5.9-.9z" />
                  </svg>
                ))}
              </div>
              <p className="mb-5 text-[15px] font-semibold leading-relaxed" style={{ color: C.graphite }}>
                {quote}
              </p>
              <div>
                <span className="block text-sm font-bold" style={{ color: C.graphite }}>{name}</span>
                <span className="block text-xs" style={{ color: `${C.graphite}80` }}>{role}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  </section>
  );
};

export default Proof;
