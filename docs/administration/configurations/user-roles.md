---
title: Users and Roles
---

# Users and Roles

Linkiir does not ship a fixed set of named roles. You create the roles your organisation needs, tick the permissions each one carries, then assign roles to users.

Both live in **Settings**: the **Roles** tab and the **Users** tab.

Access is decided by two independent gates, and a request has to clear both:

| Gate | Answers | Set in |
| --- | --- | --- |
| **Permissions** | What may this user *do*? | Roles, assigned to the user |
| **Collaborators** | Which projects may they do it *to*? | Each project's [Collaborators tab](project-settings.md#collaborators) |

A role granting **Edit node scripts** lets its holder edit scripts in the projects they collaborate on, and nowhere else.

---

## The permission set

The permissions are arranged in six groups. The groups are a convenience for the role editor — each one gets a heading you can tick or clear in a single click — and grouping changes nothing about what a permission does.

Every permission is a peer. None implies any other, there is no superuser, and a role grants exactly the boxes ticked on it: a role holding **Export log messages** without **View log messages** can export and not read.

### Run Control

Starting and stopping what is already built, and choosing what it runs.

| Permission | Grants |
| --- | --- |
| **Start/stop** | Start, stop, restart, and reload nodes, workflows, and projects |
| **Clear queues** | Discard the messages waiting on a node's queue |
| **Reposition queues** | Move a stopped node to a chosen point in its queue, skipping messages or replaying processed ones |
| **Set run commit** | Choose which commit of a node's code the Runtime executes |
| **Clear errors** | Mark a workflow's or node's current errors as seen on the Integrations page's **Workflows** tab |

Repositioning is separate from clearing because it points both ways: moving a node backward re-delivers messages it already processed, which sends duplicates downstream.

### Projects

Everything reachable from a project's row on the Integrations page's **Projects** tab or from the project popout, and the workflows inside a project.

| Permission | Grants |
| --- | --- |
| **Create projects** | Add a new, empty project |
| **Edit project details** | Rename a project and change its description |
| **Delete projects** | Remove a project and everything in it |
| **Edit project variables** | Change a project's variables and secrets |
| **Edit repository settings** | Change a project's or template group's remote and credentials |
| **Import/export projects** | Export a project archive, or import one from a file or remote |
| **Add collaborators** | Grant another user, or a role, access to a project |
| **Remove collaborators** | Revoke another user's or a role's access to a project |
| **Edit workflows** | Create and delete workflows, add, remove, connect, and move the nodes on their canvas, and undo saved canvas changes from **Workflow history** |
| **Manage node templates** | Create, import, edit, and delete node templates and template groups |

### Logs

Reading message history.

| Permission | Grants |
| --- | --- |
| **View log messages** | Browse, search and filter the log index, and open a message's payload |
| **Unredact PHI** | Request unmasked message content: the **PHI** buttons on the Logs page and in a node's queue window, and **Include PHI** when downloading |
| **Export log messages** | Download selected messages as a file |
| **Resubmit messages** | Re-produce a stored message onto its originating topic, or send it to a node in another workflow or project the user collaborates on |

Reading a message includes reading its body — the index row already names the identifiers the payload carries, so gating the two separately drew a line where there was not one. What *is* separate is seeing PHI unmasked: the server sends message content masked unless a user with **Unredact PHI** requests it unmasked. What is redacted is set in [PHI Masking](phi-masking.md).

### Scripting

Authoring: node code, shared libraries, and source control.

| Permission | Grants |
| --- | --- |
| **Edit node scripts** | Write a node's files, manage its test samples, and run and debug it against them |
| **Manage shared libraries** | Create, edit, publish, and delete shared libraries and their dependencies |
| **Commit, push, and pull** | Stage, commit, restore, and exchange commits with the remote |

Writing a script, giving it samples, running it against them, and stepping through it are one job and one permission. Splitting them produced roles that could write a script but not check it.

**Reading node and library source needs one of these three.** Node files, library files, test samples, schemas, and file diffs — including the diffs shown in the project popout's commit history — are not part of the read floor every account gets. Any one of the three permissions above admits you to reading that code, which is the same set the Scripting page itself admits. A role with no scripting permission cannot read a node's script, from the page or from the Web API.

