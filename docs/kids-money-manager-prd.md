# Kids Money Manager — Product & Engineering Specification (PRD)

- **Version:** 1.0
- **Status:** Draft (pending open-question sign-off)
- **Author:** Itzik Pop
- **Working title:** *Kids Money Manager* (final product name TBD)
- **Platform target:** Static SPA on **GitHub Pages** + **Supabase** backend
- **Locale:** Hebrew only, full RTL
- **Design system:** Spider DS

---

## 1. Overview

A personal-finance app for **working children / teenagers** (e.g. babysitting, tutoring, part-time jobs) to log and understand their **income** and **expenses**. The app is mobile-first, fully responsive, Hebrew RTL, and runs as a static single-page app served from GitHub Pages, talking directly to Supabase (Auth + Postgres) with Row-Level Security.

### 1.1 Goals
- Let a young user record income and expenses in seconds via a guided wizard.
- Show a clear home screen with **separate** income and expense totals across **daily / weekly / monthly** windows.
- Sign-in requires an email-based account; **no duplicate accounts** for the same email across providers.
- Detect and **alert** the user when they try to sign in with a method whose email already belongs to an existing account.

### 1.2 Non-goals (out of scope for v1)
- Bank / open-banking integrations (Bit, PayBox, etc. are recorded as *payment methods only*, not connected).
- Budgets, savings goals, multi-currency, receipt scanning, shared/family accounts.
- Native mobile apps (PWA is an optional stretch — see M-43).

---

## 2. Target Users & Context

- **Primary user:** a minor (roughly 10–17) who earns money from regular or occasional work.
- **Device reality:** phone-first. Assume small screens, touch input, one-handed use.
- **Implication:** large touch targets (≥44×44px), a single prominent "add transaction" action, minimal typing, and a wizard that never shows more than one decision per step.
- **Compliance note:** because the primary user is a minor, privacy and consent handling is a first-class concern (see §11 and M-41).

---

## 3. Architecture & Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Build tool | **Vite** | Fast, static output suitable for GitHub Pages. |
| UI framework | **React + TypeScript** | Matches existing tooling (CC-Invest, Marketing Dashboard). |
| Styling | **Spider DS tokens** (CSS variables) | Logical CSS properties only; light/dark + RTL/LTR toggles. |
| State / data | **Supabase JS client** + lightweight query hooks | No heavy state lib required for v1; React Query optional. |
| Routing | **HashRouter** (`react-router`) | Avoids server-rewrite requirement on GitHub Pages (see §4). |
| Backend | **Supabase** | Auth (Email + Google), Postgres, RLS. |
| Hosting | **GitHub Pages** | Static build deployed via GitHub Actions. |

> The Supabase **anon key** is designed to be public in the client; data safety is enforced by **RLS**, not by hiding the key. Never place a service-role key in the frontend.

---

## 4. Deployment (GitHub Pages + Supabase)

### 4.1 GitHub Pages constraints & solutions
- **SPA routing:** GitHub Pages has no server-side rewrites. Use **HashRouter** so deep links (`/#/home`, `/#/add`) work without a `404.html` fallback hack.
- **Base path:** if served from `https://<user>.github.io/<repo>/`, set `base: '/<repo>/'` in `vite.config.ts`. If a custom domain is used, `base: '/'`.
- **Build & deploy:** GitHub Actions builds on push to `main` and publishes `dist/` to Pages.

### 4.2 Supabase config coupled to the deploy URL
- **Auth → URL Configuration:** add the exact deployed URL(s) (including the hash-router base) to **Site URL** and **Redirect URLs**. OAuth will fail silently if the redirect URL is not whitelisted.
- **Environments:** at minimum a `dev` (local) and `prod` (Pages) Supabase config. Local dev uses `http://localhost:5173` in the redirect allowlist.

### 4.3 Environment variables (Vite)
```
VITE_SUPABASE_URL=...
VITE_SUPABASE_ANON_KEY=...
```
Both are public-safe; keep them in repo **secrets** for CI injection, not committed to source.

---

## 5. Data Model (Supabase / Postgres)

### 5.1 Enums
```sql
create type transaction_kind as enum ('income', 'expense');
create type payment_method  as enum ('salary', 'cash', 'transfer', 'bit', 'paybox', 'other');
create type work_type       as enum ('regular', 'casual'); -- income only
```

### 5.2 Tables

