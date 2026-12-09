"use client";

import React, { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { Users } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { MARITAL_STATUSES } from "@/lib/types/profile";
import {
  useAdultFamilyProfileQuery,
  useSaveAdultFamilyMutation,
} from "@/lib/hooks/useAdultProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  NumberStepper,
  PROFILE_SELECT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

interface AdultFamilySubTabProps {
  gender?: string | null;
  ensureAdultNinVerified: () => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

interface FamilyFormValues {
  maritalStatus: string;
  numberOfWives: number;
  hasChildren: boolean;
  numberOfChildren: number;
}

export function AdultFamilySubTab({
  gender,
  ensureAdultNinVerified,
  onDirtyChange,
}: AdultFamilySubTabProps) {
  const isMale = gender?.toLowerCase() === "male";

  const { data: familyProfile, isLoading } = useAdultFamilyProfileQuery();
  const saveFamilyMutation = useSaveAdultFamilyMutation();

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty },
  } = useForm<FamilyFormValues>({
    defaultValues: {
      maritalStatus: "SINGLE",
      numberOfWives: 1,
      hasChildren: false,
      numberOfChildren: 0,
    },
  });

  useEffect(() => {
    if (familyProfile) {
      reset({
        maritalStatus: familyProfile.maritalStatus ?? "SINGLE",
        numberOfWives: Math.max(1, familyProfile.numberOfWives ?? 1),
        hasChildren: Boolean(familyProfile.hasChildren),
        numberOfChildren: Math.max(0, familyProfile.numberOfChildren ?? 0),
      });
    }
  }, [familyProfile, reset]);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const maritalStatus = watch("maritalStatus");
  const hasChildren = watch("hasChildren");

  const onSubmit = async (values: FamilyFormValues) => {
    if (!ensureAdultNinVerified()) return;

    try {
      const payload = {
        maritalStatus: values.maritalStatus,
        ...(isMale && values.maritalStatus === "MARRIED"
          ? { numberOfWives: Math.max(1, values.numberOfWives) }
          : {}),
        hasChildren: values.hasChildren,
        numberOfChildren: values.hasChildren ? Math.max(0, values.numberOfChildren) : 0,
      };

      await saveFamilyMutation.mutateAsync(payload);
      reset(values);
      toast.success("Family demographics updated successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save family demographics."));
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
        icon={Users}
        iconBg="bg-blue-50"
        iconColor="text-blue-700"
        title="Marital & Family Demographics"
        subtitle="Maintain your household composition and dependent children count for family welfare planning."
        badge={
          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
            {maritalStatus}
          </span>
        }
      />

      <div className="space-y-4">
        <div className="space-y-1.5 max-w-md">
          <label className="block text-xs font-bold text-stone-700">Marital Status</label>
          <select className={PROFILE_SELECT_CLASS} {...register("maritalStatus")}>
            {MARITAL_STATUSES.map((status) => (
              <option key={status.value} value={status.value}>
                {status.label}
              </option>
            ))}
          </select>
        </div>

        {/* Married Male Household Counter */}
        {isMale && maritalStatus === "MARRIED" && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-amber-50/70 border border-amber-200">
            <div>
              <p className="text-xs font-bold text-amber-950">
                Number of Wives in Household
              </p>
              <p className="text-[11px] text-amber-800">
                Aggregate demographic count used for household welfare planning.
              </p>
            </div>
            <Controller
              control={control}
              name="numberOfWives"
              render={({ field }) => (
                <NumberStepper
                  value={field.value}
                  min={1}
                  max={20}
                  onChange={field.onChange}
                  label="number of wives"
                />
              )}
            />
          </div>
        )}

        {/* Dependent Children */}
        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-stone-50/80 border border-stone-200/70">
          <div>
            <p className="text-sm font-semibold text-stone-900">
              Do you have dependent children?
            </p>
            <p className="text-xs text-stone-500">
              Declare total children in your care for family &amp; education support matching.
            </p>
          </div>
          <Controller
            control={control}
            name="hasChildren"
            render={({ field }) => (
              <Switch
                checked={field.value}
                onCheckedChange={field.onChange}
                className="data-[state=checked]:bg-green-700"
              />
            )}
          />
        </div>

        {hasChildren && (
          <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white border border-stone-200">
            <span className="text-xs font-bold text-stone-800">Number of Children</span>
            <Controller
              control={control}
              name="numberOfChildren"
              render={({ field }) => (
                <NumberStepper
                  value={field.value}
                  min={0}
                  max={30}
                  onChange={field.onChange}
                  label="number of children"
                />
              )}
            />
          </div>
        )}
      </div>

      <ProfileSaveBar
        isDirty={isDirty}
        isSaving={saveFamilyMutation.isPending}
        saveLabel="Save Family Demographics"
        savingLabel="Updating Family Demographics..."
        onReset={() => reset()}
      />
    </form>
  );
}
