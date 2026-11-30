import { describe, expect, it } from "vitest";

import type {
  PlatformHomepageSection,
  PlatformWebsite,
  PlatformWebsiteSectionLimits,
} from "../types/platform-api";
import {
  movedWebsiteSectionIds,
  validateWebsiteSectionName,
  validateWebsiteSettings,
  WEBSITE_LIMIT_FIELDS,
  WEBSITE_SECTION_TYPES,
  websiteErrorFieldOf,
  websiteLimitsDraftOf,
  websiteLimitsInputOf,
  websiteLimitsSummary,
  websiteSettingsDraftOf,
  websiteSettingsInputOf,
} from "./platform-website.util";

// ─── Fixtures ─────────────────────────────────────────────────────────────

const EMPTY_LIMITS: PlatformWebsiteSectionLimits = {
  slidesMin: null,
  slidesMax: null,
  products: null,
  tiles: null,
  items: null,
  quotesMin: null,
  quotesMax: null,
  posts: null,
  headingMax: null,
  subTextMax: null,
  textMax: null,
  buttonTextMax: null,
};

const section = (id: string, position: number): PlatformHomepageSection => ({
  _id: id,
  position,
  type: "BLOG",
  name: id,
  limits: { ...EMPTY_LIMITS, posts: 3, headingMax: 60 },
  hasContent: false,
  edited: false,
});

const WEBSITE: PlatformWebsite = {
  tenantId: "t1",
  enabled: false,
  enabledAt: null,
  menuStyle: "DROPDOWN",
  pages: [{ key: "home", label: "Home", path: "/" }],
  routes: {
    product: "/products/{slug}",
    collection: "/collections/{slug}",
    lookbook: "/lookbook/{slug}",
    blogPost: "/blog/{slug}",
  },
  revalidateUrl: null,
  revalidateSecretSet: false,
  sections: [],
  version: 4,
};

// ─── Tests ────────────────────────────────────────────────────────────────

describe("section types", () => {
  it("lists the ten types, each with limit fields", () => {
    expect(WEBSITE_SECTION_TYPES).toHaveLength(10);
    for (const { type } of WEBSITE_SECTION_TYPES) {
      expect(WEBSITE_LIMIT_FIELDS[type].length).toBeGreaterThan(0);
    }
  });
});

describe("websiteLimitsInputOf", () => {
  it("sends the counts the server has no default for", () => {
    const featured = websiteLimitsInputOf(
      "FEATURED_PRODUCTS",
      websiteLimitsDraftOf("FEATURED_PRODUCTS"),
    );
    expect(featured.errors).toEqual({});
    expect(featured.input).toEqual({ products: 4, headingMax: 60, subTextMax: 140 });
    expect(websiteLimitsInputOf("USPS", websiteLimitsDraftOf("USPS")).input.items).toBe(3);
    expect(websiteLimitsInputOf("HERO", websiteLimitsDraftOf("HERO")).input).toMatchObject({
      slidesMin: 1,
      slidesMax: 5,
    });
  });

  it("only sends the type's keys", () => {
    const { input } = websiteLimitsInputOf("BLOG", { headingMax: "50", products: "4" });
    expect(input).toEqual({ headingMax: 50 });
  });

  it("checks whole numbers, bounds and min ≤ max", () => {
    const { errors } = websiteLimitsInputOf("HERO", {
      slidesMin: "4",
      slidesMax: "2",
      headingMax: "1.5",
      subTextMax: "",
      buttonTextMax: "41",
    });
    expect(errors.slidesMax).toBeDefined();
    expect(errors.headingMax).toBeDefined();
    expect(errors.subTextMax).toBeDefined();
    expect(errors.buttonTextMax).toBeDefined();
  });

  it("starts from the section's own limits", () => {
    const draft = websiteLimitsDraftOf("TILES", { ...EMPTY_LIMITS, tiles: 6, headingMax: 25 });
    expect(draft).toEqual({ tiles: "6", headingMax: "25" });
  });
});

