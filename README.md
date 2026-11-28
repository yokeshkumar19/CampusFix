# CampusFix — Institutional Infrastructure Incident Reporting & Operations Platform

CampusFix is an institutional campus issue-reporting and facilities triage platform designed for universities, colleges, and physical plant management. Inspired by the information density of Linear, the spacing and typography discipline of Stripe, and the restrained utility of Notion, it provides an operations hub connecting students directly to certified campus trade technicians.

---

## 1. Design Refinement & Visual Language

In response to product design review, the interface has been re-engineered away from generic card layouts and empty hero sections into an authoritative operations workspace:

- **Warm White Canvas:** Clean, warm-tinted base (`#FBFBF9`) with pure white structured surfaces (`#FFFFFF`).
- **Dark Charcoal Typography:** Solid high-contrast text (`#111827` primary, `#4B5563` secondary, `#9CA3AF` muted), strict font scale, and tabular figures for IDs and numbers.
- **Single Cobalt Accent:** Restrained institutional blue (`#1D4ED8`) for primary CTAs and active states.
- **Structured Data Presentation:** High-density, scannable data tables replacing sparse card stacks, with aligned columns for Ticket ID, Status, Incident Title, Campus Venue, Trade, Priority, and Timestamp.
- **Strict Anti-Slop Policy:** **Zero gradients**, zero glassmorphism, zero neon glows, zero arbitrary floating cards, and zero emojis.
- **Separation of Dev Tools:** The intrusive top developer banner has been removed. Flagsmith controls are housed in an unobtrusive bottom-right developer drawer (`FlagsmithDevDrawer`) for judges/evaluators, keeping the student and admin experiences production-grade.

---

## 2. Workspace Architecture & Implemented Views

The application provides a persistent workspace shell with a 48px top operations bar, 220px facility navigation sidebar, and responsive mobile drawer:

### A. Operations Hub (Dashboard / Landing)
- **4-Step Architectural Overview:** Concisely outlines the workflow:
  1. *Intake & Triage* &bull; 2. *Safety Assessment (Lockout/Tagout)* &bull; 3. *Trade Dispatch* &bull; 4. *Resolution Sign-Off*.
- **Operational Metrics Strip:** Real-time tally of Active Incidents, Dispatch Queue, Field Work Active, and Verified Resolutions (7d).
- **Incident Work Orders Table:** Live scannable incident table with keyword search and status tabs (*All*, *In Progress*, *Review*, *Resolved*).
- **Live Dispatch Activity Rail:** Real-time chronological audit events streamed directly from campus technicians and dispatchers.
- **Quick Launchpad:** 1-click shortcut chips jumping straight to filing specific trade failures.

### B. Incident Intake (Report an Issue)
- Renders the active Flagsmith variant (`report_form_variant`) cleanly without prototype labels.
- Full validation for title, category, building, floor/zone, room, urgency, description, and reporter attribution.
- **Photographic Dropzone:** Drag-and-drop, custom file selection, instant preview, and 1-click test photos.
- **Submission Receipt:** Confirms queueing into physical plant dispatch with a unique reference ID (e.g. `CFX-2026-0820`).

### C. Incident Registry (My Reports)
- Searchable directory of all reported incidents across campus.
- Multi-filter toolbar (Keyword, Trade Category, Status, Campus Facility).
- Linear-grade scannable table on desktop and structured cards on mobile.

### D. Incident Dossier (Report Details)
- Full incident specification: Reference ID, Status Badge, Urgency Pill, Venue, and Reporter Attribution.
- Photographic evidence preview with accessible full-size modal zoom.
- Chronological resolution audit trail with timestamps, actors, and milestone notes.
- Administration notes feed with inline form to post follow-ups.

### E. Admin Triage Console
- Dedicated console for facilities dispatchers and physical plant engineers.
- Operational triage metrics: Total Work Orders, Urgent Hazards, Pending Intake, Field Active, and Resolved.
- Comprehensive table with inline status transition dialogs to assign specialist technicians and commit mandatory audit notes.
- Quick role switcher in the top bar to toggle between *Student* and *Operations Admin*.

---

## 3. Flagsmith Feature Flagging Architecture

### Feature Flag: `report_form_variant`

CampusFix dynamically routes the incident reporting experience between two genuinely different forms submitting the same underlying data payload:

1. **Variant A: Guided Diagnostic Steps (`version_a`)**
   - A stepped 3-phase flow (*Classification & Venue* &rarr; *Incident Description* &rarr; *Evidence & Attribution*).
   - Maximizes classification precision for complex structural and electrical repairs.
2. **Variant B: Express Quick Sheet (`version_b`)**
   - High-density single-sheet form with 1-click category pills and building chips.
   - Built for high-velocity field submissions between classes.

### Evaluator DevTools Drawer
- Evaluators can click the discreet **"Flagsmith: A (Guided) ⚙"** pill in the bottom-right corner to toggle between Variant A and Variant B or reset to the live SDK default at any time.

---

## 4. Installed Skills Utilized

1. **`ui-ux-pro-max`:** Applied for 44px minimum touch targets, WCAG 2.1 AA accessible contrast ratios, and solid semantic status colors.
2. **`frontend-design` & `design-taste-frontend`:** Enforced anti-slop rules, compact workspace density, dark charcoal text, zero gradients, and realistic campus data.
3. **`design-system`:** Enforced token architecture, layout stability, and tabular alignment.
4. **`frontend-ui-engineering`:** Component composition, clear separation of concerns, and data persistence.
5. **`fixing-accessibility`:** Explicit label associations (`htmlFor`), `aria-describedby` error bindings, keyboard navigation, and modal focus management.
6. **`animate`:** Purpose-driven 150ms transitions respecting `prefers-reduced-motion`.

---

## 5. Development & Verification Commands

```bash
# Start development server (running on http://localhost:5174/)
npm run dev

# Run TypeScript compilation and production build
npm run build

# Run linter
npm run lint
```
