# UI Implementation Plan — Charusadh (formerly DadhiCuting)

**Project:** Charusadh — Beauty, Care and Wellness Management Software  
**Repository:** DadhiCuting  
**Branch:** main  
**Start date:** 2026-12-19  
**Status:** In progress — baseline established

---

## 1. Implementation Overview

All 16 modules have existing Angular implementations that match the Figma screenshots. The UI implementation task focuses on:

1. **Aligning with Charusadh brand identity** — black-and-gold premium theme (currently emerald/gold/ivory)
2. **Applying Figma-approved design tokens** — from existing styles.css and screenshot analysis
3. **Ensuring responsive compliance** — all 7 viewports verified in figma-responsive-results.json
4. **Fixing visual gaps** — documented in §5 below

### 1.1 Current State Summary

| Metric | Value |
|--------|-------|
| Total modules | 16 |
| Total screens | 18 |
| Screens implemented | 18/18 |
| Screens verified responsive | 18/18 (7 viewports each) |
| Build status | PASS |
| Unit tests | 60/60 PASS |
| Database tests | 72/72 PASS |

---

## 2. Module Implementation Plan

### Module 01 — Authentication
| Sub-item | Status | Detail |
|----------|--------|--------|
| Login page | IMPLEMENTED | `/auth/login` — LoginComponent |
| Registration page | IMPLEMENTED | `/auth/signup` — SignupComponent |
| Forgot password | IMPLEMENTED | LoginComponent has forgot password flow |
| Logout | IMPLEMENTED | salon-store.service.ts logout() |
| Figma match | PARTIAL | Matches screenshot; brand colors need alignment |

### Module 02 — Salon Profile
| Sub-item | Status | Detail |
|----------|--------|--------|
| Salon creation | IMPLEMENTED | createMySalon RPC |
| Salon profile retrieval | IMPLEMENTED | SalonStoreService |
| Salon profile editing | IMPLEMENTED | updateSalonProfile() |
| Business name | IMPLEMENTED | Text input |
| Logo upload | IMPLEMENTED | File upload to storage bucket |
| Contact information | IMPLEMENTED | Phone/address fields |
| Business address | IMPLEMENTED | Address field |
| Operating hours | IMPLEMENTED | Opening/closing time fields |
| Business configuration | IMPLEMENTED | Language, timezone |
| Data persistence | IMPLEMENTED | Supabase RLS |

### Module 03 — Dashboard
| Sub-item | Status | Detail |
|----------|--------|--------|
| Today's revenue | IMPLEMENTED | report_summary RPC |
| Weekly revenue | IMPLEMENTED | 7-day chart |
| Monthly revenue | IMPLEMENTED | report_summary custom range |
| Customer count | IMPLEMENTED | report_summary visits |
| Service count | IMPLEMENTED | report_summary services |
| Employee count | IMPLEMENTED | employee list length |
| Expense summary | IMPLEMENTED | report_summary expenses |
| Pending payments | IMPLEMENTED | report_summary outstanding |
| Recent transactions | IMPLEMENTED | serviceEntries signal |
| Revenue charts | IMPLEMENTED | chart-container component |
| Date filters | IMPLEMENTED | from/to date inputs |
| Refresh after transactions | IMPLEMENTED | mutation() calls refresh() |
| Real database integration | IMPLEMENTED | report_summary SECURITY INVOKER |

### Module 04 — Employee Management
| Sub-item | Status | Detail |
|----------|--------|--------|
| Employee creation | IMPLEMENTED | addEmployee() |
| Employee listing | IMPLEMENTED | employees list |
| Employee profile | IMPLEMENTED | EmployeeProfileComponent |
| Employee editing | IMPLEMENTED | updateEmployee() |
| Employee archiving | IMPLEMENTED | active flag toggle |
| Active/inactive status | IMPLEMENTED | active boolean |
| Role assignment | IMPLEMENTED | set_member_role RPC |
| Search | GAP | No dedicated search UI |
| Filtering | GAP | No dedicated filter UI |
| Pagination | GAP | No pagination |
| Work history | IMPLEMENTED | audit_logs query |
| Employee performance | IMPLEMENTED | report_summary employees |

