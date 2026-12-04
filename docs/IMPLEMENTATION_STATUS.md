# Implementation status

Last updated: 2026-12-04.

| Module | Status | Working functionality | Remaining / limitations | Security review | Tests |
|---|---|---|---|---|---|
| Phase 0 environment | TESTED | Next.js, TypeScript, Tailwind, PostgreSQL Compose, Prisma migrations and seed | Docker and native PostgreSQL unavailable here. Used isolated PGlite PostgreSQL engine over TCP. | Not independently reviewed | Applied both migrations and seeded. Lint, types, build and smoke checks. |
| Authentication and roles | IN_PROGRESS | Demo sign-in/out, active role lookup and default denial when no active role remains | Google Supabase registration and approval code requires project configuration and end-to-end verification; MFA, session revocation, rate limiting and department scopes | Synthetic use only | HTTP sign-in for student, both officers, reviewer and admin. Anonymous portal redirect and sign-out verified. |
| Application shells | FUNCTIONAL | Institutional public landing and sign-in, role-aware sidebar, compact notice register with visible provenance, and workspace summary. Dedicated announcement, correction, review and draft views. Editable workspace preferences and read-only identity and role details. Retractable desktop sidebar and a mobile drawer. Read-only admin account list. Optional loopback demo account picker. | Formal accessibility audit and managed identity changes | Not independently reviewed | Landing and all four roles checked over HTTP. Narrow and desktop layouts inspected in the preview browser. Student demo sign-in, sidebar navigation and notice disclosure exercised in the browser. |
| Announcements | TESTED | Draft, submit, independent approval, publication, attribution, transactional audit and published-only feed. Independently reviewed corrections preserve the original and appear in a dedicated student feed section. | Institution-wide audience only. Search and pagination are available. Per-student notifications, review return, archival and expiry remain open. | Not independently reviewed | Eight unit/service tests and a live HTTP smoke test in PGlite covering original and correction publication, provenance and draft invisibility. |
| Student support | FUNCTIONAL | Local fictional cases support student submission, reviewer claim and resolution, and student status tracking | Institutional review and approval required before handling confidential submissions | Scoped to the student or eligible reviewer in the local sample workspace | HTTP smoke covers submission, claim, resolution, student visibility, and administrator exclusion |

The correction migration adds optional fields and an institution-scoped link to the prior announcement. Existing published notices remain readable. The new publisher snapshot applies to future publications. The student feed shows a bounded list of recent notices and corrections.

## Bulletin preview and test data

The public example pairs a seeded original notice with a sourced correction. The workspace overview links directly to active published notices and gives officers quick access to review and drafting.

The fixture migration marks the exact legacy smoke notices as archived fixtures. Their database rows and audit records remain intact. Run future workflow smoke checks against a separate local database and application instance so test notices do not appear in a shared demo.

Google Auth and role approvals are implemented on the feature branch but not yet verified against a real Supabase project. See docs/architecture/google-auth.md.

## Theme and responsive layouts

The landing page, sign-in, and workspace share System, Light, and Dark settings. The browser stores the preference. Dark mode persisted after reload, and the landing page, administrator overview, and profile fit a 375 px browser viewport without horizontal overflow. Type checking, lint, and all eight tests passed.

## Role dashboards and request notifications

The student bulletin, officer publication desk, grievance reviewer workspace and administrator access queue prioritize the work available to each role. Both demonstration officers share the officer role and independent review rules. Accounts with multiple roles land on the highest-priority dashboard in this order: administrator, officer, reviewer, student.

The in-app inbox reads the existing role request records. Administrators see pending requests from their institution and applicants see their own latest requests and decisions. Links open the matching request in Accounts or Profile. This slice needs no migration. Email, push, read tracking and notifications from other modules are outside this slice.

## Responsive account management

The administrator directory keeps a desktop table and stacks each account’s details and actions when the workspace narrows. The mobile toolbar has 44 px controls, student notice search wraps, and correction details stack on narrow screens. Browser checks covered the account directory at 320, 375, 820, and 1440 px, plus the student dashboard, notifications, profile, and sign-in at 320 px.

## Local workspace entry

With local account selection enabled, sign-in opens a role picker for Student, Placement officer, Second officer, Grievance reviewer and Administrator. The second officer starts in the review queue, and all five entries support opening the profile first. The picker uses seeded accounts through the existing sign-in flow and is restricted to the configured loopback development origin.

## Connected role dashboards

A header line identifies the active dashboard on each portal view. Shared lists refresh when a browser tab regains focus. The local support workflow records a fictional scenario, lets an eligible reviewer claim and resolve it, and exposes the resulting status to the submitting student. The case forms collect no free-text reports. Profile preferences stay personal. Apply the `20261204000000_sample_support_cases` migration before running the local portal against an existing database.

The HTTP smoke test checks support cases across student and reviewer sessions, role requests across student and administrator sessions, and official notice publication and corrections across officer and student sessions.
