/**
 * One store's website settings and homepage layout (backend PRD-053 §5.4)
 *
 * `PlatformWebsite` has no `id`, so Apollo can't merge a mutation's answer
 * into the read by itself: `store(website)` writes it back to the
 * `PLATFORM_WEBSITE` query for this store, and every Website tab mutation
 * calls it with the `PlatformWebsite` it returns.
 */

import { useApolloClient, useQuery } from "@apollo/client";
import { useCallback } from "react";

import { PLATFORM_WEBSITE } from "../graphql/website";
import type { PlatformWebsite } from "../types/platform-api";

// ─── Types ────────────────────────────────────────────────────────────────

interface PlatformWebsiteData {
  platformWebsite: PlatformWebsite;
}

// ─── Hook ─────────────────────────────────────────────────────────────────

export function usePlatformWebsite(tenantId: string) {
  const apollo = useApolloClient();
  const query = useQuery<PlatformWebsiteData>(PLATFORM_WEBSITE, {
    variables: { tenantId },
    fetchPolicy: "cache-and-network",
  });

  const store = useCallback(
    (website: PlatformWebsite | null | undefined) => {
      if (!website) return;
      apollo.writeQuery<PlatformWebsiteData>({
        query: PLATFORM_WEBSITE,
        variables: { tenantId },
        data: { platformWebsite: website },
      });
    },
    [apollo, tenantId],
  );

  return {
    website: (query.data ?? query.previousData)?.platformWebsite ?? null,
    loading: query.loading,
    error: query.error,
    refetch: query.refetch,
    store,
  };
}
