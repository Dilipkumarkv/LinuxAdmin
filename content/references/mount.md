---
title: Mounting filesystems
category: storage
tags: [mount, fstab, uuid, umount]
---
# Mounting Filesystems

Linux presents every filesystem inside one directory tree. Mounting attaches a
device or remote filesystem to a directory called a mount point.

## Commands

```bash
lsblk -f                              # list devices, filesystems, UUIDs
blkid /dev/sdb1                       # show UUID and type
mkdir -p /data
mount /dev/sdb1 /data
df -h /data
umount /data
```

## Persistent Mounts: /etc/fstab

```text
UUID=1234-abcd  /data  ext4  defaults  0  2
/swapfile       none   swap  sw        0  0
```

| Field | Meaning |
|-------|---------|
| Device | UUID, LABEL, or device path |
| Mount point | Directory where it appears |
| Type | ext4, xfs, swap, nfs, ... |
| Options | `defaults`, `noatime`, `ro`, `nofail`, ... |
| Dump | Usually 0 |
| Pass | fsck order: 0 none, 1 root, 2 others |

Prefer UUIDs over `/dev/sdX` names because device names can change after adding disks.

## Testing Safely

```bash
mount -a             # mount everything in fstab
findmnt --verify     # check fstab syntax
umount /data
```

A bad fstab entry can prevent boot. Keep a root shell or recovery console available.

## Exam Note

Know the fstab fields in order, why UUIDs are preferred, and how to verify a new
entry with `mount -a` before rebooting.
