"use client";

import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  Activity,
  Baby,
  Droplets,
  HeartPulse,
  ShieldPlus,
} from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import type { CitizenProfileDto } from "@/lib/types/profile";
import {
  useAdultEconomicProfileQuery,
  useAdultMaternalProfileQuery,
  usePatchAdultHmoMutation,
  useSaveAdultMaternalMutation,
} from "@/lib/hooks/useAdultProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  NumberStepper,
  PROFILE_INPUT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

interface AdultHealthHmoSubTabProps {
  profile: CitizenProfileDto;
  ensureAdultNinVerified: () => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

interface HmoFormValues {
  hasHmo: boolean;
  hmoProviderName: string;
  hmoPolicyNumber: string;
}

interface MaternalFormValues {
  isPregnant: boolean;
  hasStartedAntenatal: boolean;
  antenatalHospitalName: string;
  trimester: number;
  estimatedDueDate: string;
  ancVisitsCount: number;
  highRiskPregnancyFlag: boolean;
  notes: string;
}

export function AdultHealthHmoSubTab({
  profile,
  ensureAdultNinVerified,
  onDirtyChange,
}: AdultHealthHmoSubTabProps) {
  const isFemale = profile.gender?.toUpperCase() === "FEMALE";

  const { data: economicProfile, isLoading: loadingEconomic } =
    useAdultEconomicProfileQuery();
  const { data: maternalProfile, isLoading: loadingMaternal } =
    useAdultMaternalProfileQuery(isFemale);

  const patchHmoMutation = usePatchAdultHmoMutation();
  const saveMaternalMutation = useSaveAdultMaternalMutation();

  // HMO Form
  const hmoForm = useForm<HmoFormValues>({
    defaultValues: {
      hasHmo: false,
      hmoProviderName: "",
      hmoPolicyNumber: "",
    },
  });

  // Maternal Form (Female only)
  const maternalForm = useForm<MaternalFormValues>({
    defaultValues: {
      isPregnant: false,
      hasStartedAntenatal: false,
      antenatalHospitalName: "",
      trimester: 1,
      estimatedDueDate: "",
      ancVisitsCount: 0,
      highRiskPregnancyFlag: false,
      notes: "",
    },
  });

  useEffect(() => {
    if (economicProfile) {
      hmoForm.reset({
        hasHmo: Boolean(economicProfile.hasHmo),
        hmoProviderName: economicProfile.hmoProviderName ?? "",
        hmoPolicyNumber: economicProfile.hmoPolicyNumber ?? "",
      });
    }
  }, [economicProfile, hmoForm]);

  useEffect(() => {
    if (maternalProfile) {
      maternalForm.reset({
        isPregnant: Boolean(maternalProfile.isPregnant),
        hasStartedAntenatal: Boolean(maternalProfile.hasStartedAntenatal),
        antenatalHospitalName: maternalProfile.antenatalHospitalName ?? "",
        trimester: maternalProfile.trimester ?? 1,
        estimatedDueDate: maternalProfile.estimatedDueDate ?? "",
        ancVisitsCount: maternalProfile.ancVisitsCount ?? 0,
        highRiskPregnancyFlag: Boolean(maternalProfile.highRiskPregnancyFlag),
        notes: maternalProfile.notes ?? "",
      });
    }
  }, [maternalProfile, maternalForm]);

  const combinedDirty =
    hmoForm.formState.isDirty || (isFemale && maternalForm.formState.isDirty);

  useEffect(() => {
    onDirtyChange(combinedDirty);
    return () => onDirtyChange(false);
  }, [combinedDirty, onDirtyChange]);

  const hasHmo = hmoForm.watch("hasHmo");
  const isPregnant = maternalForm.watch("isPregnant");
  const hasStartedAntenatal = maternalForm.watch("hasStartedAntenatal");
  const trimester = maternalForm.watch("trimester");

  const onSaveHmo = async (values: HmoFormValues) => {
    if (!ensureAdultNinVerified()) return;
    try {
      await patchHmoMutation.mutateAsync({
        hasHmo: values.hasHmo,
        hmoProviderName: values.hasHmo ? values.hmoProviderName.trim() : "",
        hmoPolicyNumber: values.hasHmo ? values.hmoPolicyNumber.trim() : "",
      });
      hmoForm.reset(values);
      toast.success("Medical HMO coverage updated successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to update medical HMO profile."));
    }
  };

