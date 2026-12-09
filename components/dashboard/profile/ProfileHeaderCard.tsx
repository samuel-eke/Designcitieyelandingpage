"use client";

import React from "react";
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  Copy,
  RefreshCw,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type { CitizenDependentDto, CitizenProfileDto } from "@/lib/types/profile";
import {
  formatCitizenFullName,
  formatLocationDisplay,
  formatStatusLabel,
} from "@/lib/services/citizenProfileService";
import { getInitials } from "@/lib/utils/profileUtils";
import { DependentContextSwitcher } from "./DependentContextSwitcher";

interface ProfileHeaderCardProps {
  profile: CitizenProfileDto;
  avatarImage: string | null;
  avatarInitials: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  isRefreshing: boolean;
  onRefresh: () => void;
  dependentsCount?: number;
  dependents?: CitizenDependentDto[];
  activeDependent?: CitizenDependentDto | null;
  onSelectDependent?: (dependent: CitizenDependentDto | null) => void;
}

export function ProfileHeaderCard({
  profile,
  avatarImage,
  avatarInitials,
  fileInputRef,
  isRefreshing,
  onRefresh,
  dependentsCount = 0,
  dependents = [],
  activeDependent = null,
  onSelectDependent,
}: ProfileHeaderCardProps) {
  const isManagingDependent = activeDependent !== null;
  const displayName = activeDependent
    ? activeDependent.fullName
    : formatCitizenFullName(profile);
  const displayCode = activeDependent
    ? activeDependent.citizenCode
    : profile.citizenCode;
  const displayAge = activeDependent ? activeDependent.age : profile.age;
  const displayGender = activeDependent ? activeDependent.gender : profile.gender;
  const displayInitials = activeDependent
    ? getInitials(activeDependent.fullName, "MN")
    : avatarInitials;

  const location = formatLocationDisplay(profile);
  const employmentLabel = isManagingDependent || profile.isMinor
    ? activeDependent?.currentClass
      ? activeDependent.currentClass.replace(/_/g, " ")
      : profile.currentClass
        ? profile.currentClass.replace(/_/g, " ")
        : "Minor Scholar"
    : formatStatusLabel(profile.currentEmploymentStatus, "Adult Citizen");

  const handleCopyCode = () => {
    if (!displayCode) return;
    navigator.clipboard.writeText(displayCode).then(() => {
      toast.success("Citizen Code copied to clipboard!");
    });
  };

  return (
    <div className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm">
      {/* Subtle emerald/amber top accent strip */}
      <div
        className={`h-2 bg-gradient-to-r ${
          isManagingDependent
            ? "from-amber-600 via-emerald-700 to-green-800"
            : "from-green-800 via-green-700 to-emerald-600"
        }`}
      />

      {/* Parent-Managing-Dependent context strip */}
      {isManagingDependent && activeDependent && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-2.5 bg-amber-50/90 border-b border-amber-200 text-xs">
          <div className="flex items-center gap-2 text-amber-950 font-semibold">
            <Users className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              Managing Dependent: <strong>{activeDependent.fullName}</strong> (Age{" "}
              {activeDependent.age})
            </span>
          </div>
          {onSelectDependent && (
            <button
              type="button"
              onClick={() => onSelectDependent(null)}
              className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 hover:text-green-800 underline underline-offset-2 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to My Account
            </button>
          )}
        </div>
      )}

      <div className="p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-center gap-5">
          {/* Avatar */}
          <div className="relative shrink-0 self-start md:self-center">
            <div
              className={`w-16 h-16 md:w-20 md:h-20 rounded-2xl text-white flex items-center justify-center font-serif text-2xl font-bold shadow-md overflow-hidden border-2 border-white ring-2 ${
                isManagingDependent
                  ? "bg-amber-600 ring-amber-500/20"
                  : "bg-green-800 ring-green-700/15"
              }`}
            >
              {!isManagingDependent && avatarImage ? (
                <img
                  src={avatarImage}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                displayInitials
              )}
            </div>
            {!isManagingDependent && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1.5 -right-1.5 bg-green-700 hover:bg-green-800 text-white rounded-xl p-1.5 shadow-sm border-2 border-white cursor-pointer transition-transform hover:scale-105"
                title="Update profile photo"
                aria-label="Update profile photo"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Identity summary */}
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl md:text-2xl font-serif font-bold text-stone-900 tracking-tight truncate">
                {displayName}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-green-50 text-green-800 border border-green-200">
                <ShieldCheck className="w-3 h-3" />
                {isManagingDependent
                  ? "Linked Dependent (<18)"
                  : profile.isMinor
                    ? "Minor Account"
                    : "Adult Citizen"}
              </span>
              {!isManagingDependent && profile.cohortName && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-stone-100 text-stone-700 border border-stone-200">
                  {profile.cohortName}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-stone-500">
              {displayCode && (
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="inline-flex items-center gap-1.5 font-mono font-semibold text-stone-700 bg-stone-50 hover:bg-stone-100 border border-stone-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  title="Copy Citizen Code"
                >
                  <span>{displayCode}</span>
                  <Copy className="w-3 h-3 text-stone-400" />
                </button>
              )}
              {displayAge > 0 && (
                <span>
                  <strong className="text-stone-700">{displayAge} yrs</strong>
                  {displayGender ? ` • ${formatStatusLabel(displayGender)}` : ""}
                </span>
              )}
              <span>{location}</span>
              <span className="inline-flex items-center gap-1 text-stone-600">
                <UserCheck className="w-3.5 h-3.5 text-green-700" />
                {employmentLabel}
              </span>
              {!isManagingDependent && dependentsCount > 0 && (
                <span className="inline-flex items-center gap-1 text-stone-600">
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  {dependentsCount} Linked{" "}
                  {dependentsCount === 1 ? "Dependent" : "Dependents"}
                </span>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {!profile.isMinor && dependents.length > 0 && onSelectDependent && (
              <DependentContextSwitcher
                parentCitizenCode={profile.citizenCode}
                dependents={dependents}
                activeDependent={activeDependent}
                onSelectDependent={onSelectDependent}
              />
            )}
            {!isManagingDependent && profile.hasNin && (
              <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                NIN Verified
              </span>
            )}
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-xs font-semibold text-stone-700 transition-colors disabled:opacity-60 cursor-pointer"
              title="Refresh live profile data"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-green-700 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              <span>{isRefreshing ? "Syncing..." : "Refresh"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
