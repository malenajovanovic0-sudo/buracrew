import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d", cream: "#f0f3f8" };

const Check = ({ color = "#fff", size = 12 }: { color?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);
const Star = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill={C.signal} aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

/* ── The four mock platform screens ── */
const Screen = ({ i, t }: { i: number; t: ReturnType<typeof useLang>["t"] }) => {
  const d = t.howPage.demo;
  const card = "rounded-2xl bg-white p-5 shadow-sm";
  const wrap = "w-full max-w-sm";

  if (i === 0) {
    return (
      <div className={wrap}>
        <div className={card} style={{ border: "1px solid rgba(9,60,128,0.1)" }}>
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wide" style={{ color: C.blue }}>{d.s1.tag}</span>
            <span className="h-2 w-2 rounded-full" style={{ background: C.signal }} />
          </div>
          {[[d.s1.boat, d.s1.boatVal], [d.s1.dates, d.s1.datesVal], [d.s1.role, d.s1.roleVal]].map(([k, v]) => (
            <div key={k} className="mb-2.5 rounded-xl px-3.5 py-2.5" style={{ background: "rgba(9,60,128,0.04)" }}>
              <div className="text-[10px] font-semibold uppercase tracking-wide" style={{ color: `${C.graphite}66` }}>{k}</div>
              <div className="text-sm font-bold" style={{ color: C.graphite }}>{v}</div>
            </div>
          ))}
          <button className="mt-3 w-full rounded-full py-3 text-sm font-medium" style={{ background: "linear-gradient(135deg, #fff27d, #fff27d)", color: C.blue }}>
            {d.s1.post}
          </button>
        </div>
      </div>
    );
  }

  if (i === 1) {
    return (
      <div className={wrap}>
        <div className={card} style={{ border: "1px solid rgba(9,60,128,0.1)" }}>
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ background: "linear-gradient(135deg, #3a6399, #093c80)" }}>MP</div>
              <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full" style={{ background: C.ocean, border: "2px solid #fff" }}><Check size={10} /></span>
            </div>
            <div>
              <div className="text-sm font-bold" style={{ color: C.graphite }}>Marko Petrović</div>
              <div className="text-xs" style={{ color: `${C.graphite}80` }}>{t.vision.card.role}</div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl px-3.5 py-2.5" style={{ background: "rgba(58,99,153,0.08)" }}>
            <span className="flex h-5 w-5 items-center justify-center rounded-full" style={{ background: C.ocean }}><Check size={11} /></span>
            <span className="text-sm font-semibold" style={{ color: C.graphite }}>{d.s2.verified}</span>
          </div>
          <div className="mt-3 text-[10px] font-bold uppercase tracking-wide" style={{ color: `${C.graphite}66` }}>{d.s2.logbook}</div>
          {[["Beneteau 51.1", "Hvar → Vis"], ["Lagoon 52", "Split → Korčula"]].map(([b, r]) => (
            <div key={b} className="mt-2 flex items-center justify-between text-xs" style={{ color: `${C.graphite}99` }}>
              <span className="font-semibold" style={{ color: C.graphite }}>{b}</span><span>{r}</span>
            </div>
          ))}
          <div className="mt-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, #3a6399)` }}>
            <Check size={11} /> {d.s2.cleared}
          </div>
        </div>
      </div>
    );
  }

  if (i === 2) {
    return (
      <div className={wrap}>
        <div className={card} style={{ border: "1px solid rgba(9,60,128,0.1)" }}>
          <div className="mb-3 text-xs font-bold" style={{ color: `${C.graphite}80` }}>{d.s3.them}</div>
          <div className="mb-2 max-w-[80%] rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm" style={{ background: "rgba(9,60,128,0.06)", color: C.graphite }}>
            {d.s3.msg1}
          </div>
          <div className="mb-4 ml-auto max-w-[80%] rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-white" style={{ background: C.blue }}>
            {d.s3.msg2}
          </div>
          <button className="w-full rounded-full py-3 text-sm font-medium text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, #3a6399)` }}>
            {d.s3.confirm}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={wrap}>
      <div className={card} style={{ border: "1px solid rgba(9,60,128,0.1)" }}>
        <div className="mb-3 text-xs font-bold uppercase tracking-wide" style={{ color: C.blue }}>{d.s4.tag}</div>
        <div className="mb-3 flex gap-1">{[0, 1, 2, 3, 4].map((s) => <Star key={s} />)}</div>
        <div className="rounded-xl px-3.5 py-3 text-sm" style={{ background: "rgba(9,60,128,0.04)", color: `${C.graphite}80` }}>
          {d.s4.q}
        </div>
        <button className="mt-3 w-full rounded-full py-3 text-sm font-medium" style={{ background: "linear-gradient(135deg, #fff27d, #fff27d)", color: C.blue }}>
          {d.s4.submit}
        </button>
      </div>
    </div>
  );
};

const HowItWorksInteractive = () => {
  const { t } = useLang();
  const steps = t.howPage.steps;
  const [active, setActive] = useState(0);
  const blocks = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const idx = Number((e.target as HTMLElement).dataset.idx);
            setActive(idx);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    blocks.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => blocks.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <section style={{ background: "#fff" }}>
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 sm:px-10 sm:py-28 lg:grid-cols-2 lg:gap-16">

        {/* LEFT — steps */}
        <div>
          {steps.map(([n, title, body], i) => (
            <div
              key={n}
              ref={(el) => (blocks.current[i] = el)}
              data-idx={i}
              className="border-t py-10 first:border-t-0 lg:py-16"
              style={{ borderColor: `${C.graphite}12` }}
            >
              <button onClick={() => go(i)} className="group flex w-full items-start gap-5 text-left">
                <span
                  className="text-4xl font-semibold tabular-nums transition-colors sm:text-5xl"
                  style={{ color: active === i ? C.blue : `${C.blue}26` }}
                >
                  {n}
                </span>
                <div>
                  <h3 className="mb-3 text-xl font-medium transition-colors sm:text-2xl" style={{ color: active === i ? C.graphite : `${C.graphite}88` }}>
                    {title}
                  </h3>
                  <p className="max-w-md text-base leading-relaxed" style={{ color: `${C.graphite}99` }}>{body}</p>

                  {/* inline screen on mobile */}
                  <div className="mt-6 lg:hidden">
                    <Screen i={i} t={t} />
                  </div>
                </div>
              </button>
            </div>
          ))}
        </div>

        {/* RIGHT — sticky platform mock that swaps with the active step */}
        <div className="hidden lg:block">
          <div className="sticky top-28 flex min-h-[460px] items-center justify-center rounded-3xl p-8" style={{ background: C.cream, border: "1px solid rgba(9,60,128,0.08)" }}>
            <div className="relative flex w-full items-center justify-center">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className="absolute flex w-full justify-center"
                  style={{
                    opacity: active === i ? 1 : 0,
                    transform: active === i ? "translateY(0) scale(1)" : "translateY(14px) scale(0.97)",
                    pointerEvents: active === i ? "auto" : "none",
                    transition: "opacity 0.5s cubic-bezier(0.2,0.7,0.2,1), transform 0.5s cubic-bezier(0.2,0.7,0.2,1)",
                  }}
                >
                  <Screen i={i} t={t} />
                </div>
              ))}
              {/* giant ghost number behind */}
              <span
                className="pointer-events-none absolute -z-0 select-none font-semibold leading-none"
                style={{ fontSize: "16rem", color: `${C.blue}0a`, top: "-5rem" }}
                aria-hidden="true"
              >
                {steps[active][0]}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksInteractive;
