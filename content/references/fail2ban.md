---
title: Fail2Ban
category: security
tags: [fail2ban, brute force, ssh, jail]
---
# Fail2Ban

Fail2Ban watches log files and temporarily bans addresses that fail repeatedly.
It is commonly used to protect SSH.

## Configuration

Never edit `jail.conf` directly. Create `jail.local`:

```ini
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 3

[sshd]
enabled = true
port    = ssh
logpath = %(sshd_log)s
backend = %(sshd_backend)s
action  = iptables-multiport[name=sshd, port="ssh", protocol=tcp]
```

## Commands

```bash
apt install fail2ban
systemctl enable --now fail2ban
fail2ban-client status
fail2ban-client status sshd
fail2ban-client set sshd unbanip 203.0.113.10
```

## Fields

| Setting | Meaning |
|---------|---------|
| `maxretry` | Failures allowed inside the window |
| `findtime` | Counting window |
| `bantime` | Ban duration |
| `ignoreip` | Addresses never banned |

## Note

Fail2Ban needs a running service and firewall integration, so it is a design lab
in this browser course.

## Exam Note

Explain maxretry, findtime, and bantime, and why `jail.local` is used instead of
editing the packaged `jail.conf`.
