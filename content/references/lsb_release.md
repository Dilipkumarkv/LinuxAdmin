---
title: lsb_release
category: system
tags: [distribution, version, information]
---

# lsb_release — Print Distribution-Specific Information

Prints Linux Standard Base (LSB) and distribution-specific information.

## Syntax

```bash
lsb_release [OPTIONS]
```

## Common Options

| Option | Description |
|--------|-------------|
| `-a` | All information (distributor ID, description, release, codename) |
| `-i` | Distributor ID |
| `-d` | Description |
| `-r` | Release number |
| `-c` | Codename |

## Examples

```bash
lsb_release -a
# Distributor ID: Ubuntu
# Description:    Ubuntu 22.04.3 LTS
# Release:        22.04
# Codename:       jammy

lsb_release -d    # Description only
lsb_release -r    # Release only
```

## Exit Codes

- `0` — Success
- `1` — Failure

## Related

- `uname` — Kernel information
- `/etc/os-release` — Distribution information (modern standard)
