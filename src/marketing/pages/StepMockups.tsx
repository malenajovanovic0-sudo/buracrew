/*
  Small "product moment" mockups shown in the sticky panel of StepScroller,
  one per step, instead of repeating the same text that's already on the left.
  Pure CSS/SVG, no image assets — keeps the bundle light.
*/
const NAVY = "#093C80";
const OCEAN = "#3a6399";
const GRAPHITE = "#2b3537";
const SIGNAL = "#fff27d";

const Avatar = ({ size = 36, tone = OCEAN }: { size?: number; tone?: string }) => (
  <div
    className="flex shrink-0 items-center justify-center rounded-full"
    style={{ width: size, height: size, background: `${tone}22` }}
  >
    <svg width={size * 0.5} height={size * 0.5} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="8" r="4" stroke={tone} strokeWidth="2" />
      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke={tone} strokeWidth="2" />
    </svg>
  </div>
);

const Check = ({ tone = SIGNAL }: { tone?: string }) => (
  <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
    <circle cx="10" cy="10" r="10" fill={tone} fillOpacity="0.2" />
    <path d="M6 10.2l2.4 2.4L14 7" stroke={GRAPHITE} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Stars = ({ tone = SIGNAL }: { tone?: string }) => (
  <div className="flex gap-0.5">
    {[...Array(5)].map((_, i) => (
      <svg key={i} width="11" height="11" viewBox="0 0 14 14" fill={tone}>
        <path d="M7 1l1.54 3.12 3.46.5-2.5 2.44.59 3.44L7 8.77l-3.09 1.73.59-3.44L2 4.62l3.46-.5L7 1z" />
      </svg>
    ))}
  </div>
);

const Card = ({ children }: { children: React.ReactNode }) => (
  <div className="rounded-xl bg-white p-4" style={{ border: "1px solid rgba(9,60,128,0.1)" }}>{children}</div>
);

/* ── Charter mockups ─────────────────────────────────────── */

const CharterRegister = () => (
  <div className="max-w-xs">
    <Card>
      <label className="mb-1.5 block text-[11px] font-semibold" style={{ color: GRAPHITE }}>Company name</label>
      <div className="mb-3 rounded-lg px-3 py-2 text-sm" style={{ background: "#f0f3f8", color: GRAPHITE }}>Adriatic Charter Co.</div>
      <div className="rounded-full py-2 text-center text-sm font-semibold" style={{ background: SIGNAL, color: NAVY }}>Create account</div>
    </Card>
  </div>
);

const CharterBrowse = () => (
  <div className="flex max-w-xs flex-col gap-2">
    {[
      { name: "Luka M.", role: "Skipper", active: false },
      { name: "Petra V.", role: "Hostess", active: true },
      { name: "Ivan R.", role: "Deckhand", active: false },
    ].map((c) => (
      <div
        key={c.name}
        className="flex items-center gap-3 rounded-xl bg-white p-3"
        style={{ border: c.active ? `1.5px solid ${OCEAN}` : "1px solid rgba(9,60,128,0.08)" }}
      >
        <Avatar size={32} />
        <div className="flex-1">
          <p className="text-sm font-semibold" style={{ color: GRAPHITE }}>{c.name}</p>
          <p className="text-xs" style={{ color: `${GRAPHITE}88` }}>{c.role}</p>
        </div>
        <Stars />
      </div>
    ))}
  </div>
);

const CharterReview = () => (
  <div className="max-w-xs">
    <Card>
      <div className="mb-3 flex items-center gap-3">
        <Avatar size={44} />
        <div>
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold" style={{ color: GRAPHITE }}>Luka M.</p>
            <Check />
          </div>
          <p className="text-xs" style={{ color: `${GRAPHITE}88` }}>Skipper · Zadar</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2 border-t pt-3" style={{ borderColor: "rgba(9,60,128,0.08)" }}>
        {[["6", "Seasons"], ["128", "Charters"], ["4.9", "Rating"]].map(([v, l]) => (
          <div key={l} className="text-center">
            <p className="text-sm font-bold" style={{ color: NAVY }}>{v}</p>
            <p className="text-[10px]" style={{ color: `${GRAPHITE}77` }}>{l}</p>
          </div>
        ))}
      </div>
    </Card>
  </div>
);

const CharterSendOffer = () => (
  <div className="max-w-xs">
    <Card>
      <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wide" style={{ color: `${GRAPHITE}88` }}>Selected crew</p>
      {["Luka M.", "Petra V."].map((n) => (
        <div key={n} className="mb-2 flex items-center gap-2.5">
          <div className="flex h-4 w-4 items-center justify-center rounded" style={{ background: NAVY }}>
            <svg width="10" height="10" viewBox="0 0 20 20" fill="none"><path d="M4 10l4 4 8-8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <Avatar size={26} />
          <span className="text-sm" style={{ color: GRAPHITE }}>{n}</span>
        </div>
      ))}
      <div className="my-3 rounded-full py-2 text-center text-sm font-semibold" style={{ background: SIGNAL, color: NAVY }}>Send request →</div>
      <div className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium" style={{ background: `${OCEAN}15`, color: OCEAN }}>
        <Check tone={OCEAN} /> Luka M. accepted
      </div>
    </Card>
  </div>
);

const CharterManageBookings = () => (
  <div className="flex max-w-xs flex-col gap-2">
    {[
      { boat: "Beneteau Oceanis 51", tag: "Confirmed", tone: OCEAN },
      { boat: "Lagoon 42", tag: "Upcoming", tone: SIGNAL },
      { boat: "Bavaria C45", tag: "Confirmed", tone: OCEAN },
    ].map((b) => (
      <div key={b.boat} className="flex items-center justify-between rounded-xl bg-white p-3" style={{ border: "1px solid rgba(9,60,128,0.08)" }}>
        <span className="text-sm font-medium" style={{ color: GRAPHITE }}>{b.boat}</span>
        <span
          className="rounded-full px-2.5 py-1 text-[10px] font-bold"
          style={{ background: `${b.tone}22`, color: b.tone === SIGNAL ? "#8a7300" : b.tone }}
        >
          {b.tag}
        </span>
      </div>
    ))}
  </div>
);

const ChatMock = ({ accent }: { accent: string }) => (
  <div className="flex max-w-xs flex-col gap-2">
    <div className="max-w-[75%] self-start rounded-2xl rounded-bl-sm px-3.5 py-2 text-sm" style={{ background: "#fff", border: "1px solid rgba(9,60,128,0.1)", color: GRAPHITE }}>
      Free for 12–19 Jul?
    </div>
    <div className="max-w-[75%] self-end rounded-2xl rounded-br-sm px-3.5 py-2 text-sm text-white" style={{ background: accent }}>
      Yes, happy to take her out.
    </div>
  </div>
);

const CharterContracts = () => (
  <div className="max-w-xs">
    <Card>
      <div className="relative">
        {[100, 85, 92, 70].map((w, i) => (
          <div key={i} className="mb-2.5 h-2.5 rounded-full" style={{ width: `${w}%`, background: "rgba(9,60,128,0.1)" }} />
        ))}
        <div className="absolute inset-0 -m-1 flex items-center justify-center rounded-lg backdrop-blur-[2px]" style={{ background: "rgba(240,243,248,0.5)" }}>
          <span className="rounded-full px-3 py-1 text-xs font-bold" style={{ background: NAVY, color: SIGNAL }}>Coming soon</span>
        </div>
      </div>
    </Card>
  </div>
);

const IconGrid = ({ accent }: { accent: string }) => {
  const icons = [
    <path key="cal" d="M4 6h16v14H4zM4 10h16M8 4v4M16 4v4" />,
    <path key="bell" d="M12 3a4 4 0 00-4 4v3l-2 4h12l-2-4V7a4 4 0 00-4-4zM10 18a2 2 0 004 0" />,
    <path key="msg" d="M4 5h16v11H8l-4 4z" />,
    <path key="chart" d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  ];
  return (
    <div className="grid max-w-xs grid-cols-4 gap-2.5">
      {icons.map((p, i) => (
        <div key={i} className="flex aspect-square items-center justify-center rounded-xl" style={{ background: `${accent}15` }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={accent} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            {p}
          </svg>
        </div>
      ))}
    </div>
  );
};

export const charterMocks = [
  CharterRegister,
  CharterBrowse,
  CharterReview,
  CharterSendOffer,
  CharterManageBookings,
  () => <ChatMock accent={NAVY} />,
  CharterContracts,
  () => <IconGrid accent={NAVY} />,
];

/* ── Crew mockups ────────────────────────────────────────── */

const CrewProfile = () => (
  <div className="max-w-xs">
    <Card>
      <div className="mb-3 flex items-center gap-3">
        <Avatar size={44} tone={OCEAN} />
        <div>
          <p className="text-sm font-semibold" style={{ color: GRAPHITE }}>Ana Kovač</p>
          <p className="text-xs" style={{ color: `${GRAPHITE}88` }}>Skipper</p>
        </div>
      </div>
      <div className="mb-1.5 flex justify-between text-[11px] font-semibold" style={{ color: OCEAN }}>
        <span>Profile</span><span>80%</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full" style={{ background: "rgba(58,99,153,0.15)" }}>
        <div className="h-full rounded-full" style={{ width: "80%", background: OCEAN }} />
      </div>
    </Card>
  </div>
);

const CrewAvailability = () => {
  const days = [1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1];
  return (
    <div className="max-w-xs">
      <Card>
        <div className="grid grid-cols-7 gap-1.5">
          {days.map((d, i) => (
            <div
              key={i}
              className="aspect-square rounded-md"
              style={{ background: d ? `${OCEAN}30` : "rgba(212,60,60,0.18)" }}
            />
          ))}
        </div>
        <div className="mt-3 flex gap-4 text-[11px]" style={{ color: `${GRAPHITE}88` }}>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: `${OCEAN}30` }} />Available</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm" style={{ background: "rgba(212,60,60,0.18)" }} />Blocked</span>
        </div>
      </Card>
    </div>
  );
};