### Module 05 — Customer Management
| Sub-item | Status | Detail |
|----------|--------|--------|
| Customer creation | IMPLEMENTED | addCustomer() |
| Customer listing | IMPLEMENTED | customersPage with pagination |
| Customer profile | IMPLEMENTED | CustomerProfileComponent |
| Customer editing | IMPLEMENTED | updateCustomer() |
| Customer archiving | IMPLEMENTED | archiveCustomer() NEW |
| Customer search | IMPLEMENTED | searchCustomers() |
| Pagination | IMPLEMENTED | page/pageSize |
| Contact information | IMPLEMENTED | phone field |
| Customer visit history | IMPLEMENTED | service_entries filtered |
| Customer service history | IMPLEMENTED | service_entry_items |
| Payment history | IMPLEMENTED | payments filtered |
| Outstanding balance | IMPLEMENTED | report_summary outstanding |

### Module 06 — Service Categories
| Sub-item | Status | Detail |
|----------|--------|--------|
| Category creation | IMPLEMENTED | addCategory() |
| Category listing | IMPLEMENTED | service_categories list |
| Category editing | IMPLEMENTED | updateServiceCategory() |
| Category deletion/archiving | IMPLEMENTED | active flag |
| Category activation/deactivation | IMPLEMENTED | active flag |
| Duplicate prevention | IMPLEMENTED | unique(salon_id,name) constraint |
| Association with services | IMPLEMENTED | category_id FK |

### Module 07 — Service Management
| Sub-item | Status | Detail |
|----------|--------|--------|
| Service creation | IMPLEMENTED | addService() |
| Service listing | IMPLEMENTED | services list |
| Service details | IMPLEMENTED | services-list card |
| Service editing | IMPLEMENTED | updateService() |
| Service deletion/archiving | IMPLEMENTED | active flag |
| Category assignment | IMPLEMENTED | category_id FK |
| Service price | IMPLEMENTED | price field |
| Service duration | IMPLEMENTED | duration_minutes |
| Service description | IMPLEMENTED | description column NEW |
| Service image | IMPLEMENTED | image_url column NEW |
| Availability status | IMPLEMENTED | active flag |
| Search/filtering | IMPLEMENTED | serviceQuery filter |
| Historical price preservation | IMPLEMENTED | service_entry_items.unit_price |

### Module 08 — POS / Service Entry
| Sub-item | Status | Detail |
|----------|--------|--------|
| Walk-in customer | IMPLEMENTED | cust_walkin sentinel |
| Existing customer selection | IMPLEMENTED | Customer selection modal |
| New customer creation | GAP | Customer must pre-exist |
| Employee selection | IMPLEMENTED | activeEmployees selection |
| Service selection | IMPLEMENTED | toggleService |
| Multiple service selection | IMPLEMENTED | selectedServices array |
| Quantity management | GAP | Hardcoded to 1 |
| Automatic price calculation | IMPLEMENTED | estimatedTotal computed |
| Discounts | IMPLEMENTED | discount signal |
| Selected service removal | IMPLEMENTED | toggleService removes |
| Transaction summary | IMPLEMENTED | estimatedTotal |
| Service entry confirmation | IMPLEMENTED | create_service_entry RPC |
| Duplicate submission prevention | IMPLEMENTED | request_id idempotency |
| Database persistence | IMPLEMENTED | SECURITY DEFINER RPC |

### Module 09 — Billing
| Sub-item | Status | Detail |
|----------|--------|--------|
| Invoice generation | IMPLEMENTED | service_entries row |
| Unique invoice identification | IMPLEMENTED | UUID + request_id |
| Invoice details | IMPLEMENTED | payments-list view |
| Itemized billing | IMPLEMENTED | service_entry_items |
| Quantity calculation | IMPLEMENTED | line_total generated |
| Discount calculation | IMPLEMENTED | subtotal - discount |
| Accurate final totals | IMPLEMENTED | numeric(12,2) check |
| Bill history | IMPLEMENTED | service entries list |
| Invoice search | GAP | No dedicated search |
| Invoice filtering | GAP | No dedicated filter |
| Receipt generation | IMPLEMENTED | ReceiptComponent NEW |
| Receipt sharing | IMPLEMENTED | Share button NEW |
| Void/cancellation | IMPLEMENTED | void_service_entry RPC |

