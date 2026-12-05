---
title: RAID
category: storage
tags: [raid, mdadm, mirror, parity, rebuild]
---
# RAID - Redundant Array of Independent Disks

RAID combines disks for redundancy, performance, or both.

| Level | Minimum disks | Redundancy | Capacity |
|-------|---------------|------------|----------|
| RAID 0 | 2 | None | All disks |
| RAID 1 | 2 | One disk | Half |
| RAID 5 | 3 | One disk | N-1 disks |
| RAID 6 | 4 | Two disks | N-2 disks |
| RAID 10 | 4 | One per mirror | Half |

## Create a RAID 1 Array with mdadm

```bash
mdadm --create /dev/md0 --level=1 --raid-devices=2 /dev/sdb /dev/sdc
cat /proc/mdstat
mdadm --detail /dev/md0
mkfs.ext4 /dev/md0
```

## Handle a Failure

```bash
mdadm /dev/md0 --fail /dev/sdb
mdadm /dev/md0 --remove /dev/sdb
# replace the disk, then:
mdadm /dev/md0 --add /dev/sdd
cat /proc/mdstat
```

The rebuild progress appears in `/proc/mdstat`.

## Persist the Array

```bash
mdadm --detail --scan >> /etc/mdadm/mdadm.conf
update-initramfs -u
```

## Important

RAID is not a backup. It protects against disk failure, not deletion, corruption,
or ransomware. Keep off-site backups.

## Exam Note

Know RAID 0/1/5/10 trade-offs and the mdadm commands to create, fail, remove, add,
and monitor an array.
