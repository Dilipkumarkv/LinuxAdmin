---
title: Variables
category: shell
tags: [variable, assignment, parameter, expansion]
---

# Variables — Store and Manipulate Data in Shell

Variables store values that can be referenced and manipulated in shell scripts.

## Defining Variables

```bash
# Syntax: name=value (NO spaces around =)
name="LinuxAdmin"
count=42
path="/home/user"

# Multiple assignment
a=1 b=2 c=3

# Read-only
readonly PI=3.14159

# Export to environment
export PATH="/usr/local/bin:$PATH"
```

## Naming Rules

- Letters, digits, underscore (`_`)
- Must start with letter or underscore
- Case-sensitive (`NAME` ≠ `name`)
- No spaces around `=`

## Using Variables

```bash
name="LinuxAdmin"

# Basic usage
echo $name          # LinuxAdmin
echo ${name}        # LinuxAdmin (same)

# With text
echo "Hello $name"      # Hello LinuxAdmin
echo "Hello ${name}!"   # Hello LinuxAdmin!
echo "Count: ${count}0" # Count: 420 (not count0)
```

## Special Variables

| Variable | Description |
|----------|-------------|
| `$0` | Script name |
| `$1`..`$9` | Positional parameters |
| `$@` | All arguments (preserves quoting) |
| `$*` | All arguments (single string) |
| `$#` | Number of arguments |
| `$?` | Exit status of last command |
| `$$` | Current process ID (PID) |
| `$!` | PID of last background job |
| `$_` | Last argument of previous command |

## Parameter Expansion

```bash
var="LinuxAdmin"

# Default values
${var:-default}      # Use default if unset/empty
${var:=default}      # Assign default if unset/empty
${var:?error}        # Error if unset/empty
${var:+alternate}    # Use alternate if set

# Substring
${var:0:5}           # First 5 chars: Linux
${var: -3}           # Last 3 chars: min (note space)
${var/Ad/Min}        # Replace first: MinuxAdmin
${var//Ad/Min}       # Replace all: MinuxMinin

# Length
${#var}              # 12

# Remove prefix/suffix
${var#Li*}           # nuxAdmin (shortest match)
${var##Li*}          # nuxAdmin (longest match)
${var%min}           # LinuxAd (shortest match)
${var%%min}          # LinuxAd (longest match)
```

## Arrays (Bash)

```bash
# Indexed array
fruits=("apple" "banana" "cherry")
echo ${fruits[0]}    # apple
echo ${fruits[@]}    # apple banana cherry
echo ${#fruits[@]}   # 3

# Associative array (declare -A)
declare -A colors
colors[red]="#FF0000"
colors[blue]="#0000FF"
echo ${colors[red]}  # #FF0000
```

## Exit Codes

- N/A (variables themselves don't have exit codes)

## Related

- `readonly` — Make variable read-only
- `unset` — Remove variable
- `export` — Export to environment
- `declare` — Declare variable attributes
