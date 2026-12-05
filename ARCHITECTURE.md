# Architecture

LinuxAdmin is a static Svelte 4 application. Everything except the CheerpX runtime and disk image is served from GitHub Pages.

```text
Browser
├── Svelte app (HTML, CSS, JS from GitHub Pages)
│   ├── Task and reference content bundled by Vite
│   ├── Dexie / IndexedDB for progress, history, settings
│   └── xterm.js terminal
├── COI service worker
│   ├── COOP/COEP/CORP headers
│   ├── CSP and security headers on HTML
│   └── stale-PWA cache cleanup handoff
└── CheerpX (loaded from cxrtnc.leaningtech.com)
    ├── Debian user-mode Linux
    ├── CloudDevice root filesystem (wss://disks.webvm.io)
    ├── IDBDevice overlay (IndexedDB)
    └── /dev and /proc mounts
```

There is no application server, API route, authentication service, database server, or AI proxy.

## Runtime flow

1. `index.html` loads `src/main.ts`.
2. `main.ts` registers `public/coi-serviceworker.js` if the page is not already cross-origin isolated. The worker claims the page and injects COOP/COEP, so the page reloads once.
3. On the isolated page, `initializeVM()` loads CheerpX, creates the cloud disk and IndexedDB overlay, and mounts `/dev` and `/proc`.
4. `App.svelte` loads the saved course/task from IndexedDB, falling back to Week 1. `ui.ts` loads persisted UI settings and applies the selected accent/effects; `gamify.ts` derives XP/level/streak from progress records for the header chips.
5. `Terminal.svelte` renders xterm.js and implements the line editor, including history, editing keys, multi-line `>` continuation for heredocs and shell blocks, and paste handling. It calls `webvm.ts` to run commands.
6. When a task is opened, `Terminal.svelte` writes `initialState.files` and runs `initialState.commands` inside the VM.
7. `TaskPanel.svelte` runs `check` through `checker.ts`, records the result in Dexie, and keeps the student on the completed lab.
8. `ReferencePanel.svelte` resolves `/ref/<slug>` against the Markdown bundled by `content.ts`, strips front matter, sanitises with DOMPurify, and renders it.

## Content pipeline

`content/tasks/*.json` and `content/references/*.md` are imported by `src/lib/content.ts` with `import.meta.glob(..., { eager: true })` (references use `?raw`). They end up in the JavaScript bundle, so no runtime fetch and no base-path bug.

`scripts/compile-tasks.js` runs from `prebuild` and enforces the content invariants:

- exactly 13 weeks and 4 labs per week,
- every task ID listed in `src/lib/courses.ts` exists as a JSON file,
- every task JSON is listed exactly once,
- `courseId` matches the listing course,
- every reference resolves to a Markdown file,
- design labs have a `labNote`,
- shell checks print `PASS`/`FAIL`,
- AI fields are rejected.

The build fails before Vite runs if any invariant is broken.

## Module responsibilities

| Module | Responsibility |
|--------|----------------|
| `src/main.ts` | Mount the app, register the isolation worker, warm the VM |
| `src/App.svelte` | Course/task selection, layout, progress export/import |
| `src/components/Terminal.svelte` | xterm.js, line editing and multi-line input, task initialisation, command dispatch |
| `src/components/TaskPanel.svelte` | Instructions, clickable references, check button/result, hints, exam question |
| `src/components/ReferencePanel.svelte` | Bundled Markdown references, optional deep-open ref |
| `src/components/ProgressSidebar.svelte` | Week/lab navigation, progress rings, completion state |
| `src/components/SettingsModal.svelte` | Accent, effects, Reset VM/progress |
| `src/lib/webvm.ts` | CheerpX lifecycle, serialised command execution, timeouts, overlay reset |
| `src/lib/checker.ts` | `shell`, `file-exists`, and `file-content` checks |
| `src/lib/content.ts` | Build-time task/reference maps and `/ref/` resolution |
| `src/lib/courses.ts` | Course types, 13-week map, task IDs, outcomes |
| `src/lib/db.ts` | Dexie schema and progress/history/settings helpers |
| `src/lib/fx.ts` | Optional no-dependency confetti/sound effects |
| `src/lib/gamify.ts` | Local XP, level, and streak derived from progress |
| `src/lib/markdown.ts` | marked + DOMPurify rendering, front-matter stripping |
| `src/lib/ui.ts` | Persisted UI settings store and accent application (accent hexes mirror the CMD terminal app's shell themes) |
| `src/lib/i18n.ts` | English UI strings |

## Why CheerpX instead of WebVM

The project previously used WebVM/Alpine and a large local WASM payload. CheerpX provides a Debian userland through a cloud disk with an IndexedDB overlay, which is simpler to deploy on GitHub Pages. The trade-offs are:

- the first boot downloads the root filesystem,
- an internet connection is required,
- the VM is user-mode: no systemd, kernel modules, block devices, or privileged networking.

Those limits are why the curriculum includes design labs instead of pretending every server topic can run in the browser.

## Why the COI worker is required

CheerpX uses `SharedArrayBuffer`, which browsers only expose to cross-origin-isolated pages. GitHub Pages cannot set response headers, so the service worker re-issues same-origin responses with COOP/COEP. It also adds a CSP that allowlists the CheerpX runtime and disk endpoints.

Important consequences:

- If the worker fails to register, the terminal cannot start.
- If the CSP omits a CheerpX endpoint, the VM fails with a console CSP error.
- `public/sw.js` exists only to clean caches from an older PWA deployment at the same scope. It is replaced by the COI worker.

## Data and privacy

- Progress, terminal history, and settings live in IndexedDB (`LinuxAdminDB`).
- Export writes a JSON file locally.
- Import reads a local JSON file into IndexedDB.
- Nothing is sent to an application server.
- The terminal has no host filesystem access; commands run inside the browser VM.
- Markdown is sanitised before rendering.

## Deployment

`.github/workflows/deploy.yml` runs on pushes to `main`:

1. `npm ci`
2. `npm run build` (includes content validation)
3. upload `dist`
4. deploy with GitHub Pages

Pages must use **GitHub Actions** as the source. The Vite `base` is `/LinuxAdmin/`; change it if the repository is renamed.

## Testing

There is no browser-based end-to-end test suite. Before deploying:

```bash
npm run task:compile
npm run check
npm run build
npm run preview
```

Then verify manually at `http://localhost:4173/LinuxAdmin/`:

- the terminal reports the VM is ready,
- a simple command runs (`echo hello`),
- a heredoc runs across `>` continuation lines,
- a terminal lab's seeded files exist and its check passes,
- a design lab's check passes after writing the requested file,
- a reference opens and renders, including from a clickable reference chip,
- export/import works,
- Settings persists accent/effect choices, the selected accent also recolors the xterm prompt/cursor, `Ctrl+Enter` runs the check, and a passed check updates the XP/streak chips and progress rings,
- **Reset VM** removes files created in the VM but keeps lab progress.

`npm run preview` sends COOP/COEP itself, so it bypasses `coi-serviceworker.js` and its CSP. To exercise the deployed path, serve `dist/` under `/LinuxAdmin/` without those headers or test the GitHub Pages site, then check that `window.crossOriginIsolated` becomes `true` after the one-time reload and that the browser console shows no CSP violations.
