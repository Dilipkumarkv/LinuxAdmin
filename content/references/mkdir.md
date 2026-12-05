---
title: mkdir
category: filesystem
tags: [directory, create, permissions]
---
# mkdir - Create Directories

`mkdir` creates one or more directories. With `-p` it also creates missing parents
and succeeds when the target already exists.

## Syntax

```bash
mkdir [OPTIONS] DIRECTORY...
```

## Common Options

| Option | Meaning |
|--------|---------|
| `-p` | Create parents as needed; do not fail if the directory exists |
| `-m MODE` | Set the mode (like chmod) instead of applying umask |
| `-v` | Print each directory created |

## Examples

```bash
mkdir /root/lab1
mkdir -p /root/lab1/{bin,etc,var,home}
mkdir -p /srv/app/releases/v1
mkdir -m 750 /srv/private
```

## Permissions

New directories are created with mode `777` minus the umask. A typical umask of
`022` therefore gives `755`. Use `-m` when the default is wrong:

```bash
umask           # e.g. 022
mkdir -m 700 ~/.secrets
```

## Exam Note

`mkdir -p` is idempotent: it is safe to run in a script even when the directory
already exists. Without `-p`, an existing path produces an error.
