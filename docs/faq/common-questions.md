---
title: Commonly Asked Questions
---

# Commonly Asked Questions

## Which broker should I use?

Linkiir's queue runs on Apache Kafka: either the bundled broker installed with Linkiir, or an external Kafka cluster you run. Linkiir supports Apache Kafka only.

| Choose | When |
| --- | --- |
| **Bundled broker** | Local DEV or TEST. Self-contained, no external dependencies. |
| **External broker** | Production. Replication, patching, storage, monitoring, and support stay with the team that already owns them. |

For production, the deciding factor is usually which one your organisation can already operate well, not a technical difference in how Linkiir behaves.

## Can I start with a bundled broker and move to my own cluster later?

Yes, and it is a common path: build and test on the bundled broker, then point the same installation at production infrastructure when it is ready.

Change it in **Settings → Queue → Broker**, then **Save & Restart**. Your projects, workflows, settings, and message history are preserved. The plug button beside each broker tests the connection before you save, and Save tests it again and tells you the result before anything changes.

Stop every workflow first: Save stays disabled while any is running. Messages are not moved between brokers. Any still waiting on the current broker stay there, and the confirmation asks you to tick a box saying so; if you switch back, they are picked up where they were. To leave nothing behind, stop inbound traffic and let the queues empty before you switch. See [Changing the broker](../administration/configurations/kafka-redpanda.md#changing-the-broker).

## Should production use SQLite for the Log DB?

No. Use PostgreSQL, MS SQL, Oracle or MySQL/MariaDB. That includes an HA pair.

SQLite is fine for DEV and TEST, but it supports one writer, which rules out scaling message-history recording and gives you no central backup or operational tooling. See [Log Archive Database](../administration/configurations/log-archive-database.md).

## Which database for the production Log DB?

Whichever your organisation already runs well.

PostgreSQL, MS SQL, Oracle and MySQL/MariaDB are all fully supported, and all scale to multiple writers. Message-history performance depends far more on schema maintenance, indexing, storage, and retention policy than on which product you pick.

## Why are there several Log Archiver instances?

To share the work of recording message history, and to keep recording if one instance stops.

Sizing is straightforward:

| Instances | Result |
| --- | --- |
| Fewer than the workload can split across | Each instance handles several shares |
| Matched to the workload | Maximum useful parallelism |
| More than that | Extra instances sit idle |

Adding instances beyond that point changes nothing. Watch lag before scaling up.

Multiple instances require PostgreSQL, MS SQL, Oracle or MySQL/MariaDB. Do not configure more than one against SQLite.

## Does recording message history slow down or consume my messages?

No. Message history is recorded independently of your workflows. Your nodes still receive every message, and a busy or stopped Archiver does not slow message delivery or remove anything from a workflow.

## Can message history be lost?

Not because the broker removed messages first. Linkiir deletes a message from the queue only after every reader of it has processed it, and the Log Archiver is one of those readers while it has at least one instance. An Archiver that falls behind, or is stopped, catches up from where it stopped, however long that takes.

The cost is disk: the broker keeps everything the Archiver hasn't copied yet, so watch the broker's disk during a long Archiver outage. History can be lost if the Archiver's instance count is set to 0, since nothing then holds messages for it, or if someone deletes or changes Linkiir's topics directly on the broker.

Records already written to the Log DB are safe, and a redelivery during recovery does not create duplicate rows in log search. See [Message History Is Not Being Recorded](../administration/troubleshooting/log-archiver-connectivity.md).

The other way history goes away is the one you configure yourself: **Log Retention Days** purges archived records past a chosen age, payloads included, and purged records are not recoverable.

## How long is message history kept?

Until you decide otherwise. A fresh installation keeps everything, so the Log DB grows with your traffic.

Set **Log Retention Days** under **Settings → Logging** to have records past that age deleted daily, and the space returned to the disk afterwards. **Purge Now** applies the same rule immediately, after telling you exactly what it would delete. See [Log Retention and Purge](../administration/configurations/log-retention-purge.md).

Note that this is a different setting from **Keep Processed Messages (days)** under **Settings → Queue**, which is how long the queue keeps messages after every node and the Archiver have processed them.

## Can I search inside a message, not just its metadata?

Yes. The Logs page search box matches the archived message body as well as project, workflow, and node names, so an MRN or an accession number in any segment is findable.

Two caveats: matching is a plain substring — there are no wildcards or operators, so narrow with qualifiers such as `project:`, `level:error` or `range:24h` in the same box instead — and only messages whose payload is still archived can match on content. A payload above **Max Payload Size** was never stored, and one past your retention has been purged. See [Log Search and Message History](../administration/logs/index.md).

## Does Run Test send real messages?

No. In both Run Test and Debug, `linkiir.flow.push` validates your call and returns a placeholder message ID without producing anything.

Web requests, email, sockets, FTP and database calls are simulated too, unless the script passes `live = true` to that call. A running node always makes every call, whatever `live` says. See [Testing and Debugging Lua](../interface-development/lua-programming/testing-debugging.md#nothing-leaves-a-test-unless-you-ask).

## How do I trace one message across nodes?

Search its correlation ID in log search. Every node a message passes through records the same correlation ID, so one search returns the whole journey.

If the trail stops partway, check whether a script created a new message without carrying the correlation forward.

## What happens if the Runtime crashes?

Unprocessed messages stay in the queue, so nothing is lost. The Grid restarts the Runtime.

Before resuming normal operation, confirm no message was delivered twice — delivery is at-least-once, so an interruption between doing work and confirming it can cause a redelivery. See [Error Handling and Retry](../interface-development/error-handling.md).

## Can the same message be delivered twice?

Yes. Delivery is at-least-once, so a redelivery is possible after an interruption or a retry.

Design receivers to tolerate it: deduplicate on message control ID for HL7, use unique file naming for file destinations, and send an idempotency key to APIs that support one.

## Should I replay a message or rewind the queue?

Replay the specific archived message.

Rewinding a consumer position reprocesses everything from that point, which usually re-delivers messages that already succeeded. Replay targets one message. Confirm the receiver tolerates a duplicate before replaying anything.

## How do I move a project to another environment?

Two ways, for different situations:

| Method | Use when | Keeps history | Stays linked |
| --- | --- | --- | --- |
| **Zip bundle** | The two installations cannot reach each other, or you want a point-in-time copy | No | No |
| **Git remote** | Both can reach a shared repository | Yes | Yes, push and pull |

Export a bundle from the project's **Git** tab with **Export project**. Import one with **Add Project → From zip**, or clone from a repository with **Add Project → From remote**.

See [Import and Export](../administration/deployment/import-export.md).

## How do I use a project variable in a node or a script?

In a node's **Configure** dialog, click the `{x}` button at the end of a field and pick the variable. The field then holds `${project:NAME}`, and the node gets the variable's value when it starts. In a script, `linkiir.config.project().NAME` returns the value, and `linkiir.config.node()` returns node fields with their variables already filled in.

A secret variable can only go in a password field. After changing a variable, restart the nodes that use it. See [Variables](../administration/configurations/project-settings.md#variables).

## Why does my node say a variable "was encrypted with a different key"?

The secret was saved by another installation, or before this grid's encryption key changed, so this grid can't read it. Open the project's **Variables** tab and type the value in again. Renaming the variable doesn't fix it: a renamed secret keeps its old stored value.

## Do exported projects contain secrets?

Not usably, on another installation. A project variable marked **Secret** — and a password-typed node field — is stored encrypted, and the export carries it that way. Only the installation that encrypted it can read it back, so importing elsewhere leaves the labels intact and the values unreadable.

Project **variables** that are not marked **Secret** travel with their values, so anything environment-specific there needs repointing after an import.

After importing onto a different installation, open the project's **Variables** tab and re-enter each secret for that environment. Restoring onto the same installation keeps them working.

## Can I import the same project twice onto one installation?

Yes, as a zip bundle. Linkiir gives the second copy fresh internal identifiers and tells you it did:

> A project with these ids was already here, so the copy was given new ones.

The two copies are then independent. This is a handy way to clone a project as a starting point for a new one. Give the copy a distinct **Name** at import time so you can tell them apart.

Importing from a remote does not work this way — the same project cannot be on one installation twice, because it has to stay addressable for pushes back to the remote.

## Does importing a project need a restart?

No. The project appears in the list and the runtime picks it up on its own.

Before starting anything, re-enter secret credentials and repoint anything environment-specific. See [Import and Export](../administration/deployment/import-export.md).

## Can I run Linkiir on Windows in production?

Yes. Windows Server is a supported production platform.

Brokers and the Log DB are more commonly hosted on Linux, and there is no requirement for them to match the Linkiir host — Linkiir on Windows connecting to a Linux-hosted cluster and database is a normal deployment.

## Can I reach the Grid from another machine?

Not by default. Everything binds to `127.0.0.1` on a fresh install, so it is reachable only from the machine it runs on.

Before changing that: complete the administrator password change, and put the Grid behind a reverse proxy providing TLS. See [Security](../administration/security/index.md).

## My browser only opens the Grid over HTTPS

Once a browser has reached the Grid over HTTPS with a certificate it trusts, the Grid tells it to use only HTTPS for that host name for a year (`Strict-Transport-Security`). If the Grid has since been moved to plain HTTP, that browser keeps switching `http://` to `https://` and the page doesn't load, or shows a certificate error with no way past it.

Clear the Grid's host name from each browser that has visited it:

| Browser | How |
| --- | --- |
| Chrome | Open `chrome://net-internals/#hsts`, type the host name under **Delete domain security policies**, and click **Delete** |
| Edge | Open `edge://net-internals/#hsts`, type the host name under **Delete domain security policies**, and click **Delete** |
| Firefox | Open the history (**Ctrl+H**, or **Cmd+Shift+H** on a Mac), right-click an entry for the Grid, and choose **Forget About This Site** |
| Safari | Quit Safari, delete `~/Library/Cookies/HSTS.plist`, and open Safari again |

Then open the Grid's `http://` address again.

## What if I lose the master encryption key?

Your projects, workflows, users, and message history are unaffected. User passwords are hashed independently of this key, so nobody is locked out.

What breaks is the stored broker and Log DB passwords: they can no longer be decrypted and must be re-entered. Back the key up with your regular backups — see [Backup and Restore](../administration/backup-restore/index.md).

## Where do I set the HTTP server port?

**Settings → Http Server**, not on the node and not on the project. Every HTTP source node across every project answers on that one server, and is told apart by its **Route Path**.

That means changing the port affects every HTTP interface on the installation, and two nodes cannot share a route path. Prefix routes with the interface they belong to — `/adt/intake`, `/orders/intake` — so projects cannot collide.

## What does my license limit?

Three things, all shown on **Settings → License**:

| Limit | Effect |
| --- | --- |
| **Active Workflows** | How many workflows may run at the same time. Starting one beyond the limit is refused. |
| **Nodes per Workflow** | The largest number of nodes one workflow may contain. |
| **Expiration Date** | When the license lapses, followed by a grace period. |

It does not limit which node types you use, or how many projects, users, or interfaces you create.

Worth knowing: a workflow left started but failing still holds its slot. If you are unexpectedly at capacity, look for failed workflows you have not stopped. See [Capacity and Expiry](../administration/licensing/capacity-and-expiry.md).

## What happens when my license expires?

After the grace period, workflows drain their in-flight messages and stop. Nothing is deleted.

The Grid stays usable, message history keeps recording, and you can still open, edit, and export projects. Applying a valid code and starting your workflows returns everything to normal.

Renew on **Expiring Soon**, which appears 30 days out, rather than treating the grace period as headroom.

## Do I need a new license if I replace the server?

It depends on whether the working directory comes with it.

| Route | Licence |
| --- | --- |
| Restore the working directory onto the new host | Same License ID — your existing code keeps working |
| Install fresh and import projects | New License ID — needs a transfer |

Renaming the host, changing its IP, or moving to different hardware does not change the License ID. The working directory is what carries it. See [License Transfer](../administration/licensing/license-transfer.md).

## Are there built-in user roles?

No. You create the roles you need and tick which of 38 permissions each carries, grouped as Run Control, Projects, Logs, Scripting, Node Configuration, and Administration. A fresh install ships one built-in role, `admin`, holding every one of them.

Permissions say what a user may do; a project's **Collaborators** tab says which projects they may do it to. Both gates have to allow an action. See [Users and Roles](../administration/configurations/user-roles.md).

## Will Linkiir email me when an interface fails?

Yes, once you configure it. **Settings → Notifications** holds the email transport and the alert rules, and a rule can deliver by email or as JSON to a node you write yourself for Slack, Teams, PagerDuty, or anything else with a webhook.

Two things it does not replace:

- **Data-level messages a human must act on.** A Custom node can send those directly with `linkiir.link.mail.send` or `linkiir.link.web.post`.
- **Watching Linkiir from outside Linkiir.** Point your existing monitoring at `/api/health`, at broker consumer lag, and at Log DB capacity. Nothing inside the Grid can reliably report that the Grid itself has stopped.

See [Alerting and Notifications](../administration/notifications/index.md).

## Can I migrate scripts from another integration engine?

Largely, yes. A compatibility adapter provides the legacy global namespaces on top of the Linkiir API, so many scripts run with minimal edits. Load it with `require "legacy_adapter"` at the top of the script — without that line, only the `linkiir.*` API exists.

Node methods also answer to their legacy names, so mapping code using `nodeValue()`, `S()`, or `mapTree()` keeps working unchanged.

The work that remains is usually converting message definitions to Linkiir schemas, and redesigning anything that depended on engine-specific runtime APIs. See [Migrating Existing Interfaces](../administration/configurations/migration.md).

## How do I parse JSON?

With `linkiir.json.parse`, which returns an ordinary Lua table:

```lua
local body = linkiir.json.parse(Data)
local id = body.patientId
```

`linkiir.data` is for HL7 v2, X12, and XML — it returns a navigable node tree and needs a schema. Passing `type = "json"` to `linkiir.data.extract` is an error, and it tells you to use `linkiir.json` instead.

See [Linkiir Scripting API](../api/scripting-api/index.md).

## Is there a node for outbound HTTP or email?

Not a dedicated one. Make the call from a **Transform Custom** node using `linkiir.link.web.post` or `linkiir.link.mail.send`. A transform node that calls out and never pushes is a destination in every practical sense.

The palette does show **Custom** under **Destination**, but it has no runtime implementation in this release — use Transform Custom instead. See [Destination Nodes](../interface-development/interfaces/destination-nodes.md).
