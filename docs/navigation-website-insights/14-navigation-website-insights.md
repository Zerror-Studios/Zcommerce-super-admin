# Zcom Merchant Admin · Navigation, Website (Homepage + Menu) and Insights

**For:** Ayush (and Claude Code)
**From:** Mehak, Zerror Studios
**Date:** 28 Nov 2026
**Replaces:** the sidebar in `10` §1A (menu order) and the analytics structure in `13` §2–§3. Everything else in `13` still applies: chart rules (§5), names and friendly GA labels (§6), widget registry (§7–§8), page template (§4) and the questions for Anand (§9).

---

## 0. What this round is

1. **A new sidebar.** It has fewer, clearer groups, and its names match Shopify and Wix where that helps.
2. **Website** (new group). Clients can edit their **Homepage content** and their **Menu** themselves, without asking us.
3. **Insights** (was Analytics). It goes from 6 tabs and 21 sub-tabs to **6 pages and 14 sub-tabs**. No widget is lost, and no widget appears twice.

**Rules**
- Use existing data and queries for Insights (same rule as `13`).
- Homepage and Menu editing are new features (§3, §4). They need new tables and APIs.
- Every old route must redirect to its new place (§6).
- Features we haven't built yet show a **"Coming soon"** chip in the sidebar and a simple coming-soon page. They must never show an empty or broken page.

---

## 1. The sidebar

```
Home
Sales ▸             Orders · Payments
Catalogue ▸         Products · Inventory · Collections
Customers ▸         All customers · Segments · Reviews
Website ▸           Homepage · Lookbooks · Blog · Menu
Marketing ▸         Overview · Campaigns · Automations
Offers & rewards ▸  Discounts · Gift cards (soon) · Loyalty (soon) · Referrals (soon)
Insights ✦ ▸        Summary · Sales · Products · Customers · Site activity · Marketing
Apps & channels ▸   All apps · Payments · Shipping · Messaging · Sales channels · Tracking & ads
Help & support ▸    Get started · Videos · Guides · My tickets · What's new
──
Inbox · Notifications · Settings
(profile row)
```

**What changed and why**

| Change | Why |
|---|---|
| Spelling is **Catalogue** everywhere | Indian clients use British English, and earlier docs already spell it this way |
| **Lookbooks** move from Catalogue to Website | A lookbook is content on the site, not a product record |
| **Reviews** back in the sidebar, under **Customers** | It dropped out of the menu in v2. A review is the customer talking, and you reply to a person, so it sits with Customers and Segments. Each review still links to its product. Page in §1.7 |
| **Customers** (single item) → **Customers ▸ All customers · Segments · Reviews** | Segments get their own page (today they are tabs inside Customers). Same naming as Shopify (Customers ▸ Segments). The first page is "All customers", so the parent and child never share a name. It includes subscribers who haven't ordered yet |
| **Content** → **Website ▸ Homepage · Lookbooks · Blog · Menu** | Everything the shopper sees on the site sits in one place |
| Blog Posts, Categories, Tags, Authors → **one "Blog" item** with 4 tabs inside the page | Takes the sidebar from 4 items to 1. Clients spend nearly all their time in Posts |
| **Forms removed** as a page | Clients can't create forms; Zerror builds them. Enquiry form answers go to **Inbox**, and newsletter sign-ups set a **Subscribed** status on the contact |
| **Marketing › Results** and **Marketing › Discounts** removed from Marketing | Results live in Insights › Marketing (Marketing Overview links there). Discounts move to Offers & rewards |
| **Offers & rewards** (new) | Groups everything that gives the shopper value. Gift cards, Loyalty and Referrals aren't built yet, so they show **Coming soon** |
| **Analytics → Insights ✦** | The ✦ is the AI spectrum icon (same as `.btn.ai`). The first page is the AI summary, so the name shows it is AI-led |
| **Inbox** moves to the bottom group next to Notifications | Both are "things coming to you". Inbox keeps its unread count badge |
| **Apps & channels** and **Help & support** get dropdowns | §1.4 and §1.5 |