const CrewMatched = () => (
  <div className="max-w-xs">
    <Card>
      <div className="mb-3 flex items-start justify-between">
        <div className="flex items-center gap-3">
          <Avatar size={44} tone={OCEAN} />
          <div>
            <p className="text-sm font-semibold" style={{ color: GRAPHITE }}>Ana Kovač</p>
            <p className="text-xs" style={{ color: `${GRAPHITE}88` }}>Skipper · Split</p>
          </div>
        </div>
        <span className="rounded-full px-2.5 py-1 text-[10px] font-bold" style={{ background: SIGNAL, color: NAVY }}>Featured</span>
      </div>
      <Stars />
    </Card>
  </div>
);

const CrewReceiveBooking = () => (
  <div className="max-w-xs">
    <Card>
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide" style={{ color: `${GRAPHITE}88` }}>New booking request</p>
      <p className="mb-1 text-sm font-semibold" style={{ color: GRAPHITE }}>Hvar → Vis</p>
      <p className="mb-3 text-xs" style={{ color: `${GRAPHITE}88` }}>12–19 Jul · Beneteau Oceanis 51</p>
      <div className="rounded-full py-2 text-center text-sm font-semibold" style={{ background: SIGNAL, color: NAVY }}>Confirm ✓</div>
    </Card>
  </div>
);

