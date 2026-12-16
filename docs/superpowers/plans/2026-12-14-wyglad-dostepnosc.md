# Wygląd i dostępność (F37) — plan implementacji

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (inline; repo workflow: one ledger, inline execution, final fresh-context review). Steps use checkbox (`- [ ]`) syntax for tracking.

**Cel:** Dodać użytkownikom obu aplikacji opcjonalny motyw uczelniany, ustawienia trybu kolorów i trzy preferencje dostępności, zachowując obecną identyfikację jako domyślną.

**Architektura:** Wspólny pakiet `@repo/ui` udostępnia typowane preferencje, walidację, lokalny provider i panel ustawień. Provider działa po stronie klienta, zapisuje preferencje pod jednym kluczem `localStorage` dla danej aplikacji i ustawia atrybuty na `<html>`. Wspólne tokeny CSS w `tailwind.css` mapują atrybuty na paletę, fonty, kontrast, skalę tekstu i ruch. Rooty aplikacji publicznej i admina obejmują dostarczonym providerem ich UI; kontrolka jest w nagłówkach i zalogowanym pasku narzędzi panelu.

**Technologie:** React, TypeScript, Tailwind CSS 4, Vitest, Playwright, Paraglide.

**Spec:** `docs/superpowers/specs/2026-12-14-wyglad-dostepnosc-design.md`

## Global Constraints

- The feature requires a passing Playwright test named `[F37] …` (`tooling/e2e/tests/f37-wyglad-dostepnosc.spec.ts`), written first with observed failure.
- UI text goes into both `packages/i18n/messages/{pl,en}.json`, then `pnpm messages:compile`; replace the `scaffold_f37_placeholder` keys.
- Conventional Commits, concise imperative description; path-scoped `git add` only.
- Do not read `.env`; do not edit generated route trees or Paraglide output.

## Review Focus

1. Make invalid persisted values fall back predictably without hiding storage errors.
2. Verify dark and high-contrast variants against both design tokens and components that use fixed Tailwind colors.
3. Keep the public and admin controls keyboard-accessible and usable at 360 px.

---

### Task 1: Ustawienia wyglądu i dostępności

Requirements: F37 — spełnić kryteria akceptacji z `docs/superpowers/specs/2026-12-14-wyglad-dostepnosc-design.md`.
Acceptance: preferencje zmieniają wygląd natychmiast i przetrwają odświeżenie; kontrolki są dostępne w obu aplikacjach; systemowy tryb kolorów i ustawienie reduced motion respektują preferencje OS; niepoprawne dane nie psują renderowania.
Files/interfaces: `packages/ui/src/appearance-preferences.ts`, wspólne komponenty provider/dialog, `packages/ui/tailwind.css`, rooty `apps/web` i `apps/admin`, wspólne nagłówki, oba pliki wiadomości Paraglide.
Tests: `packages/ui/test/appearance-preferences.test.ts`; `tooling/e2e/tests/f37-wyglad-dostepnosc.spec.ts` (`[F37] …` w projektach `komputer` i `telefon`).
Verification: `pnpm --filter @repo/ui exec vitest run test/appearance-preferences.test.ts`; `pnpm messages:compile`; Biome i typecheck dla UI, web, admin i e2e; właściwy build; Playwright przez `tooling/scripts/e2e.sh run tests/f37-wyglad-dostepnosc.spec.ts`.

- [x] Write the acceptance/regression test and observe the expected failure. The first focused unit-test run failed because the preference module did not yet exist. Initial Playwright attempts were blocked by missing browser/E2E configuration; the final focused run passed.
- [x] Implement typed preference parsing, client-side storage/provider and accessible controls.
- [x] Implement palette, dark mode and accessibility CSS; verify contrast for the chosen colors.
- [x] Run relevant checks, review/simplify, rerun affected checks.
- [x] Verify the deliverable and update plan/spec evidence.

