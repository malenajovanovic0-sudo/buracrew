import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/types";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { getSkipperMonthlyStats } from "@/integrations/supabase/util/skipper";
import { getSubscriptionStatus } from "@/integrations/supabase/util/subscription";
import { Link } from "react-router-dom";

interface WelcomeHeaderProps {
  user: User;
}

const WelcomeHeader = ({ user }: WelcomeHeaderProps) => {
  const firstName = user.name.split(" ")[0];

  const [isPro, setIsPro] = useState(false);
  const [requestsThisMonth, setRequestsThisMonth] = useState(0);
  const [earnedThisMonth, setEarnedThisMonth] = useState(0);

  useEffect(() => {
    if (!user?.id) return;
    let cancelled = false;
    getSubscriptionStatus(user.id).then((s) => { if (!cancelled) setIsPro(s.isPro); });
    getSkipperMonthlyStats(user.id).then((s) => {
      if (!cancelled) {
        setRequestsThisMonth(s.requestsThisMonth);
        setEarnedThisMonth(s.earnedThisMonth);
      }
    });
    return () => { cancelled = true; };
  }, [user?.id]);

  useEffect(() => {
    // console.log("WelcomeHeader rendering with user:", user);
  }, [user]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Welcome back, {firstName}!
          </h2>
          <p className="text-muted-foreground">
            Here's what's happening with your bookings and availability on
            BuraCrew.
          </p>
        </div>
        <Avatar className="h-12 w-12">
          <AvatarImage src={user.avatar} alt={user.name} />
          <AvatarFallback>
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Pro status banner — sits right below subtitle, only shown when subscribed */}
      {isPro && (
        <div style={{
          background: "#FFFFFF",
          border: "1px solid #E2EAF4",
          borderLeft: "4px solid #C9A84C",
          borderRadius: "12px",
          padding: "14px 20px",
          display: "flex",
          alignItems: "center",
          gap: "16px",
          flexWrap: "wrap",
          boxShadow: "0px 2px 8px rgba(11,31,53,0.06)",
        }}>
          {/* Pro pill */}
          <span style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "5px",
            background: "#FFF3CC",
            border: "1px solid #E8C84A",
            borderRadius: "20px",
            padding: "4px 12px",
            fontSize: "12px",
            fontWeight: 800,
            color: "#A07A10",
            flexShrink: 0,
          }}>
            <Star style={{ width: "11px", height: "11px", fill: "#C9A84C", color: "#C9A84C" }} />
            Pro
          </span>

          {/* Description */}
          <span style={{ fontSize: "14px", fontWeight: 500, color: "#0B1F35", flex: 1, minWidth: "180px" }}>
            <span style={{ fontWeight: 700 }}>Priority placement active</span>
            {user?.work_locations?.length > 0
              ? ` — you're ranked #1 in ${user.work_locations.slice(0, 2).join(" & ")}`
              : " — your profile is boosted in search results"}
          </span>

          {/* Right side stats + manage */}
          <div style={{ display: "flex", alignItems: "center", gap: "24px", flexShrink: 0, marginLeft: "auto" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "18px", fontWeight: 800, color: "#0B1F35", lineHeight: 1 }}>{requestsThisMonth}</div>
              <div style={{ fontSize: "11px", color: "#5D738A", marginTop: "2px" }}>requests this month</div>
            </div>
            <div style={{ width: "1px", height: "32px", background: "#E2EAF4" }} />
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "18px", fontWeight: 800, color: "#0B1F35", lineHeight: 1 }}>€{earnedThisMonth.toLocaleString()}</div>
              <div style={{ fontSize: "11px", color: "#5D738A", marginTop: "2px" }}>earned this month</div>
            </div>
            <div style={{ width: "1px", height: "32px", background: "#E2EAF4" }} />
            <Link
              to="/dashboard/settings"
              style={{
                fontSize: "13px",
                fontWeight: 600,
                color: "#1E4F7A",
                textDecoration: "none",
                whiteSpace: "nowrap",
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#C9A84C"; }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.color = "#1E4F7A"; }}
            >
              Manage →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default WelcomeHeader;