"use client";

import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  Briefcase,
  CheckCircle2,
  Hammer,
  Info,
  Laptop,
  UserSearch,
  Wrench,
} from "lucide-react";
import { toast } from "sonner";
import {
  EMPLOYMENT_NATURES,
  type AdultEmploymentMode,
  type AdultEmploymentSector,
} from "@/lib/types/profile";
import { getLocalEmploymentDetails } from "@/lib/services/adultProfileService";
import {
  useAdultEconomicProfileQuery,
  useSaveJobVocationMutation,
} from "@/lib/hooks/useAdultProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import { VocationalPortalCard } from "@/components/dashboard/vocational/VocationalPortalCard";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

interface AdultJobVocationSubTabProps {
  citizenCode: string;
  employmentStatus?: string;
  ensureAdultNinVerified: () => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

interface JobVocationFormValues {
  mode: AdultEmploymentMode;
  // Learning a trade/skill
  vocationalTradeKind: string;
  vocationalCenterLocation: string;
  vocationalDurationMonths: string;
  // Employed
  employmentSector: AdultEmploymentSector;
  natureOfEmployment: string;
  employerName: string;
  employerAddress: string;
  jobIndustry: string;
  jobRole: string;
}

const VALID_NATURES: string[] = EMPLOYMENT_NATURES.map((n) => n.value);

export function AdultJobVocationSubTab({
  citizenCode,
  employmentStatus,
  ensureAdultNinVerified,
  onDirtyChange,
}: AdultJobVocationSubTabProps) {
  const { data: economicProfile, isLoading } = useAdultEconomicProfileQuery();
  const saveMutation = useSaveJobVocationMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    clearErrors,
    formState: { isDirty, errors },
  } = useForm<JobVocationFormValues>({
    defaultValues: {
      mode: "unemployed",
      vocationalTradeKind: "",
      vocationalCenterLocation: "",
      vocationalDurationMonths: "",
      employmentSector: "formal",
      natureOfEmployment: "FULL_TIME",
      employerName: "",
      employerAddress: "",
      jobIndustry: "",
      jobRole: "",
    },
  });

  useEffect(() => {
    if (isLoading) return;
    const localDetails = getLocalEmploymentDetails(citizenCode);

    let resolvedMode: AdultEmploymentMode = localDetails?.employmentMode ?? "unemployed";
    if (economicProfile) {
      if (economicProfile.isUndergoingVocationalTraining) {
        resolvedMode = "learningSkill";
      } else if (economicProfile.isEmployed) {
        resolvedMode = "employed";
      } else if (
        economicProfile.isEmployed !== undefined ||
        economicProfile.isUndergoingVocationalTraining !== undefined
      ) {
        resolvedMode = "unemployed";
      }
    }

    const remoteNature = economicProfile?.natureOfEmployment;
    reset({
      mode: resolvedMode,
      vocationalTradeKind: economicProfile?.vocationalTradeKind ?? "",
      vocationalCenterLocation:
        economicProfile?.vocationalCenterLocation ??
        economicProfile?.vocationalCenterName ??
        "",
      vocationalDurationMonths:
        economicProfile?.vocationalDurationMonths !== null &&
        economicProfile?.vocationalDurationMonths !== undefined
          ? String(economicProfile.vocationalDurationMonths)
          : "",
      employmentSector: localDetails?.employmentSector ?? "formal",
      natureOfEmployment:
        remoteNature && VALID_NATURES.includes(remoteNature)
          ? remoteNature
          : "FULL_TIME",
      employerName: economicProfile?.employerName ?? "",
      employerAddress: economicProfile?.employerAddress ?? "",
      jobIndustry: localDetails?.jobIndustry ?? "",
      jobRole: localDetails?.jobRole ?? "",
    });
  }, [economicProfile, isLoading, citizenCode, reset]);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const mode = watch("mode");
  const employmentSector = watch("employmentSector");