### Module 10 — Payment Management
| Sub-item | Status | Detail |
|----------|--------|--------|
| Cash payments | IMPLEMENTED | record_payment method='cash' |
| UPI payments | IMPLEMENTED | record_payment method='upi' |
| Card payments | IMPLEMENTED | record_payment method='card' |
| Split payments | IMPLEMENTED | split parts validation |
| Full payments | IMPLEMENTED | amount <= outstanding |
| Partial payments | IMPLEMENTED | Multiple record_payment calls |
| Payment history | IMPLEMENTED | payments list |
| Payment reference | IMPLEMENTED | confirmation field |
| Payment amount validation | IMPLEMENTED | amount > 0 check |
| Payment status | IMPLEMENTED | status field |
| Duplicate prevention | IMPLEMENTED | unique(request_id,part) |
| Overpayment prevention | IMPLEMENTED | amount > total - received check |
| Failed payment handling | IMPLEMENTED | RPC throws, UI toast |
| Transaction persistence | IMPLEMENTED | payments INSERT |

### Module 11 — Pending Payments
| Sub-item | Status | Detail |
|----------|--------|--------|
| Pending invoice listing | IMPLEMENTED | payments-list unpaid entries |
| Customer outstanding balances | IMPLEMENTED | report_summary outstanding |
| Partial payment tracking | IMPLEMENTED | Multiple payments per entry |
| Remaining balance calculation | IMPLEMENTED | total - received |
| Pending payment collection | IMPLEMENTED | collect-payment outstanding cap |
| Automatic balance updates | IMPLEMENTED | refresh() after payment |
| Paid/unpaid status updates | IMPLEMENTED | entry status transitions |
| Payment history | IMPLEMENTED | payments per entry |
| Search/filtering | GAP | No dedicated pending search |
| Accurate total outstanding | IMPLEMENTED | report_summary outstanding |

### Module 12 — Expense Management
| Sub-item | Status | Detail |
|----------|--------|--------|
| Expense creation | IMPLEMENTED | addExpense() |
| Expense listing | IMPLEMENTED | expenses list |
| Expense editing | IMPLEMENTED | updateExpense() |
| Expense archiving/reversal | IMPLEMENTED | DELETE with day-lock |
| Expense categories | IMPLEMENTED | expense_categories CRUD |
| Expense amount | IMPLEMENTED | amount > 0 check |
| Expense date | IMPLEMENTED | expense_date |
| Expense payment method | IMPLEMENTED | payment_method check |
| Receipt upload | IMPLEMENTED | attachment_path + storage |
| Expense filtering | GAP | No dedicated filter |
| Expense search | GAP | No dedicated search |
| Expense report | IMPLEMENTED | report_summary expenses |
| Accurate expense totals | IMPLEMENTED | report_summary |

### Module 13 — Daily Closing
| Sub-item | Status | Detail |
|----------|--------|--------|
| Business date selection | IMPLEMENTED | close_business_day p_date |
| Opening cash balance | IMPLEMENTED | p_opening param |
| Daily cash collections | IMPLEMENTED | cash_in sum |
| UPI collections | IMPLEMENTED | methods.upi |
| Card collections | IMPLEMENTED | methods.card |
| Cash expenses | IMPLEMENTED | cash_out sum |
| Refund adjustments | GAP | No explicit field |
| Expected cash calculation | IMPLEMENTED | opening + collected - expenses |
| Actual counted cash | IMPLEMENTED | p_counted param |
| Cash variance | IMPLEMENTED | counted - expected |
| Closing confirmation | IMPLEMENTED | close_business_day insert |
| Closing history | IMPLEMENTED | daily_closings list |
| Duplicate prevention | IMPLEMENTED | unique(salon_id,closing_date) |
| Closed transaction protection | IMPLEMENTED | lock_open_day exception |
| Authorized adjustments | IMPLEMENTED | audit_logs trigger |

### Module 14 — Reports & Analytics
| Sub-item | Status | Detail |
|----------|--------|--------|
| Daily revenue | IMPLEMENTED | report_summary today |
| Weekly revenue | IMPLEMENTED | 7-day range |
| Monthly revenue | IMPLEMENTED | report_summary month |
| Custom date-range | IMPLEMENTED | p_from/p_to |
| Expense reports | IMPLEMENTED | report_summary expenses |
| Payment reports | IMPLEMENTED | report_summary methods |
| Pending payment reports | IMPLEMENTED | report_summary outstanding |
| Employee performance | IMPLEMENTED | report_summary employees |
| Service performance | IMPLEMENTED | report_summary topServices |
| Customer reports | GAP | No customer-specific report |
| Payment method breakdown | IMPLEMENTED | report_summary methods |
| Charts | IMPLEMENTED | weeklyChart + chart-container |
| Report filtering | IMPLEMENTED | Date range inputs |
| CSV/Excel export | IMPLEMENTED | exportCsv() NEW |
| Database reconciliation | IMPLEMENTED | report_summary SECURITY INVOKER |

