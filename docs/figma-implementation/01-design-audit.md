# 01 — Design Audit

**Project:** DadhiCuting / Charusadh — Beauty · Care · Wellness
**Date:** 2026-12-19
**Source ZIP:** `.cloud-attachments/6c4b64182474653a0b749e1df8fad42b9dfbff8abdba83f0fe156e5940311d1c.zip` (4.69 MB)
**Extracted copy:** `tmp/figma-source/` (original ZIP and files were not modified)

## 1. ZIP Inspection

| Property | Finding |
|---|---|
| Total entries | 161 files |
| Assets | PNG only. No HTML/CSS/JS/React/Vue code, no fonts, no SVG, no design-token file |
| Design system sheet | `Design system.png` (1 file) |
| Module thumbnails | `01/` … `16/` (16 files) |
| Workflow screens | 72 sub-screens across 16 module folders, each in `Desktop.png` and `Mobile.png` (144 files) |
| Desktop size | 1440 × 900 (verified on Login and Dashboard) |
| Mobile size | 390 × 844 (verified on Login and Dashboard) |
| Tablet layout | Not supplied |
| Company profile | 01 Authentication, 02 Salon Profile, 03 Dashboard, 04 Employee Management, 05 Customer Management, 06 Service Categories, 07 Service Management, 08 POS/Service Entry, 09 Billing, 10 Payment Management, 11 Pending Payments, 12 Expense Management, 13 Daily Closing, 14 Reports & Analytics, 15 Role Management, 16 Settings |

### Design language observed
- Desktop: fixed dark sidebar (`#171717`, 240 px wide) with gold `DADHICUTING` wordmark, `SALON WORKSPACE` caption, and a 16-item text navigation list. Active item: gold text on a warm dark pill (`#2B261E`).
- Mobile: dark top bar with gold wordmark and `Menu`; white bottom bar with `Home`, `POS`, `Clients`, `More`.
- Content: warm off-white canvas (`#F6F5F2`), uppercase eyebrow label, bold page title, white card (`#FFFFFF`, 1 px `#E7E3DB` border, 10 px radius) containing stacked light rows (`#F1EFEA`, 54 px tall), and a gold primary button (`#C5A059`, dark text).
- Authentication uses a split layout: dark brand hero on the left, white sign-in card on the right; mobile uses the card only.

## 2. Existing Application Audit

- Framework: Angular 22 standalone components, signals, lazy routes, global `src/styles.css` with `dc-*` primitives and Tailwind v4 utility classes.
- 18 MVP screens are captured by the existing browser harness; routes include `/auth/login`, `/auth/signup`, `/dashboard`, `/employees`, `/employees/:id`, `/customers`, `/customers/:id`, `/catalog/services`, `/services/new`, `/payments`, `/payments/collect`, `/receipts/:id`, `/expenses`, `/expenses/new`, `/closing`, `/reports`, `/notifications`, `/appointments`, `/settings`, `/settings/salon`, plus onboarding, account-locked and platform-admin routes.
- Before this pass the UI used an emerald/gold palette, a centred 1040 px shell, a white bar header and a bottom navigation with icons. There was no desktop sidebar.
- Business logic, route guards, RLS-backed store and Supabase data access already worked. This pass did not change them.

## 3. Mapping Table

| Figma module (sub-screens) | Existing route(s) | Existing component(s) | Design status before | Required changes | Priority |
|---|---|---|---|---|---|
| Authentication (Login, Registration, Forgot password, Logout) | `/auth/login`, `/auth/signup`, dialog, logout | `LoginComponent`, `SignupComponent` | Old emerald brand block | Rebuild login as split hero + card; apply tokens to signup and dialogs | P1 |
| Salon Profile (Overview, Edit profile, Operating hours) | `/settings/salon` | `SalonProfileComponent` | Direct edit form only | Add read-only overview rows + `Edit profile` action; keep form | P1 |
| Dashboard (Business overview, Daily activity) | `/dashboard` | `DashboardComponent` | Revenue card + tiles + actions | Rebuild as overview rows + `View reports` button; keep temp-password block and trend chart | P1 |
| Employee Management (Directory, Add/Edit/Profile/Archive) | `/employees`, `/employees/:id` | `EmployeesListComponent`, `EmployeeProfileComponent` | Design system mismatch | Design tokens, header eyebrow/title; dialogs restyled globally | P2 |
| Customer Management (Directory, Add/Edit/Profile/Archive) | `/customers`, `/customers/:id` | `CustomersListComponent`, `CustomerProfileComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Service Categories (Directory, Add, Edit) | `/catalog/services` (categories UI) | `ServicesListComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Service Management (Catalogue, Add, Edit, Details, Availability) | `/catalog/services`, `/services/new` | `ServicesListComponent`, `AddServiceComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| POS / Service Entry (6 steps) | `/services/new` | `AddServiceComponent` | One-page POS form | Header and tokens; keep fast one-page flow and validations | P1 |
| Billing (Invoice history, Generate, Detail, Receipt preview, Share) | `/payments`, `/receipts/:id` | `PaymentsListComponent`, `ReceiptComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Payment Management (Overview, Method, Split, Partial, Detail) | `/payments`, `/payments/collect` | `PaymentsListComponent`, `CollectPaymentComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Pending Payments (Outstanding, Customer balance, Collect, History) | `/payments`, `/payments/collect` | same as above | Design system mismatch | Design tokens; no new screen added | P3 |
| Expense Management (Overview, Add, Edit, Categories, Detail) | `/expenses`, `/expenses/new` | `ExpensesListComponent`, `AddExpenseComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Daily Closing (Opening cash, Reconciliation, Review, History) | `/closing` | `DailyClosingComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Reports & Analytics (7 reports) | `/reports` | `ReportsComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |
| Role Management (Overview, Permissions, Assign role, Detail) | `/settings`, `/employees` (capability grants) | existing settings/employee UI | No dedicated screen | Documented as design-derived gap; no new feature added | P3 |
| Settings (General, Language, Receipt, Business, Account) | `/settings` | `SettingsComponent` | Design system mismatch | Design tokens, header eyebrow/title | P2 |

## 4. Missing Screens and Gaps Identified

1. **No tablet designs** — 768/1024 layouts are derived from the mobile and desktop sheets.
2. **No source code or tokens file** — tokens were read from `Design system.png` and from the supplied screens.
3. **Figma shows many separate flow screens** (72 sub-screens) that map to multi-step or dialog workflows inside existing routes. They were not split into 72 separate pages because that would add steps and duplicate functionality.
4. **No Figma reference** for Appointments, Notifications, Onboarding, Account locked and Platform Admin. These keep their functionality and use the new design system as design-derived screens.
5. **Role Management** has working capability grants in the existing app, but no dedicated Figma-style role screen was built (out of approved feature scope).

## 5. Risks

- Changing global tokens touches every screen; regression tests must pass after the change.
- Desktop layout change (sidebar) required updating one test helper that measured the old always-visible bottom bar.
- Title text in the browser harness was aligned to the new Figma page titles.
- Visual similarity cannot reach 99% where the Figma image shows static wireframe values and the app shows live data plus extra functional controls (for example the 7-day trend chart and the language toggle).
