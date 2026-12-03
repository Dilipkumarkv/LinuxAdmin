# Architecture Deep Dive

> Technical reference for contributors and maintainers

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                        BROWSER (Student)                            │
├─────────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌─────────────┐  ┌─────────────┐  ┌──────────┐  │
│  │   Svelte     │  │   Dexie.js  │  │  WebVM      │  │  AI      │  │
│  │   App        │◀▶│  (IndexedDB)│  │  (WASM VM)  │  │  Client  │  │
│  └──────────────┘  └─────────────┘  └──────┬──────┘  └──────────┘  │
│         ▲                    ▲              │             ▲         │
│         │                    │              │             │         │
│         ▼                    ▼              ▼             ▼         │
│  ┌──────────────────────────────────────────────────────────────┐  │
│  │                    SERVICE WORKER (PWA)                       │  │
│  │  Caches: App shell, content JSON, references, WASM binaries  │  │
│  └──────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────┘
                            ▲
                            │ HTTPS (Static files)
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    GITHUB PAGES / CLOUDFLARE PAGES                  │
│  Serves: index.html, JS/CSS bundles, content/*.json, *.md, wasm/   │
└─────────────────────────────────────────────────────────────────────┘
                            ▲
                            │ API calls (AI only)
                            ▼
┌─────────────────────────────────────────────────────────────────────┐
│                  CLOUDFLARE WORKER (AI Proxy)                       │
│  • Hides API keys • Handles CORS • Rate limits per IP • Free tier  │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Core Modules

### 1. WebVM Integration (`src/lib/webvm.ts`)

**Responsibilities:**
- Initialize WebVM instance (singleton)
- Provide `runCommand()`, `runShellScript()` APIs
- Manage VM snapshots for task isolation
- Handle file I/O (read/write) inside VM

**Key Design Decisions:**
- **Singleton pattern**: One VM per browser tab, persisted in module scope
- **Lazy initialization**: VM starts only when terminal component mounts
- **Memory limit**: 256MB default (configurable), 128MB for low-end devices
- **Persistence**: WebVM's IndexedDB-backed filesystem survives reloads
- **Setup scripts over snapshots**: Version-controlled, portable, no binary blobs

**API:**
```typescript
await initializeVM(memoryMB?: number)  // Returns when VM ready
runCommand(cmd: string, args: string[], options?: {timeout, cwd})
runShellScript(script: string, options?)
writeFile(path: string, content: string)
readFile(path: string)
fileExists(path: string)
saveSnapshot(name: string) / loadSnapshot(name: string)
```

**Error Handling:**
- Timeout: 30s default, configurable
- VM not ready: Throws descriptive error
- Network: WebVM handles internally (virtio-net)

---

### 2. Task Checking Engine (`src/lib/checker.ts`)

**Architecture: Strategy Pattern**

```typescript
type CheckType = 'shell' | 'file-exists' | 'file-content' 
               | 'service-running' | 'port-listening' | 'custom';

interface CheckConfig {
  type: CheckType;
  // type-specific fields...
}

async function runCheck(config: CheckConfig): Promise<CheckResult>
```

**Check Types Implementation:**

| Type | Implementation | Use Case |
|------|----------------|----------|
| `shell` | `runShellScript()` → check stdout for `PASS` | Complex multi-step validation |
| `file-exists` | `fileExists(path)` | Simple presence checks |
| `file-content` | `readFile()` → regex match | Exact content validation |
| `service-running` | `systemctl is-active <svc>` | Service management tasks |
| `port-listening` | `ss -tln \| grep :<port>` | Network/server tasks |
| `custom` | Async function receiving VM instance | Arbitrary logic |

**Extending with Custom Checks:**
```json
{
  "check": {
    "type": "custom",
    "customCheck": "async (vm) => { const r = await vm.runCommand('sh', ['-c', 'custom logic']); return { pass: r.exitCode === 0, message: 'Custom result' }; }"
  }
}
```
*Note: Custom checks in JSON require `eval()` or Function constructor — use with caution. Prefer shell checks.*

---

### 3. State Management (`src/lib/db.ts`)

**Dexie.js Schema (v1):**

```typescript
db.version(1).stores({
  progress: '++id, courseId, taskId, status, startedAt, completedAt',
  terminalHistory: '++id, taskId, timestamp',
  settings: 'key',
  aiUsage: '++id, date, timestamp, taskId'
});
```

**Tables:**

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `progress` | Task completion state | `courseId`, `taskId`, `status`, `attempts`, `timeSpent` |
| `terminalHistory` | Command replay for AI context | `taskId`, `command`, `output`, `exitCode`, `cwd` |
| `settings` | User preferences | `key` (currentCourse, currentTask, theme, **locale**) |
| `aiUsage` | Rate limiting & analytics | `date`, `tokensUsed`, `model`, `taskId` |

**Data Flow:**
```
User Action → Terminal → onCommand() → recordTerminalHistory()
                     ↓
              Check Button → runCheck() → updateProgress()
                     ↓
              Export → exportAllData() → JSON download
                     ↓
              Import → importAllData() → Transaction bulkPut
```

**Offline-First:** All writes local. Sync (future) would push to backend.

---

### 4. Internationalization (`src/lib/i18n.ts`)

**Architecture: Lightweight, Zero-Dependency**

```typescript
export type Locale = 'en' | 'kn';

export const translations: Record<Locale, Record<string, string>> = {
  en: { 'task.check': 'Check Solution', ... },
  kn: { 'task.check': 'ಪರಿಹಾರ ಪರಿಶೀಲಿಸಿ', ... }
};

let currentLocale: Locale = 'en';

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  localStorage.setItem('linuxadmin_locale', locale);
}

export function getLocale(): Locale { ... }

export function t(key: string, params?: Record<string, string>): string { ... }
```

**Design Principles:**

| Principle | Implementation |
|-----------|----------------|
| **Zero dependencies** | Pure TypeScript, no i18n library |
| **Technical terms stay English** | `whoami`, `ls`, `chmod`, `/etc`, `systemctl` |
| **LocalStorage persistence** | Survives browser restarts |
| **Fallback to English** | Missing keys → English |
| **Simple interpolation** | `t('key', { var: 'value' })` |

**Locale Switcher Component:**
```svelte
<!-- LanguageSwitcher.svelte -->
<select bind:value={currentLocale} onchange={() => setLocale(e.target.value)}>
  <option value="en">English</option>
  <option value="kn">ಕನ್ನಡ</option>
</select>
```

**Translation Coverage:**

| Category | Keys | Status |
|----------|------|--------|
| App (loading, errors) | 6 | ✅ |
| Navigation | 6 | ✅ |
| Progress Sidebar | 5 | ✅ |
| Task Panel | 18 | ✅ |
| Terminal | 2 | ✅ |
| Reference Panel | 5 | ✅ |
| AI Assistant | 8 | ✅ |
| Difficulty/Time | 5 | ✅ |
| Commands (technical) | 24 | ✅ (English) |
| File Paths | 6 | ✅ (English) |
| **Total** | **~85** | ✅ |

---

### 5. AI Assistant (`src/lib/ai.ts`)

**Architecture: Client → Worker Proxy → Provider**

```
Student Browser                    Cloudflare Worker              Provider API
─────────────────                  ─────────────────             ─────────────
getHint() ──────────────────────▶  /api/ai  ──────────────────▶  GitHub Models
  ▲                                 │                              (GPT-4o-mini)
  │                                 │ Rate limit                  │
  │  { hint } ◀─────────────────────┘  (per IP)                  │
  │                                                               │
  └──── localStorage token bucket (50/day) ──────────────────────┘
```

**Prompt Engineering:**

```typescript
const SYSTEM_PROMPT = `
You are a Linux teaching assistant for diploma students in Karnataka.
Your role: Give ONE concrete hint — the next command or concept to try.
NEVER give the full solution, never write the answer file for them.
Speak in simple English. Use Kannada terms in parentheses where helpful.
Keep responses under 3 sentences.
Focus on guiding, not solving.`;
```

**Context Injection:**
- Last 20 terminal commands + outputs
- Current task description
- Allowed commands for task
- Current working directory

**Rate Limiting:**
- **Client-side**: localStorage token bucket (50 requests/day)
- **Worker-side**: KV-based per IP (100 req/hour)
- **Provider-side**: GitHub Models free tier limits

---

### 6. Content System

**File-Based, Git-Tracked:**

```
content/
├── courses/           # Course registry (src/lib/courses.ts imports)
│   └── *.json         # Not used — courses defined in TS for type safety
├── tasks/
│   └── task_XXX.json  # Loaded dynamically by ID
└── references/
    └── *.md           # Frontmatter + Markdown, rendered by marked.js
```

**Loading Strategy:**
- Courses: Bundled in `src/lib/courses.ts` (compile-time)
- Tasks: Dynamic `fetch(`/content/tasks/${taskId}.json`)` on selection
- References: Dynamic fetch on click, cached in component state

**Advantages:**
- Content changes = Git history
- No CMS, no database
- Easy to review in PRs
- Works offline (cached by SW)

---

### 7. PWA / Service Worker

**Generated by `vite-plugin-pwa`:**

```typescript
// vite.config.ts
VitePWA({
  registerType: 'autoUpdate',
  manifest: { /* ... */ },
  workbox: {
    globPatterns: ['**/*.{js,css,html,ico,png,svg,wasm,json,md}'],
    maximumFileSizeToCacheInBytes: 50 * 1024 * 1024
  }
})
```

**Caching Strategy:**
- **App shell** (HTML, JS, CSS): Cache First
- **Content** (tasks, references): Stale While Revalidate
- **WASM binaries**: Cache First (large, immutable)
- **API calls** (AI): Network Only (not cached)

**Offline Capability:**
- Full app works after first load
- Progress saved to IndexedDB
- AI unavailable offline (shows friendly message)
- Export/Import works offline

---

## Data Flow Diagrams

### Task Initialization

```
selectTask(taskId)
       │
       ▼
