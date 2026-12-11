---
title: Upgrade to the Latest Beta
---
# Upgrade to the Latest Beta
Grid follows the **stable** release channel by default. Switch the channel to **beta** and the built-in [rolling upgrade](index.md#perform-a-rolling-upgrade) offers the latest beta release instead. Beta releases let you try new features before they reach stable, so run them on a dev or test server rather than in production.
## Release channels
| Channel | What it offers |
| --- | --- |
| `stable` | General releases. This is the default on every new install. |
| `beta` | The latest beta releases, published ahead of the next stable release. |
## Switch to the beta channel
You need the *Software updates* permission.
1. Open **Settings ▸ About**.
2. On the **Update Settings** card, click **Edit**.
3. In **Channel**, enter `beta`.
4. Click **Save**.
The change applies on the next update check, with no restart. To see the beta release straight away, click **Check now**. If a newer beta exists, the **Update available** card shows it.
Grid accepts only `stable` and `beta`. Any other value is rejected, the error names the accepted values, and your stored settings stay unchanged.
## Install the beta
Follow the normal [rolling upgrade](index.md#perform-a-rolling-upgrade): **Download**, then **Install and restart**. The same [preparation](index.md#before-you-begin) applies, including a current backup and a maintenance window. If the beta fails its health check, Grid [rolls back](index.md#if-an-update-is-rolled-back) to the version you were on.
Docker installs still upgrade by recreating the container. See [Docker installs](index.md#docker-installs).
## Switch back to stable
Set **Channel** back to `stable` and save. Grid never downgrades, so the beta you installed keeps running until a stable release newer than it is published.
A beta version orders below the release it leads up to. For example, `1.2.0-beta.2` is older than `1.2.0`, so a server on `1.2.0-beta.2` is offered `1.2.0` as soon as it ships on the stable channel.
