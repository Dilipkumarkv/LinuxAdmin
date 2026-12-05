---
title: TLS and load balancing
category: servers
tags: [tls, https, nginx, upstream, load balancing]
---
# TLS and Load Balancing

TLS encrypts HTTP traffic. A load balancer distributes requests across several
backend servers.

## Nginx TLS Server

```nginx
server {
    listen 443 ssl;
    server_name example.com;

    ssl_certificate     /etc/ssl/certs/example.crt;
    ssl_certificate_key /etc/ssl/private/example.key;
    ssl_protocols       TLSv1.2 TLSv1.3;

    location / {
        proxy_pass http://backend;
    }
}

server {
    listen 80;
    server_name example.com;
    return 301 https://$host$request_uri;
}
```

## Upstream Pool

```nginx
upstream backend {
    server 10.0.0.11:80;
    server 10.0.0.12:80;
}
```

Nginx uses round-robin by default. Options include `weight=`, `backup`,
`ip_hash`, and health checks (active checks require Nginx Plus or a module).

## Certificates

```bash
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout example.key -out example.crt -subj "/CN=example.com"
```

For public sites use Let's Encrypt with `certbot`. Never commit private keys.

## Session Persistence

If the application stores sessions locally, enable sticky sessions (`ip_hash`)
or move sessions to a shared store such as Redis.

## Exam Note

Know `listen 443 ssl`, the certificate directives, `upstream`, `proxy_pass`, and the
HTTP-to-HTTPS redirect.
