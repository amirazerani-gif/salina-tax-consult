# AGENTS.md

Instructions for coding agents working in this repository. Humans: see README.md and ARCHITECTURE.md; this file is the short version.

## Project

Expo SDK 58 template (React Native 0.88, React 19.3, TypeScript strict, New Architecture, expo-router with typed routes). Typed OpenAPI networking, TanStack Query, zustand, a themed UI kit and a Prism mock backend.

## Commands

- `npx expo start` (add `-c` to clear the cache; env values are baked in at build time)
- `npm run mock` serves the demo API on port 4010
- `npm run gen:api` regenerates `api/schema.d.ts` from the spec (`OPENAPI_URL` or `openapi/openapi.yaml`)
- `npx tsc --noEmit` must be clean before you finish a task
- `npm run strip-example` removes the example app (see "dev folders")

## Layout

- `app/`: routes only (layouts, guards, thin route files that re-export a screen). No UI logic here.
- `screens/`: screen implementations. `components/ui/`: the UI kit. `components/navigation/`: tab bar, header, drawer content.
- `api/`: client, `$api`, errors, pagination, type helpers. `api/schema.d.ts` is generated: never edit it.
- `hooks/resources/<dev|prod>/*.r.ts`: one file per API resource. `hooks/core/`: shared hooks.
- `stores/`: zustand stores. `theme/`: tokens, sizes, typography. `lib/queryClient.ts`: the query client and its wiring.
- Import with the `@/` alias, never long relative paths.

## Naming

- Component and hook files: camelCase (`textArea.tsx`, `usePresence.ts`). Screens: PascalCase (`HomeScreen.tsx`). Resources: `Name.r.ts`.
- Conventional commits: `feat:`, `fix:`, `chore:`, `docs:`, with a short title and `-` bullets.

## Data rules

1. API types come from the schema (`api/types.ts` helpers: `JsonBody`, `ResData`, `ResItem`). Never hand-write an API type.
2. Server data lives in TanStack Query; zustand holds app and UI state only (auth token and status, error). Never copy server data (such as the user) into a store.
3. Components and screens never call `client` or `fetch`. They call resource hooks.
4. Cache keys come from `$api.queryOptions(method, path, init).queryKey`. Never write a key array by hand and never add a key factory.
5. Queries: build `$api.queryOptions(...)` with an **inline** `select: (res) => res.data`, then `useQuery`. A shared generic select helper loses the response type.
6. Mutations are automatic by default: `$api.useMutation(method, path, { onSuccess })`, called as `mutate({ body, params })`. Write one by hand (`useMutation` + `client` + `unwrap`) only when the hook must shape the request or result (login adds `device_name` and stores the token).
7. Mutations invalidate on success; they do not patch the cache. After deleting a record, `removeQueries` for its detail key, then invalidate the list.
8. Errors: the client throws `ApiError` for every non-2xx. Queries are silent unless `meta: { reportErrors: true }`. Mutations toast unless `meta: { skipGlobalError: true }`, which covers 4xx only. Forms set `skipGlobalError` and show `error.fieldErrors` inline.
9. A hook's `error` is typed from the spec and may be `never`: read it as `unknown` and narrow with `isApiError`.
10. A string option that names a spec field (like `pageParamName`) needs a `satisfies QueryParamName<...>` guard.
11. Uploads: `multipart({ field: { uri, name, mimeType } })`, or `filePart(file)` when building the form yourself. Never append a bare `{ uri }` object: Expo's fetch rejects it.
12. After a schema change, run `npm run gen:api` and fix every type error.

## UI rules

- Use `components/ui` primitives. Do not use raw `Text` or `Pressable` for something a primitive covers.
- Read colors, radius and spacing from `useTheme()`. Never hard-code a color, a font or a size that a token covers.
- Fonts are global: `theme/typography.ts` (`fontFamilies`, `defaultFamily`, weight roles, sizes). Never write a font family or weight name in a component. Use `<Text size weight family />` and the shortcuts.
- Every control shares one size scale: `size?: "sm" | "md" | "lg"` and `controlMetrics(size)` from `theme/sizes.ts`. Use `CONTROL_BORDER`, `DISABLED_OPACITY` and `PRESSED_OPACITY`; do not invent per-component numbers. Touch targets extend to 44 with `hitSlop`.
- Icons are passed as Ionicons names (`IconName`), not elements.
- Solid and gradient button labels use `palette.white`; other text uses the themed `Text` color.
- Refs to RN components: `React.ComponentRef<typeof TextInput>` (RN 0.87+ types make `TextInput` a function component type; `TextInputRef` lives in `components/ui/field.tsx`).
- Animations use React Native's `Animated` and `usePresence` (`hooks/core/usePresence.ts`) for mount and exit.
- Overlays: `Modal` (center, sheet, fullscreen, drawer), `Dropdown` (also the recipe for a select), `toast` from anywhere. `<ToastHost />` and `<ErrorToastListener />` are mounted once in `app/_layout.tsx`.
- Scrollable screens under the tab bar reserve `insets.bottom + TAB_BAR_CLEARANCE`.
- New component checklist: camelCase file in `components/ui`, `size` from the scale, theme colors, typography from `Text`, disabled and pressed states from the shared constants, forwarded ref if it wraps an input, no data fetching.

