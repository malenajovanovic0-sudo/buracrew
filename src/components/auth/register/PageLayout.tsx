import { ReactNode } from "react";
import { Link } from "react-router-dom";
import logoCream from "@/marketing/assets/buracrew-cream.svg";

interface PageLayoutProps {
  children: ReactNode;
}

const PageLayout = ({ children }: PageLayoutProps) => {
  return (
    <div className="min-h-screen" style={{ background: "#f0f3f8" }}>
      {/* Navy brand band */}
      <div
        className="relative overflow-hidden"
        style={{ background: "linear-gradient(150deg, #093c80 0%, #093c80 55%, #093C80 100%)" }}
      >
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(255,242,125,0.12) 0%, transparent 70%)" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto flex max-w-5xl items-center justify-between px-6 py-5 sm:px-10">
          <Link to="/" className="flex items-center">
            <img src={logoCream} alt="BuraCrew" className="h-8 w-auto" />
          </Link>
          <Link
            to="/login"
            className="rounded-full px-5 py-2 text-sm font-semibold text-white transition-colors hover:text-white/80"
            style={{ border: "1.5px solid rgba(255,255,255,0.35)" }}
          >
            Log in
          </Link>
        </div>
      </div>

      <div className="px-4 pb-20 pt-10 sm:pt-14">{children}</div>
    </div>
  );
};

export default PageLayout;
