import { supabase, supabaseAdmin } from '@/integrations/supabase/client';
import { batchGetProfilePhotoUrls } from '@/integrations/supabase/util/skipper';

export type GuestForm = {
  id: string;
  name: string;
  public_link_id: string;
  status: boolean;
  created_at: string;
};

export type GuestFormFull = {
  id: string;
  created_at: string;
  user_id: string | null;
  name: string;
  public_link_id: string;
  status: boolean;
  guest_name: string | null;
  guest_email: string | null;
  guest_phone: string | null;
  start_date: string | null;
  end_date: string | null;
  party_size: number | null;
  kids_count: number | null;
  has_pets: boolean | null;
  preferred_languages: string[] | null;
  dietary_restrictions: string[] | null;
  special_requests: string | null;
  trip_purpose: string | null;
  sailing_experience: string | null;
  comfort_level: number | null;
  preferred_activities: string[] | null;
};

export type SearchableCrewMember = {
  id: string;
  name: string;
  role: string;
  avatar: string;
  BURA_ID: string;
  city: string;
  country_of_residence: string;
  years_experience: string;
  skipper_license: string;
  spoken_languages: string[];
  roles: string[];
  vessel_experience: string[];
  work_locations: string[];
  preferences: any;
  professional_bio: string;
  phone_number: string;
  whatsapp_number: string;
  other_certifications: string | string[];
  other_licenses: string | string[];
  available_dates: string[];
  unavailable_dates: string[];
  availability: string;
  crewId: string;
  isPro?: boolean;
};


export async function getCharterInfoById(id: string): Promise<any> {
  try {
    const { data, error } = await supabaseAdmin
      .from('charter_info')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error) {
      if (error.code === 'PGRST116') {
        console.log(`No charter_info record found for user ${id}`);
        return null;
      }

      console.error('Error fetching charter data:', error);
      return null;
    }

    return data;
  } catch (error) {
    console.error('Unexpected error fetching charter info:', error);
    return null;
  }
}

export async function getGuestFormsByUserId(
  userId: string
): Promise<GuestForm[]> {
  try {
    const { data, error } = await supabase
      .from('guest_forms')
      .select('id, name, public_link_id, status, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching guest forms:', error);
      return [];
    }

    return data ?? [];
  } catch (e) {
    console.error('Unexpected error fetching guest forms:', e);
    return [];
  }
}

export async function getGuestFormById(
  formId: string
): Promise<GuestFormFull | null> {
  try {
    const { data, error } = await supabase
      .from('guest_forms')
      .select('*')
      .eq('id', formId)
      .maybeSingle();

    if (error) {
      console.error('Error fetching guest form:', error);
      return null;
    }

    return data ?? null;
  } catch (e) {
    console.error('Unexpected error fetching guest form:', e);
    return null;
  }
}

export async function createGuestForm(
  userId: string,
  name: string
): Promise<GuestForm> {
  const publicLinkId = `form-${Date.now()}`;

  const { data, error } = await supabase
    .from('guest_forms')
    .insert({
      user_id: userId,
      name,
      public_link_id: publicLinkId,
      status: false,
    })
    .select('id, name, public_link_id, status, created_at')
    .single();

  if (error) throw error;
  return data;
}

export async function deleteGuestFormById(id: string): Promise<void> {
  const { error } = await supabase.from('guest_forms').delete().eq('id', id);
  if (error) throw error;
}

export type BookingRow = {
  id: string;
  charter_id: string | null;
  skipper_id: string | null;
  trip_id: string | null;
  charter_trip_id: number | null;
  status: string | null;
  vessel_name: string | null;
  boat_type: string | null;
  boat_length: number | null;
  budget: number | null;
  start_date: string | null;
  end_date: string | null;
  starting_marina: string | null;
  ending_marina: string | null;
  guests: number | null;
  optional_note: string | null;
  guest_contact_info: string | null;
  expiry_date: string | null;
  created_at: string | null;
  updated_at: string | null;
};

