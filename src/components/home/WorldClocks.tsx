import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Globe } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
interface WorldClock {
  location: string;
  timezone: string;
}
const worldLocations: WorldClock[] = [{
  location: "Pula, Croatia",
  timezone: "Europe/Zagreb"
}, {
  location: "Mykonos, Greece",
  timezone: "Europe/Athens"
}, {
  location: "Istanbul, Turkey",
  timezone: "Europe/Istanbul"
}];
const WorldClocks = () => {
  const [times, setTimes] = useState<Date[]>(worldLocations.map(() => new Date()));
  const isMobile = useIsMobile();
  useEffect(() => {
    const updateClocks = () => {
      const newTimes = worldLocations.map(location => {
        const date = new Date();
        const utcString = date.toLocaleString("en-US", {
          timeZone: location.timezone
        });
        return new Date(utcString);
      });
      setTimes(newTimes);
    };

    // Update immediately
    updateClocks();

    // Then update every second for smooth movement
    const interval = setInterval(updateClocks, 1000);
    return () => clearInterval(interval);
  }, []);
  return <section className="py-10 md:py-12 bg-slate-50">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-8 md:mb-10">
          <div className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-gray-100 text-navy text-sm font-medium mb-3 md:mb-4">
            <Globe className="h-4 w-4 mr-2" />
            Global Presence
          </div>
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-navy mb-3 md:mb-4">
            Serving Crews Worldwide
          </h2>
          <p className="text-base md:text-lg text-navy/70">
            Our platform connects maritime professionals across all major sailing destinations
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 md:gap-6 max-w-4xl mx-auto">
          {worldLocations.map((location, index) => <Card key={location.timezone} className="hover-card border-navy/10 shadow-sm">
              <CardContent className="flex flex-col items-center p-4 md:p-5">
                <h3 className="text-lg font-semibold text-navy mb-3">
                  {location.location}
                </h3>
                <div className="relative w-24 h-24 md:w-28 md:h-28 mx-auto mb-3">
                  <ModernClock time={times[index]} isMobile={isMobile} />
                </div>
                <div className="mt-1 text-center">
                  <span className="text-base font-medium text-navy">
                    {times[index].toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false
                })}
                  </span>
                  <p className="text-xs text-navy/70 mt-1">Today</p>
                </div>
              </CardContent>
            </Card>)}
        </div>
      </div>
    </section>;
};
interface ClockProps {
  time: Date;
  isMobile?: boolean;
}
const ModernClock = ({
  time,
  isMobile
}: ClockProps) => {
  // Calculate hours with decimal precision for smooth movement
  const hours = time.getHours() % 12;
  const minutes = time.getMinutes();
  const seconds = time.getSeconds();

  // Add minute and second positions to hour hand for smoother movement
  const hourDegrees = hours * 30 + minutes * 0.5 + seconds * 0.00833;
  const minuteDegrees = minutes * 6 + seconds * 0.1; // Add seconds component for smooth movement
  const secondDegrees = seconds * 6;
  const fontSize = isMobile ? "text-xs" : "text-xs";
  const dotSize = isMobile ? "w-0.5 h-0.5" : "w-0.5 h-0.5";
  return <div className="w-full h-full rounded-full bg-white border border-navy/10 shadow-md relative">
      {/* Clock face numerals */}
      {[...Array(12)].map((_, i) => {
      const hourNum = i === 0 ? 12 : i;
      const angle = i * 30;
      const radians = (angle - 90) * (Math.PI / 180);
      const x = 50 + 40 * Math.cos(radians);
      const y = 50 + 40 * Math.sin(radians);
      return <div key={i} className={`absolute font-bold text-navy ${fontSize}`} style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -50%)'
      }}>
            {hourNum}
          </div>;
    })}
      
      {/* Hour markers - small dots for non-numeral positions */}
      {[...Array(60)].map((_, i) => {
      if (i % 5 !== 0) {
        // Only draw dots for minutes not on hour positions
        const angle = i * 6;
        const radians = (angle - 90) * (Math.PI / 180);
        const x = 50 + 46 * Math.cos(radians);
        const y = 50 + 46 * Math.sin(radians);
        return <div key={`min-${i}`} className={`absolute bg-navy/30 rounded-full ${dotSize}`} style={{
          left: `${x}%`,
          top: `${y}%`,
          transform: 'translate(-50%, -50%)'
        }} />;
      }
      return null;
    })}
        
      {/* Second hand */}
      <div className="absolute bg-navy rounded-full w-0.5 h-[45%] z-10" style={{
      transformOrigin: 'bottom center',
      transform: `translateX(-50%) rotate(${secondDegrees}deg)`,
      bottom: '50%',
      left: '50%'
    }} />
      
      {/* Minute hand */}
      <div className="absolute bg-black rounded-full w-0.5 h-[40%] z-20" style={{
      transformOrigin: 'bottom center',
      transform: `translateX(-50%) rotate(${minuteDegrees}deg)`,
      bottom: '50%',
      left: '50%'
    }} />
      
      {/* Hour hand */}
      <div className="absolute bg-black rounded-full w-1 h-[28%] z-30" style={{
      transformOrigin: 'bottom center',
      transform: `translateX(-50%) rotate(${hourDegrees}deg)`,
      bottom: '50%',
      left: '50%'
    }} />
      
      {/* Center dot */}
      <div className="absolute w-2 h-2 bg-navy rounded-full z-40" style={{
      top: '50%',
      left: '50%',
      transform: 'translate(-50%, -50%)'
    }} />
    </div>;
};
export default WorldClocks;