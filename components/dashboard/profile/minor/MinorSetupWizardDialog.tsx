"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Hammer,
  Loader2,
  SkipForward,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  MINOR_SETUP_EDUCATION_LEVELS,
  type ChildAcademicProfileDto,
  type ChildMedicalBaselineDto,
} from "@/lib/types/profile";
import {
  useSaveChildAcademicProfileMutation,
  useSaveChildMedicalBaselineMutation,
} from "@/lib/hooks/useChildProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  getCurrentAcademicSession,
  isMinorVocationalEligible,
} from "@/lib/utils/profileUtils";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
} from "../ProfileFormPrimitives";
import {
  baselineDtoToFormValues,
  ChildMedicalBaselineFields,
  formValuesToBaselinePayload,
  type ChildMedicalBaselineFormValues,
} from "./ChildMedicalBaselineFields";

interface MinorSetupWizardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childName: string;
  childAge: number;
  childCode?: string | null;
  citizenCode: string;
  initialAcademic?: ChildAcademicProfileDto | null;
  initialBaseline?: ChildMedicalBaselineDto | null;
}

export function MinorSetupWizardDialog({
  open,
  onOpenChange,
  childName,
  childAge,
  childCode,
  citizenCode,
  initialAcademic,
  initialBaseline,
}: MinorSetupWizardDialogProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [selectedClass, setSelectedClass] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [step1Error, setStep1Error] = useState<string | null>(null);
  const [vaccineError, setVaccineError] = useState<string | null>(null);
  const [medicalValues, setMedicalValues] = useState<ChildMedicalBaselineFormValues>(
    () => baselineDtoToFormValues(initialBaseline)
  );

  const saveAcademicMutation = useSaveChildAcademicProfileMutation(childCode);
  const saveBaselineMutation = useSaveChildMedicalBaselineMutation(childCode);

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setStep1Error(null);
    setVaccineError(null);
    setSelectedClass(initialAcademic?.currentClass ?? "");
    setSchoolName(initialAcademic?.schoolName ?? "");
    setMedicalValues(baselineDtoToFormValues(initialBaseline));
  }, [open, initialAcademic, initialBaseline]);

  const vocationalEligible = isMinorVocationalEligible(childAge, selectedClass);
  const isSubmitting =
    saveAcademicMutation.isPending || saveBaselineMutation.isPending;

  const persistAcademicBaseline = async () => {
    const resolvedSchool =
      schoolName.trim() ||
      (selectedClass === "NOT_ENROLLED" ? "Home / Not Enrolled" : "Enrolled School");

    await saveAcademicMutation.mutateAsync({
      currentClass: selectedClass,
      schoolName: resolvedSchool,
      academicSession:
        initialAcademic?.academicSession?.trim() || getCurrentAcademicSession(),
    });
  };

  const handleNext = () => {
    if (!selectedClass) {
      setStep1Error("Please select your educational level to continue.");
      return;
    }
    setStep1Error(null);
    setStep(2);
  };

  const handleSkipMedical = async () => {
    try {
      await persistAcademicBaseline();
      await saveBaselineMutation.mutateAsync({
        citizenCode,
        isSkipped: true,
        parentConsentGiven: false,
        consentTimestamp: new Date().toISOString(),
        hasImmunization: false,
        administeredVaccines: [],
        hasHmo: false,
        hasCongenitalCondition: false,
      });
      toast.success(
        "Educational level recorded! Medical history postponed to Health & Immunizations."
      );
      onOpenChange(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save minor baseline setup."));
    }
  };

  const handleSubmitAll = async () => {
    if (
      medicalValues.hasImmunization &&
      medicalValues.administeredVaccines.length === 0
    ) {
      setVaccineError("Please select at least one administered vaccine.");
      return;
    }
    setVaccineError(null);

    try {
      await persistAcademicBaseline();
      await saveBaselineMutation.mutateAsync(
        formValuesToBaselinePayload(medicalValues, childAge, citizenCode)
      );
      toast.success("Minor baseline profile successfully established!");
      onOpenChange(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save minor baseline setup."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-stone-200">
        <DialogHeader>
          <div className="flex items-center justify-between gap-2 pr-6">
            <DialogTitle className="font-serif text-lg text-stone-900">
              {step === 1 ? "Minor Education Setup" : "Pediatric Health Baseline"}
            </DialogTitle>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
              Step {step} / 2
            </span>
          </div>
          <DialogDescription className="text-xs text-stone-500">
            {step === 1
              ? `Set current school placement for ${childName}.`
              : `Optional pediatric health history for ${childName}.`}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-4 pt-1">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Current class in school <span className="text-red-500">*</span>
              </label>
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  if (step1Error) setStep1Error(null);
                }}
                className={PROFILE_SELECT_CLASS}
              >
                <option value="" disabled>
                  Choose educational level (Required)
                </option>
                {MINOR_SETUP_EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl.value} value={lvl.value}>
                    {lvl.label}
                  </option>
                ))}
              </select>
              {step1Error && (
                <p className="text-xs text-red-600 font-medium">{step1Error}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Name of school (Optional)
              </label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder={
                  selectedClass === "NOT_ENROLLED"
                    ? "e.g. Home Learning"
                    : "e.g. Demonstration Secondary School"
                }
                className={PROFILE_INPUT_CLASS}
              />
            </div>

            {vocationalEligible && (
              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900">
                <Hammer className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Vocational Craft Track Unlocked</p>
                  <p className="text-emerald-800 mt-0.5 leading-relaxed">
                    Eligible for technical artisanship and secondary digital skills
                    since scholar is over 12 and in JSS 3 or higher.
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 pt-1">
            <ChildMedicalBaselineFields
              values={medicalValues}
              childAge={childAge}
              vaccineError={vaccineError}
              onChange={(next) => {
                setMedicalValues(next);
                if (vaccineError && next.administeredVaccines.length > 0) {
                  setVaccineError(null);
                }
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-stone-100">
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer disabled:opacity-50"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSkipMedical}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer disabled:opacity-50"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  <span>Skip for now</span>
                </button>

                <button
                  type="button"
                  onClick={handleSubmitAll}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{isSubmitting ? "Saving..." : "Save Baseline"}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
