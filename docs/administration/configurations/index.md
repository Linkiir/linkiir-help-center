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
- [Queue Broker](kafka-redpanda.md)

## Where a setting lives

Linkiir splits configuration between the installation and the individual project. Knowing which is which saves a lot of searching.

| Scope | Where | Examples |
| --- | --- | --- |
| **Installation** | **Settings**, in the Grid | HTTP server port and TLS, Grid port, session timeouts, users, roles, Log Archive DB, environment variables, license |
| **Project** | The project popout | Variables, credentials, node templates, libraries, Git remote |
| **Node** | The node's configuration in the Workflow Builder | Route paths, listen ports, directories, hosts, intervals |

The **Settings** tabs come in four groups. Each is described below.

| Group | Tabs |
| --- | --- |
| General | **About**, **License**, **Instance**, **Environment** |
| Access | **Users**, **Roles**, **External Authentication**, **Security**, **AI Clients** |
| Infrastructure | **Database**, **Http Server**, **High Availability**, **Queue** |
| Operations | **Logging**, **Notifications**, **Catalogs**, **Code lists** |

A tab you lack the permission for is read-only, or hidden where noted.

Keep secrets out of project source. Back up configuration and the master encryption key together.

---

## Settings tab reference

Brief descriptions of each Settings tab in the Grid.

### About

The Linkiir version, build details (commit, and with **Server settings** the working and application directories), and updates. When a new version is available, check for it, download it, and install it here. **Update Settings** controls automatic update checks, the update channel, how often to check, and a proxy URL. Installing an update needs the **Software updates** permission. See [Upgrades](../upgrades/index.md).

### License

Manage your Linkiir license: view current state, apply a license code, and handle transfers. The working directory the installation was first set up in is shown only with **Manage license**. See [Licensing](../licensing/index.md) for full details.

### Instance

The Grid's own web server, instance backup, and the history of instance changes.

Unlike most tabs, each section is shown only to someone who holds its permission, since it names key files and the backup remote: **Web Server** needs **Server settings**, **Backup** needs **Backup settings**, and **History** one of the permissions that change instance settings. Without any of them the tab isn't shown.

**Web Server**

| Field | Description |
| --- | --- |
| Instance Name | The name shown in the browser tab and sidebar once someone has signed in. The sign-in page doesn't show it. |
| Instance Port | Port the Grid listens on (default `8080`). |
| HTTPS | Serve the Grid over TLS. Certificate File and Private Key File are both required when on. |
| Certificate File, Private Key File | Paths on the server to the certificate (`.crt` or `.pem`) and key (`.key` or `.pem`). These are files already on the server, not uploads. Once a private key is set, its path isn't shown again: the field says a key is set, and stays empty. Leave it empty to keep that key, or enter a path to replace it. |

Changing the port or any HTTPS field restarts the Grid, so the button reads **Save & Restart**. The page loses its connection for up to about 30 seconds, and every running node stops and comes back. On Docker, the port is set in `.env` instead: see [Install with Docker](../../getting-started/installation/docker.md).

**Backup** sends the instance to a remote Git repository, on a schedule or on demand, and restores from it. See [Backup and Restore](../backup-restore/index.md).

**History** lists the instance's saved changes. Open one to see what it changed. It is shown only to holders of a permission that changes instance settings; see [Undoing one settings change](../backup-restore/index.md#undoing-one-settings-change).

### Environment

Key-value pairs available to all nodes as environment variables. Use for installation-specific values that differ between environments (e.g. hostnames, paths, feature flags). Needs the **Environment variables** permission, to read as well as to change, and is hidden without it.

| Field | Description |
| --- | --- |
| Key | Variable name (uppercase by convention, e.g. `DEST_HOST`). |
| Value | The value available at runtime via `os.getenv("KEY")` in Lua scripts. |

Add, edit, or remove entries. Changes take effect on the next node start — running nodes do not pick up changes until restarted.