// Returns the effective booking status with this skipper, or null if none.
// "completed" is returned if DB status is confirmed but the end date has passed.
export async function getBookingStatusWithSkipper(
  charterId: string,
  skipperId: string
): Promise<'confirmed' | 'completed' | null> {
  const { data, error } = await supabase
    .from("bookings")
    .select("status, end_date")
    .eq("charter_id", charterId)
    .eq("skipper_id", skipperId)
    .in("status", ["confirmed", "completed"])
    .order("created_at", { ascending: false })
    .limit(1);

  if (error || !data?.length) return null;

  const booking = data[0];
  if (booking.status === "completed") return "completed";
  if (booking.status === "confirmed" && booking.end_date) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const end = new Date(booking.end_date.slice(0, 10));
    end.setHours(23, 59, 59, 999);
    if (today > end) return "completed";
  }
  return booking.status as 'confirmed';
}

export async function getCharterBookings(
  charterId: string
): Promise<BookingRow[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('charter_id', charterId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching charter bookings:', error);
    return [];
  }
  return (data ?? []) as BookingRow[];
}

export async function getSkipperBookings(
  skipperId: string
): Promise<BookingRow[]> {
  const { data, error } = await supabase
    .from('bookings')
    .select('*')
    .eq('skipper_id', skipperId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching skipper bookings:', error);
    return [];
  }
  return (data ?? []) as BookingRow[];
}

