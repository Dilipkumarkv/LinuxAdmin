---
title: cat
category: filesystem
tags: [read, file, concatenate]
---

# cat — Concatenate and Display Files

Reads files and outputs their content. Can combine multiple files.

## Syntax

```bash
cat [OPTIONS] [FILE...]
```

## Common Options

| Option | Description |
|--------|-------------|
| `-n` | Number all output lines |
| `-b` | Number non-blank lines |
| `-s` | Squeeze multiple blank lines |
| `-E` | Show $ at end of lines |
| `-T` | Show tabs as ^I |
| `-v` | Show non-printing characters |

## Examples

```bash
cat file.txt              # Display file
cat -n file.txt           # With line numbers
cat file1.txt file2.txt   # Concatenate files
cat > newfile.txt         # Create file from stdin (Ctrl+D to end)
cat << EOF > file.txt     # Heredoc
content here
EOF
```

## Related

- `tac` — Reverse cat (last line first)
- `less` — Pager for large files
- `head` / `tail` — First/last lines
- `grep` — Search within files

## Exit Codes

- `0` — Success
- `1` — Error (file not found, permission denied)
