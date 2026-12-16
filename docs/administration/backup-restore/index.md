---
title: Backup and Restore
---

# Backup and Restore

The Linkiir working directory contains projects, workflows, settings, and local state. Back it up together with configuration and the Linkiir encryption key.

## Scope

| Platform | Working data and configuration |
| --- | --- |
| Windows | `C:\ProgramData\Linkiir` |
| Linux native | `/var/lib/linkiir` and `/etc/linkiir` |
| macOS/Linux Docker | `linkiir_work`, `linkiir_logs`, `linkiir_config`, `.env`, and optionally `linkiir_queue` |

## Critical key material: the Linkiir encryption key

Linkiir encrypts stored passwords and secrets with the Linkiir encryption key. It is generated at install and is never part of the instance's git history, so back it up on its own:

- Windows: `LINKIIR_SECRET_KEY` in `C:\ProgramData\Linkiir\config\linkiir.env`
- Linux: `LINKIIR_SECRET_KEY` in `/var/lib/linkiir/.linkiir.env`
- Docker: `LINKIIR_SECRET_KEY` in `.env`

Losing the key does not delete projects, workflows, users, or message history. What breaks is every encrypted value — broker and Log DB passwords, notification and external authentication secrets, and password fields in node configuration: they can no longer be decrypted and must be re-entered. User passwords are unaffected — they are hashed independently of this key.

### The payload encryption keyring