## Navigation and auth

- Public tabs live in `app/(tabs)`; a tab appears when its screen has a `tabBarIcon` option. The tab bar navigates with `navigateToTab(route.key)` (the route key, not the name).
- `app/(dashboard)/_layout.tsx` is the guard: guests go to login, signed-in users outside `VALID_DASHBOARD_GROUPS` go to `DEFAULT_GROUP`. A new group is a folder with its own `_layout.tsx` plus an entry in `VALID_DASHBOARD_GROUPS`.
- Auth status is `loading | authed | guest`; the root layout holds the splash until it is not `loading`. A 401 on a request that carried a token clears the session; when the status becomes `guest`, `lib/queryClient.ts` cancels queries and clears the cache.
- Roles are server state: read them from `useMe()`, never from the auth store.

## The `dev` folders

Everything example-only lives in folders named `dev`: `screens/dev`, `components/dev`, `lib/constants/dev`, `app/(dashboard)/dev`. This app has already been stripped: the mock `dev` resources and store were replaced by `hooks/resources/prod` and `stores/prod`. `npm run strip-example` removes the example (it refuses to run on a dirty git tree). Do not put anything the real app needs inside the example `dev` folders.

## Before you finish

- `npx tsc --noEmit` is clean.
- No new hard-coded colors, fonts or sizes; no hand-written API types or cache keys.
- Docs (README, ARCHITECTURE.md, `lib/constants/dev/*` text) updated if a convention, path or API changed.
- Do not edit `api/schema.d.ts`, `.env` or lock files by hand, and do not run `npm audit fix --force`.

---

# This app: Salina Tax Consultancy (e-invoicing, UAE)

Built from the starter pack (tag v58.0.0), stripped, then wired to the real backend. The generated types in `api/schema.d.ts` come from the backend spec: do not edit them by hand, and never run `gen:api` without the real `OPENAPI_URL`.

## Routing and who sees what
- `app/_layout.tsx` decides by auth status alone, with `Stack.Protected`:
  - no session: `(tabs)` (the single public page, no tab bar) and `(auth)` (login, register, forgot-password, reset-password, two-factor)
  - session: `(dashboard)` and `verify-email`
  - `no-internet` and `modal` are reachable in both states
- Starting or ending a session never navigates by hand: the router swaps the two sets when `useAuthStore().status` changes. Do not add `router.replace` after login/logout.
- `app/(dashboard)/_layout.tsx` is the signed-in gate: waits for `/me`, offers a retry, redirects unverified accounts to `/verify-email`, and sends users outside a known group to `DEFAULT_GROUP`. Per-role / per-permission checks for each dashboard group belong here (read `me.organizations[]` / `me.current_organization`: `role`, `permissions`).
- A new dashboard = a folder under `app/(dashboard)/` with its own `_layout.tsx`, plus its name in `VALID_DASHBOARD_GROUPS`.
- `components/navigation/tabbar.tsx` and `drawerContent.tsx` are unused for now (the public side has no nav bar); keep them as the starting point for a dashboard shell or delete them.

## Backend facts that differ from the template
- Paths have no `/v1`: the base URL carries the version (`EXPO_PUBLIC_API_BASE_URL=https://host/api/v1`).
- Login takes `email` + `password` + `device_name` (the hook adds `device_name`) and may answer `two_factor_required: true` with a `challenge_token` and no `token`: `useLogin` returns `{ kind: "two_factor" }` and the login screen pushes `/two-factor`. `useTwoFactorChallenge` finishes it.
- Register answers 201 and returns a session. The new account is signed in but unverified; the gate sends it to `/verify-email` until `/me` says `email_verified`.
- Error bodies can carry `code` (`two_factor_setup_required`, `organization_required`, `organization_suspended`, `account_blocked`): read it with `error.code` on `ApiError`. An unverified email on organization routes is a 403 with a message only, no code.
- "Remember me" is client-side: unchecked keeps the token in memory only (see `stores/prod/auth.store.ts`).
- Spec gaps handled in hooks, not in the schema: the two-factor body has no `recovery_code` (added by a cast in `useTwoFactorChallenge`); forgot/reset-password bodies are all-optional; `current_organization` is nullable on `/me`.
- `ResData` / `ResItem` read only the 200 response. For a 201 endpoint, take the type from the hook's return value.

