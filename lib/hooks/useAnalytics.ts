"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import type {
  AnalyticsSummaryDto,
  PagedResult,
  CitizenListItemDto,
  CitizenProfileAnalyticsDto,
} from "@/lib/types/citieye";
import {
  matchRegistryCitizenFilter,
  type CitizenRegistryFilters,
} from "@/lib/utils/citizenRegistryPredicate";
import { sliceToPagedResult } from "@/lib/utils/paginateRecords";
import { citizenRegistryKeys } from "./citizenRegistryQueryKeys";
import {
  fetchAnalyticsCitizensPage,
  REGISTRY_CLIENT_FILTERING_THRESHOLD,
  useCitizenRegistryDataset,
} from "./useCitizenRegistryDataset";

export type { CitizenRegistryFilters };

// ---------------------------------------------------------------------------
// 1. Analytics Summary Metrics Hook
// ---------------------------------------------------------------------------

export function useAnalyticsSummary(enabled: boolean = true) {
  return useQuery<AnalyticsSummaryDto, Error>({
    queryKey: ["analytics", "summary"],
    queryFn: async () => {
      const response = await apiClient.get<AnalyticsSummaryDto>("/api/analytics/summary");
      return response.data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes cache stale time
    enabled,
  });
}

// ---------------------------------------------------------------------------
// 2. Dual-Mode Citizen Registry Hook (In-Memory Dataset + Server Fallback)
// ---------------------------------------------------------------------------

export interface UseCitizenRegistryOptions {
  enabled?: boolean;
}

export interface UseCitizenRegistryResult {
  data: PagedResult<CitizenListItemDto> | undefined;
  rawRecords: CitizenListItemDto[];
  filteredCount: number;
  isLoading: boolean;
  isServerMode: boolean;
  error: Error | null;
  refetch: () => Promise<any>;
}

export function useCitizenRegistry(
  filters: CitizenRegistryFilters,
  options: UseCitizenRegistryOptions = {}
): UseCitizenRegistryResult {
  const enabled = options.enabled ?? true;
  const [forceServerMode, setForceServerMode] = useState(false);

  const datasetQuery = useCitizenRegistryDataset({
    enabled: enabled && !forceServerMode,
  });

  const totalServerCount = datasetQuery.data?.totalServerElements ?? 0;
  const isServerMode =
    forceServerMode ||
    Boolean(datasetQuery.data?.exceededThreshold) ||
    totalServerCount > REGISTRY_CLIENT_FILTERING_THRESHOLD;

  useEffect(() => {
    if (
      (datasetQuery.data?.exceededThreshold ||
        totalServerCount > REGISTRY_CLIENT_FILTERING_THRESHOLD) &&
      !forceServerMode
    ) {
      setForceServerMode(true);
    }
  }, [datasetQuery.data?.exceededThreshold, totalServerCount, forceServerMode]);

  const serverQuery = useQuery<PagedResult<CitizenListItemDto>, Error>({
    queryKey: citizenRegistryKeys.server({ ...filters }),
    queryFn: () => fetchAnalyticsCitizensPage(filters),
    enabled: enabled && isServerMode,
    placeholderData: (prev) => prev,
    staleTime: 30 * 1000,
  });

  const { clientPagedResult, filteredCount } = useMemo(() => {
    if (isServerMode || !datasetQuery.data?.records) {
      return {
        clientPagedResult: undefined,
        filteredCount: 0,
      };
    }

    const filtered = datasetQuery.data.records.filter((citizen) =>
      matchRegistryCitizenFilter(citizen, filters)
    );
    const paged = sliceToPagedResult(filtered, filters.page ?? 0, filters.size ?? 10);

    return {
      clientPagedResult: paged,
      filteredCount: filtered.length,
    };
  }, [isServerMode, datasetQuery.data?.records, filters]);

  if (isServerMode) {
    return {
      data: serverQuery.data,
      rawRecords: serverQuery.data?.content ?? [],
      filteredCount: serverQuery.data?.totalElements ?? 0,
      isLoading: serverQuery.isLoading,
      isServerMode: true,
      error: serverQuery.error,
      refetch: serverQuery.refetch,
    };
  }

  return {
    data: clientPagedResult,
    rawRecords: datasetQuery.data?.records ?? [],
    filteredCount,
    isLoading: datasetQuery.isLoading,
    isServerMode: false,
    error: datasetQuery.error,
    refetch: datasetQuery.refetch,
  };
}

// ---------------------------------------------------------------------------
// 3. Detailed Citizen Profile Inspection Hook
// ---------------------------------------------------------------------------

export function useCitizenDetail(citizenCode: string | null) {
  return useQuery<CitizenProfileAnalyticsDto, Error>({
    queryKey: ["analytics", "citizens", "detail", citizenCode],
    queryFn: async () => {
      if (!citizenCode) throw new Error("Citizen code is required");
      const response = await apiClient.get<CitizenProfileAnalyticsDto>(
        `/api/analytics/citizens/${citizenCode}`
      );
      return response.data;
    },
    enabled: !!citizenCode, // Only run if a code is provided
  });
}

// ---------------------------------------------------------------------------
// 4. Manual View Refresh Hook (Super Admin)
// ---------------------------------------------------------------------------

export function useRefreshAnalytics() {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error>({
    mutationKey: ["refreshAnalytics"],
    mutationFn: async () => {
      const response = await apiClient.post<{ message: string }>("/api/analytics/refresh");
      return response.data;
    },
    onSuccess: () => {
      // Invalidate active React Query caches so dashboard updates immediately
      queryClient.invalidateQueries({ queryKey: ["analytics"] });
    },
  });
}

// ---------------------------------------------------------------------------
// 5. Health & Education Records Hooks
// ---------------------------------------------------------------------------

export interface HealthRecord {
  id: number;
  citizenCode: string;
  officerCode: string;
  recordType: string;
  description: string;
  notes: string | null;
  loggedAt: string;
}

export interface EducationRecord {
  id: number;
  citizenCode: string;
  officerCode: string;
  recordType: string;
  institutionName: string;
  academicYear: string;
  classGrade: string | null;
  attendanceRate: number | null;
  loggedAt: string;
  subjectGrades: Record<string, string> | null;
}

export function useHealthRecords(citizenCode: string | null) {
  return useQuery<HealthRecord[], Error>({
    queryKey: ["health", "records", citizenCode],
    queryFn: async () => {
      if (!citizenCode) return [];
      const response = await apiClient.get<HealthRecord[]>(
        `/api/field-officers/health/records/${citizenCode}`
      );
      return response.data;
    },
    enabled: !!citizenCode,
  });
}

export function useEducationRecords(citizenCode: string | null) {
  return useQuery<EducationRecord[], Error>({
    queryKey: ["education", "records", citizenCode],
    queryFn: async () => {
      if (!citizenCode) return [];
      const response = await apiClient.get<EducationRecord[]>(
        `/api/field-officers/education/records/${citizenCode}`
      );
      return response.data;
    },
    enabled: !!citizenCode,
  });
}

export function useDeleteHealthRecord() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, number>({
    mutationKey: ["deleteHealthRecord"],
    mutationFn: async (recordId) => {
      await apiClient.delete(`/api/field-officers/health/records/${recordId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "records"] });
    },
  });
}

export function useDeleteEducationRecord() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, number>({
    mutationKey: ["deleteEducationRecord"],
    mutationFn: async (recordId) => {
      await apiClient.delete(`/api/field-officers/education/records/${recordId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["education", "records"] });
    },
  });
}

export function useUpdateHealthRecord() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, { id: number; data: Partial<HealthRecord> }>({
    mutationKey: ["updateHealthRecord"],
    mutationFn: async ({ id, data }) => {
      await apiClient.put(`/api/field-officers/health/records/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health", "records"] });
    },
  });
}

export function useUpdateEducationRecord() {
  const queryClient = useQueryClient();
  return useMutation<void, Error, { id: number; data: Partial<EducationRecord> }>({
    mutationKey: ["updateEducationRecord"],
    mutationFn: async ({ id, data }) => {
      await apiClient.put(`/api/field-officers/education/records/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["education", "records"] });
    },
  });
}

export interface PublishContentPayload {
  title: string;
  cmsContent: string;
  contentCategory: string;
  pictureUrl?: string;
  targetCohortId?: number | null;
  targetStateResidence?: string | null;
  targetStateOrigin?: string | null;
}

export function usePublishContent() {
  return useMutation<any, Error, PublishContentPayload>({
    mutationKey: ["publishContent"],
    mutationFn: async (payload) => {
      const response = await apiClient.post<any>("/api/admin/content/new", payload);
      return response.data;
    },
  });
}
