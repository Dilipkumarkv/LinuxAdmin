---
title: ACLs
category: filesystem
tags: [acl, setfacl, getfacl, permissions]
---
# Access Control Lists (ACLs)

Standard permissions allow only one owner, one group, and others. ACLs add
fine-grained entries for additional users and groups.

## Commands

```bash
getfacl /srv/project
setfacl -m u:alice:rwx /srv/project
setfacl -m g:devteam:rwx /srv/project
setfacl -x u:alice /srv/project
setfacl -b /srv/project                 # remove all ACL entries
```

## Default ACLs for Directories

```bash
setfacl -d -m g:devteam:rwx /srv/project
setfacl -d -m u:alice:rx /srv/project
```

Default entries apply to newly created files and directories under that directory.

## Example Output

```text
# file: srv/project
# owner: root
# group: devteam
user::rwx
user:alice:rwx
group::rwx
mask::rwx
other::---
default:user::rwx
default:group:devteam:rwx
default:other::---
```

## The Mask

When an ACL is present, `ls -l` shows a `+` after the mode. The group permission
field becomes the ACL **mask**, which limits the maximum permissions for named
users, named groups, and the owning group.

## Exam Note

Use ACLs when a second user or group needs access without changing the file's
primary group. Check the result with `getfacl`, and remember the mask.