**Rewizja 15 grudnia 2026:** nazwy motywów zmieniono na „Domyślny” i „Granatowy”, granatowy wariant nie zmienia już kroju pisma ani nie dodaje zaokrągleń, a kontrolka wyglądu używa ikony palety zamiast symbolu dostępności. Zmieniono wskaźnik kursora na `pointer` dla przycisków ustawień i języka. Większy tekst pozostaje użytkowniczą preferencją aplikacji.

**Poprawka 15 grudnia 2026:** ciemny tryb granatowego motywu został rozdzielony od ciemnego trybu domyślnego. Granatowy wariant ustawia granatowe tło, karty, paski boczne i wyróżnienia zamiast zielonych powierzchni.

**Audyt dostępności 15 grudnia 2026:** naprawiono podwójne powiązanie `aria-describedby` okna ustawień — jawny identyfikator zastąpiono automatycznym powiązaniem `DialogDescription`. W przeglądarce granatowy motyw nie miał pozostałych broken ARIA reference; axe nie zgłosił naruszeń WCAG 2/2.1/2.2 A/AA dla audytowanego okna, a przejścia Tab pokazały widoczny focus na elementach sterujących.

## Verification summary

- Verified: 2026-12-14, local worktree at `5a2b91c` plus uncommitted changes.
- Scope: appearance preferences work in the public app and admin, persist across reloads, respect system color scheme and reduced motion, and support high contrast, larger text and 320 px reflow.
- Acceptance: `[F37]` participant and organizer flows in `tooling/e2e/tests/f37-wyglad-dostepnosc.spec.ts`; `pnpm.cmd --filter e2e e2e tests/f37-wyglad-dostepnosc.spec.ts --workers=1` — 4/4 passed across `komputer` and `telefon`.
- Checks: `pnpm.cmd --filter @repo/ui test` — 11 files / 100 tests passed; typechecks for `@repo/ui`, `web`, `admin` and `e2e` passed; targeted Biome check passed for 12 files; `pnpm.cmd --filter web build` and `pnpm.cmd --filter admin build` passed.
- Full E2E (14.12): 193 passed, 59 failed. The failures were caused by this change: the event-detail sections became tabs, so specs that used a section without selecting its tab timed out, and F8 found an invalid `aria-controls` reference and an unfocusable-looking tab panel.
- Review: direct self-review of the preference parser/provider, controls, CSS, app integration and acceptance test. No independent reviewer was run.
- Rulings: on Windows, the e2e migration shell assignment was run separately with PowerShell against the isolated E2E database. A temporary Compose override supplied test-only service configuration and was removed after verification; no development database was used.
- Status: F37 acceptance tests pass; panel reflow at 320 px is audited per event-detail tab only at the default text size.

**Przegląd PR 16 grudnia 2026:** niezależny przegląd kodu znalazł i naprawiono: miganie domyślnego motywu przed hydracją (skrypt `ScriptOnce` stosuje zapisane preferencje przed malowaniem), błędne `aria-controls` zakładek, brak widocznego fokusu panelu zakładki, płynne przewijanie mimo ograniczenia ruchu, kontrast ciemnego trybu (zakładki, hover, obrys fokusu, tekst błędu), znikające logo w nagłówku przy wysokim kontraście, marquee ignorujące ustawienie ruchu w aplikacji, utratę poprzedniej strony listy wydarzeń podczas ładowania i zakładkę, która znika po zmianie uprawnień. Testy E2E korzystają z `openEventSection` (`tooling/e2e/fixtures/navigation.ts`); F8 audytuje każdą zakładkę osobno i przechodzi zakładki strzałkami.

- Verified: 2026-12-16, branch `poprawki-ui` merged with `main`.
- Full E2E: `tooling/scripts/e2e.sh run` on rebuilt images — 252 passed, 1 skipped, 0 failed.
- Checks: typecheck for `@repo/ui`, `@repo/api`, `admin`, `web`, `e2e`; Biome on changed files; `node tooling/scripts/generate-status.mjs --check`.
