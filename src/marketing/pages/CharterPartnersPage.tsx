import { Link } from "react-router-dom";
import FinalCTA from "../sections/FinalCTA";
import { useLang } from "../i18n";
import charterHeroVideo from "../assets/charter-hero.mp4";
import waveLines from "../assets/wave-lines.svg";
import CountUp from "../CountUp";

/* numeric source for the trust-bar counters — i18n only supplies the labels,
   same split as the homepage TrustBar so both animate and align identically */
const trustBarValues = [
  { value: 200, decimals: 0, suffix: "+" },
  { value: 5, decimals: 0, suffix: "+" },
  { value: 4.9, decimals: 1, suffix: "" },
  { value: 8, decimals: 0, suffix: "" },
];

const C = {
  blue: "#093C80",
  ocean: "#3a6399",
  signal: "#fff27d",
  graphite: "#2b3537",
  bg: "#f0f3f8",
};

/* ── Icon components ──────────────────────────────────────── */
const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="10" fill={C.signal} fillOpacity="0.15" />
    <path d="M6 10.5l2.5 2.5 5.5-5.5" stroke={C.signal} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const IconSearch = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <circle cx="12" cy="12" r="7.5" stroke="white" strokeWidth="2" strokeOpacity="0.7" />
    <path d="M18 18l4 4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
  </svg>
);

const IconShield = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <path d="M14 4L5 7.5v6c0 5.25 3.89 10.16 9 11.5 5.11-1.34 9-6.25 9-11.5v-6L14 4z" stroke="white" strokeWidth="2" strokeOpacity="0.7" />
    <path d="M10 14l2.5 2.5 5-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.7" />
  </svg>
);

const IconCalendar = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <rect x="4" y="6" width="20" height="18" rx="3" stroke="white" strokeWidth="2" strokeOpacity="0.7" />
    <path d="M4 12h20M9 4v4M19 4v4" stroke="white" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.7" />
    <circle cx="10" cy="18" r="1.5" fill="white" fillOpacity="0.7" />
    <circle cx="14" cy="18" r="1.5" fill="white" fillOpacity="0.7" />
    <circle cx="18" cy="18" r="1.5" fill="white" fillOpacity="0.7" />
  </svg>
);

const IconStar = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
    <path d="M14 4l2.47 5.01 5.53.8-4 3.9.94 5.49L14 16.77l-4.94 2.43.94-5.49-4-3.9 5.53-.8L14 4z" stroke="white" strokeWidth="2" strokeOpacity="0.7" strokeLinejoin="round" />
  </svg>
);

/* ── Benefit card ─────────────────────────────────────────── */
const BenefitCard = ({
  icon,
  title,
  body,
  points,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  points: string[];
}) => (
  <div
    className="flex flex-col rounded-2xl p-8"
    style={{ background: "white", border: "1px solid rgba(9,60,128,0.08)", boxShadow: "0 2px 20px rgba(9,60,128,0.06)" }}
  >
    <div
      className="mb-6 flex h-14 w-14 items-center justify-center rounded-xl"
      style={{ background: "linear-gradient(135deg, #093C80 0%, #3a6399 100%)" }}
    >
      {icon}
    </div>
    <h3 className="mb-3 text-xl font-bold" style={{ color: C.graphite }}>
      {title}
    </h3>
    <p className="mb-5 text-sm leading-relaxed" style={{ color: "#2b3537" }}>
      {body}
    </p>
    <ul className="mt-auto flex flex-col gap-2.5">
      {points.map((p) => (
        <li key={p} className="flex items-center gap-2.5 text-sm font-medium" style={{ color: C.graphite }}>
          <IconCheck />
          {p}
        </li>
      ))}
    </ul>
  </div>
);

