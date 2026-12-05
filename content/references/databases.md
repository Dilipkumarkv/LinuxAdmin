---
title: Databases
category: servers
tags: [mysql, postgresql, backup, grant]
---
# Database Administration Basics

Web applications commonly use MySQL/MariaDB or PostgreSQL. The administration
tasks are similar: install, harden, create users, grant least privilege, back up,
and test restores.

## MySQL / MariaDB

```bash
apt install mysql-server
mysql_secure_installation
mysql -u root -p
```

```sql
CREATE DATABASE appdb;
CREATE USER 'appuser'@'localhost' IDENTIFIED BY 'strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE ON appdb.* TO 'appuser'@'localhost';
FLUSH PRIVILEGES;
```

## Backup and Restore

```bash
mysqldump -u root -p appdb > /backup/appdb.sql
mysql -u root -p appdb < /backup/appdb.sql
```

## PostgreSQL

```bash
sudo -u postgres psql
```

```sql
CREATE DATABASE appdb;
CREATE USER appuser WITH PASSWORD 'strong-password';
GRANT ALL PRIVILEGES ON DATABASE appdb TO appuser;
```

```bash
pg_dump appdb > /backup/appdb.sql
psql appdb < /backup/appdb.sql
```

## Hardening Checklist

- Remove anonymous users and test databases.
- Disable remote root login.
- Grant only the privileges the application needs.
- Keep the server off the public internet or firewall its port.
- Encrypt connections and store backups off-host.

## Note

Database servers cannot run in the browser VM. These labs are design exercises.

## Exam Note

Know `CREATE DATABASE`, `CREATE USER`, `GRANT`, `mysqldump`, and the equivalent
PostgreSQL commands.
