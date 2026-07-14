import { createContext, useContext, useState, ReactNode } from "react";

export type Lang = "en" | "hr";

/* Self-contained i18n for the dashboards (isolated from the marketing site). */
export const dict = {
  en: {
    common: { search: "Search", logout: "Log out", settings: "Settings", viewAll: "View all", greeting: "Welcome back", today: "Here’s what’s happening today." },
    charter: {
      brand: "Charter workspace",
      nav: { overview: "Overview", browse: "Browse crew", listings: "My listings", bookings: "Bookings", messages: "Messages" },
      stats: [
        { label: "Active listings", value: "3" },
        { label: "New applications", value: "12" },
        { label: "Upcoming charters", value: "2" },
        { label: "Avg crew rating", value: "4.9" },
      ],
      browseTitle: "Verified crew",
      filters: ["All roles", "Skipper", "Hostess", "Chef", "Available now"],
      crew: [
        { initials: "MP", name: "Marko Petrović", role: "Skipper", loc: "Split", rating: "4.9", charters: "128", available: true },
        { initials: "IK", name: "Iva Kralj", role: "Hostess", loc: "Zadar", rating: "4.8", charters: "74", available: true },
        { initials: "LN", name: "Luka Novak", role: "Chef", loc: "Dubrovnik", rating: "5.0", charters: "61", available: false },
        { initials: "AM", name: "Ana Marić", role: "Stewardess", loc: "Hvar", rating: "4.7", charters: "53", available: true },
        { initials: "DP", name: "Damir Perić", role: "Deckhand", loc: "Trogir", rating: "4.9", charters: "90", available: true },
        { initials: "SK", name: "Sara Kovačić", role: "Skipper", loc: "Kotor", rating: "4.8", charters: "112", available: false },
      ],
      listingsTitle: "My listings",
      listings: [
        { boat: "Beneteau Oceanis 51.1", route: "Split → Vis", dates: "12–19 Jul", role: "Skipper", applicants: "7", status: "Open" },
        { boat: "Lagoon 46", route: "Dubrovnik → Korčula", dates: "2–9 Aug", role: "Hostess", applicants: "4", status: "Open" },
        { boat: "Bavaria C45", route: "Zadar → Kornati", dates: "20–27 Aug", role: "Chef", applicants: "1", status: "Draft" },
      ],
      listColumns: ["Charter", "Dates", "Role", "Applicants", "Status"],
      bookingsTitle: "Bookings",
      bookings: [
        { name: "Marko Petrović", role: "Skipper", boat: "Beneteau Oceanis 51.1", dates: "12–19 Jul", status: "Confirmed" },
        { name: "Iva Kralj", role: "Hostess", boat: "Lagoon 46", dates: "2–9 Aug", status: "Pending" },
      ],
      messagesTitle: "Messages",
      messages: [
        { initials: "MP", name: "Marko Petrović", preview: "Yes, happy to take her out those dates.", time: "2m", unread: true },
        { initials: "IK", name: "Iva Kralj", preview: "Sounds great, I’ll confirm tonight.", time: "1h", unread: false },
        { initials: "LN", name: "Luka Novak", preview: "Can we adjust the menu for 8 guests?", time: "3h", unread: false },
      ],
      verified: "Verified",
      available: "Available",
      booked: "Booked",
      view: "View profile",
      message: "Message",
    },
    crew: {
      brand: "Crew workspace",
      nav: { overview: "Overview", profile: "My profile", logbook: "Logbook", jobs: "Jobs", applications: "Applications", reviews: "Reviews" },
      availability: "Available for work",
      completeness: "Profile completeness",
      stats: [
        { label: "Profile rating", value: "4.9" },
        { label: "Charters logged", value: "128" },
        { label: "Open applications", value: "4" },
        { label: "Profile views", value: "86" },
      ],
      logbookTitle: "Charter logbook",
      logbook: [
        { boat: "Beneteau Oceanis 51.1", route: "Hvar → Vis", date: "Jun 2026", rating: "5.0" },
        { boat: "Lagoon 52", route: "Split → Korčula", date: "May 2026", rating: "4.9" },
        { boat: "Bavaria C45", route: "Trogir → Brač", date: "Sep 2025", rating: "5.0" },
        { boat: "Sun Odyssey 49", route: "Zadar → Kornati", date: "Aug 2025", rating: "4.8" },
      ],
      jobsTitle: "Available jobs",
      jobs: [
        { boat: "Beneteau Oceanis 51.1", company: "Adriatic Charters", route: "Split → Vis", dates: "12–19 Jul", role: "Skipper" },
        { boat: "Lagoon 46", company: "Blue Wave", route: "Dubrovnik → Korčula", dates: "2–9 Aug", role: "Hostess" },
        { boat: "Sunseeker 88", company: "Elite Yachts", route: "Hvar → Brač", dates: "15–22 Aug", role: "Chef" },
        { boat: "Dufour 470", company: "Kornati Sailing", route: "Zadar → Kornati", dates: "20–27 Aug", role: "Deckhand" },
        { boat: "Bali 4.8", company: "Sail Croatia", route: "Trogir → Vis", dates: "1–8 Sep", role: "Stewardess" },
        { boat: "Oceanis 46.1", company: "Blue Wave", route: "Split → Mljet", dates: "5–12 Sep", role: "Engineer" },
      ],
      apply: "Apply",
      applicationsTitle: "My applications",
      applications: [
        { boat: "Beneteau Oceanis 51.1", company: "Adriatic Charters", dates: "12–19 Jul", status: "In review" },
        { boat: "Sun Odyssey 49", company: "Sail Croatia", dates: "5–12 Sep", status: "Accepted" },
        { boat: "Lagoon 42", company: "Blue Wave", dates: "1–8 Oct", status: "Declined" },
      ],
      appColumns: ["Charter", "Company", "Dates", "Status"],
      reviewsTitle: "Reviews",
      reviews: [
        { from: "Adriatic Charters", text: "Calm, professional, and the guests loved him. Booking again next season.", rating: "5.0", date: "Jun 2026" },
        { from: "Sail Croatia", text: "Knows the Adriatic inside out. Smooth charter from start to finish.", rating: "5.0", date: "Sep 2025" },
        { from: "Blue Wave", text: "Reliable and great with the crew. Highly recommended.", rating: "4.8", date: "Aug 2025" },
      ],
      editProfile: "Edit profile",
      role: "Skipper · RYA Yachtmaster",
      languages: "HR · EN · IT",
    },
  },

  hr: {
    common: { search: "Pretraži", logout: "Odjava", settings: "Postavke", viewAll: "Prikaži sve", greeting: "Dobro došli natrag", today: "Evo što se događa danas." },
    charter: {
      brand: "Charter prostor",
      nav: { overview: "Pregled", browse: "Pretraži posadu", listings: "Moji oglasi", bookings: "Rezervacije", messages: "Poruke" },
      stats: [
        { label: "Aktivni oglasi", value: "3" },
        { label: "Nove prijave", value: "12" },
        { label: "Nadolazeći charteri", value: "2" },
        { label: "Prosj. ocjena posade", value: "4.9" },
      ],
      browseTitle: "Provjerena posada",
      filters: ["Sve uloge", "Skiper", "Hostesa", "Kuhar", "Dostupni sada"],
      crew: [
        { initials: "MP", name: "Marko Petrović", role: "Skiper", loc: "Split", rating: "4.9", charters: "128", available: true },
        { initials: "IK", name: "Iva Kralj", role: "Hostesa", loc: "Zadar", rating: "4.8", charters: "74", available: true },
        { initials: "LN", name: "Luka Novak", role: "Kuhar", loc: "Dubrovnik", rating: "5.0", charters: "61", available: false },
        { initials: "AM", name: "Ana Marić", role: "Stjuardesa", loc: "Hvar", rating: "4.7", charters: "53", available: true },
        { initials: "DP", name: "Damir Perić", role: "Mornar", loc: "Trogir", rating: "4.9", charters: "90", available: true },
        { initials: "SK", name: "Sara Kovačić", role: "Skiper", loc: "Kotor", rating: "4.8", charters: "112", available: false },
      ],
      listingsTitle: "Moji oglasi",
      listings: [
        { boat: "Beneteau Oceanis 51.1", route: "Split → Vis", dates: "12–19. srp", role: "Skiper", applicants: "7", status: "Otvoren" },
        { boat: "Lagoon 46", route: "Dubrovnik → Korčula", dates: "2–9. kol", role: "Hostesa", applicants: "4", status: "Otvoren" },
        { boat: "Bavaria C45", route: "Zadar → Kornati", dates: "20–27. kol", role: "Kuhar", applicants: "1", status: "Skica" },
      ],
      listColumns: ["Charter", "Datumi", "Uloga", "Prijave", "Status"],
      bookingsTitle: "Rezervacije",
      bookings: [
        { name: "Marko Petrović", role: "Skiper", boat: "Beneteau Oceanis 51.1", dates: "12–19. srp", status: "Potvrđeno" },
        { name: "Iva Kralj", role: "Hostesa", boat: "Lagoon 46", dates: "2–9. kol", status: "Na čekanju" },
      ],
      messagesTitle: "Poruke",
      messages: [
        { initials: "MP", name: "Marko Petrović", preview: "Da, rado je izvodim te datume.", time: "2 min", unread: true },
        { initials: "IK", name: "Iva Kralj", preview: "Super, potvrdit ću večeras.", time: "1 h", unread: false },
        { initials: "LN", name: "Luka Novak", preview: "Možemo li prilagoditi meni za 8 gostiju?", time: "3 h", unread: false },
      ],
      verified: "Provjeren",
      available: "Dostupan",
      booked: "Zauzet",
      view: "Profil",
      message: "Poruka",
    },
    crew: {
      brand: "Prostor posade",
      nav: { overview: "Pregled", profile: "Moj profil", logbook: "Logbook", jobs: "Poslovi", applications: "Prijave", reviews: "Recenzije" },
      availability: "Dostupan za posao",
      completeness: "Popunjenost profila",
      stats: [
        { label: "Ocjena profila", value: "4.9" },
        { label: "Zabilježenih chartera", value: "128" },
        { label: "Otvorene prijave", value: "4" },
        { label: "Pregledi profila", value: "86" },
      ],
      logbookTitle: "Charter logbook",
      logbook: [
        { boat: "Beneteau Oceanis 51.1", route: "Hvar → Vis", date: "lip 2026.", rating: "5.0" },
        { boat: "Lagoon 52", route: "Split → Korčula", date: "svi 2026.", rating: "4.9" },
        { boat: "Bavaria C45", route: "Trogir → Brač", date: "ruj 2025.", rating: "5.0" },
        { boat: "Sun Odyssey 49", route: "Zadar → Kornati", date: "kol 2025.", rating: "4.8" },
      ],
      jobsTitle: "Dostupni poslovi",
      jobs: [
        { boat: "Beneteau Oceanis 51.1", company: "Adriatic Charters", route: "Split → Vis", dates: "12–19. srp", role: "Skiper" },
        { boat: "Lagoon 46", company: "Blue Wave", route: "Dubrovnik → Korčula", dates: "2–9. kol", role: "Hostesa" },
        { boat: "Sunseeker 88", company: "Elite Yachts", route: "Hvar → Brač", dates: "15–22. kol", role: "Kuhar" },
        { boat: "Dufour 470", company: "Kornati Sailing", route: "Zadar → Kornati", dates: "20–27. kol", role: "Mornar" },
        { boat: "Bali 4.8", company: "Sail Croatia", route: "Trogir → Vis", dates: "1–8. ruj", role: "Stjuardesa" },
        { boat: "Oceanis 46.1", company: "Blue Wave", route: "Split → Mljet", dates: "5–12. ruj", role: "Strojar" },
      ],
      apply: "Prijavi se",
      applicationsTitle: "Moje prijave",
      applications: [
        { boat: "Beneteau Oceanis 51.1", company: "Adriatic Charters", dates: "12–19. srp", status: "U obradi" },
        { boat: "Sun Odyssey 49", company: "Sail Croatia", dates: "5–12. ruj", status: "Prihvaćeno" },
        { boat: "Lagoon 42", company: "Blue Wave", dates: "1–8. lis", status: "Odbijeno" },
      ],
      appColumns: ["Charter", "Tvrtka", "Datumi", "Status"],
      reviewsTitle: "Recenzije",
      reviews: [
        { from: "Adriatic Charters", text: "Smiren, profesionalan, gosti su ga obožavali. Bookiramo ga opet sljedeću sezonu.", rating: "5.0", date: "lip 2026." },
        { from: "Sail Croatia", text: "Poznaje Jadran u dušu. Charter gladak od početka do kraja.", rating: "5.0", date: "ruj 2025." },
        { from: "Blue Wave", text: "Pouzdan i odličan s posadom. Toplo preporučujem.", rating: "4.8", date: "kol 2025." },
      ],
      editProfile: "Uredi profil",
      role: "Skiper · RYA Yachtmaster",
      languages: "HR · EN · IT",
    },
  },
};

type Ctx = { lang: Lang; setLang: (l: Lang) => void; t: typeof dict["en"] };
const LangCtx = createContext<Ctx>({ lang: "en", setLang: () => {}, t: dict.en });

export const DashLangProvider = ({ children }: { children: ReactNode }) => {
  const [lang, setLangState] = useState<Lang>(() => {
    const saved = typeof localStorage !== "undefined" ? localStorage.getItem("bura-lang") : null;
    return saved === "hr" || saved === "en" ? saved : "en";
  });
  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("bura-lang", l); } catch {}
  };
  return <LangCtx.Provider value={{ lang, setLang, t: dict[lang] }}>{children}</LangCtx.Provider>;
};

export const useDashLang = () => useContext(LangCtx);
