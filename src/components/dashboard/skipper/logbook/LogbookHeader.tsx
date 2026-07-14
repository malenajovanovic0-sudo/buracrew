
import React from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LogbookHeaderProps {
  onNewTrip: () => void;
}

const LogbookHeader = ({ onNewTrip }: LogbookHeaderProps) => {
  return (
    <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 pb-2">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Maritime Logbook</h2>
        <p className="text-muted-foreground mt-1">
          Record and certify your nautical experience and all your sailing adventures
        </p>
      </div>
      
      <button
        onClick={onNewTrip}
        style={{
          background: "linear-gradient(135deg, #1E4F7A 0%, #2D6CA3 100%)",
          color: "#FFFFFF",
          padding: "12px 22px",
          borderRadius: "12px",
          fontWeight: 650,
          fontSize: "15px",
          letterSpacing: "-0.01em",
          boxShadow: "0px 12px 26px rgba(30,79,122,0.22)",
          transition: "all 120ms ease",
          border: "none",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          gap: "8px",
          width: "auto",
        }}
        onMouseEnter={e => {
          const el = e.currentTarget;
          el.style.transform = "translateY(-3px)";
          el.style.boxShadow = "0px 20px 40px rgba(30,79,122,0.35)";
          el.style.filter = "brightness(1.08)";
        }}
        onMouseLeave={e => {
          const el = e.currentTarget;
          el.style.transform = "translateY(0px)";
          el.style.boxShadow = "0px 12px 26px rgba(30,79,122,0.22)";
          el.style.filter = "brightness(1)";
        }}
        onMouseDown={e => {
          const el = e.currentTarget;
          el.style.transform = "translateY(0px)";
          el.style.boxShadow = "0px 8px 18px rgba(30,79,122,0.22)";
        }}
        onMouseUp={e => {
          const el = e.currentTarget;
          el.style.transform = "translateY(-1px)";
          el.style.boxShadow = "0px 16px 34px rgba(30,79,122,0.28)";
        }}
      >
        <Plus size={16} style={{ color: "#FFFFFF", opacity: 0.9 }} />
        Log New Trip
      </button>
    </div>
  );
};

export default LogbookHeader;
