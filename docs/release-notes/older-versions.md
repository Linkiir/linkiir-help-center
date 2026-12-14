---
title: Older Version Downloads
sidebar_label: Older Version Downloads
description: Download installers and packages for earlier Linkiir Grid releases.
keywords: [download, older versions, previous releases, rollback, installer, v1.1.0, v1.0.0]
---

# Older Version Downloads

Use these downloads when you need an earlier release of Linkiir Grid, for
example to match another environment or to roll back after an upgrade. For new
installs, use the current release from the
[download page](https://linkiir.com/downloads/latest/) and the
[installation guides](../getting-started/installation/index.md).

<details>
<summary>v1.1.0</summary>

[Release notes](./linkiir-grid-v1.1.0.md)

| Platform | Package | Size |
| --- | --- | --- |
| Windows | [LinkiirSetup-1.1.0-x64.exe](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/LinkiirSetup-1.1.0-x64.exe) | 253 MB |
| Linux, bundled Kafka | [linkiir-1.1.0-linux-x64-kafka.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/linkiir-1.1.0-linux-x64-kafka.tar.gz) | 253 MB |
| Linux, external broker | [linkiir-1.1.0-linux-x64-external.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/linkiir-1.1.0-linux-x64-external.tar.gz) | 74 MB |
| Docker, bundled Kafka, amd64 | [linkiir-1.1.0-linux-docker-kafka-amd64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/linkiir-1.1.0-linux-docker-kafka-amd64.tar.gz) | 355 MB |
| Docker, bundled Kafka, arm64 | [linkiir-1.1.0-linux-docker-kafka-arm64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/linkiir-1.1.0-linux-docker-kafka-arm64.tar.gz) | 351 MB |
| Docker, external broker, amd64 | [linkiir-1.1.0-linux-docker-external-amd64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/linkiir-1.1.0-linux-docker-external-amd64.tar.gz) | 128 MB |
| Docker, external broker, arm64 | [linkiir-1.1.0-linux-docker-external-arm64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/linkiir-1.1.0-linux-docker-external-arm64.tar.gz) | 125 MB |
| Checksums | [SHA256SUMS](https://github.com/Linkiir/linkiir-releases/releases/download/v1.1.0/SHA256SUMS) | |

</details>

<details>
<summary>v1.0.0</summary>

[Release notes](./linkiir-grid-v1.0.0.md)

| Platform | Package | Size |
| --- | --- | --- |
| Windows | [LinkiirSetup-1.0.0-x64.exe](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/LinkiirSetup-1.0.0-x64.exe) | 248 MB |
| Linux, bundled Kafka | [linkiir-1.0.0-linux-x64-kafka.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/linkiir-1.0.0-linux-x64-kafka.tar.gz) | 238 MB |
| Linux, external broker | [linkiir-1.0.0-linux-x64-external.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/linkiir-1.0.0-linux-x64-external.tar.gz) | 58 MB |
| Docker, bundled Kafka, amd64 | [linkiir-1.0.0-linux-docker-kafka-amd64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/linkiir-1.0.0-linux-docker-kafka-amd64.tar.gz) | 346 MB |
| Docker, bundled Kafka, arm64 | [linkiir-1.0.0-linux-docker-kafka-arm64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/linkiir-1.0.0-linux-docker-kafka-arm64.tar.gz) | 339 MB |
| Docker, external broker, amd64 | [linkiir-1.0.0-linux-docker-external-amd64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/linkiir-1.0.0-linux-docker-external-amd64.tar.gz) | 119 MB |
| Docker, external broker, arm64 | [linkiir-1.0.0-linux-docker-external-arm64.tar.gz](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/linkiir-1.0.0-linux-docker-external-arm64.tar.gz) | 113 MB |
| Checksums | [SHA256SUMS](https://github.com/Linkiir/linkiir-releases/releases/download/v1.0.0/SHA256SUMS) | |

</details>

## Verify a download (optional)

<details>
<summary>Check a package against its published checksum</summary>

Each release publishes a `SHA256SUMS` file. Download it into the same folder as
the package, then check the package against it.

On Linux:

```bash
sha256sum --check --ignore-missing SHA256SUMS
```

On macOS:

```bash
shasum -a 256 --check --ignore-missing SHA256SUMS
```

On Windows (PowerShell), compare the output with the matching line in
`SHA256SUMS`:

```powershell
Get-FileHash .\LinkiirSetup-1.1.0-x64.exe -Algorithm SHA256
```

</details>
