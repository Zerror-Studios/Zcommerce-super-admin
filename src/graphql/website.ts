/**
 * Store website layout (backend PRD-053 §5.4, §10.1 "Console")
 *
 * The store page's Website tab: the per-store switch, menu style, route
 * templates, fixed pages and revalidate webhook, and the homepage section
 * layout (add, edit, delete, reorder). Reads need `platform:tenants:read`,
 * every mutation `platform:tenants:manage` (MFA and the CSRF header, sent
 * by the one Apollo client). `PlatformWebsite` has no `id`, so every
 * mutation writes its answer back to `PLATFORM_WEBSITE` (see
 * `hooks/use-platform-website.ts`). The revalidate secret is returned once,
 * by the rotate mutation only.
 */

import { gql } from "@apollo/client";

// ─── Fragments ────────────────────────────────────────────────────────────

export const PLATFORM_WEBSITE_FIELDS = gql`
  fragment PlatformWebsiteFields on PlatformWebsite {
    tenantId
    enabled
    enabledAt
    menuStyle
    pages {
      key
      label
      path
    }
    routes {
      product
      collection
      lookbook
      blogPost
    }
    revalidateUrl
    revalidateSecretSet
    sections {
      _id
      position
      type
      name
      limits {
        slidesMin
        slidesMax
        products
        tiles
        items
        quotesMin
        quotesMax
        posts
        headingMax
        subTextMax
        textMax
        buttonTextMax
      }
      hasContent
      edited
    }
    version
  }
`;

// ─── Queries ──────────────────────────────────────────────────────────────

/** One store's website settings and homepage layout (`tenants:read`). */
export const PLATFORM_WEBSITE = gql`
  ${PLATFORM_WEBSITE_FIELDS}
  query PlatformWebsite($tenantId: ID!) {
    platformWebsite(tenantId: $tenantId) {
      ...PlatformWebsiteFields
    }
  }
`;

// ─── Mutations ────────────────────────────────────────────────────────────

/** Only the changed settings, with `expectedVersion` (`VERSION_CONFLICT`). */
export const UPDATE_PLATFORM_WEBSITE_SETTINGS = gql`
  ${PLATFORM_WEBSITE_FIELDS}
  mutation UpdatePlatformWebsiteSettings(
    $tenantId: ID!
    $input: PlatformWebsiteSettingsInput!
  ) {
    updatePlatformWebsiteSettings(tenantId: $tenantId, input: $input) {
      ...PlatformWebsiteFields
    }
  }
`;

export const ADD_PLATFORM_HOMEPAGE_SECTION = gql`
  ${PLATFORM_WEBSITE_FIELDS}
  mutation AddPlatformHomepageSection(
    $tenantId: ID!
    $input: PlatformHomepageSectionInput!
  ) {
    addPlatformHomepageSection(tenantId: $tenantId, input: $input) {
      ...PlatformWebsiteFields
    }
  }
`;

/** A type change wipes content: `SECTION_HAS_CONTENT` until `confirmReset`. */
export const UPDATE_PLATFORM_HOMEPAGE_SECTION = gql`
  ${PLATFORM_WEBSITE_FIELDS}
  mutation UpdatePlatformHomepageSection(
    $tenantId: ID!
    $sectionId: ID!
    $input: PlatformHomepageSectionUpdateInput!
    $confirmReset: Boolean
  ) {
    updatePlatformHomepageSection(
      tenantId: $tenantId
      sectionId: $sectionId
      input: $input
      confirmReset: $confirmReset
    ) {
      ...PlatformWebsiteFields
    }
  }
`;

export const DELETE_PLATFORM_HOMEPAGE_SECTION = gql`
  ${PLATFORM_WEBSITE_FIELDS}
  mutation DeletePlatformHomepageSection($tenantId: ID!, $sectionId: ID!) {
    deletePlatformHomepageSection(tenantId: $tenantId, sectionId: $sectionId) {
      ...PlatformWebsiteFields
    }
  }
`;

/** Every section id once, in the new order (`ORDER_INCOMPLETE`). */
export const REORDER_PLATFORM_HOMEPAGE_SECTIONS = gql`
  ${PLATFORM_WEBSITE_FIELDS}
  mutation ReorderPlatformHomepageSections(
    $tenantId: ID!
    $sectionIds: [ID!]!
  ) {
    reorderPlatformHomepageSections(
      tenantId: $tenantId
      sectionIds: $sectionIds
    ) {
      ...PlatformWebsiteFields
    }
  }
`;

/** The new secret as a string, shown once. */
export const ROTATE_PLATFORM_WEBSITE_REVALIDATE_SECRET = gql`
  mutation RotatePlatformWebsiteRevalidateSecret($tenantId: ID!) {
    rotatePlatformWebsiteRevalidateSecret(tenantId: $tenantId)
  }
`;
