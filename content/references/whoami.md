---
title: whoami
category: users
tags: [identity, user, account]
---
# whoami - Print the Effective User Name

`whoami` prints the user name associated with the current effective user ID.
It answers the question a Linux administrator asks first: **who is running this shell?**

## Syntax

```bash
whoami
```

## Examples

```bash
whoami                 # e.g. root or student
sudo whoami            # usually root
id -un                 # alternative that prints the effective user name
```

## Related Commands

| Command | Shows |
|---------|-------|
| `whoami` | Effective user name |
| `id` | UID, GID, and all groups |
| `who` | Users logged in to the machine |
| `logname` | Original login name, even after `su` |

## Exam Note

`whoami` reports the **effective** user, so after `su` or `sudo` it changes.
That makes it useful for confirming which account a script or sudo rule actually used.
