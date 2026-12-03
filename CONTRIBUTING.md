# Contributing Guide

Thank you for contributing to LinuxAdmin! This guide covers everything from adding tasks to improving the platform.

---

## 🎯 Ways to Contribute

| Contribution Type | Difficulty | Impact |
|-------------------|------------|--------|
| **Add Tasks** | Easy | High — directly helps students |
| **Write References** | Easy | High — improves learning |
| **Add Translations (Kannada/Hindi/Other)** | Easy | High — accessibility |
| **Fix Bugs** | Medium | High — improves reliability |
| **Improve UI/UX** | Medium | Medium — better experience |
| **Add Features** | Hard | High — expands platform |
| **Test on Low-End Devices** | Easy | Critical — our users |

---

## 🏁 Getting Started

### Prerequisites

- Node.js 18+ (`node -v`)
- Git
- Code editor (VS Code recommended with Svelte extension)
- Basic knowledge: Svelte, TypeScript, Linux commands

### Setup

```bash
# 1. Fork the repo on GitHub
# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/LinuxAdmin.git
cd LinuxAdmin

# 3. Install dependencies
npm install

# 4. Start dev server
npm run dev
# Opens http://localhost:5173

# 5. Verify WebVM loads (terminal appears)
# 6. Run checks
npm run check
```

---

## 📝 Adding Tasks

### Task Structure

Create `content/tasks/task_XXX.json` where XXX is the next number.

```json
{
  "id": "task_068",
  "course": "production-hardening",
  "title": "Configure Fail2Ban for SSH",
  "difficulty": "MEDIUM",
  "estimatedMinutes": 10,
  "description": "Your server is getting brute-force SSH attacks. Install and configure Fail2Ban to ban IPs after 3 failed attempts.",
  "instructions": [
    "Install fail2ban using apt",
    "Create /etc/fail2ban/jail.local with SSH config",
    "Set bantime=3600, maxretry=3",
    "Enable and start fail2ban service",
    "Test by simulating failed logins (optional)",
    "Write 'configured' to /root/answer.txt"
  ],
  "references": [
    { "title": "apt", "url": "/ref/apt" },
    { "title": "systemctl", "url": "/ref/systemctl" },
    { "title": "Fail2Ban", "url": "/ref/fail2ban" }
  ],
  "skills": ["apt", "systemctl", "fail2ban", "configuration"],
  "initialState": {
    "commands": ["apt update"]
  },
  "check": {
    "type": "shell",
    "script": "systemctl is-active fail2ban | grep -q active && grep -q 'maxretry = 3' /etc/fail2ban/jail.local && echo PASS || echo FAIL",
    "successMessage": "Fail2Ban is running and configured correctly!",
    "failureMessage": "Check fail2ban status and /etc/fail2ban/jail.local configuration"
  },
  "hints": [
    "apt install -y fail2ban",
    "Copy /etc/fail2ban/jail.conf to jail.local and edit",
    "systemctl enable --now fail2ban"
  ],
  "aiContext": {
    "allowedCommands": ["apt", "systemctl", "cat", "echo", "grep", "cp"],
    "blockedCommands": []
  },
  "examQuestion": {
    "marks": 5,
    "question": "Explain how Fail2Ban protects a Linux server. What are the key configuration parameters?",
    "modelAnswer": "Fail2Ban monitors log files for failed authentication attempts and bans offending IPs using firewall rules. Key parameters: bantime (ban duration), maxretry (failures before ban), findtime (window for counting failures), action (ban method). Configured in /etc/fail2ban/jail.local."
  }
}
```

### Task Authoring Checklist

- [ ] **Realistic scenario** — connects to real admin work
- [ ] **Single clear objective** — "Write X to /root/answer.txt"
- [ ] **5-15 minutes** for prepared student
- [ ] **References linked** — at least 2-3 relevant commands
- [ ] **Check passes** — test in WebVM before committing
- [ ] **Hints progressive** — 2-3 hints, each more specific
- [ ] **AI context** — allowedCommands matches what's needed
- [ ] **Exam question** — matches syllabus cognitive level (L2/L3)
- [ ] **Difficulty tagged** — EASY/MEDIUM/HARD accurately
- [ ] **i18n ready** — instructions use clear, simple English

### Testing Your Task

```bash
# 1. Start dev server
npm run dev

# 2. Navigate to your course/task
# 3. Complete the task yourself
# 4. Click "Check Solution" — should pass
# 5. Try failing intentionally — should give helpful message
# 6. Request AI hint — should be relevant, not give answer
# 7. Switch language to ಕನ್ನಡ — verify UI translates
```

---

## 📚 Writing References

References are Markdown files in `content/references/`.

### Format

