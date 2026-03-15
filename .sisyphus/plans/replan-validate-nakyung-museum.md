# Revalidated Nakyung Museum Execution Plan

## TL;DR
> **Summary**: The repository already implements the foundation and the full admin CMS through original Task 8. This refreshed plan treats the repo as source of truth, preserves completed work, and defines the remaining delivery from the public experience through local-only runtime hardening, with optional single-host deployment preparation for `jhserver` only.
> **Deliverables**:
> - Public museum routes: `/`, `/exhibition`, `/exhibition/[slug]`, `/about`
> - Motion and WebGL layers with reduced-motion and no-WebGL fallbacks
> - Runtime readiness checks for Docker, Drizzle, and admin seeding
> - Local-only runtime and verification guidance for `localhost`
> - Final local-release verification evidence
> **Effort**: Large
> **Parallel**: YES - 4 waves
> **Critical Path**: Task 2 -> Task 3/4/6 -> Task 5 -> Task 7 -> Task 8 -> Task 9

## Context
### Original Request
Read the existing planning docs, rebuild the plan, and validate it against the current repository state.

### Interview Summary
- The user confirmed implementation is complete through original Task 8, not just Task 6.
- Responses must remain in Korean, but the plan itself is written in English for execution clarity.
- Work must continue in the current workspace, not in a separate git worktree.
- The refreshed plan must use the repository as source of truth rather than the stale handoff file.

### Metis Review (gaps addressed)
- Treat `docs/plans/2026-03-14-nakyung-museum-handoff.md` as stale because the repo already contains artwork/profile work beyond it.
- Do not reopen Tasks 1-8.
- Do not add new public APIs unless an acceptance criterion proves they are necessary; prefer direct server-side use of existing services.
- Deliver public routes first, then motion, then WebGL integration.
- Keep verification executable: focused tests, lint, build, browser smoke, runtime checks.

## Work Objectives
### Core Objective
Ship the remaining public-facing museum experience on top of the already-validated admin foundation, optimized for local-only usage on `localhost` with no general external exposure.

### Deliverables
- A public route group and visual shell aligned with the approved design direction.
- Public pages backed by existing service-layer contracts for projects, artworks, and artist profile data.
- GSAP/Lenis motion and selective WebGL effects with graceful fallbacks.
- Runtime verification for Docker, database migration, and seed flow.
- Local runtime defaults that favor `localhost`-only access during development.
- Optional deployment notes scoped only to the single remote host `jhserver` when explicitly needed later.

### Definition of Done (verifiable conditions with commands)
- `npm test` passes, including new public-route and motion/WebGL coverage.
- `npm run lint` passes with no errors.
- `npm run build` passes and includes `/`, `/exhibition`, `/exhibition/[slug]`, `/about`, and existing admin/API routes.
- `docker compose -f docker-compose.dev.yml up -d` succeeds in an environment where Docker is available.
- `npx drizzle-kit push` succeeds against the development database.
- Admin seed command succeeds and enables authenticated admin/browser smoke checks.
- Playwright/browser smoke confirms the four public routes render the expected selectors and fallbacks.
- Local verification uses `localhost`/`127.0.0.1` as the intended browser target; no task requires exposing the dev server on a general network interface.

### Must Have
- Preserve existing Tasks 1-8 as completed work.
- Reuse `ProjectService`, `ArtworkService`, and `ArtistService` for public data access.
- Use TDD for every new slice: failing test -> minimal implementation -> rerun focused tests -> lint/build.
- Add deterministic selectors for browser QA on all new public views.
- Treat the public museum as desktop-only for launch; mobile-specific fit-and-finish is not a release requirement.

### Must NOT Have (guardrails, AI slop patterns, scope boundaries)
- No rewrite of completed admin routes, forms, or tests.
- No new public CRUD/API surface for read-only gallery pages unless explicitly justified by failing acceptance criteria.
- No new test framework or architectural layer churn.
- No WebGL-first rewrite that blocks basic content rendering.
- No dependency on human-only verification steps.