## Theme
`theme/tokens.ts` (light and dark), `theme/typography.ts` (IBM Plex Sans for body, Source Serif 4 for titles via `<Text family="heading">`). Inputs use the tinted `surfaceSecondary` fill and `borderStrong` border, matching the web app.

## Owner rules (do not break)
- **Never modify `components/ui`.** Style a component where it is used.
- **Never change the template's sizing** (`theme/sizes.ts` control heights, the `typography.sizes` scale). It is the standard to build from. Pick from the existing sizes (xs to xxl); do not add new ones.
- **Every piece of text uses `components/ui/text`.** No separate heading/label component with its own sizes. A compound component (title + eyebrow + icon…) is fine, but it renders the template `Text` inside.
- **Large multi-section screens are split into section components**, one folder per screen (for example `components/public/home/heroSection.tsx`, `components/dashboard/owner/invoices/invoiceRow.tsx`). The screen file only arranges the sections; copy/static data sits in a `content.ts` next to them.
- **No underlined text as a control** in dashboard screens: use `Button` (`size="sm"`; for Remove / Delete / Cancel style it red where it is used: `variant="ghost"`, `labelColor={theme.error}` and a red border in `style`), `Chip` for small choices, or `components/dashboard/shared/actionRow` for a file or report row.
- **This is an app, not a website:** no website-style footers or "back to the website" links. Auth screens have a back button; the public page ends with the CTA and the copyright line.

## Folder structure (owner rules, do not break)
- **Role dashboards are grouped under `dashboard`, then the role:** `screens/dashboard/<role>/`, `components/dashboard/<role>/` (for example `screens/dashboard/owner/`, `components/dashboard/shared/`). Never `owner/dashboard`.
- **Components are flat inside a role; only screens become folders.** Each screen has one folder with its own components: `components/dashboard/owner/invoices/` (Invoices screen), `invoiceDetails/` (Invoice details), `createInvoice/` (Create invoice), `dashboard/` (the dashboard home). No sub-groups such as `invoices/list` or `invoices/form`. Something used by one screen only lives in that screen's folder.
- **Resources are grouped by role:** `hooks/resources/prod/owner/` for the owner's resources (`Dashboard`, `Invoices`, `Received`, `Participants`, `LegalEntities`, `Team`, `Billing`, `AuditLog`, `DataExports`). Resources every role uses (`Auth`, `User`, `Meta`, `Sessions`) stay in `hooks/resources/prod/`.
- **Routes mirror the screens**, one folder per screen that needs one: `invoices.tsx` (list, a tab), `invoiceDetails/[id].tsx`, `createInvoice/index.tsx` and `createInvoice/[id].tsx` (the dual create/edit form: both render `CreateInvoiceScreen`; `[id]` is the one that gets an `id`). Route files only re-export a screen.
- **The drawer menu is `lib/constants/DRAWER_CONFIG.ts`:** one entry per role (`DRAWER_CONFIG.owner`). Add a role's entry when its dashboard is created and pass it to `AppTabBar` as `menuSections` in that dashboard's `_layout.tsx`. There is no separate nav file.