describe("websiteLimitsSummary", () => {
  it("names the key limits", () => {
    expect(
      websiteLimitsSummary("HERO", { ...EMPTY_LIMITS, slidesMin: 1, slidesMax: 5, headingMax: 60 }),
    ).toBe("1–5 slides · heading 60");
    expect(websiteLimitsSummary("FEATURED_PRODUCTS", { ...EMPTY_LIMITS, products: 1 })).toBe(
      "1 product slot",
    );
    expect(websiteLimitsSummary("BLOG", { ...EMPTY_LIMITS, posts: 3 })).toBe("3 posts");
  });
});

describe("validateWebsiteSectionName", () => {
  it("needs 1–60 characters", () => {
    expect(validateWebsiteSectionName("  ")).toBeDefined();
    expect(validateWebsiteSectionName("x".repeat(61))).toBeDefined();
    expect(validateWebsiteSectionName("New arrivals")).toBeUndefined();
  });
});

describe("movedWebsiteSectionIds", () => {
  const sections = [section("b", 1), section("a", 0), section("c", 2)];

  it("swaps with the neighbour in position order", () => {
    expect(movedWebsiteSectionIds(sections, "b", -1)).toEqual(["b", "a", "c"]);
    expect(movedWebsiteSectionIds(sections, "b", 1)).toEqual(["a", "c", "b"]);
  });

  it("returns null at the edges", () => {
    expect(movedWebsiteSectionIds(sections, "a", -1)).toBeNull();
    expect(movedWebsiteSectionIds(sections, "c", 1)).toBeNull();
  });
});

describe("website settings", () => {
  it("sends nothing when nothing changed", () => {
    expect(websiteSettingsInputOf(WEBSITE, websiteSettingsDraftOf(WEBSITE))).toBeNull();
  });

  it("sends only the changed fields with the version", () => {
    const draft = websiteSettingsDraftOf(WEBSITE);
    draft.enabled = true;
    draft.routes.product = " /shop/{slug} ";
    expect(websiteSettingsInputOf(WEBSITE, draft)).toEqual({
      expectedVersion: 4,
      enabled: true,
      routes: { product: "/shop/{slug}" },
    });
  });

  it("sends the full page list when one page changed, and an empty URL to clear", () => {
    const website = { ...WEBSITE, revalidateUrl: "https://shop.example/api/revalidate" };
    const draft = websiteSettingsDraftOf(website);
    draft.pages.push({ key: "about", label: "About", path: "/about" });
    draft.revalidateUrl = "";
    expect(websiteSettingsInputOf(website, draft)).toEqual({
      expectedVersion: 4,
      pages: [
        { key: "home", label: "Home", path: "/" },
        { key: "about", label: "About", path: "/about" },
      ],
      revalidateUrl: "",
    });
  });

  it("checks routes, pages and the URL like the server", () => {
    const draft = websiteSettingsDraftOf(WEBSITE);
    draft.routes.product = "/shop/{slug}/{slug}";
    draft.routes.lookbook = "lookbook/{slug}";
    draft.pages.push({ key: "home", label: "", path: "about" });
    draft.revalidateUrl = "http://shop.example/hook";
    const errors = validateWebsiteSettings(draft);
    expect(Object.keys(errors).sort()).toEqual([
      "pages.1.key",
      "pages.1.label",
      "pages.1.path",
      "revalidateUrl",
      "routes.lookbook",
      "routes.product",
    ]);
    expect(validateWebsiteSettings(websiteSettingsDraftOf(WEBSITE))).toEqual({});
  });
});

describe("websiteErrorFieldOf", () => {
  it("reads extensions.field", () => {
    expect(
      websiteErrorFieldOf({ graphQLErrors: [{ extensions: { field: "routes.product" } }] }),
    ).toBe("routes.product");
    expect(websiteErrorFieldOf(new Error("x"))).toBeUndefined();
  });
});