### 1.1 Customers
- **All customers:** the current table, plus a new **Email** column showing Subscribed · Not subscribed · Unsubscribed (a chip). Add a filter for it in the filter drawer, and a "Subscribers" quick tab in the toolbar tabs (All · Subscribers · Has ordered · New this month).
- **Segments:** the groups that today sit as tabs inside Customers, now on their own list page: name, rule (e.g. "Spent over ₹10,000"), member count, updated date. Row → segment detail with its member table. "Kinds of customer" cards in Insights › Customers link here.

### 1.2 Inbox (bottom group)
- Toolbar tabs: **All · Messages · Form submissions**. Plus a channel filter: WhatsApp, Email, Site chat, Forms.
- **Form submissions:** every form on the client's site (contact, enquiry, bulk order and so on) lands here as a thread. Show the form name as a chip and the fields as a neat key: value list. If the email matches a contact, link the thread to that contact, or create a contact from the submission.
- Newsletter sign-up forms **don't** create Inbox threads (they would be noise). They create or update the contact with Email = Subscribed.

### 1.3 Offers & rewards
- **Discounts:** unchanged page, new route (§6).
- **Gift cards, Loyalty, Referrals:**
  - Sidebar item with a small grey "Soon" chip.
  - Page: header B (title + one line), one centred card with an icon, 2 lines on what it will do, and "We'll let you know when it's ready".
  - No fake data and no disabled forms.

### 1.4 Apps & channels dropdown
Each item is the same Apps page filtered by category; "All apps" shows everything. Every app card gets a `category` field.

| Item | Apps (current, add new ones to the right category) |
|---|---|
| All apps | Everything: Connected first, then More apps |
| Payments | Cashfree, Razorpay, Nimbbl (with the "Retiring" chip, per `11` §5.14) |
| Shipping | Shiprocket |
| Messaging | MSG91 (SMS), email sender, WhatsApp Business |
| Sales channels | Meta / Instagram shop (product feed), Google Merchant, marketplaces |
| Tracking & ads | Google Analytics, Meta Pixel, Google Ads tags |

The Meta product feed sits under **Sales channels** (it syncs products to an Instagram/Facebook shop). Instagram posting and Meta ads campaigns will sit in **Marketing** as a channel card when built (Coming soon for now).

### 1.5 Help & support dropdown

| Item | What it is |
|---|---|
| Get started | The "Set up your store" checklist from `08` §2.13 (5 steps with progress). Once all steps are done, it shows "You're all set" and the item moves to the bottom of the dropdown |
| Videos | Tutorial videos with topic tabs (`11` §5.13) |
| Guides | Written guides by category |
| My tickets | As `11` §5.13 |
| What's new | Release list |

### 1.6 Marketing (for completeness)
- **Overview:** the channel cards (Email, SMS, WhatsApp; **Instagram & Meta** card with "Coming soon"), Dates to plan for, Drafts, Runs by itself. Replace any "Results" link with **"See results → Insights › Marketing"**.
- **Campaigns** and **Automations:** unchanged.

### 1.7 Customers › Reviews (back in the menu)
One place to see, reply to and moderate every product review. It uses the review data that already exists: the Reviews card in the product editor (`11` §5.6), "Reviews to reply" on Home and the reviews type in Inbox.

- **Header B:** title "Reviews", one line "What shoppers say about your products", ⋯ menu (Export CSV).
- **Summary panel (4 numbers):** Average rating · New this period · Needs a reply · Share of 4–5 star reviews.
- **Toolbar tabs:** All · Needs a reply · Published · Hidden. Search by product or customer. The filter drawer has rating (1–5), product, collection, with photos, and date.
- **Table:** Product (thumbnail + name), Rating (stars), Review (title + first line, truncated), Customer (name + "Verified buyer" chip when it matches an order), Date, Status. Row ⋯: Reply · Publish / Hide · Open product.
- **Right drawer** (row click): the full review and photos, linked order, the reply box with a "Draft with Zcom AI" button, Publish / Hide, and "Message customer" (opens the thread in Inbox).
- **Where else reviews show:**
  - The product editor's Reviews card stays. Add "See all → Customers › Reviews (filtered to this product)".
  - Home "Reviews to reply" links to the Needs a reply tab.
  - In Inbox, review rows open this drawer, so replies are written in one place and never twice.
