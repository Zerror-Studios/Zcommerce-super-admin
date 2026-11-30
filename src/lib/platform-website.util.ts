/**
 * Store website rules (backend PRD-053 §5.1, §5.4, §10 deviation 3)
 *
 * Pure helpers for the store page's Website tab: section type labels, the
 * limits each type takes (a copy of core `WEBSITE_LIMIT_RULES` in
 * `packages/core/src/website/website-limits.ts`: keep it equal), the
 * limits form, the one-line summary, reordering, and the settings form
 * (routes, fixed pages, revalidate URL) with the same checks as core
 * `normaliseWebsiteRoutes` / `normaliseWebsitePages`. The server checks
 * everything again; these only catch mistakes before the round trip.
 */

import type {
  PlatformHomepageSection,
  PlatformWebsite,
  PlatformWebsiteMenuStyle,
  PlatformWebsitePage,
  PlatformWebsiteRoutes,
  PlatformWebsiteSectionLimits,
  PlatformWebsiteSectionLimitsInput,
  PlatformWebsiteSectionType,
  PlatformWebsiteSettingsInput,
} from "../types/platform-api";

// ─── Types ────────────────────────────────────────────────────────────────

export type WebsiteLimitKey = keyof PlatformWebsiteSectionLimitsInput;

export interface WebsiteLimitField {
  key: WebsiteLimitKey;
  label: string;
  min: number;
  max: number;
  /** The console's starting value (the server has none for some counts). */
  initial: number;
}

export type WebsiteLimitsDraft = Partial<Record<WebsiteLimitKey, string>>;
export type WebsiteLimitsErrors = Partial<Record<WebsiteLimitKey, string>>;

export interface WebsitePageDraft {
  key: string;
  label: string;
  path: string;
}

export interface WebsiteSettingsDraft {
  enabled: boolean;
  menuStyle: PlatformWebsiteMenuStyle;
  routes: PlatformWebsiteRoutes;
  pages: WebsitePageDraft[];
  revalidateUrl: string;
}

/** Keyed by the server's `extensions.field` (`routes.product`, `pages.0.key`…). */
export type WebsiteSettingsErrors = Record<string, string | undefined>;

// ─── Constants ────────────────────────────────────────────────────────────

export const WEBSITE_SECTION_NAME_MAX_LENGTH = 60;
export const WEBSITE_BLOG_POST_COUNT = 3;
export const WEBSITE_MAX_PAGES = 50;
export const WEBSITE_PAGE_KEY_PATTERN = /^[a-z0-9-]{1,40}$/;
export const WEBSITE_PAGE_LABEL_MAX_LENGTH = 40;
export const WEBSITE_PAGE_PATH_MAX_LENGTH = 200;
export const WEBSITE_ROUTE_MAX_LENGTH = 200;
export const WEBSITE_SLUG_PLACEHOLDER = "{slug}";
const PATH_PATTERN = /^\/(?!\/)[^\s\\]*$/;

export const WEBSITE_SECTION_TYPES: {
  type: PlatformWebsiteSectionType;
  label: string;
  hint: string;
}[] = [
  { type: "ANNOUNCEMENT", label: "Announcement bar", hint: "On/off, one line of text and a link." },
  { type: "HERO", label: "Hero banner / slider", hint: "Slides with images, heading and a button." },
  { type: "COLLECTION_SHOWCASE", label: "Collection showcase", hint: "The first products of a collection, automatically." },
  { type: "FEATURED_PRODUCTS", label: "Featured products", hint: "Products the merchant picks, one per slot." },
  { type: "TILES", label: "Category / collection tiles", hint: "A fixed number of collection tiles." },
  { type: "PROMO", label: "Image + text banner", hint: "One image with a heading, text and a button." },
  { type: "LOOKBOOK", label: "Lookbook feature", hint: "One lookbook with a heading and a button." },
  { type: "BLOG", label: "Blog posts", hint: "The latest 3 published posts, automatically." },
  { type: "USPS", label: "Text strip / USPs", hint: "A fixed number of items: icon, title and a line." },
  { type: "TESTIMONIALS", label: "Testimonials", hint: "Customer quotes: name, text, optional photo." },
];

const HEADING = { min: 1, max: 200, initial: 60 };
const SUB_TEXT = { min: 1, max: 300, initial: 140 };
const BUTTON_TEXT = { min: 1, max: 40, initial: 24 };

/**
 * The limits each type takes, in form order. Ranges and text caps follow
 * core; the starting counts the server leaves open (hero slides, featured
 * products, USP items) come from spec §3.3 / §3.4 examples.
 */
