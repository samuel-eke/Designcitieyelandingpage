"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  CheckCircle2,
  CloudUpload,
  GraduationCap,
  Hammer,
  Info,
  Loader2,
  Lock,
  School,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { MINOR_SETUP_EDUCATION_LEVELS } from "@/lib/types/profile";
import {
  canPromoteChild,
  getTermResult,
  hasTermResult,
} from "@/lib/services/childProfileService";
import {
  useAdvanceChildTermMutation,
  useChildAcademicProfileQuery,
  useSaveChildAcademicProfileMutation,
} from "@/lib/hooks/useChildProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  getCurrentAcademicSession,
  getTodayIsoDate,
  isMinorVocationalEligible,
} from "@/lib/utils/profileUtils";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";
import {
  ChildPromotionDialog,
  ChildReportCardUploadDialog,
} from "./ChildAcademicDialogs";

interface MinorAcademicsSubTabProps {
  childCode?: string | null;
  childAge: number;
  onDirtyChange: (dirty: boolean) => void;
}

interface PlacementFormValues {
  schoolName: string;
  currentClass: string;
  academicSession: string;
  enrollmentDate: string;
}

export function MinorAcademicsSubTab({
  childCode,
  childAge,
  onDirtyChange,
}: MinorAcademicsSubTabProps) {
  const { data: academicProfile, isLoading } =
    useChildAcademicProfileQuery(childCode);
  const savePlacementMutation = useSaveChildAcademicProfileMutation(childCode);
  const advanceTermMutation = useAdvanceChildTermMutation(childCode);

  const [uploadModalTerm, setUploadModalTerm] = useState<number | null>(null);
  const [promotionModalOpen, setPromotionModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, errors },
  } = useForm<PlacementFormValues>({
    defaultValues: {
      schoolName: "",
      currentClass: "PRIMARY_1",
      academicSession: getCurrentAcademicSession(),
      enrollmentDate: getTodayIsoDate(),
    },
  });

  useEffect(() => {
    if (academicProfile) {
      reset({
        schoolName: academicProfile.schoolName ?? "",
        currentClass: academicProfile.currentClass || "PRIMARY_1",
        academicSession:
          academicProfile.academicSession || getCurrentAcademicSession(),
        enrollmentDate: academicProfile.enrollmentDate || getTodayIsoDate(),
      });
    }
  }, [academicProfile, reset]);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const watchedClass = watch("currentClass");
  const vocationalEligible = isMinorVocationalEligible(childAge, watchedClass);

  const onSavePlacement = async (values: PlacementFormValues) => {
    try {
      await savePlacementMutation.mutateAsync({
        schoolName: values.schoolName.trim(),
        currentClass: values.currentClass,
        academicSession:
          values.academicSession.trim() || getCurrentAcademicSession(),
        enrollmentDate: values.enrollmentDate || getTodayIsoDate(),
        currentTerm: academicProfile?.currentTerm ?? 1,
      });
      reset(values);
      toast.success("Basic education placement saved successfully!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save school placement."));
    }
  };

  const handleAdvanceTerm = async (targetTerm: number) => {
    try {
      await advanceTermMutation.mutateAsync(targetTerm);
      toast.success(`Advanced to Term ${targetTerm} successfully!`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to advance term."));
    }
  };

  if (isLoading) {
    return <ProfileTabSkeleton />;
  }

  const isEnrolled = Boolean(academicProfile?.schoolName?.trim());
  const currentClassDisplay = isEnrolled
    ? (academicProfile?.currentClass || "PRIMARY_1").replace(/_/g, " ")
    : "Not Enrolled";

  const hasTerm1 = hasTermResult(academicProfile, 1);
  const hasTerm2 = hasTermResult(academicProfile, 2);
  const hasTerm3 = hasTermResult(academicProfile, 3);
  const canPromote = canPromoteChild(academicProfile);
  const currentTerm = academicProfile?.currentTerm ?? 1;

  return (
    <div className="space-y-6">
      {/* Baseline Enrollment Rule Notice Banner */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-sky-50 border border-sky-200 text-xs text-sky-900">
        <Info className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Baseline Registration Rule Active: </strong>
          {isEnrolled
            ? `Enrolled at ${currentClassDisplay}. Report cards for previous classes are not required. Tracking starts forward.`
            : "No school enrollment recorded yet. Register school details below to begin 3-term academic tracking."}
        </p>
      </div>

      {/* Inline Editable School & Class Placement Card */}
      <form
        onSubmit={handleSubmit(onSavePlacement)}
        className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
      >
        <TrackSectionHeader
          icon={School}
          iconBg="bg-sky-50"
          iconColor="text-sky-700"
          title="Basic Education Placement"
          subtitle="Register or update enrolled school, current class grade, and academic session."
          badge={
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
              {currentClassDisplay}
            </span>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              School Name
            </label>
            <input
              type="text"
              placeholder="e.g. Government Secondary School"
              className={PROFILE_INPUT_CLASS}
              {...register("schoolName")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Current Class Grade <span className="text-red-500">*</span>
            </label>
            <select
              className={PROFILE_SELECT_CLASS}
              {...register("currentClass", { required: "Class is required" })}
            >
              {MINOR_SETUP_EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
            {errors.currentClass && (
              <p className="text-xs text-red-600">{errors.currentClass.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Academic Session
            </label>
            <input
              type="text"
              placeholder="e.g. 2025/2026"
              className={PROFILE_INPUT_CLASS}
              {...register("academicSession")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Enrollment Date
            </label>
            <input
              type="date"
              className={PROFILE_INPUT_CLASS}
              {...register("enrollmentDate")}
            />
          </div>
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

        <ProfileSaveBar
          isDirty={isDirty}
          isSaving={savePlacementMutation.isPending}
          saveLabel="Save School Placement"
          savingLabel="Saving Placement..."
          onReset={() => reset()}
        />
      </form>

      {/* Two-Column Row: 3-Term Sequential Ladder + Gate 2 Promotion Barrier */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* 3-Term Ladder (2 columns) */}
        <div className="lg:col-span-2 bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
          <TrackSectionHeader
            icon={GraduationCap}
            iconBg="bg-green-50"
            iconColor="text-green-700"
            title="3-Term Academic Ladder"
            subtitle={
              isEnrolled
                ? `${academicProfile?.schoolName} • Session ${academicProfile?.academicSession || getCurrentAcademicSession()}`
                : "Upload terminal report cards sequentially across Terms 1, 2, and 3."
            }
            badge={
              <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-stone-100 text-stone-700 border border-stone-200">
                TERM {currentTerm} ACTIVE
              </span>
            }
          />

          <div className="space-y-3">
            {[
              {
                term: 1,
                isCompleted: hasTerm1,
                isLocked: false,
                nextTerm: 2,
              },
              {
                term: 2,
                isCompleted: hasTerm2,
                isLocked: !hasTerm1,
                nextTerm: 3,
              },
              {
                term: 3,
                isCompleted: hasTerm3,
                isLocked: !hasTerm2,
                nextTerm: null,
              },
            ].map(({ term, isCompleted, isLocked, nextTerm }) => {
              const isActive = currentTerm === term;
              const result = getTermResult(academicProfile, term);

              return (
                <div
                  key={term}
                  className={`p-4 rounded-xl border transition-colors ${
                    isCompleted
                      ? "bg-green-50/50 border-green-500/50"
                      : isActive
                        ? "bg-white border-green-600 shadow-xs"
                        : "bg-stone-50/70 border-stone-200"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                          isCompleted
                            ? "bg-green-700 text-white"
                            : isLocked
                              ? "bg-stone-200 text-stone-500"
                              : "bg-green-100 text-green-800"
                        }`}
                      >
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : isLocked ? (
                          <Lock className="w-3.5 h-3.5" />
                        ) : (
                          term
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-bold text-stone-900">Term {term}</p>
                        <p className="text-xs text-stone-500">
                          {isCompleted && result ? (
                            <span className="text-green-800 font-semibold">
                              Score: {result.aggregateScore.toFixed(1)}% • Result
                              Uploaded
                            </span>
                          ) : isLocked ? (
                            `Locked until Term ${term - 1} result is uploaded`
                          ) : (
                            "Active Term • Upload report card to advance"
                          )}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        isCompleted
                          ? "bg-green-100 text-green-800"
                          : isLocked
                            ? "bg-stone-200 text-stone-600"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {isCompleted ? "Done" : isLocked ? "Locked" : "Active"}
                    </span>
                  </div>

                  {isActive && !isCompleted && (
                    <div className="mt-3 pt-3 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => setUploadModalTerm(term)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>Upload Term {term} Report Card</span>
                      </button>
                    </div>
                  )}

                  {isActive && isCompleted && nextTerm !== null && (
                    <div className="mt-3 pt-3 border-t border-green-200/60">
                      <button
                        type="button"
                        onClick={() => handleAdvanceTerm(nextTerm)}
                        disabled={advanceTermMutation.isPending}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
                      >
                        {advanceTermMutation.isPending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ArrowRight className="w-3.5 h-3.5" />
                        )}
                        <span>Gate 1: Advance to Term {nextTerm}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Gate 2: Annual Class Promotion Barrier Card */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-start justify-between gap-2 pb-3 border-b border-stone-100">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className={`w-5 h-5 ${
                  canPromote ? "text-green-700" : "text-amber-600"
                }`}
              />
              <h4 className="text-sm font-bold font-serif text-stone-900">
                Gate 2: Annual Promotion
              </h4>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                canPromote
                  ? "bg-green-100 text-green-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {canPromote ? "UNLOCKED" : "GATED"}
            </span>
          </div>

          <p className="text-xs text-stone-500 leading-relaxed">
            Advancement to the next academic ladder class unlocks once report cards
            and aggregate scores for Terms 1, 2, and 3 are all uploaded.
          </p>

          <ul className="space-y-2 text-xs">
            {[
              { label: "Term 1 Result Uploaded", done: hasTerm1 },
              { label: "Term 2 Result Uploaded", done: hasTerm2 },
              { label: "Term 3 Result Uploaded", done: hasTerm3 },
            ].map((item) => (
              <li key={item.label} className="flex items-center gap-2">
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-green-700 shrink-0" />
                ) : (
                  <span className="w-4 h-4 rounded-full border-2 border-stone-300 shrink-0" />
                )}
                <span
                  className={
                    item.done
                      ? "font-semibold text-stone-900"
                      : "text-stone-500"
                  }
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>

          <button
            type="button"
            disabled={!canPromote}
            onClick={() => setPromotionModalOpen(true)}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold shadow-sm transition-colors disabled:bg-stone-200 disabled:text-stone-500 cursor-pointer disabled:cursor-not-allowed"
          >
            {canPromote ? (
              <GraduationCap className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
            <span>
              {canPromote
                ? "Promote to Next Class"
                : "Promote to Next Class (Locked)"}
            </span>
          </button>
        </div>
      </div>

      {/* Modals */}
      <ChildReportCardUploadDialog
        open={uploadModalTerm !== null}
        onOpenChange={(next) => !next && setUploadModalTerm(null)}
        initialTerm={uploadModalTerm ?? currentTerm}
        childCode={childCode}
      />

      <ChildPromotionDialog
        open={promotionModalOpen}
        onOpenChange={setPromotionModalOpen}
        currentClass={academicProfile?.currentClass || "PRIMARY_1"}
        currentSession={
          academicProfile?.academicSession || getCurrentAcademicSession()
        }
        childCode={childCode}
      />
    </div>
  );
}