## Verification Strategy
> ZERO HUMAN INTERVENTION - all verification is agent-executed.
- Test decision: tests-after for existing repo baseline, then TDD for each remaining slice using Vitest plus Playwright/browser smoke.
- QA policy: Every task includes executable happy-path and edge/failure scenarios.
- Evidence: `.sisyphus/evidence/task-{N}-{slug}.{ext}`
- Current baseline already validated during replanning: `npm test` (8 files, 43 tests), `npm run lint`, `npm run build` all passed.

## Execution Strategy
### Parallel Execution Waves
> Target: 5-8 tasks per wave. Shared dependencies are extracted first.

Wave 1: Task 1 runtime readiness, Task 2 public shell foundation
Wave 2: Task 3 home page, Task 4 exhibition index, Task 6 about page
Wave 3: Task 5 exhibition detail, Task 7 motion layer
Wave 4: Task 8 WebGL integration, Task 9 local-only runtime policy + optional `jhserver` notes

### Dependency Matrix (full, all tasks)
| Task | Depends On | Blocks |
|------|------------|--------|
| 1 | Existing Tasks 1-8 | 9, final runtime verification |
| 2 | Existing Tasks 1-8 | 3, 4, 5, 6, 7, 8 |
| 3 | 2 | 7, 8 |
| 4 | 2 | 5, 7, 8 |
| 5 | 2, 4 | 7, 8 |
| 6 | 2 | 7, 8 |
| 7 | 2, 3, 4, 5, 6 | 8, 9 |
| 8 | 3, 4, 5, 6, 7 | 9 |
| 9 | 1, 7, 8 | final verification |

### Agent Dispatch Summary (wave -> task count -> categories)
- Wave 1 -> 2 tasks -> `unspecified-high`, `visual-engineering`
- Wave 2 -> 3 tasks -> `visual-engineering`
- Wave 3 -> 2 tasks -> `visual-engineering`, `unspecified-high`
- Wave 4 -> 2 tasks -> `visual-engineering`, `unspecified-high`

## TODOs
> Implementation + Test = ONE task. Never separate.
> EVERY task MUST have: Agent Profile + Parallelization + QA Scenarios.