When [payload encryption](../security/index.md#7-message-payload-encryption) is on, the keys that encrypt messages on the queue are kept in `settings/.linkiir-keyring` in the working directory, themselves encrypted with the Linkiir encryption key. A copy of the working directory includes the keyring, but the backup remote does not (see below). Back up the keyring and the encryption key together: without both, encrypted messages still on the queue can't be read.

## The License ID travels with the working directory

Worth knowing before you plan a restore. An installation's License ID is derived from an identifier inside its working directory.

| Recovery route | License ID | License |
| --- | --- | --- |
| Restore the working directory onto a replacement host | Unchanged | Your existing License Code keeps working |
| Install fresh and import projects | New | Needs a [license transfer](../licensing/license-transfer.md) |

Restoring the working directory is therefore the cheaper route for replacing a server. Decide which one you are taking before you rebuild. See [License ID and License Code](../licensing/license-id-code.md).

## Backup procedure

1. Confirm platform health.
2. Quiesce configuration changes; for a consistent full backup, stop Grid and supervised child processes.
3. Back up the working directory and configuration.
4. Back up the Log DB using database-native tools when it is an external database (PostgreSQL, MS SQL, Oracle or MySQL/MariaDB).
5. Back up broker data only when the broker architecture and recovery plan require it; queue backup is separate from Linkiir project backup.
6. Encrypt the backup and restrict access.
7. Record version, queue mode, database version, and timestamp.
8. Test restore on a non-production host.

:::note[Backup is your own procedure]
`linkiirctl` lists `backup` and `restore` verbs, but they are provided by the platform installer rather than by Linkiir itself, and they are not available when running from a source tree. Check what your installation's `linkiirctl backup` actually does before relying on it:

```bash
linkiirctl backup
```

If it reports that the verb is implemented by the platform installer, treat backup as your own responsibility and script it against the paths in the table above. Copying the working directory, the configuration directory, and the key file — with the platform stopped — is the whole job.
:::

## Backing up to a git remote

**Settings → Instance → Backup** pushes the instance's settings, users and roles to an empty git repository over SSH, on demand with **Back Up Now** or on a schedule with **Scheduled Backups**. **Restore from Remote** pulls an instance back from such a repository and replaces this grid's settings, users, projects, and template groups with it, re-cloning each project and template group from its own remote.

**Restore from Remote** needs every permission there is, which in practice means the built-in `admin` account. A restore replaces every role and account with the backup's, so whoever runs one decides what everyone can do, themselves included. Without every permission the button is disabled, and its hover text lists the permissions you don't hold. **Back Up Now** and the backup settings need only **Backup settings**.

A Git server on your internal network must be listed in **Settings → Security → Internal Hosts** before the Grid will back up to it or restore from it; see [Internal hosts](../security/index.md#8-internal-hosts). If the repository can't be reached, the message doesn't say why; the reason is in the Grid's log.

Backups authenticate with the key in **SSH Private Key Path**, or the `admin` user's key when none is set. Once a key is set its path isn't shown again: the field stays empty and says a key is set. Leave it empty to keep that key, enter a path to replace it, or click **Use the admin user's key** to go back to the default. Entering a path takes every permission, since the key decides which identity pushes the instance's whole history; for anyone else the field is disabled. A path saved without every permission isn't used and the backup says so. A path set before this release is kept, with a **WARN** `SSH_KEY_PATH_APPROVED` event on the first start to review it.

A restore replaces only what a backup carries: the settings files and each user's profile. Everything else on this grid stays as it is, including each user's SSH key and trusted hosts, logs, staged updates and the HA lease. A user who isn't in the backup is removed, along with their key.

:::caution[The Linkiir encryption key is not in the backup remote]
The Linkiir encryption key is never committed to the instance repository, so it is not pushed to the backup remote and does not come back with a restore. Keep a copy of it separately, somewhere secure. To restore encrypted values — stored passwords and secrets — on another grid, set the original key on that grid; without it they must be re-entered.

The payload encryption keyring isn't pushed either. **Restore from Remote** leaves the keyring already on the grid in place, so restoring a grid onto itself needs nothing more. On a new grid, copy the original keyring into `settings/` in the working directory, along with the key, or messages encrypted by the old grid can't be read.
:::

## Undoing one settings change

**Settings → Instance → History** lists every change saved to the instance's settings, users and roles, newest first. Open a change to see what it changed, file by file. Some kinds of change can also be undone from there with **Undo this change**:

- roles: created, changed or deleted
- notification rules, and the notification settings (except the SMTP password)
- log retention and archiver tuning (not a change that moved the log database)
- software update settings
- backup settings
- AI client (MCP) settings

An undo saves the settings the change made back to what they were before it, the same way as changing them by hand, so the same checks apply. For example, a role created by the change can't be removed while a user still holds it, and a backup repository coming back must still be empty. Anything else changed since is left as it is. When a setting the change made has been changed again since, the undo is refused and says which setting. The undo is a change of its own: it appears at the top of the history, and the change it undid is marked **Undone**.

Undoing a change needs the permission that changing that setting needs, such as **Manage roles** for a role. Undoing a role change that would turn a permission back on also needs you to hold that permission, as editing the role would (see [You can only grant what you hold](../configurations/user-roles.md#you-can-only-grant-what-you-hold)).

The history is a record of who changed which account or setting, and when, so seeing it needs one of the permissions that change instance settings: **Server settings**, **Backup settings**, **Manage users**, **Manage roles**, **Security settings**, **Logging settings**, **Notification settings** or **Software updates**. Without one, the **History** section isn't shown, and the Web API refuses the list too. Opening a file in a change needs the permission that reads that file today: a user's account needs **Manage users**, the environment variables need **Environment variables**, and each other settings file the permission of its page. A file you can't open is listed with the permission it requires. A password is never shown: a password change shows only that the password changed.

Other changes can't be undone, and the button says why:

- **Projects, templates and catalogs.** The history holds only the entry that names them. Their files live in their own repositories, so undoing the entry would leave it out of step with what's on disk.
- **Users.** A user's settings carry their password, SSH key and access, which are never put back as a side effect of an undo.
- **Automatic commits.** These pick up changes made outside the Grid's own screens, such as a hand-edited file, so there's no telling what they were.
- **Other settings.** These include server, security, HTTP server, database and licence settings.

To put the whole instance back to an earlier state, use **Restore from Remote** instead (see [Backing up to a git remote](#backing-up-to-a-git-remote)).

:::note[Deleting a role also removes it from projects]
Undoing the deletion of a role brings the role back with its permissions, but not on the projects it was a collaborator on. Add it to those projects again.
:::

## Backing up a project rather than an installation

Exporting a project produces a portable bundle of one project's content. It is useful, and it is not a backup of the installation: it carries no users, roles, broker settings, Log DB settings, license, or message history, and it deliberately blanks secret credential values.

Use it to move a project between environments or to keep a versioned artifact of an interface alongside a release. Use a working-directory backup to protect the installation. See [Import and Export](../deployment/import-export.md).

## Restore procedure

1. Install the same compatible Linkiir version and package type.
2. Stop Linkiir services.
3. Restore configuration, working data, and the original Linkiir encryption key. Check that the working data includes the payload encryption keyring, `settings/.linkiir-keyring`.
4. Restore the external Log DB separately when applicable.
5. Reconnect to the intended broker; do not accidentally point a restored TEST system at PROD.
6. Start Linkiir.
7. Verify `/api/health` reports `healthy` or an understood `degraded`, then check projects, credentials, Runtime state, Archiver progress, and recent logs.
8. Confirm **Settings → License** still shows your license. A restored working directory keeps the same License ID, so it should.
9. Run controlled interface tests before accepting traffic.

:::note[Generated SSH keys are not in the instance repository]
Keys Linkiir generates for a user are deliberately excluded from the instance repository, so they are not carried by the backup remote Linkiir pushes to. **Restore from Remote** keeps the key and trusted hosts each user already has on the grid being restored, so restoring a grid onto itself needs nothing more. On a new host, regenerate each user's key afterwards and register the new public half with the git host. A filesystem copy of the working directory does include them, so encrypt and restrict those copies. See [Users and Roles](../configurations/user-roles.md#generate-an-ssh-key).
:::

:::note[Everyone is signed out after a restore]
Sessions live in the running Grid process, so restarting it ends them. Users sign in again with their existing passwords — which are restored with the working directory and are not affected by the Linkiir encryption key.
:::

:::caution[Environment cloning]
When cloning PROD into TEST, replace endpoints and credentials before starting Runtime. Otherwise restored workflows may contact live systems.
:::
