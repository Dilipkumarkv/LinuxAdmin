---
title: ls
category: filesystem
tags: [list, directory, files]
---

# ls — List Directory Contents

Shows the contents of directories and information about files.

## Syntax

```bash
ls [OPTIONS] [FILE...]
```

## Common Options

| Option | Description |
|--------|-------------|
| `-l` | Long format (permissions, owner, size, date) |
| `-a` | Show all files including hidden (starting with .) |
| `-h` | Human-readable sizes (with -l) |
| `-R` | Recursive (show subdirectories) |
| `-t` | Sort by modification time (newest first) |
| `-r` | Reverse sort order |
| `-S` | Sort by file size |
| `-d` | List directories themselves, not contents |

## Examples

```bash
ls                    # List current directory
ls -la                # Long format, all files
ls -lh /etc           # Long format, human sizes, /etc
ls -lt                # Sort by time
ls -R /home           # Recursive listing
ls -d */              # Only directories
```

## Long Format Output

```
-rw-r--r--  1 root root  1530 Sep 30 13:10 /etc/passwd
drwxr-xr-x  2 root root  4096 Oct 13 15:20 subdir
lrwxrwxrwx  1 root root     5 Oct 13 15:20 link -> file
```

Columns: permissions, links, owner, group, size, date, name.

## Exit Codes

- `0` — Success
- `1` — Minor problems (e.g., cannot read subdirectory)
- `2` — Serious problems (e.g., file not found)

## Related

- `tree` — Visual directory tree
- `find` — Search for files
- `stat` — Detailed file information
