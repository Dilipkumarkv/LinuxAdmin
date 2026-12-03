---
title: pwd
category: navigation
tags: [current, directory, path]
---

# pwd — Print Working Directory

Shows the full absolute path of the current directory.

## Syntax

```bash
pwd [OPTIONS]
```

## Options

| Option | Description |
|--------|-------------|
| `-L` | Logical path (follow symlinks, default) |
| `-P` | Physical path (resolve symlinks) |

## Examples

```bash
pwd           # /home/user/projects
pwd -P        # Resolve symlinks
```

## Related

- `cd` — Change directory
- `ls` — List directory
- `realpath` — Resolve absolute path

## Exit Codes

- `0` — Success
- `1` — Error
