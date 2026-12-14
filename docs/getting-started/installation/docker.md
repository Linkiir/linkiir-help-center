---
title: Install with Docker
---

# Install with Docker

## Requirements

- Docker with the Compose plugin (Docker Desktop includes both)
- 4 GB memory for containers; 8 GB with bundled Kafka

## Install

Run:

```bash
/bin/bash -c "$(curl -fsSL https://download.linkiir.com/grid-docker.sh)"
```

The script downloads the latest Linkiir Grid bundle for your machine. It asks for your password once to create `/opt/linkiir`. When it finishes, open Linkiir Grid at `http://127.0.0.1:8080`.

On Linux, if Docker needs `sudo`, run the command with `sudo` in front.

<details>
<summary>Advanced: external broker, ports, and offline install</summary>

**External broker.** To connect to your own Kafka broker instead of installing Kafka, run:

```bash
/bin/bash -c "$(curl -fsSL https://download.linkiir.com/grid-docker-external.sh)"
```

The installer asks for your broker details and tests the connection before it starts Linkiir. You can change the broker later in **Settings → Queue → Broker**; once it has been saved there, the broker settings in `.env` are no longer used.

**Ports.** If a port is already in use, change it in `/opt/linkiir/.env`, then run `./scripts/linkiirctl restart`.

| Setting | Default | Used by |
| --- | --- | --- |
| `LINKIIR_GRID_PORT` | `8080` | Linkiir Grid |
| `LINKIIR_HTTP_PORT` | `8081` | Source HTTP nodes |
| `LINKIIR_NODE_PORT_MIN`, `LINKIIR_NODE_PORT_MAX` | `9000`, `9100` | Node listeners |

Keep the node range 101 ports wide. It moves the ports on your machine only: with `9200` to `9300`, a node listening on `9050` is reached at `9250`.

Change ports only in `.env`. Leave **Port** in **Settings → Instance** and **Settings → Http Server** at the defaults: the ports inside the container are fixed.

**Offline install.** For a machine without internet access, download the bundle from the [download page](https://linkiir.com/downloads/latest/) and copy it over. Pick `kafka` or `external`, and `amd64` or `arm64` to match `docker version --format '{{.Server.Arch}}'`.

```bash
tar xzf linkiir-@VERSION@-linux-docker-kafka-arm64.tar.gz
cd linkiir-@VERSION@-linux-docker-kafka-arm64
./scripts/linkiirctl install
```

</details>

<details>
<summary>Service commands</summary>

Run these from `/opt/linkiir`, with `sudo` if you installed with it:

```bash
./scripts/linkiirctl status    # are the containers up?
./scripts/linkiirctl logs      # follow the logs
./scripts/linkiirctl doctor    # run health checks
./scripts/linkiirctl restart   # apply .env changes
```

</details>

<details>
<summary>Uninstall</summary>

From `/opt/linkiir`, with `sudo` if you installed with it:

```bash
./scripts/linkiirctl uninstall
```

It asks whether to keep your data, including the master key in `.env`. Add `--keep-data` or `--remove-data` to skip the question. After `--remove-data`, delete `/opt/linkiir`.

</details>

<details>
<summary>Default install values</summary>

| Item | Default |
| --- | --- |
| Grid | `http://127.0.0.1:8080` |
| Projects, workflows, and settings | `linkiir_work` volume |
| Logs and message Log DB | `linkiir_logs` volume |
| Configuration | `linkiir_config` volume |
| Bundled Kafka data | `linkiir_queue` volume |

</details>

To reach the Grid from other machines, change the administrator password, set `LINKIIR_HOST_BIND` in `.env`, and run `./scripts/linkiirctl restart`.

:::note
For production, run Kafka on Linux servers.
:::
