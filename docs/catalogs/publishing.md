---
title: Publishing a Catalog
description: Create a catalog on a Linkiir grid, promote node templates and library versions into it from a project, change its adapters from the nodes that follow them, and publish it for other grids to subscribe to.
keywords: [catalog, publish, authoring, adapters, node templates, libraries, write access, versioning, edit adapter, release new version, bring in changes, merge, conflicts]
---

# Publishing a Catalog

A catalog you publish is the mirror image of one you subscribe to. Both end up as the same kind of thing on the grid, which is why an adapter you author appears in your own node palette exactly as a subscriber will see it.

Everything here needs the **Manage catalogs** permission.

## Create a catalog

In **Settings → Catalogs**, click **Create a catalog** and supply:

| Field | What it is |
| --- | --- |
| **Catalog name** | Display name shown to subscribers |
| **Identifier** | Lowercase letters, numbers, `-` or `_`. Namespaces the catalog's node types so they cannot collide with another catalog's. |
| **Publisher** | Who publishes it |
| **Description** | Shown to subscribers |
| **Repository to publish to** | An SSH URL, or a folder on this machine |

:::caution[The repository must already exist, and must be empty]
Linkiir does not create the remote repository — make it on your git host first. It must be **empty**: publishing into a repository that already has content would either be refused by git, or graft the catalog onto an unrelated project's history. The check is read-only, so a rejected URL is left exactly as it was.

For a folder, the folder itself must exist. Linkiir creates the git repository inside an empty one, but will not invent the folder — that is what catches a mistyped mount point, which would otherwise write a catalog somewhere nobody will look.
:::

## Add content

Catalog content is built and tested in a project first, then promoted. There is no separate authoring environment: you build an adapter in a project, make a node template of it, publish a library version, and promote the result.

Click **Add content**, choose the source project, and pick a **Node template** or a **Library**. You can also add a node to a catalog from its right-click context menu in the Builder.

**Add content** is for adding a new adapter. To change an adapter that's already in the catalog, edit it from a node that follows it: see [Change an adapter](#change-an-adapter).

Two things are rewritten on the way in:

- **The adapter is given a namespaced identity.** A node keeps its base runtime type in `node_type_id` (`SOURCE_HTTP`, `SOURCE_CUSTOM`, `TRANSFORM_CUSTOM`, and so on — this is what the Runtime builds the node from), and gains a separate `catalog_type_id` that carries the catalog's own prefix. The `catalog_type_id` is what keeps two catalogs from colliding and what a subscriber's grid uses to lock the adapter's configured fields; the `node_type_id` stays a plain runtime type so the node runs anywhere. Keeping the two apart is why an imported adapter starts cleanly instead of failing with an "unsupported node type" error.
- **Password fields are blanked.** Creating a node template encrypts password fields into it, so promoting one unchanged would ship an encrypted secret to every subscriber — who could not decrypt it against their own key, and would see an error blaming the key rather than the catalog.

Published library versions are copied as they are, and never overwritten. A version is immutable, and a subscriber's node pins it by name and version.

Adding content commits to the catalog locally. Nothing reaches subscribers until you publish.

## Version your adapters

A node template declares its version, and an update that changes a versioned adapter without moving its version forward is refused. That rule is what lets a subscriber's node record `1.2.0` and be offered versions rather than commit hashes as the thing to move between — without it, one version could name several different sets of files.

The version field is optional, so adapters published before it keep working and are addressed by commit. But an adapter that declares a version can never drop it, because subscribers' nodes are pinned to it.

Publishing enforces the version rule at the point of authoring, so a missed bump is caught by you rather than by every subscriber's refused pull.

## Change an adapter

Change an adapter that's already in the catalog from any node that follows it. The node stays linked to the catalog throughout, so there's nothing to unlink and nothing to add back.

1. Open a node built from the adapter. If no workflow has one, add one from the node palette.
2. Click **Edit adapter**. It's on the bar above the files on the Scripting page, and in the **Catalog** section of the node's **Configure** dialog. The node's files become editable, the node shows **Editing**, and a pencil appears on it on the canvas.
3. Change the files, and the node's fields if you need to. Test it as usual.
4. Commit your changes from **Source Control**. A release takes committed work only.
5. Click **Release new version**. It's on the Scripting page's bar, in the **Configure** dialog, and in the node's right-click menu on the canvas.
6. Check the list of changes and fill in the dialog, then click **Release and publish**.

| Field | What it is |
| --- | --- |
| **Version** | Suggested as the next patch version. It must be higher than the version the catalog publishes now. |
| **What changed** | Release notes, shown beside the version to whoever is deciding whether to move a node onto it. Required. |
| **Minimum Grid version** | The oldest Grid the release runs on. Leave it empty for any. It's raised automatically if a library version the adapter pins needs a newer Grid. |
| **Sample messages** | Only shown when the node has saved samples. Off by default, so samples holding real data stay on this grid. |
| **Publish** | On by default: the catalog is pushed straight after the release. Turn it off to keep the release on this grid until you publish from **Settings → Catalogs**. |

