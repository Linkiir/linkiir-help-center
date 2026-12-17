---
title: Interfaces and Core Nodes
---

# Interfaces and Core Nodes

A workflow is built from three kinds of node.

```text
Source  →  Transform  →  Destination
```

## The node palette

In the Workflow Builder, the palette groups node types under three headings. Drag one onto the canvas to add it.

| Group | Node | Triggered by | Script |
| --- | --- | --- | --- |
| **Source** | **HTTP** | An inbound HTTP request on a route | Required |
| **Source** | **LLP** | An inbound HL7 v2 message over MLLP | Only for a custom ACK |
| **Source** | **File/FTP** | A timer, polling a directory or FTP/FTPS/SFTP server | Not used |
| **Source** | **Database** | A timer, polling a status table for records that are ready | Not used |
| **Source** | **Custom** | A timer | Required |
| **Transform** | **Custom** | An inbound message from an upstream node | Required |
| **Transform** | **Data Map** | An inbound message from an upstream node | Generated from the map |
| **Destination** | **Database** | An inbound message of database rows from an upstream node | Not used |
| **Destination** | **File/FTP** | An inbound message from an upstream node | Not used |
| **Destination** | **LLP** | An inbound message from an upstream node | Not used |

Transport nodes are configured with fields, not code. You write Lua only where the work is genuinely yours: HTTP handling, transformation, and generated or fetched messages. Converting a message from one format to another needn't be code either: a [Data Map node](data-map/index.md) generates it from a map you draw.

:::note[How this documentation names nodes]
The palette shows a group heading and a short name. In running text, naming a node type needs both, so this documentation writes them together — "Source HTTP", "Destination File/FTP". In the Grid you will see **HTTP** under **Source**.
:::

Your project's own [node templates](../../administration/configurations/project-settings.md) appear in the same palette, under the group matching their type. Prebuilt [adapters](../../adapters/index.md) arrive as templates too, so an Epic or S3 node is added the same way as any other and configured with fields.

### Finding things in the palette

| Control | What it does |
| --- | --- |
| **Search** | Filters the palette by node name |
| **All / Project / Catalog** tabs | Narrows to built-in nodes, this project's own templates, or adapters from a subscribed [catalog](../../catalogs/index.md) |
| **Catalog filter** | On the **Catalog** tab, shows or hides individual catalogs when several are subscribed |
| **Drag the palette's edge** | Resizes it, for adapter names too long to read at the default width |

:::caution[Destination Custom]
The palette also offers **Custom** under **Destination**. It has no runtime implementation in this release — a workflow containing one will not run it. Use **Transform Custom** for script-driven delivery instead: a transform node that calls out and never pushes is a destination in every practical sense. See [Custom Scripting Nodes](custom-scripting-nodes.md).
:::

## Choosing a source

| You need to receive | Use |
| --- | --- |
| HL7 v2 over an MLLP socket | Source LLP |
| An HTTP or REST call | Source HTTP |
| Files from a directory | Source File/FTP |
| Files from an FTP, FTPS, or SFTP server | Source File/FTP with **Use FTP** enabled |
| Records from a SQL Server, PostgreSQL, Oracle or SQLite database, as another application marks them ready | [Source Database](database-source-node.md) |
| Data you fetch or generate yourself on a schedule | Source Custom |

## Choosing a destination

| You need to deliver | Use |
| --- | --- |
| HL7 v2 over MLLP, with ACK handling | Destination LLP |
| Files to a directory | Destination File/FTP |
| Files to an FTP, FTPS, or SFTP server | Destination File/FTP with **Upload to FTP** enabled |
| Rows into a SQL Server, PostgreSQL, Oracle or SQLite table | [Destination Database](database-node.md) |
| An outbound HTTP call | Transform Custom, calling `linkiir.link.web.post` |
| Email | Transform Custom, calling `linkiir.link.mail.send` |
| Database work beyond writing rows, such as a stored procedure or your own SQL | Transform Custom, calling `linkiir.store` |

The last three are transform nodes rather than dedicated destination types: you make the outbound call from a script. See [Linkiir Scripting API](../../api/scripting-api/index.md).

## Node icons on the canvas

Each built-in node type has its own icon on the canvas, so a workflow reads at a glance.

