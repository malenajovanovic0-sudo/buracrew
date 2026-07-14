import type { BookingRow, CharterTrip } from "@/integrations/supabase/util/charter";
import type { SkipperReview } from "@/integrations/supabase/util/skipper";
import { mockCrewResults, type CrewMember } from "./crew-search/mockData";

const SKIPPER_ID = import.meta.env.VITE_SKIPPER_DEMO_USER_ID as string;
const CHARTER_ID = import.meta.env.VITE_CHARTER_DEMO_USER_ID as string;

/**
 * Maps mock booking skipper UUIDs → mockCrewResults entries.
 * IDs follow the pattern 00000000-0000-0000-0000-0000000002XX
 * where XX matches the numeric id in mockCrewResults.
 */
export const MOCK_SKIPPER_BY_ID: Record<string, CrewMember> = {
  "00000000-0000-0000-0000-000000000201": mockCrewResults[0],  // Emily Johnson
  "00000000-0000-0000-0000-000000000202": mockCrewResults[1],  // Michael Torres
  "00000000-0000-0000-0000-000000000203": mockCrewResults[2],  // Sofia Kovač
  "00000000-0000-0000-0000-000000000204": mockCrewResults[3],  // Alexander Petrov
  "00000000-0000-0000-0000-000000000205": mockCrewResults[4],  // Luca Romano
  "00000000-0000-0000-0000-000000000206": mockCrewResults[5],  // Ana Marić
  "00000000-0000-0000-0000-000000000215": mockCrewResults[14], // Johan Hansen
};

export const MOCK_CHARTER_NAME = "BlueWave Charters";
export const MOCK_CHARTER_BURA_ID = "BURA-CHR-001";

/** BURA_ID → CrewMember for mock profile page lookups */
export const MOCK_SKIPPER_BY_BURA_ID: Record<string, (typeof mockCrewResults)[number]> =
  Object.fromEntries(mockCrewResults.map((m) => [m.BURA_ID, m]));

/**
 * Flat name map for all mock user IDs (skippers, charter, admin).
 * Use this before calling getUserName so mock IDs never round-trip to Supabase.
 */
export const MOCK_USER_NAMES: Record<string, string> = {
  "00000000-0000-0000-0000-000000000001": "Admin",
  "00000000-0000-0000-0000-000000000101": MOCK_CHARTER_NAME,
  ...Object.fromEntries(
    Object.entries(MOCK_SKIPPER_BY_ID).map(([id, m]) => [id, m.name])
  ),
};

const days = (n: number) =>
  new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);

