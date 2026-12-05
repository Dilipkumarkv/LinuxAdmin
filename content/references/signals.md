---
title: Signals
category: process
tags: [signals, kill, SIGTERM, SIGKILL, nice]
---
# Signals and Process Priority

Signals are asynchronous notifications sent to a process. Administrators use them
to stop, reload, or pause services.

## Common Signals

| Signal | Number | Meaning |
|--------|--------|---------|
| SIGHUP | 1 | Hangup / reload configuration |
| SIGINT | 2 | Interrupt from Ctrl+C |
| SIGKILL | 9 | Force kill, cannot be caught |
| SIGTERM | 15 | Graceful termination request |
| SIGSTOP | 19 | Stop, cannot be caught |
| SIGCONT | 18 | Continue a stopped process |

## Commands

```bash
kill -TERM PID
kill -9 PID
kill -l
kill -0 PID              # test whether the process exists
pkill -f app.jar
pgrep -a sshd
```

## Graceful Shutdown

Always try `SIGTERM` first so the process can flush data and remove lock files.
Use `SIGKILL` only when the process is unresponsive, because it leaves no chance
for cleanup.

## nice and renice

Nice values range from `-20` (highest priority) to `19` (lowest).

```bash
nice -n 10 sleep 60
renice -n 5 -p PID
ps -o pid,ni,comm -p PID
```

Only root can lower a nice value (raise priority).

## Exam Note

Know the numbers for HUP, INT, KILL, and TERM, and why SIGTERM is preferred before
SIGKILL. Explain that nice affects CPU scheduling, not memory.