export const WEBSITE_LIMIT_FIELDS: Record<PlatformWebsiteSectionType, WebsiteLimitField[]> = {
  ANNOUNCEMENT: [{ key: "textMax", label: "Text, max characters", min: 1, max: 120, initial: 80 }],
  HERO: [
    { key: "slidesMin", label: "Fewest slides", min: 1, max: 10, initial: 1 },
    { key: "slidesMax", label: "Most slides", min: 1, max: 10, initial: 5 },
    { key: "headingMax", label: "Heading, max characters", ...HEADING },
    { key: "subTextMax", label: "Sub-text, max characters", ...SUB_TEXT },
    { key: "buttonTextMax", label: "Button text, max characters", ...BUTTON_TEXT },
  ],
  COLLECTION_SHOWCASE: [
    { key: "products", label: "Products shown", min: 1, max: 24, initial: 8 },
    { key: "headingMax", label: "Heading, max characters", ...HEADING },
    { key: "subTextMax", label: "Sub-text, max characters", ...SUB_TEXT },
    { key: "buttonTextMax", label: "Button text, max characters", ...BUTTON_TEXT },
  ],
  FEATURED_PRODUCTS: [
    { key: "products", label: "Product slots", min: 1, max: 24, initial: 4 },
    { key: "headingMax", label: "Heading, max characters", ...HEADING },
    { key: "subTextMax", label: "Sub-text, max characters", ...SUB_TEXT },
  ],
  TILES: [
    { key: "tiles", label: "Tiles", min: 1, max: 12, initial: 4 },
    { key: "headingMax", label: "Tile label, max characters", min: 1, max: 200, initial: 30 },
  ],
  PROMO: [
    { key: "headingMax", label: "Heading, max characters", ...HEADING },
    { key: "textMax", label: "Text, max characters", min: 1, max: 600, initial: 300 },
    { key: "buttonTextMax", label: "Button text, max characters", ...BUTTON_TEXT },
  ],
  LOOKBOOK: [
    { key: "headingMax", label: "Heading, max characters", ...HEADING },
    { key: "buttonTextMax", label: "Button text, max characters", ...BUTTON_TEXT },
  ],
  BLOG: [{ key: "headingMax", label: "Heading, max characters", ...HEADING }],
  USPS: [
    { key: "items", label: "Items", min: 3, max: 4, initial: 3 },
    { key: "headingMax", label: "Item title, max characters", min: 1, max: 200, initial: 40 },
    { key: "textMax", label: "Item line, max characters", min: 1, max: 120, initial: 80 },
  ],
  TESTIMONIALS: [
    { key: "quotesMin", label: "Fewest quotes", min: 1, max: 6, initial: 3 },
    { key: "quotesMax", label: "Most quotes", min: 1, max: 6, initial: 6 },
    { key: "textMax", label: "Quote, max characters", min: 1, max: 600, initial: 300 },
  ],
};

export const WEBSITE_ROUTE_FIELDS: { key: keyof PlatformWebsiteRoutes; label: string }[] = [
  { key: "product", label: "Product page" },
  { key: "collection", label: "Collection page" },
  { key: "lookbook", label: "Lookbook page" },
  { key: "blogPost", label: "Blog post page" },
];

export const WEBSITE_MENU_STYLES: { value: PlatformWebsiteMenuStyle; label: string; hint: string }[] = [
  { value: "DROPDOWN", label: "Dropdown", hint: "Plain dropdown lists." },
  { value: "MEGA", label: "Mega menu", hint: "Top items can carry up to 2 image tiles." },
];

// ─── Labels and summary ───────────────────────────────────────────────────

export function websiteSectionTypeLabel(type: PlatformWebsiteSectionType): string {
  return WEBSITE_SECTION_TYPES.find((entry) => entry.type === type)?.label ?? "Section";
}

