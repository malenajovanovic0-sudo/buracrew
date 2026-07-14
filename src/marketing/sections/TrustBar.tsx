import CountUp from "../CountUp";
import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

const values = [
  { value: 200, decimals: 0 },
  { value: 5, decimals: 0 },
  { value: 4.9, decimals: 1 },
  { value: 12, decimals: 0 },
];

const TrustBar = () => {
  const { t } = useLang();
  const stats = values.map((v, i) => ({ ...v, suffix: t.trust[i].suffix, label: t.trust[i].label }));
  return (
  <section className="border-y" style={{ borderColor: `${C.graphite}14`, background: "#fff" }}>
    <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10" data-reveal>
      <div className="grid grid-cols-2 gap-y-8 sm:grid-cols-4" data-reveal-stagger>
        {stats.map(({ value, decimals, suffix, label }, i) => (
          <div key={i} className={`flex flex-col gap-1 ${i > 0 ? "sm:border-l sm:pl-8" : ""}`} style={{ borderColor: `${C.graphite}12` }}>
            <CountUp
              value={value}
              decimals={decimals}
              suffix={suffix}
              className="text-3xl font-medium tracking-tight tabular-nums sm:text-4xl"
              style={{ color: C.blue }}
            />
            <span className="text-xs font-normal uppercase tracking-[0.14em]" style={{ color: `${C.graphite}80` }}>
              {label}
            </span>
          </div>
        ))}
      </div>
    </div>
  </section>
  );
};

export default TrustBar;
