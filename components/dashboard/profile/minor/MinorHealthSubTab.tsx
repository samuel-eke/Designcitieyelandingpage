"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  HeartPulse,
  Hospital,
  Plus,
  ShieldAlert,
  Syringe,
} from "lucide-react";
import { toast } from "sonner";
import {
  useChildEncountersQuery,
  useChildImmunizationsQuery,
  useChildMedicalBaselineQuery,
  useSaveChildMedicalBaselineMutation,
} from "@/lib/hooks/useChildProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  ProfileEmptyState,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";
import {
  baselineDtoToFormValues,
  ChildMedicalBaselineFields,
  formValuesToBaselinePayload,
  type ChildMedicalBaselineFormValues,
} from "./ChildMedicalBaselineFields";
import {
  ChildEncounterDialog,
  ChildImmunizationDialog,
} from "./ChildHealthDialogs";

interface MinorHealthSubTabProps {
  childCode?: string | null;
  citizenCode: string;
  childAge: number;
  onDirtyChange: (dirty: boolean) => void;
  onOpenSetupWizard: () => void;
}

export function MinorHealthSubTab({
  childCode,
  citizenCode,
  childAge,
  onDirtyChange,
  onOpenSetupWizard,
}: MinorHealthSubTabProps) {
  const immunizationsQuery = useChildImmunizationsQuery(childCode);
  const encountersQuery = useChildEncountersQuery(childCode);
  const baselineQuery = useChildMedicalBaselineQuery(childCode);
  const saveBaselineMutation = useSaveChildMedicalBaselineMutation(childCode);

  const [immunizationDialogOpen, setImmunizationDialogOpen] = useState(false);
  const [encounterDialogOpen, setEncounterDialogOpen] = useState(false);

  const initialBaselineValues = useMemo(
    () => baselineDtoToFormValues(baselineQuery.data),
    [baselineQuery.data]
  );

  const [baselineValues, setBaselineValues] =
    useState<ChildMedicalBaselineFormValues>(initialBaselineValues);
  const [vaccineError, setVaccineError] = useState<string | null>(null);

  useEffect(() => {
    setBaselineValues(initialBaselineValues);
  }, [initialBaselineValues]);

  const isDirty = useMemo(
    () =>
      JSON.stringify(baselineValues) !== JSON.stringify(initialBaselineValues),
    [baselineValues, initialBaselineValues]
  );

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const handleSaveBaseline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      baselineValues.hasImmunization &&
      baselineValues.administeredVaccines.length === 0
    ) {
      setVaccineError("Please select at least one administered vaccine.");
      return;
    }

    setVaccineError(null);
    try {
      await saveBaselineMutation.mutateAsync(
        formValuesToBaselinePayload(baselineValues, childAge, citizenCode)
      );
      toast.success("Pediatric medical baseline updated successfully!");
    } catch (err) {
      toast.error(
        extractApiErrorMessage(err, "Failed to update pediatric medical baseline.")
      );
    }
  };

  if (
    immunizationsQuery.isLoading ||
    encountersQuery.isLoading ||
    baselineQuery.isLoading
  ) {
    return <ProfileTabSkeleton />;
  }

  const immunizations = immunizationsQuery.data ?? [];
  const encounters = encountersQuery.data ?? [];
  const isMedicalPostponed = baselineQuery.data?.isSkipped === true;

  return (
    <div className="space-y-6">
      {/* Digital National Immunization Card Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-emerald-900 to-green-700 text-white p-5 md:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-emerald-200">
            National Immunization Card
          </p>
          <h3 className="text-xl font-serif font-bold">
            {immunizations.length} of 12 Vaccines Administered
          </h3>
          <p className="text-xs text-emerald-100">
            Digital EPI schedule &amp; Yellow Card verification record
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setImmunizationDialogOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-green-900 hover:bg-emerald-50 text-xs font-bold shadow-xs cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Vaccination</span>
          </button>
          <button
            type="button"
            onClick={() => setEncounterDialogOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-800/70 hover:bg-emerald-800 text-white border border-emerald-400/30 text-xs font-bold cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Hospital Visit</span>
          </button>
        </div>
      </div>

      {/* Postponed Medical Baseline Reminder */}
      {isMedicalPostponed && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong>Medical History Postponed:</strong> Complete the pediatric
              baseline below or launch the guided wizard whenever ready.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSetupWizard}
            className="px-3.5 py-2 rounded-xl bg-sky-700 hover:bg-sky-800 text-white font-bold cursor-pointer shrink-0"
          >
            Open Setup Wizard
          </button>
        </div>
      )}

      {/* Two-Column Lists: EPI Immunizations + Clinical Encounters */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Routine EPI Immunization Schedule */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <TrackSectionHeader
            icon={Syringe}
            iconBg="bg-emerald-50"
            iconColor="text-emerald-700"
            title="Routine EPI Immunizations"
            subtitle="Verified vaccines and attached Yellow Card photos."
            badge={
              <button
                type="button"
                onClick={() => setImmunizationDialogOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Vaccine</span>
              </button>
            }
          />

          {immunizations.length === 0 ? (
            <ProfileEmptyState
              icon={Syringe}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-700"
              title="No vaccinations logged yet"
              description="Record routine childhood immunizations and attach Yellow Card photos."
              action={
                <button
                  type="button"
                  onClick={() => setImmunizationDialogOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-green-700 text-green-800 hover:bg-green-50 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log First Vaccine</span>
                </button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {immunizations.map((imm, idx) => (
                <div
                  key={imm.id ?? `${imm.vaccineName}-${idx}`}
                  className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/70"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-stone-900 truncate">
                        {imm.vaccineName}
                      </p>
                      <p className="text-[11px] text-stone-500 truncate">
                        {imm.facilityName} • {imm.dateAdministered}
                        {imm.batchNumber ? ` • ${imm.batchNumber}` : ""}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      imm.cardPhotoUrl
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {imm.cardPhotoUrl ? "Photo Attached" : "Verified"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Clinical Hospital Visits */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <TrackSectionHeader
            icon={Hospital}
            iconBg="bg-rose-50"
            iconColor="text-rose-700"
            title="Hospital Visits & Ailments"
            subtitle="Clinical encounters, diagnoses, and treatment records."
            badge={
              <button
                type="button"
                onClick={() => setEncounterDialogOpen(true)}
                className="inline-flex items-center gap-1 text-xs font-bold text-green-700 hover:text-green-800 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Visit</span>
              </button>
            }
          />

          {encounters.length === 0 ? (
            <ProfileEmptyState
              icon={Hospital}
              iconBg="bg-rose-50"
              iconColor="text-rose-600"
              title="No medical encounters logged"
              description="Log hospital or primary clinic visits to maintain a complete pediatric care history."
              action={
                <button
                  type="button"
                  onClick={() => setEncounterDialogOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Log Hospital Visit</span>
                </button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {encounters.map((enc, idx) => (
                <div
                  key={enc.id ?? `${enc.hospitalName}-${idx}`}
                  className="p-3.5 rounded-xl bg-stone-50/80 border border-stone-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-bold text-stone-900">
                      {enc.hospitalName}
                    </p>
                    <span className="text-[11px] font-mono text-stone-400">
                      {enc.visitDate}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-rose-700">
                    Diagnosis: {enc.ailment}
                  </p>
                  {enc.treatmentNotes && (
                    <p className="text-[11px] text-stone-600 bg-white border border-stone-200/60 rounded-lg p-2">
                      {enc.treatmentNotes}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Inline Editable Pediatric Medical Baseline Form (DRY reuse of ChildMedicalBaselineFields) */}
      <form
        onSubmit={handleSaveBaseline}
        className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
      >
        <TrackSectionHeader
          icon={HeartPulse}
          iconBg="bg-emerald-50"
          iconColor="text-emerald-700"
          title="Pediatric Medical Baseline"
          subtitle="Maintain blood genotype, blood group, immunization history, HMO, and birth condition records."
        />

        <ChildMedicalBaselineFields
          values={baselineValues}
          childAge={childAge}
          vaccineError={vaccineError}
          onChange={(next) => {
            setBaselineValues(next);
            if (vaccineError && next.administeredVaccines.length > 0) {
              setVaccineError(null);
            }
          }}
        />

        <ProfileSaveBar
          isDirty={isDirty}
          isSaving={saveBaselineMutation.isPending}
          saveLabel="Save Pediatric Baseline"
          savingLabel="Saving Baseline..."
          onReset={() => setBaselineValues(initialBaselineValues)}
        />
      </form>

      {/* Dialogs */}
      <ChildImmunizationDialog
        open={immunizationDialogOpen}
        onOpenChange={setImmunizationDialogOpen}
        childCode={childCode}
      />
      <ChildEncounterDialog
        open={encounterDialogOpen}
        onOpenChange={setEncounterDialogOpen}
        childCode={childCode}
      />
    </div>
  );
}
