"use client";

import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CloudUpload,
  GraduationCap,
  Loader2,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import {
  TERTIARY_INSTITUTION_TYPES,
  TERTIARY_LEVELS,
  TERTIARY_SEMESTERS,
} from "@/lib/types/profile";
import {
  useAdultTertiaryProfileQuery,
  useAdvanceAdultLevelMutation,
  useAdvanceAdultSemesterMutation,
  useSaveAdultTertiaryMutation,
  useSubmitAdultSemesterResultMutation,
} from "@/lib/hooks/useAdultProfileTracks";
import { extractApiErrorMessage } from "@/lib/services/citizenProfileService";
import {
  computeNextAcademicSession,
  getCurrentAcademicSession,
  getNextInLadder,
  getTodayIsoDate,
} from "@/lib/utils/profileUtils";
import { AcademicProgressionTimeline } from "@/components/dashboard/education/AcademicProgressionTimeline";
import { ProfileFileUploadField } from "../ProfileFileUploadField";
import {
  PROFILE_INPUT_CLASS,
  PROFILE_SELECT_CLASS,
  ProfileSaveBar,
  ProfileTabSkeleton,
  TrackSectionHeader,
} from "../ProfileFormPrimitives";

interface AdultAcademicsSubTabProps {
  citizenCode: string;
  ensureAdultNinVerified: () => boolean;
  onDirtyChange: (dirty: boolean) => void;
}

interface TertiaryFormValues {
  institutionName: string;
  institutionType: string;
  courseOfStudy: string;
  durationOfCourseYears: number;
  currentLevel: string;
  currentSemester: string;
  academicSession: string;
}

const DEFAULT_VALUES: TertiaryFormValues = {
  institutionName: "",
  institutionType: "FEDERAL",
  courseOfStudy: "",
  durationOfCourseYears: 4,
  currentLevel: "100_LEVEL",
  currentSemester: "FIRST_SEMESTER",
  academicSession: getCurrentAcademicSession(),
};

