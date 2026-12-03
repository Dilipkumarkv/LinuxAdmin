---
title: ps
category: process
tags: [process, status, listing]
---

# ps — Report Process Status

Displays information about active processes.

## Syntax

```bash
ps [OPTIONS]
```

## Common Options

| Option | Description |
|--------|-------------|
| `-e` | All processes |
| `-f` | Full-format listing |
| `-u` | User-oriented format |
| `-p PID` | Specific PID |
| `aux` | BSD style: all processes, user-oriented, with CPU/memory |
| `--forest` | ASCII art process tree |

## Examples

```bash
ps              # Processes for current shell
ps aux          # All processes (detailed)
ps -ef          # All processes (standard)
ps -p 1234      # Specific PID
ps --forest     # Process tree
ps -p $$        # Current shell process
```

## Output Columns (ps aux)

| Column | Description |
|--------|-------------|
| USER | Process owner |
| PID | Process ID |
| %CPU | CPU usage |
| %MEM | Memory usage |
| VSZ | Virtual memory size |
| RSS | Resident set size |
| TTY | Controlling terminal |
| STAT | Process state |
| START | Start time |
| TIME | CPU time |
| COMMAND | Command with arguments |

## Process States (STAT)

| Code | Meaning |
|------|---------|
| R | Running |
| S | Sleeping |
| D | Uninterruptible sleep |
| Z | Zombie |
| T | Stopped |
| < | High priority |
| N | Low priority |

## Exit Codes

- `0` — Success
- `1` — Error

## Related

- `top` — Dynamic process viewer
- `htop` — Interactive process viewer
- `kill` — Terminate processes
