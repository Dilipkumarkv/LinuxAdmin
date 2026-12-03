---
title: date
category: system
tags: [time, date, timestamp, formatting]
---

# date — Display or Set System Date and Time

Displays or sets the system date and time with flexible formatting.

## Syntax

```bash
date [OPTIONS] [+FORMAT]
```

## Common Format Specifiers

| Specifier | Description | Example |
|-----------|-------------|---------|
| `%Y` | Year (4 digits) | 2024 |
| `%y` | Year (2 digits) | 24 |
| `%m` | Month (01-12) | 01 |
| `%d` | Day of month (01-31) | 05 |
| `%H` | Hour (00-23) | 14 |
| `%I` | Hour (01-12) | 02 |
| `%M` | Minutes (00-59) | 30 |
| `%S` | Seconds (00-59) | 45 |
| `%p` | AM/PM | PM |
| `%A` | Weekday name | Monday |
| `%a` | Abbreviated weekday | Mon |
| `%B` | Month name | January |
| `%b` | Abbreviated month | Jan |
| `%j` | Day of year (001-366) | 005 |
| `%u` | Day of week (1-7) | 1 (Mon) |
| `%U` | Week of year (Sun first) | 01 |
| `%V` | ISO week of year | 01 |
| `%s` | Seconds since epoch | 1704478200 |
| `%N` | Nanoseconds | 123456789 |
| `%Z` | Timezone | IST |
| `%z` | Timezone offset | +0530 |

## Common Format Strings

```bash
# ISO 8601
date +%Y-%m-%d           # 2024-01-15
date +%Y-%m-%dT%H:%M:%S  # 2024-01-15T14:30:00

# Human readable
date +"%A, %B %d, %Y"    # Monday, January 15, 2024
date +"%r"               # 02:30:45 PM

# Unix timestamp
date +%s                 # 1704478200

# Custom
date +"%Y%m%d_%H%M%S"    # 20240115_143000 (good for filenames)
```

## Common Options

| Option | Description |
|--------|-------------|
| `-d STRING`, `--date=STRING` | Display time described by STRING |
| `-u`, `--utc` | Display UTC time |
| `-r FILE`, `--reference=FILE` | File modification time |
| `-R`, `--rfc-email` | RFC 2822 format |
| `-I`, `--iso-8601` | ISO 8601 format |
| `-s STRING`, `--set=STRING` | Set system time (root) |

## Date Arithmetic with `-d`

```bash
# Relative dates
date -d "tomorrow"
date -d "yesterday"
date -d "next Monday"
date -d "last Friday"
date -d "2 weeks"
date -d "3 days ago"
date -d "1 month"
date -d "next year"

# Specific format
date -d "2024-12-25" +"%A"
# Wednesday

# Relative to a date
date -d "2024-01-15 + 2 weeks" +"%Y-%m-%d"
```

## Setting System Time (Root)

```bash
# Set date
date -s "2024-01-15 14:30:00"

# Set from hardware clock
hwclock --systohc

# Sync with NTP
ntpdate pool.ntp.org
timedatectl set-ntp true
```

## Timezone

```bash
# List timezones
timedatectl list-timezones

# Set timezone
timedatectl set-timezone Asia/Kolkata

# View current
timedatectl
```

## Scripting Examples

```bash
# Log with timestamp
log() {
    echo "[$(date +'%Y-%m-%d %H:%M:%S')] $*"
}

log "Script started"
# [2024-01-15 14:30:00] Script started

# Timestamp for filenames
backup_file="backup_$(date +%Y%m%d_%H%M%S).tar.gz"

# Time elapsed
start=$(date +%s)
# ... commands ...
end=$(date +%s)
elapsed=$((end - start))
echo "Elapsed: ${elapsed}s"
```

## Format Examples Table

| Command | Output |
|---------|--------|
| `date` | Mon Jan 15 14:30:00 IST 2024 |
| `date -u` | Mon Jan 15 09:00:00 UTC 2024 |
| `date +%F` | 2024-01-15 |
| `date +%T` | 14:30:00 |
| `date +%s` | 1704478200 |
| `date -R` | Mon, 15 Jan 2024 14:30:00 +0530 |
| `date -I` | 2024-01-15 |
| `date -Iseconds` | 2024-01-15T14:30:00+05:30 |

## Exit Codes

- `0` — Success
- `1` — Error (invalid format, permission denied for set)

## Related

- `timedatectl` — System time management
- `hwclock` — Hardware clock
- `ntpdate` / `chronyd` — NTP sync
- `cal` / `ncal` — Calendar
