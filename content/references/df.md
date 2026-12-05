---
title: df
category: filesystem
tags: [disk, filesystem, capacity]
---
# df - Report Filesystem Disk Space

`df` shows total, used, and available space for each mounted filesystem.
It reads filesystem metadata, so it is fast and reports the whole filesystem,
not individual directories.

## Syntax

```bash
df [OPTIONS] [FILE...]
```

## Common Options

| Option | Meaning |
|--------|---------|
| `-h` | Human-readable sizes (KiB, MiB, GiB) |
| `-T` | Show the filesystem type |
| `-i` | Show inode usage instead of blocks |
| `-P` | POSIX output, stable columns for scripts |
| `-x TYPE` | Exclude a filesystem type |

## Examples

```bash
df -h
df -hT /
df -i /var
df -P / | awk "NR==2 {print $5}"
```

## Reading the Output

| Column | Meaning |
|--------|---------|
| Filesystem | Device or virtual filesystem name |
| Size | Total blocks |
| Used | Blocks in use |
| Avail | Blocks available to unprivileged users |
| Use% | Percentage used |
| Mounted on | Mount point |

The root user may see a little more free space than `df` reports because a small
percentage of blocks is reserved for root by default (typically 5%).

## Exam Note

`df` reports filesystem capacity; `du` reports the space used by directory trees.
A full filesystem can also run out of inodes, which `df -i` reveals.