**`public.profiles`** — one row per auth user.
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | references `auth.users(id)` on delete cascade |
| `display_name` | text | from provider or user-set |
| `email` | text | mirror of auth email |
| `avatar_url` | text | optional |
| `primary_provider` | text | first provider used (`email` / `google`) |
| `linked_providers` | text[] | all providers linked to this user |
| `birth_date` | date | optional — used for minor-consent logic |
| `theme_pref` | text | `light` \| `dark` \| null (null = follow OS) |
| `created_at` | timestamptz | default `now()` |
| `updated_at` | timestamptz | maintained by trigger |

**`public.transactions`** — one row per income/expense entry.
| Column | Type | Notes |
|---|---|---|
| `id` | uuid PK | default `gen_random_uuid()` |
| `user_id` | uuid | references `auth.users(id)` on delete cascade |
| `kind` | transaction_kind | income / expense |
| `amount` | numeric(12,2) | `> 0` |
| `occurred_on` | date | default `current_date` |
| `description` | text | optional |
| `payment_method` | payment_method | constrained by `kind` (see below) |
| `work_type` | work_type | non-null only when `kind = 'income'` |
| `created_at` | timestamptz | default `now()` |
| `updated_at` | timestamptz | trigger-maintained |

**Integrity constraints on `transactions`:**
```sql
-- payment_method 'salary' is valid only for income
constraint chk_payment_method_by_kind check (
  (kind = 'income'  and payment_method in ('salary','cash','transfer','bit','paybox','other'))
  or
  (kind = 'expense' and payment_method in ('cash','transfer','bit','paybox','other'))
),
-- work_type only applies to income
constraint chk_work_type_by_kind check (
  (kind = 'income') or (work_type is null)
)
```

### 5.3 Row-Level Security (per house standard)
Applied to **every** table: `ENABLE` + `FORCE` RLS, `REVOKE` before `GRANT`, deny-by-default, own-rows-only.

```sql
-- ---------- profiles ----------
alter table public.profiles enable row level security;
alter table public.profiles force  row level security;

revoke all on public.profiles from anon, authenticated;
grant select, insert, update, delete on public.profiles to authenticated;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = auth.uid());
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = auth.uid());
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using (id = auth.uid());

-- ---------- transactions ----------
alter table public.transactions enable row level security;
alter table public.transactions force  row level security;

revoke all on public.transactions from anon, authenticated;
grant select, insert, update, delete on public.transactions to authenticated;

create policy "tx_select_own" on public.transactions
  for select to authenticated using (user_id = auth.uid());
create policy "tx_insert_own" on public.transactions
  for insert to authenticated with check (user_id = auth.uid());
create policy "tx_update_own" on public.transactions
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "tx_delete_own" on public.transactions
  for delete to authenticated using (user_id = auth.uid());
```

### 5.4 `updated_at` trigger (SECURITY INVOKER)
```sql
create or replace function public.ip_set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated
  before update on public.profiles
  for each row execute function public.ip_set_updated_at();

create trigger trg_transactions_updated
  before update on public.transactions
  for each row execute function public.ip_set_updated_at();
```

### 5.5 Profile creation — no SECURITY DEFINER trigger
To avoid a `SECURITY DEFINER` new-user trigger (house rule prefers `SECURITY INVOKER`), the **profile row is created client-side** via an `upsert` immediately after the first successful sign-in. The `profiles_insert_own` policy allows this because `id = auth.uid()`.

---

## 6. Authentication & Identity De-duplication

### 6.1 Providers
- **Email** (magic link / OTP recommended over passwords for a young audience — fewer forgotten-password loops). Password is an acceptable alternative.
- **Google OAuth.**
- Email confirmation **on** (only verified emails participate in linking).

### 6.2 The "no duplicates" guarantee (two layers)

**Layer 1 — Supabase automatic identity linking.**
Configure Supabase so identities that share the **same verified email** are linked to a **single** `auth.users` row (multiple rows in `auth.identities`, one user). This is the primary duplicate-prevention mechanism.
> ⚠️ The exact toggle/behavior for automatic linking must be **verified in the current Supabase dashboard/docs** before build, as auth behavior evolves. The app-level logic in Layer 2 is designed to work regardless of the outcome.

**Layer 2 — App-level detection & user alert.**
On **every** successful sign-in:
1. Read the user's identities (`supabase.auth.getUserIdentities()`).
2. Compare the provider list to `profiles.linked_providers`.
3. **If a new provider appeared** for an existing user → show an informational modal:
   > "האימייל הזה כבר רשום במערכת. חיברנו את ההתחברות עם Google לחשבון הקיים שלך — אפשר להמשיך עם כל אחת מהשיטות."
