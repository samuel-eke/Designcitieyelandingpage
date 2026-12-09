"use client";

import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Home, UserRoundCheck } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  useAdultEconomicProfileQuery,
  usePatchAdultRetirementMutation,
} from "@/lib/hooks/useAdultProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  PROFILE_INPUT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

interface AdultSeniorWelfareSubTabProps {
  ensureAdultNinVerified: () => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

interface SeniorWelfareFormValues {
  isRetired: boolean;
  pensionProviderName: string;
  interestedInAdultCareHome: boolean;
}

export function AdultSeniorWelfareSubTab({
  ensureAdultNinVerified,
  onDirtyChange,
}: AdultSeniorWelfareSubTabProps) {
  const { data: economicProfile, isLoading } = useAdultEconomicProfileQuery();
  const patchRetirementMutation = usePatchAdultRetirementMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty },
  } = useForm<SeniorWelfareFormValues>({
    defaultValues: {
      isRetired: false,
      pensionProviderName: "",
      interestedInAdultCareHome: false,
    },
  });

  useEffect(() => {
    if (economicProfile) {
      reset({
        isRetired: Boolean(economicProfile.isRetired),
        pensionProviderName: economicProfile.pensionProviderName ?? "",
        interestedInAdultCareHome: Boolean(economicProfile.interestedInAdultCareHome),
      });
    }
  }, [economicProfile, reset]);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const isRetired = watch("isRetired");

  const onSubmit = async (values: SeniorWelfareFormValues) => {
    if (!ensureAdultNinVerified()) return;

    try {
      await patchRetirementMutation.mutateAsync({
        isRetired: values.isRetired,
        pensionProviderName: values.isRetired ? values.pensionProviderName.trim() : "",
        interestedInAdultCareHome: values.isRetired && values.interestedInAdultCareHome,
      });
      reset(values);
      toast.success("Senior citizen welfare profile updated successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to update senior welfare profile."));
    }
  };

  if (isLoading) {
    return <ProfileTabSkeleton />;
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
    >
      <TrackSectionHeader
        icon={UserRoundCheck}
        iconBg="bg-teal-50"
        iconColor="text-teal-700"
        title="Retirement & Elder Care Support"
        subtitle="Maintain your Pension Fund Administrator (PFA) record and request state elder care home placement assessments."
        badge={
          <span
            className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              isRetired
                ? "bg-teal-50 text-teal-800 border-teal-200"
                : "bg-stone-100 text-stone-600 border-stone-200"
            }`}
          >
            {isRetired ? "RETIRED" : "ACTIVE WORKFORCE"}
          </span>
        }
      />

      <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-stone-50/80 border border-stone-200/70">
        <div>
          <p className="text-sm font-semibold text-stone-900">
            Senior Citizen &amp; Retirement Status
          </p>
          <p className="text-xs text-stone-500">
            Enable if you are retired from active service to manage pension and elder care options.
          </p>
        </div>
        <Controller
          control={control}
          name="isRetired"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              className="data-[state=checked]:bg-green-700"
            />
          )}
        />
      </div>

      {isRetired && (
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Pension Fund Administrator (PFA)
            </label>
            <input
              type="text"
              placeholder="e.g. Stanbic IBTC Pension, Leadway Pensure"
              className={PROFILE_INPUT_CLASS}
              {...register("pensionProviderName")}
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-green-50/70 border border-green-300">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-green-100 text-green-800 shrink-0">
                <Home className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-green-900">
                  Request Adult Care Home Placement
                </p>
                <p className="text-[11px] text-green-800/90 mt-0.5 leading-relaxed">
                  Flags social welfare assessment for state elder care residential placement.
                </p>
              </div>
            </div>
            <Controller
              control={control}
              name="interestedInAdultCareHome"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="data-[state=checked]:bg-green-700"
                />
              )}
            />
          </div>
        </div>
      )}

      <ProfileSaveBar
        isDirty={isDirty}
        isSaving={patchRetirementMutation.isPending}
        saveLabel="Save Senior Welfare Profile"
        savingLabel="Saving Senior Welfare Profile..."
        onReset={() => reset()}
      />
    </form>
  );
}
