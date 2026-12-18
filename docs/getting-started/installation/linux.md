---
title: Install on Linux
---

# Install on Linux

## Requirements

- x64 Linux with systemd and glibc 2.38 or later, for example Ubuntu 24.04
- Root access
- 4 GB RAM; 8 GB with bundled Kafka
- git. The installer installs it with your package manager if it is missing (apt, dnf, yum or zypper).

On an older or ARM host, [install with Docker](docker.md) instead.

## Install

Run:

```bash
sudo /bin/bash -c "$(curl -fsSL https://download.linkiir.com/grid-linux.sh)"
```

The script downloads the latest Linkiir package, and installs Linkiir as system services. When it finishes, open Linkiir Grid at `http://127.0.0.1:8080`.

This installs Kafka alongside Linkiir, for DEV and TEST.

<details>
<summary>Advanced: external broker, ports, and offline install</summary>

**External broker.** To connect to your own Kafka broker instead of installing Kafka, run:

```bash
sudo /bin/bash -c "$(curl -fsSL https://download.linkiir.com/grid-linux-external.sh)"
```

The installer asks for your broker details and tests the connection before it starts Linkiir. You can change the broker later in **Settings → Queue → Broker**.

**Ports.** Change a port in the Grid, or in its file.

| Port | In the Grid | In the file |
| --- | --- | --- |
| Grid (`8080`) | **Settings → Instance**: set **Port**, click **Save & Restart** | `"port"` in `/var/lib/linkiir/settings/instance.json` |
| Source HTTP (`8081`) | [**Settings → Http Server**](../../administration/configurations/http-server.md): set **Port**, click **Save & Restart** | `"port"` in `/var/lib/linkiir/settings/http_server.json` |

**Offline install.** For a machine without internet access, download the package from the [download page](https://linkiir.com/downloads/latest/) and copy it over. Pick `kafka` or `external`.

```bash
tar xzf linkiir-@VERSION@-linux-x64-kafka.tar.gz
cd linkiir-@VERSION@-linux-x64-kafka
sudo ./install.sh
```

</details>

<details>
<summary>Service commands</summary>

```bash
sudo systemctl status linkiir-grid      # is it running?
sudo journalctl -u linkiir-grid -f      # follow the logs
sudo systemctl restart linkiir-grid     # restart
```

</details>

<details>
<summary>Uninstall</summary>

```bash
sudo /opt/linkiir/uninstall.sh
```

It asks whether to keep your data, including the master key. Add `--keep-data` or `--remove-data` to skip the question. If you installed with a custom `--data-root` and kept the data, give the same `--data-root` again when you reinstall.

</details>

<details>
<summary>Default install values</summary>

| Item | Default |
| --- | --- |
| Program files | `/opt/linkiir` |
| Configuration | `/etc/linkiir/config.ini` |
| Data | `/var/lib/linkiir` |
| Logs | `/var/log/linkiir` |
| Master key | `/var/lib/linkiir/.linkiir.env` |
| Grid | `http://127.0.0.1:8080` |

</details>

:::note
For production, run Kafka on Linux servers.
:::
