---
title: Upgrade with Docker
---

# Upgrade with Docker

:::note
Docker installs don't upgrade from **Settings ▸ About**. You replace the bundle and recreate the containers. Your data and `.env` are kept.
:::

## Upgrade

1. Download the bundle from the [download page](https://linkiir.com/downloads/latest/). Pick the same `kafka` or `external` as your install, and `amd64` or `arm64` to match `docker version --format '{{.Server.Arch}}'`.
2. From the folder you downloaded it to, with `sudo` if you installed with it, run:

   ```bash
   tar xzf linkiir-@VERSION@-linux-docker-kafka-arm64.tar.gz -C /opt/linkiir --strip-components=1
   cd /opt/linkiir
   ./scripts/linkiirctl upgrade @VERSION@
   ```

When it finishes, open Linkiir Grid and check the version in **Settings ▸ About**.

<details>
<summary>What the upgrade does</summary>

- Backs up `.env` and the configuration to `/opt/linkiir/backups/pre-upgrade-<timestamp>`.
- Loads the new image before stopping anything, so the current version keeps running until it is ready.
- Recreates the containers, keeping the data volumes.
- Waits for Linkiir Grid to be healthy, then runs `./scripts/linkiirctl doctor`.

</details>

<details>
<summary>Roll back</summary>

If the new version doesn't come up healthy, your data is intact. From `/opt/linkiir`, run the upgrade again with the version you were on:

```bash
./scripts/linkiirctl upgrade <previous-version>
```

</details>
