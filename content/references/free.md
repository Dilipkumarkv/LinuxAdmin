---
title: Memory tools
category: system
tags: [memory, free, swap, vmstat]
---
# Memory Monitoring

Linux uses free memory for caches to speed up I/O, so a low "free" value is not
automatically a problem. Look at **available** memory and swap activity.

## free

```bash
free -h
free -m
free -s 5        # refresh every 5 seconds
```

| Column | Meaning |
|--------|---------|
| total | Installed memory |
| used | Memory in active use |
| free | Completely unused memory |
| shared | tmpfs and shared segments |
| buff/cache | Reclaimable kernel caches |
| available | Estimate of memory available to new applications |

## Other Tools

```bash
vmstat 1 5        # si/so show swap-in and swap-out
ps aux --sort=-%mem | head
cat /proc/meminfo
smem -r           # per-process memory (if installed)
```

## Swap Activity

In `vmstat`, the `si` and `so` columns are swap-in and swap-out rates in KB/s.
Sustained non-zero values mean the system is under memory pressure.

## OOM Killer

When memory is exhausted the kernel may kill a process. Check `dmesg` for
`Out of memory: Killed process`.

## Exam Note

Know the difference between `free` and `available`. A server with little free memory
but lots of buff/cache and zero swap activity is usually healthy.
