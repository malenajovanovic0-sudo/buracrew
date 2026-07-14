import { useState } from "react";
import DashShell, { NavItem, DIcon } from "./DashShell";
import { useDashLang } from "./dash-i18n";

const C = { blue: "#093C80", graphite: "#2C3438", ocean: "#21738A", signal: "#FFD300", cream: "#FBFAF7", ink: "#13181d" };
const ACCENT = C.ocean;

const Star = ({ s = 13, color = C.signal }: { s?: number; color?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={color} aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const Check = ({ s = 11 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
);
const Arrow = () => <span className="text-sm leading-none">↗</span>;
const Dots = () => <span className="text-lg leading-none">···</span>;
const CircBtn = ({ children }: { children: React.ReactNode }) => (
  <button className="flex h-8 w-8 items-center justify-center rounded-full" style={{ background: "rgba(9,60,128,0.06)", color: C.graphite }}>{children}</button>
);

const panel = "rounded-[26px] bg-white";
const panelShadow = { boxShadow: "0 24px 60px -34px rgba(9,60,128,0.4)", border: "1px solid rgba(255,255,255,0.7)" };

const TILE = [
  { bg: "linear-gradient(150deg,#2a86a0,#21738a)", fg: "#fff", sub: "rgba(255,255,255,0.75)" },
  { bg: "linear-gradient(150deg,#0b4795,#093c80)", fg: "#fff", sub: "rgba(255,255,255,0.7)" },
  { bg: "linear-gradient(150deg,#1b2228,#13181d)", fg: "#fff", sub: "rgba(255,255,255,0.6)" },
];

const CrewDashboard = () => {
  const { t } = useDashLang();
  const d = t.crew;
  const [active, setActive] = useState("overview");
  const [available, setAvailable] = useState(true);

  const nav: NavItem[] = [
    { key: "overview", label: d.nav.overview, icon: "overview" },
    { key: "profile", label: d.nav.profile, icon: "profile" },
    { key: "logbook", label: d.nav.logbook, icon: "logbook" },
    { key: "jobs", label: d.nav.jobs, icon: "jobs" },
    { key: "applications", label: d.nav.applications, icon: "applications" },
    { key: "reviews", label: d.nav.reviews, icon: "reviews" },
  ];

  const badges = ["+0.1", "+4", "+1", "+18"];
  const kpiIcons: NavItem["icon"][] = ["reviews", "logbook", "applications", "profile"];
  const Kpi = ({ icon, value, label, badge }: { icon: NavItem["icon"]; value: string; label: string; badge: string }) => (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ background: "rgba(33,115,138,0.1)", color: ACCENT }}><DIcon name={icon} size={19} /></div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-black tabular-nums">{value}</span>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: "rgba(33,115,138,0.14)", color: ACCENT }}>{badge}</span>
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: `${C.graphite}70` }}>{label}</div>
      </div>
    </div>
  );

  const pill = (text: string, tone: "ok" | "warn" | "bad") => {
    const map = { ok: { background: "rgba(33,115,138,0.12)", color: C.ocean }, warn: { background: "rgba(255,211,0,0.22)", color: "#9a7b00" }, bad: { background: "rgba(199,93,74,0.12)", color: "#C75D4A" } };
    return <span className="rounded-full px-3 py-1 text-xs font-bold" style={map[tone]}>{text}</span>;
  };
  const appTone = (s: string) => (["Accepted", "Prihvaćeno"].includes(s) ? "ok" : ["Declined", "Odbijeno"].includes(s) ? "bad" : "warn");

  return (
    <DashShell accent={ACCENT} badge={d.brand} nav={nav} active={active} setActive={setActive} user={{ name: "Marko Petrović", role: "Skipper", initials: "MP" }}>
      {active === "overview" && (
        <div className="space-y-5">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">{t.common.greeting}, Marko<span style={{ color: ACCENT }}>.</span></h2>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {d.stats.map((s, i) => <Kpi key={s.label} icon={kpiIcons[i]} value={s.value} label={s.label} badge={badges[i]} />)}
            </div>
          </div>

          {/* Available jobs — full width, all positions */}
          <div className={panel} style={{ ...panelShadow, padding: "22px" }}>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">{d.jobsTitle}</h3>
                  <div className="flex gap-1.5"><CircBtn><Dots /></CircBtn><CircBtn><Arrow /></CircBtn></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {d.jobs.slice(0, 6).map((j, i) => {
                    const tl = TILE[i % TILE.length];
                    return (
                      <div key={i} className="bura-lift rounded-3xl p-4" style={{ background: tl.bg, color: tl.fg, boxShadow: "0 16px 30px -18px rgba(9,60,128,0.5)" }}>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ background: "rgba(255,255,255,0.18)" }}>{j.role}</span>
                          <button className="flex h-7 w-7 items-center justify-center rounded-full" style={{ background: "rgba(255,255,255,0.18)" }}><Arrow /></button>
                        </div>
                        <div className="text-[11px]" style={{ color: tl.sub }}>{j.company}</div>
                        <div className="text-sm font-bold">{j.boat}</div>
                        <div className="mt-1 text-[11px]" style={{ color: tl.sub }}>{j.route} · {j.dates}</div>
                        <button className="mt-3 w-full rounded-full py-1.5 text-xs font-extrabold" style={{ background: "#fff", color: C.blue }}>{d.apply}</button>
                      </div>
                    );
                  })}
                </div>
              </div>

          <div className="flex flex-col gap-5 lg:flex-row">
            <div className="space-y-5 lg:w-2/3">
              {/* Logbook + completeness */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className={panel} style={{ ...panelShadow, padding: "22px" }}>
                  <div className="mb-4 flex items-center justify-between"><h3 className="font-bold">{d.logbookTitle}</h3><CircBtn><Arrow /></CircBtn></div>
                  <div className="space-y-2.5">
                    {d.logbook.slice(0, 3).map((l, i) => (
                      <div key={i} className="flex items-center justify-between rounded-xl px-4 py-3" style={{ background: "rgba(9,60,128,0.03)" }}>
                        <div><div className="text-sm font-bold">{l.boat}</div><div className="text-xs" style={{ color: `${C.graphite}80` }}>{l.route} · {l.date}</div></div>
                        <span className="inline-flex items-center gap-1 text-sm font-bold"><Star /> {l.rating}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={panel} style={{ ...panelShadow, padding: "22px" }}>
                  <h3 className="mb-3 font-bold">{d.completeness}</h3>
                  <div className="text-4xl font-black" style={{ color: ACCENT }}>92%</div>
                  <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full" style={{ background: "rgba(9,60,128,0.08)" }}>
                    <div className="h-full rounded-full" style={{ width: "92%", background: `linear-gradient(90deg, ${C.ocean}, ${C.blue})` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT — own profile */}
            <div className={`${panel} lg:w-1/3`} style={{ ...panelShadow, padding: "26px" }}>
              <div className="mb-5 flex items-center justify-between">
                <button onClick={() => setAvailable((v) => !v)} className="flex items-center gap-2">
                  <span className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors" style={{ background: available ? ACCENT : "rgba(44,52,56,0.2)" }}>
                    <span className="inline-block h-5 w-5 rounded-full bg-white transition-transform" style={{ transform: available ? "translateX(22px)" : "translateX(2px)" }} />
                  </span>
                  <span className="text-xs font-bold" style={{ color: available ? ACCENT : `${C.graphite}88` }}>{d.availability}</span>
                </button>
              </div>
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full text-2xl font-black text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, ${C.blue})`, boxShadow: "0 16px 34px -14px rgba(9,60,128,0.6)" }}>MP</div>
                  <span className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full" style={{ background: C.ocean, border: "3px solid #fff" }}><Check s={13} /></span>
                </div>
                <div className="mt-4 text-xl font-black">Marko Petrović</div>
                <div className="text-sm" style={{ color: `${C.graphite}88` }}>{d.role}</div>
                <div className="mt-2 inline-flex items-center gap-1 text-sm font-bold"><Star /> 4.9 <span style={{ color: `${C.graphite}70` }}>· 128</span></div>
              </div>
              <div className="mt-6 space-y-3 border-t pt-5" style={{ borderColor: "rgba(9,60,128,0.08)" }}>
                {[["Location", "Split, Croatia"], ["Languages", d.languages], ["Experience", "12 years"], ["Open applications", "4"]].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-sm"><span style={{ color: `${C.graphite}80` }}>{k}</span><span className="font-bold">{v}</span></div>
                ))}
              </div>
              <button className="mt-5 w-full rounded-full py-2.5 text-xs font-extrabold text-white" style={{ background: ACCENT }}>{d.editProfile}</button>
            </div>
          </div>
        </div>
      )}

      {active === "profile" && (
        <div className="space-y-5">
          <div className={panel} style={{ ...panelShadow, padding: "26px" }}>
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-full text-lg font-black text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, ${C.blue})` }}>MP</div>
                <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full" style={{ background: C.ocean, border: "2.5px solid #fff" }}><Check s={12} /></span>
              </div>
              <div><div className="text-lg font-bold">Marko Petrović</div><div className="text-sm" style={{ color: `${C.graphite}99` }}>{d.role}</div></div>
            </div>
            <div className="mt-5 flex flex-wrap gap-3">
              {["Identity verified", "RYA Yachtmaster", "STCW", "12 yrs experience"].map((b) => (
                <span key={b} className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold" style={{ background: "rgba(33,115,138,0.08)", color: C.graphite }}>
                  <span className="flex h-4 w-4 items-center justify-center rounded-full" style={{ background: C.ocean }}><Check s={9} /></span>{b}
                </span>
              ))}
            </div>
            <button className="mt-6 rounded-full px-6 py-3 text-sm font-extrabold text-white" style={{ background: ACCENT }}>{d.editProfile}</button>
          </div>
        </div>
      )}

      {active === "logbook" && (
        <div className={panel} style={{ ...panelShadow, padding: "24px" }}>
          <h3 className="mb-4 font-bold">{d.logbookTitle}</h3>
          <div className="space-y-2.5">
            {d.logbook.map((l, i) => (
              <div key={i} className="bura-row flex items-center justify-between rounded-xl px-4 py-3" style={{ border: "1px solid rgba(9,60,128,0.08)" }}>
                <div><div className="text-sm font-bold">{l.boat}</div><div className="text-xs" style={{ color: `${C.graphite}80` }}>{l.route} · {l.date}</div></div>
                <span className="inline-flex items-center gap-1 text-sm font-bold"><Star /> {l.rating}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "jobs" && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {d.jobs.map((j, i) => (
            <div key={i} className={`bura-lift ${panel}`} style={{ ...panelShadow, padding: "20px" }}>
              <div className="text-xs font-bold uppercase tracking-wide" style={{ color: `${C.graphite}66` }}>{j.company}</div>
              <div className="mt-1 text-base font-bold">{j.boat}</div>
              <div className="mt-1 text-sm" style={{ color: `${C.graphite}99` }}>{j.route} · {j.dates}</div>
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: "rgba(9,60,128,0.06)", color: C.blue }}>{j.role}</span>
                <button className="rounded-full px-5 py-2 text-xs font-extrabold text-white" style={{ background: ACCENT }}>{d.apply}</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {active === "applications" && (
        <div className={`${panel} overflow-x-auto`} style={{ ...panelShadow, padding: "24px" }}>
          <table className="w-full text-left text-sm">
            <thead><tr style={{ color: `${C.graphite}80` }}>{d.appColumns.map((h) => <th key={h} className="pb-3 text-xs font-bold uppercase tracking-wide">{h}</th>)}</tr></thead>
            <tbody>
              {d.applications.map((a, i) => (
                <tr key={i} className="border-t" style={{ borderColor: "rgba(9,60,128,0.06)" }}>
                  <td className="py-3.5 font-bold">{a.boat}</td><td>{a.company}</td><td>{a.dates}</td><td>{pill(a.status, appTone(a.status))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {active === "reviews" && (
        <div className="grid gap-4 sm:grid-cols-2">
          {d.reviews.map((r, i) => (
            <div key={i} className={panel} style={{ ...panelShadow, padding: "22px" }}>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-sm font-bold">{r.from}</span>
                <span className="inline-flex items-center gap-1 text-sm font-bold"><Star /> {r.rating}</span>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: `${C.graphite}cc` }}>“{r.text}”</p>
              <div className="mt-3 text-xs" style={{ color: `${C.graphite}66` }}>{r.date}</div>
            </div>
          ))}
        </div>
      )}
    </DashShell>
  );
};

export default CrewDashboard;
