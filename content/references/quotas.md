---
title: Disk quotas
category: storage
tags: [quota, edquota, repquota, limits]
---
# Disk Quotas

Quotas limit how much disk space or how many inodes a user or group can consume.

## Enable Quotas

1. Add `usrquota` and/or `grpquota` to the filesystem options in `/etc/fstab`.
2. Remount the filesystem.
3. Create the quota files and enable accounting.

```text
UUID=<uuid> /home ext4 defaults,usrquota,grpquota 0 2
```

```bash
mount -o remount /home
quotacheck -cugm /home
quotaon -v /home
```

## Set Limits

```bash
edquota -u alice
repquota -u /home
quota -u alice
```

| Limit | Meaning |
|-------|---------|
| Soft limit | May be exceeded temporarily |
| Hard limit | Absolute maximum |
| Grace period | Time allowed above the soft limit |

## Disable

```bash
quotaoff /home
```

## Note

Quota tools and mount options need a real filesystem and kernel support, which the
browser VM does not provide. This is a design-lab reference.

## Exam Note

Know the fstab options, `quotacheck`, `quotaon`, `edquota`, and `repquota`, and
explain soft vs hard limits.
