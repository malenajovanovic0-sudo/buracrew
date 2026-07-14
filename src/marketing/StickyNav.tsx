import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import logoCream from "./assets/buracrew-cream.svg";
import { useLang } from "./i18n";

const StickyNav = () => {
  const { lang, setLang, t } = useLang();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const [atTop, setAtTop] = useState(true);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setAtTop(y < 60);
      if (Math.abs(y - lastY.current) > 6) {
        const goingDown = y > lastY.current;
        setHidden(goingDown && y > 90 && !menuOpen);
        lastY.current = y;
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const glass = !atTop || menuOpen;
  const showLogo = !isHome || glass;

  return (
    <>
      <header
        className="bura-nav fixed inset-x-0 top-0 z-50"
        style={{
          transform: hidden ? "translateY(-100%)" : "translateY(0)",
          background: glass ? "rgba(5, 12, 28, 0.92)" : "transparent",
          backdropFilter: glass ? "blur(24px) saturate(160%)" : "none",
          WebkitBackdropFilter: glass ? "blur(24px) saturate(160%)" : "none",
          borderBottom: glass ? "1px solid rgba(255,255,255,0.08)" : "1px solid transparent",
          boxShadow: glass ? "0 4px 24px rgba(0,0,0,0.35)" : "none",
          transition: "transform 0.4s cubic-bezier(0.16,1,0.3,1), background 0.35s ease",
        }}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 sm:px-10">
          <Link
            to="/"
            aria-label="BuraCrew home"
            className="shrink-0"
            style={{
              opacity: showLogo ? 1 : 0,
              transform: showLogo ? "translateY(0)" : "translateY(-6px)",
              pointerEvents: showLogo ? "auto" : "none",
              transition: "opacity 0.35s ease, transform 0.35s ease",
            }}
          >
            <img src={logoCream} alt="BuraCrew" className="h-10 w-auto sm:h-11" />
          </Link>

          {/* Desktop nav — current page stays underlined */}
          <nav className="hidden items-center gap-8 text-sm font-medium text-white/75 lg:flex">
            {([
              ["/", t.nav.home, pathname === "/"],
              ["/charter-partners", t.nav.charterPartners, pathname.startsWith("/charter-partners")],
              ["/how-it-works", t.nav.how, pathname.startsWith("/how-it-works")],
            ] as [string, string, boolean][]).map(([to, label, active]) => (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className={`bura-underline transition-colors hover:text-white ${active ? "is-active text-white" : ""}`}
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            {/* Language toggle */}
            <div className="mr-1 flex items-center gap-1.5 text-[11px] font-semibold">
              <button onClick={() => setLang("en")} className="uppercase transition-colors"
                style={{ color: lang === "en" ? "#fff27d" : "rgba(255,255,255,0.6)" }} aria-pressed={lang === "en"}>EN</button>
              <span style={{ color: "rgba(255,255,255,0.3)" }}>/</span>
              <button onClick={() => setLang("hr")} className="uppercase transition-colors"
                style={{ color: lang === "hr" ? "#fff27d" : "rgba(255,255,255,0.6)" }} aria-pressed={lang === "hr"}>HR</button>
            </div>

            {/* Desktop CTA buttons */}
            <a href="/login.html"
              className="hidden rounded-full px-5 py-2.5 text-sm font-bold text-white transition-all duration-300 hover:scale-[1.03] lg:block"
              style={{ border: "1.5px solid rgba(255,255,255,0.6)", background: "rgba(255,255,255,0.06)" }}>
              {t.nav.login}
            </a>
            <a href="/register.html"
              className="hidden rounded-full px-5 py-2.5 text-sm font-medium transition-all duration-300 hover:scale-[1.03] lg:block"
              style={{ background: "#fff27d", color: "#093C80", boxShadow: "0 2px 12px rgba(255,242,125,0.25)" }}>
              {t.nav.getStarted}
            </a>

            {/* Hamburger — mobile only */}
            <button
              className="flex lg:hidden flex-col items-center justify-center gap-[5px] w-10 h-10 rounded-lg"
              style={{ background: "rgba(255,255,255,0.08)" }}
              onClick={() => setMenuOpen(v => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
            >
              <span style={{
                display: "block", width: 20, height: 2, background: "white", borderRadius: 2,
                transform: menuOpen ? "translateY(7px) rotate(45deg)" : "none",
                transition: "transform 0.25s ease",
              }} />
              <span style={{
                display: "block", width: 20, height: 2, background: "white", borderRadius: 2,
                opacity: menuOpen ? 0 : 1,
                transition: "opacity 0.15s ease",
              }} />
              <span style={{
                display: "block", width: 20, height: 2, background: "white", borderRadius: 2,
                transform: menuOpen ? "translateY(-7px) rotate(-45deg)" : "none",
                transition: "transform 0.25s ease",
              }} />
            </button>
          </div>
        </div>

        {/* Mobile dropdown */}
        <div
          className="lg:hidden overflow-hidden"
          style={{
            maxHeight: menuOpen ? 400 : 0,
            transition: "max-height 0.35s cubic-bezier(0.16,1,0.3,1)",
          }}
        >
          <div className="flex flex-col gap-1 px-6 pb-6 pt-2">
            {([
              ["/", t.nav.home, pathname === "/"],
              ["/charter-partners", t.nav.charterPartners, pathname.startsWith("/charter-partners")],
              ["/how-it-works", t.nav.how, pathname.startsWith("/how-it-works")],
            ] as [string, string, boolean][]).map(([to, label, active]) => (
              <Link
                key={to}
                to={to}
                aria-current={active ? "page" : undefined}
                className="py-3 text-base font-semibold border-b border-white/10 hover:text-white"
                style={{ color: active ? "#fff27d" : "rgba(255,255,255,0.8)" }}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </Link>
            ))}
            <div className="mt-4 flex flex-col gap-3">
              <a href="/login.html"
                className="rounded-full px-5 py-3 text-center text-sm font-bold text-white"
                style={{ border: "1.5px solid rgba(255,255,255,0.5)", background: "rgba(255,255,255,0.06)" }}>
                {t.nav.login}
              </a>
              <a href="/register.html"
                className="rounded-full px-5 py-3 text-center text-sm font-medium"
                style={{ background: "#fff27d", color: "#093C80" }}>
                {t.nav.getStarted}
              </a>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default StickyNav;
