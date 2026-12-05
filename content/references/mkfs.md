---
title: mkfs
category: storage
tags: [mkfs, filesystem, format, ext4]
---
# mkfs - Make a Filesystem

`mkfs` creates a filesystem on a partition or logical volume. It destroys the
previous contents, so always confirm the device with `lsblk` first.

## Syntax

```bash
mkfs.TYPE [OPTIONS] DEVICE
```

## Examples

```bash
mkfs.ext4 /dev/sdb1
mkfs.xfs /dev/vgdata/lvdata
mkfs.ext4 -L data /dev/sdb1
blkid /dev/sdb1
```

## Common Filesystems

| Type | Typical use |
|------|-------------|
| ext4 | General-purpose default on Debian/Ubuntu |
| xfs | Large files and parallel I/O, default on RHEL |
| btrfs | Snapshots and checksums |
| vfat | EFI system partition and removable media |
| swap | Swap partitions or files (via mkswap) |

## Verify

```bash
lsblk -f
blkid
findmnt /data
```

## Warning

Formatting the wrong device erases data. Confirm the device name, size, and mount
status. Never run `mkfs` on a mounted filesystem.

## Exam Note

The sequence is: identify the disk, partition it, create the filesystem with
`mkfs.ext4`, read the UUID with `blkid`, mount it, then add an fstab entry.
