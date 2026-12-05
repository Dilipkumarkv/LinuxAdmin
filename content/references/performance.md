---
title: Performance tuning
category: system
tags: [performance, cpu, memory, iostat, vmstat]
---
# Linux Performance Tuning

Tune from evidence, not guesses. Measure a baseline, change one thing, and
measure again.

## The USE Method

For each resource check **Utilisation**, **Saturation**, and **Errors**:
CPU, memory, disk, and network.

## Tools

| Tool | Shows |
|------|-------|
| `uptime` | Load average and uptime |
| `top` / `htop` | Live per-process CPU and memory |
| `vmstat 1` | Run queue, swap, block I/O, CPU |
| `iostat -xz 1` | Per-device disk utilisation and latency |
| `free -m` | Memory and swap |
| `ss -s` | Socket summary |
| `df -h`, `du -sh` | Filesystem capacity |
| `pidstat 1` | Per-process CPU, memory, I/O |

## Reading Load Average

`uptime` shows three averages (1, 5, 15 minutes). Compare them with the number of
CPUs: a load of 4 on a 4-CPU host is roughly fully utilised, and sustained values
above that indicate saturation.

## Typical Actions

```bash
renice -n 10 -p PID
ionice -c3 -p PID
free -h
swapoff -a
df -h
```

Set limits on real hosts with systemd (`MemoryMax=`, `CPUQuota=`) or `ulimit`.

## Exam Note

Name the tool for each resource and explain the difference between utilisation
(how busy) and saturation (waiting). Adding swap is not a fix for a memory leak.