export function AdultAcademicsSubTab({
  citizenCode,
  ensureAdultNinVerified,
  onDirtyChange,
}: AdultAcademicsSubTabProps) {
  const { data: tertiaryProfile, isLoading } = useAdultTertiaryProfileQuery();
  const saveMutation = useSaveAdultTertiaryMutation();
  const uploadMutation = useSubmitAdultSemesterResultMutation();
  const advanceSemesterMutation = useAdvanceAdultSemesterMutation();
  const advanceLevelMutation = useAdvanceAdultLevelMutation();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { isDirty, errors },
  } = useForm<TertiaryFormValues>({
    defaultValues: DEFAULT_VALUES,
  });

  // Transcript upload state
  const [transcriptFile, setTranscriptFile] = useState<File | null>(null);
  const [gpa, setGpa] = useState("");
  const [dateOfIssuance, setDateOfIssuance] = useState(() => getTodayIsoDate());
  const [resultNotes, setResultNotes] = useState("");
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Level advancement state
  const [targetLevel, setTargetLevel] = useState("200_LEVEL");
  const [nextSession, setNextSession] = useState(() =>
    computeNextAcademicSession(DEFAULT_VALUES.academicSession)
  );

  useEffect(() => {
    if (tertiaryProfile) {
      const hydrated: TertiaryFormValues = {
        institutionName: tertiaryProfile.institutionName ?? "",
        institutionType: tertiaryProfile.institutionType ?? "FEDERAL",
        courseOfStudy: tertiaryProfile.courseOfStudy ?? "",
        durationOfCourseYears: tertiaryProfile.durationOfCourseYears ?? 4,
        currentLevel: tertiaryProfile.currentLevel ?? "100_LEVEL",
        currentSemester: tertiaryProfile.currentSemester ?? "FIRST_SEMESTER",
        academicSession:
          tertiaryProfile.academicSession ?? DEFAULT_VALUES.academicSession,
      };
      reset(hydrated);
      setTargetLevel(getNextInLadder(TERTIARY_LEVELS, hydrated.currentLevel));
      setNextSession(computeNextAcademicSession(hydrated.academicSession));
    }
  }, [tertiaryProfile, reset]);

  useEffect(() => {
    onDirtyChange(isDirty);
    return () => onDirtyChange(false);
  }, [isDirty, onDirtyChange]);

  const currentLevel = watch("currentLevel");
  const currentSemester = watch("currentSemester");

  const onSaveStanding = async (values: TertiaryFormValues) => {
    if (!ensureAdultNinVerified()) return;

    try {
      await saveMutation.mutateAsync({
        institutionName: values.institutionName.trim(),
        institutionType: values.institutionType,
        courseOfStudy: values.courseOfStudy.trim(),
        durationOfCourseYears: Number(values.durationOfCourseYears) || 4,
        currentLevel: values.currentLevel,
        currentSemester: values.currentSemester,
        academicSession: values.academicSession.trim(),
      });
      reset(values);
      toast.success("Tertiary education profile updated!");
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to save tertiary education profile."));
    }
  };

  const handleUploadTranscript = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ensureAdultNinVerified()) return;

    if (!transcriptFile) {
      setUploadError("Please attach your semester statement of results or transcript.");
      return;
    }

    let parsedGpa: number | undefined;
    if (gpa.trim()) {
      const num = Number.parseFloat(gpa.trim());
      if (!Number.isFinite(num) || num < 0 || num > 5) {
        setUploadError("GPA must be a number between 0.00 and 5.00.");
        return;
      }
      parsedGpa = num;
    }

    setUploadError(null);
    try {
      await uploadMutation.mutateAsync({
        file: transcriptFile,
        gpa: parsedGpa,
        dateOfIssuance: dateOfIssuance || undefined,
        notes: resultNotes.trim() || undefined,
      });
      toast.success("Semester transcript and GPA uploaded successfully!");
      setTranscriptFile(null);
      setGpa("");
      setResultNotes("");
    } catch (err) {
      const msg = extractApiErrorMessage(err, "Failed to upload semester transcript.");
      setUploadError(msg);
      toast.error(msg);
    }
  };

  const handleAdvanceSemester = async () => {
    if (!ensureAdultNinVerified()) return;
    const nextSem =
      currentSemester === "FIRST_SEMESTER" ? "SECOND_SEMESTER" : "FIRST_SEMESTER";
    try {
      await advanceSemesterMutation.mutateAsync(nextSem);
      toast.success(
        `Advanced to ${nextSem === "SECOND_SEMESTER" ? "2nd Semester" : "1st Semester"}!`
      );
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to advance semester."));
    }
  };

  const handleAdvanceLevel = async () => {
    if (!ensureAdultNinVerified()) return;
    if (!nextSession.trim()) {
      toast.error("Please enter the next academic session (e.g. 2026/2027).");
      return;
    }
    try {
      await advanceLevelMutation.mutateAsync({
        targetLevel,
        nextAcademicSession: nextSession.trim(),
      });
      toast.success(`Advanced to ${targetLevel.replace("_", " ")} (${nextSession.trim()})!`);
    } catch (err) {
      toast.error(extractApiErrorMessage(err, "Failed to advance academic level."));
    }
  };

  if (isLoading) {
    return <ProfileTabSkeleton />;
  }

  return (
    <div className="space-y-6">
      {/* Card 1: Tertiary Higher Education Standing */}
      <form
        onSubmit={handleSubmit(onSaveStanding)}
        className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5"
      >
        <TrackSectionHeader
          icon={GraduationCap}
          iconBg="bg-sky-50"
          iconColor="text-sky-700"
          title="Tertiary Education Standing"
          subtitle="Record your university, polytechnic, or college enrollment, course duration, and current semester."
          badge={
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold bg-sky-50 text-sky-800 border border-sky-200">
              {currentLevel.replace("_", " ")}
            </span>
          }
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">Institution Name</label>
            <input
              type="text"
              placeholder="e.g. University of Lagos, YabaTech"
              className={PROFILE_INPUT_CLASS}
              {...register("institutionName")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">Institution Type</label>
            <select className={PROFILE_SELECT_CLASS} {...register("institutionType")}>
              {TERTIARY_INSTITUTION_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">Course of Study</label>
            <input
              type="text"
              placeholder="e.g. Computer Science, Medicine, Law"
              className={PROFILE_INPUT_CLASS}
              {...register("courseOfStudy")}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Course Duration (Years)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              className={PROFILE_INPUT_CLASS}
              {...register("durationOfCourseYears", {
                valueAsNumber: true,
                min: { value: 1, message: "Minimum duration is 1 year" },
                max: { value: 10, message: "Maximum duration is 10 years" },
              })}
            />
            {errors.durationOfCourseYears && (
              <p className="text-[11px] text-red-600">{errors.durationOfCourseYears.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">Current Level</label>
            <select className={PROFILE_SELECT_CLASS} {...register("currentLevel")}>
              {TERTIARY_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">Current Semester</label>
            <select className={PROFILE_SELECT_CLASS} {...register("currentSemester")}>
              {TERTIARY_SEMESTERS.map((sem) => (
                <option key={sem.value} value={sem.value}>
                  {sem.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5 md:col-span-2">
            <label className="block text-xs font-bold text-stone-700">Academic Session</label>
            <input
              type="text"
              placeholder="e.g. 2025/2026"
              className={PROFILE_INPUT_CLASS}
              {...register("academicSession")}
            />
          </div>
        </div>

        <ProfileSaveBar
          isDirty={isDirty}
          isSaving={saveMutation.isPending}
          saveLabel="Save Higher Education Standing"
          savingLabel="Updating Standing..."
          onReset={() => reset()}
        />
      </form>

      {/* Two-Column Row: Transcript Upload + Semester/Level Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Card 2: Upload Semester Statement of Results / Transcript */}
        <form
          onSubmit={handleUploadTranscript}
          className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-4"
        >
          <TrackSectionHeader
            icon={CloudUpload}
            iconBg="bg-indigo-50"
            iconColor="text-indigo-700"
            title="Upload Semester Transcript"
            subtitle="Attach your statement of results and GPA to unlock semester and level progression."
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">
                Semester GPA (0.00 – 5.00)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="5"
                value={gpa}
                onChange={(e) => setGpa(e.target.value)}
                placeholder="e.g. 4.35"
                className={PROFILE_INPUT_CLASS}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-stone-700">Date of Issuance</label>
              <input
                type="date"
                value={dateOfIssuance}
                onChange={(e) => setDateOfIssuance(e.target.value)}
                className={PROFILE_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-700">
              Notes / Remarks (Optional)
            </label>
            <input
              type="text"
              value={resultNotes}
              onChange={(e) => setResultNotes(e.target.value)}
              placeholder="e.g. Dean's List / First Class Honours standing"
              className={PROFILE_INPUT_CLASS}
            />
          </div>

          <ProfileFileUploadField
            file={transcriptFile}
            onFileChange={setTranscriptFile}
            accept=".pdf,.png,.jpg,.jpeg"
            allowedExtensions={[".pdf", ".png", ".jpg", ".jpeg"]}
            maxSizeMb={10}
            ctaText="Click to select transcript (PDF / PNG / JPG)"
            helperText="Maximum file size: 10 MB"
            accent="sky"
            error={uploadError}
            onError={setUploadError}
          />

          <button
            type="submit"
            disabled={!transcriptFile || uploadMutation.isPending}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-black text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {uploadMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <CloudUpload className="w-4 h-4" />
            )}
            <span>
              {uploadMutation.isPending
                ? "Uploading Transcript..."
                : "Submit Transcript & Record GPA"}
            </span>
          </button>
        </form>

        {/* Card 3: Semester & Level Progression Actions */}
        <div className="bg-white border border-stone-200/80 rounded-2xl p-5 md:p-6 shadow-sm space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <TrackSectionHeader
              icon={TrendingUp}
              iconBg="bg-emerald-50"
              iconColor="text-emerald-700"
              title="Semester & Level Advancement"
              subtitle="Advance sequentially after uploading your semester transcript."
            />

            {/* Advance Semester */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/70 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-stone-900">Advance Semester</h4>
                  <p className="text-[11px] text-stone-500">
                    Current:{" "}
                    <strong>
                      {currentSemester === "FIRST_SEMESTER" ? "1st Semester" : "2nd Semester"}
                    </strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAdvanceSemester}
                  disabled={advanceSemesterMutation.isPending}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {advanceSemesterMutation.isPending ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <ArrowRight className="w-3.5 h-3.5" />
                  )}
                  <span>
                    Move to{" "}
                    {currentSemester === "FIRST_SEMESTER" ? "2nd Semester" : "1st Semester"}
                  </span>
                </button>
              </div>
            </div>

            {/* Advance Level */}
            <div className="p-4 rounded-xl bg-stone-50 border border-stone-200/70 space-y-3">
              <div>
                <h4 className="text-xs font-bold text-stone-900">Promote to Next Level</h4>
                <p className="text-[11px] text-stone-500">
                  Advance to the next academic level and register the upcoming session.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-stone-600">
                    Target Level
                  </label>
                  <select
                    value={targetLevel}
                    onChange={(e) => setTargetLevel(e.target.value)}
                    className={PROFILE_SELECT_CLASS}
                  >
                    {TERTIARY_LEVELS.map((lvl) => (
                      <option key={lvl.value} value={lvl.value}>
                        {lvl.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-stone-600">
                    Next Session
                  </label>
                  <div className="relative">
                    <Calendar className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={nextSession}
                      onChange={(e) => setNextSession(e.target.value)}
                      placeholder="2026/2027"
                      className={`${PROFILE_INPUT_CLASS} pl-9`}
                    />
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={handleAdvanceLevel}
                disabled={advanceLevelMutation.isPending}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-green-700 text-green-800 bg-white hover:bg-green-50 text-xs font-bold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {advanceLevelMutation.isPending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <GraduationCap className="w-4 h-4" />
                )}
                <span>Advance to {targetLevel.replace("_", " ")}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card 4: Consolidated Annual Academic Progression & Result Registry */}
      {citizenCode && (
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-2 px-1">
            <BookOpen className="w-4 h-4 text-green-700" />
            <h4 className="text-sm font-bold font-serif text-stone-900">
              Annual Academic Progression &amp; Result Registry
            </h4>
          </div>
          <AcademicProgressionTimeline citizenCode={citizenCode} />
        </div>
      )}
    </div>
  );
}
