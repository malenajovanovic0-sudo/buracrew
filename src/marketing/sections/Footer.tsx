import logoCream from "../assets/buracrew-cream.svg";
import { useLang } from "../i18n";

const C = { graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d" };

/*
  Footer — compact, only real destinations. The brand presence is the real
  BURA wordmark itself, oversized and faint across the bottom; no separate
  small logo needed.
*/
const Footer = () => {
  const { t } = useLang();
  const cols = t.footer.cols as unknown as [string, [string, string][]][];
  return (
    <footer className="relative overflow-hidden" style={{ background: "#093c80" }}>
      {/* the real wordmark tucked into the corner, barely-there brand texture */}
      <img
        src={logoCream}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-6 -right-10 w-[420px] select-none sm:-bottom-10 sm:-right-6 sm:w-[560px]"
        style={{ opacity: 0.045 }}
      />

      <div className="relative mx-auto max-w-7xl px-6 pb-8 pt-12 sm:px-10 sm:pt-14">
        <div className="grid gap-10 sm:grid-cols-3 lg:grid-cols-[1.2fr_1fr_1fr_1fr]" data-reveal data-reveal-stagger>

          {/* Brand — tagline + status, the watermark carries the logo */}
          <div className="sm:col-span-3 lg:col-span-1">
            <p className="max-w-xs text-sm leading-relaxed text-white/55">
              {t.footer.tagline}
            </p>
            <span
              className="mt-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium"
              style={{ background: "rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.65)" }}
            >
              <span className="bura-dot h-1.5 w-1.5 rounded-full" style={{ background: C.signal }} />
              {t.footer.built}
            </span>
          </div>

          {cols.map(([title, links]) => (
            <div key={title}>
              <div className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-white/40">{title}</div>
              <ul className="space-y-2.5">
                {links.map(([label, href]) => (
                  <li key={label}>
                    <a
                      href={href}
                      className="bura-underline text-sm text-white/70 transition-colors hover:text-white"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div
          className="mt-10 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between"
          style={{ borderColor: "rgba(255,255,255,0.08)" }}
        >
          <span className="text-xs text-white/40">© {new Date().getFullYear()} BuraCrew. {t.footer.rights}</span>
          {/* plain scroll-to-top: an href="#top" hash would be read as a route
              by HashRouter and land on the 404 page, so use a button instead */}
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="bura-underline text-xs text-white/40 transition-colors hover:text-white/70"
          >
            ↑ Back to top
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
