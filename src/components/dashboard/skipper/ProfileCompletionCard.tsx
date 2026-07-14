import React, { useState, useEffect } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import {
  checkBasicInfoCompletion,
  checkPersonalInfoCompletion,
  checkProfessionalInfoCompletion,
  checkLicensesCompletion,
  checkAdditionalInfoCompletion,
} from "@/components/profile-setup/editProfileCard";

interface ProfileCompletionCardProps {
  onClickFunc: () => void;
}

const ProfileCompletionCard: React.FC<ProfileCompletionCardProps> = ({ onClickFunc }) => {
  const { user } = useAuth();

  // Calculate completion percentage
  const profileSections = [
    { id: "basic", completed: checkBasicInfoCompletion(user) },
    { id: "personal", completed: checkPersonalInfoCompletion(user) },
    { id: "professional", completed: checkProfessionalInfoCompletion(user) },
    { id: "licenses", completed: checkLicensesCompletion(user) },
    { id: "additional", completed: checkAdditionalInfoCompletion(user) },
  ];

  const completedSections = profileSections.filter(
    (section) => section.completed
  ).length;
  const totalSections = profileSections.length;
  const completionPercentage = Math.round(
    (completedSections / totalSections) * 100
  );

  // Determine status text and color
  const getStatusInfo = () => {
    if (completionPercentage === 100) {
      return {
        text: "Complete",
        bgColor: "bg-green-100",
        textColor: "text-green-800",
      };
    } else if (completionPercentage >= 80) {
      return {
        text: "Nearly Complete",
        bgColor: "bg-green-100",
        textColor: "text-green-800",
      };
    } else if (completionPercentage >= 50) {
      return {
        text: "In Progress",
        bgColor: "bg-yellow-100",
        textColor: "text-yellow-800",
      };
    } else {
      return {
        text: "Getting Started",
        bgColor: "bg-red-100",
        textColor: "text-red-800",
      };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <div
      className="lg:col-span-7 cursor-pointer transition-all duration-200 hover:scale-[1.01]"
      onClick={() => {
        onClickFunc();
      }}
    >
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
        {/* if complete make green else orange*/}
        <div
          className={`border-l-4 bg-white p-6 border-ocean-700`}
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">
                  Profile Completion
                </h3>
                <div className="flex items-center gap-3">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusInfo.bgColor} ${statusInfo.textColor}`}
                  >
                    {statusInfo.text}
                  </span>
                  <span className="text-lg font-bold text-gray-900">
                    {completionPercentage}%
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div className="mb-6">
                <div className="text-sm text-gray-600 mb-2">Progress</div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-300 ${completionPercentage === 100 ? "bg-green-500" : "bg-orange-500"}`}
                    style={{ width: `${completionPercentage}%` }}
                  ></div>
                </div>
              </div>

              {/* Profile Visibility Section */}
              <div className="flex items-center gap-3 text-gray-600">
                <div className="flex items-center gap-2">
                  <Eye size={20} className="text-gray-500" />
                  <span className="text-sm font-medium">
                    Profile Visibility: <br />
                    {completionPercentage === 100
                      ? "Your profile is now visible to charters."
                      : "Your profile is hidden from charters."}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCompletionCard;
