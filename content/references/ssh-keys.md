---
title: SSH keys
category: security
tags: [ssh, keys, ssh-keygen, authorized_keys]
---
# SSH Key Authentication

Public-key authentication replaces passwords with a key pair: a private key that
stays on the client and a public key placed on the server.

## Generate a Key Pair

```bash
ssh-keygen -t ed25519 -C "alice@laptop"
ssh-keygen -t rsa -b 4096 -C "legacy server"
```

Files are created under `~/.ssh/`:

| File | Purpose |
|------|---------|
| `id_ed25519` | Private key, never share |
| `id_ed25519.pub` | Public key, copy to servers |
| `authorized_keys` | Public keys allowed to log in |
| `known_hosts` | Server host keys you have accepted |

## Deploy the Public Key

```bash
ssh-copy-id user@host
# or manually:
cat ~/.ssh/id_ed25519.pub | ssh user@host "mkdir -p ~/.ssh && cat >> ~/.ssh/authorized_keys"
```

## Permissions

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/id_ed25519
```

SSH refuses keys when permissions are too open. The home directory must also not be
group- or world-writable.

## How It Works

The server sends a challenge; the client signs it with the private key; the server
verifies the signature with the public key. The private key never travels over the
network.

## Exam Note

Know the purpose of each file and the permission modes. Explain why the private key
must never be copied to the server.
