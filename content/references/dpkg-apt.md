---
title: dpkg and apt
category: packages
tags: [dpkg, apt, packages, debian]
---
# dpkg and apt

Debian-based systems use `dpkg` for individual `.deb` packages and `apt` for
repository-based installation with dependency resolution.

## dpkg

```bash
dpkg -i package.deb
dpkg -r package
dpkg -P package              # remove including configuration
dpkg -l                      # list installed packages
dpkg -l | grep ^ii
dpkg -L package              # files installed by a package
dpkg -S /usr/bin/ls          # which package owns a file
dpkg --configure -a
```

`dpkg` does **not** resolve dependencies. Use `apt -f install` if a dependency is
missing.

## apt

```bash
apt update                   # refresh repository metadata
apt upgrade -y
apt install -y tree
apt remove -y tree
apt purge tree
apt autoremove -y
apt search nginx
apt show nginx
apt list --installed
apt-cache policy tree
```

## Package States

In `dpkg -l`, the first two letters are the desired and current state. `ii` means
installed and configured; `rc` means removed but configuration remains.

## Exam Note

Explain the division of labour: `apt` works with repositories and resolves
dependencies, then calls `dpkg` to install the downloaded packages.