## Owner dashboard (`app/(dashboard)/owner`)
- Role gate: in `app/(dashboard)/_layout.tsx`. The `owner` group needs `me.current_organization.role === "owner"`; anyone else is sent to `user`. Login and email verification only go to `/(dashboard)`; its index and layout decide where the user lands. A new dashboard is a folder under `app/(dashboard)/`, its name in `VALID_DASHBOARD_GROUPS`, and its role condition next to the owner one.
- Shape: like every dashboard group, `owner/_layout.tsx` holds the navigator and the screens sit directly in the folder. It is `<Tabs>` with the template's `AppTabBar` and the grouped menu (Dashboard and Invoices are tabs). `invoiceDetails/[id]` and `createInvoice/*` are non-tab screens in the same navigator (no `tabBarIcon`: a back button and no bar button).
- Shared screens for other roles will move to a shared folder later; keep role checks out of screens until then (the permission mapper wraps components later).
- Menu rows with `ready: false` show as "Soon". To add a screen: route file, set `href`/`activePath` in `DRAWER_CONFIG`, drop `ready: false`, and register a `<Tabs.Screen>` in `owner/_layout.tsx` (with `tabBarIcon` if it is a tab).
- Actions on a document come from the backend's `can` flags (`submit`, `reopen`, `edit`, `finalize`…), not from the status or role. The dashboard's `can` does the same for quick actions.
- Every write in `Invoices.r.ts` invalidates the list, the document and the dashboard.
- Forms: react-hook-form + zod (`components/dashboard/owner/createInvoice/schema.ts`). Drafts save incomplete by design; server 422 field errors are mapped back onto the fields. Kit controls `Select` and `DateField` (`@react-native-community/datetimepicker`) exist; use them instead of building selects or date inputs again.
- Charts: `react-native-gifted-charts` (monthly documents bar chart).
- Backend assumptions to confirm: the dashboard "Review" filters (`sending` = problem / not_sent, `status` = draft) against `/meta`; the JSON download takes the version `id` (`/invoices/{invoice}/versions/{version}`); status tones are derived by keyword (`lib/invoiceStatus.ts`) because the spec types statuses as strings.

## Owner screens added in the second pass
- Routes: `received`, `receivedDetails/[id]`, `participants`, `createParticipant/index|[id]`, `legal-entities`, `createLegalEntity/index|[id]`, `team`, `billing`, `audit-log`, `data-export`. All are non-tab screens in the owner navigator, reached from the drawer.
- Role-level shared pieces (flat in `components/dashboard/owner/`): `pagedList` (infinite list shell), `screenHeader`, `screenState`, `confirmModal`, `filterDropdown`, `formFields` (`createFormFields<T>()` binds the kit controls to react-hook-form; `setServerErrors` maps 422s).
- Backend assumptions to confirm: received `status` filter values `new | reviewed`; billing "documents this month" = `usage.plan_allowance` of `subscription.included_documents`; the ASP appointment card (shown only once `meta.partner` is set) posts `{ appointed_on: today, confirm: true }`; the export ZIP is read with `parseAs: "arrayBuffer"`; export "preparing" is read from the status text (`isPreparing` in `DataExports.r.ts`).

## Not done yet
Notifications (shared by all roles), organization creation/switching, invitations (accepting), 2FA setup (`two_factor_setup_required`), profile/password/2FA settings, credit notes / delete / refresh status on a document, and the other roles' dashboards and permission mapper.

## Shared screens and permissions
- Screens that more than one role uses live in `screens/dashboard/shared/`, their components in `components/dashboard/shared/<screen>/` and their resources in `hooks/resources/prod/`. Role-only screens (team, plan & usage, data export, the legal entity form) stay in the role's folder.
- Routes stay per dashboard: `app/(dashboard)/<role>/<route>.tsx` re-exports the shared screen. The role groups are owner, accountant, member and viewer (`ROLE_GROUPS` in `app/(dashboard)/_layout.tsx`); admin has no mobile dashboard yet and sees `NoDashboardScreen` (switch organization or log out). There is no `user` group.
- Never hard-code `/(dashboard)/owner/…` in a shared file. Use `dashboardPath("invoiceDetails/[id]")` (`lib/dashboardPath.ts`), which builds the route in the dashboard the user is in.
- Permissions: ask for a permission, never a role. Wrap UI in `<Can permission="invoices.create">…</Can>` (`components/permissions/can.tsx`), or use `usePermissions().can(…)` for decisions in code. The vocabulary and the mapper are in `lib/permissions.ts`; the permissions come from `me.current_organization.permissions`. This only hides UI: the backend enforces.
- To add a role dashboard: a folder `app/(dashboard)/<role>/` with its `_layout.tsx` and route files, the role in `ROLE_GROUPS`, and a menu in `DRAWER_CONFIG`.

## Corporate tax
- Routes `corporateTax` and `taxReturn/[id]` for owner, accountant and viewer (not member). Actions follow `can_manage`, `is_draft` and `review.status`. The form is built from `/tax/form`.
- To confirm with the backend: yes/no values (`yes` / `no` when a field has no `options`); 422 keys are `data.<field>[.period]`.

## Service provider
- `me.provider` (not a role) opens `app/(dashboard)/provider`; unapproved providers see ProviderStatusScreen. Public sign-up: `(auth)/register-provider`.
- The job VAT calculation reuses the organization components through `VatJobContext` (hooks/resources/prod/Vat.r.ts).
