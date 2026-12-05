---
title: SELinux and AppArmor
category: security
tags: [selinux, apparmor, mac, hardening]
---
# SELinux and AppArmor

Mandatory Access Control (MAC) confines programs even when they run as root.

## SELinux (RHEL family)

```bash
getenforce
setenforce 1                 # permissive -> enforcing until reboot
sestatus
ls -Z /var/www/html
semanage boolean -l
setsebool -P httpd_can_network_connect on
restorecon -Rv /var/www/html
ausearch -m avc -ts recent
```

| Mode | Behaviour |
|------|-----------|
| Enforcing | Denies and logs policy violations |
| Permissive | Logs but allows |
| Disabled | No policy enforcement |

Configuration lives in `/etc/selinux/config`; changing it requires a reboot.

## AppArmor (Debian/Ubuntu)

```bash
aa-status
aa-enforce /etc/apparmor.d/usr.sbin.nginx
aa-complain /etc/apparmor.d/usr.sbin.nginx
apparmor_parser -r /etc/apparmor.d/usr.sbin.nginx
```

Profiles are text files under `/etc/apparmor.d/` and are path based.

## Comparison

| SELinux | AppArmor |
|---------|----------|
| Labels every subject and object | Path-based profiles |
| More granular, steeper learning curve | Simpler and easier to read |
| Default on RHEL/Fedora | Default on Debian/Ubuntu |

## Note

MAC frameworks need kernel support and service confinement. They are covered as
design labs in this browser course.

## Exam Note

Know `getenforce`/`setenforce`, `aa-status`, and the enforcing vs permissive
distinction.
