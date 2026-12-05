---
title: Repositories and dependencies
category: packages
tags: [apt, repository, sources.list, dependencies]
---
# Package Repositories and Dependencies

A repository is a collection of packages plus an index that `apt` reads.

## Sources

```text
# /etc/apt/sources.list or /etc/apt/sources.list.d/*.sources
deb http://archive.ubuntu.com/ubuntu jammy main restricted universe multiverse
deb http://archive.ubuntu.com/ubuntu jammy-updates main
deb http://security.ubuntu.com/ubuntu jammy-security main
```

| Component | Contents |
|-----------|----------|
| main | Officially supported free software |
| restricted | Supported non-free drivers |
| universe | Community-maintained free software |
| multiverse | Non-free software |

## Add a PPA (Ubuntu)

```bash
add-apt-repository ppa:deadsnakes/ppa
apt update
apt install python3.10
```

Only add repositories you trust: they can replace system packages.

## Fix Broken Dependencies

```bash
apt --fix-broken install
apt install -f
dpkg --configure -a
```

## Hold a Package

```bash
apt-mark hold nginx
apt-mark unhold nginx
apt-mark showhold
```

## Local Repository

```bash
dpkg-scanpackages . /dev/null > Packages
gzip -c Packages > Packages.gz
# sources.list: deb [trusted=yes] file:/srv/repo ./
```

## Exam Note

Know the sources.list fields and that `apt update` refreshes indexes while
`apt upgrade` installs newer versions.
