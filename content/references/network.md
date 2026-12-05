---
title: Networking basics
category: networking
tags: [network, tcp/ip, dns, gateway, subnet]
---
# Linux Networking Basics

Troubleshoot from the bottom up: link, address, route, name resolution, port,
application.

## Key Files and Commands

```bash
ip addr
ip route
cat /etc/resolv.conf
cat /etc/hosts
ss -ltnp
ping -c 3 192.0.2.1
traceroute example.com
```

## Addressing

| Concept | Meaning |
|---------|---------|
| IP address | Host identity on a network |
| Subnet mask / prefix | Which addresses are local |
| Default gateway | Router for non-local destinations |
| DNS resolver | Server that maps names to addresses |
| Port | Service endpoint on a host |

Example: `192.168.1.10/24` means the host is local to `192.168.1.0` through
`192.168.1.255`; everything else goes through the default gateway.

## Name Resolution Order

Most systems consult `/etc/nsswitch.conf`. By default, `/etc/hosts` is checked
before DNS. `getent hosts name` shows the result of the full lookup path.

## Listening Ports

```bash
ss -ltn
ss -ltnp | grep :80
```

## Useful Test Order

1. `ip addr` - is the interface up with an address?
2. `ip route` - is there a default route?
3. `ping gateway` - is the local network reachable?
4. `ping 8.8.8.8` - is routing and internet access working?
5. `getent hosts example.com` - is DNS working?
6. `ss -ltn` - is the service listening?
7. Check firewall rules and application logs.

## Exam Note

Be able to explain the roles of IP, mask, gateway, and DNS, and describe this
troubleshooting order.
