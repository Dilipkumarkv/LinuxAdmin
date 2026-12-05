---
title: Shell basics
category: shell
tags: [shell, bash, quoting, redirection, pipes]
---
# Shell Basics

The shell reads commands, expands them, and asks the kernel to run the result.
Bash is the default interactive shell on most Linux systems.

## Command Structure

```bash
command [options] [arguments]
ls -l /var/log
```

## Quoting

| Form | Behaviour |
|------|-----------|
| `"double"` | Expands variables, preserves spaces |
| `'single'` | Literal text, no expansion |
| Backslash | Escapes the next character |

```bash
name="Linux Admin"
echo "Hello, $name"      # Hello, Linux Admin
echo 'Hello, $name'      # Hello, $name
```

## Redirection

| Operator | Effect |
|----------|--------|
| `>` | Write stdout to a file (truncates) |
| `>>` | Append stdout |
| `<` | Read stdin from a file |
| `2>` | Redirect stderr |
| `2>&1` | Send stderr to the same place as stdout |

```bash
ls /etc > /root/etc-list.txt
find / -name "*.conf" 2>/dev/null
command > /root/out.txt 2>&1
```

## Pipes and Exit Status

```bash
ps aux | grep ssh
grep -c error /var/log/syslog
echo $?                  # exit status of the last command: 0 means success
```

## Command Chaining

```bash
cmd1 && cmd2             # run cmd2 only if cmd1 succeeds
cmd1 || cmd2             # run cmd2 only if cmd1 fails
cmd1 ; cmd2              # run both, regardless of result
```

## Exam Note

Exit status `$?` is `0` for success and non-zero for failure. Scripts and cron jobs
depend on this convention.
