---
title: systemd
category: system
tags: [systemd, services, unit, boot]
---
# systemd - Service and System Manager

systemd is PID 1 on most modern distributions. It starts services in parallel,
manages dependencies, and provides logging through the journal.

## Unit Types

| Unit | Purpose |
|------|---------|
| `.service` | A daemon or one-shot task |
| `.socket` | Socket activation |
| `.timer` | Scheduled activation, similar to cron |
| `.mount` | Filesystem mount point |
| `.target` | Group of units representing a system state |

## Everyday Commands

```bash
systemctl status ssh
systemctl start ssh
systemctl stop ssh
systemctl restart ssh
systemctl enable ssh          # start at boot
systemctl disable ssh
systemctl list-units --type=service
systemctl list-unit-files --state=enabled
```

## Logs

```bash
journalctl -u ssh -n 50
journalctl -b -p err
journalctl --since "1 hour ago"
```

## Writing a Unit

```ini
[Unit]
Description=Demo service
After=network.target

[Service]
ExecStart=/usr/local/bin/demo.sh
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

After creating a unit, run `systemctl daemon-reload`, then `enable --now demo`.

## Important Limitation

The browser VM used by this course is a user-mode environment. It does **not** run
systemd, so `systemctl` service labs are design exercises only. The commands above
are what you would run on a real server, VM, or container host.
