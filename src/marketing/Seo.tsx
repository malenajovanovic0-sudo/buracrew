import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { useLang } from "./i18n";

/*
  Per-route SEO: swaps document.title, meta description and OG tags on every
  navigation, in the active language. The static head in marketing-preview.html
  carries the home defaults; this keeps them in sync as the user (or a crawler
  rendering JS) moves between routes. On /faq it also injects FAQPage JSON-LD
  built from the live i18n content so it can never drift from the visible copy.
*/

const SITE_URL = "https://buracrew.vercel.app"; // flip to https://buracrew.com at domain launch

const setMeta = (attr: "name" | "property", key: string, content: string) => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const Seo = () => {
  const { pathname } = useLocation();
  const { t } = useLang();

  useEffect(() => {
    const seo = (t.seo as Record<string, { title: string; description: string }>)[pathname] ?? t.seo["/"];
    document.title = seo.title;
    setMeta("name", "description", seo.description);
    setMeta("property", "og:title", seo.title);
    setMeta("property", "og:description", seo.description);
    setMeta("property", "og:url", `${SITE_URL}/#${pathname}`);
    setMeta("name", "twitter:title", seo.title);
    setMeta("name", "twitter:description", seo.description);

    // FAQPage structured data, only while on /faq
    const existing = document.getElementById("faq-jsonld");
    if (existing) existing.remove();
    if (pathname === "/faq") {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = "faq-jsonld";
      script.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: t.faqPage.items.map((it: { q: string; a: string }) => ({
          "@type": "Question",
          name: it.q,
          acceptedAnswer: { "@type": "Answer", text: it.a },
        })),
      });
      document.head.appendChild(script);
    }
  }, [pathname, t]);

  return null;
};

export default Seo;
