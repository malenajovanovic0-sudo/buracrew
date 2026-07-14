import { useEffect, useRef, useState } from "react";
import { charterMocks, crewMocks } from "./StepMockups";

/*
  Scroll-driven step list — same interaction as the original How-It-Works
  interactive: as you scroll, the step in the middle of the viewport becomes
  "active" (number + title brighten, others dim), and a sticky panel on the
  right swaps to a giant ghost number + a small product mockup for that step
  (instead of repeating the same text that's already on the left). Clicking a
  step number smooth-scrolls it into view.
*/
type Step = { num: string; title: string; body: string };

const C = { graphite: "#2b3537", cream: "#f0f3f8" };

const StepScroller = ({
  steps,
  accent,
  eyebrow,
  heading,
  flow,
}: {
  steps: Step[];
  accent: string;
  eyebrow: string;
  heading: string;
  flow: "charter" | "crew";
}) => {
  const mocks = flow === "charter" ? charterMocks : crewMocks;
  const [active, setActive] = useState(0);
  const blocks = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.idx));
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 }
    );
    blocks.current.forEach((b) => b && io.observe(b));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => blocks.current[i]?.scrollIntoView({ behavior: "smooth", block: "center" });
  const Mock = mocks[active] ?? mocks[0];

  return (
    <section style={{ background: "#fff" }}>
      <div className="mx-auto max-w-7xl px-6 pt-16 sm:px-10">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: accent }}>{eyebrow}</p>
        <h2 className="font-semibold leading-tight tracking-tight" style={{ color: C.graphite, fontSize: "clamp(1.7rem, 3.2vw, 2.5rem)" }}>{heading}</h2>
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pb-20 sm:px-10 sm:pb-28 lg:grid-cols-2 lg:gap-16">
        {/* LEFT — steps */}
        <div>
          {steps.map((s, i) => {
            const StepMock = mocks[i] ?? mocks[0];
            return (
              <div
                key={s.num}
                ref={(el) => (blocks.current[i] = el)}
                data-idx={i}
                className="border-t py-9 first:border-t-0 lg:py-12"
                style={{ borderColor: `${C.graphite}14` }}
              >
                <button onClick={() => go(i)} className="group flex w-full items-start gap-5 text-left">
                  <span
                    className="text-4xl font-semibold tabular-nums transition-colors duration-300 sm:text-5xl"
                    style={{ color: active === i ? accent : `${accent}26` }}
                  >
                    {s.num}
                  </span>
                  <div>
                    <h3
                      className="mb-2.5 text-xl font-medium transition-colors duration-300 sm:text-2xl"
                      style={{ color: active === i ? C.graphite : `${C.graphite}77` }}
                    >
                      {s.title}
                    </h3>
                    <p className="max-w-md text-base leading-relaxed" style={{ color: `${C.graphite}aa` }}>{s.body}</p>
                  </div>
                </button>
                {/* mobile-only: no sticky panel here, so each step gets its own inline mockup */}
                <div
                  className="mt-6 overflow-hidden rounded-2xl p-6 lg:hidden"
                  style={{ background: C.cream, border: "1px solid rgba(9,60,128,0.08)" }}
                >
                  <StepMock />
                </div>
              </div>
            );
          })}
        </div>

        {/* RIGHT — sticky panel that swaps with the active step */}
        <div className="hidden lg:block">
          <div
            className="sticky top-28 flex min-h-[440px] flex-col justify-center overflow-hidden rounded-3xl p-10"
            style={{ background: C.cream, border: "1px solid rgba(9,60,128,0.08)" }}
          >
            {/* giant ghost number */}
            <span
              className="pointer-events-none absolute select-none font-semibold leading-none transition-all duration-500"
              style={{ fontSize: "18rem", color: `${accent}12`, top: "-3.5rem", right: "1rem" }}
              aria-hidden="true"
            >
              {steps[active].num}
            </span>
            <div className="relative" style={{ transition: "opacity .4s ease, transform .4s ease" }} key={active}>
              <div className="anim-swap">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold text-white" style={{ background: accent }}>
                  Step {steps[active].num}
                </div>
                <h3 className="mb-5 text-2xl font-semibold tracking-tight sm:text-3xl" style={{ color: C.graphite }}>
                  {steps[active].title}
                </h3>
                <Mock />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StepScroller;