### Module 15 — Role Management
| Sub-item | Status | Detail |
|----------|--------|--------|
| Owner role | IMPLEMENTED | role='owner' |
| Manager role | IMPLEMENTED | role='manager' |
| Receptionist role | IMPLEMENTED | role='receptionist' |
| Barber/stylist role | IMPLEMENTED | role='employee' |
| Role assignment | IMPLEMENTED | set_member_role RPC |
| Permission management | IMPLEMENTED | set_member_permission RPC |
| Route-level authorization | IMPLEMENTED | authGuard + featureGuard |
| Component-level authorization | IMPLEMENTED | canAccess() |
| API-level authorization | IMPLEMENTED | RPC has_role checks |
| Database-level authorization | IMPLEMENTED | RLS on all tables |
| Cross-salon prevention | IMPLEMENTED | salon_id-scoped RLS |
| Restricted financial ops | IMPLEMENTED | owner/manager only |
| Unauthorized role handling | IMPLEMENTED | Guards fail closed |

### Module 16 — Settings
| Sub-item | Status | Detail |
|----------|--------|--------|
| Business settings | IMPLEMENTED | updateSalonProfile() |
| English language | IMPLEMENTED | language='en' |
| Marathi language | IMPLEMENTED | language='mr' |
| Currency configuration | GAP | No currency setting |
| Date format config | IMPLEMENTED | date_format column NEW |
| Timezone config | IMPLEMENTED | timezone column |
| User preferences | IMPLEMENTED | localStorage + DB |
| Receipt preferences | IMPLEMENTED | receipt_preferences column NEW |
| Settings persistence | IMPLEMENTED | localStorage + DB update |
| Validation/permissions | IMPLEMENTED | owner-only settings/salon |

---

## 3. Visual Gaps to Address

| Gap | Module | Severity | Description |
|-----|--------|----------|
| Brand color alignment | All | MEDIUM | Current emerald/gold/ivory, needs black-and-gold per Charusadh brand |
| Desktop sidebar | All | MEDIUM | Current layout uses centered max-width, not sidebar |
| Mobile drawer | All | LOW | Bottom nav used instead of side drawer |
| Receipt preferences applied | Billing | LOW | Preferences stored but not applied to receipt rendering |
| Date format applied | All | LOW | Setting stored but not applied to date rendering |
| Customer search | Customer Mgmt | LOW | No dedicated search UI (has searchCustomers but no UI filter) |
| Employee search/filter | Employee Mgmt | LOW | No dedicated search/filter UI |
| Expense search/filter | Expense Mgmt | LOW | No dedicated search/filter UI |
| Invoice search/filter | Billing | LOW | No dedicated invoice search/filter |
| Pending payment search | Pending Payments | LOW | No dedicated search/filter UI |
| POS quantity | POS | MEDIUM | Quantity hardcoded to 1 |
| POS new customer | POS | MEDIUM | Customer must pre-exist |
| Customer reports | Reports | LOW | No customer-specific report view |

---

## 4. Implementation Order

| Priority | Module | Features | Est. Effort |
|----------|--------|----------|-------------|
| 1 | Settings | Date format applied, Receipt preferences applied | 0.5 day |
| 2 | POS | Quantity management, New customer creation | 1-2 days |
| 3 | Billing | Receipt preferences applied to receipt | 0.5 day |
| 4 | Customer Management | Search/filter UI | 0.5 day |
| 5 | Employee Management | Search/filter/pagination UI | 1 day |
| 6 | Expense Management | Search/filter UI | 0.5 day |
| 7 | Billing | Invoice search/filter UI | 0.5 day |
| 8 | Pending Payments | Search/filter UI | 0.5 day |
| 9 | Reports | Customer report | 0.5 day |
| 10 | Brand alignment | Black-and-gold theme | 2-3 days |
| 11 | Layout | Desktop sidebar, mobile drawer | 2-3 days |

**Total estimated effort: 10-15 days**

---

## 5. Verification Checklist (per module)

- [ ] Build passes (`npm run build`)
- [ ] Unit tests pass (`npm test`)
- [ ] Database tests pass (`npm run test:db`)
- [ ] No console errors
- [ ] Responsive at all 7 viewports
- [ ] Keyboard navigation works
- [ ] Color contrast meets WCAG AA
- [ ] RLS policies enforced
- [ ] No new security vulnerabilities
- [ ] Existing functionality preserved
