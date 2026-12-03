---
title: If Statement
category: shell
tags: [conditional, test, control-flow, decision]
---

# If Statement — Conditional Execution

The if statement executes commands based on whether a condition is true or false.

## Syntax

```bash
if CONDITION; then
    COMMANDS
elif CONDITION; then
    COMMANDS
else
    COMMANDS
fi
```

## Test Command `[` and `[[`

```bash
# Traditional test (POSIX)
if [ $count -gt 10 ]; then
    echo "Greater"
fi

# Bash extended test (recommended)
if [[ $count -gt 10 ]]; then
    echo "Greater"
fi
```

## Numeric Comparisons

| Operator | Meaning | Example |
|----------|---------|---------|
| `-eq` | Equal | `[ $a -eq $b ]` |
| `-ne` | Not equal | `[ $a -ne $b ]` |
| `-lt` | Less than | `[ $a -lt $b ]` |
| `-le` | Less than or equal | `[ $a -le $b ]` |
| `-gt` | Greater than | `[ $a -gt $b ]` |
| `-ge` | Greater than or equal | `[ $a -ge $b ]` |

**Use arithmetic context for complex math:**
```bash
if (( count > 10 )); then
    echo "Greater"
fi
```

## String Comparisons

| Operator | Meaning | Example |
|----------|---------|---------|
| `=` | Equal | `[ "$a" = "$b" ]` |
| `!=` | Not equal | `[ "$a" != "$b" ]` |
| `-z` | Empty string | `[ -z "$str" ]` |
| `-n` | Non-empty string | `[ -n "$str" ]` |
| `<` | Lexicographically before | `[[ "$a" < "$b" ]]` |
| `>` | Lexicographically after | `[[ "$a" > "$b" ]]` |

**Always quote variables:** `[ "$var" = "value" ]`

## File Tests

| Operator | Meaning |
|----------|---------|
| `-e` | Exists |
| `-f` | Regular file |
| `-d` | Directory |
| `-r` | Readable |
| `-w` | Writable |
| `-x` | Executable |
| `-s` | Non-zero size |
| `-L` | Symbolic link |

```bash
if [ -f "/etc/passwd" ]; then
    echo "File exists"
fi

if [ -d "/home/user" ]; then
    echo "Directory exists"
fi
```

## Logical Operators

| Operator | `[` (POSIX) | `[[` (Bash) |
|----------|-------------|-------------|
| AND | `-a` | `&&` |
| OR | `-o` | `||` |
| NOT | `!` | `!` |

```bash
# POSIX
if [ $a -gt 10 -a $b -lt 20 ]; then ...

# Bash (recommended)
if [[ $a -gt 10 && $b -lt 20 ]]; then ...

# NOT
if [ ! -f "$file" ]; then ...
if [[ ! -f "$file" ]]; then ...
```

## Arithmetic Context

```bash
# Double parentheses for math
if (( count > 10 )); then
    echo "Greater"
fi

# Multiple conditions
if (( a > 10 && b < 20 )); then ...
if (( count % 2 == 0 )); then
    echo "Even"
fi
```

## String Pattern Matching (Bash)

```bash
if [[ $file == *.txt ]]; then
    echo "Text file"
fi

if [[ $str == *pattern* ]]; then
    echo "Contains pattern"
fi

# Regex
if [[ $email =~ ^[a-zA-Z0-9]+@[a-zA-Z0-9]+\.[a-z]+$ ]]; then
    echo "Valid email"
fi
```

## Else and Elif

```bash
if [ $score -ge 90 ]; then
    echo "A"
elif [ $score -ge 80 ]; then
    echo "B"
elif [ $score -ge 70 ]; then
    echo "C"
else
    echo "F"
fi
```

## Inline If (Ternary)

```bash
# Bash
result=$(( score >= 60 ? 1 : 0 ))

# Using &&
[ $count -gt 0 ] && echo "Positive" || echo "Zero or negative"
```

## Best Practices

1. **Always quote variables**: `[ "$var" = "value" ]`
2. **Use `[[` in Bash**: Better syntax, fewer bugs
3. **Use `(( ))` for math**: Cleaner syntax
4. **Indent consistently**: 4 spaces
5. **Use `elif` not nested `if`**: Cleaner

## Exit Codes

- Returns exit code of last executed command
- `0` if condition was true and then-block succeeded
- Non-zero if condition false and no else/elif matched

## Related

- `test` — Test command
- `case` — Pattern matching
- `(( ))` — Arithmetic evaluation
