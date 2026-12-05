---
title: IPC
category: process
tags: [ipc, pipe, fifo, shared memory, message queue]
---
# Inter-Process Communication (IPC)

Processes need to exchange data and coordinate access to shared resources.
Linux provides several IPC mechanisms.

## Mechanisms

| Mechanism | Description | Use case |
|-----------|-------------|----------|
| Unnamed pipe | Byte stream between related processes | `ls | grep txt` |
| Named pipe (FIFO) | Byte stream through a filesystem path | Producer and consumer started separately |
| Message queue | Discrete messages with priorities | Task distribution |
| Shared memory | Common memory region | Fast large data exchange |
| Semaphore | Counter used for synchronisation | Protect shared memory |
| Socket | Bidirectional endpoint | Local or network communication |

## Named Pipe Example

```bash
mkfifo /root/logpipe
(echo "hello from the writer" > /root/logpipe &)
cat /root/logpipe > /root/pipe.out
test -p /root/logpipe && echo FIFO
```

A writer blocks until a reader opens the other end, and a reader blocks until data
arrives.

## Inspect IPC Objects

```bash
ipcs
ipcs -m        # shared memory
ipcs -q        # message queues
ipcs -s        # semaphores
ls -l /root/logpipe
```

## Exam Note

Explain the difference between an unnamed pipe (created by the shell, ends when the
processes exit) and a named pipe (persists as a special file). Shared memory is the
fastest IPC but requires explicit synchronisation.
