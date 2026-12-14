---
title: Upgrade on Linux
---

# Upgrade on Linux

:::note
Most installs upgrade from **Settings ▸ About**. See [Upgrades](index.md). Use these steps when that can't be used or won't complete, for example on a server without internet access.
:::

## Upgrade

1. Download the package from the [download page](https://linkiir.com/downloads/latest/) and copy it to the server. Pick `kafka` if Linkiir runs its own Kafka, or `external` if it connects to your broker. If you pick the wrong one, the installer stops without changing anything.
2. Run:

   ```bash
   tar xzf linkiir-@VERSION@-linux-x64-kafka.tar.gz
   cd linkiir-@VERSION@-linux-x64-kafka
   sudo ./install.sh
   ```

When it finishes, open Linkiir Grid and check the version in **Settings ▸ About**.

Your settings, data, queue settings, and master key are kept.

<details>
<summary>What the installer does</summary>

- Backs up `/etc/linkiir` to `/var/lib/linkiir/backups/pre-upgrade-<timestamp>`.
- Stops Linkiir Grid, then the bundled Kafka.
- Replaces `/opt/linkiir`.
- Keeps `/etc/linkiir/config.ini` and `/var/lib/linkiir`, which holds the master key.
- Keeps the queue settings in `config.ini`, so it doesn't ask for broker details again. To change the queue, edit the `[queue]` section of `config.ini`.

</details>
