---
title: Security auditing
category: security
tags: [security, audit, incident, logs]
---
# Security Auditing and Incident Response

Auditing answers who did what, when, and from where. Incident response preserves
evidence and contains damage before restoring service.

## Evidence Sources

| Source | Evidence |
|--------|----------|
| `/var/log/auth.log` or `/var/log/secure` | Logins, sudo, SSH failures |
| `last`, `lastlog`, `who` | Login history and current sessions |
| `journalctl` | systemd services and kernel messages |
| `auditd` | File changes and system calls |
| `ps`, `ss` | Running processes and open ports |
| `find / -mtime` | Recently modified files |

## Investigation Commands

```bash
last -a | head -20
lastlog
who -a
grep "Failed password" /var/log/auth.log | tail
ausearch -m USER_LOGIN -ts today -i
ss -ltnp
ps aux --sort=-%cpu | head
```

## Response Order

1. Confirm and scope the incident.
2. Preserve logs and evidence before changing the system.
3. Contain: isolate the host, block the source, disable the account.
4. Eradicate the cause and patch the entry point.
5. Recover from known-good backups and verify integrity.
6. Document lessons learned.

## Hardening Checks

```bash
ss -ltn
ufw status
fail2ban-client status sshd
getent group sudo
find / -perm -4000 -type f 2>/dev/null
```

## Exam Note

Name the evidence sources for logins and file changes, and explain why evidence must
be preserved before remediation.
