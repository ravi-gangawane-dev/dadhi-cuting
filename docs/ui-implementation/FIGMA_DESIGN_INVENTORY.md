# Figma Design Inventory — Charusadh (formerly DadhiCuting)

**Project:** Charusadh — Beauty, Care and Wellness Management Software  
**Repository:** DadhiCuting  
**Branch:** main  
**Commit:** c366738  
**Audit date:** 2026-12-19  
**Status:** Documentation only — Figma live access not available without authentication credentials

---

## 1. Figma Access Status

| Item | Status | Detail |
|------|--------|--------|
| Figma URL | https://www.figma.com/design/raIN0eKTo8QCBjaCF8OEFc | **Not accessible** — requires authentication |
| Figma page inspection | Not performed | Live Figma pages could not be inspected |
| Component variants | Not inspected | No direct Figma component access |
| Design tokens | Partially available | Extracted from existing `src/styles.css` |
| Approved PNG/SVG exports | Available | See §2 below |

## 2. Available Figma-Derived Artifacts

### 2.1 Figma Screenshots (in `reports/figma-screenshots/`)

| Screen | 1440px | 390px | Notes |
|--------|--------|-------|-------|
| 01_Login | ✅ | ✅ | Login page |
| 02_Dashboard | ✅ | ✅ | Dashboard home |
| 03_Add_Service | ✅ | ✅ | POS service entry |
| 04_Services___Pricing | ✅ | ✅ | Service catalog |
| 05_Employee_List | ✅ | ✅ | Employee management |
| 06_Employee_Profile | ✅ | ✅ | Employee detail |
| 07_Customer_List | ✅ | ✅ | Customer management |
| 08_Customer_Profile | ✅ | ✅ | Customer detail |
| 09_Payments | ✅ | ✅ | Payments list |
| 10_Collect_Payment | ✅ | ✅ | Payment collection |
| 11_Expenses | ✅ | ✅ | Expense management |
| 12_Add_Expense | ✅ | ✅ | Expense creation |
| 13_Daily_Closing | ✅ | ✅ | Daily closing |
| 14_Reports___Insights | ✅ | ✅ | Reports & analytics |
| 15_Notifications | ✅ | ✅ | Notifications |
| 16_Settings | ✅ | ✅ | Settings |
| 17_Salon_Profile | ✅ | ✅ | Salon profile |
| 18_Appointments | ✅ | ✅ | Appointments |
| marathi-320 | ✅ | — | Marathi language UI at 320px |
| 20_Receipt | ✅ | — | Receipt view |

### 2.2 Figma Responsive Test Results

**File:** `reports/figma-responsive-results.json`

All 18 screens tested at 7 viewports (320, 360, 390, 430, 768, 1024, 1440):

| Screen | Viewports Tested | Overflow Issues | Broken Images |
|--------|-----------------|-----------------|---------------|
| 01_Login | 7 | 0 | 0 |
| 02_Dashboard | 7 | 0 | 0 |
| 03_Add_Service | 7 | 0 | 0 |
| 04_Services___Pricing | 7 | 0 | 0 |
| 05_Employee_List | 7 | 0 | 0 |
| 06_Employee_Profile | 7 | 0 | 0 |
| 07_Customer_List | 7 | 0 | 0 |
| 08_Customer_Profile | 7 | 0 | 0 |
| 09_Payments | 7 | 0 | 0 |
| 10_Collect_Payment | 7 | 0 | 0 |
| 11_Expenses | 7 | 0 | 0 |
| 12_Add_Expense | 7 | 0 | 0 |
| 13_Daily_Closing | 7 | 0 | 0 |
| 14_Reports___Insights | 7 | 0 | 0 |
| 15_Notifications | 7 | 0 | 0 |
| 16_Settings | 7 | 0 | 0 |
| 17_Salon_Profile | 7 | 0 | 0 |
| 18_Appointments | 7 | 0 | 0 |

**Total:** 126 viewport tests, 0 overflow issues, 0 broken images.

---

## 3. Design Token Inventory (from `src/styles.css`)

### 3.1 Color Palette

| Token | Value | Usage |
|-------|-------|-------|
| `--color-primary-emerald` | `#07594d` | Primary brand color |
| `--color-primary-dark-emerald` | `#043b35` | Dark variant |
| `--color-primary-gold` | `#c69a43` | Accent/gold |
| `--color-primary-warm-ivory` | `#faf8f3` | Background |
| `--color-primary-sage` | `#e7f2ec` | Surface secondary |
| `--color-primary-charcoal` | `#1b2428` | Text primary |
| `--color-primary-ivory-background` | `#fffbf2` | Light background |
| `--color-primary-soft-beige` | `#f7f1e7` | Soft background |
| `--color-primary-surface` | `#e8f3ed` | Surface |
| `--color-primary-white` | `#ffffff` | White |