- [x] 1. Reconcile runtime readiness and seed execution

  **What to do**: Verify the environment-dependent pieces that remain outside the already-passing local test/lint/build loop. Confirm Docker dev startup, Drizzle push, and admin seed execution in a Docker-capable environment; if `tsx` is still absent from `package.json`, either add the minimum runtime needed for `scripts/seed-admin.ts` or replace the invocation with an existing supported runner and document the final command in the repo.
  **Must NOT do**: Do not redesign the database schema, auth flow, or seed shape. Do not change completed admin APIs/forms except when a failing runtime check proves a defect.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: runtime/debug-heavy task with environment validation and dependency decisions.
  - Skills: [`systematic-debugging`] - why needed: runtime checks may fail differently than unit tests.
  - Omitted: [`frontend-ui-ux`] - why not needed: no UI design work.

  **Parallelization**: Can Parallel: YES | Wave 1 | Blocks: 9 | Blocked By: none

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-handoff.md:41` - Docker verification was explicitly blocked and must be closed out.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-handoff.md:45` - Previous pending commands list the intended runtime checks.
  - Pattern: `package.json:5` - Current scripts do not include a seed runner.
  - Pattern: `scripts/seed-admin.ts` - Existing seed entrypoint must be made executable.
  - API/Type: `drizzle.config.ts` - Drizzle push must remain aligned with current schema output.
  - Test: `tests/artworks.routes.test.ts:37` - Existing route-test style proves auth/data-layer behavior and should remain green after runtime changes.

  **Acceptance Criteria** (agent-executable only):
  - [x] `docker compose -f docker-compose.dev.yml up -d` succeeds in a Docker-capable environment.
  - [x] `npx drizzle-kit push` succeeds against the dev database with no schema drift error.
  - [x] The repo contains one documented working seed command, and running it creates or updates the admin user successfully.
  - [x] `npm test`, `npm run lint`, and `npm run build` still pass after any runtime-support changes.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Docker-backed runtime bootstrap
    Tool: Bash
    Steps: Run `docker compose -f docker-compose.dev.yml up -d`; run `npx drizzle-kit push`; run the documented seed command.
    Expected: Docker service starts, schema push succeeds, seed command exits 0 and reports admin creation/update.
    Evidence: .sisyphus/evidence/task-1-runtime-readiness.txt

  Scenario: Seed runner missing or misconfigured
    Tool: Bash
    Steps: Run the seed command before fixing runner support or with intentionally missing runtime dependency.
    Expected: Failure message clearly identifies the missing runner/dependency; final implementation removes that failure.
    Evidence: .sisyphus/evidence/task-1-runtime-readiness-error.txt
  ```

  **Commit**: YES | Message: `test(runtime): close docker and seed verification gaps` | Files: `package.json`, `package-lock.json`, `scripts/seed-admin.ts`, runtime docs/config files touched by the fix

- [x] 2. Create the public route shell and shared visual system

  **What to do**: Introduce the `(public)` route group while preserving public URLs (`/`, `/exhibition`, `/exhibition/[slug]`, `/about`). Move the current placeholder home page into the new structure, define shared public layout/navigation/preloader/smooth-scroll/cursor scaffolding, and establish public-facing CSS variables and typography tokens that match the approved dark museum direction for desktop use.
  **Must NOT do**: Do not introduce WebGL effects in this task. Do not reuse the current beige admin styling for the public museum. Do not break the existing admin route group.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: route-shell, layout, typography, and public-shell experience are the primary concern.
  - Skills: [`frontend-ui-ux`] - why needed: strong visual direction is required without generic defaults.
  - Omitted: [`systematic-debugging`] - why not needed: this is feature construction, not failure triage.

  **Parallelization**: Can Parallel: YES | Wave 1 | Blocks: 3, 4, 5, 6, 7, 8 | Blocked By: none

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:52` - Approved public route structure and navigation map.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:97` - Dark museum palette and typography direction.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:134` - Preloader and hero entry expectations.
  - Pattern: `src/app/layout.tsx:15` - Existing root metadata/layout entrypoint to preserve and extend.
  - Pattern: `src/app/globals.css:3` - Current token setup is minimal and must be upgraded for the public shell.
  - Pattern: `src/app/(admin)/dashboard/page.tsx:47` - Existing route-level layout style shows how the repo organizes page wrappers; do not copy the admin aesthetic, only the structural cleanliness.

  **Acceptance Criteria** (agent-executable only):
  - [ ] `src/app/(public)/layout.tsx` exists and wraps all public pages without changing URLs.
  - [ ] Public shell exposes deterministic selectors for nav, preloader, and page root (for example `data-testid="public-nav"`, `data-testid="public-preloader"`, `data-testid="public-page-shell"`).
  - [ ] `src/app/page.tsx` is replaced by a route-group-backed public home entry, and admin routes still build unchanged.
  - [ ] `npm run build` succeeds with the same admin routes plus the new public shell structure.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Public shell renders on home route
    Tool: Playwright
    Steps: Open `/`; wait for `[data-testid="public-page-shell"]`; verify `[data-testid="public-nav"]` contains links to `Exhibition` and `About`.
    Expected: The public shell loads with the approved navigation and no admin UI elements.
    Evidence: .sisyphus/evidence/task-2-public-shell.png

  Scenario: Public preloader and shell scaffolding exist on desktop
    Tool: Playwright
    Steps: Open `/`; verify `[data-testid="public-preloader"]` exists in the DOM and `[data-testid="public-page-shell"]` remains visible after initial load.
    Expected: The shared shell scaffolding is present and does not block the desktop landing view.
    Evidence: .sisyphus/evidence/task-2-public-shell-preloader.png
  ```

  **Commit**: YES | Message: `feat(public): add shared museum shell and route group` | Files: `src/app/(public)/layout.tsx`, `src/app/page.tsx`, `src/components/public/layout/*`, `src/app/globals.css`, supporting public assets

- [x] 3. Implement the museum landing page at `/`

  **What to do**: Replace the placeholder landing page with the approved gallery entrance experience: large title treatment, intro copy, project preview section, and footer handoff to the rest of the museum. Fetch only published projects through the existing service layer in a server component and render strong empty-state handling when there are no published projects yet.
  **Must NOT do**: Do not add a new read-only public API endpoint for homepage data. Do not gate page rendering on WebGL being available.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: page composition and purposeful presentation dominate this slice.
  - Skills: [`frontend-ui-ux`] - why needed: the landing page must feel like an exhibition entrance, not a generic marketing hero.
  - Omitted: [`systematic-debugging`] - why not needed: build-forward page work.

  **Parallelization**: Can Parallel: YES | Wave 2 | Blocks: 7, 8 | Blocked By: 2

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:130` - Approved landing-page sequence.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:140` - Hero typography and background behavior requirements.
  - API/Type: `src/lib/services/ProjectService.ts:29` - Existing service should power published-project reads.
  - Pattern: `src/app/page.tsx:1` - Placeholder entrypoint being replaced.
  - Pattern: `src/app/(admin)/dashboard/page.tsx:84` - Existing summary-card layout pattern can inform clean data presentation structure.

  **Acceptance Criteria** (agent-executable only):
  - [ ] `/` renders a hero section, project preview section, and footer with deterministic selectors.
  - [ ] The page reads published projects via `ProjectService.listProjects(true)` or an equivalent service-layer call, not a new public API.
  - [ ] An empty-state variant renders when there are zero published projects.
  - [ ] Focused tests cover homepage data mapping and empty-state behavior.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Published projects appear in home preview
    Tool: Playwright
    Steps: Seed at least one published project; open `/`; verify `[data-testid="museum-hero-title"]`, `[data-testid="home-project-preview"]`, and at least one `[data-testid="project-preview-card"]`.
    Expected: The landing page shows the entrance hero and a preview card for each published project.
    Evidence: .sisyphus/evidence/task-3-home-happy.png

  Scenario: Empty published state remains graceful
    Tool: Playwright
    Steps: Use a seed or fixture state with zero published projects; open `/`; verify `[data-testid="home-project-empty"]`.
    Expected: The page still renders the hero and explanatory empty state instead of failing or rendering blank content.
    Evidence: .sisyphus/evidence/task-3-home-empty.png
  ```

  **Commit**: YES | Message: `feat(home): replace placeholder with museum landing page` | Files: `src/app/(public)/page.tsx`, `src/components/public/gallery/HeroSection.tsx`, `src/components/public/gallery/ProjectPreview.tsx`, `src/components/public/gallery/Footer.tsx`, related tests

- [x] 4. Implement the exhibition index at `/exhibition`

  **What to do**: Build the public exhibition listing page that renders all published projects in a scroll-led sequence with alternating layout treatments, artwork counts, year metadata, and links into project detail pages. Use the existing service layer and keep layout structure deterministic so animation/WebGL can be layered later without changing content markup.
  **Must NOT do**: Do not hide basic project information behind motion-only effects. Do not fetch unpublished projects. Do not add drag/reorder behavior in the public page.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: layout composition and page rhythm are central.
  - Skills: [`frontend-ui-ux`] - why needed: alternating exhibition cards should feel curated rather than templated.
  - Omitted: [`systematic-debugging`] - why not needed: this is planned feature delivery.

  **Parallelization**: Can Parallel: YES | Wave 2 | Blocks: 5, 7, 8 | Blocked By: 2

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:156` - Exhibition index behavior and alternating layout requirement.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:183` - Project-detail page depends on a clear exhibition handoff from this page.
  - API/Type: `src/lib/services/ProjectService.ts:32` - Existing list method for published projects.
  - Pattern: `src/app/(admin)/projects/page.tsx` - Existing project metadata concepts (`title`, `slug`, `year`, `isPublished`) already exist; reuse those contracts.

  **Acceptance Criteria** (agent-executable only):
  - [ ] `/exhibition` exists and renders only published projects.
  - [ ] Each project card exposes deterministic selectors such as `data-testid="exhibition-project-card"` and includes title, year, artwork count, and detail-link affordance.
  - [ ] The page provides an empty-state selector when there are no published projects.
  - [ ] Focused tests cover published filtering and alternating layout data assignment.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Exhibition list renders published projects only
    Tool: Playwright
    Steps: Seed two published projects and one draft project; open `/exhibition`; count `[data-testid="exhibition-project-card"]`.
    Expected: Only the two published projects appear, each linking to `/exhibition/[slug]`.
    Evidence: .sisyphus/evidence/task-4-exhibition-index.png

  Scenario: Empty exhibition state
    Tool: Playwright
    Steps: Use a state with zero published projects; open `/exhibition`; verify `[data-testid="exhibition-empty"]`.
    Expected: The route renders a graceful empty-state message instead of an error or blank page.
    Evidence: .sisyphus/evidence/task-4-exhibition-empty.png
  ```

  **Commit**: YES | Message: `feat(exhibition): add public project index` | Files: `src/app/(public)/exhibition/page.tsx`, `src/components/public/gallery/ProjectCard.tsx`, related tests

- [x] 5. Implement the project detail route at `/exhibition/[slug]`

  **What to do**: Create the core exhibition-room page for a single project, including project intro, ordered artwork sequence, captions, and next/previous project navigation. Resolve the project by slug through the service layer, handle unpublished or missing slugs with proper 404 behavior, and expose stable markup for later motion/WebGL enhancement.
  **Must NOT do**: Do not silently redirect missing/unpublished slugs to `/exhibition`. Do not couple captions to WebGL rendering.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: content choreography and page hierarchy matter.
  - Skills: [`frontend-ui-ux`] - why needed: artwork reading flow should feel intentional and gallery-like.
  - Omitted: [`systematic-debugging`] - why not needed: standard feature implementation if built on existing data contracts.

  **Parallelization**: Can Parallel: NO | Wave 3 | Blocks: 7, 8 | Blocked By: 2, 4

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:165` - Approved project-detail experience.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:183` - Artwork sequence, captions, and project navigation requirements.
  - API/Type: `src/lib/services/ProjectService.ts:36` - Resolve project by slug.
  - API/Type: `src/lib/services/ArtworkService.ts:36` - Existing artwork read method by project id.
  - Pattern: `src/app/(admin)/artworks/page.tsx:270` - Existing artwork metadata display shows the DTO fields already available.

  **Acceptance Criteria** (agent-executable only):
  - [ ] `/exhibition/[slug]` renders the selected published project with ordered artwork sections and caption metadata.
  - [ ] Missing or unpublished slugs return the framework 404 response.
  - [ ] The page includes deterministic selectors such as `data-testid="project-detail-title"`, `data-testid="artwork-viewer"`, `data-testid="artwork-caption"`, and `data-testid="project-nav"`.
  - [ ] Focused tests cover slug resolution, 404 behavior, artwork ordering, and previous/next project mapping.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Project detail shows ordered artworks and navigation
    Tool: Playwright
    Steps: Seed at least two published projects with ordered artworks; open `/exhibition/blue-room`; verify `[data-testid="project-detail-title"]`, count `[data-testid="artwork-viewer"]`, and inspect `[data-testid="project-nav"]`.
    Expected: The page shows artworks in stored order and offers next/previous project navigation.
    Evidence: .sisyphus/evidence/task-5-project-detail.png

  Scenario: Missing slug returns not found
    Tool: Playwright
    Steps: Open `/exhibition/does-not-exist`; verify the Next.js not-found UI or custom 404 selector.
    Expected: The route returns a not-found experience instead of broken rendering or silent redirect.
    Evidence: .sisyphus/evidence/task-5-project-detail-404.png
  ```

  **Commit**: YES | Message: `feat(exhibition): add project detail gallery route` | Files: `src/app/(public)/exhibition/[slug]/page.tsx`, `src/components/public/gallery/ArtworkViewer.tsx`, `src/components/public/gallery/ArtworkCaption.tsx`, `src/components/public/gallery/ProjectNav.tsx`, related tests

- [x] 6. Implement the artist page at `/about`

  **What to do**: Build the public artist page using the existing `ArtistService` data contract. Render artist image, biography, education, exhibitions, awards, and contact links in an editorial layout with clear empty-state handling for partially filled profile data.
  **Must NOT do**: Do not duplicate profile validation logic on the public page. Do not require every field to be present before the page can render.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: typography and editorial layout lead this slice.
  - Skills: [`frontend-ui-ux`] - why needed: the page must read like a curated artist profile, not an admin dump.
  - Omitted: [`systematic-debugging`] - why not needed: the core work is presentation built on existing contracts.

  **Parallelization**: Can Parallel: YES | Wave 2 | Blocks: 7, 8 | Blocked By: 2

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:191` - Approved `/about` structure and tone.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:208` - Editorial tone requirement.
  - API/Type: `src/lib/services/ArtistService.ts:47` - Existing read contract for the artist profile.
  - Pattern: `src/app/(admin)/profile/page.tsx:21` - Current admin page shows how profile data is fetched.
  - Pattern: `src/components/admin/ProfileForm.tsx:280` - Existing profile fields define what data the public page should be prepared to render.

  **Acceptance Criteria** (agent-executable only):
  - [ ] `/about` exists and renders profile image, bio, education, exhibitions, awards, and contact links when data exists.
  - [ ] Empty or partial profile data degrades gracefully with section-level omissions or placeholders rather than page failure.
  - [ ] The page includes deterministic selectors such as `data-testid="about-hero"`, `data-testid="about-bio"`, and `data-testid="about-contacts"`.
  - [ ] Focused tests cover full-profile and partial-profile rendering cases.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Full artist profile renders editorial layout
    Tool: Playwright
    Steps: Seed a complete artist profile; open `/about`; verify `[data-testid="about-hero"]`, `[data-testid="about-bio"]`, and `[data-testid="about-contacts"]`.
    Expected: The page renders artist image, biography, experience lists, and contact links in a readable editorial layout.
    Evidence: .sisyphus/evidence/task-6-about-happy.png

  Scenario: Partial artist profile still renders
    Tool: Playwright
    Steps: Seed a profile with only `name` and `bio`; open `/about`; verify the page loads without missing-field crashes.
    Expected: Optional sections are omitted or replaced with a graceful placeholder while the page remains usable.
    Evidence: .sisyphus/evidence/task-6-about-partial.png
  ```

  **Commit**: YES | Message: `feat(about): add public artist profile page` | Files: `src/app/(public)/about/page.tsx`, `src/components/public/about/ArtistProfile.tsx`, related tests

- [x] 7. Add the motion layer with reduced-motion fallbacks

  **What to do**: Introduce the shared motion infrastructure for the public experience: Lenis-powered smooth scrolling, GSAP ScrollTrigger orchestration, and reusable animation hooks/components that attach to the already-built public markup. Add reduced-motion handling so content remains fully usable when motion is disabled.
  **Must NOT do**: Do not make content visibility depend on JavaScript timing alone. Do not wire GSAP directly into every page without a shared pattern. Do not ship motion that breaks keyboard scrolling or browser history behavior.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: interaction design plus implementation discipline.
  - Skills: [`frontend-ui-ux`] - why needed: animations must feel purposeful rather than decorative.
  - Omitted: [`systematic-debugging`] - why not needed: this is feature integration unless runtime regressions appear.

  **Parallelization**: Can Parallel: NO | Wave 3 | Blocks: 8, 9 | Blocked By: 2, 3, 4, 5, 6

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:227` - Approved animation spec.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:234` - Lenis tuning target.
  - Pattern: `package.json:12` - `gsap`, `@gsap/react`, and `lenis` are already installed; reuse them.
  - Pattern: `src/app/layout.tsx:20` - Existing root layout boundary is the stable integration point for shared public scroll infrastructure.
  - Pattern: `src/app/page.tsx:1` - Current home route placeholder shows where public route replacement begins before motion is layered in.
  - Pattern: `src/app/globals.css:3` - Shared tokens already exist here and should host motion-safe global hooks or class contracts.

  **Acceptance Criteria** (agent-executable only):
  - [ ] Shared motion infrastructure exists and is reused across public pages.
  - [ ] Public pages remain readable with JavaScript enabled but motion preference set to reduced.
  - [ ] Focused tests cover reduced-motion branching and shared animation-hook behavior where practical.
  - [ ] Browser smoke confirms no major scroll lock, layout jump, or hidden-content regression.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Motion-enhanced public pages scroll correctly
    Tool: Playwright
    Steps: Open `/`, `/exhibition`, and `/about`; scroll through each route; verify content sections with the planned `data-testid` selectors become visible and stay readable.
    Expected: Smooth scrolling and reveal animations work without hiding content or trapping scroll.
    Evidence: .sisyphus/evidence/task-7-motion-happy.mp4

  Scenario: Reduced-motion fallback disables heavy animation
    Tool: Playwright
    Steps: Emulate `prefers-reduced-motion: reduce`; open `/`; verify the hero and project preview selectors appear without delayed/complex animation dependencies.
    Expected: Content is immediately available and usable with reduced motion.
    Evidence: .sisyphus/evidence/task-7-motion-reduced.png
  ```

  **Commit**: YES | Message: `feat(motion): add gsap and lenis public animation layer` | Files: `src/components/public/layout/SmoothScroll.tsx`, `src/hooks/useScrollAnimation.ts`, public page/component updates, related tests

- [x] 8. Add WebGL shader infrastructure and selective public integration

  **What to do**: Build the minimal shader infrastructure required for the approved experience and integrate it selectively into the public pages only after the static/motion content is stable. Prioritize hover, reveal, and transition effects that can fail gracefully. Provide a no-WebGL fallback path and a reduced-quality path for weaker environments.
  **Must NOT do**: Do not make routing, reading captions, or basic image rendering depend on WebGL. Do not add more simultaneous canvases than needed for visible elements. Do not implement every speculative shader variation from the design doc if a smaller approved subset meets the acceptance criteria.

  **Recommended Agent Profile**:
  - Category: `visual-engineering` - Reason: advanced UI engineering with rendering/fallback concerns.
  - Skills: [`frontend-ui-ux`] - why needed: the visual effect quality matters; [`playwright`] - why needed: browser-based verification is mandatory for UI/rendering behavior.
  - Omitted: [`systematic-debugging`] - why not needed: unless shader runtime bugs emerge during execution.

  **Parallelization**: Can Parallel: NO | Wave 4 | Blocks: 9 | Blocked By: 3, 4, 5, 6, 7

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:215` - Approved shader effect matrix.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:237` - Performance constraints for shader usage.
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-implementation.md:1010` - Original intended shader-infra split between infrastructure and integration.
  - Pattern: `next.config.ts` - GLSL/raw-loader support already exists and should be reused.
  - Pattern: `package.json:12` - Existing dependency footprint should remain lean; avoid extra rendering frameworks unless required.

  **Acceptance Criteria** (agent-executable only):
  - [ ] Shared shader infrastructure exists under `src/components/public/webgl/` with at least the approved minimal effect set needed for launch.
  - [ ] Public pages still render content when WebGL is unavailable or disabled.
  - [ ] Browser QA confirms at least one hover/reveal effect and one transition/grain/noise effect operate on supported devices.
  - [ ] Focused tests or runtime assertions cover the no-WebGL fallback path.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: WebGL enhancements render on supported browser
    Tool: Playwright
    Steps: Open `/`; hover a project preview card; navigate to `/exhibition/blue-room`; capture the relevant shader-enhanced elements.
    Expected: The selected hover/reveal effect is visible without breaking layout or navigation.
    Evidence: .sisyphus/evidence/task-8-webgl-happy.mp4

  Scenario: WebGL fallback preserves content access
    Tool: Playwright
    Steps: Launch browser with WebGL disabled or use a fallback flag; open `/` and `/exhibition/blue-room`; verify core selectors remain present.
    Expected: Images, captions, and navigation render without shader effects and without crashing the route.
    Evidence: .sisyphus/evidence/task-8-webgl-fallback.png
  ```

  **Commit**: YES | Message: `feat(webgl): integrate resilient shader effects into public routes` | Files: `src/components/public/webgl/*`, selected public layout/gallery components, related tests

- [x] 9. Finalize local-only runtime policy and optional `jhserver` deployment notes

  **What to do**: Remove the assumption that this project needs general CI/CD deployment automation right now. Instead, finish the repo-owned runtime policy for local-only usage: document and, if needed, implement defaults that keep dev usage on `localhost`/`127.0.0.1`, avoid recommending general external-IP access, and capture a minimal optional deployment note for the single remote host `jhserver` (`168.107.25.12`) without turning that note into an active pipeline requirement.
  **Must NOT do**: Do not add Jenkins, GitHub Actions, or any always-on deployment pipeline as part of this task. Do not hardcode secrets or SSH keys. Do not expose dev instructions that normalize network-wide access when `localhost` is the stated default.

  **Recommended Agent Profile**:
  - Category: `unspecified-high` - Reason: runtime policy, local server behavior, and optional remote-host notes still span multiple subsystems.
  - Skills: [`systematic-debugging`] - why needed: host binding and runtime behavior can fail in environment-specific ways.
  - Omitted: [`frontend-ui-ux`] - why not needed: this is runtime/docs policy work.

  **Parallelization**: Can Parallel: NO | Wave 4 | Blocks: final verification | Blocked By: 1, 7, 8

  **References** (executor has NO interview context - be exhaustive):
  - Pattern: `docs/plans/2026-03-14-nakyung-museum-design.md:23` - Original deployment target exists historically, but user intent now narrows active deployment assumptions.
  - Pattern: `.sisyphus/notepads/replan-validate-nakyung-museum/decisions.md:2` - Current worktree/runtime decisions already favor the local workspace.
  - Pattern: `package.json:5` - Verification commands remain the ground truth even without CI automation.
  - Pattern: `docker-compose.yml` - Existing production service contract may still inform optional future remote notes.
  - Pattern: `docker-compose.dev.yml` - Local runtime remains the primary verified environment.

  **Acceptance Criteria** (agent-executable only):
  - [ ] Repo-safe docs/config make `localhost` or `127.0.0.1` the explicit default for local verification guidance.
  - [ ] No task output encourages or requires general external-IP dev access.
  - [ ] No secrets are committed; any remote-host note references only repo-safe host metadata and environment-variable-based secrets.
  - [ ] If remote deployment notes are kept, they mention only the single host `jhserver` as an optional later target, not an active pipeline requirement.

  **QA Scenarios** (MANDATORY - task incomplete without these):
  ```
  Scenario: Local runtime guidance stays localhost-only
    Tool: Bash
    Steps: Review repo-safe docs/config for runtime guidance; run `npm test`, `npm run lint`, and `npm run build`; confirm any documented verification URL uses `localhost`/`127.0.0.1`.
    Expected: Local verification commands pass and the documented/browser target remains localhost-scoped.
    Evidence: .sisyphus/evidence/task-9-local-policy.txt

  Scenario: Optional remote-host note remains narrow and safe
    Tool: Bash
    Steps: Review any deployment/runtime note plus env example files; confirm no committed secrets or SSH key material appear, and any remote-host note is limited to `jhserver` metadata only.
    Expected: No production secrets appear in tracked files; optional remote guidance remains narrow and repo-safe.
    Evidence: .sisyphus/evidence/task-9-jhserver-safety.txt
  ```

  **Commit**: YES | Message: `docs(runtime): align local-only policy and optional jhserver notes` | Files: repo-safe docs/examples/config touched by the policy update

## Final Verification Wave (4 parallel agents, ALL must APPROVE)
- [x] F1. Plan Compliance Audit - oracle
- [x] F2. Code Quality Review - unspecified-high
- [x] F3. Real Manual QA - unspecified-high (+ playwright if UI)
- [x] F4. Scope Fidelity Check - deep

## Commit Strategy
- Keep commits atomic by user-visible slice and matching test coverage.
- Preserve completed work from Tasks 1-8; only commit new public/runtime/policy slices.
- Preferred sequence: `test(runtime)` -> `feat(public-shell)` -> `feat(home)` -> `feat(exhibition-index)` -> `feat(about)` -> `feat(exhibition-detail)` -> `feat(motion)` -> `feat(webgl)` -> `docs(runtime)` -> `release(local-museum)`.

## Success Criteria
- The refreshed plan matches repository truth, not stale handoff assumptions.
- Remaining work is decision-complete and executable without further architecture choices.
- Each remaining slice has exact verification commands and browser scenarios.
- Final delivery preserves current admin capabilities while adding the approved public museum experience.
