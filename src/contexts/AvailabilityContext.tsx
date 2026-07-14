
import { createContext, useContext, useState, ReactNode } from "react";

interface AvailabilityContextType {
  isEditing: boolean;
  setIsEditing: (value: boolean) => void;
}

const AvailabilityContext = createContext<AvailabilityContextType | undefined>(undefined);

export const AvailabilityProvider = ({ children }: { children: ReactNode }) => {
  const [isEditing, setIsEditing] = useState(false);

  return (
    <AvailabilityContext.Provider value={{ isEditing, setIsEditing }}>
      {children}
    </AvailabilityContext.Provider>
  );
};

export const useAvailability = (): AvailabilityContextType => {
  const context = useContext(AvailabilityContext);
  if (context === undefined) {
    throw new Error("useAvailability must be used within an AvailabilityProvider");
  }
  return context;
};
