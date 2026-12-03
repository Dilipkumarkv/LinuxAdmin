---
title: Shebang
category: shell
tags: [script, interpreter, shebang, hashbang]
---

# Shebang (#!) — Script Interpreter Directive

The shebang (also called hashbang) is the first line of a script that tells the system which interpreter to use.

## Syntax

```bash
#!/path/to/interpreter [optional-arg]
```

## Common Shebangs

| Shebang | Interpreter |
|---------|-------------|
| `#!/bin/bash` | Bash (most common) |
| `#!/bin/sh` | POSIX sh (portable) |
| `#!/usr/bin/env bash` | Bash via env (portable) |
| `#!/usr/bin/env python3` | Python 3 |
| `#!/usr/bin/env node` | Node.js |
| `#!/usr/bin/perl` | Perl |
| `#!/usr/bin/ruby` | Ruby |

## Why Use `#!/usr/bin/env bash`?

```bash
#!/usr/bin/env bash
```

This is more portable because:
- `env` searches `$PATH` for the interpreter
- Works even if bash is in `/usr/local/bin/bash` or elsewhere
- Recommended for cross-platform scripts

## How It Works

1. Kernel reads first line of executable file
2. If starts with `#!`, kernel executes the specified interpreter
3. Interpreter receives script path as argument
4. Interpreter executes the script

## Examples

```bash
#!/bin/bash
# Bash script
echo "Hello from bash"

#!/bin/sh
# POSIX sh script (more portable)
echo "Hello from sh"

#!/usr/bin/env python3
# Python script
print("Hello from Python")
```

## Rules

1. Must be **first line** of file
2. Must start with exactly `#!` (no leading spaces)
3. Path to interpreter must be absolute (or use `env`)
4. Only one optional argument allowed after interpreter

## Without Shebang

If no shebang:
- Current shell tries to execute it
- May fail or behave unexpectedly
- Always include shebang for clarity

## Exit Codes

- N/A (shebang itself doesn't have exit codes)

## Related

- `chmod +x` — Make script executable
- `shell` — Command interpreters
- `bash` — Bash shell