```markdown
---
title: systemctl
category: services
tags: [systemd, service, management]
---

# systemctl — Control systemd System and Service Manager

Manage services, units, and system state.

## Syntax

```bash
systemctl [OPTIONS] COMMAND [UNIT...]
```

## Common Commands

| Command | Description |
|---------|-------------|
| `start <unit>` | Start service |
| `stop <unit>` | Stop service |
| `restart <unit>` | Restart service |
| `enable <unit>` | Enable at boot |
| `disable <unit>` | Disable at boot |
| `status <unit>` | Show status |
| `is-active <unit>` | Exit 0 if active |
| `list-units` | List all units |

## Examples

```bash
systemctl start nginx
systemctl enable --now ssh
systemctl status fail2ban
systemctl is-active docker && echo "running"
```

## Exit Codes

- `0` — Success
- `1` — Failure
- `3` — Unit not found (is-active)
- `4` — Inactive (is-active)

## Related

- `journalctl` — View logs
- `systemd` — System manager
- `service` — Legacy SysV init
```

### Reference Guidelines

- **One command per file** (or closely related group)
- **Practical examples** — what students actually type
- **Exit codes** — critical for check scripts
- **Cross-references** — link to related commands
- **Kannada-friendly** — simple English, technical terms in English

---

## 🌐 Adding Translations (i18n)

### Current Locales

| Language | Code | Status |
|----------|------|--------|
| English | `en` | ✅ Complete |
| Kannada | `kn` | ✅ Complete |

### Adding a New Locale (e.g., Hindi)

**1. Update the type in `src/lib/i18n.ts`:**
```typescript
export type Locale = 'en' | 'kn' | 'hi';  // Add 'hi'
```

**2. Add translations object:**
```typescript
translations: {
  en: { 'task.check': 'Check Solution', ... },
  kn: { 'task.check': 'ಪರಿಹಾರ ಪರಿಶೀಲಿಸಿ', ... },
  hi: { 'task.check': 'समाधान जांचें', ... }  // Add Hindi
}
```

**3. Update LanguageSwitcher component:**
```svelte
<!-- src/components/LanguageSwitcher.svelte -->
{#each getAvailableLocales() as locale}
  <option value={locale}>
    {locale === 'en' ? 'English' : locale === 'kn' ? 'ಕನ್ನಡ' : 'हिंदी'}
  </option>
{/each}
```

**4. Verify all keys exist:**
```bash
npm run check  # TypeScript checks all keys exist in all locales
```

### Translation Guidelines

| Rule | Example |
|------|---------|
| **Technical terms stay English** | `ls`, `chmod 755`, `/etc/passwd`, `systemctl` |
| **UI verbs translated** | "Check Solution" → "ಪರಿಹಾರ ಪರಿಶೀಲಿಸಿ" |
| **Nouns translated** | "Hint" → "ಸೂಚನೆ" |
| **Error messages friendly** | "Failed" → "ವಿಫಲ" |
| **Keep English fallback** | Missing key → English |

### Kannada Translation Conventions

| English | Kannada | Notes |
|---------|---------|-------|
| Check Solution | ಪರಿಹಾರ ಪರಿಶೀಲಿಸಿ | Verb form |
| Checking... | ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ... | Progressive |
| Check Passed | ಪರಿಶೀಲನೆಯು ಯಶಸ್ವಿ | Complete |
| Show Hint | ಸೂಚನೆ ತೋರಿಸಿ | Imperative |
| Next Hint | ಮುಂದಿನ ಸೂಚನೆ | Ordinal |
| AI Assistant | AI ಸಹಾಯಕ | Keep "AI" |
| Command Reference | ಕಮಾಂಡ್ ಸಂದರ್ಭ | Hybrid |
| Exam Question | ಪರೀಕ್ಷಾ ಪ್ರಶ್ನೆ | Formal |
| marks | ಅಂಕಗಳು | Plural |

---

## 🐛 Fixing Bugs

### Bug Report Template

```markdown
## Bug Description
Clear description of the issue

## Steps to Reproduce
1. Go to...
2. Click...
3. See error...

## Expected Behavior
What should happen

## Actual Behavior
What happens (with screenshot/console log)

## Environment
- Browser: Chrome 120 / Firefox 121 / Safari 17
- Device: Desktop / Mobile / Low-end laptop
- OS: Windows / Linux / macOS / Android
- Language: EN / KN

## Console Errors
```
Paste relevant console output
```

## Possible Fix
If you have ideas
```

### Common Bug Areas

| Area | Typical Issues |
|------|----------------|
| WebVM init | WASM loading, memory, persistence |
| Terminal | xterm fit, resize, key handling |
| Check engine | False positives/negatives, timeouts |
| AI | Rate limits, CORS, context injection |
| PWA | Cache stale, offline failures |
| IndexedDB | Quota exceeded, migration |
| i18n | Missing keys, fallback not working, locale not persisting |

### Debugging Workflow

1. **Reproduce locally** with `npm run dev`
2. **Check console** for errors
3. **Add logging** temporarily
4. **Write test case** if applicable
4. **Fix and verify** in multiple browsers
5. **Update docs** if behavior changes
6. **Test both locales** (EN/KN)

