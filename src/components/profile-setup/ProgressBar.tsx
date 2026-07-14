import React from "react";

interface ProgressBarProps {
  completionPercentage: number;
  className?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ 
  completionPercentage, 
  className = "" 
}) => {
  // Ensure percentage is between 0 and 100
  const clampedPercentage = Math.min(Math.max(completionPercentage, 0), 100);
  
  return (
    <div className={`w-full ${className}`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-700">
          Profile Completion
        </span>
        <span className="text-sm font-medium text-gray-700">
          {Math.round(clampedPercentage)}%
        </span>
      </div>
      
      <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full transition-all duration-500 ease-out"
          style={{ width: `${clampedPercentage}%` }}
        />
      </div>
      
      {clampedPercentage < 100 && (
        <p className="text-xs text-gray-500 mt-2">
          Continue filling out your profile to increase completion
        </p>
      )}
      
      {clampedPercentage === 100 && (
        <p className="text-xs text-green-600 mt-2 font-medium">
          ✓ Profile complete! Ready to submit
        </p>
      )}
    </div>
  );
};

export default ProgressBar;
