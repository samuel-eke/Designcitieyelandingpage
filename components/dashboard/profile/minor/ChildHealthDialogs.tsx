"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useLogChildEncounterMutation,
  useLogChildImmunizationMutation,
} from "@/lib/hooks/useChildProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import { getTodayIsoDate } from "@/lib/utils/profileUtils";
import { ProfileFileUploadField } from "../ProfileFileUploadField";
import { PROFILE_INPUT_CLASS } from "../ProfileFormPrimitives";

// ── Log Immunization Dialog ─────────────────────────────────────────────────

interface ChildImmunizationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childCode?: string | null;
}

export function ChildImmunizationDialog({
  open,
  onOpenChange,
  childCode,
}: ChildImmunizationDialogProps) {
  const [vaccineName, setVaccineName] = useState("");
  const [facilityName, setFacilityName] = useState("");
  const [dateAdministered, setDateAdministered] = useState(() => getTodayIsoDate());
  const [batchNumber, setBatchNumber] = useState("");
  const [cardPhoto, setCardPhoto] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const logMutation = useLogChildImmunizationMutation(childCode);

  useEffect(() => {
    if (open) {
      setVaccineName("");
      setFacilityName("");
      setDateAdministered(getTodayIsoDate());
      setBatchNumber("");
      setCardPhoto(null);
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vaccineName.trim() || !facilityName.trim() || !dateAdministered.trim()) {
      setError("Please fill in vaccine name, healthcare facility, and date administered.");
      return;
    }

    setError(null);
    try {
      await logMutation.mutateAsync({
        vaccineName: vaccineName.trim(),
        facilityName: facilityName.trim(),
        dateAdministered: dateAdministered.trim(),
        batchNumber: batchNumber.trim() || undefined,
        cardPhoto,
      });
      toast.success(`${vaccineName.trim()} logged successfully!`);
      onOpenChange(false);
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to log immunization.");
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-stone-200">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-stone-900">
            Log EPI Immunization
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-500">
            Record routine childhood vaccination and optionally attach a Yellow Card photo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Vaccine Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={vaccineName}
              onChange={(e) => setVaccineName(e.target.value)}
              placeholder="e.g. BCG, Pentavalent, Measles"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Healthcare Facility Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={facilityName}
              onChange={(e) => setFacilityName(e.target.value)}
              placeholder="e.g. Lagos Island General Hospital"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Date Administered <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={dateAdministered}
                onChange={(e) => setDateAdministered(e.target.value)}
                className={PROFILE_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Batch Number (Optional)
              </label>
              <input
                type="text"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                placeholder="e.g. BATCH-9921"
                className={PROFILE_INPUT_CLASS}
              />
            </div>
          </div>

          <ProfileFileUploadField
            file={cardPhoto}
            onFileChange={setCardPhoto}
            accept=".png,.jpg,.jpeg"
            allowedExtensions={[".png", ".jpg", ".jpeg"]}
            maxSizeMb={10}
            label="Immunization Yellow Card Photo (Optional)"
            ctaText="Click to attach Yellow Card photo (PNG / JPG)"
            helperText="Maximum file size: 10 MB"
            accent="emerald"
            error={error}
            onError={setError}
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={logMutation.isPending}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
            >
              {logMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>{logMutation.isPending ? "Saving..." : "Submit Vaccine Log"}</span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Log Clinical Hospital Encounter Dialog ──────────────────────────────────

interface ChildEncounterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  childCode?: string | null;
}

export function ChildEncounterDialog({
  open,
  onOpenChange,
  childCode,
}: ChildEncounterDialogProps) {
  const [hospitalName, setHospitalName] = useState("");
  const [visitDate, setVisitDate] = useState(() => getTodayIsoDate());
  const [ailment, setAilment] = useState("");
  const [treatmentNotes, setTreatmentNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  const logEncounterMutation = useLogChildEncounterMutation(childCode);

  useEffect(() => {
    if (open) {
      setHospitalName("");
      setVisitDate(getTodayIsoDate());
      setAilment("");
      setTreatmentNotes("");
      setError(null);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalName.trim() || !ailment.trim() || !visitDate.trim()) {
      setError("Please provide hospital name, visit date, and diagnosed ailment.");
      return;
    }

    setError(null);
    try {
      await logEncounterMutation.mutateAsync({
        hospitalName: hospitalName.trim(),
        visitDate: visitDate.trim(),
        ailment: ailment.trim(),
        treatmentNotes: treatmentNotes.trim() || undefined,
      });
      toast.success("Hospital visit logged successfully!");
      onOpenChange(false);
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to log hospital visit.");
      setError(msg);
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl bg-white border border-stone-200">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-stone-900">
            Log Hospital Visit
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-500">
            Record clinical encounters, diagnosed symptoms, and prescribed treatments.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Hospital / Clinic Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={hospitalName}
              onChange={(e) => setHospitalName(e.target.value)}
              placeholder="e.g. St. Nicholas Hospital, Lagos"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Visit Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className={PROFILE_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Diagnosed Ailment / Symptoms <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={ailment}
                onChange={(e) => setAilment(e.target.value)}
                placeholder="e.g. Acute Malaria, Fever"
                className={PROFILE_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Treatment &amp; Prescriptions (Optional)
            </label>
            <textarea
              rows={3}
              value={treatmentNotes}
              onChange={(e) => setTreatmentNotes(e.target.value)}
              placeholder="e.g. Coartem 3-day course, Paracetamol"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          {error && <p className="text-xs text-red-600 font-medium">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={logEncounterMutation.isPending}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={logEncounterMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
            >
              {logEncounterMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>
                {logEncounterMutation.isPending
                  ? "Saving..."
                  : "Save Hospital Encounter"}
              </span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
