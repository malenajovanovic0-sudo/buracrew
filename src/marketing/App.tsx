import { useLayoutEffect } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import ScrollReveal from "./ScrollReveal";
import Seo from "./Seo";
import StickyNav from "./StickyNav";
import ScrollProgress from "./ScrollProgress";
import Footer from "./sections/Footer";
import Home from "./MarketingHome";
import HowItWorksPage from "./pages/HowItWorksPage";
import HowItWorksChartersPage from "./pages/HowItWorksChartersPage";
import HowItWorksCrewPage from "./pages/HowItWorksCrewPage";
import ForChartersPage from "./pages/ForChartersPage";
import CharterPartnersPage from "./pages/CharterPartnersPage";
import ForCrewPage from "./pages/ForCrewPage";
import FaqPage from "./pages/FaqPage";
import NotFoundPage from "./pages/NotFoundPage";

/* Jump to top on every route change — before paint, and forced to "instant"
   so the global CSS `scroll-behavior: smooth` (used for anchor links) can't
   turn this into a slow glide that looks like it never left the footer. */
const ScrollManager = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);
  return null;
};

/*
  One shell for the whole marketing site: persistent nav + footer, with the
  page swapping in the middle. ScrollReveal is keyed to the route so it
  re-scans the freshly mounted page each time you navigate.
*/
const App = () => {
  const { pathname } = useLocation();
  return (
    <div className="bura-site relative min-h-screen" id="top">
      <ScrollManager />
      <Seo />
      <ScrollReveal key={pathname} />
      <ScrollProgress />
      <StickyNav />
      {/* keyed wrapper: every route change fades the new page in */}
      <div key={pathname} className="bura-page-enter">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/how-it-works/charters" element={<HowItWorksChartersPage />} />
          <Route path="/how-it-works/crew" element={<HowItWorksCrewPage />} />
          <Route path="/for-charters" element={<ForChartersPage />} />
          <Route path="/charter-partners" element={<CharterPartnersPage />} />
          <Route path="/for-crew" element={<ForCrewPage />} />
          <Route path="/faq" element={<FaqPage />} />
          {/* unknown routes get a branded 404 instead of a blank screen */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        <Footer />
      </div>
    </div>
  );
};

export default App;
