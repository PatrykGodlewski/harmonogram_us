# Redesign follow-up: finish the pixel grid brand Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Finish the redesign of 24.11 ([plan](2026-11-24-nowy-wyglad.md)): deliver the three items its summary left for later, repair two motion defects, and bring the screens that still carry the old look onto the brand.

**Spec:** F8 (accessibility) stays binding. The requirement is the "Decisions" section of the 24.11 plan; this plan adds no new design. User (26.11): "finish design refactor that is currently unfinished".

**Tech Stack:** as the redesign: Tailwind tokens in `packages/ui/tailwind.css`, brand components in `packages/ui/src/composed/brand/`, TanStack Router, Playwright, Vitest.

## What the 26.11 inventory found (main at 10e868f)

- **Left for later on 24.11:** number ticker for seat counts, animated folding of sessions, restyle of individual admin screens. None exists. Task 3 of the old plan ticks "ticker" and "programme blocks (accordion)"; the code has neither.
- **Defects:**
  - The view transition from a list card to the event page never starts. The names are set (`home-event-card.tsx`, `event-summary.tsx`), but no link asks for a transition and the router has no default.
  - With reduced motion, dialogs, alert dialogs, sheets, dropdown menus, selects and tooltips still zoom and slide: the guard in `tailwind.css` covers only the brand classes, not the `tailwindcss-animate` ones.
- **Missing from "Decisions":** card stagger; stepped reveal of checkerboards; facts in grid cells on the event page; filters as grid cells; events in a ruled grid; a navy admin top bar with the mark (inside the panel the bar is cream, and on a phone no mark shows until the menu opens); admin cards with a header strip (only the event summary card has one).
- **Old look still visible:** soft shadows (bulk actions bar, dropdown, select, sheet, materials card, session filter, human check); pills and rounded corners (`rounded-full`, plain `rounded`, `rounded-xs`); Tailwind palette colours instead of tokens (publish checklist, registrants list, ticket scanner, agenda row, alert, "now" marker, admin error page); `dark:` classes although there is no dark theme; dead `rounded-sm/md/lg/xl` classes (the theme maps them to 0).
- **Never restyled:** ticket, group, join, registration choice and widget screens; admin list pages, scanner and session page.
- **Untested:** two colour pairs in use are not in the palette test (manela on slate, and the sidebar accent pair).

## Rulings (architect, 26.11)