Below them, **System** lists the Grid process's own environment, read-only, for reference. It leaves out Linkiir's own `LINKIIR_` variables and any variable whose name marks it as a secret (one containing a word such as `SECRET`, `PASSWORD`, `TOKEN`, `KEY`, `CREDENTIAL` or `URL`), so a secret in the server's environment is never shown on the page.

:::tip
Use environment variables for values that change between TEST and PROD, so the same project code runs in both without modification.
:::

### Users

Create and manage user accounts, assign roles, and manage SSH keys for Git. See [Users and Roles](user-roles.md).

### Roles

Define roles with specific permission sets. Assign roles to users to control what they can do. See [Users and Roles](user-roles.md).

### External Authentication

Sign-in through your directory with LDAP (Active Directory), OpenID Connect (Entra ID, Okta), or SAML, and a daily report and cleanup of external users who have left the directory. Needs the **Manage external authentication** permission, and is hidden without it. See [External Authentication](../external-auth/index.md).

### Security

How long sign-ins last, which server folders the file browser may open, which internal hosts the Grid may connect to, and what is masked in message content. Needs the **Security settings** permission; editing PHI masking also needs **Unredact PHI**.

| Card | Description |
| --- | --- |
| Sessions | **Idle Timeout** and **Max Session Length**, in minutes. See [Sessions](../security/index.md#3-sessions). |
| File Browser | The folders the **Browse** button beside a file path field may open. See [Server file browsing](../security/index.md#4-server-file-browsing). |
| Internal Hosts | The host names, addresses and networks on your internal network that the Grid may connect to when a setting names them: identity providers and LDAP servers, the SMTP server, Git servers for projects, backups and catalogs, and the SSH key test. Shown only to holders of **Security settings**. See [Internal hosts](../security/index.md#8-internal-hosts). |
| PHI Masking | Which HL7 v2 fields, JSON keys, XML elements and FHIR paths are masked. Masked PHI is sent unless a user with **Unredact PHI** requests unmasked content. See [PHI Masking](phi-masking.md). |

### AI Clients

Whether AI agents such as Claude Code, Cursor or VS Code may connect to this Grid over the Model Context Protocol, which kinds of access token users may create, whether agents see message content, token lifetimes and call limits, and the endpoint address to give users. Shown only when the licence includes the **AI** feature. Needs the **Security settings** permission. See [Set up AI clients](../../ai-clients/setup.md).

### Database

The **Database Drivers** card: the absolute paths of the database client libraries, for a library that isn't where Linkiir looks (**MySQL**, **PostgreSQL**, **OCI Oracle**, **ODBC**). Leave a path empty to let Linkiir find it. Oracle Instant Client is only loaded from the path set here. See [Database Drivers](database-drivers.md).

The Log Archive connection itself is under **Logging**.

### Http Server

Controls the embedded HTTP(S) server that every **Source HTTP** node on the installation shares — not the Grid's own web server, which lives under **Instance**.

| Field | Description |
| --- | --- |
| Use Server | Whether the embedded server runs at all. Off stops every HTTP source node. |
| Port | Port every route answers on (default `8081`). |
| Secure | Toggle HTTPS for every route. Certificate and private key are both required when on. |
| Certificate, Private Key | Absolute paths on the server to the TLS certificate and key (PEM format). Once a private key is set its path isn't shown again: the field stays empty and says a key is set. Leave it empty to keep that key. |
| Verify Peer | Require and verify a client certificate (mutual TLS). |
| Certificate Authority File | The CA signing accepted client certificates. Shown with **Verify Peer** on; blank uses the system CA store. |
| Serve Files, Serve Files Directory | Serve static files from a directory alongside the node routes. |

:::caution
Changing the port or any TLS field restarts the Runtime, so the button reads **Save & Restart**. Every running node stops and comes back with it. See [HTTP Server Settings](http-server.md).
:::

### High Availability

The state of an active/standby Grid pair: each node's status, the lease and quorum, and the failover timings, with controls to enable or disable HA and hand the active role to the other node. Shown only when the licence includes the **High Availability** feature. The controls need the **Manage High Availability** permission. See [HA Deployment](../deployment/ha.md).

### Queue

The message queue the Grid, Runtime and Log Archiver pass messages through. Each card needs its own permission. For the broker itself, see [Queue Broker](kafka-redpanda.md).

**Broker** needs the **Server settings** permission. It chooses **Bundled broker**, installed with Linkiir, or **External broker**, a Kafka cluster you run, with its **Bootstrap Servers** and, for an external broker, its security protocol, SASL account and TLS files. The plug button beside each broker tests it before you save. **Save & Restart** restarts the whole Grid on the new connection, and stays disabled while any workflow is running; the card names the ones still running. Switching broker while messages wait on the current one needs a tick in the confirmation, since those messages stay on that broker. See [Changing the broker](kafka-redpanda.md#changing-the-broker).

**Configuration** needs the **Logging settings** permission.

| Field | Description |
| --- | --- |
| Keep Processed Messages (days) | How long a queue keeps messages after every node reading it has processed them — the window you can replay from. Messages a node hasn't processed are never deleted, however long it is stopped. `0` keeps processed messages too. Separate from **Log Retention Days** under **Logging**. See [How long messages are kept](kafka-redpanda.md#how-long-messages-are-kept). |

**Encryption** needs the **Security settings** permission. The **Master switch** (on by default) allows payload encryption, which you then turn on per node, workflow, or project. **What's encrypted** turns it on for system events, alerts, and resubmitted messages. **Advanced** sets how long a data key is used, and how many messages it seals, before it rotates, and whether a custom topic passed to `linkiir.flow.push` in a Lua script is encrypted. **Encryption keys** rotates the encryption key. See [Message payload encryption](../security/index.md#7-message-payload-encryption).

### Logging

Everything about recording message history: the archive database, the Log Archiver instances writing to it, and how long records are kept. Three cards, each edited and saved on its own. How long the queue keeps processed messages is under **Queue**.

**Database Configuration** — the archive database connection. See [Log Archive Database](log-archive-database.md).

**Instance Count & Policy Tuning**

| Field | Description |
| --- | --- |
| Instance count | Number of parallel archiver processes (default 1; locked to 1 for SQLite). |
| Max Payload Size (MB) | Largest single message payload archived. A larger payload is not archived — the record stays indexed and searchable, but its body is unavailable, so content search cannot reach it. A change reaches running Archivers within a minute, on every log database. |
| Batch Size | Records batched per write (default 500). |
| Batch Interval (ms) | Maximum wait before flushing a partial batch (default 1000). |

**Log Retention Purge**

| Field | Description |
| --- | --- |
| Log Retention Days | How many days of archived records to keep. `0` keeps everything. |
| Purge Time | Time of day the daily purge runs, in the server's local time (default `02:00`). |

The card also reports when the next purge is due and what the last one did, and carries the **Purge Now** button. See [Log Retention and Purge](log-retention-purge.md).

The fleet's status — each instance, its heartbeat, and its assigned partitions — sits above the cards, with **Restart All**. For archiver troubleshooting, see [Log Archiver Connectivity](../troubleshooting/log-archiver-connectivity.md).

### Notifications

Configure alert delivery channels (Email, Alert Node), notification rules, and the notification engine. See [Notification Settings](../notifications/settings.md) for a full walkthrough.

### Catalogs

Install Linkiir's adapter catalogs from a list, subscribe to any other catalog of adapter nodes and shared libraries, review and pull updates, and publish a catalog from this grid. Needs the **Manage catalogs** permission. See [Catalogs](../../catalogs/index.md).

### Code lists

Import official code systems, such as LOINC, ICD-10-CM, SNOMED CT and CVX, or your own CSV list, so map builders can search, name and check codes in a Data Map's code tables. Running nodes never read them. Needs the **Manage code lists** permission, and is hidden without it. See [Code Lists](code-lists.md).