After the release the node follows the new version and its files are view-only again. Other nodes built from the adapter, on this grid and on subscribers' grids, are offered the new version as an update.

What a release keeps the same:

- **The adapter's identity.** The release goes to the adapter the node follows, under its name, identifier and description in the catalog. Renaming the node doesn't rename the adapter, and a release can't create a second adapter.
- **Secrets.** Password fields are blanked, as they are when you add content.

:::note[Edit adapter needs a catalog this grid can publish to]
On a grid that only subscribes to the catalog, there's nowhere to release to, so **Edit adapter** isn't offered. [Unlink](using-catalog-content.md#unlinking) the node to change its files there.
:::

### When each button is available

| Button | Available when |
| --- | --- |
| **Edit adapter** | The node follows a catalog this grid can publish to. |
| **Release new version** | The node's committed files or settings differ from the version the edits started from, nothing is left uncommitted, and no file still has conflict markers. Hover over it to see what's holding it back. |
| **Bring in changes** | The catalog has a newer version of the adapter than the one the edits started from, as of its last check for updates. |

All three need **Manage catalogs**.

### When someone else released first

Someone on another grid, or a colleague, can release the same adapter while you're editing it. **Release new version** checks for that first: it brings this grid's copy of the catalog up to date, and if the adapter has a newer version than the one you started from, the release stops and names that version. You then choose:

- **Bring in its changes** merges their version into your edits. Review the result, commit it, and release again.
- **Replace it with mine** releases your version as it is. Their version stays in the catalog's history, but the new version doesn't include their changes.

Nothing is replaced unless you turn on **Replace it with mine**.

### Bringing in changes

**Bring in changes** merges the catalog's newer version of the adapter into your edits, one file at a time:

- A file only the catalog changed takes the catalog's version. A file only you changed keeps yours.
- A file both sides changed is merged line by line. Where both changed the same lines, the file gets conflict markers:

  ```text
  <<<<<<< yours
  local retries = 5
  =======
  local retries = 3
  >>>>>>> catalog 1.1.0
  ```

  Keep the lines you want and delete the markers. **Release new version** stays unavailable until every marker is gone.
- A file that isn't text and that both sides changed keeps your version, and the result says so.
- The node's fields and the library versions it pins are merged the same way.

Conflict markers are only ever written into the node's files, never into the catalog. The merge isn't committed: check it and commit it yourself. Afterwards the node counts as edited from the newer version.

While a node is being edited, it isn't offered the catalog's **Update**, and **Settings → Catalogs** steps over it when updating nodes in bulk. Both would overwrite your edits. **Bring in changes** is how its updates arrive.

### Stopping without releasing

On the Scripting page, the **⋯** menu on the bar has two ways out:

- **Discard edits** puts the node back on the catalog's current version of the adapter, and removes files you added while editing. The node's settings are kept. Stop the node first. Needs **Edit config fields**.
- **Unlink node** keeps your edits on this node only, as its own files. They aren't released, and the node isn't offered catalog updates any more. Unlinking can't be undone.

Starting an edit, releasing and discarding each commit the node's configuration to the project, so the Builder and your collaborators see what state the node is in.

## Publish

**Publish** commits whatever the catalog currently holds and pushes it.

Subscribers see that an update is waiting on their next background check, review the diff, and pull when it suits them. Fill in **Release notes** to tell them what changed — it is shown alongside the diff.

Publishing runs the *same* validation a subscriber runs on pull, before the push rather than after. Publishing content that every subscriber would then refuse is a failure that belongs where the person who can fix it is standing, not in a support ticket.

## Publishing to a catalog you subscribed to

Publishing is not restricted to catalogs created on this grid. What decides it is whether the repository accepts a push from here, not where the catalog came from.

A catalog is one repository however many grids it is installed on, so a vendor maintaining it from a second installation, or a colleague with commit rights, has every business editing it. The only thing that should stop them is git saying no.

Write access is established by a verified test push, run once and recorded, rather than being assumed from provenance. Read access proves nothing — a read-only deploy key passes that happily.

Two things may need fixing first, both consequences of how a subscription was cloned:

| Situation | What happens |
| --- | --- |
| **The clone is shallow** | Servers commonly refuse a push from a truncated history, and update safety depends on ancestry. Confirming access fetches the full history first. |
| **It was cloned over HTTPS** | HTTPS cannot be pushed to at all. You are asked for the repository's SSH URL and the remote is re-pointed at it. Both URLs name the same repository, so nothing about the catalog changes. |


## Pulling into a catalog you publish to

A catalog you can write to is pulled like any other, but applied differently. A read-only checkout can be reset onto the incoming commit because there is nothing to lose. A checkout you can write to may hold unpublished work, so your own commits are replayed on top of the incoming ones, and only a genuine conflict stops it.
