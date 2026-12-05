---
title: sudo and sudoers
category: users
tags: [sudo, sudoers, privilege, visudo]
---
# sudo and sudoers

`sudo` lets a permitted user run a command as another user, usually root,
without sharing the root password. Rules live in `/etc/sudoers` and
`/etc/sudoers.d/`.

## Basic Use

```bash
sudo apt update
sudo -u www-data whoami
sudo -l
```

## Rule Syntax

```text
%devteam ALL=(ALL) NOPASSWD: /usr/bin/apt, /usr/bin/systemctl
```

| Field | Meaning |
|-------|---------|
| `%devteam` | Group (a leading `%` means group) |
| `ALL` | All hosts |
| `(ALL)` | May run as any user |
| `NOPASSWD:` | No password prompt |
| Command list | Exact commands allowed |

## Drop-in Files

```bash
visudo -f /etc/sudoers.d/devteam
chmod 440 /etc/sudoers.d/devteam
visudo -cf /etc/sudoers.d/devteam     # syntax check
```

Files in `/etc/sudoers.d/` must not contain a dot or end with `~`, and should be
mode `0440`.

## Least Privilege

Prefer command-specific rules over `ALL=(ALL) ALL`. A compromised account can then
only run the listed commands. Avoid `NOPASSWD` for shells and editors, which can
escape to a root shell.

## Exam Note

Know the four fields of a sudoers rule and why `visudo` is used: it locks the file
and validates syntax before saving, preventing a broken sudo configuration.
