import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

const roleIcons = [
  (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="2" x2="12" y2="22" /><line x1="2" y1="12" x2="22" y2="12" />
      <line x1="12" y1="2" x2="16" y2="12" /><line x1="12" y1="2" x2="8" y2="12" />
    </svg>
  ),
  (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
    </svg>
  ),
  (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z" />
      <line x1="6" y1="17" x2="18" y2="17" />
    </svg>
  ),
  (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  ),
  (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 4.93a10 10 0 0 0 0 14.14" />
      <path d="M12 2v2m0 16v2M2 12h2m16 0h2" />
    </svg>
  ),
];

const Star = ({ filled = true }: { filled?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill={filled ? C.signal : "none"} stroke={C.signal} strokeWidth="1.5" aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

const Vision = () => {
  const { t } = useLang();
  const stats = [
    { value: "8", label: t.vision.card.seasons },
    { value: "128", label: t.vision.card.chartersLabel },
    { value: "HR·EN·IT", label: t.vision.card.languages },
  ];
  return (
  <section id="crew" style={{ background: "#fff" }}>
    <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 py-24 sm:px-10 sm:py-32 lg:grid-cols-2 lg:gap-20">

      {/* ── LEFT: message + roles + CTA ── */}
      <div data-reveal>
        <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: `${C.graphite}66` }}>
          {t.vision.eyebrow}
        </p>
        <h2 className="font-semibold leading-[1.04] tracking-tight" style={{ fontSize: "clamp(2rem, 4vw, 3.3rem)", color: C.graphite }}>
          {t.vision.line1}
          <br />
          <span style={{ color: C.blue }}>{t.vision.line2}</span>
        </h2>
        <p className="mt-6 max-w-md text-base leading-relaxed" style={{ color: `${C.graphite}99` }}>
          {t.vision.subtitle}
        </p>

        {/* Role chips */}
        <div className="mt-9 flex flex-wrap gap-2.5" data-reveal-stagger>
          {t.vision.roles.map((name, idx) => (
            <div
              key={name}
              className="group inline-flex cursor-default items-center gap-2 rounded-xl px-4 py-2.5 transition-all duration-300 hover:-translate-y-0.5"
              style={{ background: "rgba(9,60,128,0.05)", border: "1px solid rgba(9,60,128,0.12)" }}
            >
              <span className="flex items-center justify-center transition-colors duration-200 group-hover:text-[#093C80]" style={{ color: C.ocean }}>
                {roleIcons[idx]}
              </span>
              <span className="text-sm font-semibold tracking-wide" style={{ color: C.graphite }}>{name}</span>
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-50" style={{ background: C.ocean }} />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: C.ocean }} />
              </span>
            </div>
          ))}
        </div>

        {/* Two equal CTAs */}
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a
            href="/register.html"
            className="group inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-base font-medium transition-all duration-300 hover:scale-[1.04]"
            style={{
              background: "linear-gradient(135deg, #fff27d 0%, #fff27d 100%)",
              color: C.blue,
              boxShadow: "0 8px 26px rgba(255,242,125,0.32), inset 0 1px 0 rgba(255,255,255,0.55)",
            }}
          >
            {t.vision.browseCrew}
            <span className="bura-arrow" aria-hidden="true">→</span>
          </a>
          <a
            href="/register.html"
            className="group inline-flex items-center gap-2 rounded-full px-8 py-3.5 text-base font-medium text-white transition-all duration-300 hover:scale-[1.04]"
            style={{
              background: `linear-gradient(135deg, ${C.ocean}, #3a6399)`,
              boxShadow: "0 8px 26px -8px rgba(58,99,153,0.6), inset 0 1px 0 rgba(255,255,255,0.25)",
            }}
          >
            {t.vision.joinCrew}
            <span className="bura-arrow" aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      {/* ── RIGHT: a real crew profile (kills the empty space) ── */}
      <div className="relative" data-reveal>
        {/* Card peeking behind — implies a whole network of profiles */}
        <div
          className="absolute -right-3 -top-5 hidden h-full w-full rounded-3xl sm:block"
          style={{ background: "rgba(9,60,128,0.06)", border: "1px solid rgba(9,60,128,0.08)", transform: "rotate(3deg)" }}
          aria-hidden="true"
        />

        {/* Main profile card */}
        <div
          className="bura-lift relative rounded-3xl bg-white p-7 sm:p-8"
          style={{ border: "1px solid rgba(9,60,128,0.1)", boxShadow: "0 30px 70px -20px rgba(9,60,128,0.28)" }}
        >
          {/* Header: avatar + name + verified */}
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <div
                className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-semibold text-white"
                style={{ background: "linear-gradient(135deg, #3a6399, #093c80)", boxShadow: "0 6px 18px rgba(9,60,128,0.3)" }}
              >
                MP
              </div>
              {/* verified check */}
              <span
                className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full text-white"
                style={{ background: C.ocean, border: "2.5px solid #fff" }}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-lg font-bold" style={{ color: C.graphite }}>Marko Petrović</h3>
              </div>
              <p className="text-sm font-medium" style={{ color: `${C.graphite}99` }}>
                {t.vision.card.role}
              </p>
            </div>
          </div>

          {/* Rating */}
          <div className="mt-5 flex items-center gap-2">
            <div className="flex gap-0.5">
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} />)}
            </div>
            <span className="text-sm font-bold" style={{ color: C.graphite }}>4.9</span>
            <span className="text-sm" style={{ color: `${C.graphite}80` }}>· {t.vision.card.charters}</span>
          </div>

          {/* Stats */}
          <div className="mt-6 grid grid-cols-3 gap-3" data-reveal-stagger>
            {stats.map(({ value, label }) => (
              <div
                key={label}
                className="rounded-xl px-3 py-3 text-center"
                style={{ background: "rgba(9,60,128,0.04)" }}
              >
                <div className="text-base font-semibold" style={{ color: C.blue }}>{value}</div>
                <div className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide" style={{ color: `${C.graphite}80` }}>{label}</div>
              </div>
            ))}
          </div>

          {/* Latest charter — a slice of the logbook */}
          <div className="mt-6">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: `${C.graphite}66` }}>
              {t.vision.card.latest}
            </p>
            <div
              className="bura-row flex items-center justify-between rounded-xl px-4 py-3"
              style={{ border: "1px solid rgba(9,60,128,0.1)" }}
            >
              <div>
                <p className="text-sm font-semibold" style={{ color: C.graphite }}>Beneteau Oceanis 51.1</p>
                <p className="text-xs" style={{ color: `${C.graphite}80` }}>{t.vision.card.route}</p>
              </div>
              <div className="flex items-center gap-1">
                <Star /><span className="text-sm font-bold" style={{ color: C.graphite }}>5.0</span>
              </div>
            </div>
          </div>

          {/* Available now */}
          <div className="mt-6 flex items-center justify-between">
            <span
              className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-white"
              style={{ background: "linear-gradient(135deg, #3a6399, #3a6399)" }}
            >
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" />
              </span>
              {t.vision.card.available}
            </span>
            <a href="/register.html" className="bura-underline text-sm font-bold" style={{ color: C.blue }}>
              {t.vision.card.view} →
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
  );
};

export default Vision;
