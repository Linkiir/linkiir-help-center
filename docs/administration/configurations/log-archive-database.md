---
title: 'Log Archive Database'
---

# Log Archive Database

The Log Archiver persists message indexes, payload archives, event details, offsets, and instance health to a SQL database.

## Supported production choices

| Area | PostgreSQL | Microsoft SQL Server | Oracle | MySQL / MariaDB |
| --- | --- | --- | --- | --- |
| Multi-archiver writes | Supported | Supported | Supported | Supported |
| Idempotent insert pattern | `ON CONFLICT DO NOTHING` | `MERGE` or equivalent guarded insert | Plain `INSERT`; the duplicate-key error (`ORA-00001`) counts as already archived | `ON DUPLICATE KEY UPDATE event_id = event_id` |
| Database versions | Current supported releases | SQL Server 2017 or later | Oracle 19c or later, with an `AL32UTF8` database | MySQL 8.4 or later, MariaDB 10.11 or later |
| What the Archiver connects with | ODBC (psqlODBC) | ODBC Driver 18 for SQL Server | Oracle Instant Client (OCI) | MySQL client library or MariaDB Connector/C |
| Typical fit | Linux/cloud/open-source database standard | Microsoft enterprise database standard | Oracle enterprise database standard | Open-source and cloud (RDS, Aurora MySQL) database standard |

All four are valid. Choose the database your organization can back up, monitor, patch, tune, and support reliably.

A database older than the versions in the table isn't refused, but it isn't tested: the Archiver logs a warning for an older MySQL or MariaDB server and carries on.

## SQLite is for DEV and TEST

SQLite is the default, and it's fine for DEV and TEST. It allows exactly one writer, so use one of the four databases above for PROD, including an HA pair. PostgreSQL, MS SQL, Oracle and MySQL/MariaDB support multiple Archiver instances in the same consumer group.

## Configuration process

Every external database needs its client driver installed on the machine that runs Linkiir, and on every Archiver host. See [Database Drivers](database-drivers.md).

