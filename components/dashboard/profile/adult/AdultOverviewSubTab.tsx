"use client";

import React, { useState } from "react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  HeartPulse,
  ShieldCheck,
  Users,
  ArrowUpRight,
  UserRoundCheck,
} from "lucide-react";
import type { AdultProfileSubTabId, CitizenProfileDto } from "@/lib/types/profile";
import {
  formatLocationDisplay,
  formatOriginDisplay,
  formatStatusLabel,
  maskNin,
} from "@/lib/services/citizenProfileService";
import { ProfileInfoCell, ProfileSummaryRow } from "../ProfileFormPrimitives";

interface AdultOverviewSubTabProps {
  profile: CitizenProfileDto;
  onSelectSubTab: (tab: AdultProfileSubTabId) => void;
}

export function AdultOverviewSubTab({
  profile,
  onSelectSubTab,
}: AdultOverviewSubTabProps) {
  const [ninRevealed, setNinRevealed] = useState(false);

  const ninDisplay = ninRevealed
    ? profile.nin && profile.nin.trim()
      ? profile.nin
      : "Verified on Registry"
    : maskNin(profile.nin);

  return (
    <div className="space-y-6">
      {/* Verified Credentials & Governance Card */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-green-50 text-green-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-serif text-stone-900">
                Verified Credentials &amp; Identity
              </h3>
              <p className="text-xs text-stone-500">
                National Identity &amp; State Registry confirmation
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-100 text-green-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            VERIFIED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
          {/* NIN with reveal toggle */}
          <div className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/60">
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-400 block mb-1">
              National Identification Number (NIN)
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono font-bold text-stone-900 text-sm">{ninDisplay}</span>
              {profile.nin && (
                <button
                  type="button"
                  onClick={() => setNinRevealed((prev) => !prev)}
                  className="p-1.5 rounded-lg hover:bg-stone-200/70 text-green-700 transition-colors cursor-pointer"
                  title={ninRevealed ? "Hide NIN" : "Reveal NIN"}
                  aria-label={ninRevealed ? "Hide NIN" : "Reveal NIN"}
                >
                  {ninRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>

          <ProfileInfoCell label="Citizen Code" value={profile.citizenCode} mono />
          <ProfileInfoCell label="Phone Number" value={profile.phoneNumber} />
          <ProfileInfoCell label="Email Address" value={profile.email} />
          <ProfileInfoCell
            label="Date of Birth / Age"
            value={
              profile.dateOfBirth
                ? `${profile.dateOfBirth.split("T")[0]} (${profile.age} yrs)`
                : profile.age > 0
                  ? `${profile.age} yrs`
                  : "—"
            }
          />
          <ProfileInfoCell label="Gender" value={formatStatusLabel(profile.gender)} />
          <ProfileInfoCell label="Current Residence" value={formatLocationDisplay(profile)} />
          <ProfileInfoCell label="Origin & Heritage" value={formatOriginDisplay(profile)} />
          <ProfileInfoCell
            label="Blood Group / Genotype"
            value={`${profile.bloodGroup || "—"} / ${profile.bloodGenotype || "—"}`}
          />
          {profile.address && (
            <ProfileInfoCell
              label="Residential Address"
              value={profile.address}
              className="sm:col-span-2 lg:col-span-3"
            />
          )}
        </div>
      </div>

      {/* Two-Column Summary Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Socio-Economic & Livelihood Summary */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold font-serif text-stone-900">
                    Socio-Economic &amp; Livelihood
                  </h4>
                  <p className="text-[11px] text-stone-500">
                    Employment, business &amp; trade snapshot
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectSubTab("job")}
                className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer"
              >
                Edit
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <dl className="space-y-2.5 text-xs">
              <ProfileSummaryRow
                label="Employment Status"
                value={formatStatusLabel(profile.currentEmploymentStatus, "Not set")}
              />
              <ProfileSummaryRow
                label="Employer / Business"
                value={profile.nameOfEmployerBusiness || profile.placeOfEmploymentBusiness || "—"}
              />
              <ProfileSummaryRow
                label="Industry / Vocation"
                value={profile.natureOfBusinessJob || "—"}
              />
              {profile.placeOfEmploymentBusiness && (
                <ProfileSummaryRow label="Work Location" value={profile.placeOfEmploymentBusiness} />
              )}
            </dl>
          </div>
        </div>

        {/* Academic & Higher Qualifications Summary */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-50 text-sky-700">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold font-serif text-stone-900">
                    Academic &amp; Higher Qualifications
                  </h4>
                  <p className="text-[11px] text-stone-500">
                    Tertiary education, degree &amp; graduation
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSelectSubTab("academics")}
                className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer"
              >
                Edit
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <dl className="space-y-2.5 text-xs">
              <ProfileSummaryRow
                label="Current Educational Level"
                value={profile.currentEducationalLevel || "—"}
              />
              <ProfileSummaryRow
                label="Highest Qualification"
                value={profile.highestEducationalQualification || "—"}
              />
              <ProfileSummaryRow label="Degree Attained" value={profile.degreeAttained || "—"} />
              <ProfileSummaryRow label="Course of Study" value={profile.courseOfStudy || "—"} />
              <ProfileSummaryRow
                label="University / Institution"
                value={profile.universityAttended || "—"}
              />
              {profile.yearOfGraduation && (
                <ProfileSummaryRow
                  label="Year of Graduation"
                  value={String(profile.yearOfGraduation)}
                />
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Quick Update Shortcuts */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
          Manage Profile Domains
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              tab: "health" as AdultProfileSubTabId,
              title: "Health & HMO",
              desc:
                profile.gender?.toUpperCase() === "FEMALE"
                  ? "HMO & Maternal ANC"
                  : "Medical HMO coverage",
              icon: HeartPulse,
              color: "text-emerald-700 bg-emerald-50",
            },
            {
              tab: "business" as AdultProfileSubTabId,
              title: "Business (CAC)",
              desc: "Enterprise & SME grants",
              icon: Building2,
              color: "text-violet-700 bg-violet-50",
            },
            {
              tab: "family" as AdultProfileSubTabId,
              title: "Family & Household",
              desc: "Marital & dependents count",
              icon: Users,
              color: "text-blue-700 bg-blue-50",
            },
            {
              tab: "senior" as AdultProfileSubTabId,
              title: "Senior Welfare",
              desc: "PFA & elder care support",
              icon: UserRoundCheck,
              color: "text-teal-700 bg-teal-50",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.tab}
                type="button"
                onClick={() => onSelectSubTab(item.tab)}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-stone-200/80 hover:border-green-300 hover:bg-green-50/30 transition-all text-left group cursor-pointer"
              >
                <div className={`p-2 rounded-xl shrink-0 ${item.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-stone-900 group-hover:text-green-800 truncate">
                    {item.title}
                  </div>
                  <div className="text-[11px] text-stone-500 truncate">{item.desc}</div>
                </div>
                <ArrowUpRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-green-700 shrink-0" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
