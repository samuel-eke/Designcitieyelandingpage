"use client";

import React from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  GraduationCap,
  HeartPulse,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type {
  ChildAcademicProfileDto,
  ChildMedicalBaselineDto,
  CitizenDependentDto,
  CitizenProfileDto,
  MinorProfileSubTabId,
} from "@/lib/types/profile";
import {
  formatStatusLabel,
} from "@/lib/services/citizenProfileService";
import { isMinorAcademicIncomplete } from "@/lib/services/childProfileService";
import { ProfileInfoCell, ProfileSummaryRow } from "../ProfileFormPrimitives";

interface MinorOverviewSubTabProps {
  profile: CitizenProfileDto;
  activeDependent?: CitizenDependentDto | null;
  academicProfile?: ChildAcademicProfileDto | null;
  medicalBaseline?: ChildMedicalBaselineDto | null;
  onSelectSubTab: (tab: MinorProfileSubTabId) => void;
  onOpenSetupWizard: () => void;
}

export function MinorOverviewSubTab({
  profile,
  activeDependent,
  academicProfile,
  medicalBaseline,
  onSelectSubTab,
  onOpenSetupWizard,
}: MinorOverviewSubTabProps) {
  const isAcademicPending = isMinorAcademicIncomplete(academicProfile);
  const isMedicalPostponed = medicalBaseline?.isSkipped === true;

  const displayCode = activeDependent?.citizenCode || profile.citizenCode;
  const enrolledSchool =
    academicProfile?.schoolName || profile.schoolName || "Not enrolled yet";
  const currentClassDisplay = academicProfile?.currentClass
    ? academicProfile.currentClass.replace(/_/g, " ")
    : activeDependent?.currentClass
      ? activeDependent.currentClass.replace(/_/g, " ")
      : profile.currentClass
        ? profile.currentClass.replace(/_/g, " ")
        : "Basic Education";

  const bloodGroup = medicalBaseline?.bloodGroup || profile.bloodGroup || "—";
  const bloodGenotype =
    medicalBaseline?.bloodGenotype || profile.bloodGenotype || "—";

  return (
    <div className="space-y-6">
      {/* Incomplete Setup or Postponed Medical Baseline Reminder Banner */}
      {(isAcademicPending || isMedicalPostponed) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-sky-50 border border-sky-200 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-sky-100 text-sky-700 shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-sky-950">
                {isAcademicPending
                  ? "Complete Minor Baseline Setup"
                  : "Medical History Postponed"}
              </h4>
              <p className="text-xs text-sky-800 mt-0.5 leading-relaxed">
                {isAcademicPending
                  ? "Record current school placement and pediatric health baseline to unlock full scholastic and clinic tracking."
                  : "Medical history was skipped during initial setup. Provide blood vitals, immunization, and HMO details whenever ready."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSetupWizard}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-800 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer shrink-0"
          >
            <span>{isAcademicPending ? "Run Setup Wizard" : "Provide Now"}</span>
          </button>
        </div>
      )}

      {/* Linked Parent / Guardian Verification Card */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-stone-100">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-green-50 text-green-700">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold font-serif text-stone-900">
                Linked Parent / Guardian NIN
              </h3>
              <p className="text-xs text-stone-500">
                Protected minor account bound to verified guardian identity
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-green-100 text-green-800">
            <CheckCircle2 className="w-3.5 h-3.5" />
            VERIFIED
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <ProfileInfoCell
            label="Guardian NIN"
            value={
              activeDependent
                ? profile.nin || "Verified Parent Account"
                : profile.parentNin || "Verified on National Registry"
            }
            mono
          />
          <ProfileInfoCell label="Account Class" value="Minor Dependent (< 18)" />
        </div>
      </div>

      {/* Two-Column Scholastic & Pediatric Vitals Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-sky-50 text-sky-700">
                <GraduationCap className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold font-serif text-stone-900">
                  Scholastic Standing
                </h4>
                <p className="text-[11px] text-stone-500">
                  Basic education lifecycle &amp; term progression
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectSubTab("academics")}
              className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer"
            >
              <span>Academic Ladder</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <dl className="space-y-2.5 text-xs">
            <ProfileSummaryRow label="Enrolled Institution" value={enrolledSchool} />
            <ProfileSummaryRow label="Current Class Grade" value={currentClassDisplay} />
            <ProfileSummaryRow
              label="Academic Session"
              value={academicProfile?.academicSession || "—"}
            />
            <ProfileSummaryRow
              label="Uploaded Term Results"
              value={`${academicProfile?.termResults?.length ?? 0} of 3 Terms`}
            />
          </dl>
        </div>

        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-700">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-bold font-serif text-stone-900">
                  Pediatric Vitals &amp; Health
                </h4>
                <p className="text-[11px] text-stone-500">
                  Clinical biometrics &amp; EPI immunization status
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSelectSubTab("health")}
              className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer"
            >
              <span>Health Record</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <dl className="space-y-2.5 text-xs">
            <ProfileSummaryRow label="Blood Group" value={bloodGroup} />
            <ProfileSummaryRow label="Blood Genotype" value={bloodGenotype} />
            <ProfileSummaryRow
              label="HMO Coverage"
              value={
                medicalBaseline?.hasHmo
                  ? medicalBaseline.hmoProvider || "Active HMO"
                  : "Not recorded"
              }
            />
            <ProfileSummaryRow
              label="Baseline Status"
              value={
                medicalBaseline
                  ? medicalBaseline.isSkipped
                    ? "Postponed"
                    : "Recorded"
                  : "Pending"
              }
            />
          </dl>
        </div>
      </div>

      {/* Civic Identity & Residency */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2.5 pb-3 border-b border-stone-100">
          <div className="p-2 rounded-xl bg-stone-100 text-stone-700">
            <MapPin className="w-4 h-4" />
          </div>
          <h4 className="text-sm font-bold font-serif text-stone-900">
            Civic Identity &amp; Residency
          </h4>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <ProfileInfoCell label="Citizen Code" value={displayCode} mono />
          <ProfileInfoCell
            label="Gender"
            value={formatStatusLabel(activeDependent?.gender || profile.gender)}
          />
          <ProfileInfoCell label="State of Residence" value={profile.stateOfResidence} />
          <ProfileInfoCell label="Residence LGA" value={profile.residenceLga} />
          <ProfileInfoCell label="State of Origin" value={profile.stateOfOrigin} />
        </div>
      </div>
    </div>
  );
}