// Bookings the charter@example.com account sees in Manage Bookings
export const mockCharterBookings: BookingRow[] = [
  // Trip 1 – Blue Horizon (one confirmed, one cancelled)
  {
    id: "mock-bkg-001",
    charter_id: CHARTER_ID,
    skipper_id: "00000000-0000-0000-0000-000000000206",
    charter_trip_id: 9001,
    trip_id: null,
    status: "confirmed",
    vessel_name: "Blue Horizon",
    boat_type: "Sailing Yacht",
    boat_length: 42,
    budget: 1100,
    start_date: days(30),
    end_date: days(34),
    starting_marina: "Split (ACI Marina)",
    ending_marina: "Hvar (ACI Marina)",
    guests: 5,
    guest_contact_info: "WhatsApp: +385 91 234 5678\nEmail: daniel.carter27@gmail.com",
    optional_note: "Two children onboard. Prefer calmer waters if possible.",
    expiry_date: null,
    created_at: days(-2),
    updated_at: null,
  },
  {
    id: "mock-bkg-001b",
    charter_id: CHARTER_ID,
    skipper_id: "00000000-0000-0000-0000-000000000203",
    charter_trip_id: 9001,
    trip_id: null,
    status: "cancelled",
    vessel_name: "Blue Horizon",
    boat_type: "Sailing Yacht",
    boat_length: 42,
    budget: 1100,
    start_date: days(30),
    end_date: days(34),
    starting_marina: "Split (ACI Marina)",
    ending_marina: "Hvar (ACI Marina)",
    guests: 5,
    guest_contact_info: "WhatsApp: +44 7700 900587\nEmail: daniel.carter27@gmail.com",
    optional_note: "Two children onboard. Prefer calmer waters if possible.",
    expiry_date: null,
    created_at: days(-2),
    updated_at: null,
  },
  // Trip 2 – Silver Wave (Michael pending, Alexander expired)
  {
    id: "mock-bkg-002",
    charter_id: CHARTER_ID,
    skipper_id: "00000000-0000-0000-0000-000000000202",
    charter_trip_id: 9002,
    trip_id: null,
    status: "pending",
    vessel_name: "Silver Wave",
    boat_type: "Motor Yacht",
    boat_length: 55,
    budget: 1800,
    start_date: days(14),
    end_date: days(16),
    starting_marina: "Dubrovnik (ACI Marina)",
    ending_marina: "Korčula (ACI Marina)",
    guests: 4,
    guest_contact_info: "WhatsApp: +385 98 765 4321\nEmail: emily.harrison03@yahoo.com",
    optional_note: "Anniversary surprise. Please keep it discreet until boarding.",
    expiry_date: new Date(Date.now() + 24 * 3600_000).toISOString(),
    created_at: days(-1),
    updated_at: null,
  },
  {
    id: "mock-bkg-002b",
    charter_id: CHARTER_ID,
    skipper_id: "00000000-0000-0000-0000-000000000204",
    charter_trip_id: 9002,
    trip_id: null,
    status: "pending",
    vessel_name: "Silver Wave",
    boat_type: "Motor Yacht",
    boat_length: 55,
    budget: 1800,
    start_date: days(14),
    end_date: days(16),
    starting_marina: "Dubrovnik (ACI Marina)",
    ending_marina: "Korčula (ACI Marina)",
    guests: 4,
    guest_contact_info: "WhatsApp: +44 7700 900663\nEmail: emily.harrison03@yahoo.com",
    optional_note: "Anniversary surprise. Please keep it discreet until boarding.",
    expiry_date: new Date(Date.now() + 3 * 3600_000).toISOString(),
    created_at: days(-1),
    updated_at: null,
  },
  // Live – Ocean Pearl
  {
    id: "mock-bkg-003",
    charter_id: CHARTER_ID,
    skipper_id: "00000000-0000-0000-0000-000000000205",
    charter_trip_id: null,
    trip_id: null,
    status: "confirmed",
    vessel_name: "Ocean Pearl",
    boat_type: "Catamaran",
    boat_length: 46,
    budget: 1350,
    start_date: days(-1),
    end_date: days(1),
    starting_marina: "Zadar (Marina Zadar)",
    ending_marina: "Biograd (Marina Kornati)",
    guests: 6,
    guest_contact_info: "WhatsApp: +385 99 123 4567\nEmail: mark.turner91@gmail.com",
    optional_note: "Dietary: 1 vegetarian. Prefer sunset anchorage if conditions allow.",
    expiry_date: null,
    created_at: days(-3),
    updated_at: null,
  },
  // Completed – Sea Venture
  {
    id: "mock-bkg-004",
    charter_id: CHARTER_ID,
    skipper_id: "00000000-0000-0000-0000-000000000201",
    charter_trip_id: null,
    trip_id: null,
    status: "confirmed",
    vessel_name: "Sea Venture",
    boat_type: "Motor Yacht",
    boat_length: 48,
    budget: 1400,
    start_date: days(-14),
    end_date: days(-10),
    starting_marina: "Trogir (ACI Marina)",
    ending_marina: "Šibenik (Marina Mandalina)",
    guests: 8,
    guest_contact_info: "WhatsApp: +385 91 987 6543\nEmail: daniel.mitchell82@yahoo.com",
    optional_note: "Please allow time for photos at sunset. Guests onboard by 16:00.",
    expiry_date: null,
    created_at: days(-20),
    updated_at: null,
  },
];

/**
 * Unique mock charter trips derived from mockCharterBookings.
 * Deduped by vessel_name — reuses the same trip data without duplication.
 * Past trips are excluded (same logic as getCharterTrips).
 */
const _mockTripsResult = (() => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const seen = new Set<string>();
  const trips: CharterTrip[] = [];
  const defaults: Record<number, { guest_contact_info: string | null; optional_note: string | null; boat_length: number | null }> = {};
  let id = 9001;
  for (const b of mockCharterBookings) {
    const key = b.vessel_name ?? "";
    if (seen.has(key)) continue;
    if (b.end_date) {
      const [y, m, d] = b.end_date.slice(0, 10).split("-").map(Number);
      if (today > new Date(y, m - 1, d)) continue;
    }
    seen.add(key);
    trips.push({
      id,
      created_at: b.created_at ?? new Date().toISOString(),
      charter_id: b.charter_id ?? CHARTER_ID,
      vessel_name: b.vessel_name ?? null,
      boat_type: b.boat_type ?? null,
      start_date: b.start_date ?? null,
      end_date: b.end_date ?? null,
      start_marina: b.starting_marina ?? null,
      end_marina: b.ending_marina ?? null,
      budget: b.budget ?? null,
      guests: b.guests ?? null,
      description: b.optional_note ?? null,
    });
    defaults[id] = {
      guest_contact_info: b.guest_contact_info ?? null,
      optional_note: b.optional_note ?? null,
      boat_length: b.boat_length ?? null,
    };
    id++;
  }
  return { trips, defaults };
})();

