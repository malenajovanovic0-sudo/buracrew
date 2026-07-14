import { useState } from "react";
import DashShell, { NavItem, DIcon } from "./DashShell";
import { useDashLang } from "./dash-i18n";

const C = { blue: "#093C80", graphite: "#2C3438", ocean: "#21738A", signal: "#FFD300", cream: "#FBFAF7", ink: "#13181d" };
const ACCENT = C.blue;

const Star = ({ s = 13, color = C.signal }: { s?: number; color?: string }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={color} aria-hidden="true">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const Check = ({ s = 11 }: { s?: number }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
);

const CIRC = "flex h-8 w-8 items-center justify-center rounded-full transition-colors";
const CircBtn = ({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) => (
  <button className={CIRC} style={dark ? { background: C.ink, color: "#fff" } : { background: "rgba(9,60,128,0.06)", color: C.graphite }}>{children}</button>
);
const Dots = () => <span className="text-lg leading-none">···</span>;
const Arrow = () => <span className="text-sm leading-none">↗</span>;

const panel = "rounded-[26px] bg-white";
const panelShadow = { boxShadow: "0 24px 60px -34px rgba(9,60,128,0.4)", border: "1px solid rgba(255,255,255,0.7)" };

const TILE = [
  { bg: "linear-gradient(150deg,#0b4795,#093c80)", fg: "#fff", sub: "rgba(255,255,255,0.7)" },
  { bg: "linear-gradient(150deg,#2a86a0,#21738a)", fg: "#fff", sub: "rgba(255,255,255,0.75)" },
  { bg: "linear-gradient(150deg,#1b2228,#13181d)", fg: "#fff", sub: "rgba(255,255,255,0.6)" },
  { bg: "linear-gradient(150deg,#FFD83A,#FFC400)", fg: "#0B1F35", sub: "rgba(11,31,53,0.6)" },
  { bg: "#fff", fg: C.graphite, sub: `${C.graphite}80` },
  { bg: "#fff", fg: C.graphite, sub: `${C.graphite}80` },
];

const CharterDashboard = () => {
  const { t } = useDashLang();
  const d = t.charter;
  const [active, setActive] = useState("overview");

  const nav: NavItem[] = [
    { key: "overview", label: d.nav.overview, icon: "overview" },
    { key: "browse", label: d.nav.browse, icon: "browse" },
    { key: "listings", label: d.nav.listings, icon: "listings" },
    { key: "bookings", label: d.nav.bookings, icon: "bookings" },
    { key: "messages", label: d.nav.messages, icon: "messages" },
  ];

  const badges = ["+3", "+12", "+2", "+0.1"];
  const Kpi = ({ icon, value, label, badge, i }: { icon: NavItem["icon"]; value: string; label: string; badge: string; i: number }) => (
    <div className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl" style={{ background: "rgba(9,60,128,0.07)", color: ACCENT }}><DIcon name={icon} size={19} /></div>
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xl font-black tabular-nums" style={{ color: C.graphite }}>{value}</span>
          <span className="rounded-full px-2 py-0.5 text-[10px] font-bold" style={{ background: i === 3 ? "rgba(33,115,138,0.14)" : "rgba(9,60,128,0.1)", color: i === 3 ? C.ocean : ACCENT }}>{badge}</span>
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-wide" style={{ color: `${C.graphite}70` }}>{label}</div>
      </div>
    </div>
  );

  const pill = (text: string, tone: "ok" | "warn" | "muted") => {
    const map = { ok: { background: "rgba(33,115,138,0.12)", color: C.ocean }, warn: { background: "rgba(255,211,0,0.22)", color: "#9a7b00" }, muted: { background: "rgba(44,52,56,0.08)", color: `${C.graphite}88` } };
    return <span className="rounded-full px-3 py-1 text-xs font-bold" style={map[tone]}>{text}</span>;
  };

  const kpiIcons: NavItem["icon"][] = ["listings", "applications", "bookings", "reviews"];

  return (
    <DashShell accent={ACCENT} badge={d.brand} nav={nav} active={active} setActive={setActive} user={{ name: "Adriatic Charters", role: "Charter company", initials: "AC" }}>
      {active === "overview" && (
        <div className="space-y-5">
          {/* Title + inline KPIs */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">{t.common.greeting}<span style={{ color: ACCENT }}>.</span></h2>
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              {d.stats.map((s, i) => <Kpi key={s.label} icon={kpiIcons[i]} value={s.value} label={s.label} badge={badges[i]} i={i} />)}
            </div>
          </div>

          {/* Verified crew tiles — full width */}
          <div className={panel} style={{ ...panelShadow, padding: "22px" }}>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-bold">{d.browseTitle}</h3>
                  <div className="flex gap-1.5"><CircBtn><Dots /></CircBtn><CircBtn><Arrow /></CircBtn></div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {d.crew.slice(0, 6).map((c, i) => {
                    const tl = TILE[i];
                    const light = i >= 4;
                    return (
                      <div key={c.name} className="bura-lift rounded-3xl p-4" style={{ background: tl.bg, color: tl.fg, border: light ? "1px solid rgba(9,60,128,0.1)" : "none", boxShadow: light ? "0 10px 24px -20px rgba(9,60,128,0.5)" : "0 16px 30px -18px rgba(9,60,128,0.5)" }}>
                        <div className="mb-3 flex items-center justify-between">
                          <span className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ background: light ? "rgba(9,60,128,0.06)" : "rgba(255,255,255,0.18)", color: tl.fg }}>{c.role}</span>
                          <button className="flex h-7 w-7 items-center justify-center rounded-full" style={{ background: light ? "rgba(9,60,128,0.06)" : "rgba(255,255,255,0.18)", color: tl.fg }}><Arrow /></button>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-full text-[11px] font-black" style={{ background: light ? `linear-gradient(135deg, ${C.ocean}, ${C.blue})` : "rgba(255,255,255,0.22)", color: "#fff" }}>{c.initials}</div>
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold">{c.name}</div>
                            <div className="truncate text-[11px]" style={{ color: tl.sub }}>{c.loc}</div>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 font-bold"><Star s={12} color={light ? C.signal : "#FFD83A"} /> {c.rating}</span>
                          <span style={{ color: tl.sub }}>{c.charters} ch.</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

          <div className="flex flex-col gap-5 lg:flex-row">
            <div className="space-y-5 lg:w-2/3">
              {/* Calendar + pipeline */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div className={panel} style={{ ...panelShadow, padding: "22px" }}>
                  <div className="mb-4 flex items-center justify-between"><h3 className="font-bold">{d.bookingsTitle}</h3><CircBtn><Arrow /></CircBtn></div>
                  <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
                    {["M","T","W","T","F","S","S"].map((dd, i) => <div key={i} className="pb-1 font-bold" style={{ color: `${C.graphite}55` }}>{dd}</div>)}
                    {Array.from({ length: 31 }).map((_, i) => {
                      const day = i + 1;
                      const hot = [12, 13, 14].includes(day);
                      const mid = [2, 5].includes(day);
                      return (
                        <div key={day} className="flex h-8 items-center justify-center rounded-lg font-semibold" style={hot ? { background: ACCENT, color: "#fff" } : mid ? { background: "rgba(255,211,0,0.3)", color: C.graphite } : { color: `${C.graphite}99` }}>{day}</div>
                      );
                    })}
                  </div>
                </div>

                <div className={panel} style={{ ...panelShadow, padding: "22px" }}>
                  <div className="mb-4 flex items-center justify-between"><h3 className="font-bold">Pipeline</h3><CircBtn><Dots /></CircBtn></div>
                  {[["Applications", "12", "100%", C.blue], ["Shortlisted", "5", "62%", C.ocean], ["Booked", "2", "30%", C.signal]].map(([k, v, w, col]) => (
                    <div key={k as string} className="mb-3">
                      <div className="mb-1 flex justify-between text-xs"><span className="font-semibold" style={{ color: `${C.graphite}99` }}>{k}</span><span className="font-bold">{v}</span></div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full" style={{ background: "rgba(9,60,128,0.07)" }}><div className="h-full rounded-full" style={{ width: w as string, background: col as string }} /></div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT — featured crew profile */}
            <div className={`${panel} lg:w-1/3`} style={{ ...panelShadow, padding: "26px" }}>
              <div className="mb-5 flex justify-end gap-1.5"><CircBtn><Dots /></CircBtn><CircBtn dark><Arrow /></CircBtn></div>
              <div className="flex flex-col items-center text-center">
                <div className="relative">
                  <div className="flex h-24 w-24 items-center justify-center rounded-full text-2xl font-black text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, ${C.blue})`, boxShadow: "0 16px 34px -14px rgba(9,60,128,0.6)" }}>MP</div>
                  <span className="absolute bottom-1 right-1 flex h-7 w-7 items-center justify-center rounded-full" style={{ background: C.ocean, border: "3px solid #fff" }}><Check s={13} /></span>
                </div>
                <div className="mt-4 text-xl font-black">Marko Petrović</div>
                <div className="text-sm" style={{ color: `${C.graphite}88` }}>Skipper · RYA Yachtmaster</div>
                <div className="mt-2 inline-flex items-center gap-1 text-sm font-bold"><Star /> 4.9 <span style={{ color: `${C.graphite}70` }}>· 128</span></div>
                <div className="mt-4 flex gap-2">
                  {["message", "bell", "bookings"].map((ic) => (
                    <button key={ic} className="flex h-10 w-10 items-center justify-center rounded-full text-white" style={{ background: ACCENT }}><DIcon name={ic as NavItem["icon"]} size={17} /></button>
                  ))}
                </div>
              </div>
              <div className="mt-6 space-y-3 border-t pt-5" style={{ borderColor: "rgba(9,60,128,0.08)" }}>
                {[["Location", "Split, Croatia"], ["Languages", "HR · EN · IT"], ["Experience", "12 years"], ["Last charter", "Hvar → Vis"]].map(([k, v]) => (
                  <div key={k} className="flex items-center justify-between text-sm">
                    <span style={{ color: `${C.graphite}80` }}>{k}</span><span className="font-bold">{v}</span>
                  </div>
                ))}
              </div>
              <span className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-xs font-bold text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, #1a5e72)` }}>
                <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-75" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-white" /></span>
                {d.available}
              </span>
            </div>
          </div>
        </div>
      )}

      {active === "browse" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {d.filters.map((f, i) => (
              <button key={f} className="rounded-full px-4 py-2 text-xs font-bold transition-colors" style={i === 0 ? { background: C.graphite, color: "#fff" } : { background: "rgba(255,255,255,0.7)", color: `${C.graphite}aa` }}>{f}</button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {d.crew.map((c) => (
              <div key={c.name} className={`bura-lift ${panel}`} style={{ ...panelShadow, padding: "20px" }}>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-black text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, ${C.blue})` }}>{c.initials}</div>
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full" style={{ background: C.ocean, border: "2px solid #fff" }}><Check /></span>
                  </div>
                  <div className="min-w-0"><div className="truncate text-sm font-bold">{c.name}</div><div className="truncate text-xs" style={{ color: `${C.graphite}80` }}>{c.role} · {c.loc}</div></div>
                </div>
                <div className="mt-4 flex items-center justify-between text-xs" style={{ color: `${C.graphite}99` }}>
                  <span className="inline-flex items-center gap-1"><Star /> <b style={{ color: C.graphite }}>{c.rating}</b> · {c.charters}</span>
                  {pill(c.available ? d.available : d.booked, c.available ? "ok" : "muted")}
                </div>
                <div className="mt-4 flex gap-2">
                  <button className="flex-1 rounded-full py-2 text-xs font-bold text-white" style={{ background: ACCENT }}>{d.view}</button>
                  <button className="flex-1 rounded-full py-2 text-xs font-bold" style={{ border: `1.5px solid ${ACCENT}33`, color: ACCENT }}>{d.message}</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {active === "listings" && (
        <div className={`${panel} overflow-x-auto`} style={{ ...panelShadow, padding: "24px" }}>
          <table className="w-full text-left text-sm">
            <thead><tr style={{ color: `${C.graphite}80` }}>{d.listColumns.map((h) => <th key={h} className="pb-3 text-xs font-bold uppercase tracking-wide">{h}</th>)}</tr></thead>
            <tbody>
              {d.listings.map((l, i) => (
                <tr key={i} className="border-t" style={{ borderColor: "rgba(9,60,128,0.06)" }}>
                  <td className="py-3.5"><div className="font-bold">{l.boat}</div><div className="text-xs" style={{ color: `${C.graphite}80` }}>{l.route}</div></td>
                  <td>{l.dates}</td><td>{l.role}</td><td><b style={{ color: ACCENT }}>{l.applicants}</b></td>
                  <td>{pill(l.status, l.status === "Draft" || l.status === "Skica" ? "muted" : "ok")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {active === "bookings" && (
        <div className="space-y-3">
          {d.bookings.map((b, i) => (
            <div key={i} className={`flex items-center justify-between ${panel}`} style={{ ...panelShadow, padding: "18px 22px" }}>
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-full text-xs font-black text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, ${C.blue})` }}>{b.name.split(" ").map((x) => x[0]).join("")}</div>
                <div><div className="font-bold">{b.name} · <span className="font-medium" style={{ color: `${C.graphite}99` }}>{b.role}</span></div><div className="text-xs" style={{ color: `${C.graphite}80` }}>{b.boat} · {b.dates}</div></div>
              </div>
              {pill(b.status, b.status === "Confirmed" || b.status === "Potvrđeno" ? "ok" : "warn")}
            </div>
          ))}
        </div>
      )}

      {active === "messages" && (
        <div className={panel} style={{ ...panelShadow, padding: "24px" }}>
          <div className="divide-y" style={{ borderColor: "rgba(9,60,128,0.06)" }}>
            {d.messages.map((m, i) => (
              <div key={i} className="flex items-center gap-3 py-3.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-black text-white" style={{ background: `linear-gradient(135deg, ${C.ocean}, ${C.blue})` }}>{m.initials}</div>
                <div className="min-w-0 flex-1"><div className="flex justify-between"><span className="text-sm font-bold">{m.name}</span><span className="text-[11px]" style={{ color: `${C.graphite}66` }}>{m.time}</span></div><div className="truncate text-sm" style={{ color: `${C.graphite}99` }}>{m.preview}</div></div>
                {m.unread && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: ACCENT }} />}
              </div>
            ))}
          </div>
        </div>
      )}
    </DashShell>
  );
};

export default CharterDashboard;
