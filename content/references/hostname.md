---
title: hostname
category: networking
tags: [hostname, system, identity]
---
# hostname - Show or Set the System Host Name

The host name identifies a machine on a network and appears in the shell prompt,
logs, and many service configurations.

## Syntax

```bash
hostname [OPTION]
hostnamectl [COMMAND]
```

## Examples

```bash
hostname                 # print the current host name
hostname -I              # print all IP addresses (space separated)
hostname -f              # print the fully qualified domain name
hostnamectl status       # detailed host name and OS information
```

## Permanent Change

On a real system the host name is stored in `/etc/hostname` and managed by systemd:

```bash
hostnamectl set-hostname web01.example.com
```

Also add the name to `/etc/hosts` so local resolution works:

```text
127.0.1.1 web01.example.com web01
```

## Exam Note

`hostname` prints the name only. Use `hostnamectl` or edit `/etc/hostname` to make a
permanent change, and update `/etc/hosts` so the name resolves locally.
