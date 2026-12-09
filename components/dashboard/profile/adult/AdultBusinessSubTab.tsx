"use client";

import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Building2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  useAdultEconomicProfileQuery,
  usePatchAdultBusinessMutation,
} from "@/lib/hooks/useAdultProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  PROFILE_INPUT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

interface AdultBusinessSubTabProps {
  ensureAdultNinVerified: () => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

interface BusinessFormValues {
  hasBusiness: boolean;
  businessName: string;
  businessNature: string;
  isCacRegistered: boolean;
  cacRegistrationNumber: string;
}

export function AdultBusinessSubTab({
  ensureAdultNinVerified,
  onDirtyChange,
}: AdultBusinessSubTabProps) {
  const { data: economicProfile, isLoading } = useAdultEconomicProfileQuery();
  const patchBusinessMutation = usePatchAdultBusinessMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty },
  } = useForm<BusinessFormValues>({
    defaultValues: {
      hasBusiness: false,
      businessName: "",
      businessNature: "",
      isCacRegistered: false,
      cacRegistrationNumber: "",
    },
  });

  useEffect(() => {
    if (economicProfile) {
      reset({
        hasBusiness: Boolean(economicProfile.hasBusiness),
        businessName: economicProfile.businessName ?? "",
        businessNature: economicProfile.businessNature ?? "",
        isCacRegistered: Boolean(economicProfile.isCacRegistered),
        cacRegistrationNumber: economicProfile.cacRegistrationNumber ?? "",
      });
    }
  }, [economicProfile, reset]);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const hasBusiness = watch("hasBusiness");
  const isCacRegistered = watch("isCacRegistered");

  const onSubmit = async (values: BusinessFormValues) => {
    if (!ensureAdultNinVerified()) return;

    try {
      await patchBusinessMutation.mutateAsync({
        hasBusiness: values.hasBusiness,
        businessName: values.hasBusiness ? values.businessName.trim() : "",
        businessNature: values.hasBusiness ? values.businessNature.trim() : "",
        isCacRegistered: values.hasBusiness && values.isCacRegistered,
        cacRegistrationNumber:
          values.hasBusiness && values.isCacRegistered
            ? values.cacRegistrationNumber.trim()
            : "",
      });
      reset(values);
      toast.success("Business & enterprise profile updated successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to update business profile."));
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
        icon={Building2}
        iconBg="bg-violet-50"
        iconColor="text-violet-700"
        title="Enterprise & CAC Registry"
        subtitle="Record your business ownership, sector, and Corporate Affairs Commission (CAC) registration for SME grant readiness."
        badge={
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
              hasBusiness
                ? "bg-violet-50 text-violet-800 border-violet-200"
                : "bg-stone-100 text-stone-600 border-stone-200"
            }`}
          >
            {hasBusiness ? (isCacRegistered ? "CAC REGISTERED" : "ENTERPRISE") : "NO BUSINESS"}
          </span>
        }
      />

      <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-stone-50/80 border border-stone-200/70">
        <div>
          <p className="text-sm font-semibold text-stone-900">
            Do you own or operate a business / enterprise?
          </p>
          <p className="text-xs text-stone-500">
            Enable to declare your enterprise details and optional CAC registration number.
          </p>
        </div>
        <Controller
          control={control}
          name="hasBusiness"
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              className="data-[state=checked]:bg-green-700"
            />
          )}
        />
      </div>

      {hasBusiness && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Business / Enterprise Name
              </label>
              <input
                type="text"
                placeholder="e.g. GoldByte Agro Supplies"
                className={PROFILE_INPUT_CLASS}
                {...register("businessName")}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Nature of Business / Sector
              </label>
              <input
                type="text"
                placeholder="e.g. Retail, Tech, Agriculture"
                className={PROFILE_INPUT_CLASS}
                {...register("businessNature")}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-violet-50/50 border border-violet-200/70">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-violet-700 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-stone-900">CAC Registered Enterprise?</p>
                <p className="text-[11px] text-stone-500">
                  Registered Business Name (BN) or Limited Liability Company (RC).
                </p>
              </div>
            </div>
            <Controller
              control={control}
              name="isCacRegistered"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                  className="data-[state=checked]:bg-green-700"
                />
              )}
            />
          </div>

          {isCacRegistered && (
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                CAC Registration Number (BN / RC)
              </label>
              <input
                type="text"
                placeholder="e.g. RC-1928340 or BN-99821"
                className={`${PROFILE_INPUT_CLASS} font-mono`}
                {...register("cacRegistrationNumber")}
              />
            </div>
          )}
        </div>
      )}

      <ProfileSaveBar
        isDirty={isDirty}
        isSaving={patchBusinessMutation.isPending}
        saveLabel="Save Business Profile"
        savingLabel="Saving Business Profile..."
        onReset={() => reset()}
      />
    </form>
  );
}
