import { supabase, supabaseAdmin } from "../client";

export interface SubscriptionRow {
  id: string;
  user_id: string;
  stripe_customer_id: string;
  stripe_subscription_id: string;
  status: string;
  price_id: string;
  source: "stripe" | "manual";
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  canceled_at: string | null;
  created_at: string;
  updated_at: string;
}

export async function getSubscriptionStatus(userId: string): Promise<{
  isPro: boolean;
  subscription: SubscriptionRow | null;
}> {
  const { data, error } = await supabaseAdmin
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .in("status", ["active", "trialing"])
    .maybeSingle();

  if (error) {
    console.error("Error fetching subscription:", error);
    return { isPro: false, subscription: null };
  }

  const sub = data as SubscriptionRow | null;
  const periodValid = sub?.current_period_end
    ? new Date(sub.current_period_end) > new Date()
    : false;

  return { isPro: !!sub && periodValid, subscription: sub };
}

export async function redirectToCheckout(priceId?: string): Promise<void> {
  const { data, error } = await supabase.functions.invoke("create-checkout", {
    body: priceId ? { priceId } : undefined,
  });

  if (error) {
    // Extract the actual error message from the response
    let body: any = null;
    try {
      body = await (error as any).context?.json?.();
    } catch {}
    console.error("[create-checkout] edge function error body:", body);
    throw new Error(body?.error || error.message || "Failed to start checkout");
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  if (data?.url) {
    window.location.href = data.url;
  } else {
    throw new Error("No checkout URL returned");
  }
}

export interface ProPrice {
  id: string;
  amount: number; 
  currency: string;
  interval: string | null;
}

export async function getProPrice(): Promise<ProPrice | null> {
  const { data, error } = await supabase.functions.invoke("get-pro-price");
  if (error || !data || data.error) {
    console.error("[get-pro-price] error:", error || data?.error);
    return null;
  }
  return data as ProPrice;
}

export async function getProQuarterlyPrice(): Promise<ProPrice | null> {
  const { data, error } = await supabase.functions.invoke("get-pro-quarterly-price");
  if (error || !data || data.error) {
    console.error("[get-pro-quarterly-price] error:", error || data?.error);
    return null;
  }
  return data as ProPrice;
}

export function formatProPrice(price: ProPrice): string {
  const amount = (price.amount ?? 0) / 100;
  const formatted = new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: price.currency.toUpperCase(),
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
  return price.interval ? `${formatted}/${price.interval}` : formatted;
}

export async function redirectToCustomerPortal(): Promise<void> {
  const { data, error } = await supabase.functions.invoke("create-portal");

  if (error) {
    throw new Error(error.message || "Failed to open billing portal");
  }

  if (data?.url) {
    window.location.href = data.url;
  } else {
    throw new Error("No portal URL returned");
  }
}
