/**
 * Centralized TanStack Query key factory for Citizen Profile (Adult & Minor/Dependent Tracks).
 */

export const profileQueryKeys = {
  all: ["citizen"] as const,
  profile: () => [...profileQueryKeys.all, "profile"] as const,
  lifecycle: () => [...profileQueryKeys.all, "lifecycle"] as const,
  dependents: () => [...profileQueryKeys.all, "dependents"] as const,
  adult: () => [...profileQueryKeys.all, "adult"] as const,
  adultEducation: () => [...profileQueryKeys.adult(), "education"] as const,
  adultEconomic: () => [...profileQueryKeys.adult(), "economic"] as const,
  adultFamily: () => [...profileQueryKeys.adult(), "family"] as const,
  adultMaternal: () => [...profileQueryKeys.adult(), "maternal"] as const,
  child: (childCode?: string | null) =>
    [...profileQueryKeys.all, "child", childCode?.trim() || "self"] as const,
  childEducation: (childCode?: string | null) =>
    [...profileQueryKeys.child(childCode), "education"] as const,
  childImmunizations: (childCode?: string | null) =>
    [...profileQueryKeys.child(childCode), "immunizations"] as const,
  childEncounters: (childCode?: string | null) =>
    [...profileQueryKeys.child(childCode), "encounters"] as const,
  childMedicalBaseline: (childCode?: string | null) =>
    [...profileQueryKeys.child(childCode), "medical-baseline"] as const,
};
