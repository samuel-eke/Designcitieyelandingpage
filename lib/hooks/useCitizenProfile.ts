"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "@/components/auth/authStore";
import {
  getCitizenDependents,
  getCitizenProfile,
  getLifecycleStatus,
  upgradeAdultNin,
} from "@/lib/services/citizenProfileService";
import { profileQueryKeys } from "./profileQueryKeys";

export function useCitizenProfileQuery(enabled = true) {
  return useQuery({
    queryKey: profileQueryKeys.profile(),
    queryFn: getCitizenProfile,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useLifecycleStatusQuery(enabled = true) {
  return useQuery({
    queryKey: profileQueryKeys.lifecycle(),
    queryFn: getLifecycleStatus,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useDependentsQuery(enabled: boolean) {
  return useQuery({
    queryKey: profileQueryKeys.dependents(),
    queryFn: getCitizenDependents,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}

export function useUpgradeAdultNinMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (nin: string) => upgradeAdultNin(nin),
    onSuccess: ({ token }) => {
      if (token) {
        useAuthStore.getState().setAccessToken(token);
      }
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.lifecycle() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}