function plural(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

function rangeLabel(min: number | null, max: number | null, one: string, many: string): string | null {
  if (min === null || max === null) return null;
  return min === max ? plural(min, one, many) : `${min}–${max} ${many}`;
}

/** "1–5 slides · heading 60", the key limits of a section on one line. */
export function websiteLimitsSummary(
  type: PlatformWebsiteSectionType,
  limits: PlatformWebsiteSectionLimits,
): string {
  const parts: (string | null)[] = [];
  switch (type) {
    case "HERO":
      parts.push(rangeLabel(limits.slidesMin, limits.slidesMax, "slide", "slides"));
      break;
    case "TESTIMONIALS":
      parts.push(rangeLabel(limits.quotesMin, limits.quotesMax, "quote", "quotes"));
      break;
    case "COLLECTION_SHOWCASE":
      parts.push(limits.products !== null ? plural(limits.products, "product", "products") : null);
      break;
    case "FEATURED_PRODUCTS":
      parts.push(limits.products !== null ? plural(limits.products, "product slot", "product slots") : null);
      break;
    case "TILES":
      parts.push(limits.tiles !== null ? plural(limits.tiles, "tile", "tiles") : null);
      break;
    case "USPS":
      parts.push(limits.items !== null ? plural(limits.items, "item", "items") : null);
      break;
    case "BLOG":
      parts.push(plural(limits.posts ?? WEBSITE_BLOG_POST_COUNT, "post", "posts"));
      break;
    default:
      break;
  }
  if (limits.headingMax !== null) parts.push(`heading ${limits.headingMax}`);
  if (limits.textMax !== null) parts.push(`text ${limits.textMax}`);
  return parts.filter((part): part is string => !!part).join(" · ");
}

// ─── Limits form ──────────────────────────────────────────────────────────

/** The form values for a type: the section's own limits, else the starting values. */
export function websiteLimitsDraftOf(
  type: PlatformWebsiteSectionType,
  limits?: PlatformWebsiteSectionLimits | null,
): WebsiteLimitsDraft {
  const draft: WebsiteLimitsDraft = {};
  for (const field of WEBSITE_LIMIT_FIELDS[type]) {
    const value = limits?.[field.key];
    draft[field.key] = String(typeof value === "number" ? value : field.initial);
  }
  return draft;
}

/** Checks the form and builds the input with only the type's keys. */
export function websiteLimitsInputOf(
  type: PlatformWebsiteSectionType,
  draft: WebsiteLimitsDraft,
): { input: PlatformWebsiteSectionLimitsInput; errors: WebsiteLimitsErrors } {
  const input: PlatformWebsiteSectionLimitsInput = {};
  const errors: WebsiteLimitsErrors = {};
  for (const field of WEBSITE_LIMIT_FIELDS[type]) {
    const raw = (draft[field.key] ?? "").trim();
    const value = Number(raw);
    if (!raw || !Number.isInteger(value)) {
      errors[field.key] = "Enter a whole number.";
    } else if (value < field.min || value > field.max) {
      errors[field.key] = `Between ${field.min} and ${field.max}.`;
    } else {
      input[field.key] = value;
    }
  }
  const ranges: [WebsiteLimitKey, WebsiteLimitKey][] = [
    ["slidesMin", "slidesMax"],
    ["quotesMin", "quotesMax"],
  ];
  for (const [minKey, maxKey] of ranges) {
    const min = input[minKey];
    const max = input[maxKey];
    if (min !== undefined && max !== undefined && min > max) {
      errors[maxKey] = "Can't be below the fewest.";
    }
  }
  return { input, errors };
}

export function validateWebsiteSectionName(name: string): string | undefined {
  const trimmed = name.trim();
  if (!trimmed) return "Give the section a name.";
  if (trimmed.length > WEBSITE_SECTION_NAME_MAX_LENGTH) {
    return `At most ${WEBSITE_SECTION_NAME_MAX_LENGTH} characters.`;
  }
  return undefined;
}

// ─── Order ────────────────────────────────────────────────────────────────

/** The sections in position order. */
export function sortedWebsiteSections(sections: PlatformHomepageSection[]): PlatformHomepageSection[] {
  return [...sections].sort((a, b) => a.position - b.position);
}

/** Every id in the new order after moving one section by `delta`, or null at an edge. */
export function movedWebsiteSectionIds(
  sections: PlatformHomepageSection[],
  sectionId: string,
  delta: -1 | 1,
): string[] | null {
  const ids = sortedWebsiteSections(sections).map((section) => section._id);
  const from = ids.indexOf(sectionId);
  const to = from + delta;
  if (from < 0 || to < 0 || to >= ids.length) return null;
  [ids[from], ids[to]] = [ids[to], ids[from]];
  return ids;
}

// ─── Settings form ────────────────────────────────────────────────────────

export function websiteSettingsDraftOf(website: PlatformWebsite): WebsiteSettingsDraft {
  return {
    enabled: website.enabled,
    menuStyle: website.menuStyle,
    routes: { ...website.routes },
    pages: website.pages.map((page) => ({ key: page.key, label: page.label, path: page.path })),
    revalidateUrl: website.revalidateUrl ?? "",
  };
}

export function isValidWebsiteRoute(template: string): boolean {
  const value = template.trim();
  const filled = value.replace(WEBSITE_SLUG_PLACEHOLDER, "x");
  return (
    value.length <= WEBSITE_ROUTE_MAX_LENGTH &&
    PATH_PATTERN.test(filled) &&
    value.split(WEBSITE_SLUG_PLACEHOLDER).length === 2 &&
    !/[{}]/.test(filled)
  );
}

/** The same checks as core `normaliseWebsiteRoutes` / `normaliseWebsitePages`. */
export function validateWebsiteSettings(draft: WebsiteSettingsDraft): WebsiteSettingsErrors {
  const errors: WebsiteSettingsErrors = {};
  for (const { key } of WEBSITE_ROUTE_FIELDS) {
    if (!isValidWebsiteRoute(draft.routes[key])) {
      errors[`routes.${key}`] = "A path starting with / with {slug} in it once, e.g. /shop/{slug}.";
    }
  }
  if (draft.pages.length > WEBSITE_MAX_PAGES) {
    errors.pages = `At most ${WEBSITE_MAX_PAGES} pages.`;
  }
  const seen = new Set<string>();
  draft.pages.forEach((page, index) => {
    const key = page.key.trim();
    const label = page.label.trim();
    const path = page.path.trim();
    if (!WEBSITE_PAGE_KEY_PATTERN.test(key)) {
      errors[`pages.${index}.key`] = "1–40 lower-case letters, digits or -.";
    } else if (seen.has(key)) {
      errors[`pages.${index}.key`] = "Keys must be unique.";
    }
    seen.add(key);
    if (!label || label.length > WEBSITE_PAGE_LABEL_MAX_LENGTH) {
      errors[`pages.${index}.label`] = `1–${WEBSITE_PAGE_LABEL_MAX_LENGTH} characters.`;
    }
    if (path.length > WEBSITE_PAGE_PATH_MAX_LENGTH || !PATH_PATTERN.test(path)) {
      errors[`pages.${index}.path`] = "Starts with /.";
    }
  });
  const url = draft.revalidateUrl.trim();
  if (url && !/^https:\/\/[^\s/]+/i.test(url)) {
    errors.revalidateUrl = "An https address on the store's domain.";
  }
  return errors;
}

function samePages(a: PlatformWebsitePage[], b: WebsitePageDraft[]): boolean {
  return (
    a.length === b.length &&
    a.every(
      (page, index) =>
        page.key === b[index].key.trim() &&
        page.label === b[index].label.trim() &&
        page.path === b[index].path.trim(),
    )
  );
}

/** Only the changed settings with `expectedVersion`, or null when nothing changed. */
export function websiteSettingsInputOf(
  website: PlatformWebsite,
  draft: WebsiteSettingsDraft,
): PlatformWebsiteSettingsInput | null {
  const input: PlatformWebsiteSettingsInput = { expectedVersion: website.version };
  let changed = false;
  if (draft.enabled !== website.enabled) {
    input.enabled = draft.enabled;
    changed = true;
  }
  if (draft.menuStyle !== website.menuStyle) {
    input.menuStyle = draft.menuStyle;
    changed = true;
  }
  const routes: Partial<PlatformWebsiteRoutes> = {};
  for (const { key } of WEBSITE_ROUTE_FIELDS) {
    const value = draft.routes[key].trim();
    if (value !== website.routes[key]) routes[key] = value;
  }
  if (Object.keys(routes).length > 0) {
    input.routes = routes;
    changed = true;
  }
  if (!samePages(website.pages, draft.pages)) {
    input.pages = draft.pages.map((page) => ({
      key: page.key.trim(),
      label: page.label.trim(),
      path: page.path.trim(),
    }));
    changed = true;
  }
  const url = draft.revalidateUrl.trim();
  if (url !== (website.revalidateUrl ?? "")) {
    input.revalidateUrl = url;
    changed = true;
  }
  return changed ? input : null;
}

// ─── Server errors ────────────────────────────────────────────────────────

/** `extensions.field` of the first GraphQL error, when the server named one. */
export function websiteErrorFieldOf(error: unknown): string | undefined {
  const graphQLErrors = (error as { graphQLErrors?: Array<{ extensions?: Record<string, unknown> }> })
    ?.graphQLErrors;
  const field = graphQLErrors?.[0]?.extensions?.field;
  return typeof field === "string" ? field : undefined;
}
