---
title: auditd
category: security
tags: [audit, auditd, ausearch, compliance]
---
# auditd - Linux Audit Daemon

`auditd` records security-relevant events: logins, privilege changes, file access,
and system calls. Rules are defined with `auditctl` and stored persistently in
`/etc/audit/rules.d/`.

## Commands

```bash
auditctl -s                              # status
auditctl -w /etc/passwd -p wa -k identity
auditctl -w /etc/shadow -p wa -k identity
auditctl -l                              # list rules
ausearch -k identity -i
ausearch -m USER_LOGIN -ts today
aureport --summary
```

## Rule Fields

| Field | Meaning |
|-------|---------|
| `-w PATH` | Watch a file or directory |
| `-p wa` | Trigger on write and attribute change |
| `-k KEY` | Searchable key |
| `-a always,exit -S execve` | Audit every command execution |

## Persistent Rules

```bash
# /etc/audit/rules.d/identity.rules
-w /etc/passwd -p wa -k identity
-w /etc/shadow -p wa -k identity
-w /etc/sudoers -p wa -k privilege
```

Then restart the service: `systemctl restart auditd`.

## Limitation

`auditd` needs kernel audit support and a running daemon, which the browser VM does
not provide. This reference is used in design labs that validate written rules.

## Exam Note

Know `auditctl -w`, `-p wa`, and `-k`, plus `ausearch -k` for retrieving events.
