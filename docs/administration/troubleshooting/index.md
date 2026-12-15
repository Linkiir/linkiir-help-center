---
title: Troubleshooting
---

# Troubleshooting

Start with the health endpoint and platform logs.

```bash
curl -s http://127.0.0.1:8080/api/health
```

A healthy response reports queue, Runtime, and Archiver checks. A short `degraded` state immediately after startup may be normal; a persistent state requires investigation.

Asked without signing in, as above, the endpoint answers the overall status and each check's `ok`, `warn` or `fail`, nothing more. The reason behind a warning or failure, the version and the uptime go only to a signed-in user: read them on the Dashboard's system status card.

## Guides

- [Linkiir Runtime Crashed](runtime-crash.md)
- [Crash Report Collection](crash-report.md)
- [Log Archiver Cannot Reach Queue or Database](log-archiver-connectivity.md)
- [A database driver is missing](../configurations/database-drivers.md#when-a-driver-is-missing) — `No ODBC driver manager was found` or `The ODBC driver "…" is not installed`

## First response checklist

1. Record the time and affected environment.
2. Preserve logs before restarting repeatedly.
3. Check disk, memory, and database capacity.
4. Check queue and network connectivity.
5. Determine whether one node, one workflow, Runtime, Archiver, or Grid is affected.
6. Avoid clearing queues or rewinding offsets until the failure is understood.
