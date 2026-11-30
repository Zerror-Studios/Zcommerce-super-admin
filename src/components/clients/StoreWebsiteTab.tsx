/**
 * Store detail › Website (spec 14 §3.5, backend PRD-053 §5.4)
 *
 * Zerror's side of the store's editable website: the settings (switch,
 * menu style, link paths, fixed pages, revalidate webhook) and the
 * homepage layout. One `platformWebsite` read for both cards, kept off the
 * shared tenant fragment. Reads `platform:tenants:read`; changes
 * `platform:tenants:manage` (MFA and CSRF handled by the Apollo client).
 */

import { usePlatformWebsite } from "../../hooks/use-platform-website";
import { PLATFORM_PERMISSIONS } from "../../lib/permissions";
import { useAuth } from "../../providers/AuthProvider";
import type { Client } from "../../types";
import { SkelLine } from "../common/SkeletonBits";
import { Card, EmptyState, ErrorState } from "../ui";
import { IconGlobe } from "../ui/icons";
import { StoreHomepageLayoutCard } from "./StoreHomepageLayoutCard";
import { StoreWebsiteSettingsCard } from "./StoreWebsiteSettingsCard";

// ─── Constants ────────────────────────────────────────────────────────────

/** Rows each loading card draws. */
const SKELETON_ROWS = 4;

// ─── Types ────────────────────────────────────────────────────────────────

export interface StoreWebsiteTabProps {
  client: Client;
}

// ─── Component ────────────────────────────────────────────────────────────

export function StoreWebsiteTab({ client }: StoreWebsiteTabProps) {
  const { can } = useAuth();
  const canRead = can(PLATFORM_PERMISSIONS.TENANTS_READ);
  const canManage = can(PLATFORM_PERMISSIONS.TENANTS_MANAGE);

  if (!canRead) {
    return (
      <Card>
        <EmptyState
          icon={IconGlobe}
          title="Your role can't see store websites"
          description="Ask a platform owner for store access."
        />
      </Card>
    );
  }

  return <WebsiteCards client={client} canManage={canManage} />;
}

function WebsiteCards({ client, canManage }: { client: Client; canManage: boolean }) {
  const { website, error, refetch, store } = usePlatformWebsite(client.id);

  if (error && !website) {
    return (
      <Card title="Website">
        <ErrorState inline title="Couldn't load the store's website settings." onRetry={() => void refetch()} />
      </Card>
    );
  }

  if (!website) {
    return (
      <>
        {["Website settings", "Homepage layout"].map((title) => (
          <Card key={title} title={title} aria-busy>
            <ul className="flex flex-col gap-3">
              {Array.from({ length: SKELETON_ROWS }, (_, index) => (
                <li key={index}>
                  <SkelLine className="w-2/3" />
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </>
    );
  }

  return (
    <>
      {/* Remounts on each settings version, so a reload after a conflict shows the server's values. */}
      <StoreWebsiteSettingsCard
        key={website.version}
        client={client}
        website={website}
        canManage={canManage}
        onSaved={store}
        onReload={() => void refetch()}
      />
      <StoreHomepageLayoutCard client={client} website={website} canManage={canManage} onSaved={store} />
    </>
  );
}

export default StoreWebsiteTab;