const CrewStayOrganized = () => (
  <div className="max-w-xs">
    <Card>
      <div className="mb-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg p-3" style={{ background: "#f0f3f8" }}>
          <p className="text-lg font-bold" style={{ color: OCEAN }}>3</p>
          <p className="text-[10px]" style={{ color: `${GRAPHITE}88` }}>Upcoming trips</p>
        </div>
        <div className="rounded-lg p-3" style={{ background: "#f0f3f8" }}>
          <p className="text-lg font-bold" style={{ color: OCEAN }}>€2,450</p>
          <p className="text-[10px]" style={{ color: `${GRAPHITE}88` }}>This season</p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs" style={{ color: `${GRAPHITE}88` }}>
        <Avatar size={22} tone={OCEAN} /> New message from Ivan R.
      </div>
    </Card>
  </div>
);

const CrewLogbook = () => (
  <div className="max-w-xs">
    <Card>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold" style={{ color: GRAPHITE }}>Hvar → Vis</p>
          <p className="text-xs" style={{ color: `${GRAPHITE}88` }}>June 2026</p>
        </div>
        <Check tone={OCEAN} />
      </div>
    </Card>
  </div>
);

export const crewMocks = [
  CrewProfile,
  CrewAvailability,
  CrewMatched,
  CrewReceiveBooking,
  CrewStayOrganized,
  CrewLogbook,
  () => <IconGrid accent={OCEAN} />,
];
