// Define trip-related types

export interface Trip {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
  startingMarina: string;
  endingMarina: string;
  vesselType: string;
  vesselName: string;
  vesselLength: number;
  routes: Route[];
  bookingId?: string;
  charterName?: string;
  location?: string;
  price?: number;
}

export interface Route {
  id: string;
  name: string;
  start: string;
  end: string;
  distance: number;
  date: Date;
}

export interface TripDetails {
  id: string;
  vessel_name: string;
  vessel_type?: string;
  start_date?: string;
  end_date?: string;
  location?: string;
}