What stays readable without them is the metadata around the code: which files a commit touched, the working tree's change list, and a library's name and versions. Those say nothing about what the code does.

**Taking a copy off the grid is stricter.** Downloading a file from the Scripting page's Explorer needs **Edit node scripts** specifically — seeing a script takes any scripting permission, saving it to your own machine takes the one that would let you change it.

### Node Configuration

Changing how an existing node is set up, without authoring it.

| Permission | Grants |
| --- | --- |
| **Edit config values** | Change the value of a node's existing config fields |
| **Edit config fields** | Add, remove, redefine, or reorder the config fields themselves |
| **Edit node details** | Change a node's name, description, and other details |
| **Change payload encryption** | Turn queue payload encryption on or off for nodes, workflows and projects. Turning it off stores new messages in plaintext on the broker |
| **Edit node permissions** | Enable or disable a node's runtime permissions, such as **Privileged APIs**, which give a node's scripts elevated access. Grant it to trusted users only |

In the Builder, a node's **Configure** dialog checks each control against its own permission: without one, that control is read-only and its hover text names the permission. See [The Node Parameters panel](../../interface-development/interfaces/index.md#the-node-parameters-panel).

### Administration

Instance-wide settings. Nothing here grants access to projects, logs, or the Builder.

| Permission | Grants |
| --- | --- |
| **Manage users** | Create and delete users, and assign roles to them, up to the permissions you hold yourself (see [You can only grant what you hold](#you-can-only-grant-what-you-hold)) |
| **Manage roles** | Create, edit, and delete roles, turning on only the permissions you hold yourself |
| **Security settings** | Session timeouts and password policy, which server folders the file browser may open, which internal hosts the Grid may connect to (**Settings → Security → Internal Hosts**), the PHI masking policy (which also needs **Unredact PHI**), and whether AI clients may connect (**Settings → AI Clients**) |
| **Server settings** | See and change the instance label, port, and TLS certificates (**Settings → Instance → Web Server**, hidden without it), and the queue broker under **Settings → Queue → Broker** |
| **Database settings** | The instance's database connection |
| **Environment variables** | Read and change the instance-wide environment variables. Without it, **Settings → Environment** is hidden |
| **HTTP server settings** | The inbound HTTP listener, including restarting the Runtime so a change takes effect |
| **Backup settings** | See and change the backup remote and schedule (**Settings → Instance → Backup**, hidden without it), and run a backup on demand |
| **Logging settings** | Log retention and destinations, how long the queue keeps processed messages, and testing the queue connection |
| **Notification settings** | Alert rules, email transport, and notification channels |
| **Manage archivers** | Add, remove, start, and stop log archiver instances |
| **Manage license** | Apply, release, and remove the instance license |
| **Manage catalogs** | Subscribe to, update, and publish catalogs of adapter nodes and libraries |
| **Manage code lists** | Import and delete the official code lists used while building maps. See [Code Lists](code-lists.md). Searching and checking codes against a list needs only a scripting permission |
| **Manage external authentication** | Configure LDAP, OpenID Connect, or SAML sign-in, and clean up external users. Changing the identity provider itself also needs every permission another role grants. See [External Authentication](../external-auth/index.md). |

### You can only grant what you hold

**Manage users** and **Manage roles** never hand out more than their holder has. Without that rule, either one would be every permission: create a role with everything ticked, assign it to yourself, sign in again. So:

| You can't | Because |
| --- | --- |
| Tick a permission you don't hold, when creating or editing a role | The role would grant it |
| Assign a role holding a permission you don't, to anyone including yourself | It would grant that permission |
| Create a user with such a role | You could then sign in as them |
| Edit, reset the password of, disable, delete, or generate an SSH key for a user holding a permission you don't | Resetting a more powerful account's password is a way to become it |

What stays allowed:

- **Removing access.** A permission already on a role can be kept or cleared, and a role a user already has can be taken off, whatever you hold. The [last access administrator](#delete-a-user) is still protected.
- **Your own account.** Your profile, password and SSH key are always yours to change. Adding a role to yourself follows the same rule as adding it to anyone.
- **The built-in `admin`.** It holds every permission, so it can grant anything.

In the interface, a permission you can't tick, a role you can't assign, and the **Edit** and delete buttons on a user you can't manage are disabled, and their hover text says why.

So a role meant for granting access has to hold everything it will grant. An administrator who should give out `developer` needs every permission `developer` has. There is no way to give someone the power to grant a permission without also giving them that permission.

**Browsing the server's folders takes a permission that saves a path.** The **Browse** button beside a file path field opens the Linkiir server's own disk, so it needs one of **Edit config values**, **Server settings**, **HTTP server settings**, **Database settings**, **Backup settings**, **Manage catalogs** or **Manage users**. Without one, the button is disabled and its hover text says why. The working directory's `users` folder, which holds every account's private SSH key, opens only for **Manage users**. Which folders it opens is set in **Settings → Security → File Browser**. See [Server file browsing](../security/index.md#4-server-file-browsing).

---

## Roles

**Settings → Roles** lists every configured role, with a pill for each permission it holds. Changing it needs **Manage roles**, and you can only turn on permissions you hold yourself (see [You can only grant what you hold](#you-can-only-grant-what-you-hold)).

The tab is shown to anyone whose work involves picking users or roles: holders of **Manage users**, **Manage roles**, **Add collaborators**, **Remove collaborators** or **Notification settings**. Without one of those, it is hidden; your own roles are still listed on your row under **Settings → Users**.

A fresh installation has one role, `admin`, marked **built-in**. It always holds every permission — including permissions added by a later version — and cannot be edited or deleted, so its row has no actions. It is the role assigned to the seeded administrator account.

### Create a role

1. Click **Add Role**.
2. Enter a **Role name**.
3. Tick permissions. Each group heading ticks or clears its whole group, and **Select all** / **Clear all** covers the catalog. A permission you don't hold is disabled, and the group headings and **Select all** skip it.
4. Click **Save**.

Role names must be unique.

### Change or remove a role

**Edit** on the row reopens the same checklist. The role name itself cannot be changed after creation — create a new role and reassign its users instead. A permission the role already holds stays available to clear even if you don't hold it; one it doesn't hold can be ticked only if you do.

The trash icon deletes a role. Users keep the role name on their record, and a name with no matching role grants nothing, so deleting a role quietly narrows its holders' access rather than breaking their sessions. Check who is assigned before removing one. A deleted role is also taken off every project it collaborates on, so a role created later under the same name doesn't inherit that access.

### Roles are additive

A user's permissions are the union of every role they hold. There is no deny flag and no precedence: adding a role can only widen access, and removing one is how you narrow it.

### A workable starting set

Nothing here is built in; these are combinations worth considering.

| Role | Tick | For |
| --- | --- | --- |
| `admin` | Everything | Platform administration. Ships with the product. |
| `developer` | Projects, Scripting, Node Configuration, Run Control, and **View log messages** | Building and testing interfaces |
| `operator` | **Start/stop**, **Clear errors**, **Clear queues**, **View log messages** | Running the platform day to day without changing it |
| `support` | **View log messages** | Answering "did the message arrive?" without changing or starting anything |
| `analyst` | **View log messages**, **Export log messages** | Reporting and reconciliation |
| `access-admin` | **Manage users**, **Manage roles**, **Add collaborators**, **Remove collaborators**, plus every permission of the roles it will assign | Running accounts and project membership. It can only assign roles whose permissions it also holds |

Withhold the Scripting and Node Configuration groups from operational roles. They are what separate running an interface from changing one.

:::caution[Grant PHI access deliberately]
**Unredact PHI** is what turns a masked payload into readable patient data. Decide it separately rather than letting a broad "developer" role pick it up on the way past.
:::

---

## Users

**Settings → Users** lists every account with the roles assigned to it. Managing accounts needs **Manage users**, and reaches only accounts and roles within your own permissions (see [You can only grant what you hold](#you-can-only-grant-what-you-hold)).

Everyone can open this tab to edit their own profile, but only the holders of a permission that picks users or roles see the other accounts: **Manage users**, **Manage roles**, **Add collaborators**, **Remove collaborators** or **Notification settings**. Anyone else sees only their own account, and the Web API returns nothing more to them.

### Create a user

1. Click **Add User**. The form is in four groups: **Profile**, **Roles**, **Git access** and **Password**.
2. Under **Profile**, fill in **Username**, **Name**, and **Email address**. All three are required, and the email address must be well formed.
3. Under **Roles**, select every role that applies. A role holding a permission you don't is disabled.
4. Under **Git access**, optionally set **SSH private key path**. Only an account whose roles grant every permission may name a key file; anyone else gets a key with **Generate SSH key** once the account exists (see [below](#ssh-private-key-path)).
5. Under **Password**, set a **Password**, and re-type it in **Confirm password**. A checklist under the fields ticks off the [password rules](#password-rules) as you type. **Save** stays unavailable until the password meets them all and the two match.
6. Click **Save**.

The username is the login identifier and cannot be changed afterwards. It names the account's folder on the server, so it can't be a name Windows reserves for a device (`con`, `nul`, `aux`, `prn`, `com0`–`com9`, `lpt0`–`lpt9`, with or without an extension) or contain `/ \ : < > " | ? *`, on any operating system. A new account is created needing a password change, so the password you set is replaced by the user at their first login. After that change they are shown the [new-user tour](../../getting-started/first-login.md#the-new-user-tour).

Commits are attributed to the **Name** and **Email address** on the account: every git commit Linkiir makes carries the identity of the user who triggered it. With no email address on record it falls back to `username@linkiir.local`. There is no instance-wide git identity.

### Password rules

Every Linkiir password, wherever it is set, must be:

| Rule | Detail |
| --- | --- |
| **At least 12 characters** | Counted as characters, so an accented letter or emoji counts as one |
| **At most 128 characters** | Long passphrases are welcome; the cap only stops absurdly large input |
| **Doesn't contain the username** | Compared ignoring case. A username of one or two characters is refused only as the whole password |
| **Not one character repeated** | `aaaaaaaaaaaa` or all spaces is refused |
| **Not a commonly used password** | Checked against the 10,000 most common passwords of 12 characters or more, ignoring case, such as `qwerty123456`. The list ships with the Grid; nothing is sent elsewhere to check it |

There is no rule about digits, symbols or mixed case: length matters more than composition. When changing your own password, the new one also has to differ from the current one. The Add User and Edit forms, and the sign-in page when a password change is needed, show the rules as a checklist. The common-password check isn't in the checklist: the Grid refuses such a password when you save, and the form shows why. The Grid checks every rule again on every save, including when an administrator resets someone else's password.

A password set before these rules, such as an 8-character one, still signs in. The sign-in then asks for a new password that meets the rules before anything else can be done, saying that the current one doesn't meet them.

### SSH private key path

This is how a user authenticates when pushing a project to a Git remote, pulling from one, or importing a project from a remote.

| Detail | Behaviour |
| --- | --- |
| It is a **path** | The path to a private key file on the Linkiir server: the account's own `users/<username>/ssh_key` in the working directory. Not pasted key material. |
| It is per user | Every push and pull authenticates as whoever triggered it. There is no shared project or admin key. |
| A browse button is provided | It opens within the folders allowed in **Settings → Security → File Browser**, the Linkiir working directory unless changed, where generated keys are kept. Browsing needs a permission that saves a path (see [above](#administration)); without one, generate a key. |
| Linkiir can create one for you | The key button beside the field generates a key pair in the user's own folder — see below. |
| Whose key it may be | The account's own generated key, `users/<username>/ssh_key` in the working directory, unless the account's roles grant every permission. Any other path is refused when saved, and one saved before this rule isn't used: a push or pull says no SSH key is configured. Otherwise a path was a way to authenticate with someone else's key, such as the admin's. The field is disabled, with the reason, where it can't be set. To keep a key placed by hand for an account without every permission, copy it to that account's `ssh_key` (mode `0600`) or generate a new one. |

User names can't contain a `:`, a backslash or a control character, can't start with `-` or end with a dot or a space, and can't be `.git` in any spelling: each user has a folder named after them on the server.

A user with no key configured cannot push, pull, or import from a remote. They can still export and import zip bundles. Remotes must be SSH; `https://` remotes are not supported.

### Generate an SSH key

Edit the user, then click the key button beside **SSH private key path** (*Generate an SSH key, or test this one against a git server*). The account has to exist first, so this is on the Edit form rather than Add User.

| Step | What happens |
| --- | --- |
| Choose **Ed25519** or **RSA 4096**, then **Generate SSH key** | A passphrase-less key pair is created in the user's folder on the server, and the user's profile is pointed at it |
| **Copy public key** | Register this on the git host, against the account or repository Linkiir will use |
| **Test connection** | Authenticates against a host with that key and reports the verdict. One-click buttons cover GitHub, GitLab, Bitbucket, and Azure DevOps; typing a host name, an `ssh://` URL, or `git@host:org/repo` all work, and the repository part is ignored. A Git server on your internal network must first be listed in **Settings → Security → Internal Hosts**. When the host can't be reached, the result says only that; the reason is in the Grid's log |
| **Regenerate** → **Replace key** | Creates a new pair. Confirmed in two clicks, because the old public key stops working everywhere it is registered |

Points worth knowing before you use it:

- **Ed25519 is the default.** Choose **RSA 4096** for Azure DevOps, which does not accept Ed25519 keys.
- **The key has no passphrase**, because nothing can type one during an unattended push. Its protection is file permissions on the server, plus its exclusion from the instance repository.
- **The private key is never shown, downloaded, or committed.** Only its path is stored on the profile.
- **A key is per user and self-service.** Anyone can generate and test their own key from their own row; doing it for somebody else needs **Manage users** and every permission that user holds.
- **A passing test trusts the host.** The first successful test of a host records its host key on your account, and your pushes, pulls and clones trust it from then on, whether the profile points at a generated key or, for an account with every permission, a key elsewhere on the server.
- **A test can fail where a real push succeeds.** The test deliberately ignores the server's SSH configuration so that a pass proves *this* key works — a host reached through a jump host or a rewritten host name is the case to expect this on.
- **Generated keys are not in the instance repository**, so they are not carried by the backup remote Linkiir pushes to. After restoring an instance from that remote, regenerate each user's key and register the new public half. A filesystem copy of the working directory does include them. See [Backup and Restore](../backup-restore/index.md).

### Edit a user

**Edit** opens the account under a strip showing its name, the username it signs in as, whether it is **Local** or **External**, and its status. The username cannot change, so it is shown there rather than as a field. Below are the same four groups as the **Add user** form: **Profile**, **Roles**, **Git access** and **Password**. Without **Manage users**, the role pills on your own account are locked. With it, a role you couldn't assign is disabled unless the user already has it, in which case you can take it off. On a user holding a permission you don't, **Edit** and the trash icon are disabled.

### Change a password

Edit the user and, under **Password**, set **New password** and re-type it in **Confirm new password**. Leaving both blank keeps the current password. Once a new one is typed, the [password rules](#password-rules) checklist appears, and **Save** is available only when the password meets them and the two match.

Users can change their own password this way — the Edit button appears on your own row whether or not you hold **Manage users**. Changing your own password also needs your **Current password**, whatever roles you hold, so a session left open cannot be used to lock you out of your account. A wrong current password is refused with *Current password is incorrect*, and nothing is saved. Once it is changed, you are signed out of every other browser and your [AI client access tokens](../../ai-clients/connect.md) are revoked; the session you changed it from stays signed in.

An administrator resets someone else's password the same way, without knowing their current one, provided they hold every permission that user has. That signs the user out everywhere, and they are asked to choose their own password at their next sign-in, so only they go on knowing it. There is no "forgot password" flow: a forgotten password is reset by an administrator, and a lost `admin` password from the command line — see [Recover a lost admin password](../../getting-started/first-login.md#recover-a-lost-admin-password).

### External users

When [External Authentication](../external-auth/index.md) is set up, people who sign in through Active Directory, Entra ID, or Okta get an account automatically at their first sign-in, and are shown the [new-user tour](../../getting-started/first-login.md#the-new-user-tour). They are marked **External** in the list, and their row offers **View** instead of **Edit**.

Their name, email address, and roles come from the identity provider and are read-only here: their roles are replaced from their IdP groups at every sign-in, so change group membership in the IdP rather than in Linkiir. You can still add them to projects as collaborators, and deleting one is harmless — their next sign-in creates the account again.

### A user's activity

The **Activity** button (the pulse icon) on each row opens the Logs page filtered to that user's audit events for the last 30 days. See [Audit events](../security/index.md#audit-events).

### Delete a user

The trash icon, with a confirmation. Deleting an account ends its sessions. You can't delete an account holding a permission you don't.

:::warning[You cannot remove the last access administrator]
A change that would leave nobody holding both **Manage users** and **Manage roles** is refused — whether by deleting that user or by editing their roles down. There is no superuser to fall back on, so an installation that lost them would need manual recovery on the server.

Keep at least two accounts holding both.
:::

---

## Project access

Permissions are instance-wide; the projects they apply to are not. Membership is the [Collaborators tab](project-settings.md#collaborators) on each project.

- Every user can see that a project exists and what it is called. A project they do not collaborate on shows as **No access** — name and description, nothing else — so "ask someone for access" is a possible conversation.
- A role can be a collaborator. Everyone holding it is on the project for as long as they hold it, so access follows the role, not the people who held it when it was added.
- There is no owner and no implicit access. Whoever creates a project is added as its first collaborator like anyone else, and can be removed like anyone else.
- Managing membership is not the same as having it. **Add collaborators** works on every project on the instance — that is what makes lockout recoverable — but grants no access to what is inside them.
- A project with no users and no roles on it is legal, and locked to everybody until someone holding **Add collaborators** adds one.
- The [Grid Default](../integrations/index.md#the-grid-default-project) project is the exception: everyone can open it, and it has no collaborators.

Membership lives inside the project, so it travels with an export or a git sync, and deleting the project takes its access list with it.

---

## Enforcement

Permissions are enforced by the Grid itself, not merely reflected in the interface. Controls a user cannot use are disabled and name the permission they need, and calling the [Web API](../../api/web-api/linkiir-api) directly is refused the same way, with a message naming the missing permission.

---

## Practices worth adopting

**One account per person.** Shared accounts make the login and change history useless.

**Keep the seeded `admin` account for recovery.** Give people named accounts with narrower roles, and store the `admin` password in your privileged-access system.

**Assign the narrowest role that lets someone do their job.** Adding a permission later is easy; discovering after an incident that everyone could edit production is not.

**Review assignments on a schedule.** Remove access when responsibilities change, not when someone leaves.

**Set SSH keys only for the users who need them.** A key on an account that never pushes is an unnecessary credential on the host, and each one has to be registered with the git host separately.

**Withhold the Scripting group from roles that should not read interface code.** Node and library source is only readable by accounts holding one of those three permissions, so leaving them off a support or reporting role is what keeps scripts out of reach.

---

## What is not in the product today

Being explicit so you can plan around it:

| Not available | Consequence |
| --- | --- |
| Account lockout | Repeated failures pause sign-ins for 15 minutes rather than locking the account (see [Security](../security/index.md#1-complete-the-administrator-password-change)). Protect the Grid at the network layer as well, and behind a reverse proxy if it is reachable remotely. |
| Password complexity or reuse rules | Only the [password rules](#password-rules) and "not the current password" are enforced. There is no composition rule and no reuse history, and the rules can't be changed. Set anything further by policy. |
| Self-service password reset | A user can change their own password from the Users tab while signed in, giving their current one, but a forgotten one is reset by an administrator |
| A profile page of its own | Managing your own name, password, and SSH key happens through your row on the Users tab rather than a separate profile screen |
| Per-project roles | Collaboration decides *which* projects a user reaches, not what they may do once inside. Permissions are the same in every project they collaborate on. |

---

## Recovering a lost administrator password

Another administrator holding every permission `admin` has can reset it from **Settings → Users**. When there is none, `linkiirctl reset_admin_password` on the server sets a temporary password on `admin`, to be replaced at the next sign-in. See [Recover a lost admin password](../../getting-started/first-login.md#recover-a-lost-admin-password).

---

## Next

- [Create Grid User Accounts](../../getting-started/first-login.md)
- [Security](../security/index.md)
- [Project Settings](project-settings.md)
