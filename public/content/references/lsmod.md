---
title: lsmod
category: kernel
tags: [modules, kernel, listing]
---

# lsmod — List Loaded Kernel Modules

Displays the status of modules in the Linux kernel. Reads from `/proc/modules`.

## Syntax

```bash
lsmod
```

## Output Columns

| Column | Description |
|--------|-------------|
| Module | Module name |
| Size | Size in bytes |
| Used by | Number of modules using this module and their names |

## Examples

```bash
lsmod                    # All loaded modules
lsmod | grep virtio      # Filter for virtio modules
lsmod | head -20         # First 20 modules
```

## Example Output

```
Module                  Size  Used by
virtio_net             45056  0
virtio_blk             32768  0
virtio_pci             24576  0
virtio_ring            24576  1 virtio_pci
```

## Related Files

- `/proc/modules` — Source of lsmod data
- `/sys/module/` — Module parameter sysfs interface

## Exit Codes

- `0` — Success
- `1` — Error

## Related

- `modinfo` — Module information
- `modprobe` — Load/unload modules
- `rmmod` — Remove module (without dependency handling)
