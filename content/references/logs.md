---
title: Logs
category: system
tags: [logs, journalctl, syslog, auth.log]
---
# Linux Logs and Log Analysis

Logs are the primary evidence source for troubleshooting and security incidents.

## Common Log Locations

| Path | Contents |
|------|----------|
| `/var/log/syslog` | General system messages on Debian/Ubuntu |
| `/var/log/messages` | General messages on RHEL-family systems |
| `/var/log/auth.log` | Authentication and sudo events (Debian) |
| `/var/log/secure` | Authentication events (RHEL) |
| `/var/log/kern.log` | Kernel messages |
| `/var/log/dpkg.log` | Package install and removal history |
| `/var/log/nginx/` | Web server access and error logs |

## journalctl

```bash
journalctl -xe
journalctl -b -p err
journalctl -u ssh --since today
journalctl --since "1 hour ago"
journalctl -f
```

## Searching Logs

```bash
grep -c "Failed password" /var/log/auth.log
grep "Failed password" /var/log/auth.log | awk "{print $(NF-5)}" | sort | uniq -c | sort -nr
tail -n 100 /var/log/syslog
less +G /var/log/syslog
```

## Log Rotation

`logrotate` prevents logs from filling the disk. Configuration lives in
`/etc/logrotate.conf` and `/etc/logrotate.d/`.

## Security Note

An attacker may try to alter logs. Forward logs to a central server and use
`auditd` for tamper-resistant event records.

## Exam Note

Know the Debian and RHEL authentication log paths, and be able to count failed
logins and group them by source IP with grep, awk, sort, and uniq.
