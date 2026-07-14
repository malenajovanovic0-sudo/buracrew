import { ReactNode } from "react";
import { useDashLang } from "./dash-i18n";
import logoBlue from "../marketing/assets/buracrew-blue.svg";

const C = { blue: "#093C80", graphite: "#2C3438", ocean: "#21738A", signal: "#FFD300", cream: "#FBFAF7" };

export type NavItem = { key: string; label: string; icon: keyof typeof ICONS };

const ICONS = {
  overview: <path d="M3 13h8V3H3zM13 21h8v-6h-8zM13 3v8h8V3zM3 21h8v-6H3z" />,
  browse: <><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>,
  listings: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8M8 13h6M8 17h4" /></>,
  bookings: <><rect x="3" y="4" width="18" height="17" rx="2" /><path d="M3 9h18M8 2v4M16 2v4" /></>,
  messages: <path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z" />,
  profile: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  logbook: <><path d="M5 4h14v16H5z" /><path d="M5 4a2 2 0 0 0-2 2v14M9 4v16M13 9h3M13 13h3" /></>,
  jobs: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></>,
  applications: <><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
  reviews: <path d="M12 2l3 6.3 6.9 1-5 4.8 1.2 6.9L12 17.8 5.9 21l1.2-6.9-5-4.8 6.9-1z" />,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></>,
};

export const DIcon = ({ name, size = 18 }: { name: keyof typeof ICONS; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {ICONS[name]}
  </svg>
);

const DashShell = ({
  accent,
  badge,
  nav,
  active,
  setActive,
  user,
  children,
}: {
  accent: string;
  badge: string;
  nav: NavItem[];
  active: string;
  setActive: (k: string) => void;
  user: { name: string; role: string; initials: string };
  children: ReactNode;
}) => {
  const { lang, setLang } = useDashLang();

  return (
    <div
      className="bura-site min-h-screen"
      style={{ background: "linear-gradient(125deg, #e8eefb 0%, #eef3fc 45%, #e9f1f6 100%)", color: C.graphite }}
    >
      {/* ── Floating top bar ── */}
      <header className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div className="flex items-center gap-2.5">
          <img src={logoBlue} alt="BuraCrew" className="h-7 w-auto" />
          <span className="hidden rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white sm:inline" style={{ background: accent }}>{badge}</span>
        </div>

        {/* section nav */}
        <nav className="flex flex-1 items-center justify-center gap-1 overflow-x-auto">
          {nav.map((n) => {
            const on = active === n.key;
            return (
              <button
                key={n.key}
                onClick={() => setActive(n.key)}
                className="flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all"
                style={on ? { background: C.graphite, color: "#fff" } : { color: `${C.graphite}99` }}
              >
                <DIcon name={n.icon} size={16} />
                <span className="hidden md:inline">{n.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-[11px] font-semibold">
            <button onClick={() => setLang("en")} style={{ color: lang === "en" ? accent : `${C.graphite}66` }}>EN</button>
            <span style={{ color: `${C.graphite}33` }}>/</span>
            <button onClick={() => setLang("hr")} style={{ color: lang === "hr" ? accent : `${C.graphite}66` }}>HR</button>
          </div>
          <button className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70 backdrop-blur transition-colors hover:bg-white" style={{ color: C.graphite, boxShadow: "0 4px 14px -8px rgba(9,60,128,0.5)" }}>
            <DIcon name="bell" size={17} />
          </button>
          <div className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-black text-white" style={{ background: `linear-gradient(135deg, ${accent}, ${C.blue})`, boxShadow: "0 4px 14px -6px rgba(9,60,128,0.6)" }}>
            {user.initials}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-2 sm:px-8">{children}</main>
    </div>
  );
};

export default DashShell;
