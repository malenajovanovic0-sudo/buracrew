import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const { email, name, role } = await req.json();

    const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

    await resend.emails.send({
      from: "BuraCrew <info@buracrew.com>",
      to: email,
      subject: "Welcome to Bura Crew – You're In!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
          <p>Hi ${name.split(" ")[0]},</p>

          <p>Welcome aboard and thank you for signing up to Bura Crew!</p>

          <p>You're now part of the first wave of maritime professionals joining a platform built just for you — skippers, hostesses, chefs, and deckhands — working with charter companies across the Mediterranean and beyond.</p>

          <p>Bura Crew is a digital crew platform where you'll be able to:</p>
          <ul>
            <li>Create your professional profile</li>
            <li>Get matched with charter companies based on your experience and preferences</li>
            <li>Track your bookings, availability, and payments all in one place</li>
            <li>Build a digital logbook that proves every mile you've sailed</li>
          </ul>

          <p>Right now, you're on the waitlist, and we'll notify you as soon as the platform is live. Because you signed up early, you'll be among the first to access the system, and you'll receive exclusive perks and benefits once we launch 🚀</p>

          <p>In the meantime, we're working hard to build something that makes your job easier, more professional, and better recognized.</p>

          <p>Feel free to reply if you have any questions or suggestions — we'd love to hear from you.</p>

          <p>Thank you for being part of the crew,<br>
          The Bura Crew Team</p>
        </div>
      `,
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
