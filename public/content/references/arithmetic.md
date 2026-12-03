---
title: Arithmetic
category: shell
tags: [math, calculation, arithmetic, bash]
---

# Arithmetic — Mathematical Operations in Shell

Bash supports integer arithmetic with several syntaxes.

## Arithmetic Expansion `$(( ))`

```bash
# Basic operations
result=$(( 2 + 3 ))      # 5
result=$(( 10 - 4 ))     # 6
result=$(( 6 * 7 ))      # 42
result=$(( 20 / 3 ))     # 6 (integer division)
result=$(( 20 % 3 ))     # 2 (modulo)
result=$(( 2 ** 3 ))     # 8 (exponentiation)

# With variables
a=10
b=3
sum=$(( a + b ))
diff=$(( a - b ))
prod=$(( a * b ))
quot=$(( a / b ))
rem=$(( a % b ))
```

## Compound Assignment

```bash
count=0
(( count++ ))        # Increment
(( count-- ))        # Decrement
(( count += 5 ))     # Add 5
(( count -= 2 ))     # Subtract 2
(( count *= 2 ))     # Multiply by 2
(( count /= 3 ))     # Divide by 3
(( count %= 5 ))     # Modulo 5
```

## Arithmetic in Conditionals

```bash
# Double parentheses for math conditions
if (( count > 10 )); then
    echo "Greater than 10"
fi

if (( a > b && a < 100 )); then
    echo "Between"
fi

# Even/odd
if (( number % 2 == 0 )); then
    echo "Even"
else
    echo "Odd"
fi
```

## Arithmetic in Loops

```bash
# C-style for loop
for (( i=1; i<=10; i++ )); do
    echo $i
done

for (( i=10; i>=1; i-- )); do
    echo $i
done

# With step
for (( i=0; i<10; i+=2 )); do
    echo $i
done
```

## let Command

```bash
let "result = 2 + 3"
let "count += 1"
let "a = 5 * 6"
```

## declare -i (Integer Attribute)

```bash
declare -i count=0
count=count+1       # No $(( )) needed
count=$count*2
echo $count         # 2
```

## Operator Precedence (High to Low)

| Precedence | Operators |
|------------|-----------|
| 1 | `++`, `--` (post) |
| 2 | `++`, `--` (pre), `+`, `-`, `!`, `~` |
| 3 | `**` |
| 4 | `*`, `/`, `%` |
| 5 | `+`, `-` |
| 6 | `<<`, `>>` |
| 7 | `<`, `<=`, `>`, `>=` |
| 8 | `==`, `!=` |
| 9 | `&` |
| 10 | `^` |
| 11 | `\|` |
| 12 | `&&` |
| 12 | `\|\|` |
| 13 | `? :` (ternary) |
| 14 | `=`, `+=`, `-=`, etc. |

## Base Conversion

```bash
# Different bases
echo $(( 0xFF ))      # 255 (hex)
echo $(( 010 ))       # 8 (octal)
echo $(( 2#1010 ))    # 10 (binary)
echo $(( 8#10 ))      # 8 (octal)

# Convert to different base
printf "%x\n" 255     # ff
printf "%o\n" 255     # 377
printf "%d\n" 0xFF    # 255
```

## Random Numbers

```bash
# $RANDOM (0-32767)
echo $RANDOM
echo $(( RANDOM % 100 ))    # 0-99
echo $(( RANDOM % 10 + 1 )) # 1-10
```

## Floating Point (Not Native)

Bash only does integer arithmetic. For floating point:

```bash
# Using bc
echo "3.14 * 2" | bc        # 6.28
echo "scale=2; 10/3" | bc   # 3.33

# Using awk
awk "BEGIN {print 3.14 * 2}"  # 6.28

# Using Python
python3 -c "print(3.14 * 2)"
```

## Exit Codes

- Returns exit code of last expression
- `0` if result is non-zero
- `1` if result is zero

## Related

- `let` — Arithmetic command
- `declare -i` — Integer variable
- `bc` — Arbitrary precision calculator
- `expr` — Expression evaluator (legacy)