### 3.2 Component Tokens

| Token | Value |
|-------|-------|
| `--color-text-primary` | `#1b2428` |
| `--color-text-secondary` | `#66717a` |
| `--color-border` | `#e9e6df` |
| `--color-error` | `#b83f38` |
| `--color-success` | `#07594d` |
| `--color-warning` | `#a66a13` |

### 3.3 Typography

| Property | Value |
|----------|-------|
| Font family | Inter, Noto Sans Devanagari, system sans-serif |
| Body font size | 16px |
| Heading font weight | 700-750 |
| Page title | 28px, 750 weight |
| Section heading | 18px, 700 weight |
| Field label | 14px, 650 weight |
| Muted text | 13px |

### 3.4 Component Specifications

| Component | Min Height | Border Radius | Padding | Background |
|-----------|------------|---------------|---------|------------|
| Button (`dc-button`) | 50px | 14px | 12px 20px | Primary color |
| Input field | 44px | 12px | 12px | Surface color |
| Card (`dc-card`) | — | 16px | 16px | Surface color |
| Avatar (`dc-avatar`) | 42px | 50% | — | Surface secondary |
| Dialog | — | — | — | Surface color |
| Bottom nav | 72px | — | 8px | White |
| App shell | — | — | — | Background color |

---

## 4. Angular Component Inventory

| Angular Component | Path | Figma Screen | Status |
|-------------------|------|--------------|--------|
| LoginComponent | `src/app/features/login/login.component.ts` | 01_Login | Implemented |
| SignupComponent | `src/app/features/signup/signup.component.ts` | Auth signup | Implemented |
| DashboardComponent | `src/app/features/dashboard/dashboard.component.ts` | 02_Dashboard | Implemented |
| AddServiceComponent | `src/app/features/services/add-service/add-service.component.ts` | 03_Add_Service | Implemented |
| ServicesListComponent | `src/app/features/services/services-list/services-list.component.ts` | 04_Services___Pricing | Implemented |
| EmployeesListComponent | `src/app/features/employees/employees-list/employees-list.component.ts` | 05_Employee_List | Implemented |
| EmployeeProfileComponent | `src/app/features/employees/employee-profile/employee-profile.component.ts` | 06_Employee_Profile | Implemented |
| CustomersListComponent | `src/app/features/customers/customers-list/customers-list.component.ts` | 07_Customer_List | Implemented |
| CustomerProfileComponent | `src/app/features/customers/customer-profile/customer-profile.component.ts` | 08_Customer_Profile | Implemented |
| PaymentsListComponent | `src/app/features/payments/payments-list/payments-list.component.ts` | 09_Payments | Implemented |
| CollectPaymentComponent | `src/app/features/payments/collect-payment/collect-payment.component.ts` | 10_Collect_Payment | Implemented |
| ExpensesListComponent | `src/app/features/expenses/expenses-list/expenses-list.component.ts` | 11_Expenses | Implemented |
| AddExpenseComponent | `src/app/features/expenses/add-expense/add-expense.component.ts` | 12_Add_Expense | Implemented |
| DailyClosingComponent | `src/app/features/daily-closing/daily-closing.component.ts` | 13_Daily_Closing | Implemented |
| ReportsComponent | `src/app/features/reports/reports.component.ts` | 14_Reports___Insights | Implemented |
| NotificationsComponent | `src/app/features/notifications/notifications.component.ts` | 15_Notifications | Implemented |
| SettingsComponent | `src/app/features/settings/settings.component.ts` | 16_Settings | Implemented |
| SalonProfileComponent | `src/app/features/settings/salon-profile/salon-profile.component.ts` | 17_Salon_Profile | Implemented |
| AppointmentsComponent | `src/app/features/appointments/appointments.component.ts` | 18_Appointments | Implemented |
| ReceiptComponent | `src/app/features/payments/receipt/receipt.component.ts` | 20_Receipt | Implemented |

---

## 5. Figma Access Limitation

**The Figma live URL cannot be accessed** — no authentication credentials are available. All design conclusions are based on:

1. Existing `src/styles.css` design tokens
2. Existing screenshot artifacts in `reports/figma-screenshots/`
3. Existing component implementations
4. Responsive test results in `reports/figma-responsive-results.json`

To complete Figma-sourced design verification, authenticated access to https://www.figma.com/design/raIN0eKTo8QCBjaCF8OEFc is required.