- **If the moderation setting exists** (auto-publish vs approve first), it stays in Settings. Link to it from the ⋯ menu.
- **Route:** `/customers/reviews`. Redirect any old reviews route there (§6).

---

## 2. Website group

| Item | Page |
|---|---|
| **Homepage** | §3 (new) |
| **Lookbooks** | The existing Lookbooks pages, new route only |
| **Blog** | One page with toolbar tabs **Posts · Categories · Tags · Authors** (the existing 4 pages become tabs; URL keeps `?tab=`). The editor is unchanged (`08` §2.12) |
| **Menu** | §4 (new) |

**What clients can't edit:** other pages (About, Contact, policies, product and collection page layouts), the footer, and the site design. Zerror sets these. Clients can still **link** to these pages from the menu and from homepage buttons.

---

## 3. Homepage (new)

### 3.1 How it works (business view)
- Zerror designs each client's homepage as a **fixed list of sections** (e.g. Hero banner, Shop by category, New arrivals, Featured products, Lookbook, Promo banner, From the blog).
- The client **can't add, delete, hide or reorder sections**. The layout is our design and stays that way. **One exception:** the Announcement bar has an on/off switch, because sometimes there's nothing to announce.
- The client **can change what's inside each section**: images, text, buttons and links, which collection a section shows, which products are featured and in what order, and how many slides a banner has (within the limits we set).
- Changes are saved as a **draft** and only go live when they click **Publish**. They can preview first on desktop and phone.
- Every publish is kept in **history**, so they can restore an earlier version. Every change is logged, which also covers Zerror admin edits (per the admin banner).

Shopify and Wix both let owners rearrange sections freely. We deliberately don't. This protects the design we sold, and it's simpler for the client.

### 3.2 Screen

```
┌ Header: ← Website · "Homepage" · "Draft · saved just now"      [Desktop|Phone] [History] [Preview ↗] [Publish]
├ Left 300px: Sections (fixed order, lock icon on the list header with tooltip "Layout set by Zerror")
│   1  Announcement bar          Edited
│   2  Hero banner · 3 slides
│   3  Shop by category
│   4  New arrivals · auto
│   5  Featured products · 6
│   …
├ Centre: live preview of the homepage (iframe of the draft), scrolls to the selected section and outlines it
└ Right 380px: the selected section's editor (fields in §3.3)
```

- Clicking a section in the list (or on the preview) selects it.
- **Status chip per section:** "Edited" (has unpublished changes) or a warning chip (e.g. "1 product sold out", "Image missing").
- **Publish** opens a small confirm listing the edited sections. "Discard draft" lives in the ⋯ menu.
- **Phone:** the section list becomes a select at the top, and the editor opens full screen.

### 3.3 Section types and what the client edits

Zerror picks the section types and sets each one's limits (min/max slides, product slots, character limits) when building the store (§3.5). The table shows the defaults.

| Section type | Client edits | Rules |
|---|---|---|
| **Announcement bar** | **On/off switch**, text (max 80 chars), link (optional) | Text required when on. When off, the bar disappears from the site and the section shows "Off" in the list |
| **Hero banner / slider** | Slides (min/max set per store design by Zerror in `limits`; no global default): desktop image, phone image, heading, sub-text, button text, button link, alt text. **Optional:** show from / until dates (e.g. a sale banner) | Can add, remove and drag slides within min/max. Recommended image sizes are shown under the upload (desktop 1920×800, phone 800×1000). If the phone image is missing, the desktop image is used. If the dates have ended and no slides are left, the first slide stays live and gets a warning |
| **Collection showcase (auto)** | Heading, sub-text, **which collection** (picker), button text | Shows the first N products of that collection in the collection's own order (N fixed by design). Updates by itself when the collection changes |
| **Featured products (manual)** | Heading, sub-text, **pick products** (exactly the slots the design has, e.g. 4, 6 or 8), drag to order | Sold-out products show a warning in the editor. Unpublished or deleted products disappear from the site automatically and the slot shows "Choose a product" |
| **Category / collection tiles** | For each tile: which category or collection, label (defaults to its name), image (defaults to its banner) | Fixed tile count |
| **Image + text / promo banner** | Image (desktop and phone), heading, text, button text and link | |
| **Lookbook feature** | Which lookbook, heading, button text | |
| **Blog posts (auto)** | Heading only | Shows the latest 3 published posts |
| **Text strip / USPs** | 3–4 items, each with icon (from our icon set), title, one line | Fixed item count |
| **Testimonials** | 3–6 quotes: name, text, optional photo | |

