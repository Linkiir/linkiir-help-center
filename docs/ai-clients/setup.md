---
title: Set Up AI Clients
sidebar_label: Setup
description: Turn on the MCP endpoint for AI clients, choose whether agents may edit and see message content, and decide who may create access tokens.
keywords: [MCP, AI clients, enable, settings, mcp.use, Connect AI clients, edit tokens, full tokens, message content, token lifetime]
---

# Set Up AI Clients

For administrators. AI clients need three things: the licence feature, the endpoint turned on, and users allowed to create tokens.

---

## 1. Licence

The endpoint needs a licence that includes the **AI** feature. Without it, the **AI Clients** settings tab and the token section don't appear, the endpoint answers *404 Not Found*, and existing tokens stop working until the feature is back. **Settings → License** shows whether you have it: **AI Clients** is marked **Included** under **Features**. Contact Linkiir to add the feature to your licence.

## 2. Turn the endpoint on

Open **Settings → AI Clients** (under **Access**) and click **Edit** on the **MCP** card. This needs the **Security settings** permission.

| Setting | What it does |
| --- | --- |
| **Allow AI clients** | Turns the endpoint on. Off by default. Turning it off stops every token at once; the tokens are kept for when it is back on. |
| **Allow edit tokens** | Whether users may create **Edit** tokens, which let an agent change node scripts, samples and configuration in the user's own development copy, run Run Test (always simulated), and add workflows and nodes. Off by default. Read tokens are always available while the endpoint is on. |
| **Allow Full tokens** | Whether users may create **Full** tokens, which act with all of the user's own permissions with no confirmation in Linkiir: everything an Edit token does, plus committing, pushing and pulling, starting, stopping, restarting and killing, pinning a node's run commit, clearing errors and queues, resubmitting messages, changing project collaborators and deleting. Never administration, unmasked PHI or log export. Off by default. See [A Full token acts without asking you](index.md#a-full-token-acts-without-asking-you). |
| **Message content** | **Masked** (default): agents may read messages and samples with PHI masked by your [PHI masking](../administration/configurations/phi-masking.md) policy. **Off**: no tool returns message content at all, and Run Test only takes sample messages the agent writes itself. There is no unmasked option. |
| **Max Token Lifetime** | The longest a new token may last: 7, 30 or 90 days, the same choices users get when they create a token. Default 90. Lowering it doesn't shorten tokens already issued; revoke those if you need to. |
| **Max Full Token Lifetime** | Shown while Full tokens are allowed. The longest a new Full token may last: 7, 30 or 90 days, never more than **Max Token Lifetime**. Default 7. |
| **Calls per Minute** | Tool calls one token may make per minute, 10-1200. Default 120. |
| **Endpoint** | The address to give users. It is this Grid's address followed by `/mcp`. |

The endpoint requires **HTTPS** unless the AI client runs on the Grid's own server.

Turning **Allow edit tokens** or **Allow Full tokens** off takes effect on the next call: tokens of that kind keep working, as Read tokens, until you turn it back on.

## 3. Let users create tokens

A user creates their own token on the **Users** tab. That needs the **Connect AI clients** permission (the **AI Clients** group in **Settings → Roles**). The `admin` role holds it; other roles don't until you tick it.

The permission gives no new power by itself. It decides who may hand their own access to an agent. No token ever carries:

- **Unredact PHI** or **Export logs**;
- any administration permission (users, roles, settings, archivers, licence, updates, HA, catalogs, code lists, external authentication).

Read and Edit tokens also never carry:

- **Edit node permissions** or **Payload encryption**;
- deleting projects, managing collaborators, git configuration, import/export;
- clearing or repositioning queues;
- starting and stopping, setting the run commit, clearing errors, resubmitting.

A Full token carries the rest of its owner's permissions. Agents still have no tool for repositioning a queue, deleting a project, git remote configuration, project import/export, node permissions or payload encryption, or the step debugger.

## Managing tokens

Holders of **Manage users** see every user's tokens on the **Users** tab, with their owner, access, expiry and when each was last used, and can revoke any of them.

A user's tokens are revoked automatically when:

- they are disabled or deleted;
- an administrator resets their password;
- they lose all their roles through directory group mapping;
- they no longer hold **Connect AI clients**, whether the permission was unticked on their role or the role was taken away. Their tokens stop working at once and are deleted the next time one is used or the token list is opened, so giving the permission back doesn't bring them back;
- external-user cleanup removes them.

**Users who sign in through LDAP, OpenID Connect or SAML:** Linkiir only checks them with your identity provider when they sign in. So their token works only while their last sign-in to Linkiir is within your [maximum session length](../administration/security/index.md). After that, the agent is told to have them sign in to Linkiir again. This keeps a token from outliving an account your directory has disabled.
