import PageHero from "./PageHero";
import FinalCTA from "../sections/FinalCTA";
import { useLang } from "../i18n";

// Placeholder — full page comes after For charters.
const ForCrewPage = () => {
  const { t } = useLang();
  return (
    <main>
      <PageHero eyebrow={t.crewPage.eyebrow} title={t.crewPage.title} highlight={t.crewPage.highlight} subtitle={t.crewPage.subtitle} />
      <FinalCTA />
    </main>
  );
};

export default ForCrewPage;
