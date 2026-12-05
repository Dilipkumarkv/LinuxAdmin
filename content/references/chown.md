---
title: chown
category: filesystem
tags: [ownership, user, group]
---
# chown - Change File Owner and Group

`chown` changes the user and/or group ownership of files and directories.
Only root can give a file to another user (regular users may change group to one
they belong to, subject to policy).

## Syntax

```bash
chown [OPTIONS] USER[:GROUP] FILE...
chgrp [OPTIONS] GROUP FILE...
```

## Examples

```bash
chown alice report.txt
chown alice:devteam project.txt
chown :devteam project.txt          # group only
chown -R www-data:www-data /var/www
chown -h alice link                 # change the link, not the target
```

## Options

| Option | Meaning |
|--------|---------|
| `-R` | Recursive |
| `-h` | Affect symbolic links instead of their targets |
| `-v` | Verbose |
| `--reference=FILE` | Copy ownership from another file |

## Verify

```bash
ls -l /var/www
stat -c "%U:%G %n" /var/www/index.html
```

## Shared Directories

For a shared project directory, set group ownership and the setgid bit so new
files inherit the directory group:

```bash
chgrp devteam /srv/project
chmod 2770 /srv/project
```

## Exam Note

`chown user:group` changes both; `chown user` changes only the user and leaves the
group unchanged. Use `-R` carefully: recursive ownership changes can break a system.
