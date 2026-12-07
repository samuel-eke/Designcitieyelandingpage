/**
 * CitiEye Admin — TanStack Query Keys for Citizen Registry Analytics
 * Rooted under ["analytics", "citizens"] so useRefreshAnalytics() invalidates them automatically.
 */

export const citizenRegistryKeys = {
  all: ["analytics", "citizens"] as const,
  dataset: (stateScope?: string) =>
    [...citizenRegistryKeys.all, "dataset", { stateScope: stateScope || "ALL" }] as const,
  server: (params: Record<string, unknown>) =>
    [...citizenRegistryKeys.all, "server", params] as const,
};
