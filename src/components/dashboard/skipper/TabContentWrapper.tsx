
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ReactNode } from "react";

interface TabContentWrapperProps {
  title: string;
  description: string;
  children: ReactNode;
  alternateTitle?: string;
  alternateDescription?: string;
  isAlternateView?: boolean;
  hideHeader?: boolean;
}

const TabContentWrapper = ({ 
  title, 
  description, 
  children,
  alternateTitle,
  alternateDescription,
  isAlternateView = false,
  hideHeader = false
}: TabContentWrapperProps) => {
  return (
    <Card className="rounded-xl overflow-hidden">
      {!hideHeader && (
        <CardHeader className="pt-8">
          <CardTitle>{isAlternateView && alternateTitle ? alternateTitle : title}</CardTitle>
          <CardDescription>
            {isAlternateView && alternateDescription ? alternateDescription : description}
          </CardDescription>
        </CardHeader>
      )}
      <CardContent>{children}</CardContent>
    </Card>
  );
};

export default TabContentWrapper;
