---
title: Users and groups
category: users
tags: [useradd, groupadd, usermod, passwd]
---
# User and Group Management

Linux identifies accounts by numeric UID and GID. Names are mapped through
`/etc/passwd`, `/etc/group`, and `/etc/shadow`.

## Key Files

| File | Contents |
|------|----------|
| `/etc/passwd` | `name:x:UID:GID:GECOS:home:shell` |
| `/etc/shadow` | Password hash and aging fields (root only) |
| `/etc/group` | `name:x:GID:members` |
| `/etc/login.defs` | Defaults for UID ranges and password aging |

## Creating Accounts

```bash
groupadd devteam
useradd -m -s /bin/bash -G devteam alice
passwd alice
usermod -aG devteam bob
id alice
getent group devteam
```

| Option | Meaning |
|--------|---------|
| `-m` | Create the home directory |
| `-s` | Login shell |
| `-G` | Supplementary groups (with `-a` to append) |
| `-d` | Home directory path |
| `-e` | Account expiry date |

## Removing and Locking

```bash
usermod -L alice          # lock password
usermod -U alice          # unlock
userdel -r alice          # remove account and home
```

## Password Aging

```bash
chage -l alice
chage -m 7 -M 90 -W 14 alice
```

## Exam Note

Always use `usermod -aG` to add a supplementary group. Without `-a`, the `-G` option
replaces all existing supplementary groups.
