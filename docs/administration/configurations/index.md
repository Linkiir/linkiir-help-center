---
title: Configurations
---

# Configurations

Configuration is divided between platform settings, environment-specific connection profiles, credentials, project definitions, and external infrastructure.

- [Project Settings](project-settings.md) — variables, credentials, templates, libraries, and Git, per project
- [Users and Roles](user-roles.md) — accounts, the permission set, and SSH keys
- [PHI Masking](phi-masking.md) — which fields, keys and paths are masked in the message content Linkiir sends
- [Migrating Existing Interfaces](migration.md)
- [HTTP Server Settings](http-server.md) — the embedded server every Source HTTP node shares
- [Database Drivers](database-drivers.md) — what SQL Server, PostgreSQL and Oracle need installed
- [Code Lists](code-lists.md) — official code systems (LOINC, ICD-10-CM, SNOMED CT, …) imported for searching and checking codes while building maps
- [Log Archive Database](log-archive-database.md)
- [Log Retention and Purge](log-retention-purge.md) — how long message history is kept, and how the space comes back
- [Kafka Configuration](kafka-redpanda.md)

## Where a setting lives

Linkiir splits configuration between the installation and the individual project. Knowing which is which saves a lot of searching.

| Scope | Where | Examples |
| --- | --- | --- |
| **Installation** | **Settings**, in the Grid | HTTP server port and TLS, Grid port, session timeouts, users, roles, Log Archive DB, environment variables, license |
| **Project** | The project popout | Variables, credentials, node templates, libraries, Git remote |
| **Node** | The node's configuration in the Workflow Builder | Route paths, listen ports, directories, hosts, intervals |

The **Settings** tabs are **About**, **License**, **Database**, **Environment**, **Logging**, **Notifications**, **Catalogs**, **Code lists**, **Roles**, **Users**, **Http Server**, **Instance**, **Security**, and **AI Clients**. Each is described below.

Keep secrets out of project source. Back up configuration and the master encryption key together.

---

## Settings tab reference

Brief descriptions of each Settings tab in the Grid.

### About

Displays the Linkiir version, build information, and system details. Read-only — no configuration here.

### License

Manage your Linkiir license: view current state, apply a license code, and handle transfers. See [Licensing](../licensing/index.md) for full details.

### Database

The **Database Drivers** card: the absolute paths of the database client libraries, for a library that isn't where Linkiir looks (**MySQL**, **PostgreSQL**, **OCI Oracle**, **ODBC**). Leave a path empty to let Linkiir find it. Oracle Instant Client is only loaded from the path set here. See [Database Drivers](database-drivers.md).

The Log Archive connection itself is under **Logging**.

### Environment

Key-value pairs available to all nodes as environment variables. Use for installation-specific values that differ between environments (e.g. hostnames, paths, feature flags).

| Field | Description |
| --- | --- |
| Key | Variable name (uppercase by convention, e.g. `DEST_HOST`). |
| Value | The value available at runtime via `os.getenv("KEY")` in Lua scripts. |

Add, edit, or remove entries. Changes take effect on the next node start — running nodes do not pick up changes until restarted.

:::tip
Use environment variables for values that change between TEST and PROD, so the same project code runs in both without modification.
:::

### Logging

Everything about recording message history: the archive database, the Log Archiver instances writing to it, how long records are kept, and how long the queue keeps them. Four cards, each edited and saved on its own.

**Database Configuration** — the archive database connection. See [Log Archive Database](log-archive-database.md).

**Instance Count & Policy Tuning**

| Field | Description |
| --- | --- |
| Archiver Instances | Number of parallel archiver processes (default 1; locked to 1 for SQLite). |
| Max Payload Size (MB) | Largest single message payload archived. A larger payload is not archived — the record stays indexed and searchable, but its body is unavailable, so content search cannot reach it. |
| Batch Size | Records batched per write (default 500). |
| Batch Interval (ms) | Maximum wait before flushing a partial batch (default 1000). |

**Log Retention Purge**

| Field | Description |
| --- | --- |
| Log Retention Days | How many days of archived records to keep. `0` keeps everything. |
| Purge Time | Time of day the daily purge runs, in the server's local time (default `02:00`). |

