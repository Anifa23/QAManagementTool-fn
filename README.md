# Second Look web app (QAManagementTool-fn)

The Next.js web app for **Second Look**, Grow Rwanda's QA workspace. The API is in `QAManagementTool-bn`.

What to build, and the rule IDs used in tickets and pull requests (`FR-…`, `BR-…`), are in the requirements document, *Second Look: QA Workspace, version 1.0*. How it looks and reads comes from the **GR OS brand and UI guide** (`GR_OS_Brand_Kit/branding.md`).

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 with the GR OS brand layer · Auth.js (`next-auth` v5) · TanStack Query · axios · React Hook Form and Zod · Vitest, Testing Library and Playwright · pnpm.

`next-auth` v5 is still published as a beta, so its version is pinned exactly. Upgrade it on purpose, and run the browser tests when you do.

> Next.js 16 differs from older versions in ways that matter (for example, `params` is a promise, and `middleware` is now `proxy`). Read the guide in `node_modules/next/dist/docs/` before using an API you haven't used here yet. See `AGENTS.md`.

## Getting started

Start the API first (see its README), then:

```bash
pnpm install
cp .env.example .env.local
pnpm dev                 # http://localhost:3000
```

Create your own account, or sign in with an email the API's seed added, for example `anifa@growrwanda.com` (admin), and the `SEED_PASSWORD` in the API's `.env` (`second-look-dev` unless you changed it).

## Sign-up and sign-in

1. Anyone with a company email can create an account at `/sign-up`, and joins as a member. The API decides which emails may join (`ALLOWED_EMAIL_DOMAIN` there). **It doesn't confirm yet that an address is really theirs**, so read "Sign-in and access" in its README before you put the app online.
2. People sign in with their email and password. The API checks them, and allows 10 tries per account every 15 minutes.
3. The session is an httpOnly cookie. The browser swaps it at `/api/token` for a 15-minute API token, kept in memory only (`lib/session-token.ts`).
4. The API checks the token and reads the person from its database on every request, so removing someone or changing their role takes effect straight away. A new password ends every session that person has open.

Someone who has forgotten their password gets a new one from an admin: `pnpm user:password <email>` in the API repo. They change it themselves by clicking their name in the header.

`AUTH_SECRET` must be the same in both apps.

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Run the app and reload on changes |
| `pnpm lint` / `pnpm typecheck` | ESLint / route types, then TypeScript |
| `pnpm format` / `pnpm format:check` | Prettier |
| `pnpm test` | Unit and component tests (`**/*.test.ts(x)`) |
| `pnpm test:e2e` | Browser tests in `e2e/`. They start both apps on their own ports and database; stop `pnpm dev` first, and have the API repo next to this one with `pnpm infra:up` running. Not in CI yet, because they need both repositories |
| `pnpm build` / `pnpm start` | Production build, and serve it |

## Layout

```
auth.ts                    Auth.js: the session, after the API has checked the password
proxy.ts                   sends signed-out visitors to /sign-in
app/
  layout.tsx               fonts and metadata
  globals.css              the GR OS brand layer (colours, buttons, inputs, tables, stripe)
  (auth)/                  the sign-in and sign-up pages
  (workspace)/             pages inside the header-and-sidebar shell
    page.tsx               the project list
    p/[projectId]/overview/            newest features and project details (the verdict comes in phase 3)
    p/[projectId]/features/            the board, and a page for each feature
    p/[projectId]/tests/               test cases, results and run history
    p/[projectId]/bugs/                bugs and their workflow
    p/[projectId]/[section]/page.tsx   placeholder for the sections not built yet
  api/token/               swaps the session for an API token
components/
  ui/                      brand components (Card, Notice, Badge, Dialog, Field…), plus DataTable and Loaded
  auth/                    the sign-in and sign-up forms
  layout/                  Header, SidebarNav, UserMenu, AccountDialog, AccessGate, AppShell
  project/                 project list, selector, form and details
  feature/  test-case/  bug/   the tracking screens and their forms
  providers/               TanStack Query
hooks/                     one hook per query or mutation
lib/                       api client, tokens, constants, formatters, form schemas, utils
services/                  one file per API area; components never call axios directly
types/                     types shared with the API
e2e/                       browser tests
public/                    logos and app icons from the brand kit
```

## URLs

The open project, section and department filter live in the URL, so any page can be shared (FR-NAV-6):

```
/p/{projectId}/{section}?dept=DESIGN
/p/{projectId}/features/{featureId}
```

Sections: `overview`, `sources`, `features`, `tests`, `bugs`, `reviews`, `standards`.

## Conventions

- **Use the brand layer.** Colours are the `gra-*` tokens; buttons are `btn-primary`, `btn-secondary` and `btn-danger`; fields are `.input` with a `.label`. Don't add one-off colours or restyle a button in place.
- **One green primary button per card or form.** Everything else is a navy outline. Sentence case everywhere.
- **No Sky Blue or Yellow text on white, and no green on navy** (contrast).
- **Dates, numbers and money go through `lib/formatters.ts`:** `2 Dec 2026`, `RWF 1,250,000`, and `—` for a missing value. Dates are always Kigali time.
- **The UI only hides what a person can't do.** Every rule is enforced by the API (NFR-SEC-2), so show the API's own error message with `errorMessage()` from `lib/api.ts`.
- **Changes to features, tests and bugs go through `hooks/use-tracking.ts`.** They affect each other and the sidebar badges, so each change refreshes everything on screen about that project.
- **Lists use `DataTable`,** which turns rows into blocks where there is no room for a table. Wrap anything that waits for data in `Loaded`.
- **Accessibility:** `aria-current` on the active nav item, `aria-label` on icon-only buttons, a visible focus ring, 40px tap targets and 16px inputs on phones.
- **Icons** are inline SVG line icons (24×24, `stroke="currentColor"`, width 1.7). There is no icon library.
- Tests sit next to the code and name the rule they cover: `it('FR-NAV-6: …')`.
- Branches: `feat/FR-REV-4-reviewer-choice`. Commits follow Conventional Commits. A pull request needs one reviewer who is not the author, and green CI.