fetch(`/content/tasks/${taskId}.json`)
       │
       ▼
TaskPanel receives task object
       │
       ├─▶ Terminal: task.initialState.commands → run each
       │
       ├─▶ VM: task.initialState.files → writeFile() each
       │
       └─▶ UI: Render instructions, references, hints
```

### Check Solution

```
User clicks "Check Solution"
       │
       ▼
TaskPanel.handleCheck()
       │
       ▼
runCheck(task.check)  [from checker.ts]
       │
       ├─▶ shell: runShellScript() in VM
       ├─▶ file-exists: fileExists() in VM
       ├─▶ file-content: readFile() + regex
       ├─▶ service-running: systemctl is-active
       ├─▶ port-listening: ss -tln | grep
       └─▶ custom: customCheck(vm)
       │
       ▼
CheckResult { pass, message, details }
       │
       ├─▶ pass: updateProgress(status: 'completed') → onComplete() → next task
       └─▶ fail: updateProgress(status: 'failed', attempts++)
```

### AI Hint Request

```
User types in AI chat → sendMessage()
       │
       ▼
getTerminalHistory(taskId, 20)
       │
       ▼
getHint({ taskDescription, allowedCommands, history, cwd })
       │
       ▼
canUseAI() → check localStorage token bucket
       │
       ▼
