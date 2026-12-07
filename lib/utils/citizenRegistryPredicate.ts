/**
 * CitiEye Admin — Citizen Registry Filter Predicates & Age Brackets
 * Pure client-side filtering helpers for CitizenListItemDto records.
 */

import type { CitizenListItemDto } from "@/lib/types/citieye";

export interface AgeGroupOption {
  id: string;
  label: string;
  minAge?: number;
  maxAge?: number;
}

export const AGE_GROUP_OPTIONS: ReadonlyArray<AgeGroupOption> = [
  { id: "all", label: "All Ages" },
  { id: "0-5", label: "0 - 5", minAge: 0, maxAge: 5 },
  { id: "6-10", label: "6 - 10", minAge: 6, maxAge: 10 },
  { id: "11-15", label: "11 - 15", minAge: 11, maxAge: 15 },
  { id: "16-20", label: "16 - 20", minAge: 16, maxAge: 20 },
  { id: "21-25", label: "21 - 25", minAge: 21, maxAge: 25 },
  { id: "26-30", label: "26 - 30", minAge: 26, maxAge: 30 },
  { id: "31-35", label: "31 - 35", minAge: 31, maxAge: 35 },
  { id: "36-40", label: "36 - 40", minAge: 36, maxAge: 40 },
  { id: "41-45", label: "41 - 45", minAge: 41, maxAge: 45 },
  { id: "46-50", label: "46 - 50", minAge: 46, maxAge: 50 },
  { id: "51-55", label: "51 - 55", minAge: 51, maxAge: 55 },
  { id: "56-60", label: "56 - 60", minAge: 56, maxAge: 60 },
  { id: "61-65", label: "61 - 65", minAge: 61, maxAge: 65 },
  { id: "66-70", label: "66 - 70", minAge: 66, maxAge: 70 },
  { id: "71-75", label: "71 - 75", minAge: 71, maxAge: 75 },
  { id: "76-80", label: "76 - 80", minAge: 76, maxAge: 80 },
  { id: "81-85", label: "81 - 85", minAge: 81, maxAge: 85 },
  { id: "86-90", label: "86 - 90", minAge: 86, maxAge: 90 },
  { id: "91-95", label: "91 - 95", minAge: 91, maxAge: 95 },
  { id: "96-100", label: "96 - 100", minAge: 96, maxAge: 100 },
  { id: "100+", label: "100+", minAge: 101 },
];

export interface CitizenRegistryFilters {
  query?: string;
  stateOfOrigin?: string;
  lga?: string;
  lgaMatchMode?: "exact" | "contains";
  gender?: string;
  cohortName?: string;
  ageGroup?: string;
  page?: number;
  size?: number;
}

/**
 * Matches a CitizenListItemDto against all active Citizen Registry tab filters.
 */
export function matchRegistryCitizenFilter(
  citizen: CitizenListItemDto,
  filters: CitizenRegistryFilters
): boolean {
  if (filters.query && filters.query.trim() !== "") {
    const q = filters.query.trim().toLowerCase();
    const matchesQuery =
      (citizen.fullName && citizen.fullName.toLowerCase().includes(q)) ||
      (citizen.citizenCode && citizen.citizenCode.toLowerCase().includes(q)) ||
      (citizen.lga && citizen.lga.toLowerCase().includes(q)) ||
      (citizen.residenceLga && citizen.residenceLga.toLowerCase().includes(q)) ||
      (citizen.stateOfOrigin && citizen.stateOfOrigin.toLowerCase().includes(q)) ||
      (citizen.stateOfResidence && citizen.stateOfResidence.toLowerCase().includes(q)) ||
      (citizen.cohortName && citizen.cohortName.toLowerCase().includes(q));

    if (!matchesQuery) return false;
  }

  if (filters.stateOfOrigin && filters.stateOfOrigin !== "all") {
    const targetState = filters.stateOfOrigin.trim().toLowerCase();
    if ((citizen.stateOfOrigin || "").trim().toLowerCase() !== targetState) {
      return false;
    }
  }

  if (filters.lga && filters.lga !== "all" && filters.lga.trim() !== "") {
    const targetLga = filters.lga.trim().toLowerCase();
    const originLga = (citizen.lga || "").trim().toLowerCase();
    const resLga = (citizen.residenceLga || "").trim().toLowerCase();

    if (filters.lgaMatchMode === "contains") {
      if (!originLga.includes(targetLga) && !resLga.includes(targetLga)) {
        return false;
      }
    } else if (filters.stateOfOrigin && filters.stateOfOrigin !== "all") {
      if (originLga !== targetLga) {
        return false;
      }
    } else if (originLga !== targetLga && resLga !== targetLga) {
      return false;
    }
  }

  if (filters.gender && filters.gender !== "all") {
    if ((citizen.gender || "").trim().toLowerCase() !== filters.gender.trim().toLowerCase()) {
      return false;
    }
  }

  if (filters.cohortName && filters.cohortName !== "all") {
    if ((citizen.cohortName || "").trim().toLowerCase() !== filters.cohortName.trim().toLowerCase()) {
      return false;
    }
  }

  if (filters.ageGroup && filters.ageGroup !== "all") {
    const group = AGE_GROUP_OPTIONS.find((g) => g.id === filters.ageGroup);
    if (group) {
      if (citizen.age === null || citizen.age === undefined) return false;
      if (group.minAge !== undefined && citizen.age < group.minAge) return false;
      if (group.maxAge !== undefined && citizen.age > group.maxAge) return false;
    }
  }

  return true;
}
