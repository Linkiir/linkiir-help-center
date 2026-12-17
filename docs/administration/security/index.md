---
title: Security
---

# Security

What a fresh Linkiir installation gives you, what it does not, and what to do about each before you put patient data through it. It ends with [audit events](#audit-events): how to see who did what.

## Where a fresh install starts

| Aspect | Out of the box |
| --- | --- |
| Network exposure | Bound to `127.0.0.1`. Reachable only from the machine it runs on. |
| Administrator account | `admin` / `password`, blocked from everything until the password is changed |
| Transport | Plain HTTP. TLS is available but not configured. |
| Stored secrets | Broker and Log DB passwords encrypted with a generated master key |
| User passwords | Hashed individually |
| Sessions | 15-minute idle timeout, 12-hour absolute timeout |
| Server file browsing | The **Browse** button beside a file path field opens only the Linkiir working directory |

The two things to do first: change the administrator password, and decide how the Grid will be reached.

---

## 1. Complete the administrator password change

A fresh installation seeds `admin` with the password `password` and blocks every other part of the product until it is changed. Do this before anything else. See [Reset the Admin User](../../getting-started/first-login.md).

Then stop using it for daily work. Create named accounts with the narrowest roles that let people do their jobs, and keep `admin` in your privileged-access system for recovery. See [Users and Roles](../configurations/user-roles.md).

If the `admin` password is lost and no other administrator can reset it, `linkiirctl reset_admin_password` on the server sets a temporary one that must be replaced at the next sign-in. It needs write access to the working directory, the same as the Grid has; run with `sudo`, it switches to the Grid's account before writing anything. It also signs out every `admin` session and revokes `admin`'s AI client access tokens. See [Recover a lost admin password](../../getting-started/first-login.md#recover-a-lost-admin-password).

Every Linkiir password must be 12 to 128 characters, must not contain the username, must not be one character repeated, and must not be a commonly used password. A new password must also differ from the current one. The forms show these rules as a checklist, and the Grid checks them on every save, an administrator's reset of someone else's password included. An account whose password was set before these rules signs in once more and is then asked to choose one that meets them. See [Password rules](../configurations/user-roles.md#password-rules). Changing your own password, at sign-in or in **Settings → Users**, needs the current one, so a session left open cannot be used to take over the account. It also signs you out everywhere else and revokes your AI client access tokens, keeping only the session you changed it from: changing a password is what you do when you think someone else has it. When an administrator resets someone else's password, that user is signed out everywhere and must choose their own at their next sign-in, so the administrator doesn't go on knowing it. There is no composition requirement and no reuse history, so anything beyond these rules is a matter of your own policy.

Repeated failed sign-ins are slowed down rather than locking the account. Within any 15 minutes, Linkiir pauses sign-ins after 5 failures for one username from one address, or 20 failures from one address, and the user sees *Too many sign-in attempts*. A failed sign-in for a name that doesn't exist takes as long as one for a real account and, unless [LDAP sign-in](../external-auth/index.md) is on, is counted the same way, so neither tells someone guessing which names are real. Each pause is recorded as a **Login Throttled** [audit event](#audit-events). It is a brake on password guessing, not a substitute for restricting who can reach the login page at the network layer.

To use your organisation's own accounts, MFA, and password policy instead of Linkiir passwords, set up [External Authentication](../external-auth/index.md) with Active Directory, Entra ID, or Okta.

---

## 2. Protect remote access

Linkiir binds to localhost, and nothing you do inside the Grid changes that. Opening remote access is a deliberate act: changing the bind address, publishing a port, or putting a proxy in front.

Before you do:

- Complete the administrator password change.
- Put TLS in front of the Grid. Terminate it at Linkiir where its own TLS settings suffice, or at a reverse proxy or load balancer you control.
- Redirect or block plain HTTP.
- Use organisation-issued certificates.
- Restrict source addresses at the firewall to the networks that need access.

Every page and API answer tells the browser not to show it inside another site's frame (`X-Frame-Options: DENY` and the pages' `frame-ancestors 'none'`), not to second-guess its content type (`X-Content-Type-Options: nosniff`), and to pass only the Grid's address, never a page's path, to sites it links to (`Referrer-Policy: strict-origin-when-cross-origin`). Over HTTPS the Grid also sends `Strict-Transport-Security` for one year: a browser that has reached the Grid over HTTPS with a certificate it trusts then uses only HTTPS for that host name, so nobody on the network can keep it on plain HTTP. Moving the Grid back to plain HTTP later means clearing that from each browser; see [My browser only opens the Grid over HTTPS](../../faq/common-questions.md#my-browser-only-opens-the-grid-over-https).

:::caution[Do not publish the Grid directly]
The Grid is a full administrative surface: it edits interfaces, reads message payloads, and manages credentials. Put it behind a reverse proxy providing TLS and whatever access controls your organisation requires, and restrict who can reach that proxy. Treat it like any other administrative console, not like a public web application.
:::

### Ports to keep private

| Surface | Exposure |
| --- | --- |
| Grid (default `8080`) | Restricted, TLS-terminated, authenticated |
| Node listeners (HTTP, LLP) | Only to the systems that send to them |
| Runtime internals | Private to the host |
| Broker and broker management | Private to your infrastructure |

Node listeners are a separate decision from the Grid. An LLP listener has to be reachable by the sending system and by nothing else — restrict it at the network layer, not by hoping nobody finds the port.

Use secure broker protocols such as `SSL` or `SASL_SSL` where your broker requires them. See [Queue Broker](../configurations/kafka-redpanda.md).

### Outbound connections from interfaces

Outbound HTTP calls made from a script verify the destination's certificate by default. Leave that verification on.

Where a partner API requires mutual TLS, a script can present a client certificate on the call instead of routing through a separate proxy. Put the PEM certificate and key on the Linkiir server, readable only by the Runtime account, and reference them by path. See [Client certificates (mutual TLS)](../../api/scripting-api/connectivity.md#client-certificates-mutual-tls).

### Files interfaces can reach

A node's scripts and its configured folders can't use the Grid's own files: its working directory's own folders (other projects, accounts, message logs, tokens, settings), its installation, its configuration, and the home folder of the account it runs as. Everything else the Grid's account can reach stays reachable, so keep that account's file permissions narrow, and keep interface folders and certificates in folders of their own. See [Files a node can use](../../interface-development/interfaces/index.md#files-a-node-can-use).

---

## 3. Sessions

| Timeout | Default | Configure in |
| --- | --- | --- |
| Idle | 15 minutes | **Settings → Security → Sessions** |
| Absolute | 12 hours | **Settings → Security → Sessions** |

Background polling the Grid performs on its own does not count as activity, so an unattended tab still times out.

Sessions live in the running Grid process. Restarting it signs everyone out — worth knowing before a planned restart, and a useful lever if you need to revoke access immediately.

Shorten the idle timeout on installations reachable beyond a trusted network, and on shared workstations.

---

## 4. Server file browsing

Fields that hold a path on the Linkiir server, such as a File node's directories, TLS certificates, the backup SSH key or a user's SSH key, have a **Browse** button. It opens a folder browser on the server's own disk, not the disk of the computer you are using, so what it can show is decided on the server.

| Control | Behaviour |
| --- | --- |
| Which folders it opens | Only the folders listed in **Settings → Security → File Browser**, and everything inside them |
| Out of the box | The Linkiir working directory |
| No folders listed | Any folder the account Linkiir runs as can read. Only do this on a server where that account's reach is already narrow. |
| Links and `..` | Followed to where they really lead. A link pointing out of a listed folder does not open. |
| A path outside the folders | Never opened or looked at, including a network path such as `\\server\share` on Windows: the browser goes straight to the listed folder, or offers the list when there are several |
| Who can browse | Anyone holding a permission that saves one of these fields: **Edit config values**, **Server settings**, **HTTP server settings**, **Database settings**, **Backup settings**, **Manage catalogs** or **Manage users**. Others see the button disabled. |
| The `users` folder | Inside the working directory, but shown only to holders of **Manage users**: it holds every account's record and private SSH key. Anyone else doesn't see it listed, and opening it, by link or by typing the path, shows *Listing account folders requires Manage users*. |
| Who can change the folders | Holders of **Security settings** |
| Record of what was browsed | Every folder opened is a `FILE_BROWSE` [audit event](#what-is-tracked): who, the path asked for and the folder shown, never the names in it |

Add the folders your interfaces and settings actually use, for example the inbound and outbound directories and the certificate folder, rather than clearing the list. Typing a path into a field is not limited: the setting decides what can be seen from the browser, not which paths a node or setting may use.

---

## 5. Secrets

Linkiir generates a master encryption key at install time and uses it to encrypt the broker and Log DB passwords it stores, so they are never written in clear.

| Platform | Key location |
| --- | --- |
| Windows | `C:\ProgramData\Linkiir\config\linkiir.env` |
| Linux | `/var/lib/linkiir/.linkiir.env` |
| Docker | `LINKIIR_SECRET_KEY` in `.env` |

Restrict its filesystem permissions, and include it in your backups — see [Backup and Restore](../backup-restore/index.md). Losing it does not affect projects, users, or message history; it makes the stored broker and database passwords unrecoverable.

### Secrets in projects

Keep connection secrets in a project's **Variables** tab with the **Secret** flag set, and reference them by name from node configuration and scripts: `${project:NAME}` in a password field, `linkiir.config.project().NAME` in a script. A secret variable can only be used in password fields, because other values can appear in logs. See [Variables](../configurations/project-settings.md#variables). Never paste a password into a Lua file: the file is committed to the project's history and travels in an export.

Secret values leave an export encrypted, and only the installation that exported them can read them back. Their names survive, so whoever imports the project elsewhere can see exactly what needs re-entering. See [Project Settings](../configurations/project-settings.md) and [Import and Export](../deployment/import-export.md).

### Per-user SSH keys

Git access is authenticated per user: every push, pull, and remote import uses the key belonging to whoever triggered it, and there is no shared project or administrative key to fall back on.

Linkiir can generate that key for a user — **Settings → Users → Edit → the key button beside SSH private key path**. What that means for your security posture:

| Aspect | Behaviour |
| --- | --- |
| Where the private key lives | In the user's own folder inside the Linkiir working directory, on the server only |
| File permissions | Restricted to the account Linkiir runs as (`0600` on Linux and macOS, an equivalent ACL on Windows). The Grid reports it if that could not be applied. |
| Passphrase | None. Nothing can type one during an unattended push; file permissions are the compensating control. |
| Exposure | The private key is never returned by the API, shown in the interface, or downloadable. Only its path is recorded on the user's profile. |
| Version history | Excluded from the instance repository, so it is never committed and never pushed to the configured backup remote |
| Who can create one | The user themselves, or a holder of **Manage users** who also holds every permission that user has |
| Which key a profile may name | Only the account's own generated key, unless the account's roles grant every permission. The same goes for the backup's and a catalog's key path: choosing one takes every permission, and a path set any other way isn't used. Backup and catalog key paths set before this release are kept, and each raises a **WARN** `SSH_KEY_PATH_APPROVED` event on the first start for you to review. A profile key path that isn't the account's own key is not kept: that account's pushes and pulls stop until it generates a key. |

Two consequences to plan for:

- **Grid's own instance backup does not carry keys**, by design — it pushes the instance repository, which excludes them. An instance restored from that remote comes back with profiles pointing at keys that no longer exist, so regenerate each one and register the new public half. A filesystem copy of the working directory *does* include the keys, which is the reason to encrypt and restrict those copies.
- **Rotation is per user and per host.** Replacing a key stops the old public key working everywhere it is registered.

Commits carry the acting user's name and email address from their account, so the instance and project history says who made each change. Keep those fields accurate.

### Service accounts

Give Linkiir its own named accounts for the broker and the database, with the narrowest rights that work. Shared administrative credentials make an audit trail useless and widen the impact of a leak.

---

## 6. Patient data and logs

Linkiir archives message payloads deliberately, in the Log DB, so you can trace and replay messages. That is the controlled place for them. The risk is payload content leaking into places that are not controlled.

**Keep out of error text, alerts, and general service logs:** patient name, MRN, date of birth, health card number, address, phone number, and raw HL7, FHIR, CDA, or X12 payloads.

**Safe to record:** project, workflow, and node names; message and correlation IDs; error category and code; retry counts; queue positions; timestamps.

```lua
-- Right: names the field
error("PID-3 patient identifier is missing")

-- Wrong: puts an identifier in a log
error("bad MRN: " .. mrn)
```

Test samples are stored with the project and visible to anyone who can open the node. Use clearly synthetic identifiers — `TEST000001`, `TEST^PATIENT`, `19700101`. See [Error Handling and Retry](../../interface-development/error-handling.md).

The same boundary applies when you raise a support ticket: payloads belong in your Log DB, not in a support request. Linkiir Support does not accept PHI and will never ask you for it — see [PHI in Support Requests](../../support/phi-policy.md).

Set the retention your organisation's policy requires: **Log Retention Days** under **Settings → Logging** purges records past that age daily, payloads included. A fresh installation keeps everything until you set it. See [Log Retention and Purge](../configurations/log-retention-purge.md).

Restrict who can view payloads and perform replays. Note that the permission model is coarse: **View log messages** covers reading message history including payloads, and there is no separate permission for payload access — what *is* separate is **Unredact PHI**, which is what turns a masked payload (HL7 v2, FHIR, or other JSON and XML) into readable patient data and what a message must be revealed under before it can be edited for a resubmission. The masking is applied on the server, to payloads, the log list, exports and queue previews alike: masked PHI is sent unless a user with **Unredact PHI** requests unmasked content (the **PHI** buttons on the Logs page and in a node's queue window, or **Include PHI** on a download), and **Settings → Security → PHI Masking** decides which fields and paths it covers. Where a stricter split than that matters, separate environments rather than relying on roles within one. See [Log Search and Message History](../logs/index.md) and [PHI Masking](../configurations/phi-masking.md).

Search reaches message content, not only the summary line. While the Logs page shows masked content, a message only matches on what is shown masked, so searching for a patient's name doesn't reveal which messages are about them; each such search is recorded as a system event. This is always the case for an account without **Unredact PHI**. An account with it searches the unmasked content once it shows PHI.

---

## 7. Message payload encryption

Linkiir can encrypt message payloads before they enter the queue, so they sit in the broker as ciphertext. Payloads are sealed with AES-256-GCM. Each data key rotates after an hour or 10,000 messages, by default, and is itself encrypted with a key held only by Linkiir.

Encryption is off until you turn it on for what should be encrypted:

| What | Where to turn it on |
| --- | --- |
| Messages a node sends | **Payload Encryption** on the node's **Advanced** tab. To cover every node at once, use **Payload Encryption** in **Edit workflow** or in the project popout. Needs the **Change payload encryption** permission. |
| System events, alerts, and resubmitted messages | **What's encrypted** in **Settings → Queue → Encryption**. An alert or resubmit built from an encrypted message is always encrypted. |

The **Master switch** in **Settings → Queue → Encryption** is on by default. Turning it off stops Linkiir encrypting anything. Encrypted messages show a lock in the queue view.

**Back up the keyring with the master key.** The encryption keys are kept in `settings/.linkiir-keyring` in the working directory, encrypted with the master key. An instance backup does not include the keyring, and a restore leaves the local one in place. Without the keyring and the master key, encrypted messages can't be read.

Payload encryption covers message content only. Keep using broker TLS, storage-level encryption, access control, and network isolation for the connection and everything else on the broker.

---

## 8. Internal hosts

Many settings make the Grid connect to a server someone typed in. Left open, they would let anyone who can change those settings use the Grid to find out which hosts and ports answer on your network. So every one of these connections is checked:

| Setting | Where |
| --- | --- |
| IdP metadata URL | **Import IdP metadata** (SAML) |
| OpenID Connect issuer, and the signing-key and token addresses its discovery document names | **Settings → Security → External Authentication**, at every sign-in and **Test connection** |
| LDAP servers | **Settings → Security → External Authentication**, at every sign-in and **Test connection** |
| SMTP server | **Settings → Notifications**, when saved and on **Send Test Email** |
| Git servers | A project's **Remote SSH URL** (push, pull and status), **Add Project → From remote**, the instance backup and **Restore from Remote**, catalogs, and template groups |
| SSH key test | **Test connection** on a user's SSH key |
| Update proxy | **Settings → About → Update Settings**, when saved and at every update check and download |

The Grid looks the host up first, and refuses it when it resolves to an internal address: loopback (`127.0.0.1`, `localhost`), private ranges (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), link-local and the cloud metadata address (`169.254.169.254`), or any other non-public address. An IPv6 address that carries an IPv4 one, such as `::ffff:10.0.0.5` or the NAT64 address `64:ff9b::a00:5`, is judged by that IPv4 address, so an IPv6-only network that reaches public servers through NAT64 keeps working. The refusal names **Settings → Security → Internal Hosts**. List your on-premises identity provider, directory servers, mail relay and Git servers there once, by host name, address (`10.0.0.25`) or network (`10.0.0.0/8`). Listing a host name allows that name only, whatever it resolves to.

| Control | Behaviour |
| --- | --- |
| What is checked | Every address the host resolves to, each time the Grid connects. For the metadata URL and an OpenID Connect provider, every redirect too, which must also be `https://`. |
| Where the connection goes | To an address that was checked, so a name can't be pointed somewhere else in between. When the name has several, such as a domain name listing every domain controller, each is tried in turn until one answers; the update proxy uses the first that answers. Git over SSH still checks the server's host key against the one already trusted for its name, and LDAP and HTTPS still check the certificate against the server's name. Git over HTTPS (public catalogs) does not follow redirects. |
| When a connection fails | The message says only that the Grid could not connect, and a check of an address someone just entered (a Git server, the SSH key test) gives that answer no sooner than 10 seconds, so the timing doesn't tell a closed port from a filtered one either. The reason is written to the Grid's log. What the server itself answered is still shown at once: a refused SSH key, a repository or branch that isn't there, an untrusted certificate, a rejected push. |
| Proxies and SSH aliases | Through an HTTPS proxy, a host name only the proxy can look up is left to the proxy. For a Git server the proxy is the one git itself would use: `http.proxy` in git's configuration (an empty value means no proxy), otherwise `https_proxy` or `all_proxy` in the Grid's environment, and never for a host `no_proxy` names. If git's configuration gives a remote a proxy of its own (`remote.<name>.proxy`), such a name is refused. Git over SSH reads the service account's `~/.ssh/config`, so a remote can name a `Host` alias there: the host and port it stands for are the ones checked. Through a `ProxyJump` or `ProxyCommand`, a host name only the jump host can look up is left to it. A name the Grid can look up is checked either way. |
| Git transports | Git reaches a remote only over SSH, HTTPS or a folder on the server. `git://`, plain `http://` and `ext::` are refused, even in a repository's own configuration. |
| Git arguments | A branch, tag or address is never read as a git option: one starting with `-`, or a branch or tag name git itself wouldn't accept, is refused when saved and again when used. |
| Who can see and change the list | Holders of **Security settings**. The card is hidden from everyone else, since the list names hosts on your network. |

The high-availability peer is the exception: the two nodes of a pair are on your internal network by nature, so a peer on a private address needs no listing. Its address is checked by rules of its own, at **Test Connection**, when it is saved and at every probe:

| Control | Behaviour |
| --- | --- |
| The address | Scheme, host and port only, such as `https://grid-b.example.local:8443`. A path, query or user name is refused; the Grid adds `/api/ha/ping` itself. |
| Never a peer | Link-local addresses (including the cloud metadata address `169.254.169.254`), the other well-known metadata addresses, and unspecified, multicast and reserved addresses, listed or not. A loopback address (two Grids on one machine) must be listed in **Internal Hosts**. |
| What comes back | Only what a Grid's ping answers: its role and node name. Redirects aren't followed, and anything else, from an error page to a timeout, is one message, given no sooner than 10 seconds. The reason is written to the Grid's log. |

On Linux, pinning a public catalog's HTTPS address needs git 2.37 or later; with an older git the address is still checked. Windows installs ship a recent git.

---

## Audit events

Linkiir records what people do in it as **audit events**: who signed in, who started or stopped an interface, who changed access, and who searched, opened, exported, or resubmitted patient data. An auditor can follow one person's trail through the instance without wading through the platform's own health messages.

Audit events are archived in the Log DB alongside message history, and read on the **Logs** page.

### Review one user's activity

The quickest way is from the user list:

1. Open **Settings → Users**.
2. Click the **Activity** button (the pulse icon) on the user's row.

Linkiir opens the **Logs** page showing that user's audit trail for the **last 30 days**. To look further back, edit the time filter in the search box: remove `range:30d` to search all time, or replace it with `after:` and `before:` dates, or pick **Custom range…** from the suggestions.

You can also do it from the Logs page directly:

1. Open **Logs**.
2. In the search box, type `user:` and the username, for example `user:alice`, or `user:"alice smith"` for a name with spaces. The match is exact and ignores case, and it still finds people who have since been deleted.
3. Optionally narrow further in the same box, for example with `project:` or a time filter such as `range:7d` or `after:2026-10-01`. See [Searching and filtering](../logs/index.md#searching-and-filtering).

Select an event to see its details. Download selected events with **Download** for an auditor or a ticket.

### What each event records

| Field | Holds |
| --- | --- |
| Timestamp | When it happened |
| Level | `INFO` for routine actions, `WARN` for ones worth a second look, such as a break-glass sign-in or an external-user cleanup |
| Event type | What happened, for example `USER_LOGIN` or `WORKFLOW_STOP` |
| User | Who did it |
| Message | A one-line description |
| Project, workflow, node | What it was done to, where that applies |
| Source IP | The address the request came from |

User and source IP are shown in the event's details, not as table columns.

No event ever contains a password, token, secret, or SSO assertion. Events also keep patient data out: a log search records the search term under a field that is masked for anyone without **Unredact PHI**, and opening an unmasked payload records *that* it was opened, never the payload itself.

### What is tracked

**Sign-in and sessions**

| Event | Recorded when |
| --- | --- |
| `USER_LOGIN` / `USER_LOGOUT` | A user signs in or out |
| `EXTERNAL_AUTH_SUCCEEDED` / `EXTERNAL_AUTH_FAILED` | An LDAP, SAML, or OpenID Connect sign-in succeeds or fails, with the reason for a failure |
| `BREAK_GLASS_LOGIN` | A local account, such as `admin`, signs in while external authentication is active |
| `LOGIN_THROTTLED` | Sign-ins are paused after too many failures |
| `SESSION_REVOKED` | A user's sessions are ended: disabled or deleted by an administrator, their password reset by an administrator, removed by an external-user cleanup, or left with no matching IdP group |

**Users and access**

| Event | Recorded when |
| --- | --- |
| `USER_DISABLED` / `USER_ENABLED` | An administrator disables or re-enables an account |
| `EXTERNAL_USER_PROVISIONED` | Someone's first external sign-in creates their Linkiir account |
| `EXTERNAL_ROLE_CHANGED` | An external user's roles change because their IdP groups changed, with the roles before and after |
| `EXTERNAL_USER_CLEANUP` | An administrator removes external users with **Clean up** |
| `EXTERNAL_AUTH_SETTINGS_CHANGED` | External authentication settings are saved |
| `PROJECT_COLLABORATORS` | Collaborators are added to or removed from a project |
| `ROLE_CREATE` / `ROLE_DELETE` | A role is created, with the permissions it grants, or deleted |
| `ROLE_UPDATE` | A role's permissions change, with those added and removed and who holds the role |
| `USER_ROLES_CHANGE` | An account's roles change, or a new account is given roles, with the roles added and removed |

A role event is `WARN` when it hands out **Manage users**, **Manage roles**, **Security settings** or **Manage external authentication**, and so is a user adding a role to their own account. Set an [alert rule](../notifications/index.md) on these to hear about them.

**AI clients (MCP)**

| Event | Recorded when |
| --- | --- |
| `MCP_TOKEN_CREATED` / `MCP_TOKEN_REVOKED` | A user creates or revokes an [AI client access token](../../ai-clients/connect.md), named by its public id, never the token itself |
| `MCP_TOOL_CALL` | An AI client changes or operates something through an edit or Full tool, under its owner's name, with what it touched (never the content) and whether it succeeded |
| `MCP_AUTH_THROTTLED` | Too many bad tokens from one address, or for one token |
| `MCP_SETTINGS_CHANGED` | An administrator changes the [AI client settings](../../ai-clients/setup.md) |

**Projects, workflows, and nodes**

| Event | Recorded when |
| --- | --- |
| `PROJECT_CREATE` / `PROJECT_DELETE` | A project is created, imported, or deleted |
| `PROJECT_START` / `PROJECT_STOP` | A project is started or stopped |
| `WORKFLOW_CREATE` / `WORKFLOW_DELETE` | A workflow is created or deleted |
| `WORKFLOW_UPDATE` | A connection is made or removed on a workflow's canvas, or a saved change is undone from **Workflow history** |
| `WORKFLOW_START` / `WORKFLOW_STOP` / `WORKFLOW_RESTART` | A workflow is started, stopped, or restarted |
| `NODE_CREATE` / `NODE_DELETE` | A node is added or removed |
| `NODE_START` / `NODE_STOP` / `NODE_RESTART` | A node is started, stopped, or restarted |
| `NODE_CONFIG_UPDATE` | A node's configuration is changed, or its **Run from commit** is set or cleared, with the commit before and after |
| `SCRIPT_COMMIT` | Script changes are committed |

**Queues and patient data**

| Event | Recorded when |
| --- | --- |
| `QUEUE_CLEAR` | Messages waiting on a node's queue are discarded |
| `QUEUE_REPOSITION` | A node's queue position is moved, skipping or replaying messages |
| `LOG_SEARCH` | Masked message content is searched |
| `LOG_PHI_UNMASKED_VIEW` | Someone with **Unredact PHI** is sent message content unmasked: a payload, the Logs table's rows with PHI shown, or a node's queue previews. Recorded once per session per project. |
| `LOG_EXPORT` | Log records are downloaded |
| `MESSAGE_RESUBMIT` | Archived messages are resubmitted. A message sent to another node is recorded in the destination project, and also in its own project when it leaves that project |

**The server's disk**

| Event | Recorded when |
| --- | --- |
| `FILE_BROWSE` | A folder on the server is opened in a **Browse** folder browser, with the path asked for and the folder shown. A request for the `users` folder from someone without **Manage users** is recorded as `WARN`. See [Server file browsing](#4-server-file-browsing). |

On the Logs page, `type:audit` in the search box shows all of these. To narrow to one, use `event:` with the event's name in lowercase with dashes, for example `event:workflow-update`. See [Event types](../logs/index.md#event-types).

Events the platform raises on its own — runtime and archiver health, high availability, updates, and licence changes — are kept apart under **Type → System Events (platform)**.

### Who can see audit events

Reading them needs **View log messages**, the same permission as message history. There is no separate audit permission. Like the rest of the Logs page, a user sees events for the projects they collaborate on, plus instance-wide events such as sign-ins. Give auditors their own role holding **View log messages** and, if they need to hand records over, **Export log messages**. See [Users and Roles](../configurations/user-roles.md).

### How long audit events are kept

Audit events are purged by the same **Log Retention Days** setting as all other archived records, under **Settings → Logging → Log Retention Purge**. A fresh installation keeps everything (`0`, unlimited) until you set it.

Set **Log Retention Days** to at least the period your audit policy requires. A value shorter than that, chosen to keep message payloads small, deletes the audit trail with them. See [Log Retention and Purge](../configurations/log-retention-purge.md).

:::note
The **Activity** button shows the last 30 days to keep the view quick. That is a view, not the retention period: older events are still there, up to your **Log Retention Days**, and you reach them by widening the time filter in the search box.
:::

---

## Pre-production checklist

| Item | Done when |
| --- | --- |
| Administrator password changed | The forced change completed and `admin` is out of daily use |
| Named accounts with narrow roles | Each person has their own account |
| Grid not directly published | TLS terminated, source addresses restricted |
| Node listeners restricted | Only sending systems can reach them |
| Broker uses a secure protocol | Where your broker requires it |
| Master key backed up, permissions restricted | Included in your backup, readable only by the service account |
| Secrets in the Variables tab with **Secret** ticked, not in scripts | No secrets in any `.lua` file |
| Samples are synthetic | No real identifiers in any sample |
| Session timeouts suit your exposure | Reviewed rather than left at defaults |
| Server file browsing limited | **Settings → Security → File Browser** lists only the folders interfaces and settings use |
| Internal hosts limited | **Settings → Security → Internal Hosts** lists only your identity provider, directory servers, mail relay and Git servers, if they are internal |
| Log DB retention and access reviewed | **Log Retention Days** set from policy rather than left unlimited, access restricted |
| Audit trail reviewed | **Log Retention Days** covers your audit period, and an auditor role holding **View log messages** exists |
| External authentication tested, if used | A test user signs in and gets the expected roles, and `admin` still signs in with the local form — see [External Authentication](../external-auth/index.md) |
| SSH keys accounted for | Each key belongs to a named user who needs it, and you know they are not in the instance backup |
| External monitoring in place | Health, lag, and disk alerts exist — see [Alerting and Notifications](../notifications/index.md) |

---

## Next

- [Users and Roles](../configurations/user-roles.md)
- [External Authentication](../external-auth/index.md)
- [Log Search and Message History](../logs/index.md)
- [Backup and Restore](../backup-restore/index.md)
- [Error Handling and Retry](../../interface-development/error-handling.md)
