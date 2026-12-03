---
title: shell
category: shell
tags: [bash, zsh, interpreter, command-line]
---

# Shell — Command-Line Interpreter

A shell is a program that takes commands from the user and gives them to the operating system to execute. It provides a command-line interface (CLI).

## Common Shells

| Shell | Description |
|-------|-------------|
| **bash** | Bourne Again Shell — default on most Linux distributions |
| **zsh** | Z Shell — extended features, better completion, themes |
| **fish** | Friendly Interactive Shell — user-friendly, syntax highlighting |
| **sh** | Bourne Shell — POSIX standard, minimal features |
| **ksh** | Korn Shell — compatible with sh, adds features |

## Identifying Current Shell

```bash
echo $SHELL      # Path to default shell
echo $0          # Current shell name
ps -p $$         # Process info for current shell
```

## Switching Shells

```bash
zsh              # Start zsh (if installed)
bash             # Start bash
exit             # Return to parent shell
chsh -s /bin/zsh # Change default shell permanently
```

## Shell Configuration Files

| Shell | Config Files |
|-------|--------------|
| bash  | ~/.bashrc, ~/.bash_profile, /etc/bash.bashrc |
| zsh   | ~/.zshrc, ~/.zprofile, /etc/zsh/zshrc |

## Exit Codes

- `0` — Success
- `1-255` — Various errors

## Related

- `chsh` — Change default shell
- `env` — Environment variables
- `ps` — Process status