  const onSaveMaternal = async (values: MaternalFormValues) => {
    if (!ensureAdultNinVerified()) return;

    if (
      values.isPregnant &&
      values.hasStartedAntenatal &&
      !values.antenatalHospitalName.trim()
    ) {
      maternalForm.setError("antenatalHospitalName", {
        type: "manual",
        message: "Please provide the hospital or clinic where antenatal care was started.",
      });
      toast.error("Please provide the hospital where antenatal care was started.");
      return;
    }

    try {
      await saveMaternalMutation.mutateAsync({
        isPregnant: values.isPregnant,
        hasStartedAntenatal: values.isPregnant ? values.hasStartedAntenatal : false,
        antenatalHospitalName:
          values.isPregnant && values.antenatalHospitalName.trim()
            ? values.antenatalHospitalName.trim()
            : null,
        estimatedDueDate:
          values.isPregnant && values.estimatedDueDate.trim()
            ? values.estimatedDueDate.trim()
            : null,
        trimester: values.trimester,
        highRiskPregnancyFlag: values.isPregnant ? values.highRiskPregnancyFlag : false,
        ancVisitsCount: values.isPregnant ? values.ancVisitsCount : 0,
        notes: values.isPregnant && values.notes.trim() ? values.notes.trim() : null,
      });
      maternalForm.reset(values);
      toast.success("Maternal antenatal record updated successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save maternal antenatal record."));
    }
  };

  if (loadingEconomic || (isFemale && loadingMaternal)) {
    return <ProfileTabSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Card 1: Registered Blood Profile Summary */}
      <div className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
        <TrackSectionHeader
          icon={HeartPulse}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-700"
          title="Adult Health Summary"
          subtitle="Registered blood vitals from your verified citizen record."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200/70">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block">
                Blood Group
              </span>
              <span className="text-base font-bold text-stone-900">
                {profile.bloodGroup?.trim() || "Not recorded"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-4 rounded-xl bg-stone-50 border border-stone-200/70">
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block">
                Blood Genotype
              </span>
              <span className="text-base font-bold text-stone-900">
                {profile.bloodGenotype?.trim() || "Not recorded"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Medical HMO Coverage */}
      <form
        onSubmit={hmoForm.handleSubmit(onSaveHmo)}
        className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
      >
        <TrackSectionHeader
          icon={ShieldPlus}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-700"
          title="Medical HMO Coverage"
          subtitle="Keep your Health Maintenance Organization (HMO) enrollee details up to date for state health services."
          badge={
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                hasHmo
                  ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                  : "bg-stone-100 text-stone-600 border-stone-200"
              }`}
            >
              {hasHmo ? "HMO ACTIVE" : "NO HMO"}
            </span>
          }
        />

        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-stone-50/80 border border-stone-200/70">
          <div>
            <p className="text-sm font-semibold text-stone-900">
              Do you have active Medical HMO Coverage?
            </p>
            <p className="text-xs text-stone-500">
              Enable to record your HMO provider name and enrollee policy number.
            </p>
          </div>
          <Controller
            control={hmoForm.control}
            name="hasHmo"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
                className="data-[state=checked]:bg-green-700"
              />
            )}
          />
        </div>

        {hasHmo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">HMO Provider Name</label>
              <input
                type="text"
                placeholder="e.g. Hygeia, AXA Mansard Health, Reliance HMO"
                className={PROFILE_INPUT_CLASS}
                {...hmoForm.register("hmoProviderName")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                HMO Policy / Enrollee Number
              </label>
              <input
                type="text"
                placeholder="e.g. HYG-992140"
                className={PROFILE_INPUT_CLASS}
                {...hmoForm.register("hmoPolicyNumber")}
              />
            </div>
          </div>
        )}

        <ProfileSaveBar
          isDirty={hmoForm.formState.isDirty}
          isSaving={patchHmoMutation.isPending}
          saveLabel="Save Health & HMO Profile"
          savingLabel="Saving HMO Profile..."
          onReset={() => hmoForm.reset()}
        />
      </form>

      {/* Card 3: Maternal Health & Antenatal Care (Female Adults Only) */}
      {isFemale && (
        <form
          onSubmit={maternalForm.handleSubmit(onSaveMaternal)}
          className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
        >
          <TrackSectionHeader
            icon={Baby}
            iconBg="bg-rose-50"
            iconColor="text-rose-700"
            title="Maternal Health & Antenatal Care (ANC)"
            subtitle="Decoupled from marital status — enables state maternal welfare, clinic visit alerts, and high-risk support."
            badge={
              <span
                className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                  isPregnant
                    ? "bg-rose-50 text-rose-800 border-rose-200"
                    : "bg-stone-100 text-stone-600 border-stone-200"
                }`}
              >
                {isPregnant ? "EXPECTING" : "INACTIVE"}
              </span>
            }
          />

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-stone-50/80 border border-stone-200/70">
            <div>
              <p className="text-sm font-semibold text-stone-900">
                Currently Expecting / Pregnant?
              </p>
              <p className="text-xs text-stone-500">
                Toggle on to log antenatal clinic details, trimester, and expected due date.
              </p>
            </div>
            <Controller
              control={maternalForm.control}
              name="isPregnant"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="data-[state=checked]:bg-green-700"
                />
              )}
            />
          </div>

          {isPregnant && (
            <div className="space-y-4">
              {/* Started Antenatal Care */}
              <div className="flex items-center justify-between gap-4 p-3.5 rounded-xl bg-white border border-stone-200">
                <span className="text-xs font-bold text-stone-800">
                  Started Antenatal Care (ANC)?
                </span>
                <Controller
                  control={maternalForm.control}
                  name="hasStartedAntenatal"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:bg-green-700"
                    />
                  )}
                />
              </div>

              {hasStartedAntenatal && (
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700">
                    Antenatal Hospital / Clinic Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Island Maternity Hospital, Lagos"
                    className={PROFILE_INPUT_CLASS}
                    {...maternalForm.register("antenatalHospitalName")}
                  />
                  {maternalForm.formState.errors.antenatalHospitalName && (
                    <p className="text-xs text-red-600 font-medium">
                      {maternalForm.formState.errors.antenatalHospitalName.message}
                    </p>
                  )}
                </div>
              )}

              {/* Trimester selector */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">Trimester</label>
                <div className="grid grid-cols-3 gap-2.5">
                  {[1, 2, 3].map((t) => {
                    const active = trimester === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() =>
                          maternalForm.setValue("trimester", t, { shouldDirty: true })
                        }
                        className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                          active
                            ? "bg-emerald-50 text-emerald-800 border-emerald-500 shadow-xs"
                            : "bg-white text-stone-600 border-stone-200 hover:border-emerald-300"
                        }`}
                      >
                        Trimester {t}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-stone-700">
                    Estimated Due Date (EDD)
                  </label>
                  <input
                    type="date"
                    className={PROFILE_INPUT_CLASS}
                    {...maternalForm.register("estimatedDueDate")}
                  />
                </div>

                <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-stone-50 border border-stone-200/70">
                  <span className="text-xs font-bold text-stone-700">
                    Completed ANC Visits
                  </span>
                  <Controller
                    control={maternalForm.control}
                    name="ancVisitsCount"
                    render={({ field }) => (
                      <NumberStepper
                        value={field.value}
                        min={0}
                        max={40}
                        onChange={field.onChange}
                        label="ANC visits"
                      />
                    )}
                  />
                </div>
              </div>

              {/* Exposed backend field: High-Risk Pregnancy Flag */}
              <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-rose-50/70 border border-rose-200">
                <div>
                  <p className="text-xs font-bold text-rose-900">
                    High-Risk Pregnancy Flag
                  </p>
                  <p className="text-[11px] text-rose-700">
                    Enable if a clinician flagged this pregnancy for priority maternal monitoring.
                  </p>
                </div>
                <Controller
                  control={maternalForm.control}
                  name="highRiskPregnancyFlag"
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      className="data-[state=checked]:bg-rose-600"
                    />
                  )}
                />
              </div>

              {/* Exposed backend field: Notes */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-stone-700">
                  Clinical / Antenatal Notes (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Optional doctor recommendations, blood pressure notes, or special care instructions..."
                  className={PROFILE_INPUT_CLASS}
                  {...maternalForm.register("notes")}
                />
              </div>
            </div>
          )}

          <ProfileSaveBar
            isDirty={maternalForm.formState.isDirty}
            isSaving={saveMaternalMutation.isPending}
            saveLabel="Save Maternal Record"
            savingLabel="Saving Maternal Record..."
            onReset={() => maternalForm.reset()}
          />
        </form>
      )}
    </div>
  );
}
