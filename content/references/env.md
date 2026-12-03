---
title: Environment Variables
category: shell
tags: [environment, variables, configuration]
---

# Environment Variables

Environment variables are dynamic values that affect the behavior of processes. They are key-value pairs accessible by shells and programs.

## Common Environment Variables

| Variable | Description |
|----------|-------------|
| `PATH` | Colon-separated list of directories to search for executables |
| `HOME` | Current user's home directory |
| `USER` | Current username |
| `SHELL` | Path to current user's default shell |
| `PWD` | Present working directory |
| `OLDPWD` | Previous working directory |
| `LANG` | Locale setting |
| `TERM` | Terminal type |
| `EDITOR` | Default text editor |
| `HOSTNAME` | System hostname |

## Working with Variables

```bash
# View all
env
printenv

# View specific
echo $PATH
echo $HOME

# Set temporarily
export VAR="value"

# Set permanently (add to ~/.bashrc or ~/.zshrc)
export PATH="$PATH:/new/path"

# Unset
unset VAR
```

## Special Variables

| Variable | Description |
|----------|-------------|
| `$?` | Exit status of last command |
| `$$` | Current shell PID |
| `$!` | PID of last background job |
| `$#` | Number of positional parameters |
| `$@` | All positional parameters |
| `$0` | Script name |
| `$1..$9` | Positional parameters |

## PATH Variable

```bash
# View
echo $PATH

# Add directory temporarily
export PATH=$PATH:/opt/myapp/bin

# Add permanently (add to ~/.bashrc)
echo 'export PATH="$PATH:/opt/myapp/bin"' >> ~/.bashrc
```

## Exit Codes

- N/A (variables themselves don't have exit codes)

## Related

- `export` — Set environment variable
- `unset` — Remove variable
- `set` — Shell options
- `printenv` — Print all environment variables
