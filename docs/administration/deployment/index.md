---
title: Deployment
---

# Deployment

Use separate Linkiir environments and promote controlled, versioned project packages through the lifecycle.

SQLite is fine as the Log DB for DEV and TEST. PROD, including an HA pair, needs a production database: PostgreSQL, MS SQL, Oracle or MySQL/MariaDB. See [Log Archive Database](../configurations/log-archive-database.md).

| Environment | Primary purpose | Typical queue | Typical Log DB |
| --- | --- | --- | --- |
| [DEV](dev.md) | Build and debug interfaces | Bundled Kafka or local queue profile | SQLite |
| [TEST](test.md) | Integration, regression, and customer validation | Bundled or external Kafka | SQLite, or a production database |
| [PROD](prod.md) | Live healthcare processing | External Kafka | PostgreSQL, MS SQL, Oracle or MySQL/MariaDB |
| [HA](ha.md) | Production continuity — an active/standby pair | Resilient external broker cluster, 3 nodes | Shared resilient PostgreSQL, MS SQL, Oracle or MySQL/MariaDB |

For the HA design, topologies, and planning, see [High Availability](../../high-availability/index.md).

Use [Import and Export](import-export.md) to move projects without copying environment-specific secrets.
