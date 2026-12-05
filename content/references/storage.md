---
title: Partitions and disks
category: storage
tags: [disk, partition, fdisk, lsblk, parted]
---
# Disks and Partitions

A disk is divided into partitions, each holding a filesystem or swap area.
GPT is the modern partition table; MBR is the legacy format limited to 2 TiB
and four primary partitions.

## Inspect

```bash
lsblk
lsblk -f
blkid
fdisk -l
parted -l
df -h
```

## Create a Partition with fdisk

```bash
fdisk /dev/sdb
# n  create a new partition
# p  primary
# 1  partition number
# Enter  default first sector
# Enter  default last sector
# w  write the table and exit
partprobe /dev/sdb
```

## Format and Mount

```bash
mkfs.ext4 /dev/sdb1
blkid /dev/sdb1
mkdir -p /data
mount /dev/sdb1 /data
df -h /data
```

## Persistent Mount

```text
UUID=<uuid> /data ext4 defaults 0 2
```

Add it to `/etc/fstab` and test with `mount -a`.

## Warning

Partitioning and formatting destroy data. Confirm the device with `lsblk` and check
that it is not mounted before writing a new table.

## Exam Note

Know the order: identify, partition, reload the table, format, read the UUID,
mount, then persist the mount in fstab.
