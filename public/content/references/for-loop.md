---
title: For Loop
category: shell
tags: [loop, iteration, bash, control-flow]
---

# For Loop — Iterate Over Lists and Ranges

The for loop iterates over a list of items, executing commands for each item.

## Syntax

```bash
for VARIABLE in LIST; do
    COMMANDS
done
```

## Looping Over Ranges

```bash
# Brace expansion (Bash)
for i in {1..5}; do
    echo "Number: $i"
done
# Output: 1 2 3 4 5

# With step (Bash 4+)
for i in {1..10..2}; do
    echo $i
done
# Output: 1 3 5 7 9

# Reverse
for i in {5..1}; do
    echo $i
done
```

## Looping Over Lists

```bash
# Explicit list
for fruit in apple banana cherry; do
    echo "Fruit: $fruit"
done

# From array
fruits=("apple" "banana" "cherry")
for fruit in "${fruits[@]}"; do
    echo "Fruit: $fruit"
done

# Command substitution
for file in $(ls *.txt); do
    echo "Processing: $file"
done

# Glob pattern (recommended)
for file in *.txt; do
    echo "Processing: $file"
done
```

## Loop Control

```bash
# Break - exit loop
for i in {1..10}; do
    if [ $i -eq 5 ]; then
        break
    fi
    echo $i
done
# Output: 1 2 3 4

# Continue - skip to next iteration
for i in {1..5}; do
    if [ $i -eq 3 ]; then
        continue
    fi
    echo $i
done
# Output: 1 2 4 5
```

## C-Style For Loop (Bash)

```bash
for ((i=1; i<=5; i++)); do
    echo $i
done

# With step
for ((i=0; i<10; i+=2)); do
    echo $i
done
```

## Nested Loops

```bash
for i in {1..3}; do
    for j in {a..c}; do
        echo "$i$j"
    done
done
# Output: 1a 1b 1c 2a 2b 2c 3a 3b 3c
```

## Practical Examples

```bash
# Process all .log files
for log in /var/log/*.log; do
    echo "Checking $log"
    tail -5 "$log"
done

# Create backup directories
for dir in backup_{01..12}; do
    mkdir -p "$dir"
done

# Count files in each subdirectory
for dir in */; do
    count=$(find "$dir" -type f | wc -l)
    echo "$dir: $count files"
done
```

## Exit Codes

- Returns exit code of last command executed
- `break` and `continue` don't affect exit code

## Related

- `while` — While loop
- `until` — Until loop
- `break` / `continue` — Loop control
