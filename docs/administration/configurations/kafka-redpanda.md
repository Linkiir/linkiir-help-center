---
title: Queue Broker
description: Choose the bundled broker or an external Kafka cluster in Settings → Queue, test and switch the connection, and set how long processed messages are kept.
keywords: [queue, broker, kafka, bundled broker, external broker, bootstrap servers, sasl, tls, keep processed messages, retention, connection test]
---

# Queue Broker

Linkiir passes messages between nodes through a message queue. The queue runs on an Apache Kafka broker: either the **bundled broker** installed with Linkiir, or an **external broker**, a Kafka cluster you run. Linkiir supports Apache Kafka only.

In the Grid the broker is labelled **Queue** — that is the name of the **Settings** tab, the sidebar's status indicator, and the Dashboard's system status card. This page uses "broker" for the software you administer and "queue" for what Linkiir puts on it.

## Which broker should be used?

| Scenario | Recommendation |
| --- | --- |
| Local DEV | Bundled broker. |
| Shared TEST | Bundled broker for simplicity, or an external cluster for production-like validation. |
| PROD | An external, organization-managed Kafka cluster. |
| Windows host | The bundled broker is supported; production brokers are preferably Linux-hosted. |

You choose one when you install, and can change it later in the Grid.

---

## Changing the broker

**Settings → Queue → Broker** shows the broker the Grid, Runtime and Log Archiver use. Changing it needs the **Server settings** permission. Press **Edit**, make the change, then **Save & Restart**.

| Field | Description |
| --- | --- |
| **Broker** | **Bundled broker**, installed with Linkiir and running on this server, or **External broker**, a cluster you run. **Bundled broker** is unavailable on an install set up without it. |
| **Bootstrap Servers** | One row per broker, host and port. For the bundled broker, where it listens; change it only if the broker was set up on another address or port. For an external cluster, the brokers the Grid connects to first; it finds the rest of the cluster from them. Use **Add broker** to list more than one, so the Grid still starts when one is down. |
| **Security Protocol** | External broker only. `PLAINTEXT`, `SSL`, `SASL_PLAINTEXT` or `SASL_SSL`. |
| **SASL Mechanism**, **SASL Username**, **SASL Password** | With `SASL_PLAINTEXT` or `SASL_SSL`. The mechanism is `PLAIN`, `SCRAM-SHA-256` or `SCRAM-SHA-512`. The password is stored encrypted in `config.ini` and never shown: leave it blank to keep the saved one. It must be entered again for different bootstrap servers. |
| **CA Certificate** | With `SSL` or `SASL_SSL`. The CA that signed the broker's certificate, as an absolute path on the server. Blank uses the system store. |
| **Client Certificate**, **Client Key** | With `SSL` or `SASL_SSL`, only when the broker requires a client certificate (mutual TLS). |
| **Verify Hostname** | With `SSL` or `SASL_SSL`. Checks that the broker's certificate names the host connected to. |

### Testing the connection

In edit mode, the plug button beside each broker tests that broker as you have entered it, before anything is saved. The result appears under the row:

| Result | Means |
| --- | --- |
| `Connection test passed: 3 brokers reachable.` | The broker answered and the account works. |
| `Connection test failed: the broker rejected the credentials.` | The broker answered but refused the login: a wrong username, password or mechanism. |
| `Connection test failed: nothing answered at that address.` | Nothing is listening at that host and port. |
| `Connection test failed: the connection timed out.` | A firewall, or a wrong host, usually. |
| `Connection test failed: the TLS handshake failed.` | A protocol or certificate mismatch. |
| `Connection test failed: … but the account was refused.` | External broker only. The login worked, but the account may not create, write or read topics. The rest of the line says which step was refused. |

For an external broker the test also checks what the Grid does on every topic: it creates the topic `linkiir.connection-test`, writes a test message to it, and reads it back. A broker that checks permissions can accept a login and still refuse these, and nodes then cannot pass messages.

### Saving

