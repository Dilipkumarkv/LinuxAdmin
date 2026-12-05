---
title: Swap
category: system
tags: [swap, mkswap, swapon, swappiness]
---
# Swap Space

Swap is disk space the kernel uses for inactive anonymous pages when memory is
tight. It prevents immediate OOM kills but is much slower than RAM.

## Create and Enable a Swap File

```bash
fallocate -l 2G /swapfile
chmod 600 /swapfile
mkswap /swapfile
swapon /swapfile
swapon --show
free -h
```

## Make It Persistent

```text
/swapfile none swap sw 0 0
```

Add that line to `/etc/fstab`, then test with `swapon -a` or `mount -a`.

## Disable and Remove

```bash
swapoff /swapfile
# remove the fstab line
rm /swapfile
```

## Swappiness

```bash
cat /proc/sys/vm/swappiness
sysctl vm.swappiness=10
echo "vm.swappiness = 10" > /etc/sysctl.d/99-swap.conf
```

Values range from 0 to 200 on current kernels. A lower value tells the kernel to
prefer reclaiming page cache over swapping anonymous memory. The default is 60.

## Note

Swap does not fix a memory leak. Find and fix the process that keeps growing.
On virtual machines, a swap file is usually simpler than a swap partition.

## Exam Note

Know the order: create, `chmod 600`, `mkswap`, `swapon`, fstab, verify. Explain why
`swapoff` must happen before deleting the file.
