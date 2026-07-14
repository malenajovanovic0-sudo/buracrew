import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";
import Stripe from "https://esm.sh/stripe@14?target=deno";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};



serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    // Read optional priceId from body. Validated against an allowlist below —
    // never trust the client value blindly.
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const requestedPriceId: string | undefined = body?.priceId;

    const allowedPriceIds = [
      Deno.env.get("STRIPE_PRO_PRICE_ID"),
      Deno.env.get("STRIPE_PRO_QUARTERLY_PRICE_ID"),
    ].filter(Boolean) as string[];

    const priceId =
      requestedPriceId && allowedPriceIds.includes(requestedPriceId)
        ? requestedPriceId
        : Deno.env.get("STRIPE_PRO_PRICE_ID")!;

    // Verify the Supabase JWT and extract user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing authorization" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const token = authHeader.replace("Bearer ", "");
    const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY")!, {
      apiVersion: "2023-10-16",
    });

    // Look up or create Stripe customer
    let stripeCustomerId: string;
    const { data: existingCustomer } = await supabaseAdmin
      .from("stripe_customers")
      .select("stripe_customer_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (existingCustomer) {
      stripeCustomerId = existingCustomer.stripe_customer_id;
    } else {
      const customer = await stripe.customers.create({
        email: user.email,
        metadata: { supabase_user_id: user.id },
      });
      stripeCustomerId = customer.id;

      await supabaseAdmin.from("stripe_customers").insert({
        user_id: user.id,
        stripe_customer_id: stripeCustomerId,
      });
    }

    // Guard: check Stripe directly for active subscriptions
    const activeStripeSubs = await stripe.subscriptions.list({
      customer: stripeCustomerId,
      status: "active",
      limit: 1,
    });

    if (activeStripeSubs.data.length > 0) {
      return new Response(
        JSON.stringify({ error: "Already subscribed" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Create Stripe Checkout Session
    const siteUrl =
      req.headers.get("origin") ??
      Deno.env.get("SITE_URL") ??
      "http://localhost:8080";
    const session = await stripe.checkout.sessions.create({
      customer: stripeCustomerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      success_url: `${siteUrl}/dashboard/settings?checkout=success`,
      cancel_url: `${siteUrl}/dashboard/settings?checkout=cancelled`,
      subscription_data: {
        metadata: { supabase_user_id: user.id },
      },
      allow_promotion_codes: true,
    });

    return new Response(JSON.stringify({ url: session.url }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const err = error as Error;
    console.error("[create-checkout] error:", err.message, err.stack);
    return new Response(
      JSON.stringify({
        error: err.message,
        name: err.name,
        hasStripeKey: !!Deno.env.get("STRIPE_SECRET_KEY"),
        hasPriceId: !!Deno.env.get("STRIPE_PRO_PRICE_ID"),
        hasSiteUrl: !!Deno.env.get("SITE_URL"),
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