---

## ✨ Feature Development

### Feature Request Process

1. **Open Discussion** on GitHub — describe the problem, not just the solution
2. **Design** — sketch UI, write API, consider edge cases
3. **Prototype** — minimal implementation in branch
4. **Review** — PR with screenshots, testing notes
5. **Iterate** — address feedback
6. **Merge** — squash commits, update changelog

### Current Priority Features

| Feature | Status | Effort | Owner |
|---------|--------|--------|-------|
| Task authoring CLI | 💡 Idea | Medium | — |
| Real-time class view | 💡 Idea | High | — |
| Hindi/Tamil i18n | 💡 Idea | Low | — |
| VS Code extension | 💡 Idea | Medium | — |
| LTI 1.3 support | 💡 Idea | High | — |

---

## 🧪 Testing

### Manual Testing Checklist

Before PR, verify:

- [ ] **Fresh load** — no cached data, VM initializes
- [ ] **Task flow** — start → complete → next task
- [ ] **Check types** — shell, file-exists, file-content, service, port
- [ ] **AI hints** — work, rate limited, context relevant
- [ ] **Progress export/import** — JSON roundtrip
- [ ] **Teacher dashboard** — loads JSON, shows stats, exports CSV
- [ ] **PWA** — works offline after first load
- [ ] **Mobile** — usable on phone (terminal scroll, touch keyboard)
- [ ] **Low-end simulation** — Chrome DevTools → Performance → CPU 6x slowdown
- [ ] **Both languages** — EN and KN work correctly
- [ ] **Language switch** — instant, persists after reload

### Automated Checks

```bash
# TypeScript + Svelte compile check
npm run check

# Lint (if configured)
npm run lint

# Build production
npm run build
```

---

## 📋 Pull Request Template

```markdown
## Summary
Brief description of changes

## Type
- [ ] Task(s) added
- [ ] Reference(s) added
- [ ] Translation(s) added
- [ ] Bug fix
- [ ] Feature
- [ ] Docs
- [ ] Refactor

## Testing
- [ ] Manual testing completed
- [ ] `npm run check` passes
- [ ] `npm run build` succeeds
- [ ] Tested on: Chrome / Firefox / Safari / Mobile
- [ ] Tested languages: EN / KN

## Screenshots
If UI changes

## Checklist
- [ ] No console errors
- [ ] Follows code style
- [ ] Updates documentation if needed
- [ ] Tasks tested in WebVM
- [ ] References render correctly
- [ ] i18n keys added for new strings
```

---

## 🏷️ Release Process

1. **Version bump**: `npm version patch|minor|major`
2. **Changelog**: Auto-generated from PR titles
3. **Tag**: `git push --tags`
4. **Deploy**: GitHub Actions builds & deploys automatically
5. **Verify**: Check live site
6. **Announce**: GitHub Release notes

---

## 🤝 Code of Conduct

- **Be respectful** — we're all learning
- **Be inclusive** — welcome contributors from all backgrounds
- **Be constructive** — critique code, not people
- **Be patient** — reviews take time

---

## 📞 Getting Help

- **GitHub Discussions** — questions, ideas, help
- **GitHub Issues** — bugs, feature requests
- **Discord** — (if community grows) real-time chat
- **Email** — maintainers@linuxadmin.example.com

---

## 🙏 Recognition

Contributors recognized in:
- README.md contributors section
- GitHub Release notes
- Teacher dashboard "Hall of Fame" (future)

---

## 🌐 Translation Quick Reference

### For Kannada Contributors

| Key Pattern | English | Kannada |
|-------------|---------|---------|
| `task.*` | Instructions, check, hints | ಸೂಚನೆಗಳು, ಪರಿಶೀಲಿಸಿ, ಸೂಚನೆ |
| `ai.*` | Assistant, hints, limits | ಸಹಾಯಕ, ಸೂಚನೆ, मर्यಾದೆ |
| `reference.*` | Title, all, none | ಸಂದರ್ಭ, ಎಲ್ಲಾ, ಯಾವುದೇ ಇಲ್ಲ |
| `progress.*` | Title, completed, tasks | ಪ್ರಗತಿ, ಪೂರ್ಣಗೊಂಡಿದೆ, ಕಾರ್ಯಗಳು |
| `nav.*` | Courses, references, AI | ಪಾಠಕ್ರಮಗಳು, ಸಂದರ್ಭಗಳು, AI |

### Adding a New Language (Checklist)

- [ ] Add locale to `Locale` type
- [ ] Add all ~85 translation keys
- [ ] Add to `LanguageSwitcher.svelte`
- [ ] Run `npm run check`
- [ ] Test in browser (switch back/forth)
- [ ] Verify localStorage persistence
- [ ] Update README language table
- [ ] Add native name in switcher (e.g., 'हिंदी')

---

**Every task you add helps a student learn Linux. Every translation helps a student learn in their language. Thank you!** 🙏
