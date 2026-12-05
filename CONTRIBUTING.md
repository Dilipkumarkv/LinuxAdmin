# Contributing

Contributions are welcome, especially fixes that make labs work inside CheerpX and corrections to syllabus coverage.

## Before you start

- Read `README.md` and `ARCHITECTURE.md`.
- Check that the lab you want to add is not already covered.
- The browser VM is a user-mode Debian environment. It has no systemd, kernel module loading, block devices, privileged networking, or server daemons.

## Development setup

```bash
npm install
npm run dev
```

Open <http://localhost:5173/LinuxAdmin/>. The first load may reload once while the cross-origin isolation worker takes control.

Useful commands:

```bash
npm run task:compile   # validate courses, tasks, and references
npm run check          # TypeScript and Svelte diagnostics
npm run build          # validation plus production build
npm run preview        # serve dist/ at http://localhost:4173/LinuxAdmin/
```

## Adding or changing a lab

1. Create or edit `content/tasks/task_XXX.json`.
2. Add the task ID to the correct week in `src/lib/courses.ts`.
3. Add or reuse a reference in `content/references/<slug>.md`.
4. Run `npm run task:compile`.
5. Run `npm run check`.
6. Run `npm run build` and test the lab in the browser.

Every week must contain exactly four labs. The build enforces this so the course map cannot silently drift from the files.

### Terminal labs

A terminal lab should be runnable in the CheerpX Debian image. Prefer common coreutils and standard Debian tools. Do not assume:

- `systemctl`, `service`, or a running daemon,
- `cron`/`atd` running in the background,
- real block devices (`/dev/sdb`), LVM, or RAID,
- an external network (`apt`, `ping`, remote SSH),
- firewall, SELinux, or AppArmor enforcement.

If a topic needs any of those, make it a design lab instead.

### Design labs

A design lab asks the student to write a plan or configuration to a file. The checker validates the file contents. Every design lab must include a `labNote` that explains what the browser cannot run and what the student should write instead.

Do not describe a design lab as if it starts a service or changes a real host.

### Check scripts

Supported JSON check types:

- `shell` - runs a script in the VM with `cwd=/root`; it must print `PASS` on success and `FAIL` on failure.
- `file-exists` - requires `path`.
- `file-content` - requires `path` and optionally `regex`.

Shell checks are serialised and time-limited. Keep them fast and deterministic. Do not rely on network access or background daemons.

Example:

```json
{
  "type": "shell",
  "script": "test -f /root/answer.txt && grep -q 'hello' /root/answer.txt && echo PASS || echo FAIL",
  "successMessage": "The file contains the expected answer.",
  "failureMessage": "Write the expected answer to /root/answer.txt."
}
```

### References

Reference entries look like:

```json
{ "title": "chmod", "url": "/ref/chmod" }
```

The slug must match `content/references/chmod.md`. The build fails on a missing file. References are sanitised with DOMPurify before rendering, so do not rely on raw HTML in Markdown.

### Task fields

Required fields:

| Field | Notes |
|-------|-------|
| `id` | `task_XXX`, matching the file name |
| `courseId` | Must match the course that lists the task |
| `title` | Short lab title |
| `labType` | `terminal` or `design` |
| `labNote` | Required for design labs |
| `difficulty` | `EASY`, `MEDIUM`, or `HARD` |
| `estimatedMinutes` | Positive integer |
| `description` | Scenario and purpose |
| `instructions` | Non-empty array |
| `references` | Non-empty array of `{title, url}` |
| `skills` | Non-empty array |
| `initialState` | `{ files?: Record<string,string>, commands?: string[] }` |
| `check` | Supported check object |
| `hints` | Non-empty array |

Optional: `examQuestion` with `marks` (2, 5, or 10), `question`, and `modelAnswer`.

`initialState.files` are written into the VM when the lab is opened and are overwritten on each visit. Use them only for starter files, not for answers.

## Content rules

- Keep instructions in plain English and use the same terms as the syllabus.
- Do not add AI fields, AI calls, API keys, or backend services.
- Do not claim that design labs run real infrastructure.
- Do not add runtime content fetches. Content is bundled at build time.
- Keep the base path `/LinuxAdmin/` working. Do not use root-relative links such as `/ref/chmod` in the UI; those are content slugs resolved by `content.ts`.
- Do not add a PWA plugin or a second service worker at the app scope without checking the COI worker interaction.

## Pull requests

1. Keep changes focused.
2. Include the commands you ran to validate the change.
3. If you changed a terminal lab, state which CheerpX commands you tested.
4. If you changed the CSP or service worker, test a static build served under `/LinuxAdmin/` without Vite's COOP/COEP headers (or test the deployed site), because `npm run preview` adds those headers itself.
5. Open the PR against `main`.

## Reporting a broken lab

Include:

- the lab ID (`task_XXX`),
- the command that failed,
- the terminal output,
- the browser and version,
- whether the page was cross-origin isolated (`window.crossOriginIsolated`).