**Save & Restart** stays disabled while any workflow is running, anywhere on the Grid. The card names the workflows still running (up to five, then how many more). Stop them, and Save becomes available as they stop. This means a connection that turns out wrong stops nothing that was passing messages.

Save tests the whole connection first, then asks you to confirm. The warning says:

- The Grid, Runtime and Log Archiver restart to use the new broker, and the page loses its connection for up to about 30 seconds.
- Workflows set to start automatically start on the new broker. Start the others yourself.
- The result of the connection test. If it failed, the button reads **Save & Restart Anyway**.
- When you move from the bundled broker to an external one, that the bundled broker keeps running on this server, so you can switch back later.

A bundled broker that doesn't answer at its address can't be saved: the Grid doesn't start that broker, so it wouldn't answer after the restart either. Start it, or correct its address, then save again.

### Messages waiting on the current broker

Messages are not moved between brokers. When a save changes the broker, or the bundled broker's address, the warning reads the current broker's queues and says how many messages in how many workflows would stay behind. They are not lost: each node's place in its queue is kept on that broker, so if you switch back, the nodes pick them up where they were.

If messages are waiting, or the current broker's queues couldn't be read, the warning has a tick box, such as **Leave 120 messages on the current broker** or **Switch without knowing what waits on the current broker**. **Save & Restart** stays disabled until you tick it.

To move without leaving anything behind, stop inbound traffic and let the queues empty before you switch.

### High Availability pairs

On a node of a High Availability pair, saving changes the broker on that node only. The card and the warning say so. Make the same change on the other node, or the two nodes will pass messages through different queues.

### Where the setting is kept

The connection is stored in the `[queue]` section of `config.ini`, which the installers write. Saving in **Settings → Queue** rewrites that section.

- **Docker:** once the broker has been saved in **Settings → Queue**, the container keeps that section as saved, and the broker variables in `.env` are no longer used.
- **Upgrades:** a bundled install that you moved to an external broker in the Grid is still a bundled install. Upgrade it with the `kafka` package. The bundled broker stays installed, so you can switch back to it.

---

## Linkiir manages its own topics

You do not create, name, or size topics. Linkiir creates the topics a workflow needs, all named `linkiir.*`, and its own components find them automatically.

What this means for broker administration:

| Do | Do not |
| --- | --- |
| Grant the Linkiir service account the permissions below on topics and consumer groups named `linkiir.*` | Create Linkiir topics by hand ahead of time |
| Size the cluster's storage for the messages Linkiir keeps (see below) | Rename or delete Linkiir topics directly on the broker |
| Monitor disk usage and how many messages are waiting | Change retention or partition counts on Linkiir topics outside Linkiir |

Editing Linkiir topics directly on the broker is the most common cause of an installation that looks healthy but silently stops recording message history.

## Service account permissions

On topics and consumer groups named `linkiir.*`, the Linkiir service account needs to:

- Create topics
- Write and read messages
- Describe topics and consumer groups, and commit consumer-group offsets
- Change topic configuration, so Linkiir can keep its topics' retention unlimited
- Delete records, so Linkiir can remove processed messages. Without it, nothing is ever removed from Linkiir's topics and the disk fills.

The connection test on an external broker checks creating a topic, writing, reading, and committing an offset. Use a dedicated account for Linkiir rather than a shared administrative one. It keeps the audit trail meaningful and limits the blast radius of a leaked credential.

---

## How long messages are kept

No Linkiir topic is cleared by age. Linkiir holds every `linkiir.*` topic at unlimited retention, and deletes a message itself only once **every** reader of its queue has processed it:

- the nodes connected to that queue,
- the Log Archiver, while it has at least one instance, and
- the notification engine, for the events it reads.

So a message a node hasn't processed is never deleted, however long the node is stopped, and the Log Archiver never misses a message because the broker removed it first.

### Keep Processed Messages

