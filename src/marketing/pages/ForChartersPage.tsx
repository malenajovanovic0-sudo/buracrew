import PageHero from "./PageHero";
import FinalCTA from "../sections/FinalCTA";
import { useLang } from "../i18n";

// Placeholder — full page is the next one we design.
const ForChartersPage = () => {
  const { t } = useLang();
  return (
    <main>
      <PageHero eyebrow={t.chartersPage.eyebrow} title={t.chartersPage.title} highlight={t.chartersPage.highlight} subtitle={t.chartersPage.subtitle} />
      <FinalCTA />
    </main>
  );
};

export default ForChartersPage;
