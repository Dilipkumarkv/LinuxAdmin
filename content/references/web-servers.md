---
title: Web servers
category: servers
tags: [nginx, apache, virtual host, server block]
---
# Web Servers: Nginx and Apache

Both servers accept HTTP requests and return content, but their configuration
models differ.

## Nginx Server Block

```nginx
server {
    listen 80;
    server_name lab.example.com;
    root /var/www/html;
    index index.html;

    access_log /var/log/nginx/lab.access.log;
    error_log  /var/log/nginx/lab.error.log;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

Enable and test on Debian/Ubuntu:

```bash
ln -s /etc/nginx/sites-available/lab /etc/nginx/sites-enabled/lab
nginx -t
systemctl reload nginx
```

## Apache VirtualHost

```apache
<VirtualHost *:80>
    ServerName lab.example.com
    DocumentRoot /var/www/lab
    ErrorLog ${APACHE_LOG_DIR}/lab-error.log
    CustomLog ${APACHE_LOG_DIR}/lab-access.log combined
</VirtualHost>
```

```bash
a2ensite lab.conf
a2dissite 000-default.conf
apachectl configtest
systemctl reload apache2
```

## How a Virtual Host Is Selected

The client sends the `Host` header (or SNI for HTTPS). The server matches it
against `server_name` / `ServerName` and uses the matching site.

## Note

Web server daemons are not installed in the browser VM. Configuration labs are
validated as files; run `nginx -t` or `apachectl configtest` on a real server.

## Exam Note

Know the minimum directives: listen address, server name, document root, and log
paths. Explain name-based virtual hosting.
