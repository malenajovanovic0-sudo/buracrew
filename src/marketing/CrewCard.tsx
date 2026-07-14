import DropletMark from "./DropletMark";

const C = {
  blue: "#093C80",
  graphite: "#2b3537",
  ocean: "#3a6399",
};

type CrewCardProps = {
  initials?: string;
  name?: string;
  role?: string;
  rating?: string;
  charters?: string;
  className?: string;
};

// The product made visible: a verified crew profile, built from the design language.
const CrewCard = ({
  initials = "MP",
  name = "Marko P.",
  role = "Skipper · Split, Croatia",
  rating = "4.9",
  charters = "128 charters logged",
  className = "",
}: CrewCardProps) => (
  <div
    className={`rounded-2xl border bg-white p-5 shadow-[0_24px_60px_-28px_rgba(9,60,128,0.45)] ${className}`}
    style={{ borderColor: `${C.graphite}1a` }}
  >
    <div className="flex items-center gap-4">
      <div
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-lg font-medium text-white"
        style={{ background: C.blue }}
      >
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="font-medium" style={{ color: C.graphite }}>
            {name}
          </span>
          <DropletMark size={16} />
        </div>
        <div className="text-sm" style={{ color: `${C.graphite}99` }}>
          {role}
        </div>
      </div>
      <span className="text-sm font-bold" style={{ color: C.graphite }}>
        ★ {rating}
      </span>
    </div>
    <div
      className="mt-4 flex items-center justify-between border-t pt-4 text-sm"
      style={{ borderColor: `${C.graphite}14`, color: `${C.graphite}b3` }}
    >
      <span>{charters}</span>
      <span
        className="rounded-full px-4 py-2 text-xs font-bold text-white"
        style={{ background: C.ocean }}
      >
        View profile
      </span>
    </div>
  </div>
);

export default CrewCard;
