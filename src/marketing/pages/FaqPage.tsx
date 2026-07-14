import { useState } from "react";
import PageHero from "./PageHero";
import FinalCTA from "../sections/FinalCTA";
import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

/* One accordion row. The answer opens via grid-rows so the height animates
   smoothly whatever the content length — no JS measuring, no jump. */
const FaqItem = ({
  index,
  q,
  a,
  open,
  onToggle,
}: {
  index: number;
  q: string;
  a: string;
  open: boolean;
  onToggle: () => void;
}) => (
  <div
    className="border-t transition-colors duration-300"
    style={{
      borderColor: "rgba(9,60,128,0.12)",
      background: open ? "rgba(9,60,128,0.03)" : "transparent",
    }}
  >
    <button
      className="grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-center gap-5 py-6 text-left sm:gap-8"
      onClick={onToggle}
      aria-expanded={open}
    >
      <span
        className="font-medium tabular-nums transition-colors duration-300"
        style={{ fontSize: "0.95rem", color: open ? C.blue : "rgba(43,53,55,0.35)" }}
      >
        0{index + 1}
      </span>
      <span
        className="text-base font-medium transition-colors duration-300 sm:text-lg"
        style={{ color: open ? C.blue : C.graphite }}
      >
        {q}
      </span>
      {/* plus that rotates into a cross when open */}
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300"
        style={{
          border: `1.5px solid ${open ? C.blue : "rgba(9,60,128,0.25)"}`,
          background: open ? C.blue : "transparent",
          transform: open ? "rotate(45deg)" : "none",
        }}
        aria-hidden="true"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M7 1v12M1 7h12" stroke={open ? "#fff27d" : C.blue} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    </button>
    <div
      className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,0.61,0.36,1)]"
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
    >
      <div className="overflow-hidden">
        <p
          className="max-w-2xl pb-7 pl-12 pr-4 text-sm leading-relaxed sm:pl-16 sm:text-base"
          style={{ color: "rgba(43,53,55,0.7)" }}
        >
          {a}
        </p>
      </div>
    </div>
  </div>
);

const FaqPage = () => {
  const { t } = useLang();
  const [open, setOpen] = useState<number | null>(0);

  return (
    <main>
      <PageHero
        eyebrow={t.faqPage.eyebrow}
        title={t.faqPage.title}
        highlight={t.faqPage.highlight}
        subtitle={t.faqPage.subtitle}
      />

      <section style={{ background: "#fff" }}>
        <div className="mx-auto max-w-4xl px-6 py-20 sm:px-10 sm:py-28" data-reveal>
          <div className="border-b" style={{ borderColor: "rgba(9,60,128,0.12)" }}>
            {t.faqPage.items.map((item, i) => (
              <FaqItem
                key={i}
                index={i}
                q={item.q}
                a={item.a}
                open={open === i}
                onToggle={() => setOpen(open === i ? null : i)}
              />
            ))}
          </div>

          {/* contact strip */}
          <div className="mt-14 flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-lg font-medium" style={{ color: C.graphite }}>
              {t.faqPage.contactLead}
            </p>
            <a
              href="mailto:support@buracrew.com"
              className="bura-underline text-base font-medium"
              style={{ color: C.blue }}
            >
              {t.faqPage.contactCta} support@buracrew.com
            </a>
          </div>
        </div>
      </section>

      <FinalCTA />
    </main>
  );
};

export default FaqPage;
