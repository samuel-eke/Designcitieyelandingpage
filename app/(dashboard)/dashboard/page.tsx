"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useAuthStore } from "@/components/auth/authStore";
import { apiClient } from "@/lib/api";
import { motion, AnimatePresence } from "motion/react";
import { Award, User, Megaphone, LayoutDashboard } from "lucide-react";
import { toast } from "sonner";

import { SidebarItem, Opportunity } from "@/components/dashboard/types";
import type { AdultProfileSubTabId } from "@/lib/types/profile";

import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { AnnouncementFeed } from "@/components/dashboard/AnnouncementFeed";
import { DashboardOverviewTab } from "@/components/dashboard/tabs/DashboardOverviewTab";
import { OpportunitiesTab } from "@/components/dashboard/tabs/OpportunitiesTab";
import { ProfileTab } from "@/components/dashboard/tabs/ProfileTab";

function parseValidAge(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num) || num < 0) return null;
  return num;
}

function calculateAgeFromDob(dob: string): number | null {
  const trimmed = dob.trim();
  if (!trimmed) return null;

  let birthYear: number;
  let birthMonth: number;
  let birthDay: number;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    birthYear = Number(isoMatch[1]);
    birthMonth = Number(isoMatch[2]);
    birthDay = Number(isoMatch[3]);
    if (birthMonth < 1 || birthMonth > 12 || birthDay < 1 || birthDay > 31) {
      return null;
    }
  } else {
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) return null;
    birthYear = parsed.getFullYear();
    birthMonth = parsed.getMonth() + 1;
    birthDay = parsed.getDate();
  }

  const today = new Date();
  let years = today.getFullYear() - birthYear;
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();
  if (
    currentMonth < birthMonth ||
    (currentMonth === birthMonth && currentDay < birthDay)
  ) {
    years -= 1;
  }

  return years >= 0 ? years : null;
}

