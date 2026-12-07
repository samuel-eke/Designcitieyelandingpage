/**
 * CitiEye Admin — Bulk Citizen Registry Dataset Query
 * Fetches the complete citizen registry dataset by paginating through the server's
 * max page size (100) in batches, then caches all records for client-side filtering.
 */

import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api";
import type { CitizenListItemDto, PagedResult } from "@/lib/types/citieye";
import type { CitizenRegistryFilters } from "@/lib/utils/citizenRegistryPredicate";
import { citizenRegistryKeys } from "./citizenRegistryQueryKeys";

/**
 * Maximum page size accepted by the Spring Boot backend.
 * The server clamps any `size` above this to 100, so we paginate in batches of 100.
 */
export const SERVER_MAX_PAGE_SIZE = 100;

/**
 * Maximum dataset size for client-side in-memory filtering before switching to server mode.
 */
export const REGISTRY_CLIENT_FILTERING_THRESHOLD = 5000;

export interface CitizenRegistryDatasetResult {
  records: CitizenListItemDto[];
  totalServerElements: number;
  exceededThreshold: boolean;
}

/**
 * Fetch a single page of citizen registry items from /api/analytics/citizens.
 */
export async function fetchAnalyticsCitizensPage(
  filters: CitizenRegistryFilters
): Promise<PagedResult<CitizenListItemDto>> {
  const params = new URLSearchParams();
  if (filters.query) params.append("query", filters.query);
  if (filters.stateOfOrigin) params.append("stateOfOrigin", filters.stateOfOrigin);
  if (filters.lga) params.append("lga", filters.lga);
  if (filters.gender) params.append("gender", filters.gender);
  if (filters.cohortName) params.append("cohortName", filters.cohortName);
  if (filters.page !== undefined) params.append("page", String(filters.page));
  if (filters.size !== undefined) params.append("size", String(filters.size));

  const response = await apiClient.get<PagedResult<CitizenListItemDto>>(
    `/api/analytics/citizens?${params.toString()}`
  );
  return response.data;
}

/**
 * Fetches all pages of the citizen registry from the backend when within threshold.
 * Short-circuits after page 0 if totalElements exceeds REGISTRY_CLIENT_FILTERING_THRESHOLD.
 */
async function fetchAllRegistryCitizens(
  stateScope?: string
): Promise<CitizenRegistryDatasetResult> {
  const scopedState = stateScope && stateScope !== "all" ? stateScope : undefined;

  const firstPage = await fetchAnalyticsCitizensPage({
    stateOfOrigin: scopedState,
    page: 0,
    size: SERVER_MAX_PAGE_SIZE,
  });

  const totalServerElements = firstPage.totalElements ?? 0;
  const totalPages = firstPage.totalPages ?? 1;

  if (totalServerElements > REGISTRY_CLIENT_FILTERING_THRESHOLD) {
    return {
      records: firstPage.content ?? [],
      totalServerElements,
      exceededThreshold: true,
    };
  }

  const allRecords: CitizenListItemDto[] = [...(firstPage.content ?? [])];

  if (totalPages > 1) {
    const remainingPageNumbers = Array.from(
      { length: totalPages - 1 },
      (_, i) => i + 1
    );

    const BATCH_SIZE = 5;
    for (let i = 0; i < remainingPageNumbers.length; i += BATCH_SIZE) {
      const batch = remainingPageNumbers.slice(i, i + BATCH_SIZE);
      const batchResults = await Promise.all(
        batch.map((pageNum) =>
          fetchAnalyticsCitizensPage({
            stateOfOrigin: scopedState,
            page: pageNum,
            size: SERVER_MAX_PAGE_SIZE,
          })
        )
      );

      for (const result of batchResults) {
        if (result.content) {
          allRecords.push(...result.content);
        }
      }
    }
  }

  return {
    records: allRecords,
    totalServerElements,
    exceededThreshold: false,
  };
}

interface UseCitizenRegistryDatasetOptions {
  stateScope?: string;
  enabled?: boolean;
}

export function useCitizenRegistryDataset({
  stateScope,
  enabled = true,
}: UseCitizenRegistryDatasetOptions = {}) {
  return useQuery<CitizenRegistryDatasetResult, Error>({
    queryKey: citizenRegistryKeys.dataset(stateScope),
    queryFn: () => fetchAllRegistryCitizens(stateScope),
    staleTime: 5 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
    refetchOnWindowFocus: false,
    placeholderData: (prev) => prev,
    enabled,
  });
}
