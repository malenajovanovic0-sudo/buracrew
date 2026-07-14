import BuraLogo from "./BuraLogo";
import DropletMark from "./DropletMark";

const C = {
  white: "#FFFFFF",
  blue: "#093C80",
  graphite: "#2C3438",
  ocean: "#21738A",
  signal: "#fff27d",
  cream: "#FBFAF7",
};

const Swatch = ({
  hex,
  name,
  role,
  border = false,
}: {
  hex: string;
  name: string;
  role: string;
  border?: boolean;
}) => (
  <div>
    <div
      className="h-24 w-full rounded-xl"
      style={{
        background: hex,
        border: border ? `1px solid ${C.graphite}1f` : "none",
      }}
    />
    <div className="mt-3 text-sm font-bold" style={{ color: C.graphite }}>
      {name}
    </div>
    <div className="text-xs font-medium uppercase tracking-wider" style={{ color: `${C.graphite}99` }}>
      {hex}
    </div>
    <div className="mt-1 text-xs" style={{ color: `${C.graphite}99` }}>
      {role}
    </div>
  </div>
);

const Section = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <section className="border-t py-12" style={{ borderColor: `${C.graphite}14` }}>
    <p
      className="mb-7 text-xs font-bold uppercase tracking-[0.2em]"
      style={{ color: `${C.graphite}80` }}
    >
      {label}
    </p>
    {children}
  </section>
);

const StyleTile = () => {
  return (
    <div className="bura-site" style={{ background: C.cream }}>
      <div className="mx-auto max-w-5xl px-6 py-14 sm:px-10">
        {/* Header */}
        <div className="flex items-end justify-between">
          <div>
            <BuraLogo className="h-7" style={{ color: C.blue }} />
            <h1
              className="mt-5 text-3xl font-medium tracking-tight sm:text-4xl"
              style={{ color: C.graphite }}
            >
              Design language
            </h1>
          </div>
          <p className="hidden max-w-xs text-right text-sm sm:block" style={{ color: `${C.graphite}99` }}>
            The system every section is built from. Trust, made visible.
          </p>
        </div>

        {/* Principles */}
        <Section label="Principles">
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["White first", "Space and calm carry the brand. Nothing is crowded."],
              ["Flagship Blue is the anchor", "The one brand color. Used for brand moments and key surfaces."],
              ["Geometry from the logo", "Rounded forms, the triangle, the droplet become the UI language."],
              ["Yellow is the trust spark", "Signal Yellow appears only on the verified mark. Never decoration."],
            ].map(([t, d]) => (
              <div key={t}>
                <div className="text-base font-bold" style={{ color: C.graphite }}>
                  {t}
                </div>
                <div className="mt-2 text-sm leading-relaxed" style={{ color: `${C.graphite}b3` }}>
                  {d}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Color */}
        <Section label="Color, in order of weight">
          <div className="grid grid-cols-2 gap-5 sm:grid-cols-5">
            <Swatch hex={C.white} name="White" role="Background, breathing room" border />
            <Swatch hex={C.blue} name="Flagship Blue" role="Brand color, hero surfaces" />
            <Swatch hex={C.graphite} name="Graphite Hull" role="Text and outlines" />
            <Swatch hex={C.ocean} name="Ocean Depth" role="Buttons and links" />
            <Swatch hex={C.signal} name="Signal Yellow" role="Verified mark only" />
          </div>
        </Section>

        {/* Typography */}
        <Section label="Typography — Mulish (standing in for Sofia Pro)">
          <div className="space-y-4">
            <div
              className="font-medium leading-[1.0] tracking-tight"
              style={{ color: C.graphite, fontSize: "clamp(2.4rem, 6vw, 4.5rem)" }}
            >
              Effortless trust
            </div>
            <div className="text-2xl font-bold" style={{ color: C.graphite }}>
              Heading, charters and crew
            </div>
            <p className="max-w-xl text-base leading-relaxed" style={{ color: `${C.graphite}b3` }}>
              Body copy stays warm and plain-spoken. Where charters find the
              right crew, and crew build lasting reputations.
            </p>
            <div className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: `${C.graphite}80` }}>
              Label / eyebrow
            </div>
          </div>
        </Section>

        {/* Components */}
        <Section label="Components">
          <div className="grid gap-10 lg:grid-cols-2">
            {/* Buttons + badge */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  className="rounded-full px-6 py-3 text-sm font-bold text-white"
                  style={{ background: C.ocean }}
                >
                  Find crew
                </button>
                <button
                  className="rounded-full border px-6 py-3 text-sm font-bold"
                  style={{ borderColor: `${C.graphite}33`, color: C.graphite }}
                >
                  Join as crew
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold"
                  style={{ background: `${C.blue}0f`, color: C.blue }}
                >
                  <DropletMark size={14} /> Verified
                </span>
                <a
                  href="#"
                  className="text-sm font-semibold underline-offset-4 hover:underline"
                  style={{ color: C.ocean }}
                >
                  Charter-validated logbook
                </a>
              </div>
            </div>

            {/* Verified crew card — the product language */}
            <div
              className="rounded-2xl border bg-white p-5"
              style={{ borderColor: `${C.graphite}1a` }}
            >
              <div className="flex items-center gap-4">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-full text-lg font-medium text-white"
                  style={{ background: C.blue }}
                >
                  MP
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-medium" style={{ color: C.graphite }}>
                      Marko P.
                    </span>
                    <DropletMark size={16} />
                  </div>
                  <div className="text-sm" style={{ color: `${C.graphite}99` }}>
                    Skipper · Split, Croatia
                  </div>
                </div>
                <span className="text-sm font-bold" style={{ color: C.graphite }}>
                  ★ 4.9
                </span>
              </div>
              <div
                className="mt-4 flex items-center justify-between border-t pt-4 text-sm"
                style={{ borderColor: `${C.graphite}14`, color: `${C.graphite}b3` }}
              >
                <span>128 charters logged</span>
                <button
                  className="rounded-full px-4 py-2 text-xs font-bold text-white"
                  style={{ background: C.ocean }}
                >
                  View profile
                </button>
              </div>
            </div>
          </div>
        </Section>
      </div>
    </div>
  );
};

export default StyleTile;
