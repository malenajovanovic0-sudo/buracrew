import { VesselType, type Trip, type RouteEntry } from "@/components/dashboard/skipper/logbook/types";
import { mockCrewResults, type CrewMember } from "./crew-search/mockData";

const MED_MARINAS = [
  "Split (ACI Marina)",
  "Hvar (ACI Marina)",
  "Dubrovnik (ACI Marina)",
  "Korčula (ACI Marina)",
  "Vis Town",
  "Trogir (ACI Marina)",
  "Šibenik (Marina Mandalina)",
  "Zadar (Marina Zadar)",
  "Pula (ACI Marina)",
  "Mali Lošinj",
  "Biograd (Marina Kornati)",
  "Rovinj (ACI Marina)",
  "Cavtat",
  "Corfu (Gouvia Marina)",
  "Kefalonia (Argostoli)",
  "Lefkas Marina",
];

const VESSEL_NAMES = [
  "Sea Breeze",
  "Adriatic Pearl",
  "Blue Horizon",
  "Stella Maris",
  "Wind Dancer",
  "Halcyon",
  "Mistral",
  "Aurora",
  "Odyssey",
  "Bora",
  "Maestro",
  "Tramontana",
  "Calypso",
  "Nautilus",
  "Poseidon",
  "Anemos",
];

const WEATHERS = [
  "Sunny, 12kt NW",
  "Light winds, calm seas",
  "20kt SW, choppy",
  "Overcast, 10kt N",
  "Clear, 15kt NE",
  "Bora gusts to 25kt",
  "Sunny, building afternoon thermals",
];

const REMARKS = [
  "Smooth crossing. Anchored in the bay for lunch.",
  "Engine used through narrow channel. Light winds in afternoon.",
  "Beautiful sail. Guests very happy with the sunset anchorage.",
  "Slight swell on departure, settled by midday.",
  "Long day under sail. Some motor toward the end. Calm overnight.",
  "Quick reef tied in around midday. Otherwise uneventful.",
  "Stopped for swim break. Light wind, mostly motoring.",
];

const vesselTypeFromExperience = (exp?: string[]): VesselType => {
  const first = (exp?.[0] || "").toLowerCase();
  if (first.includes("catamaran")) return VesselType.Catamaran;
  if (first.includes("gulet")) return VesselType.Gulet;
  if (first.includes("superyacht")) return VesselType.Superyacht;
  if (first.includes("motor")) return VesselType.MotorYacht;
  return VesselType.SailingYacht;
};

const pick = <T,>(arr: T[], seed: number): T => arr[((seed % arr.length) + arr.length) % arr.length];

const buildMockTripsForSkipper = (crew: CrewMember): Trip[] => {
  const yearsExp = parseInt(crew.years_experience || "0", 10);
  const tripCount = Math.min(4, Math.max(2, Math.floor(yearsExp / 4)));
  const seedBase = Number(crew.id) || 0;
  const trips: Trip[] = [];

  for (let t = 0; t < tripCount; t++) {
    const daysAgo = 30 + t * 90;
    const tripDuration = 5 + (t % 3);
    const start = new Date(Date.now() - daysAgo * 86_400_000);
    const end = new Date(start.getTime() + (tripDuration - 1) * 86_400_000);

    const startMarina = pick(MED_MARINAS, seedBase + t);
    const endMarina = pick(MED_MARINAS, seedBase + t + 3);
    const vesselName = pick(VESSEL_NAMES, seedBase + t * 2);
    const tripId = `mock-trip-${crew.id}-${t}`;

    const routes: RouteEntry[] = [];
    let currentPort = startMarina;
    let totalMiles = 0;
    let totalHours = 0;

    for (let r = 0; r < tripDuration; r++) {
      const nextPort =
        r === tripDuration - 1
          ? endMarina
          : pick(MED_MARINAS, seedBase + t + r + 1);
      const miles = 25 + ((seedBase + t + r) * 7) % 35;
      const hours = 2 + ((r + t) % 4);

      routes.push({
        id: `mock-route-${crew.id}-${t}-${r}`,
        tripId,
        day: r + 1,
        departurePort: currentPort,
        arrivalPort: nextPort,
        date: new Date(start.getTime() + r * 86_400_000),
        nauticalMiles: miles,
        engineHours: hours,
        weather: pick(WEATHERS, seedBase + t + r),
        remarks: pick(REMARKS, seedBase + t + r),
      });

      currentPort = nextPort;
      totalMiles += miles;
      totalHours += hours;
    }

    trips.push({
      id: tripId,
      name: `${vesselName} — ${startMarina.split(" ")[0]} to ${endMarina.split(" ")[0]}`,
      startDate: start,
      endDate: end,
      startingMarina: startMarina,
      endingMarina: endMarina,
      vesselType: vesselTypeFromExperience(crew.vessel_experience),
      vesselName,
      vesselLength: 38 + (seedBase % 4) * 4,
      routes,
      totalNauticalMiles: totalMiles,
      totalEngineHours: totalHours,
      booking: false,
    });
  }

  return trips;
};

export const mockSkipperTripsById: Record<string, Trip[]> = Object.fromEntries(
  mockCrewResults.map((crew) => [String(crew.id), buildMockTripsForSkipper(crew)])
);

export const isMockSkipperId = (id: string | undefined): boolean =>
  !!id && id in mockSkipperTripsById;