export const mockCharterTrips: CharterTrip[] = _mockTripsResult.trips;

/** Returns contact info / note defaults for a mock trip ID — mirrors getCharterTripBookingDefaults */
export const getMockCharterTripDefaults = (tripId: number) =>
  _mockTripsResult.defaults[tripId] ?? { guest_contact_info: null, optional_note: null, boat_length: null };

// Bookings skipper@example.com sees in their bookings tab
export const mockSkipperBookings: BookingRow[] = [
  {
    id: "mock-skp-001",
    charter_id: "00000000-0000-0000-0000-000000000101",
    skipper_id: SKIPPER_ID,
    charter_trip_id: null,
    trip_id: null,
    status: "pending",
    vessel_name: "Silver Wave",
    boat_type: "Luxury Motor Yacht",
    boat_length: 55,
    budget: 1800,
    start_date: days(14),
    end_date: days(16),
    starting_marina: "Portsmouth Harbour",
    ending_marina: "Cowes Harbour",
    guests: 4,
    guest_contact_info: null,
    optional_note: "Anniversary surprise. Please keep it discreet until boarding.",
    expiry_date: new Date(Date.now() + 5 * 3600_000).toISOString(),
    created_at: days(-1),
    updated_at: null,
  },
  {
    id: "mock-skp-002",
    charter_id: "00000000-0000-0000-0000-000000000101",
    skipper_id: SKIPPER_ID,
    charter_trip_id: null,
    trip_id: null,
    status: "confirmed",
    vessel_name: "Blue Horizon",
    boat_type: "Sailing Yacht",
    boat_length: 42,
    budget: 1100,
    start_date: days(30),
    end_date: days(34),
    starting_marina: "Brighton Marina",
    ending_marina: "Cowes Harbour",
    guests: 5,
    guest_contact_info: "WhatsApp: +44 7700 900587\nEmail: daniel.carter27@gmail.com",
    optional_note: "Two children onboard. Prefer calmer waters if possible.",
    expiry_date: null,
    created_at: days(-2),
    updated_at: null,
  },
];

type MockReview = SkipperReview & { booking_id: string };

const review = (
  buraId: string,
  index: number,
  daysAgo: number,
  rating: number,
  text: string | null,
  charterId: string = CHARTER_ID
): MockReview => ({
  id: `mock-rev-${buraId}-${index}`,
  created_at: new Date(Date.now() - daysAgo * 86_400_000).toISOString(),
  charter_id: charterId,
  rating,
  review: text,
  booking_id: `mock-rev-bkg-${buraId}-${index}`,
});

// Synthetic charter IDs so reviews appear to come from different charters.
const C2 = "00000000-0000-0000-0000-000000000102";
const C3 = "00000000-0000-0000-0000-000000000103";
const C4 = "00000000-0000-0000-0000-000000000104";

