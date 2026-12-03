---
title: modinfo
category: kernel
tags: [modules, kernel, information]
---

# modinfo — Show Kernel Module Information

Displays detailed information about a kernel module.

## Syntax

```bash
modinfo [OPTIONS] MODULE_NAME
```

## Common Options

| Option | Description |
|--------|-------------|
| `-F FIELD`, `--field=FIELD` | Show only specific field |
| `-k KERNEL` | Specify kernel version |
| `-b BASE` | Specify module base directory |

## Fields Displayed

| Field | Description |
|-------|-------------|
| `filename` | Path to module file (.ko) |
| `version` | Module version |
| `license` | License (GPL, MIT, etc.) |
| `description` | Human-readable description |
| `author` | Module author |
| `srcversion` | Source version hash |
| `depends` | Comma-separated list of dependencies |
| `parm` | Module parameters (with descriptions) |
| `vermagic` | Kernel version magic string |

## Examples

```bash
modinfo virtio_net
# filename: /lib/modules/5.15.0-91-generic/kernel/drivers/virtio/virtio_net.ko
# version: 1.0.0
# license: GPL
# description: Virtio network driver
# author: Rusty Russell <rusty@rustcorp.com.au>
# depends: virtio_ring,virtio

modinfo -F depends virtio_net   # virtio_ring,virtio
modinfo -F parm virtio_net      # show parameters
```

## Exit Codes

- `0` — Success
- `1` — Error (module not found)

## Related

- `lsmod` — List loaded modules
- `modprobe` — Load/unload modules
- `rmmod` — Remove module