4. Persist the updated provider list to `profiles.linked_providers`.

**Fallback (if auto-linking is disabled):** catch the "email already exists / identity already registered" error on the second provider and show a blocking notice:
> "כבר קיים חשבון עם האימייל הזה. התחבר באמצעות [השיטה המקורית]."

### 6.3 Session handling
- Persist session (Supabase default local storage) so the user stays signed in on their phone.
- Route guard redirects unauthenticated users to the sign-in screen (see M-24).

---

## 7. Feature Specifications

### 7.1 App Shell & Navigation
- Mobile-first shell; hamburger nav below 768px, inline nav at ≥768px.
- **Hamburger open behavior (explicit requirement):**
  - **Scroll-lock** the page (`overflow: hidden` on `<body>`).
  - A **semi-transparent glass overlay** separates the drawer from the content: dimmed backdrop + `backdrop-filter: blur(2px)`.
  - Drawer closes on **outside click**, **Escape**, and **route change**.
- Sticky header (72px → 52px shrink on scroll with blur + shadow), sticky sidebar on desktop.

### 7.2 Home / Dashboard
- Two **separate** summary cards: **Income total** and **Expense total** (plus a derived **Net** = income − expense).
- **Period selector** — segmented control: **Daily / Weekly / Monthly**.
  - Daily = `occurred_on = today`.
  - Weekly = current calendar week (**week starts Sunday**, Israel convention).
  - Monthly = current calendar month.
- A **large primary "Add transaction" button** (the main call-to-action).
- Currency: **ILS (₪)**, RTL-aware formatting.
- Optional (stretch): a small breakdown by payment method.

### 7.3 Add-Transaction Wizard
Guided, one-decision-per-step. The user's baseline is 3 steps; the recommended flow below extends it slightly so the full data model (description, work type) is captured — see **Open Question OQ-1**.

**Recommended flow:**
1. **Step 1 — Kind:** two large buttons — **הכנסה** / **הוצאה**.
2. **Step 2 — Amount + Date (+ optional Description):** numeric amount, date picker (defaults to today), optional description field.
3. **Step 3 — Payment method** (list depends on kind):
   - **Income:** משכורת · מזומן · העברה · ביט · פייבוקס · אחר.
   - **Expense:** מזומן · העברה · ביט · פייבוקס · אחר.
4. **Step 3a (income only) — Work type:** **עבודה קבועה** / **עבודה מזדמנת**.
5. **Step 4 — Review & Save:** summary of entries, then confirm → insert into `transactions`.

**Wizard rules:**
- Per-step validation; "next" disabled until the step is valid.
- Back/next navigation preserves entered data.
- On save: loading indicator, success toast (`role="status"`), error fallback (`role="alert"`).

### 7.4 Transaction History
- List of transactions (newest first), filterable by kind and period.
- Each item shows: kind, amount, date, payment method, (work type / description).
- **Edit** and **delete** (with confirm modal). Delete respects RLS (own rows only).

### 7.5 Settings & Profile
- Theme toggle (light/dark) + direction toggle (RTL/LTR) surfaced here as well as in the header.
- Display name, email (read-only), linked providers list.
- Sign out. (Account deletion → see M-41 / compliance.)

---

## 8. Design System — Spider DS (reference)

