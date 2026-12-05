---
title: du
category: filesystem
tags: [disk, usage, directories]
---
# du - Estimate File Space Usage

`du` walks a directory tree and reports how much space its files consume.
Unlike `df`, it shows usage per directory, which makes it the tool for finding
what is filling a filesystem.

## Syntax

```bash
du [OPTIONS] [PATH...]
```

## Common Options

| Option | Meaning |
|--------|---------|
| `-s` | Summary only, one total per argument |
| `-h` | Human-readable sizes |
| `-a` | Include files, not just directories |
| `-d N` | Limit depth to N levels |
| `-x` | Stay on one filesystem |
| `--exclude=PATTERN` | Skip matching paths |

## Examples

```bash
du -sh /var/log
du -h -d 1 /var | sort -h
du -ah /root | sort -h | tail -20
du -sh /root/* 2>/dev/null | sort -h
```

## Finding the Largest Directories

```bash
du -h -d 1 / 2>/dev/null | sort -h | tail
```

Common culprits are `/var/log`, `/var/cache/apt`, old kernels under `/boot`,
and application logs that were never rotated.

## df vs du

`df` reports filesystem-level free space from metadata. `du` adds up file sizes.
They can disagree when files are deleted but still held open by a process, or when
filesystem overhead and reserved blocks are counted.

## Exam Note

Use `du -sh` to summarise a directory and `df -h` to confirm the filesystem total.
Sort `du` output numerically to find the top consumers.