**Settings → Queue → Configuration → Keep Processed Messages (days)** is how long a queue keeps messages after every reader has processed them. It is the window you can replay from in a node's [queue view](../integrations/index.md#viewing-a-nodes-queue). Changing it needs the **Logging settings** permission.

| Value | Effect |
| --- | --- |
| `0` | Processed messages are kept too, until a queue is cleared. |
| `1` to `3650` | Processed messages are deleted after that many days. Unprocessed messages are kept. |

This is separate from **Log Retention Days** under **Settings → Logging**, which purges the archive database behind the Logs page. See [Log Retention and Purge](log-retention-purge.md).

The setting applies only to the topics this Grid creates, named `linkiir.*`. On an external cluster, Linkiir sets retention on its own topics only and leaves the cluster default alone, because that cluster carries topics that are not Linkiir's. On the bundled broker it also sets the broker default, so a topic the broker creates on its own starts unlimited too.

How processed messages are removed:

| Broker | When |
| --- | --- |
| Bundled broker on Linux or macOS, and external brokers | Every 10 minutes, by the active Grid |
| Bundled broker on Windows | When the bundled broker's service starts. Deleting while it runs can crash the broker on Windows, so the space comes back at its next restart. |

Linkiir also checks its topics at startup and on each pass, and puts back unlimited retention on any topic whose retention was changed, for example one created by an older release.

### Disk space

Because unprocessed messages are never deleted to make room, a node stopped for a long time on a busy queue keeps everything sent to it. Size the broker's disk for your longest expected stop, plus the **Keep Processed Messages** window.

On the bundled broker, Linkiir warns as the disk holding the queue passes 70, 85 and 95 percent full, with a **Queue Disk Low** system event (`event:queue-disk-low` on the Logs page). An **Event** notification rule at **System** scope with the **WARN** level catches it. See [Notifications](../notifications/index.md). On an external cluster, monitor disk with your own tooling.

---

## Where a node resumes

Each reader's place in its queue is stored on the broker itself, in the `linkiir.positions` topic, and it never expires. A node stopped for a month resumes exactly where it stopped, and is not handed messages it already processed.

- **Normal stop.** A node finishes the message it is handling before it stops, so it doesn't handle that message again when it starts. A node still busy after 10 seconds is forced to stop.
- **A connection made again.** If you remove a connection and make it again, the node starts with new messages, not everything sent while it was disconnected.
- **A node with no saved place.** If a node has messages waiting but no record of what it already handled, or the messages after where it stopped were deleted before it read them, it won't start until someone chooses where it resumes. Its queue view says so, and offers **Process all**, **Skip all**, or a message to resume from. See [Viewing a node's queue](../integrations/index.md#viewing-a-nodes-queue).
- **A place that can't be saved.** If a node can't save its place after retrying, it stops rather than carry on: carrying on would mean handling every later message again on restart. When it starts again, it handles the last message again.

---

## Tuning producer batching

By default the Runtime does not wait to batch messages before sending them to the broker — a push blocks until the broker confirms delivery, so waiting would add latency to every message. That is what latency-bound flows such as LLP want.

Throughput-bound installations can trade that latency back for batching by setting the `LINKIIR_QUEUE_LINGER_MS` environment variable on the Runtime.

| Value | Effect |
| --- | --- |
| `0` (default) | No linger. Lowest per-message latency. |
| A few milliseconds | Lets the producer batch across node threads, which raises throughput on installations sending at a high sustained rate |

The value is in milliseconds and must be between 0 and 900000. An invalid value fails at startup with a configuration error naming the variable, visible in the Runtime log. Changing it needs a Runtime restart, not a rebuild.

Leave it at the default unless you have measured a throughput ceiling; on a latency-sensitive interface it makes things worse rather than better.

## Best practices

- Use TLS and SASL in line with your security policy.
- Give Linkiir a dedicated service account, including permission to delete records on its topics.
- Size broker disk for your longest expected stop, and watch it.
- Test the connection before saving a change.
- Let queues empty before switching brokers; waiting messages stay on the broker you leave.
