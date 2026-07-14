import WindLines from "../WindLines";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

/*
  Dark header band for inner pages. Keeps the transparent white nav legible
  (it would vanish over a white background) and gives every page a consistent,
  branded entrance.
*/
const PageHero = ({
  eyebrow,
  title,
  highlight,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  highlight?: string;
  subtitle?: string;
}) => (
  <section
    className="relative overflow-hidden"
    style={{ background: "linear-gradient(150deg, #093c80 0%, #093c80 55%, #093c80 100%)" }}
  >
    <WindLines opacity={0.3} />
    {/* soft signal glow */}
    <div
      className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full"
      style={{ background: "radial-gradient(circle, rgba(255,242,125,0.14) 0%, transparent 70%)" }}
      aria-hidden="true"
    />
    <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-36 sm:px-10 sm:pb-24 sm:pt-44" data-reveal>
      <div className="mb-5 flex items-center gap-3">
        <span className="h-px w-8" style={{ background: C.signal }} aria-hidden="true" />
        <span className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>
          {eyebrow}
        </span>
      </div>
      <h1
        className="max-w-3xl font-semibold leading-[1.02] tracking-tight text-white"
        style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.4rem)" }}
      >
        {title}
        {highlight ? (
          <>
            {" "}
            <span style={{ color: "rgba(255,255,255,0.55)" }}>{highlight}</span>
          </>
        ) : null}
      </h1>
      {subtitle ? (
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">{subtitle}</p>
      ) : null}
    </div>
  </section>
);

export default PageHero;
