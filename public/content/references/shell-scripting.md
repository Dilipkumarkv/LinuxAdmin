---
title: Shell Scripting
category: shell
tags: [script, automation, bash, scripting]
---

# Shell Scripting — Automate Tasks with Scripts

Shell scripts are files containing a series of commands that the shell executes sequentially.

## Basic Script Structure

```bash
#!/bin/bash
# This is a comment

# Commands go here
echo "Hello, World!"
```

## Creating and Running Scripts

```bash
# Create script
nano myscript.sh

# Add shebang and commands
#!/bin/bash
echo "Hello, $USER!"

# Make executable
chmod +x myscript.sh

# Run
./myscript.sh
# or
bash myscript.sh
```

## Shebang (#!)

The first line `#!/bin/bash` tells the system which interpreter to use.

| Shebang | Interpreter |
|---------|-------------|
| `#!/bin/bash` | Bash |
| `#!/bin/sh` | POSIX sh |
| `#!/usr/bin/env python3` | Python 3 |
| `#!/usr/bin/env node` | Node.js |

## Variables

```bash
# Define (no spaces around =)
name="LinuxAdmin"
count=42

# Use
echo $name
echo ${count}

# Special variables
$0     # Script name
$1-$9  # Arguments
$#     # Number of arguments
$@     # All arguments
$?     # Exit status of last command
$$     # Script PID
```

## Conditionals

```bash
# if statement
if [ $count -gt 10 ]; then
    echo "Greater than 10"
elif [ $count -eq 10 ]; then
    echo "Exactly 10"
else
    echo "Less than 10"
fi

# Test operators
# -eq, -ne, -lt, -le, -gt, -ge  (numeric)
# =, !=, -z, -n                  (string)
# -f, -d, -e, -r, -w, -x         (file)
```

## Loops

```bash
# For loop (range)
for i in {1..5}; do
    echo "Count: $i"
done

# For loop (list)
for file in *.txt; do
    echo "Processing $file"
done

# While loop
count=1
while [ $count -le 5 ]; do
    echo $count
    ((count++))
done
```

## Functions

```bash
greet() {
    echo "Hello, $1!"
}

greet "LinuxAdmin"
```

## Exit Codes

- `0` — Success
- `1-255` — Error (use `exit N` to set)

## Best Practices

1. Always use `#!/bin/bash` shebang
2. Use `set -euo pipefail` for robustness
2. Quote variables: `"$var"`
3. Use meaningful variable names
4. Comment your code
5. Test with `shellcheck`

## Related

- `chmod` — Make script executable
- `bash` — Run script
- `shellcheck` — Lint scripts
