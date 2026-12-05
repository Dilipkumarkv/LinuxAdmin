---
title: Kernel and modules
category: system
tags: [kernel, module, lsmod, modprobe]
---
# The Linux Kernel and Modules

The kernel is the privileged core of the operating system. It schedules processes,
manages memory, provides the filesystem layer, and talks to hardware through drivers.

## Kernel Space vs User Space

| Space | Privilege | What runs there |
|-------|-----------|-----------------|
| Kernel space | Full hardware access, ring 0 | Kernel, drivers, modules |
| User space | Restricted, ring 3 | Shells, services, applications |

User-space programs request kernel services through **system calls** such as
`open()`, `read()`, `fork()`, and `execve()`.

## Kernel Modules

Modules add drivers or features at runtime without rebuilding the kernel.

```bash
uname -r                  # kernel release
lsmod                     # loaded modules
cat /proc/modules         # same data, raw form
modinfo ext4              # details about one module
modprobe ext4             # load a module and its dependencies
modprobe -r ext4          # unload when unused
rmmod ext4                # unload directly (no dependency handling)
```

Configuration files:

| Path | Purpose |
|------|---------|
| `/lib/modules/$(uname -r)/` | Modules for the running kernel |
| `/etc/modules` | Modules loaded at boot on Debian |
| `/etc/modprobe.d/*.conf` | Module options and blacklists |

## Exam Note

`lsmod` lists loaded modules, `modprobe` loads or removes a module with dependency
handling, and `rmmod` removes a single module directly. Prefer `modprobe -r`.
