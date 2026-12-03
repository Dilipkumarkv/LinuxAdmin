---
title: /proc Filesystem
category: system
tags: [proc, kernel, process, virtual, filesystem]
---

# /proc — Process and Kernel Information Filesystem

The `/proc` filesystem is a virtual filesystem that provides a window into the kernel's data structures. It doesn't exist on disk — it's generated on-the-fly by the kernel.

## Key Concepts

- **Virtual filesystem** — Not stored on disk, generated in memory
- **Process information** — One directory per PID
- **Kernel parameters** — Tunable kernel settings
- **Hardware info** — CPU, memory, devices, etc.

## Process Directories (`/proc/PID/`)

Each running process has a directory named by its PID:

| File | Description |
|------|-------------|
| `cmdline` | Command line arguments (null-separated) |
| `cwd` | Symlink to current working directory |
| `environ` | Environment variables (null-separated) |
| `exe` | Symlink to executable |
| `fd/` | Open file descriptors |
| `maps` | Memory mappings |
| `stat` | Process status (used by `ps`) |
| `status` | Human-readable process info |
| `cgroup` | Control group membership |
| `limits` | Resource limits |
| `mounts` | Mount points |
| `fd/` | Open file descriptors |

## System-Wide Information

| File | Description |
|------|-------------|
| `/proc/cpuinfo` | CPU information |
| `/proc/meminfo` | Memory usage |
| `/proc/uptime` | System uptime (seconds) |
| `/proc/version` | Kernel version |
| `/proc/modules` | Loaded kernel modules |
| `/proc/mounts` | Mounted filesystems |
| `/proc/partitions` | Disk partitions |
| `/proc/swaps` | Swap space usage |
| `/proc/net/` | Network statistics |
| `/proc/sys/` | Kernel parameters (writable) |
| `/proc/loadavg` | Load averages |
| `/proc/stat` | System statistics |

## Key Files Explained

### `/proc/uptime`

```
123456.78 987654.32
# First value: total uptime in seconds
# Second value: idle time in seconds (all CPUs)
```

```bash
# Get uptime in seconds
uptime_seconds=$(cat /proc/uptime | cut -d' ' -f1 | cut -d'.' -f1)
```

### `/proc/meminfo`

```
MemTotal:       16384000 kB
MemFree:         2048000 kB
MemAvailable:   10240000 kB
Buffers:         1024000 kB
Cached:          4096000 kB
SwapTotal:       2097152 kB
SwapFree:        1048576 kB
```

### `/proc/cpuinfo`

```
processor	: 0
vendor_id	: GenuineIntel
cpu family	: 6
model		: 158
model name	: Intel(R) Core(TM) i7-8650U CPU @ 1.90GHz
stepping	: 10
cpu MHz		: 1900.000
cache size	: 8192 KB
```

### `/proc/sys/` — Kernel Parameters (Writable)

```bash
# Read
cat /proc/sys/net/ipv4/ip_forward

# Write (requires root)
echo 1 > /proc/sys/net/ipv4/ip_forward

# Permanent (add to /etc/sysctl.conf)
net.ipv4.ip_forward = 1
```

### `/proc/loadavg`

```
0.15 0.10 0.05 2/150 12345
# 1-min, 5-min, 15-min load averages
# running/total processes
# last PID
```

## Common Use Cases

### Check System Uptime

```bash
uptime_seconds=$(cut -d' ' -f1 /proc/uptime | cut -d'.' -f1)
echo "Uptime: $((uptime_seconds / 3600)) hours"
```

### Get Process Info

```bash
# Current shell PID
echo $$

# Process status
cat /proc/$$/status

# Open file descriptors
ls -l /proc/$$/fd/
```

### Memory Usage

```bash
# Total memory in kB
mem_total=$(grep MemTotal /proc/meminfo | awk '{print $2}')
mem_free=$(grep MemFree /proc/meminfo | awk '{print $2}')
echo "Used: $((mem_total - mem_free)) kB"
```

### CPU Count

```bash
nproc                    # Simple
grep -c processor /proc/cpuinfo  # Detailed
```

## Exit Codes

- N/A (virtual filesystem)

## Security

- Process directories owned by process owner
- Root can see all processes
- Some files restricted (e.g., `/proc/kcore`)

## Related

- `ps` — Process listing
- `top` / `htop` — Interactive process viewer
- `sysctl` — Kernel parameter management
- `uptime` — Uptime command
- `free` — Memory usage
- `lscpu` — CPU information
