/**
 * Citizen API Service
 *
 * Typed async wrappers around `apiClient` for live citizen-facing endpoints.
 * All functions throw on non-2xx responses; callers should handle errors.
 */

import { apiClient } from "@/lib/api";
import type { PostDto } from "@/lib/types/citieye";

// ---------------------------------------------------------------------------
// Admin CMS Feed — GET /api/citizen/dashboard
// ---------------------------------------------------------------------------

/**
 * Fetches the personalised list of admin posts targeting this citizen.
 *
 * The server resolves the citizen from the JWT principal and matches posts
 * against their cohortId, stateResidence, stateOrigin, and desiredSupport.
 * Posts with all target fields null are broadcast to every citizen.
 *
 * @returns Array of PostDto (may be empty if no posts match the citizen's profile)
 */
export async function getDashboardFeed(): Promise<PostDto[]> {
  const response = await apiClient.get<PostDto[]>("/api/citizen/dashboard");
  return response.data;
}