  const onSubmit = async (values: JobVocationFormValues) => {
    if (!ensureAdultNinVerified()) return;

    let parsedDuration: number | undefined;
    if (values.mode === "learningSkill") {
      const raw = values.vocationalDurationMonths.trim();
      const parsed = Number.parseInt(raw, 10);
      if (!raw || !Number.isFinite(parsed) || parsed <= 0) {
        setError("vocationalDurationMonths", {
          type: "manual",
          message: "Please enter a valid duration in months (e.g. 6).",
        });
        return;
      }
      parsedDuration = parsed;
    }

    try {
      await saveMutation.mutateAsync({
        citizenCode,
        mode: values.mode,
        vocationalTradeKind: values.vocationalTradeKind,
        vocationalCenterLocation: values.vocationalCenterLocation,
        vocationalDurationMonths: parsedDuration,
        employerName: values.employerName,
        employerAddress: values.employerAddress,
        natureOfEmployment: values.natureOfEmployment,
        localDetails: {
          employmentMode: values.mode,
          employmentSector: values.employmentSector,
          jobIndustry: values.jobIndustry.trim(),
          jobRole: values.jobRole.trim(),
        },
      });
      reset(values);
      toast.success("Job & vocation status updated successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save job & vocation profile."));
    }
  };

  if (isLoading) {
    return <ProfileTabSkeleton />;
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-6"
      >
        <TrackSectionHeader
          icon={Briefcase}
          iconBg="bg-amber-50"
          iconColor="text-amber-700"
          title="Employment & Skills Status"
          subtitle="Select your current work or vocational training track so civic employment and empowerment programs match your stage."
        />

        {/* 3-Way Livelihood Status Selector */}
        <div className="space-y-2.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-stone-500">
            Current Livelihood Status
          </label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {[
              {
                value: "learningSkill" as AdultEmploymentMode,
                title: "Learning a Trade / Skill",
                desc: "Currently enrolled in vocational or artisan training",
                icon: Hammer,
              },
              {
                value: "employed" as AdultEmploymentMode,
                title: "Employed",
                desc: "Formal or informal employment with an organization",
                icon: Briefcase,
              },
              {
                value: "unemployed" as AdultEmploymentMode,
                title: "Not Employed",
                desc: "Not currently employed or undergoing trade training",
                icon: UserSearch,
              },
            ].map((option) => {
              const Icon = option.icon;
              const active = mode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setValue("mode", option.value, { shouldDirty: true });
                    clearErrors("vocationalDurationMonths");
                  }}
                  className={`flex flex-col gap-2 p-4 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? "bg-green-50/70 border-green-600 ring-1 ring-green-600/20"
                      : "bg-white border-stone-200 hover:border-stone-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div
                      className={`p-2 rounded-lg ${
                        active ? "bg-green-700 text-white" : "bg-stone-100 text-stone-500"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    {active && <CheckCircle2 className="w-4 h-4 text-green-700" />}
                  </div>
                  <div>
                    <div
                      className={`text-xs font-bold ${
                        active ? "text-green-900" : "text-stone-900"
                      }`}
                    >
                      {option.title}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-0.5 leading-snug">
                      {option.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Section 1: Learning a Trade / Skill */}
        {mode === "learningSkill" && (
          <div className="p-4 md:p-5 rounded-2xl bg-stone-50/80 border border-stone-200/70 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
              Vocational / Trade Training Details
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">Skill Name</label>
                <input
                  type="text"
                  placeholder="e.g. Tailoring, Solar Installation, Welding"
                  className={PROFILE_INPUT_CLASS}
                  {...register("vocationalTradeKind")}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  Duration in Months <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  min={1}
                  placeholder="e.g. 6"
                  className={PROFILE_INPUT_CLASS}
                  {...register("vocationalDurationMonths")}
                />
                {errors.vocationalDurationMonths && (
                  <p className="text-xs text-red-600 font-medium">
                    {errors.vocationalDurationMonths.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold text-stone-700">
                  Training Center Address
                </label>
                <input
                  type="text"
                  placeholder="e.g. 14 Broad Street, Ikeja, Lagos"
                  className={PROFILE_INPUT_CLASS}
                  {...register("vocationalCenterLocation")}
                />
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Section 2: Employed */}
        {mode === "employed" && (
          <div className="p-4 md:p-5 rounded-2xl bg-stone-50/80 border border-stone-200/70 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-700">
                Formal / Informal Employment
              </h4>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-200/70 text-stone-600">
                <Laptop className="w-3 h-3" />
                Sector, Industry &amp; Role saved locally in this browser
              </span>
            </div>

            {/* Sector toggle chips */}
            <div className="grid grid-cols-2 gap-3 max-w-sm">
              {(
                [
                  { value: "formal", label: "Formal Sector" },
                  { value: "informal", label: "Informal Sector" },
                ] as const
              ).map((s) => {
                const active = employmentSector === s.value;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() =>
                      setValue("employmentSector", s.value, { shouldDirty: true })
                    }
                    className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? "bg-green-700 text-white border-green-700"
                        : "bg-white text-stone-600 border-stone-200 hover:border-green-400"
                    }`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  Nature of Employment
                </label>
                <select className={PROFILE_SELECT_CLASS} {...register("natureOfEmployment")}>
                  {EMPLOYMENT_NATURES.map((n) => (
                    <option key={n.value} value={n.value}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">Employer Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ministry of Agriculture, Flutterwave"
                  className={PROFILE_INPUT_CLASS}
                  {...register("employerName")}
                />
              </div>

              <div className="space-y-1.5 md:col-span-2">
                <label className="block text-xs font-bold text-stone-700">
                  Employer Address
                </label>
                <input
                  type="text"
                  placeholder="e.g. Alausa, Ikeja, Lagos"
                  className={PROFILE_INPUT_CLASS}
                  {...register("employerAddress")}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  Industry of the Job{" "}
                  <span className="text-[10px] font-normal text-stone-400">(browser local)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Fintech, Healthcare, Manufacturing"
                  className={PROFILE_INPUT_CLASS}
                  {...register("jobIndustry")}
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  Role in the Company{" "}
                  <span className="text-[10px] font-normal text-stone-400">(browser local)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Software Engineer, Operations Manager"
                  className={PROFILE_INPUT_CLASS}
                  {...register("jobRole")}
                />
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Section 3: Not Employed */}
        {mode === "unemployed" && (
          <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-xs text-blue-900">
            <Info className="w-4 h-4 text-blue-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Currently Not Employed</p>
              <p className="text-blue-800/90 mt-0.5 leading-relaxed">
                Saving this selection records that you are not currently employed or undergoing
                vocational training. You can update this anytime as your status changes.
              </p>
            </div>
          </div>
        )}

        <ProfileSaveBar
          isDirty={isDirty}
          isSaving={saveMutation.isPending}
          saveLabel="Save Job & Vocation"
          savingLabel="Saving Job & Vocation..."
          onReset={() => reset()}
        />
      </form>

      {/* Consolidated Artisan & Vocational Skills Portal */}
      {citizenCode && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 px-1">
            <Wrench className="w-4 h-4 text-amber-700" />
            <h4 className="text-sm font-bold font-serif text-stone-900">
              Artisan &amp; Vocational Skills Portal
            </h4>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <VocationalPortalCard
              citizenCode={citizenCode}
              employmentStatus={employmentStatus}
            />
            <div className="bg-white p-5 rounded-2xl border border-stone-200/80 shadow-sm space-y-3">
              <h5 className="text-xs font-bold text-stone-900 uppercase tracking-wider">
                Vocational Program Guidelines
              </h5>
              <ul className="text-xs text-stone-600 space-y-2.5 list-disc list-inside leading-relaxed">
                <li>
                  <strong>Trade Specialization:</strong> Declare your primary craft to qualify for
                  dedicated federal equipment grants.
                </li>
                <li>
                  <strong>Competencies &amp; Skills:</strong> Add hands-on competencies (e.g.,
                  Inverter Sizing, Arc Welding) to match with state cooperatives.
                </li>
                <li>
                  <strong>Apprenticeship Roadmaps:</strong> Document master-artisan training or
                  enterprise goals to strengthen your workforce profile.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