fetch('/api/ai', { messages: [system, user] })
       │
       ▼
Cloudflare Worker → GitHub Models API
       │
       ▼
Response → recordAIUsage() → return hint
       │
       ▼
AIAssistant renders hint
```

---

## Performance Considerations

### Bundle Size Targets

| Asset | Target | Actual (est.) |
|-------|--------|---------------|
| JS (gzipped) | < 100KB | ~80KB |
| CSS (gzipped) | < 10KB | ~5KB |
| WebVM WASM | ~15MB | ~15MB (streamed) |
| First Load | < 5s (4G) | ~3s |
| Subsequent Load | < 1s | ~500ms (SW) |

### Optimizations Implemented

1. **Code Splitting**: `manualChunks` for `webvm` and `xterm` (lazy loaded)
2. **WASM Streaming**: `WebVM` uses `WebAssembly.instantiateStreaming()`
3. **Lazy Terminal**: Terminal component only mounts when tab visible
4. **Reference Panel**: Loads MD on demand, not at startup
5. **IndexedDB**: Dexie uses native promises, batched writes
6. **i18n**: Translations bundled (~10KB), no runtime loading

### Low-End Device Strategy

```typescript
// In webvm.ts
const MEMORY_MB = isLowEndDevice() ? 128 : 256;

function isLowEndDevice() {
  return navigator.deviceMemory && navigator.deviceMemory < 4;
}
```

---

## Security Model

### Threat Model

| Threat | Mitigation |
|--------|------------|
| Student accesses other students' data | Impossible — all data in local IndexedDB |
| Malicious task script escapes VM | WebVM sandbox — no host access, no network to localhost |
| AI prompt injection | System prompt hardcoded, user input sanitized |
| API key exposure | Keys only in Cloudflare Worker secrets, never in frontend |
| Progress tampering | Teacher sees exported JSON — can verify against own records |

### Content Security Policy

```html
<meta http-equiv="Content-Security-Policy" content="
  default-src 'self';
  script-src 'self' 'wasm-unsafe-eval';
  worker-src 'self' blob:;
  connect-src 'self' https://api.githubcopilot.com https://*.cloudflareworkers.com;
  style-src 'self' 'unsafe-inline';
