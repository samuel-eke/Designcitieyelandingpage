"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "motion/react";
import {
  Briefcase,
  Building2,
  CloudOff,
  GraduationCap,
  HeartPulse,
  RefreshCw,
  Sparkles,
  User,
  UserRoundCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import type {
  AdultProfileSubTabId,
  CitizenDependentDto,
  CitizenProfileDto,
  MinorProfileSubTabId,
} from "@/lib/types/profile";
import { profileQueryKeys } from "@/lib/hooks/profileQueryKeys";
import {
  useCitizenProfileQuery,
  useDependentsQuery,
  useLifecycleStatusQuery,
} from "@/lib/hooks/useCitizenProfile";
import {
  useChildAcademicProfileQuery,
  useChildMedicalBaselineQuery,
} from "@/lib/hooks/useChildProfileTracks";
import {
  extractApiErrorMessage,
  formatCitizenFullName,
} from "@/lib/services/citizenProfileService";
import { isMinorAcademicIncomplete } from "@/lib/services/childProfileService";
import {
  hasSessionPrompted,
  markSessionPrompted,
} from "@/lib/utils/profileUtils";
import { ProfileHeaderCard } from "@/components/dashboard/profile/ProfileHeaderCard";
import {
  ProfileSubTabBar,
  type ProfileSubTabItem,
} from "@/components/dashboard/profile/ProfileSubTabBar";
import { NinTransitionBanner } from "@/components/dashboard/profile/NinTransitionBanner";
import { AdultNinUpgradeDialog } from "@/components/dashboard/profile/AdultNinUpgradeDialog";
import { UnsavedChangesDialog } from "@/components/dashboard/profile/UnsavedChangesDialog";
import { AdultOverviewSubTab } from "@/components/dashboard/profile/adult/AdultOverviewSubTab";
import { AdultAcademicsSubTab } from "@/components/dashboard/profile/adult/AdultAcademicsSubTab";
import { AdultHealthHmoSubTab } from "@/components/dashboard/profile/adult/AdultHealthHmoSubTab";
import { AdultJobVocationSubTab } from "@/components/dashboard/profile/adult/AdultJobVocationSubTab";
import { AdultBusinessSubTab } from "@/components/dashboard/profile/adult/AdultBusinessSubTab";
import { AdultFamilySubTab } from "@/components/dashboard/profile/adult/AdultFamilySubTab";
import { AdultSeniorWelfareSubTab } from "@/components/dashboard/profile/adult/AdultSeniorWelfareSubTab";
import { MinorOverviewSubTab } from "@/components/dashboard/profile/minor/MinorOverviewSubTab";
import { MinorAcademicsSubTab } from "@/components/dashboard/profile/minor/MinorAcademicsSubTab";
import { MinorHealthSubTab } from "@/components/dashboard/profile/minor/MinorHealthSubTab";
import { MinorBehaviouralTraitsSubTab } from "@/components/dashboard/profile/minor/MinorBehaviouralTraitsSubTab";
import { MinorSetupWizardDialog } from "@/components/dashboard/profile/minor/MinorSetupWizardDialog";

interface ProfileTabProps {
  avatarImage: string | null;
  avatarInitials: string;
  citizenName: string;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  address?: string;
  age?: number;
  dateOfBirth?: string;
  gender?: string;
  nin?: string;
  phoneNumber?: string;
  stateOfOrigin?: string;
  stateOfResidence?: string;
  citizenCode?: string;
  email?: string;
  cohortName?: string;
  employmentStatus?: string;
  activeSubTab?: AdultProfileSubTabId;
  onSubTabChange?: (tab: AdultProfileSubTabId) => void;
}

const ADULT_SUB_TABS: ReadonlyArray<ProfileSubTabItem<AdultProfileSubTabId>> = [
  { id: "overview", label: "Overview", icon: User },
  { id: "academics", label: "Academics", icon: GraduationCap },
  { id: "health", label: "Health & HMO", icon: HeartPulse },
  { id: "job", label: "Job & Vocation", icon: Briefcase },
  { id: "business", label: "Business", icon: Building2 },
  { id: "family", label: "Family", icon: Users },
  { id: "senior", label: "Senior Welfare", icon: UserRoundCheck },
];

const MINOR_SUB_TABS: ReadonlyArray<ProfileSubTabItem<MinorProfileSubTabId>> = [
  { id: "overview", label: "Overview", icon: User },
  { id: "academics", label: "Academics", icon: GraduationCap },
  { id: "health", label: "Health & Immunizations", icon: HeartPulse },
  { id: "traits", label: "Behavioural Traits", icon: Sparkles },
];

type PendingProfileTransition =
  | { type: "adultTab"; tab: AdultProfileSubTabId }
  | { type: "minorTab"; tab: MinorProfileSubTabId }
  | { type: "dependent"; dependent: CitizenDependentDto | null };

export function ProfileTab({
  avatarImage,
  avatarInitials,
  citizenName,
  fileInputRef,
  address,
  age,
  dateOfBirth,
  gender,
  nin,
  phoneNumber,
  stateOfOrigin,
  stateOfResidence,
  citizenCode = "",
  email,
  cohortName,
  employmentStatus,
  activeSubTab: controlledSubTab,
  onSubTabChange,
}: ProfileTabProps) {
  const queryClient = useQueryClient();

  const [internalSubTab, setInternalSubTab] = useState<AdultProfileSubTabId>(
    controlledSubTab ?? "overview"
  );
  const currentAdultSubTab = controlledSubTab ?? internalSubTab;

  const setAdultSubTab = useCallback(
    (next: AdultProfileSubTabId) => {
      if (onSubTabChange) {
        onSubTabChange(next);
      } else {
        setInternalSubTab(next);
      }
    },
    [onSubTabChange]
  );

  // Minor & Parent-Dependent Context State
  const [activeDependent, setActiveDependent] =
    useState<CitizenDependentDto | null>(null);
  const [minorSubTab, setMinorSubTab] =
    useState<MinorProfileSubTabId>("overview");
  const [setupWizardOpen, setSetupWizardOpen] = useState(false);

  // Unsaved-changes guard state (shared across sub-tabs and dependent switcher)
  const [isCurrentTabDirty, setIsCurrentTabDirty] = useState(false);
  const [pendingTransition, setPendingTransition] =
    useState<PendingProfileTransition | null>(null);

  // NIN upgrade modal state
  const [ninDialogOpen, setNinDialogOpen] = useState(false);
  const [ninDialogMandatory, setNinDialogMandatory] = useState(false);

  // Live Core Queries
  const profileQuery = useCitizenProfileQuery();
  const lifecycleQuery = useLifecycleStatusQuery();

  // Build fallback profile from auth store props so the screen never flashes blank
  const fallbackProfile = useMemo<CitizenProfileDto>(() => {
    const nameParts = citizenName.trim().split(/\s+/).filter(Boolean);
    const firstName = nameParts[0] || "Citizen";
    const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : "";
    const middleName =
      nameParts.length > 2 ? nameParts.slice(1, -1).join(" ") : null;

    const resolvedAge = lifecycleQuery.data?.age ?? age ?? 0;
    const isMinorFallback =
      lifecycleQuery.data?.isMinor ?? (resolvedAge > 0 && resolvedAge < 18);

    return {
      citizenCode: lifecycleQuery.data?.citizenCode || citizenCode,
      firstName,
      middleName,
      lastName,
      email: email || null,
      phoneNumber: phoneNumber || null,
      nin: nin || null,
      parentNin: lifecycleQuery.data?.parentNin ?? null,
      gender: lifecycleQuery.data?.gender || gender || null,
      address: address || null,
      stateOfResidence: stateOfResidence || null,
      stateOfOrigin: stateOfOrigin || null,
      dateOfBirth: lifecycleQuery.data?.dateOfBirth || dateOfBirth || null,
      isMinor: isMinorFallback,
      isInGracePeriod:
        lifecycleQuery.data?.isInGracePeriod ??
        (resolvedAge >= 16 && resolvedAge < 18),
      hasNin:
        lifecycleQuery.data?.hasNin ?? Boolean(nin && nin.trim().length > 0),
      cohortName: cohortName || lifecycleQuery.data?.cohort || null,
      dependentsCount: lifecycleQuery.data?.dependentsCount ?? 0,
      age: resolvedAge,
      currentEmploymentStatus: employmentStatus || null,
    };
  }, [
    citizenName,
    citizenCode,
    email,
    phoneNumber,
    nin,
    gender,
    address,
    stateOfResidence,
    stateOfOrigin,
    dateOfBirth,
    age,
    cohortName,
    employmentStatus,
    lifecycleQuery.data,
  ]);

  const resolvedProfile = profileQuery.data ?? fallbackProfile;

  const isMinor = lifecycleQuery.data?.isMinor ?? resolvedProfile.isMinor;
  const isInGracePeriod =
    lifecycleQuery.data?.isInGracePeriod ?? resolvedProfile.isInGracePeriod;
  const isHardBlocked = Boolean(
    lifecycleQuery.data &&
      lifecycleQuery.data.isNinRequired &&
      !lifecycleQuery.data.isInGracePeriod
  );

  const dependentsQuery = useDependentsQuery(!isMinor);

  const effectiveCitizenCode = resolvedProfile.citizenCode || citizenCode;
  const isMinorView = isMinor || activeDependent !== null;
  const apiChildCode = activeDependent?.citizenCode ?? null;
  const storageChildCode = activeDependent?.citizenCode || effectiveCitizenCode;
  const activeChildAge = activeDependent?.age ?? resolvedProfile.age;
  const activeChildName =
    activeDependent?.fullName ?? formatCitizenFullName(resolvedProfile);

  // Shared Minor Academic & Medical Baseline queries (reused by Overview + Wizard auto-open)
  const childAcademicQuery = useChildAcademicProfileQuery(
    apiChildCode,
    isMinorView
  );
  const childBaselineQuery = useChildMedicalBaselineQuery(
    apiChildCode,
    isMinorView
  );

  // Sync deep-link from DashboardOverviewTab (e.g. AcademicProgressionCard -> "academics")
  useEffect(() => {
    if (isMinorView && controlledSubTab === "academics") {
      setMinorSubTab("academics");
    }
  }, [isMinorView, controlledSubTab]);

  // Auto-open Minor Setup Wizard once per session for logged-in Minors with incomplete baseline
  useEffect(() => {
    if (
      !isMinor ||
      activeDependent !== null ||
      !effectiveCitizenCode ||
      childAcademicQuery.isLoading ||
      childAcademicQuery.isError
    ) {
      return;
    }

    const promptKey = `citi_minor_setup_prompted_${effectiveCitizenCode}`;
    if (hasSessionPrompted(promptKey)) return;

    if (isMinorAcademicIncomplete(childAcademicQuery.data)) {
      markSessionPrompted(promptKey);
      setSetupWizardOpen(true);
    }
  }, [
    isMinor,
    activeDependent,
    effectiveCitizenCode,
    childAcademicQuery.isLoading,
    childAcademicQuery.isError,
    childAcademicQuery.data,
  ]);

  // Browser leave warning when any sub-tab has unsaved changes
  useEffect(() => {
    if (!isCurrentTabDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isCurrentTabDirty]);

  // Age-18 mandatory NIN gate (mirrors mobile AdultNinGateHelper)
  const ensureAdultNinVerified = useCallback((): boolean => {
    const status = lifecycleQuery.data;
    if (status && status.isAdult && !status.hasNin) {
      setNinDialogMandatory(true);
      setNinDialogOpen(true);
      return false;
    }
    return true;
  }, [lifecycleQuery.data]);

  const applyTransition = useCallback(
    (transition: PendingProfileTransition) => {
      switch (transition.type) {
        case "adultTab":
          setAdultSubTab(transition.tab);
          break;
        case "minorTab":
          setMinorSubTab(transition.tab);
          break;
        case "dependent":
          setActiveDependent(transition.dependent);
          setMinorSubTab("overview");
          setAdultSubTab("overview");
          break;
      }
    },
    [setAdultSubTab]
  );

  const requestTransition = useCallback(
    (transition: PendingProfileTransition) => {
      if (transition.type === "adultTab" && transition.tab === currentAdultSubTab) {
        return;
      }
      if (transition.type === "minorTab" && transition.tab === minorSubTab) {
        return;
      }
      if (
        transition.type === "dependent" &&
        (transition.dependent?.citizenCode ?? null) ===
          (activeDependent?.citizenCode ?? null)
      ) {
        return;
      }

      if (isCurrentTabDirty) {
        setPendingTransition(transition);
        return;
      }
      applyTransition(transition);
    },
    [
      currentAdultSubTab,
      minorSubTab,
      activeDependent,
      isCurrentTabDirty,
      applyTransition,
    ]
  );

  const handleConfirmDiscard = () => {
    if (!pendingTransition) return;
    setIsCurrentTabDirty(false);
    applyTransition(pendingTransition);
    setPendingTransition(null);
  };

  const handleRefreshAll = async () => {
    await queryClient.invalidateQueries({ queryKey: profileQueryKeys.all });
    toast.success("Profile data refreshed.");
  };

  const isRefreshing =
    profileQuery.isFetching ||
    lifecycleQuery.isFetching ||
    (isMinorView && childAcademicQuery.isFetching);

  const currentTabLabel = isMinorView
    ? (MINOR_SUB_TABS.find((t) => t.id === minorSubTab)?.label ?? "Profile")
    : (ADULT_SUB_TABS.find((t) => t.id === currentAdultSubTab)?.label ?? "Profile");

  // Hard error state only if both live fetch failed and no fallback citizenCode exists
  if (profileQuery.isError && !resolvedProfile.citizenCode) {
    return (
      <div className="max-w-3xl bg-white border border-stone-200/80 rounded-2xl p-8 text-center shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto">
          <CloudOff className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold font-serif text-stone-900">
            Unable to Load Citizen Profile
          </h3>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {extractApiErrorMessage(
              profileQuery.error,
              "We could not reach the citizen registry. Please try again."
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleRefreshAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 hover:bg-green-800 text-white text-xs font-bold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-5xl space-y-6">
      {/* Subtle live sync progress indicator */}
      {isRefreshing && (
        <div className="h-1 w-full bg-green-100 rounded-full overflow-hidden">
          <div className="h-full w-1/3 bg-green-700 rounded-full animate-pulse" />
        </div>
      )}

      {/* Lifecycle Transition Banner (16-17 Grace Period / 18+ Hard Block for Adult self) */}
      {!activeDependent && (
        <NinTransitionBanner
          isInGracePeriod={isInGracePeriod}
          isHardBlocked={isHardBlocked}
          transitionMessage={lifecycleQuery.data?.transitionMessage}
          onOpenUpgrade={(mandatory) => {
            setNinDialogMandatory(mandatory);
            setNinDialogOpen(true);
          }}
        />
      )}

      {/* Persistent Citizen Profile Hero Header + Parent Dependent Context Switcher */}
      <ProfileHeaderCard
        profile={resolvedProfile}
        avatarImage={avatarImage}
        avatarInitials={avatarInitials}
        fileInputRef={fileInputRef}
        isRefreshing={isRefreshing}
        onRefresh={handleRefreshAll}
        dependentsCount={
          dependentsQuery.data?.length ?? resolvedProfile.dependentsCount
        }
        dependents={dependentsQuery.data ?? []}
        activeDependent={activeDependent}
        onSelectDependent={(dependent) =>
          requestTransition({ type: "dependent", dependent })
        }
      />

      {/* Age & Context-Adaptive Partitioning: Minor / Dependent (4 Tabs) vs Adult Self (7 Tabs) */}
      {isMinorView ? (
        <div className="space-y-5">
          <ProfileSubTabBar
            tabs={MINOR_SUB_TABS}
            activeTab={minorSubTab}
            isCurrentTabDirty={isCurrentTabDirty}
            onSelectTab={(tab) => requestTransition({ type: "minorTab", tab })}
            ariaLabel="Minor Profile Sections"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={`${storageChildCode}-${minorSubTab}`}
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {minorSubTab === "overview" && (
                <MinorOverviewSubTab
                  profile={resolvedProfile}
                  activeDependent={activeDependent}
                  academicProfile={childAcademicQuery.data}
                  medicalBaseline={childBaselineQuery.data}
                  onSelectSubTab={(tab) =>
                    requestTransition({ type: "minorTab", tab })
                  }
                  onOpenSetupWizard={() => setSetupWizardOpen(true)}
                />
              )}

              {minorSubTab === "academics" && (
                <MinorAcademicsSubTab
                  childCode={apiChildCode}
                  childAge={activeChildAge}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}

              {minorSubTab === "health" && (
                <MinorHealthSubTab
                  childCode={apiChildCode}
                  citizenCode={storageChildCode}
                  childAge={activeChildAge}
                  onDirtyChange={setIsCurrentTabDirty}
                  onOpenSetupWizard={() => setSetupWizardOpen(true)}
                />
              )}

              {minorSubTab === "traits" && (
                <MinorBehaviouralTraitsSubTab
                  citizenCode={storageChildCode}
                  childName={activeChildName}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      ) : (
        <div className="space-y-5">
          <ProfileSubTabBar
            tabs={ADULT_SUB_TABS}
            activeTab={currentAdultSubTab}
            isCurrentTabDirty={isCurrentTabDirty}
            onSelectTab={(tab) => requestTransition({ type: "adultTab", tab })}
            ariaLabel="Citizen Profile Sections"
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentAdultSubTab}
              role="tabpanel"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              {currentAdultSubTab === "overview" && (
                <AdultOverviewSubTab
                  profile={resolvedProfile}
                  onSelectSubTab={(tab) =>
                    requestTransition({ type: "adultTab", tab })
                  }
                />
              )}

              {currentAdultSubTab === "academics" && (
                <AdultAcademicsSubTab
                  citizenCode={effectiveCitizenCode}
                  ensureAdultNinVerified={ensureAdultNinVerified}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}

              {currentAdultSubTab === "health" && (
                <AdultHealthHmoSubTab
                  profile={resolvedProfile}
                  ensureAdultNinVerified={ensureAdultNinVerified}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}

              {currentAdultSubTab === "job" && (
                <AdultJobVocationSubTab
                  citizenCode={effectiveCitizenCode}
                  employmentStatus={
                    resolvedProfile.currentEmploymentStatus || employmentStatus
                  }
                  ensureAdultNinVerified={ensureAdultNinVerified}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}

              {currentAdultSubTab === "business" && (
                <AdultBusinessSubTab
                  ensureAdultNinVerified={ensureAdultNinVerified}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}

              {currentAdultSubTab === "family" && (
                <AdultFamilySubTab
                  gender={resolvedProfile.gender}
                  ensureAdultNinVerified={ensureAdultNinVerified}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}

              {currentAdultSubTab === "senior" && (
                <AdultSeniorWelfareSubTab
                  ensureAdultNinVerified={ensureAdultNinVerified}
                  onDirtyChange={setIsCurrentTabDirty}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Mandatory / Voluntary Adult NIN Upgrade Dialog */}
      <AdultNinUpgradeDialog
        open={ninDialogOpen}
        mandatory={ninDialogMandatory}
        onOpenChange={setNinDialogOpen}
      />

      {/* Minor 2-Step Onboarding / Baseline Setup Wizard */}
      {isMinorView && (
        <MinorSetupWizardDialog
          open={setupWizardOpen}
          onOpenChange={setSetupWizardOpen}
          childName={activeChildName}
          childAge={activeChildAge}
          childCode={apiChildCode}
          citizenCode={storageChildCode}
          initialAcademic={childAcademicQuery.data}
          initialBaseline={childBaselineQuery.data}
        />
      )}

      {/* Unsaved Changes Confirmation Dialog */}
      <UnsavedChangesDialog
        open={pendingTransition !== null}
        currentTabLabel={currentTabLabel}
        onStay={() => setPendingTransition(null)}
        onDiscard={handleConfirmDiscard}
      />
    </div>
  );
}
