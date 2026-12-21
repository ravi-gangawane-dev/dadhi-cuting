# 02 — Screen and Route Mapping

**Date:** 2026-12-19

## 1. Module Map

| # | Figma module (sub-screens) | Existing route(s) | Angular component(s) | Reference images available | Implementation status |
|---|---|---|---|---|---|
| 1 | Authentication — Login, Registration, Forgot password, Logout | `/auth/login`, `/auth/signup`, reset dialog, logout | `LoginComponent`, `SignupComponent` | 4 × 2 viewports | Login implemented and verified; others design-derived on new tokens |
| 2 | Salon Profile — Profile overview, Edit profile, Operating hours | `/settings/salon` | `SalonProfileComponent` | 3 × 2 | Profile overview implemented and verified; edit uses existing form; operating hours are fields in the same form |
| 3 | Dashboard — Business overview, Daily activity | `/dashboard` | `DashboardComponent` | 2 × 2 | Business overview implemented and verified; daily detail stays in reports |
| 4 | Employee Management — Directory, Add, Edit, Profile, Archive | `/employees`, `/employees/:id` | `EmployeesListComponent`, `EmployeeProfileComponent` | 5 × 2 | Partially implemented (tokens + header); flows exist as dialogs/profile |
| 5 | Customer Management — Directory, Add, Edit, Profile, Archive | `/customers`, `/customers/:id` | `CustomersListComponent`, `CustomerProfileComponent` | 5 × 2 | Partially implemented (tokens + header) |
| 6 | Service Categories — Directory, Add, Edit | `/catalog/services` | `ServicesListComponent` | 3 × 2 | Partially implemented (tokens + header) |
| 7 | Service Management — Catalogue, Add, Edit, Details, Availability | `/catalog/services`, `/services/new` | `ServicesListComponent`, `AddServiceComponent` | 5 × 2 | Partially implemented (tokens + header) |
| 8 | POS / Service Entry — Walk-in entry, Select services, Assign employee, Discount, Review order, Sale complete | `/services/new` → `/payments/collect` | `AddServiceComponent`, `CollectPaymentComponent` | 6 × 2 | Partially implemented; one-page POS flow kept |
| 9 | Billing — Invoice history, Generate invoice, Invoice detail, Receipt preview, Share receipt | `/payments`, `/receipts/:id` | `PaymentsListComponent`, `ReceiptComponent` | 5 × 2 | Partially implemented (tokens + header) |
| 10 | Payment Management — Payment overview, Choose method, Split payment, Partial payment, Payment detail | `/payments`, `/payments/collect` | `PaymentsListComponent`, `CollectPaymentComponent` | 5 × 2 | Partially implemented (tokens + header) |
| 11 | Pending Payments — Outstanding balances, Customer balance, Collect outstanding, Collection history | `/payments`, `/payments/collect` | same as 10 | 4 × 2 | Partially implemented; no separate screen |
| 12 | Expense Management — Expense overview, Add, Edit, Categories, Detail | `/expenses`, `/expenses/new` | `ExpensesListComponent`, `AddExpenseComponent` | 5 × 2 | Partially implemented (tokens + header) |
| 13 | Daily Closing — Opening cash, Cash reconciliation, Closing review, Closing history | `/closing` | `DailyClosingComponent` | 4 × 2 | Partially implemented (tokens + header) |
| 14 | Reports & Analytics — Revenue, Expense, Collections, Service performance, Employee performance, Outstanding, Profit summary | `/reports` | `ReportsComponent` | 7 × 2 | Partially implemented; single report page |
| 15 | Role Management — Roles overview, Permissions, Assign role, Role detail | `/settings`, `/employees` | Existing settings/employee UI | 4 × 2 | Not implemented as a screen; capability logic exists |
| 16 | Settings — General, Language, Receipt preferences, Business preferences, Account | `/settings` | `SettingsComponent` | 5 × 2 | Partially implemented (tokens + header) |

## 2. Application Screens Without a Figma Reference (design-derived)

| Route | Component | Treatment |
|---|---|---|
| `/appointments` | `AppointmentsComponent` | Existing function; new tokens, eyebrow + title |
| `/notifications` | `NotificationsComponent` | Existing function; new tokens, eyebrow + title |
| `/onboarding` | `OnboardingComponent` | Existing function; new tokens |
| `/account-locked` | `AccountLockedComponent` | Existing function; new tokens |
| `/platform-admin/*` | Platform admin components | Out of salon UI scope; untouched |
| `/auth/signup` | `SignupComponent` | Existing function; new tokens |

## 3. Figma URL Access

The live Figma link (`https://www.figma.com/design/raIN0eKTo8QCBjaCF8OEFc`) needs a logged-in browser, so the supplied ZIP is the visual source of truth.
