---
title: chage
category: users
tags: [password, aging, shadow, policy]
---
# chage - Change User Password Aging

`chage` manages the password-aging fields stored in `/etc/shadow`.

## Syntax

```bash
chage [OPTIONS] USER
```

## Options

| Option | Meaning | Shadow field |
|--------|---------|--------------|
| `-m DAYS` | Minimum days between changes | 4 |
| `-M DAYS` | Maximum password age | 5 |
| `-W DAYS` | Warning days before expiry | 6 |
| `-I DAYS` | Inactive days after expiry before lock | 7 |
| `-E DATE` | Account expiry date | 8 |
| `-l` | List current settings | |
| `-d 0` | Force a password change at next login | 3 |

## Examples

```bash
chage -l alice
chage -m 7 -M 90 -W 14 alice
chage -d 0 alice              # force change on next login
chage -E 2026-12-31 alice
```

## Shadow File Fields

```text
alice:$6$hash:19700:7:90:14:30:20000:
       ^hash  ^last ^min ^max ^warn ^inactive ^expire
```

## Exam Note

`-m` is minimum age, `-M` is maximum age, and `-W` is the warning period.
Forcing a change uses `chage -d 0`, not `-m 0`.
