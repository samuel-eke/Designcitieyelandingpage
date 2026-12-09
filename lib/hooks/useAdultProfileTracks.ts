"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  advanceAdultLevel,
  advanceAdultSemester,
  getAdultEconomicProfile,
  getAdultFamilyProfile,
  getAdultMaternalProfile,
  getAdultTertiaryProfile,
  patchAdultBusiness,
  patchAdultEmployment,
  patchAdultHmo,
  patchAdultRetirement,
  patchAdultVocational,
  saveAdultFamilyProfile,
  saveAdultMaternalProfile,
  saveAdultTertiaryProfile,
  saveLocalEmploymentDetails,
  submitAdultSemesterResult,
} from "@/lib/services/adultProfileService";
import type {
  AdultBusinessPayload,
  AdultEmploymentLocalDetails,
  AdultEmploymentMode,
  AdultFamilyProfilePayload,
  AdultHmoPayload,
  AdultMaternalProfilePayload,
  AdultRetirementPayload,
  AdultSemesterResultUploadInput,
  AdultTertiaryProfilePayload,
} from "@/lib/types/profile";
import { profileQueryKeys } from "./profileQueryKeys";

// ── Queries ─────────────────────────────────────────────────────────────────

export function useAdultTertiaryProfileQuery(enabled = true) {
  return useQuery({
    queryKey: profileQueryKeys.adultEducation(),
    queryFn: getAdultTertiaryProfile,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useAdultEconomicProfileQuery(enabled = true) {
  return useQuery({
    queryKey: profileQueryKeys.adultEconomic(),
    queryFn: getAdultEconomicProfile,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useAdultFamilyProfileQuery(enabled = true) {
  return useQuery({
    queryKey: profileQueryKeys.adultFamily(),
    queryFn: getAdultFamilyProfile,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useAdultMaternalProfileQuery(enabled: boolean) {
  return useQuery({
    queryKey: profileQueryKeys.adultMaternal(),
    queryFn: getAdultMaternalProfile,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

// ── Mutations ───────────────────────────────────────────────────────────────

export function useSaveAdultTertiaryMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdultTertiaryProfilePayload) => saveAdultTertiaryProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEducation() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function useSubmitAdultSemesterResultMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AdultSemesterResultUploadInput) => submitAdultSemesterResult(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEducation() });
    },
  });
}

export function useAdvanceAdultSemesterMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (targetSemester: string) => advanceAdultSemester(targetSemester),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEducation() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function useAdvanceAdultLevelMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      targetLevel,
      nextAcademicSession,
    }: {
      targetLevel: string;
      nextAcademicSession: string;
    }) => advanceAdultLevel(targetLevel, nextAcademicSession),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEducation() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function usePatchAdultHmoMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdultHmoPayload) => patchAdultHmo(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEconomic() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export interface SaveJobVocationInput {
  citizenCode: string;
  mode: AdultEmploymentMode;
  // Learning a skill
  vocationalTradeKind?: string;
  vocationalCenterLocation?: string;
  vocationalDurationMonths?: number;
  // Employed
  employerName?: string;
  employerAddress?: string;
  natureOfEmployment?: string;
  // Local-only extended details
  localDetails: AdultEmploymentLocalDetails;
}

/**
 * Mirrors mobile AdultJobVocationScreen's sequential dual-PATCH flow:
 * ensures vocational training and employment flags remain mutually exclusive.
 */
export function useSaveJobVocationMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (input: SaveJobVocationInput) => {
      if (input.mode === "learningSkill") {
        await patchAdultVocational({
          isUndergoingVocationalTraining: true,
          vocationalTradeKind: input.vocationalTradeKind?.trim() ?? "",
          vocationalCenterLocation: input.vocationalCenterLocation?.trim() ?? "",
          vocationalDurationMonths: input.vocationalDurationMonths,
        });
        await patchAdultEmployment({ isEmployed: false });
      } else if (input.mode === "employed") {
        await patchAdultEmployment({
          isEmployed: true,
          employerName: input.employerName?.trim() ?? "",
          employerAddress: input.employerAddress?.trim() ?? "",
          natureOfEmployment: input.natureOfEmployment ?? "FULL_TIME",
        });
        await patchAdultVocational({ isUndergoingVocationalTraining: false });
      } else {
        await patchAdultEmployment({ isEmployed: false });
        await patchAdultVocational({ isUndergoingVocationalTraining: false });
      }

      saveLocalEmploymentDetails(input.citizenCode, input.localDetails);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEconomic() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function usePatchAdultBusinessMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdultBusinessPayload) => patchAdultBusiness(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEconomic() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function usePatchAdultRetirementMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdultRetirementPayload) => patchAdultRetirement(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultEconomic() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function useSaveAdultFamilyMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdultFamilyProfilePayload) => saveAdultFamilyProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultFamily() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function useSaveAdultMaternalMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdultMaternalProfilePayload) => saveAdultMaternalProfile(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.adultMaternal() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}
