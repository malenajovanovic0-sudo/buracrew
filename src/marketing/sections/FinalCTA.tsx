import heroVideo from "../assets/hero.mp4";
import { useLang } from "../i18n";

const C = { blue: "#093C80", ocean: "#3a6399", signal: "#fff27d" };

const FinalCTA = () => {
  const { t } = useLang();
  return (
  <section className="relative isolate overflow-hidden">
    {/* Same sea, brought back to close the loop */}
    <video className="absolute inset-0 h-full w-full object-cover" src={heroVideo} autoPlay loop muted playsInline />
    <div
      className="absolute inset-0"
      style={{ background: "linear-gradient(120deg, rgba(7,20,40,0.92) 0%, rgba(9,44,92,0.78) 55%, rgba(7,32,63,0.9) 100%)" }}
      aria-hidden="true"
    />
    <div className="relative mx-auto max-w-4xl px-6 py-28 text-center sm:px-10 sm:py-36" data-reveal>
      <p className="mb-6 flex items-center justify-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>
        <span className="h-px w-7" style={{ background: C.signal }} />
        {t.finalCta.eyebrow}
        <span className="h-px w-7" style={{ background: C.signal }} />
      </p>

      <h2
        className="font-semibold leading-[0.98] tracking-tight text-white"
        style={{ fontSize: "clamp(2.6rem, 6vw, 5rem)", textTransform: "uppercase" }}
      >
        {t.finalCta.line1}<br />{t.finalCta.line2}
      </h2>

      <p className="mx-auto mt-7 max-w-md text-base leading-relaxed text-white/70">
        {t.finalCta.subtitle}
      </p>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <a
          href="/register.html"
          className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.03]"
          style={{
            background: "rgba(58,99,153,0.34)",
            backdropFilter: "blur(14px) saturate(160%)",
            WebkitBackdropFilter: "blur(14px) saturate(160%)",
            border: "1px solid rgba(255,255,255,0.3)",
            boxShadow: "0 6px 30px rgba(7,32,63,0.35), inset 0 1px 0 rgba(255,255,255,0.25)",
            textShadow: "0 1px 6px rgba(7,20,40,0.45)",
          }}
        >
          {t.finalCta.findCrew} →
        </a>
        <a
          href="/register.html"
          className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-4 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.03]"
          style={{
            background: "rgba(255,255,255,0.07)",
            backdropFilter: "blur(14px) saturate(150%)",
            WebkitBackdropFilter: "blur(14px) saturate(150%)",
            border: "1px solid rgba(255,255,255,0.32)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.2)",
            textShadow: "0 1px 6px rgba(7,20,40,0.45)",
          }}
        >
          {t.finalCta.joinCrew} →
        </a>
      </div>
    </div>
  </section>
  );
};

export default FinalCTA;