/* ── Testimonial card ─────────────────────────────────────── */
const Testimonial = ({ quote, name, role }: { quote: string; name: string; role: string }) => (
  <div
    className="rounded-2xl p-6"
    style={{ background: "white", border: "1px solid rgba(9,60,128,0.08)", boxShadow: "0 2px 16px rgba(9,60,128,0.05)" }}
  >
    <div className="mb-4 flex gap-1">
      {[...Array(5)].map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 14 14" fill={C.signal}>
          <path d="M7 1l1.54 3.12 3.46.5-2.5 2.44.59 3.44L7 8.77l-3.09 1.73.59-3.44L2 4.62l3.46-.5L7 1z" />
        </svg>
      ))}
    </div>
    <p className="mb-4 text-sm leading-relaxed italic" style={{ color: "#2b3537" }}>"{quote}"</p>
    <div>
      <p className="text-sm font-bold" style={{ color: C.graphite }}>{name}</p>
      <p className="text-xs" style={{ color: "#2b3537" }}>{role}</p>
    </div>
  </div>
);

/* ── Short horizontal wave divider — a quiet page break, not a full section ── */
const WaveDivider = () => (
  <div
    className="relative overflow-hidden"
    style={{ height: "clamp(64px, 9vw, 120px)", background: C.blue }}
    aria-hidden="true"
  >
    <img
      src={waveLines}
      alt=""
      className="absolute inset-0 h-full w-full"
      style={{ objectFit: "cover", objectPosition: "center", opacity: 0.3 }}
    />
  </div>
);

