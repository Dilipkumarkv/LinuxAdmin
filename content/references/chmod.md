---
title: chmod
category: filesystem
tags: [permissions, change, mode]
---

# chmod — Change File Mode Bits

Changes the permissions (mode) of files and directories.

## Syntax

```bash
chmod [OPTIONS] MODE FILE...
```

## Permission Types

| Symbol | Meaning | Octal |
|--------|---------|-------|
| `r` | Read | 4 |
| `w` | Write | 2 |
| `x` | Execute | 1 |

## Permission Classes

| Class | Symbol | Description |
|-------|--------|-------------|
| User (owner) | `u` | File owner |
| Group | `g` | File's group |
| Others | `o` | Everyone else |
| All | `a` | u + g + o |

## Symbolic Mode

```bash
# Add permission
chmod u+x script.sh          # Add execute for owner
chmod g+w file.txt           # Add write for group
chmod o-r file.txt           # Remove read for others
chmod a+r file.txt           # Add read for all

# Set exact permissions
chmod u=rwx,g=rx,o= file.sh  # Owner: rwx, Group: rx, Others: none

# Recursive
chmod -R u+rwX /path/to/dir  # Recursive, X = only dirs/files with execute
```

## Octal Mode

```bash
chmod 755 script.sh   # Owner: rwx (7), Group: rx (5), Others: rx (5)
chmod 644 file.txt    # Owner: rw (6), Group: r (4), Others: r (4)
chmod 600 secret.txt  # Owner: rw (6), Group: none (0), Others: none (0)
chmod 777 public/     # All permissions for all (avoid in production)
```

## Octal Values

| Octal | Binary | Permissions |
|-------|--------|-------------|
| 0 | 000 | --- |
| 1 | 001 | --x |
| 2 | 010 | -w- |
| 3 | 011 | -wx |
| 4 | 100 | r-- |
| 5 | 101 | r-x |
| 6 | 110 | rw- |
| 7 | 111 | rwx |

## Special Bits

| Bit | Octal | Symbol | Effect |
|-----|-------|--------|--------|
| SetUID | 4000 | `s` in user x | Run as file owner |
| SetGID | 2000 | `s` in group x | Run as file group / dir inherits group |
| Sticky | 1000 | `t` in other x | Only owner can delete (e.g., /tmp) |

## Examples

```bash
chmod +x script.sh           # Make executable
chmod 755 script.sh          # Standard script permissions
chmod 644 file.txt           # Standard file permissions
chmod 600 ~/.ssh/id_rsa      # Private key (owner only)
chmod 4755 /usr/bin/passwd   # SetUID
chmod 1777 /tmp              # Sticky bit
```

## Exit Codes

- `0` — Success
- `1` — Error

## Related

- `chown` — Change owner/group
- `umask` — Default permissions
- `ls -l` — View permissions