Spider DS is the single source of truth for color, radius, spacing, and shadow. Key tokens (full set in Itzik's `design-system.html`):

```css
:root{
  --primary:#4068F9; --primary-hover:#2F55E0; --primary-active:#2546C2;
  --bg:#F5F6FA; --surface:#FFFFFF; --border:#E0E4EF;
  --text:#1A2438; --text-muted:#5A6680;
  --success:#22C55E; --warning:#F59E0B; --danger:#EF4444; --info:#06B6D4;
}
[data-theme="dark"]{
  --bg:#0F1623; --surface:#1A2438; --border:#2E3A55;
  --text:#E8EDF8; --text-muted:#8899BB; --primary:#5A7FFF;
}
```

**Rules that apply app-wide:** logical CSS properties only (no `left/right/top/bottom`); solid colors for text (no `rgba()` on text); controls radius 6–8px, cards/modals 12–16px; only **light/dark** themes (no "system" option button, but OS preference is auto-detected on first load); persist theme in `localStorage['ds-theme']`, direction in `localStorage['ds-dir']`.

---

## 9. Accessibility & RTL (WCAG 2.2 AA)

- Full RTL (`<html lang="he" dir="rtl">`), logical properties throughout.
- Skip link first in `<body>`; semantic landmarks; H1→H2→H3 hierarchy.
- Every interactive element ≥44×44px; visible `:focus-visible` ring; never removed.
- Icon-only buttons carry `aria-label`; theme/direction changes announced via `aria-live="polite"`.
- Errors conveyed by border + CSS icon + text prefix — never color alone.
- Contrast ≥4.5:1 (text), ≥3:1 (large text / UI components).

---

## 10. Non-Functional Requirements

- **Performance:** fast first paint; lazy-load the wizard and history routes.
- **Loading states:** every async action shows an indicator.
- **Error boundaries:** every fetch has a fallback UI.
- **Offline resilience:** graceful messaging when Supabase is unreachable (full offline is stretch — M-43).
- **Data safety:** RLS on every table; no service-role key client-side.

---

## 11. Privacy & Compliance (minors)

- Primary users are minors → handle under **Israel's Privacy Protection Law** and **GDPR-K** principles where applicable.
- Collect the **minimum** data needed (email, transactions). `birth_date` is optional and used only to trigger consent logic.
- Provide a clear, simple privacy notice in Hebrew; support **account & data deletion** (cascade delete via FK).
- **Open item:** decide whether **parental consent** capture is required for sign-up, and how it is obtained/recorded (see OQ-4). This is specified in **M-41** and should be reviewed with legal guidance before public launch.

---

## 12. Module Breakdown & Parallelization

Each module lists its **track** (for assigning to a developer), **dependencies**, and which modules are **parallel-safe** alongside it. Modules sharing no dependency chain can be built simultaneously by different developers.

### Tracks
- **FND** — Foundation
- **DATA** — Data & backend
- **AUTH** — Authentication & identity
- **UI-CORE** — Shared UI (design system, shell, routing)
- **FEAT** — Feature screens
- **X** — Cross-cutting (polish, compliance, QA, optional)

### Dependency graph
```mermaid
graph TD
  M00[M-00 Repo & Tooling] --> M02[M-02 CI/CD Pages]
  M00 --> M10[M-10 Design System]
  M01[M-01 Supabase Project] --> M11[M-11 DB Schema & RLS]
  M01 --> M12[M-12 Auth Providers]
  M10 --> M20[M-20 Auth UI]
  M12 --> M20
  M20 --> M21[M-21 Identity Dedup]
  M11 --> M21
  M11 --> M22[M-22 Data Layer]
  M10 --> M23[M-23 App Shell & Nav]
  M20 --> M24[M-24 Routing & Guards]
  M23 --> M24
  M22 --> M30[M-30 Home Dashboard]
  M23 --> M30
  M22 --> M31[M-31 Wizard]
  M23 --> M31
  M22 --> M32[M-32 History]
  M23 --> M32
  M22 --> M33[M-33 Settings]
  M23 --> M33
```

---

### Phase 0 — Foundations (must precede most work)

#### M-00 · Repo & Tooling Scaffold
- **Track:** FND
- **Depends on:** —
- **Parallel-safe with:** M-01
- **Scope:** Vite + React + TS project; ESLint/Prettier; folder structure; base `index.html` with `lang="he" dir="rtl"`; env plumbing (`VITE_*`).
- **Deliverables:** Running local dev server; committed repo skeleton.
- **Acceptance:** `npm run dev` serves a blank RTL shell; typecheck passes.

#### M-01 · Supabase Project & Environments
- **Track:** DATA/FND
- **Depends on:** —
- **Parallel-safe with:** M-00
- **Scope:** Create Supabase project(s) (dev/prod); capture URL + anon key; configure Auth URL allowlist placeholders.
- **Deliverables:** Project credentials in CI secrets; documented URL config.
- **Acceptance:** Client can connect and read an empty table under RLS.

#### M-02 · CI/CD to GitHub Pages
- **Track:** FND
- **Depends on:** M-00
- **Parallel-safe with:** M-01, M-10 (early)
- **Scope:** GitHub Actions workflow to build and deploy `dist/` to Pages; set Vite `base`; inject env from secrets.
- **Deliverables:** Auto-deploy on push to `main`; live Pages URL.
- **Acceptance:** A push updates the live site; deep links resolve via HashRouter.

---

### Phase 1 — Core building blocks (parallel after Phase 0)

#### M-10 · Design System (Spider DS) Implementation
- **Track:** UI-CORE
- **Depends on:** M-00
- **Parallel-safe with:** M-11, M-12
- **Scope:** Token CSS variables; theme (light/dark) + direction (RTL/LTR) providers with `localStorage` persistence and OS auto-detect; base components (button, input, card, modal, toast, segmented control, tabs).
- **Deliverables:** Reusable component library + a demo/kitchen-sink route.
- **Acceptance:** Toggles work and persist; components meet AA; logical properties only.

#### M-11 · Database Schema & RLS
- **Track:** DATA
- **Depends on:** M-01
- **Parallel-safe with:** M-10, M-12
- **Scope:** Enums, `profiles`, `transactions`, constraints, RLS policies, `ip_set_updated_at` triggers (§5).
- **Deliverables:** Migration SQL applied to dev.
- **Acceptance:** Cross-user access is denied; own-row CRUD works; constraints reject invalid `payment_method`/`work_type` combos.

#### M-12 · Auth Providers Configuration
- **Track:** AUTH
- **Depends on:** M-01
- **Parallel-safe with:** M-10, M-11
- **Scope:** Enable Email (OTP/magic link) + Google; email confirmation on; configure automatic identity linking (verify current behavior); set redirect/site URLs for local + Pages.
- **Deliverables:** Working provider config.
- **Acceptance:** Both providers can complete a sign-in against the dev URL.

---

### Phase 2 — Feature enablers (parallel)

#### M-20 · Auth Flow UI
- **Track:** AUTH
- **Depends on:** M-10, M-12
- **Parallel-safe with:** M-22, M-23
- **Scope:** Sign-in / sign-up screens (email + Google buttons); session bootstrap; client-side `profiles` upsert on first login.
- **Deliverables:** Full sign-in experience; session persisted.
- **Acceptance:** New user gets a `profiles` row; refresh keeps session.

#### M-21 · Identity De-duplication & Alerting
- **Track:** AUTH
- **Depends on:** M-20, M-11
- **Parallel-safe with:** M-22, M-23
- **Scope:** Read identities on each login; diff against `linked_providers`; show alert modal for newly linked/collision cases; persist provider list (§6.2).
- **Deliverables:** Dedup logic + alert modal.
- **Acceptance:** Signing in with a second provider for the same email surfaces the alert and does **not** create a duplicate user.

#### M-22 · Data Access Layer
- **Track:** DATA
- **Depends on:** M-11
- **Parallel-safe with:** M-20, M-21, M-23
- **Scope:** Typed Supabase client wrapper; transaction CRUD services; summary queries (daily/weekly/monthly aggregation, grouped by kind); loading/error result types.
- **Deliverables:** Hooks/services consumed by screens.
- **Acceptance:** CRUD + aggregation return correct results under RLS; errors are surfaced, not swallowed.

#### M-23 · App Shell & Navigation
- **Track:** UI-CORE
- **Depends on:** M-10
- **Parallel-safe with:** M-20, M-21, M-22
- **Scope:** Responsive shell; hamburger drawer with **scroll-lock** + **glass overlay (`backdrop-filter: blur(2px)`)**; close on outside-click / Escape / route change; sticky header shrink; desktop sidebar.
- **Deliverables:** Navigation shell wrapping all routes.
- **Acceptance:** Drawer behavior matches §7.1 exactly across breakpoints; no horizontal scroll in RTL or LTR.

#### M-24 · Routing & Route Guards
- **Track:** UI-CORE
- **Depends on:** M-20, M-23
- **Parallel-safe with:** M-22
- **Scope:** HashRouter routes (`/home`, `/add`, `/history`, `/settings`, `/auth`); auth guard redirect; `scroll-padding-top` for sticky nav.
- **Deliverables:** Guarded route table.
- **Acceptance:** Unauthenticated access redirects to `/auth`; deep links work on Pages.

---

### Phase 3 — Feature screens (all parallel; depend on M-22 + M-23)

#### M-30 · Home Dashboard & Summaries
- **Track:** FEAT
- **Depends on:** M-22, M-23
- **Parallel-safe with:** M-31, M-32, M-33
- **Scope:** Income card, expense card, net; daily/weekly/monthly segmented control; large "Add transaction" CTA; empty state.
- **Deliverables:** Home route.
- **Acceptance:** Totals match seeded data per period; ₪ RTL formatting correct.

#### M-31 · Add-Transaction Wizard
- **Track:** FEAT
- **Depends on:** M-22, M-23
- **Parallel-safe with:** M-30, M-32, M-33
- **Scope:** Multi-step wizard (§7.3) with per-step validation, kind-dependent payment lists, income-only work-type step, review + save, loading/error/success states.
- **Deliverables:** `/add` route.
- **Acceptance:** All field combinations persist correctly; invalid combos blocked client- and server-side.

#### M-32 · Transaction History (list / edit / delete)
- **Track:** FEAT
- **Depends on:** M-22, M-23
- **Parallel-safe with:** M-30, M-31, M-33
- **Scope:** Sorted/filterable list; edit flow (reuse wizard fields); delete with confirm; empty state.
- **Deliverables:** `/history` route.
- **Acceptance:** Edit/delete affect only own rows; list reflects changes immediately.

#### M-33 · Settings & Profile
- **Track:** FEAT
- **Depends on:** M-22, M-23
- **Parallel-safe with:** M-30, M-31, M-32
- **Scope:** Theme + direction toggles; profile display; linked-providers view; sign out.
- **Deliverables:** `/settings` route.
- **Acceptance:** Preferences persist; sign out clears session.

---

### Phase 4 — Cross-cutting & hardening

#### M-40 · Empty / Loading / Error States Pass
- **Track:** X
- **Depends on:** M-30…M-33
- **Scope:** Consistent skeletons, error boundaries, retry affordances across all screens.
- **Acceptance:** No screen shows a blank/broken state on slow network or fetch failure.

#### M-41 · Privacy & Minor-Consent
- **Track:** X (spec can start in Phase 1)
- **Depends on:** M-20
- **Scope:** Hebrew privacy notice; data-deletion flow; decision + implementation of parental-consent capture (OQ-4).
- **Acceptance:** User can delete their account/data; consent handling matches agreed policy.

#### M-42 · QA, Testing & Accessibility Audit
- **Track:** X
- **Depends on:** all
- **Scope:** Manual + automated tests for auth/dedup/wizard/RLS; AA audit; RTL/LTR + light/dark visual checks; cross-device responsive checks.
- **Acceptance:** Test checklist passes; no AA violations; no horizontal scroll.

#### M-43 · PWA / Offline (optional stretch)
- **Track:** X (Optional)
- **Depends on:** M-22
- **Scope:** Manifest + service worker; offline read of cached transactions; installable on phone.
- **Acceptance:** App installs and opens offline with cached data.

---

## 13. Suggested Delivery Plan (who can work simultaneously)

- **Sprint 0:** M-00 + M-01 in parallel → M-02.
- **Sprint 1 (3 parallel tracks):**
  - Dev A (UI-CORE): M-10 → M-23
  - Dev B (DATA): M-11 → M-22
  - Dev C (AUTH): M-12 → M-20 → M-21
- **Sprint 2 (fan-out):** M-24, then **M-30 / M-31 / M-32 / M-33 fully in parallel** (each depends only on M-22 + M-23).
- **Sprint 3:** M-40, M-41, M-42 (+ optional M-43).

---

## 14. Open Questions / Decisions to Confirm

- **OQ-1 — Wizard length:** the base description lists 3 steps, but the data model also needs **description** and **work type (regular/casual)**. Recommendation: capture description in Step 2 and add an income-only work-type step (§7.3). *Confirm the final step count/placement.*
- **OQ-2 — Email sign-in method:** magic link / OTP (recommended for minors) vs. email + password. *Confirm.*
- **OQ-3 — Week definition:** weekly summary as **calendar week starting Sunday** vs. rolling last-7-days. *Confirm.*
- **OQ-4 — Parental consent:** is consent capture required at sign-up, and how is it recorded? *Confirm scope for M-41.*
- **OQ-5 — Editing transactions:** confirm edit is in scope for v1 (assumed yes, M-32).
- **OQ-6 — Product name & GitHub Pages URL:** final app name and whether a custom domain is used (affects Vite `base` and Supabase redirect URLs).

---

## 15. Appendix — Value Sets (Hebrew labels)

| Concept | Values (he) | DB value |
|---|---|---|
| Kind | הכנסה / הוצאה | income / expense |
| Work type (income) | עבודה קבועה / עבודה מזדמנת | regular / casual |
| Payment (income) | משכורת · מזומן · העברה · ביט · פייבוקס · אחר | salary/cash/transfer/bit/paybox/other |
| Payment (expense) | מזומן · העברה · ביט · פייבוקס · אחר | cash/transfer/bit/paybox/other |
| Period | יומי / שבועי / חודשי | daily / weekly / monthly |

---

*End of document — v1.0*
