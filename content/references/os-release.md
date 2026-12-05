---
title: /etc/os-release
category: system
tags: [distribution, version, release]
---
# /etc/os-release - Distribution Identification

`/etc/os-release` is the standard file that identifies a Linux distribution and
its version. Scripts should source it instead of guessing from file names.

## Example

```bash
cat /etc/os-release
```

```text
PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"
NAME="Debian GNU/Linux"
VERSION_ID="12"
VERSION="12 (bookworm)"
ID=debian
```

## Reading Individual Fields

```bash
. /etc/os-release && echo "$PRETTY_NAME"
grep ^VERSION_ID= /etc/os-release
```

## Why It Matters

Package names, repository URLs, and default service managers differ between
Debian/Ubuntu and RHEL/Fedora. Check the distribution before installing software.

## Related Files

| File | Purpose |
|------|---------|
| `/etc/os-release` | Standard, human-readable distribution data |
| `/usr/lib/os-release` | Vendor copy used as a fallback |
| `/etc/issue` | Text shown on the console login prompt |
| `/etc/debian_version` | Debian-specific version string |

## Exam Note

`uname -r` reports the **kernel** version; `/etc/os-release` reports the
**distribution** version. They are different things.
