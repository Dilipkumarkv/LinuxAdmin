---
title: Permissions
category: filesystem
tags: [permissions, rwx, umask, sticky]
---
# Linux File Permissions

Every file has an owner, a group, and three permission classes: user (owner),
group, and others. Each class can read (`r`), write (`w`), and execute (`x`).

## Symbolic and Octal Values

| Symbol | Octal | File meaning | Directory meaning |
|--------|-------|--------------|-------------------|
| `r` | 4 | Read contents | List entries |
| `w` | 2 | Modify contents | Create or delete entries |
| `x` | 1 | Execute program | Enter the directory |

`chmod 640 file` means owner `rw-`, group `r--`, others `---`.

## Viewing Permissions

```bash
ls -l /etc/passwd
stat -c "%a %U:%G %n" /root/secure /root/secure/report.txt
```

```text
-rw-r----- 1 root root 1024 Jan  5 10:00 report.txt
```

The first character is the file type: `-` regular file, `d` directory, `l` symlink,
`p` named pipe, `s` socket, `b`/`c` block/character device.

## Special Bits

| Bit | Octal | Effect |
|-----|-------|--------|
| SetUID | 4000 | Program runs with the file owner's UID |
| SetGID | 2000 | Program runs with the file group; directories inherit group |
| Sticky | 1000 | Only owner can delete files in a shared directory (`/tmp`) |

## umask

New files are created with `666` and directories with `777`, minus the umask.
A umask of `022` gives `644` files and `755` directories.

```bash
umask
umask 027
```

## Exam Note

For a directory to be usable, the execute bit must be set. A file can be read only
when every parent directory also has execute permission for that user.
