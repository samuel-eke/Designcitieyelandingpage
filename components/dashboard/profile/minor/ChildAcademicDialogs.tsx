"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, GraduationCap, Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { BASIC_EDUCATION_LADDER } from "@/lib/types/profile";
import {
  usePromoteChildClassMutation,
  useSubmitChildTermResultMutation,
} from "@/lib/hooks/useChildProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  computeNextAcademicSession,
  getNextInLadder,
  getTodayIsoDate,
} from "@/lib/utils/profileUtils";
import { ProfileFileUploadField } from "../ProfileFileUploadField";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
} from "../ProfileFormPrimitives";

// ── Report Card Upload Dialog ───────────────────────────────────────────────

interface ChildReportCardUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialTerm: number;
  childCode?: string | null;
}

export function ChildReportCardUploadDialog({
  open,
  onOpenChange,
  initialTerm,
  childCode,
}: ChildReportCardUploadDialogProps) {
  const [selectedTerm, setSelectedTerm] = useState(initialTerm);
  const [score, setScore] = useState("82.40");
  const [file, setFile] = useState<File | null>(null);
  const [dateOfIssuance, setDateOfIssuance] = useState(() => getTodayIsoDate());
  const [notes, setNotes] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const uploadMutation = useSubmitChildTermResultMutation(childCode);

  useEffect(() => {
    if (open) {
      setSelectedTerm(initialTerm);
      setScore("82.40");
      setFile(null);
      setDateOfIssuance(getTodayIsoDate());
      setNotes("");
      setValidationError(null);
    }
  }, [open, initialTerm]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedScore = Number.parseFloat(score.trim());
    if (!Number.isFinite(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      setValidationError("Score must be a percentage between 0 and 100.");
      return;
    }
    if (!file) {
      setValidationError("Please attach a report card document or photo.");
      return;
    }

    setValidationError(null);
    try {
      await uploadMutation.mutateAsync({
        termNumber: selectedTerm,
        aggregateScore: parsedScore,
        file,
        dateOfIssuance: dateOfIssuance.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      toast.success(`Term ${selectedTerm} report card uploaded successfully!`);
      onOpenChange(false);
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to upload term report card.");
      setValidationError(msg);
      toast.error(msg);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white border border-stone-200">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-stone-900">
            Submit Report Card
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-500">
            Upload terminal statement of results and overall percentage score.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Term Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              School Term <span className="text-red-500">*</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((t) => {
                const active = selectedTerm === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setSelectedTerm(t)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? "bg-green-50 text-green-800 border-green-600"
                        : "bg-white text-stone-600 border-stone-200 hover:border-green-400"
                    }`}
                  >
                    Term {t}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Overall Percentage (0–100) <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="e.g. 84.50"
                className={PROFILE_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Date of Issuance
              </label>
              <input
                type="date"
                value={dateOfIssuance}
                onChange={(e) => setDateOfIssuance(e.target.value)}
                className={PROFILE_INPUT_CLASS}
              />
            </div>
          </div>

          <ProfileFileUploadField
            file={file}
            onFileChange={setFile}
            accept=".pdf,.png,.jpg,.jpeg"
            allowedExtensions={[".pdf", ".png", ".jpg", ".jpeg"]}
            maxSizeMb={10}
            label="Report Card Document File (PDF / Image)"
            ctaText="Click to select report card (PDF / PNG / JPG)"
            helperText="Maximum file size: 10 MB"
            accent="green"
            required
            error={validationError}
            onError={setValidationError}
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Remarks or Position in Class (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. 2nd Position in Class of 38"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={uploadMutation.isPending}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
            >
              {uploadMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>
                {uploadMutation.isPending
                  ? "Submitting..."
                  : `Submit & Record Term ${selectedTerm} Result`}
              </span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ── Gate 2 Annual Class Promotion Dialog ────────────────────────────────────

interface ChildPromotionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentClass: string;
  currentSession: string;
  childCode?: string | null;
}

export function ChildPromotionDialog({
  open,
  onOpenChange,
  currentClass,
  currentSession,
  childCode,
}: ChildPromotionDialogProps) {
  const [targetClass, setTargetClass] = useState(() =>
    getNextInLadder(BASIC_EDUCATION_LADDER, currentClass)
  );
  const [nextAcademicSession, setNextAcademicSession] = useState(() =>
    computeNextAcademicSession(currentSession)
  );

  const promoteMutation = usePromoteChildClassMutation(childCode);

  useEffect(() => {
    if (open) {
      setTargetClass(getNextInLadder(BASIC_EDUCATION_LADDER, currentClass));
      setNextAcademicSession(computeNextAcademicSession(currentSession));
    }
  }, [open, currentClass, currentSession]);

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nextAcademicSession.trim()) {
      toast.error("Please provide the next academic session (e.g. 2026/2027).");
      return;
    }

    try {
      await promoteMutation.mutateAsync({
        targetClass,
        nextAcademicSession: nextAcademicSession.trim(),
      });
      toast.success(
        `Promoted to ${targetClass.replace(/_/g, " ")} successfully!`
      );
      onOpenChange(false);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to promote class."));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl bg-white border border-stone-200">
        <DialogHeader>
          <DialogTitle className="font-serif text-lg text-stone-900">
            Gate 2: Annual Class Promotion
          </DialogTitle>
          <DialogDescription className="text-xs text-stone-500">
            Advance to the next academic ladder class.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-green-50 border border-green-200 text-xs text-green-900">
          <ShieldCheck className="w-4 h-4 text-green-700 shrink-0 mt-0.5" />
          <p className="font-semibold leading-relaxed">
            Prerequisites Verified: Terms 1, 2, and 3 report cards and scores have
            all been submitted.
          </p>
        </div>

        <form onSubmit={handleConfirm} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Target Next Class Grade <span className="text-red-500">*</span>
            </label>
            <select
              value={targetClass}
              onChange={(e) => setTargetClass(e.target.value)}
              className={PROFILE_SELECT_CLASS}
            >
              {BASIC_EDUCATION_LADDER.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Next Academic Session (YYYY/YYYY) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={nextAcademicSession}
              onChange={(e) => setNextAcademicSession(e.target.value)}
              placeholder="2026/2027"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              disabled={promoteMutation.isPending}
              className="px-4 py-2.5 rounded-xl border border-stone-200 text-xs font-semibold text-stone-600 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={promoteMutation.isPending}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm cursor-pointer disabled:opacity-60"
            >
              {promoteMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <GraduationCap className="w-4 h-4" />
              )}
              <span>
                Confirm Promotion to {targetClass.replace(/_/g, " ")}
              </span>
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