export default function DashboardPage() {
  const { user, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState<string>("overview");
  const [profileSubTab, setProfileSubTab] = useState<AdultProfileSubTabId>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Destructure non-sensitive payload properties from user state
  const {
    address = "",
    age,
    cohortDescription = "",
    dateOfBirth = "",
    gender = "",
    nin = "",
    phoneNumber = "",
    stateOfOrigin = "",
    stateOfResidence = "",
  } = user || {};

  // Extract user details from user auth store or localStorage dynamically
  const citizenName = useMemo(() => {
    if (user?.firstName || user?.lastName) {
      const parts = [user.firstName, user.middleName, user.lastName].filter(Boolean);
      return parts.join(" ");
    }
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("citi_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.firstName || parsed?.lastName) {
            const parts = [parsed.firstName, parsed.middleName, parsed.lastName].filter(Boolean);
            return parts.join(" ");
          }
        } catch (e) { }
      }
    }
    return user?.email ? user.email.split("@")[0] : "";
  }, [user]);

  const citizenEmail = user?.email || "";
  const desiredSupportCode = user?.desiredSupport || "";

  const cohortName =
    user?.cohortName ||
    user?.data?.cohortName ||
    "Unassigned";

  const citizenCode = useMemo(() => {
    if (user?.citizenCode) return user.citizenCode;
    if (user?.data?.citizenCode) return user.data.citizenCode;
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("citi_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed?.citizenCode) return parsed.citizenCode;
        } catch (e) { }
      }
    }
    return "";
  }, [user]);

  // Resolve citizen age from user store or localStorage (numeric age or dateOfBirth)
  const resolvedAge = useMemo<number | null>(() => {
    const candidates: any[] = [];
    if (user) {
      candidates.push(user, user.data, user.user);
    }
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("citi_user");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          candidates.push(parsed, parsed?.data, parsed?.user);
        } catch {
          // Ignore malformed persisted user payload
        }
      }
    }

    for (const candidate of candidates) {
      const parsedAge = parseValidAge(candidate?.age);
      if (parsedAge !== null) return parsedAge;
    }

    for (const candidate of candidates) {
      if (
        typeof candidate?.dateOfBirth === "string" &&
        candidate.dateOfBirth.trim()
      ) {
        const computedAge = calculateAgeFromDob(candidate.dateOfBirth);
        if (computedAge !== null) return computedAge;
      }
    }

    return null;
  }, [user]);

  const canAccessVocational = resolvedAge !== null && resolvedAge >= 18;

  const handleNavigateTab = useCallback((target: string) => {
    if (target === "education" || target === "profile:academics") {
      setActiveTab("profile");
      setProfileSubTab("academics");
      return;
    }
    if (target === "vocational" || target === "profile:job") {
      setActiveTab("profile");
      setProfileSubTab("job");
      return;
    }
    if (target.startsWith("profile:")) {
      const sub = target.slice("profile:".length) as AdultProfileSubTabId;
      setActiveTab("profile");
      setProfileSubTab(sub);
      return;
    }
    setActiveTab(target);
  }, []);

  // Copy citizen code function
  const copyCitizenCode = () => {
    if (!citizenCode) return;
    navigator.clipboard.writeText(citizenCode).then(() => {
      toast.success("Citizen Code copied to clipboard!");
    });
  };

  // Logout
  const handleLogout = async () => {
    await logout();
    window.location.href = "/";
  };

  // Avatar
  const avatarInitials = useMemo(() => {
    if (!citizenName) return "CE";
    const parts = citizenName.trim().split(" ");
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return citizenName.slice(0, 2).toUpperCase();
  }, [citizenName]);

  const [avatarImage, setAvatarImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAvatarImage(event.target.result as string);
          toast.success("Profile photo updated successfully!");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // ── Opportunities State ───────────────────────────────────────────────────
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loadingOpportunities, setLoadingOpportunities] = useState<boolean>(false);
  const [opportunitiesError, setOpportunitiesError] = useState<string | null>(null);
  const [expandedOpportunityId, setExpandedOpportunityId] = useState<string | null>(null);
  const [appliedOpportunities, setAppliedOpportunities] = useState<Record<string, boolean>>({});

  const fetchOpportunities = useCallback(async () => {
    if (!citizenCode) return;
    setLoadingOpportunities(true);
    setOpportunitiesError(null);
    try {
      const res = await apiClient.get<any[]>("/api/citizen/opportunities");
      const mapped: Opportunity[] = (res.data || []).map((opt) => ({
        id: opt.id,
        title: opt.title,
        type: opt.type,
        status: opt.status,
        brief: opt.brief,
        full: opt.fullDescription,
        docs: opt.requiredDocuments ? opt.requiredDocuments.join(", ") : "",
        officerNotes: opt.officerNotes || "",
        assignedOfficerName: opt.assignedOfficerName || "",
        applicationStatus: opt.applicationStatus,
        actionLabel: opt.actionLabel,
      }));
      setOpportunities(mapped);

      const applied: Record<string, boolean> = {};
      (res.data || []).forEach((opt) => {
        if (opt.applicationStatus && opt.applicationStatus !== "NOT_APPLIED") {
          applied[opt.id] = true;
        }
      });
      setAppliedOpportunities(applied);
    } catch (err) {
      console.error("Failed to load opportunities", err);
      setOpportunitiesError("Failed to load matched initiatives from registry.");
      toast.error("Failed to load matched initiatives from registry.");
    } finally {
      setLoadingOpportunities(false);
    }
  }, [citizenCode]);

  useEffect(() => {
    fetchOpportunities();
  }, [fetchOpportunities]);

  const handleApply = async (id: string, title: string) => {
    try {
      await apiClient.post(`/api/citizen/opportunities/${id}/apply`);
      setAppliedOpportunities((prev) => ({ ...prev, [id]: true }));
      setOpportunities((prev) =>
        prev.map((opt) =>
          opt.id === id ? { ...opt, applicationStatus: "SUBMITTED" } : opt
        )
      );
      toast.success(`Application for "${title}" submitted successfully!`);
    } catch (err: any) {
      const errMsg = err.response?.data?.error || "Failed to submit application.";
      toast.error(errMsg);
    }
  };

  // ── Sidebar Items (Education & Vocational consolidated under Profile) ─────
  const sidebarItems: SidebarItem[] = useMemo(
    () => [
      { id: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
      { id: "announcements", label: "Announcements Feed", icon: Megaphone },
      { id: "opportunities", label: "View Initiatives", icon: Award },
      { id: "profile", label: "Profile", icon: User },
    ],
    []
  );

  return (
    <div className="min-h-screen bg-stone-50/60 flex relative font-sans">
      {/* Sidebar Navigation */}
      <DashboardSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        mobileMenuOpen={mobileMenuOpen}
        setMobileMenuOpen={setMobileMenuOpen}
        citizenName={citizenName}
        citizenEmail={citizenEmail}
        cohortName={cohortName}
        avatarInitials={avatarInitials}
        avatarImage={avatarImage}
        fileInputRef={fileInputRef}
        handleAvatarChange={handleAvatarChange}
        handleLogout={handleLogout}
        sidebarItems={sidebarItems}
      />

      {/* Main Content Window */}
      <div className="flex-1 lg:pl-72 flex flex-col min-h-screen">
        {/* Header */}
        <DashboardHeader
          activeTab={activeTab}
          setMobileMenuOpen={setMobileMenuOpen}
          citizenCode={citizenCode}
          copyCitizenCode={copyCitizenCode}
        />

        {/* Dynamic Tab Content */}
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6"
            >
              {activeTab === "overview" && (
                <DashboardOverviewTab
                  cohortName={cohortName}
                  cohortDescription={cohortDescription}
                  desiredSupportCode={desiredSupportCode}
                  matchingOpportunities={opportunities}
                  appliedOpportunities={appliedOpportunities}
                  onApply={handleApply}
                  onNavigateTab={handleNavigateTab}
                  citizenCode={citizenCode}
                  employmentStatus={user?.employmentStatus || user?.data?.employmentStatus || ""}
                  loadingOpportunities={loadingOpportunities}
                  showVocational={canAccessVocational}
                />
              )}

              {activeTab === "announcements" && <AnnouncementFeed />}

              {activeTab === "opportunities" && (
                <OpportunitiesTab
                  desiredSupportCode={desiredSupportCode}
                  matchingOpportunities={opportunities}
                  expandedOpportunityId={expandedOpportunityId}
                  setExpandedOpportunityId={setExpandedOpportunityId}
                  appliedOpportunities={appliedOpportunities}
                  handleApply={handleApply}
                  cohortName={cohortName}
                  isLoading={loadingOpportunities}
                  error={opportunitiesError}
                  onRetry={fetchOpportunities}
                />
              )}

              {activeTab === "profile" && (
                <ProfileTab
                  avatarImage={avatarImage}
                  avatarInitials={avatarInitials}
                  citizenName={citizenName}
                  fileInputRef={fileInputRef}
                  address={address}
                  age={resolvedAge ?? age}
                  dateOfBirth={dateOfBirth}
                  gender={gender}
                  nin={nin}
                  phoneNumber={phoneNumber}
                  stateOfOrigin={stateOfOrigin}
                  stateOfResidence={stateOfResidence}
                  citizenCode={citizenCode}
                  email={citizenEmail}
                  cohortName={cohortName}
                  employmentStatus={user?.employmentStatus || user?.data?.employmentStatus || ""}
                  activeSubTab={profileSubTab}
                  onSubTabChange={setProfileSubTab}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
