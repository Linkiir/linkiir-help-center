---
title: Upgrade on Windows
---

# Upgrade on Windows

:::note
Most installs upgrade from **Settings ▸ About**. See [Upgrades](index.md). Use these steps when that can't be used or won't complete.
:::

## Upgrade

Run the new installer over the existing install. Don't uninstall first.

1. Back up `C:\ProgramData\Linkiir`.
2. Download `LinkiirSetup-@VERSION@-x64.exe` from the [download page](https://linkiir.com/downloads/latest/) and run it as Administrator.
3. On **Existing Installation**, keep **Keep my current queue configuration** selected, unless the broker must change.
4. Click **Install**.

When the installer finishes, open Linkiir Grid and check the version in **Settings ▸ About**.

Your projects, settings, logs, users, and master key are kept.

<details>
<summary>Silent upgrade</summary>

```powershell
LinkiirSetup-@VERSION@-x64.exe /VERYSILENT /SUPPRESSMSGBOXES /NORESTART
```

Leave out the queue parameters to keep the current queue configuration.

To check the result:

```powershell
Get-Content "C:\ProgramData\Linkiir\logs\installer\readiness.txt"
```

`READY` means Linkiir Grid is up. Otherwise the file starts with `NOTREADY|` followed by the reason.

</details>

<details>
<summary>What the installer does</summary>

- Stops `LinkiirGrid`, then the bundled `LinkiirKafka`.
- Backs up the configuration to `C:\ProgramData\Linkiir\backups\pre-upgrade-<timestamp>`.
- Replaces the program files.
- Keeps projects, logs, users, queue data, `config.ini`, and `linkiir.env`.
- Keeps the bundled broker installed on a bundled install that was moved to an external broker in **Settings → Queue**, so you can switch back to it.
- Re-registers the services and waits for Linkiir Grid to be ready.

</details>
