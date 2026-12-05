# LinuxAdmin

Hands-on Linux administration labs for **DTE Karnataka 25CS41I**, running in a real Debian terminal inside the browser.

**Live site:** <https://dilipkumarkv.github.io/LinuxAdmin/>

The site is a static Svelte app deployed to GitHub Pages. There is no backend, no account system, and no AI service. The terminal is a real Debian user-mode Linux environment provided by [CheerpX](https://cheerpx.io/), and progress is stored locally in the browser.

---

## What is included

- **13 weeks, 52 labs** mapped to the 25CS41I syllabus units.
- **21 terminal labs** that run commands in the in-browser Debian VM.
- **31 design labs** for infrastructure or kernel features the browser VM cannot run. These ask you to write a plan, analysis, or configuration to a file, and the checker validates that file. Each design lab explains why it is a design lab.
- **Automatic checks** that run inside the VM (`shell`, `file-exists`, and `file-content` checks).
- **Command references** bundled at build time and rendered from Markdown.
- **Progress tracking** in IndexedDB, with JSON export and import.
- **English-only interface.** Technical terms stay in English.
- **A strict Content-Security-Policy** and cross-origin isolation headers added by the service worker.
- **Markdown sanitisation** with DOMPurify before anything is rendered as HTML.
- **Polished dark UI** themed after a cyber-terminal look: faint accent-tinted grid backdrop, near-black surfaces, selectable accent colors (emerald/fuchsia/amber/sky, matching the shell themes of the author's CMD terminal app) that also recolor the xterm prompt/cursor, a glowing blinking logo caret, a terminal status strip, bold-white command echo with block cursor, a CMD-style bottom lab switcher with glowing active tab, progress rings, XP/streak chips, and optional pass/fail effects (animations, sound, and confetti are off by default and respect reduced-motion). `Ctrl+Enter` runs the current lab check.

### Not included

The previous documentation claimed several features that were not implemented. These are **not** part of the project:

- No AI assistant, AI proxy, or API keys.
- No teacher dashboard in the deployed app.
- No offline/PWA mode. The app has a manifest, but the VM disk and the app itself need network access.
- No Kannada localisation.
- No backend database or remote progress sync.

---

## Quick start

### Students

1. Open <https://dilipkumarkv.github.io/LinuxAdmin/>.
2. Pick a week from the header, then pick a lab from the sidebar or the Lab 1-4 tabs.
3. Read the lab type badge:
   - **Terminal lab** - run the commands in the terminal.
   - **Design lab** - write the requested plan/configuration to the file named in the instructions.
4. Click **Check Solution** (or press `Ctrl+Enter`). The check runs inside the VM.
5. Use the download/upload buttons in the header to export or restore progress.

The first VM boot downloads the Debian root filesystem and can take a while. Keep the tab open until the terminal reports that the VM is ready.

### Local development

Requirements: Node.js 18 or newer, a modern browser, and an internet connection for the CheerpX runtime and disk image.

```bash
git clone https://github.com/Dilipkumarkv/LinuxAdmin.git
cd LinuxAdmin
npm install
npm run dev
```

Open <http://localhost:5173/LinuxAdmin/>. The Vite dev server sends the COOP/COEP headers CheerpX needs, so there is no service-worker reload in development. On GitHub Pages the same headers are added by `public/coi-serviceworker.js`, which reloads the page once on the first visit.

Useful commands:

```bash
npm run check       # svelte-check: TypeScript and Svelte diagnostics
npm run task:compile # validate the course map, tasks, and references
npm run build       # validation + production build into dist/
npm run preview     # serve dist/ at http://localhost:4173/LinuxAdmin/
```

`npm run build` runs `scripts/compile-tasks.js` first. The build fails if:

- a task listed in `src/lib/courses.ts` has no JSON file,
- a task file is not listed in `src/lib/courses.ts`,
- a task's `courseId` does not match the course that lists it,
- a reference points to a missing Markdown file,
- a design lab has no `labNote`,
- a task still contains an AI field, or
- the 13 weeks / 4 labs-per-week structure is broken.

---

## Curriculum

| Week | Course | Labs | Terminal | Design | Course outcomes |
|------|--------|------|----------|--------|-----------------|
| 1 | Introduction to Operating Systems | 4 | 3 | 1 | CO1, CO5 |
| 2 | Kernel and Shell | 4 | 3 | 1 | CO1, CO2, CO5 |
| 3 | Linux File System and Hierarchy | 4 | 3 | 1 | CO1, CO3 |
| 4 | User and Group Management | 4 | 2 | 2 | CO1, CO3 |
| 5 | Process Management | 4 | 2 | 2 | CO1, CO5 |
| 6 | Job Scheduling and IPC | 4 | 1 | 3 | CO2, CO5 |
| 7 | Resource Management | 4 | 3 | 1 | CO1, CO5 |
| 8 | Storage and Disk Management | 4 | 0 | 4 | CO1, CO3, CO4, CO5 |
| 9 | Package Management | 4 | 1 | 3 | CO1, CO3 |
| 10 | Networking and Security | 4 | 0 | 4 | CO3, CO5 |
| 11 | Linux Server Administration | 4 | 0 | 4 | CO3, CO4 |
| 12 | Remote Server Access and Backup Strategies | 4 | 1 | 3 | CO2, CO3 |
| 13 | Server Monitoring and Performance Optimization | 4 | 2 | 2 | CO3, CO5 |

**Total: 52 labs (21 terminal, 31 design).**

The syllabus course outcomes are:

| Code | Outcome |
|------|---------|
| CO1 | Install, configure, and manage Linux OS in both virtualized and physical environments |
| CO2 | Administer system resources and automate tasks using shell scripting and job scheduling |
| CO3 | Secure and harden Linux systems by implementing firewall rules, access controls, and monitoring tools |
| CO4 | Set up and manage Linux server infrastructure, including web, database, and file servers |
| CO5 | Troubleshoot and optimize Linux systems to ensure performance, reliability, and security |

---

## How the terminal works

`src/lib/webvm.ts` initialises CheerpX with:

- a cloud disk image (`wss://disks.webvm.io/debian_large_20230522_5044875331.ext2`),
- an IndexedDB overlay (`linuxadmin-rootfs-v1`) that keeps local changes,
- `/dev` and `/proc` mounts.

Commands run as root because every lab works in `/root`, and the VM is sandboxed inside the browser tab. Commands are serialised because CheerpX exposes one console stream. Terminal commands have a 30-second deadline; check scripts have a 15-second deadline. When available, the VM's own `timeout` binary enforces the deadline inside Linux as well.

The terminal is a custom line editor on top of xterm.js. It supports:

- command history with Up/Down,
- Left/Right/Home/End editing,
- Backspace and Delete,
- Ctrl+A/E/U/K/W line editing,
- Ctrl+L to clear the screen,
- Ctrl+C to cancel the current line or a pending multi-line block,
- multi-line shell input with `>` continuations for heredocs, `if`/`fi`, `for`/`done`, and backslash continuations,
- single-line paste at the cursor, and multi-line paste executed as one shell script,
- type-ahead while a command is running, restored at the next prompt.

It is **not** a full readline implementation: tab completion covers command names only, and there is no job control (`fg`, `bg`, `jobs`). If a command is already running, Ctrl+C clears pending type-ahead; the command itself is stopped by the timeout. Background jobs do not survive between separate terminal commands in this VM, so process labs that need a PID start, inspect, and kill inside one command. Multi-line paste is executed immediately as one script rather than inserted for editing.

When a lab is opened, its `initialState.files` are written into the VM again. Edits to those seeded files are overwritten on the next visit; other files persist in the IndexedDB overlay. If the VM filesystem is damaged or full, **Reset VM** in the terminal header clears the overlay on the next reload. Lab progress is stored in a separate database and is not deleted.

### What the VM can and cannot do

CheerpX is a user-mode Linux environment. It gives you a real Debian userland, filesystem, processes, and common coreutils, but it does **not** provide:

- systemd or service management,
- kernel module loading or `/proc/modules`,
- `/proc/vmstat`, `/proc/net/dev`, `/proc/net/route`, or a netlink socket,
- real block devices, LVM, or RAID,
- a real network stack for `ping`/`apt` against the internet,
- firewalls, VPNs, web servers, database servers, or SSH daemons,
- auditd, SELinux, or AppArmor enforcement,
- working `nice`/`renice` priority changes or cross-process FIFO transfers,
- reliable `kill` from a later terminal command (signals work inside one shell command).

`hostname` also prints nothing; use `/etc/hostname`. `du` reports `0` for virtual directories. Labs covering those limits are design labs. They are labelled and checked honestly instead of pretending a daemon is running.

---

## Content format

Tasks live in `content/tasks/task_XXX.json`. References live in `content/references/<slug>.md`. Both are bundled by Vite at build time, so they work under the `/LinuxAdmin/` base path without runtime fetches.

A task looks like this:

```json
{
  "id": "task_001",
  "courseId": "os-intro",
  "title": "Orientation: Who and Where Are You?",
  "labType": "terminal",
  "difficulty": "EASY",
  "estimatedMinutes": 5,
  "description": "...",
  "instructions": ["Run whoami.", "Write the answer to /root/answer.txt."],
  "references": [{ "title": "whoami", "url": "/ref/whoami" }],
  "skills": ["whoami", "pwd", "/etc/hostname"],
  "initialState": {
    "files": { "/root/start.txt": "..." },
    "commands": []
  },
  "check": {
    "type": "shell",
    "script": "test -f /root/answer.txt && echo PASS || echo FAIL",
    "successMessage": "...",
    "failureMessage": "..."
  },
  "hints": ["..."],
  "examQuestion": {
    "marks": 2,
    "question": "...",
    "modelAnswer": "..."
  }
}
```

Rules enforced by `npm run task:compile`:

- `id` must match the file name and be listed exactly once in `src/lib/courses.ts`.
- `courseId` must match the course that lists the task.
- `labType` must be `terminal` or `design`.
- Design labs must include a `labNote` explaining the limitation.
- References must use `/ref/<slug>` and resolve to `content/references/<slug>.md`.
- Shell checks must print `PASS` on success and `FAIL` on failure.
- AI fields are rejected.

To add a lab:

1. Create `content/tasks/task_XXX.json`.
2. Add its ID to the correct course in `src/lib/courses.ts`.
3. Add or reuse reference files under `content/references/`.
4. Run `npm run task:compile` and `npm run check`.
5. Run `npm run build` and test the lab in the browser.

---

## Project structure

```text
LinuxAdmin/
├── .github/workflows/deploy.yml     # GitHub Pages build and deploy
├── content/
│   ├── tasks/                       # 52 task JSON files
│   └── references/                  # Markdown command references
├── public/
│   ├── coi-serviceworker.js         # COOP/COEP, CSP, security headers
│   ├── sw.js                        # one-time stale-PWA cache cleanup
│   ├── favicon.svg
│   ├── icon-192.png
│   └── manifest.webmanifest
├── scripts/
│   └── compile-tasks.js             # build-time content validation
├── src/
│   ├── App.svelte                   # shell, course/task selection, progress I/O
│   ├── main.ts                      # bootstrap and isolation worker registration
│   ├── app.css                      # design tokens and base styles
│   ├── components/
│   │   ├── Terminal.svelte          # xterm.js + CheerpX line editor
│   │   ├── TaskPanel.svelte         # instructions, checks, hints, exam question
│   │   ├── ReferencePanel.svelte    # bundled Markdown references
│   │   ├── ProgressSidebar.svelte   # week/lab navigation, rings, completion state
│   │   └── SettingsModal.svelte     # accent, effects, reset controls
│   └── lib/
│       ├── checker.ts               # VM-side check runner
│       ├── content.ts               # build-time task/reference imports
│       ├── courses.ts               # 13-week course map and types
│       ├── db.ts                    # Dexie progress/history/settings
│       ├── fx.ts                    # optional confetti/sound effects
│       ├── gamify.ts                # local XP, level, and streak derivation
│       ├── i18n.ts                  # English strings
│       ├── markdown.ts              # marked + DOMPurify rendering
│       ├── ui.ts                    # persisted UI settings store
│       └── webvm.ts                 # CheerpX lifecycle and command execution
├── index.html
├── package.json
├── vite.config.ts
├── tsconfig.json
└── LICENSE
```

---

## Deployment

The repository deploys `main` with `.github/workflows/deploy.yml`:

1. `npm ci`
2. `npm run build` (runs content validation)
3. upload `dist/`
4. deploy with GitHub Pages

In the GitHub repository settings, **Settings -> Pages -> Build and deployment -> Source** must be **GitHub Actions**. A legacy branch deployment will serve the repository root instead of the built site and produce a blank page.

The Vite `base` is `/LinuxAdmin/` because the site is served from a project page. If you fork the repository under a different name, change `base` in `vite.config.ts` and the live URL in this README.

### Local preview

```bash
npm run build
npm run preview
```

Open <http://localhost:4173/LinuxAdmin/>. The preview server also sends COOP/COEP, so CheerpX can start without the service-worker reload. That also means `npm run preview` does not exercise `coi-serviceworker.js` or the CSP; verify those on the deployed site or a static server that serves `dist/` under `/LinuxAdmin/` without adding headers.

### Why the service worker exists

GitHub Pages cannot set custom response headers. `public/coi-serviceworker.js` re-issues same-origin responses with:

- `Cross-Origin-Opener-Policy: same-origin`
- `Cross-Origin-Embedder-Policy: require-corp`
- `Cross-Origin-Resource-Policy: cross-origin`
- `X-Content-Type-Options: nosniff`
- a Content-Security-Policy on HTML responses
- a Referrer-Policy and Permissions-Policy on HTML responses

CheerpX needs `SharedArrayBuffer`, which browsers only expose in a cross-origin-isolated page. The page reloads once after the worker takes control. `public/sw.js` is a small migration worker that clears caches left by an older PWA build; it is replaced by the COI worker at the same scope.

The CSP allowlists:

- the app itself,
- CheerpX's runtime at `https://cxrtnc.leaningtech.com`,
- the disk endpoint at `https://disks.webvm.io` and `wss://disks.webvm.io`,
- `blob:` workers and `data:` images.

If CheerpX changes its endpoints, update the CSP in `public/coi-serviceworker.js`; otherwise the VM will fail to start with a CSP violation in the browser console.

---

## Privacy and security

- Progress, terminal history, and settings are stored in the browser's IndexedDB. They are not uploaded anywhere.
- Export produces a JSON file that you control. Import reads a local JSON file.
- Task and reference content is bundled into the app. There are no runtime content fetches.
- Markdown is sanitised with DOMPurify before rendering. Raw HTML from content files is not trusted.
- The app has no API keys, no AI proxy, and no server-side secrets.
- The terminal runs arbitrary shell commands inside the browser VM only. It has no access to the host filesystem or the host network.

---

## Known limitations

- The first boot is slow and needs a stable connection. The VM root filesystem is downloaded from CheerpX's cloud disk.
- The VM has no external network, so `apt`, `ping`, and similar commands are not reliable. Package install/upgrade labs are design labs; the package inventory lab uses `dpkg -l` only.
- `systemctl`, `service`, and daemon management do not work.
- Some utilities may be missing from the CheerpX image. If a terminal lab fails because a command is unavailable, open an issue with the command and the lab ID.
- The custom line editor is intentionally small. It does not implement job control or full readline behaviour.
- The browser must support WebAssembly, SharedArrayBuffer, service workers, and IndexedDB. Very old browsers are not supported.

---

## Contributing

1. Fork the repository and create a branch.
2. Add or edit a task/reference.
3. Keep terminal labs runnable in CheerpX; if a topic needs systemd, block devices, daemons, or privileged networking, make it a design lab with a `labNote`.
4. Run `npm run task:compile`, `npm run check`, and `npm run build`.
5. Test the changed lab at the `/LinuxAdmin/` base path.
6. Open a pull request.

Please do not add AI integrations, backend services, or claims that the browser VM provides features it cannot.

---

## Acknowledgements

- [CheerpX](https://cheerpx.io/) by Leaning Technologies for the in-browser Linux runtime.
- [xterm.js](https://xtermjs.org/) for the terminal frontend.
- [Svelte](https://svelte.dev/), [Vite](https://vitejs.dev/), [Dexie.js](https://dexie.org/), [marked](https://marked.js.org/), and [DOMPurify](https://github.com/cure53/DOMPurify).
- DTE Karnataka for the 25CS41I syllabus.

---

## License

MIT. See [LICENSE](LICENSE).
