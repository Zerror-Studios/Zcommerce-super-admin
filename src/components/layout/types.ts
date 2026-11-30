/* SYNCED FILE (zcom-ui-consistency): keep byte-identical in store-dashboard and super-admin */
import type { ComponentType, ReactNode } from "react";
import type { ThumbMedia } from "../ui/thumb-src";

/** Icon component from the shared registry (src/components/ui/icons.ts). */
export type NavIcon = ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export interface NavChild {
  label: string;
  /** Router path (absolute or relative to the layout route, as the project already uses). */
  to: string;
  /** Not built yet: a small grey "Soon" chip after the label (it still opens its coming-soon page). */
  soon?: boolean;
}

export interface NavItem {
  /** Stable id. */
  key: string;
  label: string;
  icon: NavIcon;
  /** Destination for a plain link. Groups may also set it for active-section matching. */
  to?: string;
  /** Exact match for active detection (e.g. "/"). */
  end?: boolean;
  /** Children are shown under the item only while its section is active. */
  children?: NavChild[];
  /** Right-aligned count of things that need action (e.g. orders to fulfil). Hidden when 0. */
  count?: number;
  /**
   * How the count shows (02 §3.4): "blue" pill (unread or waiting), "orange" pill with dark text (money owed),
   * or "plain" grey number for totals that need no action (default).
   */
  countTone?: "blue" | "orange" | "plain";
  /** An AI-led entry: the AI spectrum mark follows the label (navigation spec 14 §1, "Insights ✦"). */
  ai?: boolean;
}

export interface Crumb {
  label: string;
  /** Omit for the current page. */
  href?: string;
}

/** One notification in the sidebar panel (docs/design/02-components.md §12). */
export interface NotificationEntry {
  id: string;
  /** Tab it belongs to (e.g. "orders", "payments"); "all" shows everything. */
  category: string;
  title: ReactNode;
  /** One-line detail. */
  detail?: ReactNode;
  /** ISO date or Date; shown as relative time ("2m", "1h", "Mon"). */
  time: string | Date;
  unread: boolean;
  icon?: NavIcon;
  /** Failures get a red tile. */
  critical?: boolean;
  /** Record to open on click. */
  href?: string;
}

/** A row in the user menu at the bottom of the sidebar. */
export interface UserMenuItem {
  key: string;
  label: string;
  onAction: () => void;
  /** Destructive rows (Log out) go last, after a divider. */
  danger?: boolean;
}

/** One result in the ⌘K command palette. */
export interface CommandItem {
  id: string;
  label: string;
  /** Right-aligned type hint ("Order", "Product", the section). */
  hint?: ReactNode;
  /** Grey sub-line under the title (order: customer · ₹ · status; customer: email · orders). Round 2 G1. */
  description?: string;
  /** Product thumbnail instead of the icon tile. */
  imageUrl?: string | null;
  /** The thumbnail's media record with its small copies (PRD-037 R3-4); wins over `imageUrl`. */
  image?: ThumbMedia | null;
  icon?: NavIcon;
  /** Extra words that should match the query. */
  keywords?: string;
  /** Route to open, or a custom action. */
  href?: string;
  onSelect?: () => void;
}

export interface CommandGroup {
  title: string;
  items: CommandItem[];
  /** Server results: total matches, for the "Show all N" row. */
  total?: number;
  /** Where "See all N …" goes (the list page with the search applied). */
  showAllHref?: string;
  /** Plural noun for "See all 23 orders →" (default: the title in lower case). */
  noun?: string;
}
