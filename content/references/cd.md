---
title: cd
category: filesystem
tags: [directory, navigation, shell]
---
# cd - Change the Current Directory

`cd` is a shell built-in. It changes the working directory of the current shell,
so every later relative path is resolved from the new location.

## Syntax

```bash
cd [DIRECTORY]
```

## Examples

```bash
cd /etc                  # absolute path
cd ..                    # parent directory
cd ../..                 # two levels up
cd ~                     # home directory of the current user
cd -                     # previous directory
cd /var/log && pwd       # change, then confirm
```

## Special Paths

| Path | Meaning |
|------|---------|
| `.` | Current directory |
| `..` | Parent directory |
| `~` | Current user home |
| `-` | Previous working directory |
| `/` | Root of the filesystem tree |

## Common Errors

```text
cd: /root/nope: No such file or directory
```

This means the target does not exist, is misspelled, or you lack execute permission
on one of the parent directories. Check with `ls -ld` and `pwd`.

## Exam Note

`cd` changes only the current shell process and its children. A script that runs `cd`
does not move the parent shell that started it.
