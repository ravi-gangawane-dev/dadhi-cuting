# 10 — Accessibility Report

**Date:** 2026-12-19
**Standard target:** WCAG 2.2 AA where practical.

## 1. Implemented Accessibility Features

| Area | Implementation |
|---|---|
| Landmarks | Sidebar `<aside>` with `aria-label="Workspace navigation"`, module `<nav aria-label="Modules">`, mobile top `<header>`, mobile bottom `<nav aria-label="Main navigation">`, `<main id="main-content">` |
| Headings | One `<h1>` per page from the shared page header; section headings use `<h2>`/`<h3>` |
| Current page | Sidebar and bottom-nav links set `aria-current="page"` when active |
| Keyboard focus | Global `:focus-visible` 2 px gold outline with 2 px offset; sidebar uses inset outline |
| Dialogs | Existing CDK dialog with focus trap and Escape close (browser test passes) |
| Form labels | Inputs are wrapped in `<label class="dc-field">` with visible text |
| Touch targets | Buttons/links 44 px minimum height; inputs 48 px; bottom-nav items 48 px |
| Images | Logo has text fallback; bell link has `aria-label="Notifications"`; back button has visible text and `aria-label="Back"` |
| Motion | `prefers-reduced-motion` disables all animation and transitions |
| Zoom / text | Inputs use 16 px font; layout uses fluid widths with no fixed content widths |

## 2. Contrast Check (WCAG relative-luminance formula, computed by hand)

| Pair | Ratio | AA normal text (4.5:1) |
|---|---|---|
| `#171717` on `#F6F5F2` | ≈ 16.6:1 | Pass |
| `#171717` on `#C5A059` (primary button) | ≈ 7.36:1 | Pass |
| `#FFFFFF` on `#171717` (sidebar/mobile bar) | ≈ 18.1:1 | Pass |
| `#E9E6DF` on `#171717` (sidebar links) | ≈ 14.4:1 | Pass |
| `#9A968E` on `#171717` (sidebar caption) | ≈ 6.2:1 | Pass |
| `#66635E` on `#F6F5F2` (muted text) | ≈ 5.6:1 | Pass |
| `#7A5A20` on `#FFFFFF` (text links) | ≈ 6.4:1 | Pass |

Sidebar active state uses gold `#C5A059` on `#2B261E`: estimated ≈ 6.5:1 — Pass.

## 3. Not Performed / Limitations

- No automated axe-core scan (`axe-core` is not installed).
- No screen-reader pass (NVDA/VoiceOver) was run.
- No full manual keyboard walkthrough was run; only the existing dialog focus-trap/Escape browser check ran.
- 200% browser zoom and 400% reflow were not separately checked.
- Mobile bottom nav hides at ≥1024 px by design; the sidebar takes over with the same links.
- Focus ring on the gold primary button uses gold outline which has low contrast against the gold background; the offset reveals it against the page background, but this should be rechecked visually.
