---
title: Message History Is Not Being Recorded
---

# Message History Is Not Being Recorded

Symptom: workflows are running and delivering messages, but log search returns nothing recent, or stops at a point in time.

Message history is written in the background by the Log Archiver, which needs both the message broker and the Log DB. Either side failing produces the same visible symptom.

## Confirm the symptom first

Records appear in log search a moment after the event, not instantly. Before investigating, confirm you are looking at a real gap:

1. Send a test message through a DEV workflow.
2. Wait ten seconds.
3. Search for it.

If it appears, there is no fault — you were looking too soon. If it does not, continue.

Also confirm the workflow is actually processing. A node in `STOPPED` or `ERRORED` produces no messages to record. Check node state before assuming a history problem.

## Narrow it down

```powershell
Invoke-RestMethod http://127.0.0.1:8080/api/health
```

```bash
curl -s http://127.0.0.1:8080/api/health
```

Note which of `checks.archiver` and `checks.queue` is not `ok`. Each component's reason is shown on the Dashboard's system status card; `/api/health` gives it only to a signed-in request, not to `curl` without a session.

| What you see | Where the problem is |
| --- | --- |
| Queue check fails | Broker connectivity |
| Queue fine, archiver reports database errors | Log DB connectivity or permissions |
| Both fine, history still missing | The Archiver is behind, or has no instances |
| History stops at a specific time and never resumes | Check for an error at that timestamp in the service logs |

## Broker side

- Resolve every bootstrap hostname from the Linkiir host.
- Test TCP reachability to each broker port.
- Verify the SASL username, password, and mechanism.
- Verify the CA certificate path resolves on the Linkiir host — in Docker, that means the path **inside the container**.
- Confirm the service account can read Linkiir's topics and commit consumer-group offsets. Missing offset-commit permission is easy to overlook and produces exactly this symptom.

A connection test is available without any Kafka tooling installed: the plug button beside each broker in **Settings → Queue → Broker**, in edit mode. It reports what failed, so a wrong port is not mistaken for a wrong password, and on an external broker it also checks the account may create, write and read topics. See [Testing the connection](../configurations/kafka-redpanda.md#testing-the-connection).

## Log DB side

- Verify host, port, database name, and credentials.
- Confirm the database's client driver is installed on the Archiver host: Microsoft **ODBC Driver 18 for SQL Server** for MS SQL, psqlODBC for PostgreSQL, Oracle Instant Client for Oracle, and libmysqlclient or MariaDB Connector/C for MySQL/MariaDB. See [Database Drivers](../configurations/database-drivers.md).
- For Oracle and MySQL/MariaDB, **Test Connection** reports the Archiver and the Grid separately. If only one fails, the problem is on that side: usually the Archiver's client library, or a CA certificate or TNS file the Grid's account can't read.
- Confirm the account can read and write the Linkiir schema, and could create it during installation or upgrade.
- Check free disk space and, on an external database, its log capacity: the transaction log on MS SQL, WAL on PostgreSQL, redo and archive logs on Oracle, binary logs on MySQL/MariaDB. A full disk stops history cleanly and silently.
- Confirm firewall and TLS rules between the Linkiir host and the database.
- On SQLite, confirm only one Archiver is configured. SQLite does not support concurrent writers.
- On MySQL/MariaDB, an Archiver that won't start with a message naming `max_allowed_packet` needs that server setting raised, or **Max Payload Size** lowered. See [Log Archive Database](../configurations/log-archive-database.md#mysql--mariadb).

## History stops but nothing looks broken

| Cause | Check |
| --- | --- |
| Log DB disk or transaction log full | Free space on the database server |
| Archiver instance count set to 0 | With no instances, nothing holds messages for the Archiver, and processed messages are deleted after **Keep Processed Messages** |
| Archiver behind after a long outage | Watch whether lag is decreasing; if so, wait |
| Only one instance working, others idle | More Archivers than the workload can split across. Extra instances stay idle by design. |

:::note[The broker waits for the Archiver]
Linkiir deletes a message from the queue only once every reader has processed it, and the Archiver is one of those readers while it has at least one instance. An Archiver that is behind, or stopped, loses nothing: it catches up from where it stopped.

What a long outage costs is broker disk, since the broker keeps everything the Archiver hasn't copied. Watch it. See [How long messages are kept](../configurations/kafka-redpanda.md#how-long-messages-are-kept).
:::

## Recovery

1. Fix the connectivity or capacity problem.
2. Restart the affected Archiver instance without changing its consumer group.
3. Confirm it is assigned work and that lag is decreasing.
4. Search for the first record after recovery to confirm history is flowing again.
5. Search across the gap to confirm it has filled in.

Duplicate records are prevented automatically, so a redelivery during recovery does not produce duplicate rows in log search.

:::caution[Do not skip past a backlog]
Manually advancing the Archiver past a backlog makes lag disappear from monitoring, but permanently discards the history it skipped. Let it catch up.
:::

## Collect diagnostics

If the cause is not clear, collect a diagnostics bundle and send it to support. It contains logs, service status, and configuration with credentials redacted — no message payloads or patient data.

**Windows:** Start Menu → Linkiir → **Linkiir Diagnostics**

**macOS and Linux (Docker):**

```bash
./scripts/linkiirctl doctor
./scripts/linkiirctl logs > linkiir-logs.txt
```

## Related

- [Queue Broker](../configurations/kafka-redpanda.md)
- [Log Archive Database](../configurations/log-archive-database.md)
- [Troubleshooting](index.md)
