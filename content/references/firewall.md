---
title: Firewalls
category: security
tags: [firewall, ufw, iptables, firewalld]
---
# Linux Firewalls

A host firewall filters traffic by address, port, protocol, and connection state.

## ufw (Debian/Ubuntu)

```bash
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw enable
ufw status verbose
```

## iptables

```bash
iptables -P INPUT DROP
iptables -P FORWARD DROP
iptables -P OUTPUT ACCEPT
iptables -A INPUT -i lo -j ACCEPT
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
iptables -A INPUT -p tcp --dport 22 -j ACCEPT
iptables -A INPUT -p tcp --dport 80 -j ACCEPT
iptables -A INPUT -p tcp --dport 443 -j ACCEPT
```

Rules are evaluated in order. A common mistake is a DROP rule before the ACCEPT
rules, or a default DROP policy before allowing established connections.

## firewalld (RHEL family)

```bash
firewall-cmd --permanent --add-service=ssh
firewall-cmd --permanent --add-service=http
firewall-cmd --permanent --add-service=https
firewall-cmd --reload
firewall-cmd --list-all
```

## Safety

Before enabling a remote firewall, confirm the SSH rule and keep console access.
Otherwise you can lock yourself out of the server.

## Note

Firewall tools are available only on real hosts, VMs, and privileged containers.
In this browser course, firewall labs are design exercises validated from files.

## Exam Note

Know the default-deny model and the three service ports 22, 80, and 443.