| Icon | Node |
| --- | --- |
| Globe | Source HTTP |
| Folder with an arrow in | Source File/FTP |
| Folder with an arrow out | Destination File/FTP |
| Angle brackets with dots | Source and Destination LLP |
| Two arrows | Transform Data Map |
| Database | Source Database and Destination Database |
| Terminal | Source, Transform and Destination Custom, and the Notification Alert node |

An adapter built on one of these node types shows that type's icon. Any other node shows a general source, transform or destination icon.

## The Node Parameters panel

Click a node on the canvas to open **Node Parameters** on the right. The panel shows the node's name and type, then one card for each tab of the node's **Configure** dialog, in the same order. Every node is set up in that dialog. Nothing in the panel is edited in place, and the panel has no **Edit** button.

A field that uses a [project variable](#using-project-variables-in-a-node) shows the variable's value, and passwords show as dots. If a variable can't be found, the field shows its `${project:...}` text highlighted, and hovering over it says why.

The buttons stay at the bottom of the panel while the cards scroll:

- **Configure** opens the dialog on its first tab. **Configure** in a node's right-click menu on the canvas does the same.
- A card's title opens the dialog on that card's tab.
- **Edit Script** (**Edit Map** on a Data Map node) opens the node on the Scripting page.

### The Configure dialog

Every node's dialog starts with **General** and ends with **Advanced**. The tabs in between depend on the node:

| Node | Tabs between General and Advanced |
| --- | --- |
| Most nodes | **Parameters** (the fields the node's template defines), **Custom Parameters** |
| LLP | Connection, Messages, Acknowledgments (destination only), Security, Custom Parameters |
| File/FTP | Files, Content (source only), FTP |
| Database | Connection, Tables, Behaviour (the source has Record after Tables) |

A node with no template-defined fields has no **Parameters** tab: all of its fields are under **Custom Parameters**.

| Tab | Holds |
| --- | --- |
| **General** | The node's **Name** and **Description**. The **Catalog** it follows, for a catalog adapter. **Run from commit**. |
| **Advanced** | **Debug Logging**, **Payload Encryption**, and the node's **Permissions**. Permissions appear only on nodes that run a script. A Database node's **Batching** is here too. |

Inside the dialog:

- Fields are grouped in titled cards. Hover over a field's name to see its description.
- A field appears only when the setting it depends on is on.
- A number field shows its unit, such as `ms`, `sec` or `attempts`, at the end of its input.
- On LLP, File/FTP and Database nodes, the first of the node's own tabs shows where the node listens, reads, writes or sends. It updates as you type.

Saving:

- **Save** writes everything you changed on every tab. The fields are saved first, then the name, description and debug logging, then permissions, then payload encryption, then **Unlink**, then **Run from commit**.
- If one of these is refused, the dialog stays open and says which one and why. Click **Save** again to retry. Anything already saved isn't sent twice.
- **Save** stays unavailable while the node has no name.
- **Cancel** asks before throwing away unsaved changes.
- Saving commits the node's configuration to the project's history straight away. Only this node's configuration is committed: anything else you have changed but not committed, such as another node's script, stays uncommitted for you to commit from the Scripting page.
- A node that hasn't been saved to the canvas yet can't be configured. Save the canvas first.

**Run from commit** pins the node to a commit. Saving a new pin reloads the node in the Runtime. Choosing the newest commit means "follow the latest": the node keeps picking up new commits instead of freezing on that one.

On a catalog adapter, choosing a version and **Update** apply as soon as you choose them, not on **Save**. They rewrite the node's files and fields, so they wait until the dialog has no other unsaved changes. So do **Edit adapter**, **Release new version** and **Bring in changes**, which appear when the grid publishes the node's catalog. While the node is being edited, its **Catalog** section shows **Editing**, and those two buttons replace the version list and **Update**. See [Change an adapter](../../catalogs/publishing.md#change-an-adapter).

**Unlink** waits for **Save**. Clicking it marks the node to be unlinked, and the button changes to **Keep linked** in case you change your mind. Unlinking leaves the node's files as they are and makes them yours to change.

While the node is running, its settings can't be changed. The button reads **View configuration**, the dialog opens read-only and says why, and the catalog and library actions wait too. Stop the node to change them. Its scripts, samples, maps and schema can still be edited on the Scripting page, because a running node only picks up committed changes when it next starts.

### Using project variables in a node

Any field in the **Configure** dialog can take one of the project's [variables](../../administration/configurations/project-settings.md#variables) instead of a typed value. Use them for values that change between environments, so the project is repointed by editing its **Variables** tab rather than node by node.

1. Click the `{x}` button at the end of the field.
2. Pick a variable. Each one shows its value; a secret shows **Secret**.

Only text, path, number and password fields have the `{x}` button. On/off switches and lists don't: a value that isn't on, off or one of the options couldn't be checked until the node runs.

What the field holds afterwards depends on the field:

- **Text and path fields** get `${project:NAME}` at the cursor, so it can sit inside other text: `https://${project:API_HOST}/v1`. A line under the field shows what the text comes to.
- **Number fields** show the variable in place of their control, with its value. Click **×** to go back to a normal value. An on/off or list field that already holds a variable shows it the same way, so you can clear it.
- **Password fields** take the variable as their whole value, and a line under the field says which variable they use. Only password fields offer secret variables.

You can also type `${project:NAME}` yourself. To keep a literal `${` in a value, write `$${`. Text such as `${name}`, with no `project:`, is left as it is.

The dialog checks every reference:

- A line under the field warns about a variable that doesn't exist, or a secret in a field that isn't a password field.
- **Save** refuses the dialog while a reference is wrong and names the field.
- A node whose variable has since been deleted refuses to start, and its error names the field and variable.

Two kinds of field don't offer variables:

- A field that other fields depend on, such as a Database node's **Database**. Which fields appear depends on its value as written, so a variable there would hide the fields it controls.
- The switches on the **Advanced** tab.

The node reads the variables when it starts, so after changing a variable, restart the nodes that use it.

### Who can change what

Each setting has its own permission. Without it, that control is read-only and its hover text names the permission it needs.

| Change | Permission |
| --- | --- |
| A field's value | **Edit config values** |
| Adding, removing or redefining a custom parameter. A catalog version, **Update** or **Unlink**. | **Edit config fields** |
| **Edit adapter**, **Release new version**, **Bring in changes** | **Manage catalogs** |
| Name, description, **Debug Logging** | **Edit node details** |
| **Payload Encryption** | **Change payload encryption** |
| **Permissions** | **Edit node permissions** |
| **Run from commit** | **Set run commit** |

With none of them, the button reads **View configuration** and the dialog is read-only. See [Users and Roles](../../administration/configurations/user-roles.md).

#### Where a node's permissions are kept

The Grid keeps track of what each node is granted, not the node's files. A node's `node_config.json` in the project's git repository only records what the node asks for, so pulling a project from its remote, restoring a file from history, or a commit pushed from outside the Grid can't turn on **Privileged APIs**. Only someone with **Edit node permissions** can, here, or by importing a project.

When a node's files ask for a permission the Grid hasn't granted, the **Permissions** group says so, and someone with **Edit node permissions** can turn it on. A grant applies to **Run Test** and **Debug** on the next run, and to the running node the next time it starts, whichever commit it runs.

The grants are kept in `settings/node_permissions.json` in the working directory. If that file can't be read, for example after a bad hand edit or when it was written by a newer Grid, no node is granted anything, and changing a node's permissions, importing a project and moving a workflow are refused until the file is fixed or restored. The Grid never writes over it, so no other node's grant is lost.

After upgrading to 1.3.0, each node that already had **Privileged APIs** keeps it, and the Grid logs a warning for each one in **Logs**. Earlier releases didn't enforce the setting, so review whether those nodes need it.

#### Files a node can use

A node's scripts, and the folders and files set on File, Database, SFTP and LLP nodes, can use files anywhere the Grid's operating-system account can, except the Grid's own. This holds with or without **Privileged APIs**, and the same for a running node, **Run Test** and **Debug**:

| Refused | Why |
| --- | --- |
| The Grid's own folders in its working directory: `data`, `logs`, `projects`, `run`, `settings`, `templates`, `updates`, `users`, `queue`, `sql`, `backend`, `bin`, any name starting with `.`, and any file directly in the working directory | They hold every project's messages, accounts and tokens, and other projects' files. The node's own project folder is the exception: its folder under `run` for a running node, your copy of the project for **Run Test** and **Debug**. |
| A `.git` folder anywhere in the working directory, and `.linkiir.env` or `linkiir.env` anywhere | Git's configuration can run commands; `.linkiir.env` holds the encryption key |
| The Grid's installation folder, its `config.ini`, the queue's TLS files, the Grid's log folder and the bundled queue's data | The Grid's programs, its configuration and other projects' messages |
| The home folder of the account the Grid runs as, except the temporary folder | Its Git, SSH and shell settings can run commands as the Grid |

Folders you create in the working directory, such as `certs` or `demo`, stay usable, and a relative path still resolves against the working directory. A refused script call fails with *path '…' is protected*, adding *it is one of the Grid's own files or folders* for those; a node whose configured folder or file is refused doesn't start, with *Node configuration: … is protected*. A File source skips a file in its folder that links to a refused place. A node committed with a link or a `.git` folder doesn't start either.

### Custom Parameters

The **Custom Parameters** tab holds fields of your own, beyond the node's built-in ones. The tab shows how many there are. File/FTP and Database nodes don't have this tab: a field you added to one of them appears in the dialog's first card, or under **Writing** on a Database node.

- **Values.** Each field is one row, showing its name and type beside its value. Set the value right there. Hover over the name to see its description.
- **Definitions.** The gear on a row opens the field's definition: its name, type, default value and description. While it's open, the value is set there as **Default value**. The type can be `string`, `number`, `bool`, `list`, `password` or `file_path`. For a list, enter its options separated by commas. Click **Done** to close the definition again.
- **Adding a field.** Click **Add parameter**. The new field opens on its definition so you can name it.
- **Removing a field.** Click the bin on its row.
- **Names.** Every field needs a name, and no two fields on the node can share one. **Save** stays unavailable until each name is set and unique.

Beside **Configure**, an LLP node has **Edit Ack**, which opens its `ack.lua`. A Database node has **Edit Schema**, which opens its `schema.json`. Both open on the Scripting page. **Edit Ack** is unavailable until the node uses a custom ACK: **Acknowledgment Mode** set to **Custom** on a source, or **Ack Verification** set to **Custom** on a destination. Only then does the node run `ack.lua`.

## Required fields and when they are checked

Node configuration forms do not mark fields as required, and they let you save an incomplete node. Validation happens when the node **starts**: a missing or invalid value stops the start and names the field.

```text
missing required field: Route Path
invalid required field: Interval (must be > 0)
missing required field: FTP Server (required when Use FTP is enabled)
```

The reference pages below mark the fields each node type needs to start. Everything else has a working default.

This is why **Run Test** followed by starting a single node is the right order when building: the test catches script errors, the start catches configuration errors.

## Fields you can add yourself

Beyond the fields a node type defines, you can add your own to a node's configuration and read them from your script. Useful for values you want configurable without editing code.

Nodes created from a Linkiir-supplied template have their built-in fields locked: you can change a value, but not a label, type, or option list, and you cannot remove or move one. Fields you add yourself remain fully editable.

Add them on the **Configure** dialog's [Custom Parameters](#custom-parameters) tab, from the Workflow Builder or from the **Node Config** panel on the Scripting page. That panel shows the same cards and **Configure** button as the builder's panel. A field saved from it is left as an uncommitted change, like a script edit, for you to commit from **Source Control**.

## Editing the canvas

The canvas is always editable: add, move, connect and delete nodes straight away, with no mode to switch into. Saving those changes needs **Edit workflows**.

Right-click a node for:

| Item | Available |
| --- | --- |
| **Configure** | Once the node has been saved to the canvas. Opens the node's [Configure dialog](#the-configure-dialog) |
| **Create template** | Always |
| **Add to catalog** | With **Manage catalogs**, once the node has been saved to the canvas. A node being edited as its catalog adapter has **Release new version** here instead. |
| **Edit script** | Always, except on File/FTP and Database nodes, which have no script |
| **Remove upstream connection** | Always |
| **Remove downstream connection** | Not on a destination node |
| **Delete node** | Always |

Right-click a connection for **Delete connection**, which removes that one connection only, not every connection into or out of a node. You can also select nodes or connections and press **Delete**.

Deleting a node and removing a connection each ask first. The prompt names what is going: the node by name, with the number of connections that go with it, or the two nodes a connection joins.

### Saving, cancelling and undoing

**Save** and **Cancel** appear above the canvas only while it has unsaved changes. Nothing reaches the project until you click **Save**. **Cancel** puts the canvas back to how it was last saved.

**Undo** and **Redo**, beside them, step through your unsaved changes one at a time: a node added or deleted, a connection made or removed, a node moved, **Organize**. Use the keyboard as well: **Ctrl+Z** to undo and **Ctrl+Y** to redo (**⌘Z** and **⇧⌘Z** on a Mac). The shortcuts are ignored while you are typing in a field or have a dialog open. Undo only moves nodes and changes what is on the canvas. A node's settings, saved from its **Configure** dialog, stay as they are.

The Workflow Builder asks before throwing unsaved changes away: when you switch project or workflow, create one, open the Scripting page, or leave the page.

### Workflow history

**Workflow history**, beside **Undo** and **Redo**, lists the changes saved to the workflow's canvas, newest first, with who made each one and when. These are nodes added or deleted and connections made or removed. Script and setting changes aren't listed: they are in the node's history on the Scripting page.

Click **Undo** on a change to reverse it. The undo is saved straight away, and you don't need to click **Save**:

- Undoing a node's deletion brings the node back with its files, settings and connections.
- Undoing an added node or connection removes it again.
- Any change in the list can be undone, not just the latest one, as long as nothing saved since depends on it. For example, a node that has been edited since it was added can't be removed this way; delete it from the canvas instead.
- The undo is added to the list as a change of its own, so you can undo the undo.
- A change that can't be undone says **Can't undo**. Point at it to see why.

The oldest entry marks where the history starts, with **Start of history** in place of **Undo**: **Workflow created**, or, for a workflow [moved from another project](../../administration/integrations/index.md#moving-a-workflow-to-another-project), **Moved here from project** and that project's name. Changes made before a move stay in the old project's history.

Undoing needs **Edit workflows**. It is unavailable while the workflow is running, and while the canvas has unsaved changes: save or cancel them first.

### Changes to a running workflow

A running workflow's nodes and connections can't be changed. While any of its nodes is running, the canvas shows **Running** beside the workflow's name, and adding, connecting and deleting nodes, removing connections and undoing from the workflow history are unavailable. Point at a greyed-out menu item to see why. Moving nodes and **Organize** still work, and still save, because where a node sits doesn't change what the workflow does.

Stop the workflow to change it, then start it again. Changes you made on the canvas before the workflow started can be cancelled, or saved once it stops.

The same goes outside the Workflow Builder: a running workflow can't be renamed, edited or deleted, a project can't be deleted while any of its workflows is running, and payload encryption can't be changed for a project or workflow with anything running.

Deleting a node removes it, and all its files, from every user's copy of the project, including changes to it that nobody has committed yet. Anything you want to keep from a node is safe once committed: the node's committed files stay in the project's history.

The node chosen as the Alert Node in [Notification Settings](../../administration/notifications/settings.md#alert-node-channel) can't be deleted: saving the canvas says so and keeps the node. Choose another Alert Node there, or clear it, first.

The workflow picker above the canvas switches workflow without choosing a project first. It lists every workflow in the projects you can open, each with its project's name under it, and a long list can be searched by workflow or project name. **New workflow** at the top of the list opens the **Add workflow** dialog: choose the **Project** (its list offers **New project** too), enter a **Name** and optional **Description**, and click **Create workflow**. The Builder then opens the new workflow.

## Reference pages

- [Source Nodes](source-nodes.md)
- [Destination Nodes](destination-nodes.md)
- [Database Node](database-node.md)
- [Database Source Node](database-source-node.md)
- [Custom Scripting Nodes](custom-scripting-nodes.md)

:::note[Conditional fields]
Many fields appear only once the setting they depend on is enabled. The FTP fields on a File/FTP node appear after you turn **Use FTP** on; the TLS fields appear after **Use SSL**. If a field in these pages is not visible, check the setting it depends on.
:::
