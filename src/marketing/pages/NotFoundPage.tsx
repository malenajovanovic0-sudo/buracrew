import { Link } from "react-router-dom";
import WindLines from "../WindLines";

const C = { blue: "#093C80", signal: "#fff27d" };

/* 404 — lost at sea, but on-brand about it. */
const NotFoundPage = () => (
  <main>
    <section
      className="relative flex min-h-screen items-center overflow-hidden"
      style={{ background: C.blue }}
    >
      <WindLines opacity={0.3} />
      <div className="relative mx-auto w-full max-w-7xl px-6 py-32 sm:px-10" data-reveal>
        <p
          className="select-none font-semibold leading-none tracking-tight"
          style={{ fontSize: "clamp(7rem, 20vw, 16rem)", color: "rgba(255,255,255,0.08)" }}
          aria-hidden="true"
        >
          404
        </p>
        <h1
          className="-mt-6 max-w-xl font-semibold leading-tight tracking-tight text-white sm:-mt-10"
          style={{ fontSize: "clamp(1.8rem, 4vw, 3rem)" }}
        >
          Off the charts.
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-white/60">
          This page doesn't exist. The wind must have carried you off course.
        </p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            to="/"
            className="rounded-full px-8 py-3.5 text-sm font-medium transition-all duration-200 hover:scale-[1.03]"
            style={{ background: C.signal, color: C.blue, boxShadow: "0 4px 20px rgba(255,242,125,0.3)" }}
          >
            Back to home
          </Link>
          <Link
            to="/how-it-works"
            className="rounded-full px-8 py-3.5 text-sm font-medium text-white transition-colors duration-200 hover:text-white/80"
            style={{ border: "1.5px solid rgba(255,255,255,0.35)" }}
          >
            How it works
          </Link>
        </div>
      </div>
    </section>
  </main>
);

export default NotFoundPage;