**Link picker** (used by every button and link field, and by the Menu): search across **Collections · Categories · Products · Lookbooks · Blog posts · Pages** (fixed pages), or paste a **Web address**, with an "Open in new tab" switch. The link is stored by ID, not URL, so renamed slugs never break it.

**Images:** "Choose media" from the existing media library (`08` §2.5), or upload. Max 5 MB, WebP generated on upload. Alt text is required (we prefill it from the heading).

### 3.4 Data and API (developer view)

```ts
// tables
homepage_section {
  id, store_id, position,                 // position set by Zerror only
  type,                                   // "announcement" | "hero" | "collection" | "featured_products" | "tiles" | "promo" | "lookbook" | "blog" | "usps" | "testimonials"
  name,                                   // "New arrivals"
  limits: jsonb,                          // { slides:{min:1,max:5}, products:6, headingMax:60, … }
  content: jsonb,                         // live content
  draft: jsonb | null,                    // unpublished changes
  updated_by, updated_at
}
homepage_version { id, store_id, sections: jsonb, published_by, published_at }   // keep last 20

// merchant API
GET    /website/homepage                        → sections with content + draft + warnings
PATCH  /website/homepage/sections/:id/draft     → validates against limits; autosave (debounce 800ms)
POST   /website/homepage/publish                → copies draft → content for all edited sections, writes a version, purges storefront cache
POST   /website/homepage/discard
GET    /website/homepage/versions · POST /website/homepage/versions/:id/restore (restores into draft, not live)
```

- The **merchant API must reject** any change to `position`, `type`, adding or deleting sections, or `limits`.
- The storefront renders `content`. Preview renders `draft ?? content` using a signed preview token.
- **Warnings** are worked out on read: sold-out or unpublished products, missing images, expired slide dates, a collection with fewer products than slots.
- **Audit log:** every draft save and publish logs the user. Zerror admin actions are marked "Zerror admin".

