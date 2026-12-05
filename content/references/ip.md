---
title: IP commands
category: networking
tags: [ip, interface, route, address]
---
# ip - Network Configuration

The `ip` command from iproute2 replaces the legacy `ifconfig`, `route`, and `arp`
tools on modern Linux.

## Addresses

```bash
ip addr show
ip -br addr
ip addr add 192.168.1.50/24 dev eth0
ip addr del 192.168.1.50/24 dev eth0
```

## Links

```bash
ip link show
ip link set eth0 up
ip link set eth0 down
```

## Routes

```bash
ip route show
ip route add default via 192.168.1.1
ip route get 8.8.8.8
```

## Neighbours and Sockets

```bash
ip neigh
ss -ltnp
ss -s
```

## Persistence

Changes made with `ip` are temporary. On a real server, configure the address in
Netplan (Ubuntu), NetworkManager, or `/etc/network/interfaces` (Debian), depending
on the distribution.

## Exam Note

`ip addr` shows addresses, `ip link` shows interface state, and `ip route` shows
the routing table. Know the modern replacement for `ifconfig` and `netstat`.
