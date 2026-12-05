---
title: LVM
category: storage
tags: [lvm, pvcreate, vgcreate, lvcreate, lvextend]
---
# Logical Volume Management (LVM)

LVM inserts a flexible layer between physical disks and filesystems:

```text
Physical disks -> Physical Volumes (PV) -> Volume Group (VG) -> Logical Volumes (LV) -> filesystem
```

## Create

```bash
pvcreate /dev/sdb
vgcreate vgdata /dev/sdb
lvcreate -L 10G -n lvdata vgdata
mkfs.ext4 /dev/vgdata/lvdata
mount /dev/vgdata/lvdata /data
```

## Inspect

```bash
pvs
vgs
lvs
pvdisplay
vgdisplay
lvdisplay
```

## Extend Online

```bash
lvextend -L +5G -r /dev/vgdata/lvdata
df -h /data
```

The `-r` option resizes the filesystem with the logical volume. For XFS, growing
works online but shrinking does not.

## Add a Disk to a Volume Group

```bash
pvcreate /dev/sdc
vgextend vgdata /dev/sdc
```

## Snapshots

```bash
lvcreate -L 2G -s -n lvdata-snap /dev/vgdata/lvdata
```

Snapshots need spare space in the volume group and are not backups.

## Exam Note

Explain why LVM is more flexible than fixed partitions: volumes can span disks and
be resized without repartitioning. Know the three layer commands.
