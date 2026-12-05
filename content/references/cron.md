---
title: cron
category: system
tags: [cron, crontab, at, scheduling]
---
# cron and at - Job Scheduling

`cron` runs recurring jobs. `at` and `batch` run one-time jobs.

## Crontab Format

```text
* * * * * command
| | | | |
| | | | +---- day of week (0-7, Sunday = 0 or 7)
| | | +------ month (1-12)
| | +-------- day of month (1-31)
| +---------- hour (0-23)
+------------ minute (0-59)
```

## Examples

```text
0 2 * * *      find /tmp -type f -mtime +7 -delete
0 * * * *      /root/bin/backup.sh
0 6 * * 1      /root/bin/weekly-report.sh
@reboot        /root/bin/startup.sh
*/5 * * * *    /usr/local/bin/check.sh
```

## Managing Crontabs

```bash
crontab -e            # edit your crontab
crontab -l            # list it
crontab -r            # remove it
crontab /root/mycron  # install a file
```

## Troubleshooting

| Symptom | Likely cause |
|---------|--------------|
| Works manually, fails in cron | Minimal PATH, wrong working directory |
| Permission denied | Script not executable |
| Command not found | Use absolute paths |
| Job skipped | Missing final newline in crontab, or syntax error |

Check mail or syslog: `grep CRON /var/log/syslog`, `journalctl -u cron`.

## One-Time Jobs

```bash
echo "/root/bin/report.sh" | at 23:00
at -f /root/bin/report.sh now + 10 minutes
atq
atrm JOB_ID
batch            # run when system load is low
```

## Exam Note

Remember the five fields in order and the `@reboot` shortcut. Use `at` for a single
delayed run and `cron` for repetition.
