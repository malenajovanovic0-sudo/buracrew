import {
    CHARTER_ID,
    CAPTAIN_X_ID,
    CAPTAIN_Y_ID,
    CAPTAIN_Z_ID,
    CAPTAIN_W_ID,
    CAPTAIN_V_ID,
    CAPTAIN_A_ID,
    CAPTAIN_J_ID
} from "./messages/mockData";

export type Booking = {
    id: string;
    trip_id?: string;
    created_at: string;
    expires_at?: string;
    skipper_id: string;
    user_id: string;
    status: "pending" | "confirmed" | "active" | "completed" | "cancelled";
    cancelled_by?: "charter" | "skipper";

    description?: string;

    vessel_name?: string;
    boat_type?: string;
    boat_length?: number; // ft

    budget?: string;
    guests?: number;

    start_date?: string;
    end_date?: string;
    start_marina?: string;
    end_marina?: string;

    guest_contact_info?: string; // hidden from skipper until accepted
    optional_note?: string;
};
export const mockBookings: Booking[] = [
    // Trip 1: Blue Horizon 
    // Skipper Y accepted → Skipper X auto-declined
    {
        id: "bkg-003",
        trip_id: "trip-blue-horizon",
        created_at: new Date().toISOString(),
        skipper_id: CAPTAIN_A_ID,
        user_id: CHARTER_ID,
        status: "confirmed",
        description: "Family leisure charter along the south coast. Flexible itinerary.",
        vessel_name: "Blue Horizon",
        boat_type: "Sailing Yacht",
        boat_length: 42,
        budget: "€1,100",
        start_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() + 34 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Brighton Marina",
        end_marina: "Cowes Harbour",
        guests: 5,
        guest_contact_info: "WhatsApp: +44 7700 900587\nEmail: daniel.carter27@gmail.com",
        optional_note: "Two children onboard. Prefer calmer waters if possible.",
    },
    {
        id: "bkg-003b",
        trip_id: "trip-blue-horizon",
        created_at: new Date().toISOString(),
        skipper_id: CAPTAIN_Z_ID,
        user_id: CHARTER_ID,
        status: "cancelled",
        cancelled_by: "charter",
        description: "Family leisure charter along the south coast. Flexible itinerary.",
        vessel_name: "Blue Horizon",
        boat_type: "Sailing Yacht",
        boat_length: 42,
        budget: "€1,100",
        start_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() + 34 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Brighton Marina",
        end_marina: "Cowes Harbour",
        guests: 5,
        guest_contact_info: "WhatsApp: +44 7700 900587\nEmail: daniel.carter27@gmail.com",
        optional_note: "Two children onboard. Prefer calmer waters if possible.",
    },

    //  Trip 2: Silver Wave 
    //  Both skippers still pending, expires in 5 hours
    {
        id: "bkg-005",
        trip_id: "trip-silver-wave",
        created_at: new Date().toISOString(),
        skipper_id: CAPTAIN_Y_ID,
        user_id: CHARTER_ID,
        status: "pending",
        expires_at: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
        description: "Private anniversary charter with champagne reception and coastal tour.",
        vessel_name: "Silver Wave",
        boat_type: "Luxury Motor Yacht",
        boat_length: 55,
        budget: "€1,800",
        start_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Portsmouth Harbour",
        end_marina: "Cowes Harbour",
        guests: 4,
        guest_contact_info: "WhatsApp: +44 7700 900663\nEmail: emily.harrison03@yahoo.com",
        optional_note: "Anniversary surprise. Please keep it discreet until boarding.",
    },
    {
        id: "bkg-005b",
        trip_id: "trip-silver-wave",
        created_at: new Date().toISOString(),
        skipper_id: CAPTAIN_W_ID,
        user_id: CHARTER_ID,
        status: "pending",
        expires_at: new Date(Date.now() + 5 * 60 * 60 * 1000).toISOString(),
        description: "Private anniversary charter with champagne reception and coastal tour.",
        vessel_name: "Silver Wave",
        boat_type: "Luxury Motor Yacht",
        boat_length: 55,
        budget: "€1,800",
        start_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() + 16 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Portsmouth Harbour",
        end_marina: "Cowes Harbour",
        guests: 4,
        guest_contact_info: "WhatsApp: +44 7700 900663\nEmail: emily.harrison03@yahoo.com",
        optional_note: "Anniversary surprise. Please keep it discreet until boarding.",
    },

    //  Standalone bookings (no competing skippers) 
    {
        id: "bkg-001",
        created_at: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(),
        skipper_id: CAPTAIN_J_ID,
        user_id: CHARTER_ID,
        status: "cancelled",
        cancelled_by: "skipper",
        description: "Corporate hospitality sailing experience for 8 guests during a weekend event.",
        vessel_name: "Sea Venture",
        boat_type: "Motor Yacht",
        boat_length: 45,
        budget: "€1,200",
        start_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Port Solent Marina",
        end_marina: "Ocean Village Marina",
        guests: 8,
        guest_contact_info: "WhatsApp: +44 7700 900321\nEmail: sarah.mitchell14@gmail.com",
        optional_note: "Corporate group. Prefer a quiet anchorage and a flexible schedule.",
    },
    {
        id: "bkg-002",
        created_at: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString(),
        skipper_id: CAPTAIN_X_ID,
        user_id: CHARTER_ID,
        status: "completed",
        description: "Corporate hospitality sailing experience for 8 guests during a weekend event.",
        vessel_name: "Sea Venture",
        boat_type: "Motor Yacht",
        boat_length: 48,
        budget: "€1,400",
        start_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Port Solent Marina",
        end_marina: "Ocean Village Marina",
        guests: 8,
        guest_contact_info: "WhatsApp: +44 7700 900412\nEmail: daniel.mitchell82@yahoo.com",
        optional_note: "Please allow time for photos at sunset. Guests onboard by 16:00.",
    },
    {
        id: "bkg-004",
        created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
        skipper_id: CAPTAIN_V_ID,
        user_id: CHARTER_ID,
        status: "active",
        description: "Short coastal cruise with sunset dining onboard.",
        vessel_name: "Ocean Pearl",
        boat_type: "Catamaran",
        boat_length: 46,
        budget: "€1,350",
        start_date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        end_date: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        start_marina: "Southampton Marina",
        end_marina: "Southampton Marina",
        guests: 6,
        guest_contact_info: "WhatsApp: +44 7700 900245\nEmail: mark.turner91@gmail.com",
        optional_note: "Dietary: 1 vegetarian. Prefer sunset anchorage if conditions allow.",
    },
];