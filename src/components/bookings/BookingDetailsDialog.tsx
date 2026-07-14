
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { getCharterInfoById } from "@/integrations/supabase/util/charter";
import { getSkipperInfoById } from "@/integrations/supabase/util/skipper";
import { MOCK_SKIPPER_BY_ID, MOCK_CHARTER_BURA_ID } from "@/components/dashboard/mockDemoBookings";
import { CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";

function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;

  return date.toLocaleDateString("en-GB", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}

const statusBadge: Record<string, { label: string; bg: string; text: string }> = {
  pending: { label: "Pending", bg: "bg-yellow-500/10", text: "text-yellow-600" },
  confirmed: { label: "Accepted", bg: "bg-green-500/10", text: "text-green-600" },
  active: { label: "Active", bg: "bg-green-500/10", text: "text-green-600" },
  completed: { label: "Completed", bg: "bg-blue-500/10", text: "text-blue-600" },
  cancelled: { label: "Cancelled", bg: "bg-red-500/10", text: "text-red-600" },
  declined: { label: "Declined", bg: "bg-red-500/10", text: "text-red-600" },
  expired: { label: "Expired", bg: "bg-red-500/10", text: "text-red-600" },
};

interface BookingDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: any | null;
  onClose: () => void;
  isCharter?: boolean;
}

export const BookingDetailsDialog = ({ open, onOpenChange, booking, onClose, isCharter = false }: BookingDetailsDialogProps) => {
  const [charterBuraId, setCharterBuraId] = useState<string>("—");
  const [skipperBuraId, setSkipperBuraId] = useState<string>("—");

  useEffect(() => {
    if (!booking) return;
    setCharterBuraId("—");
    setSkipperBuraId("—");

    const isMock = String(booking.id ?? "").startsWith("mock-");
    const charterId = booking.charter_id || booking.user_id;
    const skipperId = booking.skipper_id;

    if (isMock) {
      setCharterBuraId(MOCK_CHARTER_BURA_ID);
      if (skipperId && MOCK_SKIPPER_BY_ID[skipperId]) {
        setSkipperBuraId(MOCK_SKIPPER_BY_ID[skipperId].BURA_ID);
      }
      return;
    }

    if (charterId) {
      getCharterInfoById(charterId).then((info) => setCharterBuraId(info?.BURA_ID ?? "—"));
    }
    if (skipperId) {
      getSkipperInfoById(skipperId).then((info) => setSkipperBuraId(info?.BURA_ID ?? "—"));
    }
  }, [booking?.charter_id, booking?.user_id, booking?.skipper_id]);

  if (!booking) return null;

  const vesselName = booking.vesselName || booking.vessel_name || "—";
  const boatType = booking.boatType || booking.boat_type || "—";
  const boatLength = String(booking.boat_length ?? booking.vesselLength ?? booking.boatLength ?? "—");
  const budget = booking.compensation != null
    ? `€${Number(booking.compensation).toLocaleString()}`
    : booking.budget != null
      ? `€${Number(booking.budget).toLocaleString()}`
      : "—";
  const guests = String(booking.guests ?? "—");
  const startDate = formatDate(booking.start_date ?? booking.dateStart);
  const endDate = formatDate(booking.end_date ?? booking.dateEnd);
  const startingMarina = booking.starting_marina || booking.startMarina || booking.start_marina || booking.location || "—";
  const endingMarina = booking.ending_marina || booking.endMarina || booking.end_marina || "—";
  const optionalNote = booking.optional_note ?? booking.optionalNote ?? booking.note ?? "";
  const guestContactInfo = booking.guest_contact_info ?? booking.guestContactInfo ?? "";
  const status = booking.status ?? "unknown";
  const skipperCanSeeContact = ["confirmed", "active", "completed"].includes(status);

  const badge = statusBadge[status] ?? { label: status, bg: "bg-zinc-100", text: "text-zinc-500" };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[680px] max-h-[88vh] flex flex-col p-0 gap-0 rounded-[20px] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.12)] border border-border/40 overflow-hidden bg-background">
        {/* Header */}
        <div className="px-8 pt-7 pb-5 flex items-start justify-between">
          <DialogHeader className="space-y-1">
            <DialogTitle className="text-[27px] font-bold tracking-[-0.03em] text-[#0B1F35] leading-tight">
              Booking Details
            </DialogTitle>
            <p className="text-[13px] text-muted-foreground font-normal">
              Review booking information
            </p>
          </DialogHeader>

          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full ${badge.bg} ${badge.text} text-[12px] font-semibold`}>
            {["confirmed", "completed", "active"].includes(status) && (
              <CheckCircle2 className="h-3 w-3" />
            )}
            {badge.label}
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto flex-1 px-8 pb-7 space-y-6">

          {/* Section 1 – IDs */}
          <section className="rounded-xl border border-border/60 p-5">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              <Field label="Charter ID" value={charterBuraId} />
              <Field label="Skipper ID" value={skipperBuraId} />
            </div>
          </section>

          {/* Section 2 – Booking info */}
          <section className="rounded-xl border border-border/60 p-5">
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              <Field label="Vessel name" value={vesselName} />
              <Field label="Boat type" value={boatType} />
              <Field label="Boat length (ft)" value={boatLength} />
              <Field label="Budget" value={budget} bold />
              <Field label="Number of guests" value={guests} />
              <Field label="Start date" value={startDate} />
              <Field label="End date" value={endDate} />
              <Field label="Starting marina" value={startingMarina} />
              <Field label="Ending marina" value={endingMarina} />
            </div>
          </section>

          {/* Section 3 – Notes */}
          {(optionalNote || guestContactInfo) && (
            <section className="rounded-xl border border-border/60 p-5">
              <div className="grid grid-cols-1 gap-y-4">
                {guestContactInfo && guestContactInfo !== "—" && (
                  <div>
                    <FieldLabel>Guest contact info</FieldLabel>
                    {isCharter || skipperCanSeeContact ? (
                      <p className="text-[16px] leading-snug text-[#0B1F35] mt-1 font-semibold whitespace-pre-wrap">{guestContactInfo}</p>
                    ) : (
                      <p className="text-[13px] text-muted-foreground mt-1">
                        Available once you accept the request.
                      </p>
                    )}
                  </div>
                )}
                {optionalNote && optionalNote !== "—" && (
                  <Field label="Optional note" value={optionalNote} />
                )}      
              </div>
            </section>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-4 flex justify-end border-t border-border/40">
          <Button onClick={onClose} className="rounded-xl px-6">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const FieldLabel = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[12px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
    {children}
  </span>
);

const Field = ({ label, value, bold }: { label: string; value: string; bold?: boolean }) => (
  <div>
    <FieldLabel>{label}</FieldLabel>
    <p className={`text-[16px] leading-snug text-[#0B1F35] mt-1 ${bold ? "font-bold" : "font-semibold"}`}>
      {value}
    </p>
  </div>
);