export const mockSkipperReviewsByBuraId: Record<string, MockReview[]> = {
  "BURA-2023-001": [
    review("001", 0, 14, 5, "Emily was outstanding — felt completely safe with the kids onboard. The best skipper we've had."),
    review("001", 1, 62, 5, "Phenomenal seamanship and great with the guests. We'll be booking her again next season.", C2),
    review("001", 2, 140, 4, "Smooth charter and she knew every cove. Lost a star only because weather forced us to skip Hvar — her call, and the right one.", C3),
  ],
  "BURA-2023-002": [
    review("002", 0, 22, 5, "Michael made the whole week unforgettable. Sailing skills are top-tier and he's brilliant company.", C2),
    review("002", 1, 95, 4, "Great trip, solid skipper. Cooked a couple of nights too which was a nice surprise."),
  ],
  "BURA-2023-003": [
    review("003", 0, 9, 5, "Sofia is a gem. She handled service, kids and a last-minute dietary change without breaking stride."),
    review("003", 1, 58, 5, "Five stars across the board — the boat was spotless and the guests felt looked after the entire time.", C3),
    review("003", 2, 180, 4, "Lovely week. Comms before the trip could have been a touch faster but everything onboard was perfect.", C2),
  ],
  "BURA-2023-004": [
    review("004", 0, 30, 5, "Alexander's food was better than any restaurant we ate at on shore. Worth booking him for that alone.", C4),
    review("004", 1, 110, 5, "Calm, experienced and the kitchen was a highlight of the trip."),
    review("004", 2, 240, 4, "Excellent chef and a safe pair of hands at the helm. A bit reserved socially but very professional.", C2),
    review("004", 3, 365, 5, "Hands down the best charter food we've ever had. Will request him again.", C3),
  ],
  "BURA-2023-005": [
    review("005", 0, 4, 5, "Luca was tough, hardworking and always smiling. Did the work of two deckhands."),
    review("005", 1, 75, 4, "Great young skipper — keen, polite, knows the Adriatic well.", C2),
  ],
  "BURA-2023-006": [
    review("006", 0, 18, 5, "Ana is the definition of professionalism. Everything ran like clockwork."),
    review("006", 1, 85, 5, "Charter felt effortless from start to finish. She anticipates every guest need.", C2),
    review("006", 2, 200, 5, "Top hostess and skipper. Already rebooked her for next year.", C4),
  ],
  "BURA-2023-007": [
    review("007", 0, 7, 5, "Marco is a legend. Twenty-knot gusts and he didn't blink. Taught us a few things along the way.", C3),
    review("007", 1, 50, 5, "Best skipper we've sailed with in the Med. Worth every euro."),
    review("007", 2, 130, 5, "Outstanding all-round skipper — mechanics, weather, guest handling. Five stars.", C4),
    review("007", 3, 280, 4, "Very experienced but quite no-nonsense, which suited our group. Mileage may vary if you want a more chatty captain.", C2),
  ],
  "BURA-2023-008": [
    review("008", 0, 12, 5, "Elena's desserts are to die for. The pavlova on the last night was unreal.", C2),
    review("008", 1, 68, 5, "Brilliant chef and a calm skipper too. The combination is rare."),
    review("008", 2, 150, 4, "Food was the standout. Routing was fine but nothing adventurous — we'd happily go again with a more specific itinerary.", C3),
  ],
  "BURA-2023-009": [
    review("009", 0, 25, 5, "Thomas is extremely professional. Briefings every morning, immaculate boat, zero drama.", C4),
    review("009", 1, 100, 4, "Engineering background really shows — fixed an issue with the windlass that another skipper would've called shore for."),
  ],
  "BURA-2023-010": [
    review("010", 0, 16, 5, "Best catamaran skipper we've had. Handled the cat in tight marinas like it was a dinghy."),
    review("010", 1, 90, 4, "Easy-going, knowledgeable, and good with French guests. Smokes on deck which wasn't a problem for us but worth knowing.", C3),
  ],
  "BURA-2023-011": [
    review("011", 0, 11, 5, "Antonio taught us more about sailing in a week than the previous five years of charters combined.", C2),
    review("011", 1, 80, 5, "Genuine racing pedigree and it shows. If you want to actually sail, book him.", C4),
    review("011", 2, 220, 5, "Superyacht-level professionalism. Worth the premium."),
  ],
  "BURA-2023-012": [
    review("012", 0, 6, 5, "Luka showed us bays that aren't in any guidebook. Local knowledge made the whole trip."),
    review("012", 1, 70, 4, "Young but solid. Will be a great skipper in a few years — already good now.", C2),
  ],
  "BURA-2023-013": [
    review("013", 0, 20, 5, "The kids absolutely loved Captain Sarah. Patient, fun and very safety-conscious."),
    review("013", 1, 60, 5, "Family-charter specialist and it shows. Made our 6-year-old feel like first mate the whole week.", C3),
    review("013", 2, 165, 5, "Hands-down the most family-friendly skipper we've sailed with.", C2),
  ],
  "BURA-2023-014": [
    review("014", 0, 8, 5, "Carlos made our bachelor party legendary. Knew every spot worth stopping at.", C4),
    review("014", 1, 55, 4, "Great fun, great food. Not the trip if you want quiet — but that wasn't what we booked him for.", C2),
    review("014", 2, 190, 4, "Cooked for ten people every night and never broke a sweat. Solid skipper too."),
  ],
  "BURA-2023-015": [
    review("015", 0, 13, 5, "We felt unbelievably safe with Johan. Old-school sailor in the best possible sense.", C2),
    review("015", 1, 78, 5, "Fourteen years of experience and you can feel it from the moment he steps onboard."),
    review("015", 2, 210, 5, "Quiet, competent, totally unflappable. Will book him whenever he's available.", C3),
  ],
  "BURA-2023-016": [
    review("016", 0, 15, 5, "The most relaxing week of my life. Maria genuinely cares about the guest experience.", C3),
    review("016", 1, 88, 4, "Lovely hostess, good skipper, very calming presence. Itinerary was on the gentler side which suited us perfectly.", C4),
  ],
  "BURA-2023-017": [
    review("017", 0, 5, 5, "Dimitris knows every rock in the Ionian. Twenty years of experience is not a marketing line.", C2),
    review("017", 1, 45, 5, "Booked him on a recommendation and it was the easiest decision of the holiday."),
    review("017", 2, 120, 5, "Master skipper. Period.", C3),
    review("017", 3, 300, 4, "Incredible knowledge of the area. English is functional rather than fluent — worth noting for less experienced guests.", C4),
  ],
};
