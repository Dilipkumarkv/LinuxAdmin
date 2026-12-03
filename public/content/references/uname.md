---
title: uname
category: system
tags: [kernel, system, information]
---

# uname — Print System Information

Prints system information such as kernel name, version, and architecture.

## Syntax

```bash
uname [OPTIONS]
```

## Common Options

| Option | Description |
|--------|-------------|
| `-a` | All information (kernel name, hostname, kernel release, kernel version, machine, processor, hardware platform, OS) |
| `-s` | Kernel name (default) |
| `-r` | Kernel release |
| `-v` | Kernel version |
| `-m` | Machine hardware name |
| `-p` | Processor type |
| `-i` | Hardware platform |
| `-o` | Operating system |

## Examples

```bash
uname           # Linux
uname -r        # 5.15.0-91-generic
uname -a        # Linux hostname 5.15.0-91-generic #101-Ubuntu SMP ...
uname -m        # x86_64
```

## Exit Codes

- `0` — Success
- `1` — Failure

## Related

- `lsb_release` — Distribution-specific information
- `/proc/version` — Kernel version details
