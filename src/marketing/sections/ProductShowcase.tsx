import DropletMark from "../DropletMark";
import showcaseVideo from "../assets/showcase.mp4";
import { useLang } from "../i18n";

const C = { blue: "#093C80", graphite: "#2b3537", ocean: "#3a6399", signal: "#fff27d", cream: "#f0f3f8" };

/*
  Text over the harbour footage: copy on the dark left, the marina shows on the
  right of the frame. Editorial, premium, with depth — meant to be felt.
*/
const ProductShowcase = () => {
  const { t } = useLang();
  return (
  <section
    id="charters"
    className="relative overflow-hidden"
    style={{ background: "#093c80" }}
  >
    {/* Sea footage behind the whole section */}
    <video
      className="absolute inset-0 h-full w-full object-cover"
      src={showcaseVideo}
      autoPlay
      loop
      muted
      playsInline
      aria-hidden="true"
    />
    {/* Cinematic wash: dark on the left so the copy stays legible, clearing
        toward the right so the sea / boat / harbour in the footage shows through. */}
    <div
      className="absolute inset-0"
      style={{ background: "linear-gradient(100deg, rgba(7,32,63,0.94) 0%, rgba(7,32,63,0.82) 38%, rgba(7,32,63,0.42) 70%, rgba(7,32,63,0.12) 100%)" }}
      aria-hidden="true"
    />
    <div className="relative mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
      <div className="max-w-xl" data-reveal>

        {/* Left — copy over the footage; the right of the frame is the video itself */}
        <div>
          <p className="mb-5 flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.22em]" style={{ color: C.signal }}>
            <span className="h-px w-7" style={{ background: C.signal }} />
            {t.showcase.eyebrow}
          </p>
          <h2
            className="font-semibold leading-[1.02] tracking-tight text-white"
            style={{ fontSize: "clamp(2.2rem, 4.5vw, 3.6rem)" }}
          >
            {t.showcase.headline}
          </h2>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/70">
            {t.showcase.body}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-10 sm:gap-y-4">
            {t.showcase.features.map((f) => (
              <div key={f} className="flex items-center gap-2 text-sm font-semibold text-white/85">
                <DropletMark size={16} /> {f}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  </section>
  );
};

export default ProductShowcase;