### 3.5 Super Admin side
Super Admin › Stores › store › **Homepage layout**: add, delete and reorder sections, choose types, set `limits`, and rename sections. Only Zerror can do this. The merchant sees the result as their fixed list. For live stores, Zerror sets this up once by hand (plus the store's menu) before the feature is switched on for that store.

---

## 4. Menu (new)

### 4.1 How it works (business view)
- Each store has **one menu**: the main menu in the header. The same menu shows as the drawer on phones. The footer is set by Zerror and isn't edited here.
- Clients **can** add, rename, delete, reorder and nest menu items.
- **3 levels at most.** Shopify's native menu stops at 3 levels, and Wix's menu also allows up to 2 levels under the top item. Deeper menus are hard to use on phones.

```
Shop                     ← level 1 (shows in the header bar)
  Women                  ← level 2 (column heading in the dropdown)
    Kurtas               ← level 3 (link)
    Co-ord sets
  Men
    Shirts
Lookbooks
Journal
Sale  [badge: Sale]
```

- **Categories and sub-categories are created in Catalogue**, not here. The menu only **links** to them. To save clients building long lists by hand, a Category item can use **"Show its sub-categories automatically"**: its children in the menu then mirror the category tree (up to the level limit) and update by themselves.
- Changes go live only after **Publish**, with preview on desktop and phone, same as Homepage.

### 4.2 Screen

```
┌ Header: ← Website · "Menu" · "Draft · saved just now"           [Desktop|Phone] [Preview ↗] [Publish]
├ Left (main): the menu tree
│   ⋮⋮ Shop                Collection · Shop all           ⋯
│      ⋮⋮ Women            Category · auto (6)             ⋯
│      ⋮⋮ Men              Category                        ⋯
│   ⋮⋮ Lookbooks           Lookbooks page                  ⋯
│   ⋮⋮ Sale   [Sale]       Collection · Sale               ⋯
│   [+ Add menu item]
└ Right 380px: the selected item's editor
```

- **Drag** by the ⋮⋮ handle: up and down to reorder, drag right to nest under the item above, left to un-nest. Show a blue drop line and the indent level while dragging. Dropping that would make a 4th level is blocked, with a tooltip "Menus can go 3 levels deep".
- **Keyboard and accessibility:** the ⋯ menu offers Move up · Move down · Move under… · Move out · Duplicate · Delete. Delete of an item with children asks "Delete Women and its 6 links?".
- **"+ Add menu item"** at the bottom of each level ("+ Add link under Women" on hover).
- **No limit** on the number of items at any level. Only the depth (3 levels) is limited.

### 4.3 Item editor (right panel)

| Field | Notes |
|---|---|
| Label | Required, max 30 chars. Defaults to the linked item's name; editing it doesn't change the link |
| Links to | Link picker (§3.3): Collection · Category · Product · Lookbook · Blog / Blog post · Page · Web address · **No link (heading only)**. "Heading only" makes the item a non-clickable group title for the links under it |
| Show sub-categories automatically | Only for Category items at level 1 or 2. Children are read-only in the tree (grey, with "auto" chip); turning it off converts them into normal editable items |
| Badge | None · New · Sale · Hot (styled by the store design) |
| Open in new tab | Only for Web address |
| Image tile | **Only if the store design has a mega menu** (Zerror sets `menu_style: "dropdown" \| "mega"`): level-1 items can have up to 2 image tiles (image, label, link) shown in the dropdown |

### 4.4 Broken links and safety
- If the linked item is deleted or unpublished, the menu row shows a red **"Link broken"** chip and the item is **hidden on the site automatically** until fixed. A count of broken links shows in the header ("2 links need fixing").
- Empty "heading only" items with no children are hidden on the site.
- Publish is blocked when a level-1 item is broken. Fix it or delete it first.

### 4.5 Data and API

```ts
menu { id, store_id, menu_style: "dropdown" | "mega", published_at, published_by }
menu_item {
  id, menu_id, parent_id | null, position, depth,   // depth 1–3, enforced server-side
  label, link_type, link_id | null, url | null, new_tab,
  auto_children: boolean, badge | null, image_tiles: jsonb | null,
  is_draft: boolean                                  // or keep a draft copy of the tree as jsonb, same as homepage
}

GET   /website/menu                 → tree + draft + warnings
PUT   /website/menu/draft           → whole tree (simplest for drag and drop); validates depth ≤ 3 and labels
POST  /website/menu/publish · POST /website/menu/discard
```

- The storefront resolves `link_id` → current URL at render time and expands `auto_children` from the category tree, capped at depth 3.
- Cache the resolved menu, and purge it on publish **and** when a linked product, collection or category changes slug, status or children.

---

## 5. Insights ✦ (was Analytics)

### 5.1 The idea
- **6 pages, 14 sub-tabs** (today: 6 tabs, 21 sub-tabs). Each sub-tab answers **one owner question** and is fuller than before, so the section still feels deep without repeating itself.
- **Summary** is the AI front door. It shows the headline of everything, and every line links to the detail.
- The **Zcom AI bar** (bottom of every page) handles anything not on screen. Each page shows 3 suggested questions above the bar, e.g. "Why did sales drop on Tuesday?".
- **No widget appears twice.** Where two pages need the same thing, one owns it and the other shows a one-line link card ("Stock running low on 4 products → Products › Stock").

**Name for the old "Behaviour / Traffic / Visitors" tab: "Site activity".** It covers visits, journeys, pages and clicks, which is everything people do on the site. "Visitors" only suggests a head count, and "Website" would clash with the Website group in the sidebar.

```
Insights ✦
├── Summary          (one page)
├── Sales            Overview · Profit · Payments & channels
├── Products         Performance · Stock
├── Customers        Overview · Retention
├── Site activity    Overview · Sources · Journey · Pages & clicks
└── Marketing        Overview · Campaigns · Codes & offers
```

Every page keeps the template from `13` §4: title, date picker and compare, "In short" AI strip for that page, 4-number summary panel, sticky sub-tabs, then cards.

### 5.2 Page by page

**From** says where each widget comes from today (names as in `13` §1/§3). Chart rules are in `13` §5.

#### Summary `/insights` (one page): "How is my store doing?"

| Widget | From | Chart / notes |
|---|---|---|
| In short (AI, 3 lines, each linking to its page) | Insights › Overview | AI card |
| Key numbers: Net sales · Orders · Average order · Repeat rate | Insights › Overview | KPI tiles + sparkline |
| **Pulse row** (8 small tiles): Visitors · Visitors who buy · New customers · Orders with a code · Returns & RTO · Cancelled · Blog visits · Sold out | Analytics Overview (`10` §6.11) | Small tiles, each links to its page |
| Net sales over time | Insights › Overview | Line + compare |
| **Store map** with a switch **Sales · Orders · Customers · Visitors** | Live map (`10` §6.11) + Sales by city + Where they live + Visits by location | **One map for all four** (India boundaries per `10`), top 10 list beside it. This replaces 3 separate maps |
| What changed | Insights › Overview | Diverging bars |
| What to do next | Insights › Overview | Action cards |
| Ask Zcom: 3 suggested questions | New (front end only) | Chips that open the AI bar |

#### Sales `/insights/sales`: "How much did I sell and what did I keep?"

| Sub-tab | Widgets (from) | Chart / notes |
|---|---|---|
| **Overview** | Summary panel Gross · Discounts · Refunds · Net (Sales) · Sales over time with Sales / Orders / Average order switch (Insights net sales + average order over time) · From gross to net (Sales "Where the money went") · Best hours (Sales) · Refunds over time (Sales KPI) · All sales numbers (13) under Show all | Line · Waterfall · Day×hour heatmap or columns · Small line · Compact table |
| **Profit** | What you keep (Insights › Sales & profit) · Profit by product · Cost prices filled in · All profit numbers (13) | Waterfall · Bars, losses in red · Progress ring + "Add cost prices" · Compact table |
| **Payments & channels** | How people paid (Sales + Insights › Where, one version) · Sales by channel / source: storefront, admin, marketplace (one version) · **States** table · **Countries** (hidden with one country) · Link card "See sales on the map → Summary" | Donut · Donut or 100% bar · Table with share bar · Bars |

#### Products `/insights/products`: "What's selling and what's stuck?" (Inventory analytics merged in)

| Sub-tab | Widgets (from) | Chart / notes |
|---|---|---|
| **Performance** | Summary panel: Products sold · Best seller · Product conversion · Looked, didn't buy (count) · Best sellers, Revenue / Units switch (Insights › Products & stock) · Sales by category (Sales) · Products table: Top selling · Best converting · Looked, didn't buy (Sales + Insights "Viewed a lot, rarely bought", one version) · Interest vs sales (`13` §3.2) | Horizontal bars · Treemap · Table with thumbnails · Scatter with quadrants. **Ratings** card (average rating, rating split 1–5, lowest-rated products) from the existing review data, linking to Customers › Reviews; if ratings aren't queryable today, leave it out and add it to the Anand questions |
| **Stock** | Summary panel: Live products · Sold out variants · Running low · Stock value/number (the 4 existing stock numbers) · Days of stock left · Sold out · **Not moving** (= "Slowest sellers" / "Products that sell least": one list, here only) · Link "Manage stock → Catalogue › Inventory" | Bars with 14-day marker · Table · Bars |

#### Customers `/insights/customers`: "Who buys, and do they come back?"

| Sub-tab | Widgets (from) | Chart / notes |
|---|---|---|
| **Overview** | Summary panel: Customers · New · Returning · Worth per customer · New and returning over time (one version) · Kinds of customer (segment cards linking to **Customers › Segments**) · Subscribers: total, new this period, unsubscribed (from the new Email status) · Link "Where they live → Summary map (Customers)" | Stacked bars or donut · Segment cards · KPI tiles |
| **Retention** | Do they come back? cohort (Insights + "Came back to buy again", merged) with a one-line summary · Top customers (one version), each row opening the contact | Cohort heatmap · Table |

#### Site activity `/insights/site` (Google Analytics data, with the GA source chip and sync banner): "How do people use my site?"

| Sub-tab | Widgets (from) | Chart / notes |
|---|---|---|
| **Overview** | Summary panel: Visitors · Visits · Left after one page · Conversion · Time on site (with its AI line) · Visits over time · New vs returning visitors · Devices · When people visit (Day/Hour) | KPI tile · Line · Donut · Donut · Heatmap or columns. Visits by location → the Summary map (Visitors) |
| **Sources** | Where visitors come from, Source / Category / Source·medium switch · **Sources that sell** (Marketing "Sales by where shoppers came from" + Funnel "Conversion by channel", one table) · Landing pages | Bars · Table with inline bar · Table, top 10 |
| **Journey** | From visit to order (one funnel) · How visitors move through your store (fix the empty-state bug, `13` P6) · Why checkouts fail · Conversion by device | Funnel · Sankey/flow (`08` §2.11) · Bars with gateway chip · Small table |
| **Pages & clicks** | Top pages (with merged Pages list) · Where visitors leave · Pages by type · Top clicks (friendly names) · Events · **Forms**: views / started / submitted per form, with "See submissions → Inbox" | Table · Bars (red above average) · Treemap · Bars · Table · Small table |

#### Marketing `/insights/marketing`: "What did my marketing bring in?"

| Sub-tab | Widgets (from) | Chart / notes |
|---|---|---|
| **Overview** | Back for every ₹1 (big number + weekly chart, `10` §6.11) · Summary panel: Marketing spend · Sales from campaigns · Orders with a code · Return per ₹1 · All marketing numbers (7) under Show all · Link "Which sources sell → Site activity › Sources" | Big number + line · KPI tiles · Compact table |
| **Campaigns** | Campaign results (one table, all channels) · UTM links (Orders by UTM) | Table with inline bar · Table |
| **Codes & offers** | Discount codes: sales per code, uses, discount given (two old widgets, one version) · **Gift cards · Loyalty · Referrals:** one "Coming soon" row of 3 small cards | Bars with table toggle · Coming-soon cards |

### 5.3 Count check

| | Today (`13`) | New |
|---|---|---|
| Top-level pages | 6 | 6 |
| Sub-tabs | 21 | 14 |
| Maps | 4 (overview, sales, customers, visits) | 1 (with a switch) |
| Lists shown twice | 9 (see `13` P1) | 0 |

**Every widget in `13` §3 must have a home above.** Claude Code: before building, make the mapping table (old widget → new page/sub-tab) in `progress.md` and flag any widget without a home.

### 5.4 Navigation code

```ts
export const INSIGHTS_NAV = [
  { key: "summary",   label: "Summary",       path: "/insights",            tabs: [] },
  { key: "sales",     label: "Sales",         path: "/insights/sales",
    tabs: [["overview","Overview"],["profit","Profit"],["payments","Payments & channels"]] },
  { key: "products",  label: "Products",      path: "/insights/products",
    tabs: [["performance","Performance"],["stock","Stock"]] },
  { key: "customers", label: "Customers",     path: "/insights/customers",
    tabs: [["overview","Overview"],["retention","Retention"]] },
  { key: "site",      label: "Site activity", path: "/insights/site",
    tabs: [["overview","Overview"],["sources","Sources"],["journey","Journey"],["pages","Pages & clicks"]] },
  { key: "marketing", label: "Marketing",     path: "/insights/marketing",
    tabs: [["overview","Overview"],["campaigns","Campaigns"],["codes","Codes & offers"]] },
] as const;
```
Widget IDs follow the new keys (e.g. `products.stock.days_left`). Update `analytics-widgets.ts` and the AI links accordingly.

---

## 6. Routes and redirects

| Old | New |
|---|---|
| `/customers?tab=<group>` | `/customers/segments/:id` |
| `/customers` (old single page) | `/customers/all` |
| `/catalogue/lookbooks` | `/website/lookbooks` |
| Any old reviews route (e.g. `/reviews`, `/products/reviews`) | `/customers/reviews` |
| `/content/posts`, `/content/categories`, `/content/tags`, `/content/authors` | `/website/blog?tab=posts\|categories\|tags\|authors` |
| `/marketing/discounts` | `/offers/discounts` |
| `/marketing/results` | `/insights/marketing` |
| `/marketing/forms` | `/inbox?tab=forms` |
| `/analytics` | `/insights` |
| `/analytics/insights` (+ any `?section`) | `/insights` |
| `/analytics/sales` | `/insights/sales` (`?tab=products` → `/insights/products`, `locations` → `/insights/sales?tab=payments`) |
| `/analytics/customers` (+ `top`, `locations`) | `/insights/customers` (`top` → `?tab=retention`, `locations` → `/insights?map=customers`) |
| `/analytics/traffic`, `/analytics/behaviour` | `/insights/site` (`funnel` → `journey`, `pages`/`events`/`forms`/`clicks` → `pages`) |
| `/analytics/campaigns`, `/analytics/marketing` | `/insights/marketing` (`utm` → `?tab=campaigns`, `codes` → `?tab=codes`) |
| `/analytics/inventory` | `/insights/products?tab=stock` |

Use the exact current route names when building this table. Some old paths above are best guesses from the docs.

---

## 7. Phases

| Phase | Scope | Done when |
|---|---|---|
| N1 · Sidebar and routes | §1 sidebar, Customers › Reviews page (§1.7), Customers group (All customers, Segments page, Email column), Inbox form submissions, Offers & rewards with coming-soon pages, Apps & channels categories, Help dropdown, Website group with Lookbooks and Blog tabs, all redirects (§6) | Every old link lands in the right place; screenshots 1440 and 390 |
| N2 · Insights restructure | §5 nav, move every widget, merge the maps, remove duplicates, link cards, suggested AI questions | Mapping table in `progress.md` shows every old widget with a home |
| N3 · Menu | §4 tables, API, tree editor, drag and nest, link picker, auto children, broken links, draft/publish, preview | Can build the 3-level example in §4.1 and publish it |
| N4 · Homepage | §3 tables, API, editor, all section types in §3.3, warnings, versions, Super Admin layout screen | A store's homepage edited, previewed, published and restored |
| N5 · QA | Phone layouts, empty states, audit log, cache purge, the open questions below in the report | `FINAL-REPORT.md` |

**Kickoff prompt**
```
Read docs/navigation-website-insights/14-navigation-website-insights.md fully, plus 13-analytics-upgrade-level-1.md (§4–§9 still apply) and 08 §2.5 (Choose media).
First, map the current sidebar, routes and every analytics widget to their new places in a table in docs/navigation-website-insights/progress.md. Flag anything with no home.
Then work through phases N1 to N5 in order. Insights uses existing data only. Homepage and Menu are new features: build the tables and APIs exactly as specified, and enforce the limits on the server.
Commit after each phase, with screenshots at 1440px and 390px. At the end write FINAL-REPORT.md: what moved where, decisions you made where the doc was silent, anything you couldn't do, and the open questions with your answers.
```

---

## 8. Decisions (confirmed by Mehak, 28 Nov 2026)

| Question | Decision |
|---|---|
| Announcement bar | Gets an on/off switch: the only section a client can switch off (§3.3) |
| Hero slides | Min/max slides vary by store design; Zerror sets them per store in `limits` |
| Footer | Fully managed by Zerror; no client editing |
| Menu item limit | No limit on the number of items; only depth is limited (3 levels) |
| Existing stores | Zerror sets up each live store's homepage sections and menu once, by hand in Super Admin. No migration script is needed |

---

**Sources for menu depth**
- Shopify: [Set up drop-down menus](https://help.shopify.com/en/manual/online-store/menus-and-links/drop-down-menus) (top item + up to two nested levels) · [linklist, max 3 levels](https://shopify.dev/docs/api/liquid/objects/linklist)
- Wix: [Velo menu reference](https://dev.wix.com/docs/velo/velo-only-apis/$w/menu/introduction) (new menu: up to 2 additional levels) · [Wix Studio menus tutorial](https://www.wix.com/studio/academy/tutorials/how-to-create-and-customize-menus)
