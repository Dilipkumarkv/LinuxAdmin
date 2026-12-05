---
title: SSH
category: networking
tags: [ssh, sshd, remote, hardening]
---
# SSH - Secure Shell

SSH provides encrypted remote login, command execution, and file transfer.
The client is `ssh`; the server daemon is `sshd`.

## Client Basics

```bash
ssh user@host
ssh -p 2222 user@host
ssh user@host "uptime"
ssh -v user@host             # verbose connection debugging
```

## Server Configuration

Main file: `/etc/ssh/sshd_config` (or a drop-in under `/etc/ssh/sshd_config.d/`).

```text
Port 2222
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
AllowUsers alice bob
MaxAuthTries 3
```

Validate and reload:

```bash
sshd -t
systemctl reload ssh
```

## Troubleshooting

```bash
ssh -v user@host
journalctl -u ssh -n 50
ss -ltnp | grep :22
```

Common causes: wrong key permissions, firewall blocking the port, `AllowUsers`
excluding the account, or the daemon not reloaded.

## Security Notes

Disable direct root login, prefer keys over passwords, restrict users, and keep
the daemon and client updated. Test a new configuration from a second session
before closing your working connection.

## Exam Note

Be able to name the client and server, the main configuration file, and four
hardening directives shown above.
