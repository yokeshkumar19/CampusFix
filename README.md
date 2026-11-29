# CampusFix

### Institutional Infrastructure Incident Reporting & Operations Platform

CampusFix is a campus infrastructure management platform that connects students with administrators through a centralized incident reporting and tracking system.

---

## Key Features

- **Incident Reporting** – Submit campus maintenance issues with descriptions, categories, locations, urgency levels, and photo evidence.
- **Operations Dashboard** – Monitor incident statistics and recent activity.
- **Incident Tracking** – Follow reported issues through their resolution stages.
- **Admin Triage Console** – Review reports, update statuses, and manage maintenance activities.
- **Responsive Interface** – Designed for desktop and mobile devices.

---

## Department-Based Management

- Department-specific incident visibility.
- Students can track their own submitted reports.
- Administrators can manage incidents across departments.
- Firestore Security Rules enforce department-level data access.
- Department information is collected during student registration and is self-declared.

---

## Flagsmith Integration

CampusFix uses Flagsmith for feature management and A/B experimentation.

### Feature Flag: `report_form_variant`

| Variant | Experience |
| :--- | :--- |
| **Version A** | Guided multi-step diagnostic form |
| **Version B** | Express single-page reporting form |

The experiment evaluates report submission conversion across both experiences.

Flagsmith manages feature assignment and experiment tracking. Firebase handles authentication, data storage, and access control.

---

## Technology Stack

- **Frontend:** React, TypeScript, Tailwind CSS, Vite
- **Authentication:** Firebase Authentication
- **Database:** Cloud Firestore
- **File Storage:** Firebase Storage
- **Feature Management:** Flagsmith

---

## Design Approach

- Minimal and professional interface
- Structured operations dashboard
- Responsive layouts
- Consistent typography and visual hierarchy
- Accessible interface components

---

## Getting Started

Install project dependencies:

```bash
npm install
```

Configure the required Firebase and Flagsmith environment variables in `.env.local` (or `.env`).

Start the development server:

```bash
npm run dev
```

---

## Verification

```bash
npm run build
npm run lint
```

---

## Project Information

- **Project:** CampusFix
- **Category:** Campus Infrastructure Management
- **Focus:** Incident Reporting and Operations
- **Feature Management:** Flagsmith A/B Testing
- **Backend Services:** Firebase

---

**CampusFix — Report. Track. Resolve.**

*Making campus maintenance smarter.*