/* ── Page ─────────────────────────────────────────────────── */
const CharterPartnersPage = () => {
  const { t } = useLang();

  const benefits = [
    {
      icon: <IconSearch />,
      title: t.charterPartnersPage.benefit1Title,
      body: t.charterPartnersPage.benefit1Body,
      points: t.charterPartnersPage.benefit1Points,
    },
    {
      icon: <IconShield />,
      title: t.charterPartnersPage.benefit2Title,
      body: t.charterPartnersPage.benefit2Body,
      points: t.charterPartnersPage.benefit2Points,
    },
    {
      icon: <IconCalendar />,
      title: t.charterPartnersPage.benefit3Title,
      body: t.charterPartnersPage.benefit3Body,
      points: t.charterPartnersPage.benefit3Points,
    },
    {
      icon: <IconStar />,
      title: t.charterPartnersPage.benefit4Title,
      body: t.charterPartnersPage.benefit4Body,
      points: t.charterPartnersPage.benefit4Points,
    },
  ];

  const testimonials = t.charterPartnersPage.testimonials;

  return (
    <main>
      {/* ── Hero ── */}
      <section className="relative overflow-hidden" style={{ background: "#093c80" }}>
        {/* real footage backdrop — replaces the vector wind motif on this page */}
        <video
          poster="/charter-poster.jpg"
          className="bura-kenburns pointer-events-none absolute inset-0 h-full w-full object-cover"
          src={charterHeroVideo}
          autoPlay
          muted
          loop
          playsInline
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "linear-gradient(150deg, rgba(9,60,128,0.88) 0%, rgba(9,60,128,0.72) 55%, rgba(9,60,128,0.85) 100%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-96 w-96 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,242,125,0.12) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(58,99,153,0.2) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-40 sm:px-10 sm:pb-32 sm:pt-52" data-reveal>
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8" style={{ background: C.signal }} aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>
              {t.charterPartnersPage.eyebrow}
            </span>
          </div>
          <h1
            className="max-w-3xl font-semibold leading-[1.02] tracking-tight"
            style={{ fontSize: "clamp(2.4rem, 5.5vw, 4.4rem)" }}
          >
            <span style={{ color: "rgba(255,255,255,0.55)" }}>{t.charterPartnersPage.title}</span>{" "}
            <span style={{ color: C.signal }}>{t.charterPartnersPage.highlight}</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/70 sm:text-lg">
            {t.charterPartnersPage.subtitle}
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <a
              href="/register.html"
              className="rounded-full px-8 py-3.5 text-sm font-medium transition-all duration-200 hover:scale-[1.03]"
              style={{ background: C.signal, color: C.blue, boxShadow: "0 4px 20px rgba(255,242,125,0.3)" }}
            >
              {t.charterPartnersPage.heroCta}
            </a>
            <Link
              to="/how-it-works"
              className="rounded-full px-8 py-3.5 text-sm font-bold text-white transition-all duration-200 hover:text-white/80"
              style={{ border: "1.5px solid rgba(255,255,255,0.35)" }}
            >
              {t.charterPartnersPage.heroCtaSecondary}
            </Link>
          </div>
        </div>
      </section>

      {/* ── Trust bar ── */}
      <section style={{ background: C.blue }}>
        <div className="mx-auto max-w-7xl px-6 py-10 sm:px-10" data-reveal>
          <div className="grid grid-cols-2 gap-y-8 sm:grid-cols-4" data-reveal-stagger>
            {t.charterPartnersPage.trustBar.map((item: { label: string }, i: number) => (
              <div
                key={item.label}
                className={`flex flex-col items-center text-center ${i > 0 ? "sm:border-l sm:pl-8" : ""}`}
                style={{ borderColor: "rgba(255,255,255,0.14)" }}
              >
                <CountUp
                  value={trustBarValues[i].value}
                  decimals={trustBarValues[i].decimals}
                  suffix={trustBarValues[i].suffix}
                  className="text-2xl font-semibold tabular-nums text-white sm:text-3xl"
                />
                <span className="mt-0.5 text-xs uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.55)" }}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Benefits grid ── */}
      <section className="py-20 sm:py-28" style={{ background: C.bg }}>
        <div className="mx-auto max-w-7xl px-6 sm:px-10" data-reveal>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8" style={{ background: C.ocean }} aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.ocean }}>
              {t.charterPartnersPage.benefitsEyebrow}
            </span>
          </div>
          <h2
            className="mb-14 max-w-2xl font-semibold leading-tight tracking-tight"
            style={{ color: C.graphite, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)" }}
          >
            {t.charterPartnersPage.benefitsHeading}
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {benefits.map((b) => (
              <BenefitCard key={b.title} {...b} />
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works — just the CTA, full steps live on their own page ── */}
      <section className="py-16 sm:py-20" style={{ background: "white" }}>
        <div className="mx-auto flex max-w-7xl flex-col items-start gap-6 px-6 sm:flex-row sm:items-center sm:justify-between sm:px-10" data-reveal>
          <h2
            className="max-w-xl font-semibold leading-tight tracking-tight"
            style={{ color: C.graphite, fontSize: "clamp(1.5rem, 2.8vw, 2.2rem)" }}
          >
            {t.charterPartnersPage.stepsHeading}
          </h2>
          <Link
            to="/how-it-works/charters"
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-8 py-3.5 text-sm font-medium text-white transition-all duration-200 hover:scale-[1.03]"
            style={{ background: C.blue, boxShadow: "0 4px 20px rgba(9,60,128,0.25)" }}
          >
            {t.charterPartnersPage.stepsEyebrow} →
          </Link>
        </div>
      </section>

      <WaveDivider />

      {/* ── Testimonials ── */}
      <section className="py-20 sm:py-28" style={{ background: C.bg }}>
        <div className="mx-auto max-w-7xl px-6 sm:px-10" data-reveal>
          <div className="mb-4 flex items-center gap-3">
            <span className="h-px w-8" style={{ background: C.ocean }} aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: C.ocean }}>
              {t.charterPartnersPage.testimonialsEyebrow}
            </span>
          </div>
          <h2
            className="mb-12 max-w-xl font-semibold leading-tight tracking-tight"
            style={{ color: C.graphite, fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)" }}
          >
            {t.charterPartnersPage.testimonialsHeading}
          </h2>
          <div className="grid gap-6 sm:grid-cols-3">
            {testimonials.map((tm: { quote: string; name: string; role: string }) => (
              <Testimonial key={tm.name} {...tm} />
            ))}
          </div>
        </div>
      </section>

      <FinalCTA />
    </main>
  );
};

export default CharterPartnersPage;