">
```

- `'wasm-unsafe-eval'` required for WebVM JIT
- Worker proxy isolates provider APIs
- No inline scripts except Svelte runtime

---

## Extensibility Points

### Adding New Check Types

1. Add type to `CheckType` union in `checker.ts`
2. Add case in `runCheck()` switch
3. Export helper function for task authors

### Adding New AI Providers

1. Add provider config in `ai.ts`
2. Implement `fetch` call with provider-specific format
3. Update Cloudflare Worker to route to new provider

### Adding New Reference Formats

1. Add parser in `ReferencePanel.svelte` (currently `marked`)
2. Support AsciiDoc, reStructuredText, etc.

### Adding New Locales

1. Add locale to `Locale` type in `i18n.ts`
2. Add translation object to `translations`
3. Add option to `LanguageSwitcher.svelte`
3. Run `npm run check` to verify all keys exist

### Teacher Dashboard Extensions

- Real-time sync via Supabase (free tier)
- Class roster management
- Automated grading webhook

---

## Monitoring & Analytics (Privacy-First)

**No tracking by default.** Optional opt-in:

```typescript
// In settings
await setSetting('analytics', true);

// Events (if enabled)
analytics('task_started', { courseId, taskId });
analytics('task_completed', { courseId, taskId, timeSpent, attempts });
analytics('ai_hint_requested', { taskId, hintIndex });
```

Data stored locally, exported with progress JSON. No external analytics.

---

## Future Architecture Considerations

| Feature | Approach | Effort |
|---------|----------|--------|
| **Multi-user VM** | WebRTC mesh or centralized relay | High |
| **Real-time collaboration** | Yjs + WebRTC / Supabase Realtime | Medium |
| **Autograding webhook** | Teacher configures endpoint, receives JSON on completion | Low |
| **LMS Integration** | LTI 1.3 launch, grade passback | Medium |
| **Mobile App** | Capacitor wrapper, same codebase | Low |
| **VS Code Extension** | Connect to student VM via WebSocket | Medium |

---

## Debugging Guide

### Common Issues

**WebVM won't start:**
- Check browser console for WASM errors
- Verify `public/wasm/` files exist and are served with correct MIME type
- Try `npm run dev` — Vite serves WASM correctly

**Check fails incorrectly:**
- Open browser DevTools → Console
- Run check script manually in terminal: `sh -c 'your script'`
- Verify VM state with `ls`, `cat`, `systemctl`

**AI not working:**
- Check Network tab for `/api/ai` request
- Verify Cloudflare Worker logs
- Check GitHub PAT permissions (models:read)

**Progress not saving:**
- Check IndexedDB in DevTools → Application → IndexedDB
- Verify Dexie version matches schema
- Try `await db.delete()` to reset

**i18n not switching:**
- Check localStorage for `linuxadmin_locale`
- Verify translation keys exist in both locales
- Check browser console for missing key warnings

---

## Performance Profiling

```bash
# Build with analysis
npm run build -- --mode analyze

# Lighthouse CI
npx lighthouse http://localhost:5173 --output=html

# Bundle analyzer
npx vite-bundle-analyzer dist
```

Key metrics to watch:
- Time to Interactive (TTI) < 3s
- WebVM init < 2s
- First check response < 500ms
- Language switch < 100ms

---

## i18n Implementation Details

### Adding a New Locale

1. **Add to type:**
```typescript
export type Locale = 'en' | 'kn' | 'hi'; // Add 'hi'
```

2. **Add translations:**
```typescript
translations: {
  en: { ... },
  kn: { ... },
  hi: { 'task.check': 'समाधान जांचें', ... } // Add Hindi
}
```

3. **Update switcher:**
```svelte
{#each getAvailableLocales() as locale}
  <option value={locale}>
    {locale === 'en' ? 'English' : locale === 'kn' ? 'ಕನ್ನಡ' : 'हिंदी'}
  </option>
{/each}
```

4. **Verify:**
```bash
npm run check  # TypeScript checks all keys exist
```

### Translation Guidelines

| Rule | Example |
|------|---------|
| Technical terms stay English | `ls`, `chmod 755`, `/etc/passwd` |
| UI verbs translated | "Check Solution" → "ಪರಿಹಾರ ಪರಿಶೀಲಿಸಿ" |
| Nouns translated | "Hint" → "ಸೂಚನೆ" |
| Error messages friendly | "Failed" → "ವಿಫಲ" |
| Keep English fallback | Missing key → English |

---

## Performance Profiling

```bash
# Build with analysis
npm run build -- --mode analyze

# Lighthouse CI
npx lighthouse http://localhost:5173 --output=html

# Bundle analyzer
npx vite-bundle-analyzer dist
```

Key metrics to watch:
- Time to Interactive (TTI) < 3s
- WebVM init < 2s
- First check response < 500ms
- Language switch < 100ms
