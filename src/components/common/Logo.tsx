
import React from 'react';
import { Anchor } from 'lucide-react';

interface LogoProps {
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ className }) => {
  return <Anchor className={className || "h-6 w-6 text-ocean-600"} />;
};

export default Logo;
