HANDOFF CONTEXT
===============

USER REQUESTS (AS-IS)
---------------------
- 한국말로 질문하고 응답하라
- 슈퍼파워가 자꾸 워크트리에 별도 격리 후 작업하도록 시키는데 워크트리 쓰지않고 워크스페이스에 직접 바로 작업하도록 하자.
- 워크트리에서 작업중이던 내용을 해당 워크스페이스로 옮기고 문서를 파악하고 다음 작업을 진행하
- 2번. 정리 후 Phase 1 진행
- 이어서 다음 작업을 진행하
- 현재까지 작업된 내용을 문서화해서 정리하고 마무리해라 다음날에 할거

GOAL
----
Continue from the current root workspace by moving past completed Phase 2 Task 6 and starting Task 7 or the remaining Docker/DB runtime checks, depending on environment readiness.

WORK COMPLETED
--------------
- I moved the existing Next.js scaffold from the old worktree into the root workspace and made the root workspace the only active working directory.
- I removed the obsolete worktree directory and kept the feature/nakyung-museum branch reference as a safety fallback.
- I implemented Phase 1 bootstrap/infrastructure in the root workspace, including package/config files, Docker-related files, and the initial Next.js app shell.
- I implemented the Phase 1 data layer in drizzle.config.ts, src/lib/db/client.ts, src/lib/db/schema.ts, and generated the first migration under drizzle/.
- I implemented the repository/service layer under src/lib/repositories, src/lib/services, and src/types.
- I implemented auth foundations in src/lib/auth/config.ts, src/app/api/auth/[...nextauth]/route.ts, src/app/(admin)/layout.tsx, and scripts/seed-admin.ts.
- I started Phase 2 Task 6 by adding a Vitest test runner and backend-first TDD coverage for project CRUD.
- I implemented Task 6 backend helpers and routes in src/lib/projects/projectAdmin.ts, src/app/api/projects/route.ts, src/app/api/projects/[id]/route.ts, and src/app/api/projects/reorder/route.ts.
- I added backend tests in tests/projects.validation.test.ts and tests/projects.routes.test.ts and fixed the test typing issues so LSP diagnostics are clean on those files.
- I finished the remaining Task 6 admin UI by adding src/components/admin/projectUi.ts, src/components/admin/ProjectForm.tsx, src/app/(admin)/projects/new/page.tsx, src/app/(admin)/projects/[id]/edit/page.tsx, src/app/(admin)/projects/page.tsx, and src/app/(admin)/dashboard/page.tsx.
- I added UI helper TDD coverage in tests/projects.ui.test.ts for form defaults, slug sync behavior, and reorder behavior.

CURRENT STATE
-------------
- The codebase now has working auth route foundations, project CRUD API routes, shared project validation/slug helpers, and the full Phase 2 Task 6 admin UI.
- The Task 6 admin UI is implemented in src/components/admin/ProjectForm.tsx, src/components/admin/projectUi.ts, src/app/(admin)/projects/new/page.tsx, src/app/(admin)/projects/[id]/edit/page.tsx, src/app/(admin)/projects/page.tsx, and src/app/(admin)/dashboard/page.tsx.
- Verification completed successfully on the latest state:
  - npm test -- tests/projects.validation.test.ts tests/projects.routes.test.ts tests/projects.ui.test.ts
  - npm run lint
  - npm run build
- npm run build currently succeeds and includes dynamic routes for /api/auth/[...nextauth], /api/projects, /api/projects/[id], /api/projects/reorder, /dashboard, /projects, /projects/new, and /projects/[id]/edit.
- The workspace is still uncommitted on main. git status currently shows the root bootstrap, DB/auth layers, tests, and Task 6 backend files as local changes.
- Docker-based verification is still pending because docker is not available in this WSL distro, so docker compose validation and actual DB startup were not completed here.

PENDING TASKS
-------------
- Run the environment-dependent checks once Docker is available:
  - docker compose -f docker-compose.dev.yml up -d
  - npx drizzle-kit push
  - npx tsx scripts/seed-admin.ts (or equivalent script execution once tsx is added/available)
- Decide the next product step after Task 6. The plan says Task 7 is artwork upload and CRUD.
- If continuing immediately, the next logical implementation wave is:
  - src/app/(admin)/artworks/page.tsx
  - src/app/(admin)/artworks/[id]/edit/page.tsx
  - src/app/api/artworks/route.ts
  - src/app/api/artworks/[id]/route.ts
  - src/app/api/upload/route.ts
  - src/components/admin/ArtworkUploader.tsx

KEY FILES
---------
- docs/plans/2026-03-14-nakyung-museum-implementation.md - Source-of-truth implementation plan with Task 6 requirements
- docs/plans/2026-03-14-nakyung-museum-handoff.md - This continuation summary
- package.json - Current scripts and dependency list, including Vitest
- src/lib/projects/projectAdmin.ts - Shared Task 6 project validation and slug logic
- src/components/admin/ProjectForm.tsx - Task 6 shared admin project editor form
- src/components/admin/projectUi.ts - Task 6 UI helper logic covered by tests
- src/app/(admin)/projects/page.tsx - Project list, publish toggle, delete, and reorder UI
- src/app/api/projects/route.ts - Authenticated list/create route
- src/app/api/projects/[id]/route.ts - Authenticated read/update/delete route
- src/app/api/projects/reorder/route.ts - Authenticated reorder route
- tests/projects.validation.test.ts - TDD coverage for project validation/slug rules
- tests/projects.routes.test.ts - TDD coverage for Task 6 backend route behavior
- tests/projects.ui.test.ts - TDD coverage for Task 6 UI helper behavior

IMPORTANT DECISIONS
-------------------
- I followed the user's preference to stop using extra worktrees and work directly in the root workspace.
- I kept the old feature branch reference but removed the worktree directory so there is still a fallback pointer without continuing split workspace work.
- I implemented Phase 2 Task 6 in backend-first order: test harness and API first, admin UI second. This keeps the UI work anchored to stable route contracts.
- I added the smallest practical test setup for this task: Vitest only, with node environment and focused Task 6 tests.
- I enforced auth inside the Task 6 API routes even though the admin layout already guards pages, so bypassing the page guard does not expose project CRUD endpoints.
- I used the current NextAuth v5 shared initializer pattern in src/lib/auth/config.ts and kept the sign-in flow on the default auth route for now instead of building a custom /login page yet.
- I kept the Task 6 admin UI as basic Tailwind and functional-first, matching the implementation plan instead of over-designing the CMS surface.

EXPLICIT CONSTRAINTS
--------------------
- 한국말로 질문하고 응답하라
- 슈퍼파워가 자꾸 워크트리에 별도 격리 후 작업하도록 시키는데 워크트리 쓰지않고 워크스페이스에 직접 바로 작업하도록 하자.

CONTEXT FOR CONTINUATION
------------------------
- Task 6 is complete in code and verification. Do not restart that work unless a bug is found.
- Use the existing Task 6 routes instead of inventing parallel server actions or extra endpoints.
- Reuse src/lib/projects/projectAdmin.ts for slug and validation behavior so the form and API stay consistent.
- Keep the admin UI functional-first and basic. The plan explicitly says the admin UI can stay basic Tailwind.
- Before claiming the next batch is done, re-run at minimum npm test -- tests/projects.validation.test.ts tests/projects.routes.test.ts tests/projects.ui.test.ts, npm run lint, and npm run build.
- If Docker becomes available, finish the previously blocked runtime checks before moving much deeper into CMS work.
