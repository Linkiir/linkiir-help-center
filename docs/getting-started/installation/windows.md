---
title: Install on Windows
---

# Install on Windows

## Requirements

- Windows 10, 11, or Server 2016, 2019, or 2022 (x64)
- Administrator rights
- 4 GB RAM and 2 GB disk; 8 GB RAM and 4 GB disk with bundled Kafka

## Install

1. Download `LinkiirSetup-@VERSION@-x64.exe` from the [download page](https://linkiir.com/downloads/latest/) and run it as Administrator.
2. Choose an installation type:
   - **Standard Install** installs Apache Kafka on this computer.
   - **High Availability Install** makes this server one node of an active/standby pair. Enter your Kafka cluster's broker details and click **Test Connection**, then enter the shared working directory. See [High Availability](../../administration/deployment/ha.md).

   To run a single server on your own Kafka broker, choose **Standard Install** and change the broker in **Settings → Queue** afterwards, or use the external broker silent install below.
3. Click **Install**.

When the installer finishes, open Linkiir Grid at `http://127.0.0.1:8080`.

<details>
<summary>Advanced: silent install and ports</summary>

Bundled Kafka:

```powershell
LinkiirSetup-@VERSION@-x64.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART
```

External broker:

```powershell
LinkiirSetup-@VERSION@-x64.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART `
  /QueueMode=external `
  /BootstrapServers="broker1.example.com:9093,broker2.example.com:9093" `
  /SecurityProtocol=SASL_SSL `
  /SaslMechanism=SCRAM-SHA-512 `
  /Username=linkiir_svc `
  /SaslPasswordEncrypted="<encrypted-token>" `
  /CaCertificate="C:\certs\corp-ca.pem"
```

To check the result:

```powershell
Get-Content "C:\ProgramData\Linkiir\logs\installer\readiness.txt"
```

`READY` means Linkiir Grid is up. Otherwise the file starts with `NOTREADY|` followed by the reason.

**Ports.** Change a port in the Grid, or in its file.

| Port | In the Grid | In the file |
| --- | --- | --- |
| Grid (`8080`) | **Settings → Instance**: set **Port**, click **Save & Restart** | `"port"` in `C:\ProgramData\Linkiir\working_dir\settings\instance.json` |
| Source HTTP (`8081`) | [**Settings → Http Server**](../../administration/configurations/http-server.md): set **Port**, click **Save & Restart** | `"port"` in `C:\ProgramData\Linkiir\working_dir\settings\http_server.json` |

</details>

<details>
<summary>Default install values</summary>

| Item | Default |
| --- | --- |
| Program files | `C:\Program Files\Linkiir` |
| Configuration and data | `C:\ProgramData\Linkiir` |
| Grid | `http://127.0.0.1:8080` |
| Runtime | `127.0.0.1:50051` |
| Kafka | `127.0.0.1:9092` |

</details>

:::note
For production, run Kafka on Linux servers.
:::
