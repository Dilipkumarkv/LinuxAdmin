---
title: Filesystem hierarchy
category: filesystem
tags: [FHS, directories, structure]
---
# Linux Filesystem Hierarchy (FHS)

Linux uses a single tree rooted at `/`. The Filesystem Hierarchy Standard defines
what each top-level directory is for.

| Directory | Purpose | Examples |
|-----------|---------|----------|
| `/` | Root of the tree | |
| `/bin` | Essential user commands | `ls`, `cp`, `bash` |
| `/sbin` | System administration commands | `fsck`, `ip` |
| `/etc` | Host-specific configuration | `/etc/passwd`, `/etc/fstab` |
| `/var` | Variable data | `/var/log`, `/var/spool` |
| `/home` | User home directories | `/home/alice` |
| `/root` | Home directory of root | |
| `/tmp` | Temporary files, world-writable with sticky bit | |
| `/usr` | Read-only user programs and data | `/usr/bin`, `/usr/share` |
| `/lib` | Shared libraries and kernel modules | |
| `/dev` | Device files | `/dev/sda`, `/dev/null` |
| `/proc` | Virtual filesystem exposing kernel state | `/proc/cpuinfo` |
| `/sys` | Virtual filesystem exposing devices and kernel objects | |
| `/mnt`, `/media` | Temporary and removable mount points | |
| `/opt` | Optional add-on software | |
| `/srv` | Data served by the system | web content, FTP |

## Useful Commands

```bash
ls /
ls -l /etc | head
du -sh /etc /var /home 2>/dev/null
man hier                 # manual page describing the hierarchy
```

## `/usr` Merge

Modern distributions often make `/bin`, `/sbin`, and `/lib` symlinks into `/usr`
so there is one canonical copy of each binary.

## Exam Note

Expect questions that ask where configuration, logs, user homes, and device files
live: `/etc`, `/var/log`, `/home`, and `/dev` respectively.
