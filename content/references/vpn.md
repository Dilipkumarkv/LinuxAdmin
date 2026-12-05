---
title: VPN
category: networking
tags: [vpn, wireguard, openvpn, tunnel]
---
# Virtual Private Networks

A VPN creates an encrypted tunnel between a client and a private network,
so internal services are not exposed directly to the internet.

## WireGuard Outline

```bash
wg genkey | tee privatekey | wg pubkey > publickey
```

Server `/etc/wireguard/wg0.conf`:

```ini
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <server-private-key>

[Peer]
PublicKey = <client-public-key>
AllowedIPs = 10.8.0.2/32
```

Client configuration uses the server public key and endpoint, with
`AllowedIPs = 10.8.0.0/24` for split tunnelling or `0.0.0.0/0` for full tunnel.

## Commands

```bash
wg-quick up wg0
wg show
wg-quick down wg0
systemctl enable --now wg-quick@wg0
```

## OpenVPN

OpenVPN uses certificates and a `.ovpn` client profile. It is mature and widely
supported but generally heavier than WireGuard.

## Firewall

Allow only the VPN UDP port on the public interface and block direct access to
internal service ports from the internet.

## Note

VPN daemons need kernel networking support and a real host. This browser course
treats VPN setup as a design lab.

## Exam Note

Explain the difference between exposing a service through a firewall port and
requiring an authenticated VPN tunnel. Know the WireGuard concepts: interface,
peer, public key, endpoint, and AllowedIPs.
