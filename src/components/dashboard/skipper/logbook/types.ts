
export enum VesselType {
  SailingYacht = "Sailing Yacht",
  Catamaran = "Catamaran",
  MotorYacht = "Motor Yacht",
  PowerCatamaran = "Power Catamaran",
  Superyacht = "Superyacht",
  Gulet = "Gulet",
}

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Trip {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  startingMarina: string;
  endingMarina: string;
  vesselType: VesselType;
  vesselName: string;
  vesselLength: number;
  price?: number;
  charterName?: string;
  location?: string;
  totalNauticalMiles?: number;
  totalEngineHours?: number;
  coordinates?: Coordinates;
  isActive?: boolean;
  routes: RouteEntry[];
  user_id?: string;
  booking_id?: string;
  booking?: boolean;
}

export interface RouteEntry {
  id: string;
  tripId: string;
  day: number;
  departurePort: string;
  arrivalPort: string;
  date: Date;
  nauticalMiles: number;
  engineHours: number;
  weather?: string;
  remarks?: string;
}

// Database route type that matches the Supabase routes table
export interface DbRoute {
  id: number;
  trip_id: number;
  start_date: string;
  end_date: string;
  start_port: string;
  end_port: string;
  distance: number;
  engine_hours: number;
  notes?: string;
}

export interface SkipperLocation {
  id: string;
  user_id: string;
  current_marina: string;
  coordinates?: {
    lat: number;
    lng: number;
  };
  last_updated: string;
  next_destination?: string;
  next_arrival_date?: string;
}

// Legacy LogEntry type alias
export type LogEntry = RouteEntry;
