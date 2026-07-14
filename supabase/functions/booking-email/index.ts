import { serve } from "https://deno.land/std@0.200.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

type BookingEmailType = "received" | "accepted" | "declined" | "expiring" | "expiring_skipper" | "expired";

interface BookingEmailPayload {
  type: BookingEmailType;
  to_id: string;
  from_id: string;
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
  charter_trip_id?: number;
}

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
    const {
      type, to_id, from_id,
      vessel_name, boat_type, boat_length, budget,
      start_date, end_date, starting_marina, ending_marina,
      guests, optional_note, guest_contact_info, expiry_date, charter_trip_id,
    } = (await req.json()) as BookingEmailPayload;

    if (!type || !to_id || !from_id) {
      throw new Error("Missing type, to_id, or from_id in request body");
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get recipient's email
    const { data: authTo, error: authError } = await supabase.auth.admin.getUserById(to_id);
    if (authError) throw new Error("Auth lookup failed: " + authError.message);
    const email = authTo?.user?.email;
    if (!email) throw new Error("Recipient email not found");

    // Check email notification preference
    const { data: userTo, error: toError } = await supabase
      .from("users")
      .select("name, email_notifications")
      .eq("id", to_id)
      .single();
    if (toError) throw new Error("UserTo lookup failed: " + toError.message);

    if (!userTo?.email_notifications) {
      return new Response(JSON.stringify({ message: "Email notifications disabled" }), {
        status: 200,
        headers: { "Access-Control-Allow-Origin": "*" },
      });
    }

    // Get sender name
    const { data: userFrom, error: fromError } = await supabase
      .from("users")
      .select("name")
      .eq("id", from_id)
      .single();
    if (fromError) throw new Error("UserFrom lookup failed: " + fromError.message);

    const toName = userTo?.name ?? "there";
    const fromName = userFrom?.name ?? "A BuraCrew user";

    // Format ISO date to DD/MM/YYYY
    const formatDate = (iso: string) => {
      const d = new Date(iso);
      const dd = String(d.getUTCDate()).padStart(2, '0');
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      const yyyy = d.getUTCFullYear();
      return `${dd}/${mo}/${yyyy}`;
    };

    // Build booking detail snippet
    const details: string[] = [];
    details.push(`<strong>Skipper:</strong> ${fromName}`);
    if (vessel_name) details.push(`<strong>Vessel Name:</strong> ${vessel_name}`);
    if (boat_type) details.push(`<strong>Boat Type:</strong> ${boat_type}`);
    if (boat_length) details.push(`<strong>Boat Length:</strong> ${boat_length}m`);
    if (start_date) details.push(`<strong>Start Date:</strong> ${formatDate(start_date)}`);
    if (end_date) details.push(`<strong>End Date:</strong> ${formatDate(end_date)}`);
    if (starting_marina) details.push(`<strong>Starting Marina:</strong> ${starting_marina}`);
    if (ending_marina) details.push(`<strong>Ending Marina:</strong> ${ending_marina}`);
    if (guests) details.push(`<strong>Guests:</strong> ${guests}`);
    if (budget) details.push(`<strong>Budget:</strong> &euro;${budget}`);
    if (optional_note) details.push(`<strong>Note:</strong> ${optional_note}`);
    if (guest_contact_info) details.push(`<strong>Guest Contact:</strong> ${guest_contact_info}`);
    if (expiry_date && ['received', 'expiring', 'expiring_skipper', 'expired'].includes(type)) {
      const d = new Date(expiry_date);
      const hh = String(d.getUTCHours()).padStart(2, '0');
      const mm = String(d.getUTCMinutes()).padStart(2, '0');
      const dd = String(d.getUTCDate()).padStart(2, '0');
      const mo = String(d.getUTCMonth() + 1).padStart(2, '0');
      const yyyy = d.getUTCFullYear();
      details.push(`<strong>Expires:</strong> ${hh}:${mm}  ${dd}/${mo}/${yyyy}`);
    }

    const detailsHtml = details.length
      ? `<div style="margin:12px 0 16px 0; padding:12px 14px; background:#f8fafc; border-left:3px solid #0ea5e9; border-radius:8px;">
          ${details.map((d) => `<div style="font-size:14px; line-height:1.8; color:#0f172a;">${d}</div>`).join("")}
        </div>`
      : "";

    // Template config per type
    const dashboardUrl = "http://localhost:8080/dashboard";
    const crewSearchUrl = charter_trip_id
      ? `http://localhost:8080/dashboard/charter?tab=browse-skippers&tripId=${charter_trip_id}`
      : "http://localhost:8080/dashboard/charter?tab=browse-skippers";

    const templates: Record<
      BookingEmailType,
      { subject: string; heading: string; body: string; cta: string; ctaUrl: string; preheader: string }
    > = {
      received: {
        subject: "New Booking Request on BuraCrew",
        heading: "You've received a booking request",
        body: `<strong>${fromName}</strong> has sent you a booking request. Review the details and respond at your earliest convenience.`,
        cta: "View Request",
        ctaUrl: `${dashboardUrl}/skipper?tab=bookings`,
        preheader: `${fromName} has sent you a booking request on BuraCrew.`,
      },
      accepted: {
        subject: "Booking Request Accepted",
        heading: "Your booking request was accepted",
        body: `Great news! <strong>${fromName}</strong> has accepted your booking request.`,
        cta: "View Booking",
        ctaUrl: `${dashboardUrl}/charter?tab=bookings`,
        preheader: `${fromName} has accepted your booking request.`,
      },
      declined: {
        subject: "Booking Request Declined",
        heading: "Your booking request was declined",
        body: `Unfortunately, <strong>${fromName}</strong> has declined your booking request. You can browse other available skippers and send a new request.`,
        cta: "Find Another Skipper",
        ctaUrl: crewSearchUrl,
        preheader: `${fromName} has declined your booking request.`,
      },
      expiring: {
        subject: "Booking Request Expiring Soon",
        heading: "Your booking request is about to expire",
        body: `Your booking request to <strong>${fromName}</strong> hasn't received a response and will expire soon. Consider booking another skipper to avoid delays.`,
        cta: "Find Another Skipper",
        ctaUrl: crewSearchUrl,
        preheader: "Your booking request is about to expire.",
      },
      expiring_skipper: {
        subject: "Booking Request Expiring Soon",
        heading: "A booking request is about to expire",
        body: `The booking request from <strong>${fromName}</strong> is about to expire. Please respond before it expires.`,
        cta: "View Bookings",
        ctaUrl: `${dashboardUrl}/skipper?tab=bookings`,
        preheader: "A booking request is about to expire — respond now.",
      },
      expired: {
        subject: "Booking Request Expired",
        heading: "Your booking request has expired",
        body: `Your booking request to <strong>${fromName}</strong> has expired without a response. Browse other available skippers and send a new request.`,
        cta: "Find Another Skipper",
        ctaUrl: crewSearchUrl,
        preheader: "Your booking request has expired.",
      },
    };

    const tpl = templates[type];
    if (!tpl) throw new Error(`Unknown booking email type: ${type}`);

    // Signature image
    let signatureSrc = Deno.env.get("SIGNATURE_IMAGE_URL") || "https://example.com/bura-signature.png";
    const signatureB64Raw = (Deno.env.get("SIGNATURE_IMAGE_BASE64") || "").trim();
    const signatureBase64 = signatureB64Raw.includes("base64,")
      ? signatureB64Raw.split("base64,").pop()
      : signatureB64Raw;

    const attachments: any[] = [];
    if (signatureBase64) {
      signatureSrc = "cid:buracrew-signature";
      attachments.push({
        filename: "bura-signature.png",
        content: signatureBase64,
        type: "image/png",
        contentType: "image/png",
        disposition: "inline",
        content_id: "buracrew-signature",
        cid: "buracrew-signature",
      });
    }

    const htmlBody = `<!doctype html>
<html lang="en" style="margin:0;padding:0;">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <meta name="x-apple-disable-message-reformatting" />
    <title>${tpl.subject}</title>
  </head>
  <body style="margin:0; padding:0; background:#f6f8fb; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; color:#0f172a;">
    <!-- Preheader (hidden) -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
      ${tpl.preheader}
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;">
      <tr>
        <td align="center" style="padding:24px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px; background:#ffffff; border-radius:14px; overflow:hidden; border:1px solid #e5e7eb;">
            <!-- Header -->
            <tr>
              <td style="background:#0ea5e9; padding:18px 24px;">
                <div style="font-size:18px; font-weight:700; letter-spacing:.2px; color:#ffffff;">BuraCrew</div>
              </td>
            </tr>

            <!-- Content -->
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 10px 0; font-size:20px; line-height:1.3;">${tpl.heading}</h1>

                <p style="margin:0 0 12px 0; font-size:16px; line-height:1.6; color:#334155;">
                  Hi <strong>${toName}</strong>,
                </p>

                <p style="margin:0 0 12px 0; font-size:16px; line-height:1.6; color:#334155;">
                  ${tpl.body}
                </p>

                ${detailsHtml}

                <!-- CTA -->
                <p style="margin:0 0 10px 0;">
                  <a href="${tpl.ctaUrl}"
                     style="display:inline-block; padding:12px 18px; border-radius:10px; background:#0ea5e9; color:#ffffff; font-weight:600; font-size:15px; text-decoration:none;">
                    ${tpl.cta}
                  </a>
                </p>

                <!-- Link fallback -->
                <p style="margin:0; font-size:13px; color:#64748b;">
                  If the button doesn't work, copy and paste this link into your browser:<br/>
                  <span style="word-break:break-all; color:#0ea5e9;">${tpl.ctaUrl}</span>
                </p>

                <p style="margin:16px 0 0 0; font-size:16px; line-height:1.6; color:#334155;">
                  Stay connected and keep your profile active — opportunities move fast!
                </p>

                <hr style="border:none;border-top:1px solid #e5e7eb; margin:24px 0;" />

                <!-- Signature -->
                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border-collapse:collapse;">
                  <tr>
                    <td style="padding:0 0 6px 0;">
                      <div style="font-size:22px; font-weight:800; color:#0f172a;">Bura Crew</div>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:8px 0 16px 0;">
                      <img src="${signatureSrc}" alt="Bura Crew" style="width:200px; max-width:100%; height:auto; display:block; border:0;" />
                    </td>
                  </tr>
                  <tr><td style="padding:0 0 6px 0; font-size:15px; color:#0f172a;"><a href="tel:+447562265755" style="color:#0f172a; text-decoration:none;">+44 7562265755</a></td></tr>
                  <tr><td style="padding:0 0 10px 0; font-size:15px; color:#0f172a;">Manchester, UK</td></tr>
                  <tr><td style="padding:0 0 10px 0;"><a href="https://buracrew.com" style="font-size:15px; color:#1d4ed8; text-decoration:underline;">https://buracrew.com</a></td></tr>
                  <tr><td style="padding:6px 0 0 0; font-size:15px; color:#0f172a;">Email: <a href="mailto:office@buracrew.com" style="color:#1d4ed8; text-decoration:underline;">office@buracrew.com</a></td></tr>
                  <tr><td style="padding:6px 0 0 0; font-size:15px; color:#0f172a;">Instagram: <a href="https://instagram.com/buracrew" style="color:#1d4ed8; text-decoration:underline;">@buracrew</a></td></tr>
                  <tr><td style="padding:6px 0 0 0; font-size:15px; color:#0f172a;">LinkedIn: <a href="https://www.linkedin.com/company/bura-crew" style="color:#1d4ed8; text-decoration:underline;">Bura Crew</a></td></tr>
                </table>
              </td>
            </tr>
          </table>

          <div style="max-width:640px; margin-top:12px; font-size:11px; line-height:1.6; color:#94a3b8;">
            &copy; ${new Date().getFullYear()} BuraCrew. All rights reserved.
          </div>
        </td>
      </tr>
    </table>
  </body>
</html>`;

    // Send email
    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));
    const result = await resend.emails.send({
      from: "BuraCrew <info@office.buracrew.com>",
      to: email,
      subject: tpl.subject,
      html: htmlBody,
      attachments,
    });

    if (result.error) {
      throw new Error("Resend error: " + result.error.message);
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  } catch (err) {
    console.error("Function error:", err);
    return new Response(JSON.stringify({ error: (err as Error).message || "Unknown error" }), {
      status: 500,
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  }
});
