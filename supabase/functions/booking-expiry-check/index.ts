import { serve } from "https://deno.land/std@0.200.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const now = new Date();
    const in8Hours = new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString();
    const nowISO = now.toISOString();

    let expiringSent = 0;
    let expiredSent = 0;

    // 1. Find pending bookings expiring within 8 hours that haven't been notified yet
    const bookingFields = "id, skipper_id, charter_id, charter_trip_id, vessel_name, boat_type, boat_length, budget, start_date, end_date, starting_marina, ending_marina, guests, optional_note, guest_contact_info, expiry_date";

    const { data: expiring, error: expiringErr } = await supabase
      .from("bookings")
      .select(bookingFields)
      .eq("status", "pending")
      .eq("expiry_email_status", "none")
      .lte("expiry_date", in8Hours)
      .gt("expiry_date", nowISO);

    if (expiringErr) throw new Error("Expiring query failed: " + expiringErr.message);

    // Send expiring emails to both charter and skipper
    for (const booking of expiring ?? []) {
      // Email to charter
      await supabase.functions.invoke("booking-email", {
        body: {
          type: "expiring",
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
      });

      // Email to skipper
      await supabase.functions.invoke("booking-email", {
        body: {
          type: "expiring_skipper",
          to_id: booking.skipper_id,
          from_id: booking.charter_id,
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
        },
      });

      await supabase
        .from("bookings")
        .update({ expiry_email_status: "expiring_sent" })
        .eq("id", booking.id);

      expiringSent++;
    }

    // 2. Find pending bookings that have expired
    const { data: expired, error: expiredErr } = await supabase
      .from("bookings")
      .select(bookingFields)
      .eq("status", "pending")
      .neq("expiry_email_status", "expired_sent")
      .lte("expiry_date", nowISO);

    if (expiredErr) throw new Error("Expired query failed: " + expiredErr.message);

    // Send expired emails and update status
    for (const booking of expired ?? []) {
      await supabase.functions.invoke("booking-email", {
        body: {
          type: "expired",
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
      });

      await supabase
        .from("bookings")
        .update({ status: "cancelled", expiry_email_status: "expired_sent" })
        .eq("id", booking.id);

      expiredSent++;
    }

    return new Response(
      JSON.stringify({ success: true, expiring_sent: expiringSent, expired_sent: expiredSent }),
      { status: 200, headers: { "Access-Control-Allow-Origin": "*" } }
    );
  } catch (err) {
    console.error("Function error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message || "Unknown error" }), {
      status: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  }
});