1. **Admin top bar:** navy at every width, as "Decisions" says. It shows the mark whenever the sidebar is off-canvas or collapsed (always on phones).
2. **Reduced motion, press and hover:** an instant state change is allowed (the button still sits lower when pressed, the card still shows its shadow on hover); nothing may move over time. Exception: the spinner of a loading toast keeps turning, because it is the only sign of progress. The skeleton pulse stops.
3. **Number ticker:** every seat count on the public site (event page, event cards, programme rows, calendar blocks, programme item page) and the numbers on the admin event summary and statistics cards. It animates only when the value changes after the first paint, never on load. Assistive technology gets only final values. No new polling: admin numbers change when the page already refreshes them.
4. **Animated folding:** programme session blocks on the public site, which is what folds today. The speaker bio "more/less", the archive on "My events" and the phone filter panel stand. Admin sessions do not fold and stay that way.
5. **A finished admin screen:** navy top bar, page title in the pixel face with the stepped reveal, every section a card with a header strip, tables outlined with 1 px navy lines and a mono header row, no leftover shapes or colours. Nothing bolder: "Decisions" asks for a calmer panel.
6. **Session colours** (six hues chosen by the organiser, stored in the database) stand: they carry meaning and are never the only cue.
7. **Dots and bars** (session bars, "now" marker, progress bars, legend dots) are square: radius 0 everywhere.
8. **`bg-white`** stands: White is in the palette, and navy on white is a tested pair.
9. **Event page strip** stands as built: type on the left, attendance mode on the right, the same as the list card the title transitions from. The copied classes move to the `Eyebrow` component.
10. **Facts grid:** three cells under the cover. Date: date and time. Place: location and room; "Online" when the event has no place; both for a hybrid event. Seats: the count with the ticker, under the same conditions as the count shown today; when the page shows no count today, the cell shows the state the page already words (closed, ended, cancelled). The seat count leaves the action box, so the page has one live region for it. The faculty stays a badge under the title.
11. **Stagger:** the first six cards on first paint, in short steps with ease-out. A refetch, a filter change or "show more" does not replay it. Later cards keep the scroll reveal.
12. **Ruled grid and hover:** cells share 1 px navy lines with no gaps. A hovered or focused card lifts above its neighbours with the hard shadow.
13. **Form labels** use Space Mono: "Decisions" lists labels with eyebrows and buttons. The 320 px reflow audits decide whether a label needs to wrap.
14. **`dark:` classes** are removed. *Superseded 16.12:* `main` now has a dark mode (F37, #72) driven by `.dark` and global overrides of the brand colour classes; existing `dark:` variants that work under `.dark` stay.
15. **View transition:** the title, between the list card and the event page, requested on the card's link. Not a router default.
16. **`PixelMark`** is the existing `LogoMark`; no second mark is built.

## Global constraints

- F8: WCAG AA. Every `[F8]` audit in `tooling/e2e/tests/f8-dostepnosc.spec.ts` stays green on both projects. With `prefers-reduced-motion` nothing moves over time (ruling 2).
- Looks only: no new product behaviour, no new polling, no data or server changes, no new dependencies. Heading levels, region names and control names stay as they are, so existing tests keep finding them.
- Tokens only: colours from the theme, the three faces, radius 0, hard shadows.
- Phones first: design at 360 px; nothing overflows at 320 px.
- Tests first, seen failing for the right reason. New Playwright tests go into `tooling/e2e/tests/f8-wyglad.spec.ts`, named `[F8] nowy wygląd: …`, tagged `@uczestnik` (public site) or `@organizator` (panel) so the phone project runs them.
- UI text in both `packages/i18n/messages/{pl,en}.json`, then `pnpm messages:compile`. Reuse an existing message before adding one.
- One local e2e stack: every call is `flock /tmp/harmonogram-e2e.lock tooling/scripts/e2e.sh run …`.
- Each task saves screenshots of the screens it changed, at 360 px and 1280 px, to `/home/godlew/.hermes/cache/scratch/design-shots/task-N/` (never committed), taken from the local e2e stack with a temporary spec that is deleted afterwards.
- One commit per task with the message given; `node tooling/scripts/generate-status.mjs --check` passes (regenerate `docs/status.json` in the same commit if it drifts).

## Review focus

- Reduced motion: no enter or exit animation in any dialog, sheet, menu, select or tooltip; no ticker roll, fold, stagger or view transition.
- The ticker never announces intermediate values, and a 15 s refetch with an unchanged value causes no motion.
- Every text and background pair in use is in the palette test.
- Ruled grid: no double lines, no gap, and the lifted card is not clipped by its neighbours.
- No overflow at 320 px after the label face change and the facts grid.
- Region and heading names in the panel are unchanged.

---

### Task 1: No dialog or menu motion with reduced motion; shared components on brand tokens

Requirements: "Decisions": motion (all off with reduced motion), shapes, palette AA. Rulings 2, 7, 13, 14.
Acceptance: with reduced motion, opening and closing a dialog, alert dialog, sheet, dropdown menu, select and tooltip starts no animation, and the skeleton does not pulse. In `packages/ui/src/components` there is no soft shadow, no visible radius, no `dark:` class and no Tailwind palette colour; dead `rounded-sm/md/lg/xl` classes are gone from the files touched. Form labels are Space Mono. The palette test covers every pair in use, including manela on slate and the sidebar accent pair; theme colours outside the palette (`--sidebar-accent`, `--sidebar-border`) are either palette colours or added to `palette.ts` with their pairs tested.
Files/interfaces: `packages/ui/tailwind.css`; `packages/ui/src/components/{dialog,alert-dialog,sheet,dropdown-menu,select,tooltip,alert,badge,input,textarea,skeleton,label}.tsx`; `packages/ui/src/palette.ts`; `packages/ui/test/palette.test.ts`; `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: ograniczony ruch wyłącza animacje okien i menu` (reduced motion; open one dialog and one menu or select through an existing fixture path; no element has a running, finite animation). The existing reduced-motion test also checks `.scroll-reveal`. Palette unit test.
Verification: `pnpm --filter @repo/ui test`; `pnpm --filter @repo/ui typecheck`; `pnpm --filter @repo/ui lint`; `pnpm --filter web build && pnpm --filter admin build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts` on both projects.

- [x] Write the tests and see them fail.
- [x] Implement; checks pass; screenshots saved.
- [x] Commit `fix(ui): no dialog or menu motion with reduced motion; shared components on brand tokens`.

### Task 2: Building blocks: number ticker, fold, section card, pixel heading

Requirements: "Decisions": type, shapes, stepped animation; old plan Task 2 component list. Rulings 3, 4, 5, 16.
Acceptance:
- `NumberTicker` (`packages/ui/src/composed/brand/number-ticker.tsx`): shows a number in tabular digits; when the value changes after the first paint, it steps to the new value in a short stepped animation; the moving digits are hidden from assistive technology and a visually hidden text carries the current value; with reduced motion the value switches at once; the server-rendered markup equals the first client render.
- `Fold` (`packages/ui/src/composed/brand/fold.tsx`): opens and closes its content with a short ease-out height animation; closed content is out of the tab order and the accessibility tree; the caller owns the state and the button; instant with reduced motion.
- `SectionCard` (extend `packages/ui/src/components/card.tsx`, which nothing imports today, or a composed component next to the brand ones): outlined box, header strip with a navy bottom line, the section heading inside the strip (a real heading, mono, uppercase), a slot for one action on the right, strip colour variants from the tokens. Carries `data-slot="card"` and `data-slot="card-header"`.
- `PixelHeading`: a heading in the pixel face with the stepped reveal; `PageHeader` and the four hand-written copies use it.
- `Checkerboard` reveals in steps once when it mounts (off with reduced motion), then keeps its idle flip.
- First use: the two counts on the panel's event summary card (registered, seats left) are `NumberTicker`s; the panel title there and the public hero, event page and programme item titles use `PixelHeading`.
Files/interfaces: the four components above; `packages/ui/src/composed/brand/checkerboard.tsx`; `packages/ui/src/composed/page-header.tsx`; `packages/ui/tailwind.css`; `packages/ui/package.json#exports` if a new path needs it; `apps/admin/src/components/admin-event-detail/event-summary-card.tsx` (counts and title); the titles in `apps/web/src/routes/index.tsx`, `apps/web/src/components/event-details/{event-summary,agenda-item-page}.tsx`; `packages/ui/test/*`, `packages/ui/vitest.config.ts`; `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: unit tests for `NumberTicker` (accessible text holds the final value; no animation class with reduced motion; first render static) and `Fold` (closed content is inert; open content is reachable). E2E `[F8] nowy wygląd: licznik w panelu pokazuje nową liczbę po dodaniu osoby @organizator` (an organiser adds a person through the registrants section; the summary card's `[data-slot=number-ticker]` for registered people shows one more).
Verification: `pnpm --filter @repo/ui test`; typecheck and lint of `@repo/ui`, `web` and `admin`; `pnpm --filter web build && pnpm --filter admin build`; e2e `tests/f8-wyglad.spec.ts tests/f7-zapisani.spec.ts tests/f8-dostepnosc.spec.ts`.

- [x] Write the tests and see them fail.
- [x] Implement; checks pass; screenshots saved.
- [x] Commit `feat(ui): number ticker, fold, section card and pixel heading`.

### Task 3: Public home: ruled grid, filter cells, stagger, view transition

Requirements: "Decisions": layout of the public home; stagger and scroll reveal; view transition. Rulings 11, 12, 15.
Acceptance: the event list is a ruled grid at one and two columns: neighbouring cards share one 1 px navy line, with no gap and no double line, and a hovered or focused card lifts above its neighbours with the hard shadow. The filter controls sit in cells divided by 1 px navy lines, on a desktop and in the opened phone panel. The first six cards stagger in on first paint; a refetch does not replay it. Clicking a card's title runs a view transition to the event page. With reduced motion there is no stagger and no transition, and the page still navigates.
Files/interfaces: `apps/web/src/routes/index.tsx`; `apps/web/src/components/home-event-card.tsx` and the list components next to it; `packages/ui/src/composed/events/event-filters.tsx`; `packages/ui/tailwind.css` (stagger utility, reduced-motion guard); `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: karta przechodzi płynnie w stronę wydarzenia` (wrap `document.startViewTransition` in an init script; clicking a card title calls it; with reduced motion the page navigates and no view-transition animation runs). `[F8] nowy wygląd: lista wydarzeń to siatka ze wspólnymi liniami` (two neighbouring cards' boxes touch: the distance between them is at most 1 px).
Verification: typecheck and lint of `web` and `@repo/ui`; `pnpm --filter web build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts tests/f4-lista-wydarzen.spec.ts`.

- [x] Write the tests and see them fail.
- [x] Implement; checks pass; screenshots saved.
- [x] Commit `feat(web): ruled event grid, filter cells, card stagger and view transition`.

### Task 4: Event page: facts grid; tickers on every public seat count

Requirements: "Decisions": event page layout. Rulings 3, 9, 10.
Acceptance: under the cover the event page has a description list of three cells divided by 1 px navy lines: date, place, seats (ruling 10). The header strip uses `Eyebrow`, the title uses `PixelHeading`. The action box keeps the hard shadow and the action; the count is in the seats cell and is the page's only live region for it. Event cards, programme rows, calendar blocks and the programme item page show their seat counts with `NumberTicker`. The programme item page's panels are section cards.
Files/interfaces: `apps/web/src/components/event-details/event-summary.tsx`; `apps/web/src/components/home-event-card.tsx`; `apps/web/src/components/event-details/{agenda-item-row,agenda-calendar,agenda-item-page}.tsx`; `packages/i18n/messages/{pl,en}.json` for the three cell labels (reuse existing messages where they fit); `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: fakty wydarzenia w trzech komórkach` (the event page has a description list with the three terms and their values for an on-site event, and "Online" as the place for an online one).
Verification: `pnpm messages:compile`; typecheck and lint of `web` and `@repo/ui`; `pnpm --filter web build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts tests/f5-zapisy.spec.ts tests/f18-program.spec.ts tests/f18-szczegoly-punktu.spec.ts tests/f3-odwolanie.spec.ts`.

- [x] Write the test and see it fail.
- [x] Implement; checks pass; screenshots saved.
- [x] Commit `feat(web): event facts grid and seat tickers`.

### Task 5: Programme: animated session folding; old-look leftovers

Requirements: old plan summary, "animated folding of sessions". Rulings 4, 6, 7.
Acceptance: a folded session block on the public programme opens and closes through `Fold`; its button keeps `aria-expanded` and `aria-controls`; instant with reduced motion. In the programme components: the "now" marker, legend dots and session bars are square; the waiting-list hint and the "now" marker use token colours; the session filter is styled like the brand select.
Files/interfaces: `apps/web/src/components/event-details/{agenda-session-block,agenda-timeline,agenda-calendar,agenda-item-row,agenda-session-filter}.tsx`; `packages/ui/src/composed/{agenda-now,agenda-calendar-grid}.tsx`; `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: sesja rozwija się z animacją, a przy ograniczonym ruchu od razu` (an event whose session folds: clicking the button flips `aria-expanded`, an animation runs on the block with full motion and none with reduced motion).
Verification: typecheck and lint of `web` and `@repo/ui`; `pnpm --filter @repo/ui test`; `pnpm --filter web build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts tests/f33-sesje.spec.ts tests/f18-program.spec.ts tests/f4-kalendarz.spec.ts`.

- [x] Write the test and see it fail.
- [x] Implement; checks pass; screenshots saved.
- [x] Commit `feat(web): animated session folding; programme on brand tokens`.

### Task 6: Panel shell and list screens

Requirements: "Decisions": admin layout. Rulings 1, 5, 7.
Acceptance: the panel's top bar is navy at every width and shows the mark whenever the sidebar is off-canvas or collapsed; at 360 px the mark and the menu button are both visible. The events list, the three lookup pages and the users page have a pixel page title with the stepped reveal and an outlined table with 1 px navy lines and a mono header row. The scanner page and the session page have the same title treatment; the scanner's result states and the panel's error page use token colours; the activity bar and the session colour bar are square.
Files/interfaces: `packages/ui/src/composed/admin/admin-layout.tsx`, `packages/ui/src/composed/admin-header.tsx`, `packages/ui/src/composed/admin/admin-entity-table.tsx`; `apps/admin/src/components/admin-users-page.tsx`, `admin-activity.tsx`, `check-in/ticket-scanner.tsx`; `apps/admin/src/routes/__root.tsx`, `_authenticated.tsx`, `events.$eventId_.scan.tsx`, `events.$eventId_.sessions.$sessionId.tsx` (header only); `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: panel ma granatowy pasek ze znakiem na telefonie` (at 360 px on the events list the banner's background is the navy token and it contains the mark; the session page passes the axe audit).
Verification: typecheck and lint of `admin`, `web` and `@repo/ui` (the layout components are shared); `pnpm --filter admin build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts tests/f11-skaner.spec.ts tests/f33-sesje.spec.ts tests/f7-panel-od-razu.spec.ts`.

- [ ] Write the test and see it fail.
- [ ] Implement; checks pass; screenshots saved.
- [ ] Commit `feat(admin): navy top bar with the mark; list screens on the brand`.

### Task 7: Panel event page: sections as cards

Requirements: "Decisions": admin cards with a header strip. Rulings 3, 5, 7. Merge `origin/main` first if the deferred review findings plan (`2026-11-22-poprawki.md`) has landed: it changes the behaviour of the materials and survey cards.
Acceptance: every section of the panel's event page and of the session page is a section card whose strip holds the section heading (same level, same name) and its main action when it has one: statistics, programme, materials, registrants, groups, both question cards, survey summary, organisers, publish checklist, invite link. The bulk actions bar has a hard shadow. Checklist marks, the registrant highlight, session swatches and progress bars are square and use token colours. The numbers on the summary and statistics cards are `NumberTicker`s.
Files/interfaces: `apps/admin/src/components/admin-event-detail/*` (the cards named above, `bulk-actions-bar.tsx`, `session-card.tsx`, `session-dialog.tsx`, `event-summary-card.tsx`, `event-stats-card.tsx`); `apps/admin/src/routes/events.$eventId.tsx` and the session route only where a wrapper moves; `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: sekcje wydarzenia w panelu mają paski nagłówków` (each named region contains a `[data-slot=card-header]` with its heading; the bulk actions bar's box shadow has no blur).
Verification: typecheck and lint of `admin` and `@repo/ui`; `pnpm --filter admin build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts tests/f3-strona-wydarzenia-panel.spec.ts tests/f7-zapisani.spec.ts tests/f14-materialy.spec.ts tests/f20-ankiety.spec.ts tests/f28-akcje-grupowe.spec.ts`.

- [ ] Write the test and see it fail.
- [ ] Implement; checks pass; screenshots saved.
- [ ] Commit `feat(admin): event page sections as cards with header strips`.

### Task 8: Remaining public screens

Requirements: "Decisions" applied to the screens the redesign never reached. Merge `origin/main` first if the deferred review findings plan has landed: it changes `widget.tsx`.
Acceptance: the ticket page, the group pages (group, new group, join link, member items), the join page, the registration choice and the widget use section cards, mono labels and token colours, with no leftover shape or colour and no dead radius class. The human check dialog has a hard shadow.
Files/interfaces: `apps/web/src/components/tickets/ticket-card.tsx`; `apps/web/src/components/groups/*`; `apps/web/src/routes/groups/$groupId.tsx`, `join/$code.tsx`, `events/$eventId_.groups.new.tsx`, `widget.tsx`; `apps/web/src/components/auth/event-registration-choice.tsx`; `packages/ui/src/composed/auth/human-check.tsx`; `tooling/e2e/tests/f8-wyglad.spec.ts`.
Tests: `[F8] nowy wygląd: bilet i grupa mają paski nagłówków` (the ticket page and a group page each show a card with a header strip).
Verification: typecheck and lint of `web` and `@repo/ui`; `pnpm --filter web build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts tests/f24-api-widzet.spec.ts tests/f11-bilety.spec.ts tests/f26-rejestracja-grupowa.spec.ts`.

- [ ] Write the test and see it fail.
- [ ] Implement; checks pass; screenshots saved.
- [ ] Commit `feat(web): ticket, group, join and widget screens on the brand`.

### Task 9: Checks, review, landing

- [ ] `pnpm validate --only lint,typecheck,test,build`; e2e `tests/f8-wyglad.spec.ts tests/f8-dostepnosc.spec.ts` on both projects at the final commit; screenshots of every changed screen at 360 and 1280 px looked at.
- [ ] Fresh-context review of the whole range against "Decisions", the rulings and the review focus; findings resolved.
- [ ] Verification summary below; a dated note in the 24.11 plan; pull request into `main`, squash-merged when the required checks are green.

## Findings

- **Baseline (26.11):** `main` at 10e868f; its CI run is green (`checks`, `unit`, `e2e`, `rust`). No local baseline run.
- **Task 1 (26.11):** the reduced-motion guard matches `[class*="animate-in|out|pulse"]`, not `.animate-in`: the components apply the plugin classes behind `data-[state=…]:` variants, so a plain class selector never matched (first green attempt still failed). `--sidebar-accent` and `--sidebar-border` are now `var(--slate)`; the palette test reads the theme's `--x`/`--x-foreground` pairs from `tailwind.css`. Open choices: overlays are `bg-navy/50`; dropdown and select get the 1 px navy outline plus the small hard shadow `3px 3px` navy (the dialog keeps `6px`); the sheet gets the outline only (a full-height edge panel); labels are Space Mono bold with `leading-tight` (the 320 px audits pass, long labels wrap). Left outside the file list: `button.tsx` still has one dead `dark:aria-invalid:…` class and `sidebar.tsx` has dead `rounded-*` and soft shadows in its unused `floating`/`inset` variants; so `@custom-variant dark` stays in the theme until they go.
- **Task 2 (26.11):** first ticker use moved from the public event page to the panel's summary card (decided after planning: on the event page the count sits inside a translated sentence and Task 4 moves it anyway); the e2e test and the checked spec (`f7-zapisani`) changed with it. Deviation from the acceptance: `NumberTicker` renders the number as its only text and animates that element (a stepped `clip-path` uncover, keyed so each change restarts it), with no `aria-hidden` moving copy and no visually hidden duplicate: a duplicate doubles `textContent`, which breaks Playwright text matches such as `getByText("Wolne miejsca: 1 / 2")` and `toHaveText("4")` that Tasks 4 and 7 must keep; the old value is never in the DOM, so no intermediate value can be announced. `Fold` closes with `inert` (not `hidden`) and animates `grid-template-rows` 0fr→1fr. `SectionCard` is a new composed `brand/section-card.tsx` (`card.tsx` left unused); it is the `<section>` named by its own heading (`aria-labelledby`, `useId`), strip tones `cream` (default), `green`, `purple`, `manela`, `navy`, heading `text-xs` mono, and the body is unpadded: the caller pads it, so tables can run edge to edge. Only three hand-written `animate-pixel-reveal` headings existed (hero, event page, programme item page); the fourth converted is the summary card's title, which had the pixel face without the reveal. Unit tests for components are new in `@repo/ui`: `react-dom` (workspace version) added as a devDependency for `renderToString`, `vitest.config.ts` now includes `*.test.tsx`; client-side change behaviour is covered by the e2e test, which also asserts exactly one `number-tick` per changed count after the post-add refetches.
- **Task 3 (26.11):** `EventFilters` is used only by the public home. Ruled grid: every card is outlined and pulled `-mt-px -ml-px` over its neighbours inside a `pt-px pl-px` grid (`RULED_GRID`/`RULED_CELL` in `home-event-card.tsx`, also used by the loading skeleton), so odd counts, one column and the lifted card (`z-10`, not clipped) need no special case. The filter cells draw their right and bottom lines (`CELL`) and the panel clips the outer ones; on a phone the panel is one column, from `sm` two, from `md` three. The stagger and the scroll reveal move the card's contents inside an `overflow-clip` cell, not the cell: a moving cell parted the shared line (seen in the first 360 px screenshots); `clip`, not `hidden`, keeps the page as the scroll reveal's scroller. Stagger "once": the live list replaces the server-rendered cards after hydration, and a filter change can mount new ones, so each of the first six cards fixes its own `--stagger-index` and `--stagger-elapsed` when it mounts (`useStagger`, state, so a card that later moves up the list does not replay). The elapsed time is read once from the start time of the page's `stagger-in` animation (`document.getAnimations()`, kept in a module variable): a card mounted during the run continues it with a negative delay, a late one shows the end state, and with none on the page (client navigation) the run starts then. The hydrating render uses 0 to match the server markup. Card 7 and later keep `scroll-reveal`. On touch screens `hover:` does not apply (Tailwind gates it on `(hover: hover)`), so the e2e test lifts the card by focus on both projects and by hover only where the device can hover; it first waits for `[data-live-list]`, because the swap to the live list drops the focus. View transition: `viewTransition` on the card's title link only (no router default); the router calls `document.startViewTransition` only when it exists. With reduced motion the guard in `tailwind.css` (`::view-transition-group/old/new(*)` and `.stagger-in`, `animation: none`) leaves the transition without animations and the cards still. Filter cell controls draw focus inside the cell (`-outline-offset-2`, no green shadow). Checked at 320, 360 and 1280 px: no horizontal overflow on the home page with the phone panel open. Screenshots in `design-shots/task-3/`. Not covered by a test: the stagger of the first paint on a throttled device, and the focus loss in the swap to the live list (older behaviour, not changed here).
- **Task 4 (26.11):** red run: `[F8] nowy wygląd: fakty wydarzenia w trzech komórkach` failed on both projects with `locator('dl > div')` expected 3, received 0 (the page had no description list). Facts: one `<dl>` of three `<div>` cells inside the header box, under the cover; the lines are each cell's own edge (top on a phone, left from `sm`), so there is never a double line. Terms reuse `agenda_item_when` (Termin) and `agenda_item_place` (Miejsce); one key added, `event_details_seats` (Miejsca / Seats), because `agenda_item_seats` ("Wolne miejsca") would repeat the sentence under it and mislabel the closed states. Date cell is date and time; the location and room badges and the date line under the title are gone (they live in the cells), the faculty badge stays under the title. Place: location and room, "Online" (`attendance_mode_online`) for a hybrid event and when there is no place, as ruled; an on-site event without a place would also read "Online" (a published event has one, the publish checklist asks for it). Seats cell is the page's only live region for the event count (`aria-live` on its `<dd>`, atomic); when `isClosed` it holds the existing closed (cancelled) or ended wording instead of the count, so those texts left the action box (existing tests match `To wydarzenie już się odbyło.` once per summary). The action box keeps the shadow and the action; for an ended or cancelled event it shows only for a registered user (the "Zarejestrowano" badge), otherwise it is not rendered. Tickers: `SeatsSentence` (its own file, `apps/web/src/components/seats-sentence.tsx`, so the list card does not import the programme row; used by the card, the row, the calendar block and the event page) renders the translated sentence with `NumberTicker` for the remaining count: the message is called with a `\u0000` placeholder and split there, so the text content stays `Wolne miejsca: 1 / 2` / `5 / 5 wolnych miejsc` and no message changed. The programme item page ticks the remaining count in `N / M`; its panels are `SectionCard`s (padded body inside). Eyebrow carries the strip's type label (it adds the decorative "— "; the list card's strip has none). Not ticked: "Brak miejsc" (a full row or block shows words, not a count). Checked at 320, 360 and 1280 px (event page on-site, online, hybrid, ended; item page; list card): no horizontal overflow, no double lines; one first screenshot showed "24 / 24" breaking over two lines in the 1280 px cell, cell padding went from `px-5` to `px-4`. Screenshots in `design-shots/task-4/`. Flakes seen: a Playwright worker was killed (`SIGKILL`) in `f18-program` and passed on rerun; once the sign-in e-mail of `f3-odwolanie` did not arrive in 15 s and the same run passed on rerun. Not covered by a test: the ticker step on the event page after a refetch (the panel test covers `NumberTicker`'s change behaviour).
- **Task 5 (26.11):** red run: `[F8] nowy wygląd: sesja rozwija się z animacją, a przy ograniczonym ruchu od razu` failed on both projects at the transition check (`expect(moved…).toEqual(["grid-template-rows", "grid-template-rows"])`, received `[]`): the click, `aria-expanded` and the hidden/visible items already passed, the block ran no transition because it was `hidden`. The test records `transitionrun` on the element named by the button's `aria-controls` (with its `transition-duration`); with full motion opening and closing each run `grid-template-rows`, with reduced motion no transition on the block lasts longer than 1 ms (the guard sets 0.01 ms, so a transition still starts but takes no time). Fold: only a session that folds (`defaultFolded`) is wrapped; `Fold` carries the `id` that the button's `aria-controls` points at, `aria-expanded` is unchanged, closed it is `data-state="closed"` and `inert`, and also `invisible` (see below); a session that does not fold keeps a plain `<ol>` (no `Fold`, so no clipping of button shadows in its rows and no `aria-controls`, as before). Change to `Fold` itself (made at review, with a unit test): it transitions `grid-template-rows` and `visibility` and is `invisible` when closed: with `inert` and 0fr alone the items are clipped but still have boxes, so Playwright's `toBeHidden` (used by `f33-sesje`) saw them as visible; `visibility` flips only after the height has shrunk, so the closing animation still shows the content. No existing test changed. Old look replaced: session bar `rounded-full` → none; legend dots `rounded-full` → none; "now" marker (list divider and calendar line) `rounded-full` → none, `text-red-600 dark:text-red-400` → `text-destructive` (red on manela is in the palette test); the hint that a registered item overlaps another (`Nakłada się z:`; the brief called it the waiting-list hint, the programme has no waiting-list hint) `text-amber-700 dark:text-amber-400` → navy on `bg-cream` (a tested pair) with `font-medium`. Session filter: the native `<select>` now has the brand select trigger's classes (white, 1 px navy border, no radius, navy outline and `3px` green hard shadow on focus) and its label is the `Label` component (Space Mono bold); keyboard use is unchanged. Session colours (`session-colors.ts`) stand, as ruled. Screenshots in `design-shots/task-5/` (list folded and open, filter focused, calendar with legend and "now" line, at 360 and 1280 px): nothing clipped or overflowing, the buttons' bars in opened rows are whole. Not screenshotted: the overlap hint (needs a signed-in, registered user). Not covered by a test: the closing animation's visibility on a throttled device.
- **Reconciliation with `main` (16.12):** merged `main` at `bf170ff` (F37 appearance settings, tabbed panel event page). Kept main's university and dark palettes and their contrast tests next to the theme-pair test; the nine shadcn `dark:` tweaks Task 1 removed were already overridden by main's `:root.dark` rules. The panel counter test opens the „Zapisani” and „Przegląd” tabs; the numbers change while their tab is hidden, so the test asserts at most one step per number instead of exactly one (the step itself is unit-tested). Review fixes: filter controls keep their focus outline inside the cell in high contrast (`inset-focus`), the tooltip arrow no longer keeps a fixed navy fill, popover shadows stay navy in dark mode (cosmetic, borders remain).
- **Action bar (16.12, replaces the action box of Task 4):** with the count in the seats cell the action box held a lone button. All event actions now sit in one bar inside the event card under the facts (a `<fieldset>` named „Działania” / "Actions"): the registration action for the visitor's state first, then edit answers, add to calendar, join online and register a group as outline buttons; the approval and privacy notes are one line beneath; for an ended or cancelled event only the „Zarejestrowano” badge of a registered user is left in front of the calendar link. Test `[F8] nowy wygląd: działania wydarzenia w jednym pasku karty` failed with the change stashed (no group) and passes on both projects.

## Verification summary

- Verified: 2026-12-16, branch at `59c9c73` (`main` at `a82d798` merged in, after #78; #75 session folding, #76 shorter motion and #77 single-render home list squash-merged into this branch).
- Scope: Tasks 1–5 and the follow-ups recorded in Findings (action bar, reconciliation with F37). Tasks 6–9 (panel screens, remaining public screens) were not built; the panel event page has since been reworked on `main` (#72), so they need a new plan.
- Checks: `pnpm validate --only lint,typecheck,test,build,rust` all passed; the first full run's e2e gate failed because the e2e images were rebuilt from another worktree in the middle of it, and the rerun under the e2e lock passed.
- Acceptance: `pnpm validate --only e2e` on freshly built images: 273 passed, 1 skipped (both projects) before merging #78; after it, 283 passed, 1 skipped, and `f23-teams` (6) passed once the Teams stand-in container was restarted to load the stand-in #78 changed. The new `[F8] nowy wygląd: działania wydarzenia w jednym pasku karty` failed with the change stashed.
- Review: two fresh-context reviews (base; #75–#77). Fixed: high-contrast focus outlines of filter cells and folded sessions no longer clipped; tooltip arrow follows the theme; leftover scroll reveal class, CSS and assertion removed; root markers render once; tests that waited for the removed live list or registered from the list follow the new list; a waitlist badge without a position reads „Lista rezerwowa”. Left as is: popover hard shadows stay navy in dark mode (cosmetic, the border remains); a shared `useIsClient` helper and the `RULED_CELL` duplication (small, separate refactor).
- Behaviour change: home cards no longer register; registration is on the event page (spec decision 2026-12-16).