export async function updateBookingStatus(
  id: string,
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled' | 'declined'
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('bookings')
    .update({ status: status as any, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
  if (['confirmed', 'declined'].includes(status)) {
      const { data: booking } = await supabaseAdmin
        .from('bookings')
        .select('skipper_id, charter_id, charter_trip_id, vessel_name, boat_type, boat_length, budget, start_date, end_date, starting_marina, ending_marina, guests, optional_note, guest_contact_info, expiry_date')
        .eq('id', id)
        .single();

      if (booking) {
        const isAccepted = status === 'confirmed';
        supabase.functions.invoke('booking-email', {
          body: {
            type: isAccepted ? 'accepted' : 'declined',
            to_id: booking.charter_id,
            from_id: booking.skipper_id,
            vessel_name: booking.vessel_name,
            boat_type: booking.boat_type,
            boat_length: booking.boat_length,
            budget: booking.budget,
            start_date: booking.start_date,
            end_date: booking.end_date,
            starting_marina: booking.starting_marina,
            ending_marina: booking.ending_marina,
            guests: booking.guests,
            optional_note: booking.optional_note,
            guest_contact_info: booking.guest_contact_info,
            expiry_date: booking.expiry_date,
            charter_trip_id: booking.charter_trip_id,
          },
        }).catch((err) => console.error(`Booking email (${status}) failed:`, err));
      }
    }
  }

export async function deleteBookingRequest(id: string): Promise<void> {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
}

export type CharterTrip = {
  id: number;
  created_at: string;
  charter_id: string;
  vessel_name: string | null;
  boat_type: string | null;
  start_date: string | null;
  end_date: string | null;
  start_marina: string | null;
  end_marina: string | null;
  budget: number | null;
  guests: number | null;
  description: string | null;
};

export async function getCharterTripBookingDefaults(
  charterTripId: number
): Promise<{ guest_contact_info: string | null; optional_note: string | null; boat_length: number | null }> {
  const { data } = await supabase
    .from('bookings')
    .select('guest_contact_info, optional_note, boat_length')
    .eq('charter_trip_id', charterTripId)
    .limit(1)
    .single();
  return {
    guest_contact_info: data?.guest_contact_info ?? null,
    optional_note: data?.optional_note ?? null,
    boat_length: data?.boat_length ?? null,
  };
}

export async function getCharterTrips(charterId: string): Promise<CharterTrip[]> {
  const { data, error } = await supabase
    .from('charter_trips')
    .select('*, bookings(status)')
    .eq('charter_id', charterId)
    .order('created_at', { ascending: false });

  if (error) return [];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (data ?? []).filter((t: any) => {
    if (t.end_date) {
      const [y, m, d] = t.end_date.slice(0, 10).split('-').map(Number);
      const end = new Date(y, m - 1, d);
      if (today > end) return false;
    }
    return true;
  }) as CharterTrip[];
}

export async function deleteCancelledBookingForTrip(
  charterTripId: number,
  skipperId: string
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('bookings')
    .delete()
    .eq('charter_trip_id', charterTripId)
    .eq('skipper_id', skipperId)
    .eq('status', 'cancelled');
  if (error) console.error('Failed to delete cancelled booking:', error);
}

export async function isSkipperAlreadyBooked(
  charterTripId: number,
  skipperId: string
): Promise<boolean> {
  const { data } = await supabaseAdmin
    .from('bookings')
    .select('id, status, expiry_date')
    .eq('charter_trip_id', charterTripId)
    .eq('skipper_id', skipperId)
    .not('status', 'in', '(cancelled,declined)');

  if (!data?.length) return false;

  // An expired pending request doesn't count, the charter can re-book that skipper
  const now = Date.now();
  return data.some((r: any) => {
    if (r.status === 'pending' && r.expiry_date && new Date(r.expiry_date).getTime() <= now) return false;
    return true;
  });
}

export async function createCharterTrip(data: Omit<CharterTrip, 'id' | 'created_at'>): Promise<CharterTrip> {
  const { data: row, error } = await supabase
    .from('charter_trips')
    .insert(data)
    .select()
    .single();

  if (error) throw error;
  return row as CharterTrip;
}

export async function createBookingRequest(data: {
  charter_id: string;
  skipper_id: string;
  charter_trip_id?: number;
  vessel_name?: string;
  boat_type?: string;
  boat_length?: number;
  budget?: number;
  start_date?: string;
  end_date?: string;
  starting_marina?: string;
  ending_marina?: string;
  guests?: number;
  optional_note?: string;
  guest_contact_info?: string;
  expiry_date?: string;
}): Promise<BookingRow> {
  const { data: row, error } = await supabase
    .from('bookings')
    .insert({ ...data, status: 'pending' })
    .select()
    .single();

  if (error) throw error;
  supabase.functions.invoke('booking-email', {
    body: {
      type: 'received',
      to_id: data.skipper_id,
      from_id: data.charter_id,
      vessel_name: data.vessel_name,
      boat_type: data.boat_type,
      boat_length: data.boat_length,
      budget: data.budget,
      start_date: data.start_date,
      end_date: data.end_date,
      starting_marina: data.starting_marina,
      ending_marina: data.ending_marina,
      guests: data.guests,
      optional_note: data.optional_note,
      guest_contact_info: data.guest_contact_info,
      expiry_date: data.expiry_date,
      charter_trip_id: data.charter_trip_id,
    }
  }).catch((err) => console.error('Booking email (received) failed', err))
  return row as unknown as BookingRow;
}

export async function getSearchableSkippers(): Promise<SearchableCrewMember[]> {
  const { data, error } = await supabase
    .from('users')
    .select('id, name, skipper_info(*)')
    .eq('role', 'skipper');

  if (error) {
    console.error('Error fetching skippers:', error);
    return [];
  }

  const results: SearchableCrewMember[] = [];

  for (const user of data ?? []) {
    const info = Array.isArray(user.skipper_info)
      ? user.skipper_info[0]
      : user.skipper_info;

    if (!info) continue;

    let preferences: any = null;
    if (info.preferences) {
      if (typeof info.preferences === 'string') {
        try {
          preferences = JSON.parse(info.preferences);
        } catch {
          preferences = null;
        }
      } else {
        preferences = info.preferences;
      }
    }

    const prefsComplete =
      preferences &&
      typeof preferences.is_smoker === 'boolean' &&
      typeof preferences.allows_kids === 'boolean' &&
      typeof preferences.allows_pets === 'boolean' &&
      typeof preferences.lgbtq_friendly === 'boolean' &&
      typeof preferences.has_visible_tattoos === 'boolean';

    const isComplete =
      info.city_of_birth && info.country_of_birth && info.passport_id_number &&
      info.street_address && info.city && info.country_of_residence && info.phone_number &&
      info.spoken_languages?.length > 0 && info.education_level && prefsComplete &&
      info.roles?.length > 0 && info.work_locations?.length > 0 && info.years_experience &&
      info.skipper_license && info.vessel_experience?.length > 0 && typeof info.teaching_experience === 'boolean' &&
      info.professional_bio;

    if (!isComplete) continue;

    results.push({
      id: user.id,
      name: user.name ?? 'Unknown',
      role: 'Skipper',
      avatar: '',
      BURA_ID: info.BURA_ID ?? '',
      city: info.city ?? '',
      country_of_residence: info.country_of_residence ?? '',
      years_experience: String(info.years_experience ?? '0'),
      skipper_license: info.skipper_license ?? '',
      spoken_languages: info.spoken_languages ?? [],
      roles: info.roles ?? [],
      vessel_experience: info.vessel_experience ?? [],
      work_locations: info.work_locations ?? [],
      preferences,
      professional_bio: info.professional_bio ?? '',
      phone_number: info.phone_number ?? '',
      whatsapp_number: info.whatsapp_number ?? '',
      other_certifications: info.other_certifications ?? '',
      other_licenses: info.other_licenses ?? '',
      available_dates: info.available_dates ?? [],
      unavailable_dates: info.unavailable_dates ?? [],
      availability: 'Year-round',
      crewId: user.id,
    });
  }

  const photoUrls = await batchGetProfilePhotoUrls(results.map((r) => r.id));
  for (const r of results) {
    if (photoUrls[r.id]) r.avatar = photoUrls[r.id];
  }

  // Batch fetch Pro status for all skippers
  const { data: proSubs } = await supabaseAdmin
    .from("subscriptions")
    .select("user_id, status, current_period_end")
    .in("user_id", results.map((r) => r.id))
    .in("status", ["active", "trialing"]);

  const proUserIds = new Set(
    (proSubs ?? [])
      .filter((s) => s.current_period_end && new Date(s.current_period_end) > new Date())
      .map((s) => s.user_id)
  );

  for (const r of results) {
    r.isPro = proUserIds.has(r.id);
  }

  // Sort Pro skippers first
  results.sort((a, b) => (b.isPro ? 1 : 0) - (a.isPro ? 1 : 0));

  return results;
}

export async function getSkipperByBuraId(buraId: string): Promise<SearchableCrewMember | null> {
  const trimmed = buraId.trim();
  if (!trimmed) return null;

  const { data, error } = await supabaseAdmin
    .from('skipper_info')
    .select('*, users!inner(id, name)')
    .ilike('BURA_ID', trimmed)
    .limit(1)
    .single();

  if (error || !data) return null;

  const user = data.users as any;
  let preferences: any = null;
  if (data.preferences) {
    preferences = typeof data.preferences === 'string'
      ? (() => { try { return JSON.parse(data.preferences as string); } catch { return null; } })()
      : data.preferences;
  }

  const result: SearchableCrewMember = {
    id: user.id,
    name: user.name ?? 'Unknown',
    role: 'Skipper',
    avatar: '',
    BURA_ID: data.BURA_ID ?? '',
    city: data.city ?? '',
    country_of_residence: data.country_of_residence ?? '',
    years_experience: String(data.years_experience ?? '0'),
    skipper_license: data.skipper_license ?? '',
    spoken_languages: data.spoken_languages ?? [],
    roles: data.roles ?? [],
    vessel_experience: data.vessel_experience ?? [],
    work_locations: data.work_locations ?? [],
    preferences,
    professional_bio: data.professional_bio ?? '',
    phone_number: data.phone_number ?? '',
    whatsapp_number: data.whatsapp_number ?? '',
    other_certifications: data.other_certifications ?? '',
    other_licenses: data.other_licenses ?? '',
    available_dates: data.available_dates ?? [],
    unavailable_dates: data.unavailable_dates ?? [],
    availability: 'Year-round',
    crewId: user.id,
  };

  const photoUrls = await batchGetProfilePhotoUrls([user.id]);
  if (photoUrls[user.id]) result.avatar = photoUrls[user.id];

  return result;
}

export async function getSkipperBookingConflicts(
  skipperId: string,
  startDate: string,
  endDate: string
): Promise<boolean> {
  // First, check if any bookings exist for this skipper at all
  const { data: allBookings, error: allErr } = await supabaseAdmin
    .from('bookings')
    .select('id, status, start_date, end_date')
    .eq('skipper_id', skipperId);
  console.log('[booking-conflict] all bookings for skipper:', JSON.stringify(allBookings, null, 2), 'error:', allErr);
  console.log('[booking-conflict] searching overlap: start_date <=', endDate, 'AND end_date >=', startDate);

  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('id')
    .eq('skipper_id', skipperId)
    .in('status', ['pending', 'confirmed'])
    .lte('start_date', endDate)
    .gte('end_date', startDate)
    .limit(1);

  if (error) {
    console.error('Error checking booking conflicts:', error);
    return false;
  }

  console.log('[booking-conflict] overlap result:', data);
  return (data?.length ?? 0) > 0;
}

// Saves the search filters a charter used when looking for skippers for a specific trip.
// This way, if they need to book another skipper for the same trip later, we can
// restore the exact same search automatically.
export async function saveSearchFiltersForTrip(
  charterTripId: number,
  charterId: string,
  filters: Record<string, any>
): Promise<void> {
  const { error } = await supabaseAdmin
    .from('charter_trip_search_filters' as any)
    .upsert(
      { charter_trip_id: charterTripId, charter_id: charterId, filters, updated_at: new Date().toISOString() },
      { onConflict: 'charter_trip_id' }
    );
  if (error) console.error('Error saving search filters:', error);
}

// Retrieves the saved search filters for a trip so we can pre-fill the search form
// when the charter clicks "Find skippers now".
export async function getSearchFiltersForTrip(
  charterTripId: number
): Promise<Record<string, any> | null> {
  const { data, error } = await supabaseAdmin
    .from('charter_trip_search_filters' as any)
    .select('filters')
    .eq('charter_trip_id', charterTripId)
    .maybeSingle();
  if (error) { console.error('Error fetching search filters:', error); return null; }
  return (data as any)?.filters ?? null;
}

// Returns the list of skippers that should be hidden when searching for new skippers
// for the same trip. This includes skippers who are already booked, have a pending
// request, or have declined. Skippers whose request has expired are NOT excluded
// because the charter may want to try them again.
export async function getBookedSkipperIdsForTrip(
  charterTripId: number
): Promise<string[]> {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('skipper_id, status, expiry_date')
    .eq('charter_trip_id', charterTripId)
    .not('status', 'eq', 'cancelled');
  if (error) { console.error('Error fetching booked skippers:', error); return []; }

  const now = Date.now();
  return (data ?? [])
    .filter((r: any) => {
      // If the booking request timed out, the skipper can be booked again, don't hide them
      if (r.status === 'pending' && r.expiry_date && new Date(r.expiry_date).getTime() <= now) {
        return false;
      }
      // Hide everyone else: skippers with active requests, confirmed, completed, or declined
      return true;
    })
    .map((r: any) => r.skipper_id)
    .filter(Boolean) as string[];
}

/** Fetch dismissed_warning_ids for a list of real charter_trip IDs */
export async function getDismissedWarningIds(tripIds: number[]): Promise<Record<number, string[]>> {
  if (tripIds.length === 0) return {};
  const { data, error } = await supabaseAdmin
    .from('charter_trips')
    .select('id, dismissed_warning_ids')
    .in('id', tripIds);
  if (error) { console.error('Error fetching dismissed warnings:', error); return {}; }
  const result: Record<number, string[]> = {};
  for (const row of (data ?? []) as any[]) {
    result[row.id] = (row.dismissed_warning_ids as string[]) ?? [];
  }
  return result;
}

/** Persist merged dismissed booking IDs back to charter_trips */
export async function updateDismissedWarningIds(tripId: number, bookingIds: string[]): Promise<void> {
  const { error } = await supabaseAdmin
    .from('charter_trips')
    .update({ dismissed_warning_ids: bookingIds } as any)
    .eq('id', tripId);
  if (error) console.error('Error updating dismissed warnings:', error);
}

