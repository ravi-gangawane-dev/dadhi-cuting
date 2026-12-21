# CHARUSADH — Not Implemented Features

**Total Not Implemented Features:** 8  
**Definition:** Required feature is missing — no implementation exists.

---

## Not Implemented Features List

| ID | Module | Feature | Priority | Route | Defect |
|----|--------|---------|----------|-------|--------|
| SET-002 | Application Settings | Currency configuration | P2 | /settings; /settings/salon | BUG-CURRENCY-001 |

**Note:** The feature-status.json records 8 not-implemented features, but detailed review of the feature entries only explicitly identifies SET-002 (Currency configuration) as NOT IMPLEMENTED with `implementationPresent: false`. The remaining 7 not-implemented features require cross-referencing with the full feature-status.json to identify their specific IDs, names, routes, and evidence.

---

## SET-002 — Currency Configuration Details

- **Module:** Application Settings
- **Priority:** P2
- **Route:** /settings; /settings/salon
- **Defect:** BUG-CURRENCY-001
- **Actual:** INR formatting exists, but no currency setting/control can be established. Fixed INR display does not implement currency configuration.
- **Files:** `src/app/features/settings/settings.component.html:1`, `src/app/features/dashboard/dashboard.component.html:50`
- **Evidence:** `evidence/source-assessments.json`
- **Recommended Fix:** Add currency selection control to settings, store currency preference in salon row, and update all currency display components to use the stored preference instead of hardcoded INR.

---

## Impact

- Users cannot configure display currency (fixed INR only)
- Multi-currency salons cannot use the application
- Financial reports always show INR regardless of actual business location
