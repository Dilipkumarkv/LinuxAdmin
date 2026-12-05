---
title: Backup commands
category: storage
tags: [backup, tar, rsync, restore]
---
# Backup Commands

A backup is only trustworthy when it has been restored successfully. Plan for
three copies, on two media, with one copy off-site (the 3-2-1 rule).

## tar Archives

```bash
tar -czf /backup/project.tar.gz -C /root project   # create gzip archive
tar -tzf /backup/project.tar.gz                    # list contents
tar -xzf /backup/project.tar.gz -C /restore       # extract
tar -cjf /backup/etc.tar.bz2 /etc                   # bzip2 archive
```

| Flag | Meaning |
|------|---------|
| `c` | Create |
| `x` | Extract |
| `t` | List |
| `z` | gzip |
| `j` | bzip2 |
| `J` | xz |
| `f` | Archive file name |
| `v` | Verbose |

## rsync

```bash
rsync -av /root/project/ /backup/project/
rsync -av --delete /srv/www/ backup@host:/backup/www/
rsync -avz -e ssh /data/ user@host:/backup/data/
```

The trailing slash matters: `/data/` copies the contents, `/data` copies the
directory itself.

## Verification

```bash
sha256sum project.tar.gz > project.tar.gz.sha256
sha256sum -c project.tar.gz.sha256
du -h project.tar.gz
```

## Scheduling

Run backups from cron and keep a retention policy. Always test a restore into a
separate directory before relying on the archive.

## Exam Note

Know `tar -czf`, `tar -tzf`, `tar -xzf`, and an rsync command with `-av`.
Explain why restore testing and off-site copies are part of the backup plan.
