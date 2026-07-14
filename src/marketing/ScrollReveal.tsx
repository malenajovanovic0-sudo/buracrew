import { useEffect } from "react";

/*
  One global IntersectionObserver. Anything marked [data-reveal] eases in as it
  enters the viewport. Children with [data-reveal-stagger] cascade one after
  another for a hand-built, alive feeling. Runs once; respects reduced-motion.
*/
const ScrollReveal = () => {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));

    if (reduce) {
      targets.forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;

          // stagger direct children that opt in (works whether the
          // [data-reveal-stagger] is a descendant or the element itself)
          const groups = el.matches("[data-reveal-stagger]")
            ? [el]
            : Array.from(el.querySelectorAll<HTMLElement>("[data-reveal-stagger]"));
          groups.forEach((group) => {
            Array.from(group.children).forEach((kid, i) => {
              (kid as HTMLElement).style.transitionDelay = `${i * 0.08}s`;
            });
          });

          el.classList.add("is-in");
          io.unobserve(el);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );

    targets.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
};

export default ScrollReveal;
