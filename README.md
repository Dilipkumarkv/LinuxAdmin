# LinuxAdmin

> **Zero-cost IzzyLab clone for Linux Administration (DTE Karnataka 25CS41I)**

Learn Linux administration through hands-on tasks in a **real terminal in your browser** — no server infrastructure required. Built for diploma students in Karnataka, runs entirely on GitHub Pages.

[![Deploy to GitHub Pages](https://github.com/Dilipkumarkv/LinuxAdmin/actions/workflows/deploy.yml/badge.svg)](https://github.com/Dilipkumarkv/LinuxAdmin/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Cost: ₹0](https://img.shields.io/badge/Cost-₹0-brightgreen.svg)](#-zero-cost-architecture)
[![i18n: EN/KN](https://img.shields.io/badge/i18n-EN%20%7C%20KN-blue.svg)](#-kannada-localization)

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Real Terminal** | WebVM (x86 WebAssembly) runs Alpine Linux in-browser — `apt`, `systemd`, real files |
| **13-Week Curriculum** | Mapped to DTE Karnataka 25CS41I: 65+ tasks across 14 courses |
| **Auto-Checking** | Client-side validation runs inside the VM — checks files, services, ports, custom scripts |
| **AI Assistant** | Free tier (GitHub Models/Gemini) gives hints — never the answer |
| **Progress Tracking** | IndexedDB (Dexie.js) — persists offline, exports as JSON for teacher |
| **Teacher Dashboard** | Standalone HTML — drag & drop student JSON, view class analytics, export CSV |
| **Kannada Localization** | Full UI in Kannada; technical terms stay English |
| **Offline-First** | PWA with Service Worker — works after first load without internet |
| **₹0 Infrastructure** | GitHub Pages + Cloudflare Pages + free AI APIs |

---

## 🚀 Quick Start

### For Students

1. Open the deployed site: `https://dilipkumarkv.github.io/LinuxAdmin/`
2. Select a course from the dropdown (Week 1: Platform Introduction)
3. Start Task 1 — the terminal loads automatically
4. Follow instructions, type commands, click **Check Solution**
5. Stuck? Click **AI Assistant** for a hint
6. Export progress (⬇️ button) and submit to teacher
7. Switch language: **English / ಕನ್ನಡ** in header

### For Teachers

1. Open `teacher/index.html` in browser (or deploy separately)
2. Drag & drop student `.json` files
3. View class-wide progress, stuck tasks, completion rates
4. Export CSV for gradebook

### Local Development

```bash
git clone https://github.com/Dilipkumarkv/LinuxAdmin.git
cd LinuxAdmin
npm install
npm run dev
# Open http://localhost:5173
```

---

## 📚 Curriculum (DTE 25CS41I)

| Week | Course | Tasks | Course Outcomes |
|------|--------|-------|-----------------|
| 1 | Platform Intro / First Steps in Linux | 11 | CO1, CO5 |
| 2 | Linux Fundamentals | 6 | CO1, CO2 |
| 3 | Filesystem & Permissions | 5 | CO1, CO3 |
| 4 | User Administration | 5 | CO1, CO3 |
| 5 | Process Control | 5 | CO2, CO5 |
| 6 | Automation & IPC | 4 | CO2 |
| 7 | Performance Tuning | 4 | CO2, CO5 |
| 8 | Storage Management | 5 | CO1, CO4 |
| 9 | Package Management | 4 | CO1 |
| 10 | Network & Security | 5 | CO3, CO4 |
| 11 | Server Deployment | 5 | CO4 |
| 12 | Operations & Backup | 4 | CO2, CO4 |
| 13 | Production Hardening | 4 | CO3, CO5 |

**Total: ~65 tasks** — each 5–15 minutes, granular like IzzyLab.

---

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────────┐     ┌──────────────────┐
│  Student    │────▶│  GitHub Pages │────▶│  WebVM (WASM)    │
│  opens URL  │     │  (Static App) │     │  Terminal in Tab │
└─────────────┘     └──────────────┘     └────────┬─────────┘
                            ▲                     │
                            │                     ▼
                     ┌──────┴──────┐      ┌──────────────┐
                     │  IndexedDB  │◀─────│  Check Script │
                     │  (Progress) │      │  (Client-side)│
                     └─────────────┘      └──────────────┘
                            ▲
                            │ Export JSON
                            ▼
                     ┌──────────────┐
                     │ Teacher Page │
                     │ (Local File) │
                     └──────────────┘
```

**No backend servers. No containers. No database costs.**

---

## 🛠️ Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend** | Svelte 4 + Vite + TypeScript | Tiny bundle (~20KB), runes reactivity, easy WASM interop |
| **Terminal** | WebVM (@leaningtech/webvm) | x86 WASM, runs Alpine/Debian, `apt` works, persistent FS |
| **Terminal UI** | xterm.js + addons | Industry standard, fit/addon-web-links |
| **State** | Dexie.js (IndexedDB) | Typed, reactive, ~20KB, offline-first |
| **AI** | GitHub Models (GPT-4o-mini) via Cloudflare Worker | Free tier, no CORS, rate-limited per student |
| **Hosting** | GitHub Pages / Cloudflare Pages | Free, HTTPS, CDN, custom domain |
| **CI/CD** | GitHub Actions | Free for public repos |
| **PWA** | vite-plugin-pwa | Offline support, installable |
| **i18n** | Custom lightweight system | EN/KN, localStorage persistence, technical terms in English |

---

## 📁 Project Structure

```
LinuxAdmin/
├── .github/workflows/deploy.yml    # GitHub Actions deploy
├── public/
│   ├── index.html                  # Entry point
│   ├── manifest.webmanifest        # PWA manifest
│   ├── sw.js                       # Service Worker
│   └── wasm/                       # WebVM WASM binaries (git-lfs)
├── src/
│   ├── main.ts                     # App bootstrap
│   ├── App.svelte                  # Root component
│   ├── app.css                     # Design system (CSS variables)
│   ├── lib/
│   │   ├── db.ts                   # Dexie.js schema & helpers
│   │   ├── webvm.ts                # WebVM wrapper (init, runCommand, snapshots)
│   │   ├── ai.ts                   # AI client (Worker proxy, rate limiting)
│   │   ├── checker.ts              # Task checking engine (shell, file, service, port)
│   │   ├── courses.ts              # Course registry & types
│   │   └── i18n.ts                 # Internationalization (EN/KN)
│   ├── components/
│   │   ├── Terminal.svelte         # xterm.js + WebVM integration
│   │   ├── TaskPanel.svelte        # Instructions, references, check, hints, exam Q
│   │   ├── ReferencePanel.svelte   # Command reference (Markdown → HTML)
│   │   ├── ProgressSidebar.svelte  # Course tree with progress
│   │   ├── AIAssistant.svelte      # Chat interface with context
│   │   └── LanguageSwitcher.svelte # EN/KN dropdown in header
│   └── routes/                     # (Future: file-based routing)
├── content/
│   ├── courses/                    # Course definitions (TypeScript)
│   ├── tasks/                      # Task definitions (JSON)
│   │   ├── task_001.json           # Platform Intro: Welcome
│   │   ├── task_002.json           # Platform Intro: Filesystem
│   │   └── ...                     # 65+ tasks total
│   └── references/                 # Command reference (Markdown)
│       ├── ls.md
│       ├── cat.md
│       └── ...
├── teacher/
│   └── index.html                  # Teacher dashboard (standalone)
├── worker/
│   └── ai-proxy.js                 # Cloudflare Worker for AI
├── package.json
├── vite.config.ts
├── tsconfig.json
├── svelte.config.js
├── README.md
├── ARCHITECTURE.md
└── CONTRIBUTING.md
```

---

## ✍️ Authoring Tasks

Tasks are JSON files in `content/tasks/`. Schema:

```json
{
  "id": "task_001",
  "course": "platform-intro",
  "title": "Welcome to LinuxAdmin",
  "difficulty": "EASY",
  "estimatedMinutes": 3,
  "description": "Real-world scenario...",
  "instructions": ["Step 1", "Step 2"],
  "references": [{ "title": "ls", "url": "/ref/ls" }],
  "skills": ["ls", "pwd"],
  "initialState": {
    "files": { "/root/note.txt": "content" },
    "commands": ["mkdir -p /root/office"]
  },
  "check": {
    "type": "shell",
    "script": "test -f /root/answer.txt && echo PASS || echo FAIL",
    "successMessage": "Great!",
    "failureMessage": "Try again"
  },
  "hints": ["Hint 1", "Hint 2"],
  "aiContext": {
    "allowedCommands": ["ls", "cat", "echo"],
    "blockedCommands": []
  },
  "examQuestion": {
    "marks": 2,
    "question": "What does ls do?",
    "modelAnswer": "Lists directory contents..."
  }
}
```

**Check Types:**
- `shell` — Run script, check for `PASS` in stdout
- `file-exists` — `{ "path": "/etc/nginx.conf" }`
- `file-content` — `{ "path": "/root/ans.txt", "regex": "expected" }`
- `service-running` — `{ "service": "nginx" }`
- `port-listening` — `{ "port": 80, "protocol": "tcp" }`
- `custom` — Async JS function

---

## 🤖 AI Assistant Setup

1. **GitHub Models (Recommended):**
   - Create a GitHub Personal Access Token (PAT) with `models:read` scope
   - Deploy Cloudflare Worker (see `worker/ai-proxy.js`)
   - Set `VITE_AI_WORKER_URL` in GitHub Pages environment variables

2. **Google AI Studio (Alternative):**
   - Get API key from https://aistudio.google.com
   - Use Gemini 1.5 Flash (free tier: 1.5B tokens/day)

3. **Local Fallback:**
   - Students with 8GB+ RAM can run Ollama locally
   - App detects `localhost:11434` automatically

**Rate Limits:** 50 requests/day per student (localStorage token bucket)

---

## 🌐 Deployment

### GitHub Pages (Default)

1. Push to `main` branch
2. GitHub Actions builds & deploys to `gh-pages` branch
3. Enable Pages in repo settings: Source → GitHub Actions
4. Custom domain: Settings → Pages → Custom domain

### Cloudflare Pages (Better Performance in India)

1. Connect GitHub repo to Cloudflare Pages
2. Build command: `npm run build`
3. Output directory: `dist`
4. Free tier: Unlimited bandwidth, custom domain, DDoS protection

### WebVM WASM Files

WebVM requires ~15MB of WASM binaries. Options:
- **Git LFS** (recommended): Track `public/wasm/**` with Git LFS
- **CDN**: Host on jsDelivr / Cloudflare R2, configure in `webvm.ts`
- **Local**: Copy from `@leaningtech/webvm/dist` after `npm install`

---

## 👨‍🏫 Teaching Integration

Maps to the **6-step classroom framework**:

| Classroom Step | Platform Feature |
|----------------|------------------|
| **CONNECT** (5 min) | Task scenario — real-world context |
| **INTRODUCE** (5 min) | Task description + key terms |
| **VISUALIZE** (10 min) | Reference panel — diagrams, flowcharts |
| **EXPLAIN** (10-15 min) | Command syntax tables + examples |
| **DEMONSTRATE** (10-15 min) | Terminal — teacher demos on projector |
| **PARTICIPATE** (5 min) | Students type, AI hints, Check button |
| **RECAP** (5 min) | Exam question + model answer |

**Lab Session Flow (4 hours):**
```
Period 1: Concept + Demo → Tasks 1-3 (guided) → Break → Tasks 4-6 (independent) → Recap
Period 2: Advanced Demo → Tasks 7-9 (troubleshooting) → Break → Remediation/AI → Export progress
```

**Exam Prep Built-In:**
- Every task ends with 2/5/10-mark question
- Model answers in simple English + technical terms
- Diagram practice in reference panel
- Teacher dashboard shows class weak areas

---

## ♿ Accessibility & Localization

- **WCAG 2.1 AA**: Semantic HTML, focus management, color contrast
- **Keyboard Navigation**: Full terminal + UI operable without mouse
- **Screen Readers**: ARIA labels, live regions for check results
- **Reduced Motion**: Respects `prefers-reduced-motion`
- **Kannada Localization**: 
  - Full UI in Kannada (ಕನ್ನಡ)
  - Technical terms stay English
  - Language switcher in header (EN/KN)
  - LocalStorage persistence
  - AI Assistant responds in Kannada
- **Low-End Device Optimizations**: 128MB VM default, lazy-load WASM, PWA caches everything

---

## 📖 Documentation

- [Architecture Deep Dive](ARCHITECTURE.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Task Authoring Guide](docs/TASK_AUTHORING.md)
- [Teacher Guide](docs/TEACHER_GUIDE.md)
- [Student Guide](docs/STUDENT_GUIDE.md)

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Add tasks in `content/tasks/` or references in `content/references/`
4. Run `npm run check` (TypeScript + Svelte check)
5. Test locally with `npm run dev`
6. Submit PR

See [CONTRIBUTING.md](CONTRIBUTING.md) for details.

---

## 📄 License

MIT License — free for educational and commercial use.

---

## 🙏 Acknowledgments

- **IzzyLab** — Inspiration for hands-on terminal learning
- **WebVM** — @leaningtech for x86 WebAssembly Linux
- **xterm.js** — Terminal frontend
- **Dexie.js** — IndexedDB wrapper
- **Svelte** — Reactive UI framework
- **DTE Karnataka** — 25CS41I syllabus framework

---

## 📞 Support

- **Issues**: GitHub Issues for bugs/feature requests
- **Discussions**: GitHub Discussions for questions
- **Email**: support@linuxadmin.example.com (configure in repo)

---

## 🌐 Language Support

| Language | Code | Status |
|----------|------|--------|
| English | `en` | ✅ Complete |
| Kannada | `kn` | ✅ Complete |

Switch languages via the dropdown in the header. Technical terms (commands, paths, flags) remain in English for accuracy.

---

**Built with ❤️ for Karnataka diploma students. Zero cost. Maximum learning.**