The card also reports when the next purge is due and what the last one did, and carries the **Purge Now** button. See [Log Retention and Purge](log-retention-purge.md).

**Queue Configuration**

| Field | Description |
| --- | --- |
| Queue Retention (days) | How long the broker keeps records on Linkiir's topics. `0` keeps them until the disk fills. Separate from Log Retention Days. |
| Kafka Bootstrap Servers | The broker address the archivers connect to (read-only, from `config.ini`). |

The fleet's status — each instance, its heartbeat, and its assigned partitions — sits above the cards, with **Restart All**. For archiver troubleshooting, see [Log Archiver Connectivity](../troubleshooting/log-archiver-connectivity.md).

### Http Server

Controls the embedded HTTP(S) server that every **Source HTTP** node on the installation shares — not the Grid's own web server, which lives under **Instance**.

| Field | Description |
| --- | --- |
| Use Server | Whether the embedded server runs at all. Off stops every HTTP source node. |
| Port | Port every route answers on (default `8081`). |
| Secure | Toggle HTTPS for every route. Certificate and private key are both required when on. |
| Certificate, Private Key | Absolute paths on the server to the TLS certificate and key (PEM format). |
| Verify Peer | Require and verify a client certificate (mutual TLS). |
| Certificate Authority File | The CA signing accepted client certificates. Shown with **Verify Peer** on; blank uses the system CA store. |
| Serve Files, Serve Files Directory | Serve static files from a directory alongside the node routes. |

:::caution
Changing the port or any TLS field restarts the Runtime, so the button reads **Save & Restart**. Every running node stops and comes back with it. See [HTTP Server Settings](http-server.md).
:::

### Notifications

Configure alert delivery channels (Email, Alert Node), notification rules, and the notification engine. See [Notification Settings](../notifications/settings.md) for a full walkthrough.

### Catalogs

Install Linkiir's adapter catalogs from a list, subscribe to any other catalog of adapter nodes and shared libraries, review and pull updates, and publish a catalog from this grid. Needs the **Manage catalogs** permission. See [Catalogs](../../catalogs/index.md).

### Code lists

Import official code systems, such as LOINC, ICD-10-CM, SNOMED CT and CVX, or your own CSV list, so map builders can search, name and check codes in a Data Map's code tables. Running nodes never read them. Needs the **Manage code lists** permission, and is hidden without it. See [Code Lists](code-lists.md).

### Roles

Define roles with specific permission sets. Assign roles to users to control what they can do. See [Users and Roles](user-roles.md).

### Users

Create and manage user accounts, assign roles, and manage SSH keys for Git. See [Users and Roles](user-roles.md).

### Instance

Displays the instance identifier and the working directory path. Used for support and diagnostics.

| Field | Description |
| --- | --- |
| Instance ID | A unique identifier for this Linkiir installation. |
| Working Directory | Filesystem path where settings, state, and project data are stored. |
| Backup Settings | Configure automated instance backup (remote Git). |

See [Backup and Restore](../backup-restore/index.md) for backup configuration details.

### Security

How long sign-ins last, which server folders the file browser may open, and what is masked in message content. Needs the **Security settings** permission; editing PHI masking also needs **Unredact PHI**.

| Card | Description |
| --- | --- |
| Sessions | **Idle Timeout** and **Max Session Length**, in minutes. See [Sessions](../security/index.md#3-sessions). |
| File Browser | The folders the **Browse** button beside a file path field may open. See [Server file browsing](../security/index.md#4-server-file-browsing). |
| PHI Masking | Which HL7 v2 fields, JSON keys, XML elements and FHIR paths are masked. Masked PHI is sent unless a user with **Unredact PHI** requests unmasked content. See [PHI Masking](phi-masking.md). |

### AI Clients

Whether AI agents such as Claude Code, Cursor or VS Code may connect to this Grid over the Model Context Protocol, which kinds of access token users may create, whether agents see message content, token lifetimes and call limits, and the endpoint address to give users. Shown only when the licence includes the **AI** feature. Needs the **Security settings** permission. See [Set up AI clients](../../ai-clients/setup.md).