1. Create an empty database (or, for Oracle, a schema), for example `linkiir_logs`.
2. Create a least-privilege Log Archiver database user. See [Database user privileges](#database-user-privileges).
3. Open **Settings → Logs**.
4. Select **PostgreSQL**, **MS SQL**, **Oracle** or **MySQL / MariaDB**.
5. Enter the connection details, user, and password. Oracle and MySQL / MariaDB have their own connection fields; see the sections below.
6. Set the Archiver instance count.
7. Test the connection.
8. Restart all Archiver instances.
9. Verify tables, indexes, heartbeats, assigned partitions, and recent events.

The Archiver creates or upgrades its schema according to the release. Store the database password encrypted through Linkiir settings or an approved secrets integration.

For Oracle and MySQL / MariaDB, **Test Connection** checks both clients that will use the database: the Archiver (through the client library from [Database Drivers](database-drivers.md)) and the Grid (through its built-in Python driver). The result shows both, for example `Archiver: Successfully connected… | Grid (PyMySQL): Connected…`. The test passes only when both connect. Leave the password empty to test with the saved one, as long as the server, database and user are unchanged.

### Database user privileges

| Database | Privileges the Log Archiver user needs |
| --- | --- |
| **Oracle** | `CREATE SESSION` and `CREATE TABLE`, plus quota on its tablespace. The tables are created in the connecting user's schema, or in the schema named in **Schema Owner**. |
| **MySQL / MariaDB** | `CREATE`, `ALTER`, `INDEX`, `SELECT`, `INSERT`, `UPDATE`, `DELETE` and `REFERENCES` on the log database. |

The database itself must already exist on MySQL and MariaDB. Linkiir creates the tables, not the database.

### Oracle

The Archiver reads and writes through Oracle Instant Client; the Grid uses the `python-oracledb` driver in thin mode, which needs nothing installed. Set the Instant Client library under **Settings → Database → Database Drivers**.

**Connect Using** picks how Linkiir finds the database. The Archiver and the Grid use the same connect string, built from these fields:

| Connect Using | Fields | Use it for |
| --- | --- | --- |
| **Service Name** | Host, Port (1521), Service Name | The usual case, for example `FREEPDB1` or `ORCLPDB1`. |
| **SID** | Host, Port, SID | An older database addressed by SID rather than service name. |
| **TNS Alias** | TNS Alias, and optionally the TNS_ADMIN folder | An entry in `tnsnames.ora`, which holds the address and service. The file must exist on every Archiver host. Empty folder: Linkiir uses the `TNS_ADMIN` variable, then `network/admin` in the Instant Client folder. |
| **Connect String** | The string itself | An Easy Connect name or a full `(DESCRIPTION=…)` descriptor, used as written: RAC, failover, `tcps://`. Don't put the password in it. |

Also on the Oracle form:

- **Schema Owner** (optional) is the owner of the log tables when it isn't the connecting user. Empty means the connecting user's own schema.
- **Connect Timeout** (1 to 600 seconds, default 10) and **Call Timeout** (0 to 3600 seconds, default 30; 0 is no limit).

Oracle stores an empty string as `NULL`, so a few columns that hold an empty string elsewhere are nullable there. This doesn't change what the **Logs** page shows.

### MySQL / MariaDB

Both servers use the one **MySQL / MariaDB** entry. The Archiver connects through a client library, either **libmysqlclient** (MySQL's) or **MariaDB Connector/C**, and either one works with either server. Set its path under **Settings → Database → Database Drivers → MySQL**. The Grid uses the `PyMySQL` driver, which needs nothing installed.

**Connect Using** has two choices:

| Connect Using | Fields | Notes |
| --- | --- | --- |
| **Host and Port** | Host, Port (3306), Database Name | Linkiir always connects over TCP, so `localhost` doesn't quietly switch to a socket. |
| **Unix Socket** | Socket Path, Database Name | The server, the Grid and every Archiver must share one Linux or macOS host. Not available on Windows. The HA readiness check **fails** this choice, because the other node can't reach the socket. |

For **Host and Port**, **SSL Mode** sets how the connection is encrypted:

| SSL Mode | What it does |
| --- | --- |
| **Disabled** | No encryption. |
| **Preferred** | Encrypts when the server offers it, otherwise connects in plain text without warning. |
| **Required** (default) | Encrypts, and fails if the server doesn't. Doesn't check the server's certificate, so it works with the self-signed certificate a MySQL server creates on first start. |
| **Verify CA** | Required, and also checks the server's certificate against the **CA Certificate** file. |
| **Verify Identity** | Verify CA, and also checks that the certificate names the host you entered. **Use this in production.** |

- **CA Certificate** is a PEM file, required for the two verify modes and used only by them. It must exist on the Grid host and be readable by the account Linkiir runs as. A missing or unreadable file is named in the error.
- MySQL's auto-generated certificate names no host, so **Verify Identity** fails against it. Give the server a certificate issued for its host name.
- MariaDB Connector/C can't check the certificate without also checking the host name, so **Verify CA** through it behaves like Verify Identity.
- Client certificates (mutual TLS) aren't supported yet.
- In **Disabled** and **Preferred**, Linkiir refuses a server that asks for the password in plain text (the `mysql_clear_password` and `dialog` logins used by some PAM and LDAP accounts). Use **Required** or stricter for those accounts.

**Connect Timeout** (1 to 600 seconds, default 10) and **Call Timeout** (0 to 3600 seconds, default 30; 0 is no limit) are also on the form.

Set the server's `max_allowed_packet` to at least twice **Max Payload Size** plus 64 KB. MySQL 8.4's default of 64 MB is plenty for the default 1 MB payload size. MariaDB's default of 16 MB covers payloads up to about 8 MB. When it's too small the Archiver refuses to start and names the setting. Raised while the Archiver runs beyond what the server takes, **Max Payload Size** is lowered to the largest that fits, with a warning in the Archiver's log, until `max_allowed_packet` is raised.

Message text is stored as `utf8mb4`. Identifiers such as topic names are compared exactly, so two topics that differ only in case stay separate, while searching message text ignores case and accents.
## Browse indexes are rebuilt after an upgrade

The **Logs** page reads newest-first and filters by project, level, record class, and event type. The indexes that make those reads a seek rather than a scan carry all of those columns, so a release that changes their shape has to rebuild them — an index cannot be redefined in place under the same name.

### SQLite

The Grid checks the index definitions at startup and rebuilds any that no longer match. On a database with a lot of records that is around a minute of work, so it runs on a background thread: the Grid serves requests throughout, and the **Logs** page shows what is happening.

| Banner | Meaning |
| --- | --- |
| *Optimising the log index* | The rebuild is running, with the current phase and elapsed time. Searching and filtering are slow until it finishes. |
| *Log index ready* | Done. The page refreshes itself, so the rows on screen come back through the new index. |
| *The log index could not be rebuilt* | Logs are still readable, but queries stay slow. The reason is in the Grid's runtime log. |

Two things to expect while it runs:

- **New records are not archived yet.** Building an index holds SQLite's write lock, so the Archiver is started only once the rebuild finishes. Nothing is lost — records wait on their Kafka topics and are written when it connects.
- **It runs once**, after the upgrade that changed the definitions. A normal restart finds the indexes already correct and does nothing.

### PostgreSQL, MS SQL, Oracle and MySQL / MariaDB

The Archiver creates the new indexes itself when it starts, so there is no Grid-side rebuild to wait behind and no banner. On a large existing database, plan for the index creation to take time and to load the server while it runs — treat it as part of the upgrade window.

On PostgreSQL and MS SQL databases created by earlier releases, the superseded `idx_log_event_time` index is left in place rather than dropped for you. It is redundant once `idx_log_time_id` exists; drop it by hand if you would rather not carry the write cost. Oracle and MySQL / MariaDB never had it.

## Archived records are identified by position and time

A record's identity in the archive is its topic, partition, offset **and** its event time. The timestamp is part of it deliberately: an offset is only unique for as long as the broker's log lives, so recreating a topic — a broker reinstall, a moved or wiped data directory — restarts offsets at zero. Without the timestamp, new records collide with rows the archive already holds, and a colliding row is ignored rather than reported: the Logs page simply shows nothing new for that topic until the new log passes the old one's high-water mark.

| Backend | What an upgrade does |
| --- | --- |
| **SQLite** | Migrates itself at startup, before anything else touches the table. The Logs page reports *Upgrading log database* and then *Rebuilding log indexes*. No records are discarded, and a large archive makes for a noticeably longer first startup. |
| **PostgreSQL / MS SQL** | The wider constraint is in the shipped schema, so a new database gets it automatically. An existing database needs its unique constraint altered by a DBA to include the event time. |
| **Oracle / MySQL / MariaDB** | The constraint includes the event time from the first release, so there is nothing to alter. |

Nothing else is required of an operator: the SQLite migration is idempotent, and if the Archiver happens to hold the write lock it rolls back cleanly and retries on the next start.

## Retention

Nothing removes archived records unless you configure it. See [Log Retention and Purge](log-retention-purge.md) for the retention setting, the daily purge, and how disk space is returned on each backend.
