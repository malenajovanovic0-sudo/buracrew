import { Button } from "@/components/ui/button";
import { UserPlus, Ship, Sailboat, ArrowRight } from "lucide-react";
import { UserRole } from "@/contexts/AuthContext";

interface AccountSelectionProps {
  onRoleSelect: (role: UserRole) => void;
  onLearnMore: (roleType: "charter" | "skipper") => void;
}

const C = { blue: "#093C80", ocean: "#3a6399", signal: "#fff27d", graphite: "#2b3537" };

const AccountSelection = ({
  onRoleSelect,
  onLearnMore,
}: AccountSelectionProps) => {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl" style={{ color: C.graphite }}>
          Join BuraCrew
        </h1>
        <p className="mt-3 text-base text-gray-500">
          Choose the account type that best fits you.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Crew card */}
        <div
          className="group flex flex-col rounded-2xl bg-white p-8 transition-all hover:-translate-y-1"
          style={{ border: "1px solid rgba(9,60,128,0.1)", boxShadow: "0 8px 30px -16px rgba(9,60,128,0.3)" }}
        >
          <div
            className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #3a6399 0%, #3a6399 100%)" }}
          >
            <Sailboat className="h-7 w-7 text-white" />
          </div>
          <h2 className="mb-2 text-xl font-bold" style={{ color: C.graphite }}>
            Crew account
          </h2>
          <p className="mb-6 flex-1 text-sm leading-relaxed text-gray-500">
            Join as a skipper or crew member looking for opportunities on vessels
            worldwide. Build a verified profile and find placements that match
            your skills.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              className="h-12 w-full rounded-xl text-base font-bold text-white transition-all hover:scale-[1.01]"
              style={{ background: C.ocean }}
              onClick={() => onRoleSelect("skipper")}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Sign up as crew
            </Button>
            <button
              className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold transition-colors hover:gap-2.5"
              style={{ color: C.ocean }}
              onClick={() => onLearnMore("skipper")}
            >
              Learn more <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Charter card */}
        <div
          className="group flex flex-col rounded-2xl bg-white p-8 transition-all hover:-translate-y-1"
          style={{ border: "1px solid rgba(9,60,128,0.1)", boxShadow: "0 8px 30px -16px rgba(9,60,128,0.3)" }}
        >
          <div
            className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl"
            style={{ background: "linear-gradient(135deg, #093C80 0%, #093c80 100%)" }}
          >
            <Ship className="h-7 w-7 text-white" />
          </div>
          <h2 className="mb-2 text-xl font-bold" style={{ color: C.graphite }}>
            Charter account
          </h2>
          <p className="mb-6 flex-1 text-sm leading-relaxed text-gray-500">
            Register as a charter company to find qualified crew for your boats.
            Post jobs, browse verified profiles, and connect with maritime
            professionals.
          </p>
          <div className="flex flex-col gap-3">
            <Button
              className="h-12 w-full rounded-xl text-base font-bold text-white transition-all hover:scale-[1.01]"
              style={{ background: C.blue }}
              onClick={() => onRoleSelect("charter")}
            >
              <UserPlus className="mr-2 h-4 w-4" />
              Sign up as charter
            </Button>
            <button
              className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold transition-colors hover:gap-2.5"
              style={{ color: C.blue }}
              onClick={() => onLearnMore("charter")}
            >
              Learn more <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSelection;
