"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  advanceChildTerm,
  getChildAcademicProfile,
  getChildClinicalEncounters,
  getChildImmunizations,
  getChildMedicalBaseline,
  logChildClinicalEncounter,
  logChildImmunization,
  promoteChildClass,
  saveChildAcademicProfile,
  saveChildMedicalBaseline,
  submitChildTermResult,
} from "@/lib/services/childProfileService";
import type {
  ChildAcademicProfilePayload,
  ChildClinicalEncounterPayload,
  ChildImmunizationInput,
  ChildMedicalBaselineDto,
  ChildPromoteClassPayload,
  ChildTermResultUploadInput,
} from "@/lib/types/profile";
import { profileQueryKeys } from "./profileQueryKeys";

// ── Queries ─────────────────────────────────────────────────────────────────

export function useChildAcademicProfileQuery(
  childCode?: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: profileQueryKeys.childEducation(childCode),
    queryFn: () => getChildAcademicProfile(childCode),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useChildImmunizationsQuery(
  childCode?: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: profileQueryKeys.childImmunizations(childCode),
    queryFn: () => getChildImmunizations(childCode),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useChildEncountersQuery(
  childCode?: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: profileQueryKeys.childEncounters(childCode),
    queryFn: () => getChildClinicalEncounters(childCode),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useChildMedicalBaselineQuery(
  childCode?: string | null,
  enabled = true
) {
  return useQuery({
    queryKey: profileQueryKeys.childMedicalBaseline(childCode),
    queryFn: () => getChildMedicalBaseline(childCode),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

// ── Mutations ───────────────────────────────────────────────────────────────

export function useSaveChildAcademicProfileMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChildAcademicProfilePayload) =>
      saveChildAcademicProfile(payload, childCode),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childEducation(childCode),
      });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.dependents() });
    },
  });
}

export function useSubmitChildTermResultMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<ChildTermResultUploadInput, "childCode">) =>
      submitChildTermResult({ ...input, childCode }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childEducation(childCode),
      });
    },
  });
}

export function useAdvanceChildTermMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (targetTerm: number) => advanceChildTerm(targetTerm, childCode),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childEducation(childCode),
      });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function usePromoteChildClassMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChildPromoteClassPayload) =>
      promoteChildClass(payload, childCode),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childEducation(childCode),
      });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.dependents() });
    },
  });
}

export function useLogChildImmunizationMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<ChildImmunizationInput, "childCode">) =>
      logChildImmunization({ ...input, childCode }),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childImmunizations(childCode),
      });
    },
  });
}

export function useLogChildEncounterMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: ChildClinicalEncounterPayload) =>
      logChildClinicalEncounter(payload, childCode),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childEncounters(childCode),
      });
    },
  });
}

export function useSaveChildMedicalBaselineMutation(childCode?: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (baseline: ChildMedicalBaselineDto) =>
      saveChildMedicalBaseline(baseline, childCode),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: profileQueryKeys.childMedicalBaseline(childCode),
      });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}
