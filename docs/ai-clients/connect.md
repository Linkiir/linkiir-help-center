---
title: Connect Your AI Client
sidebar_label: Connect a Client
description: Create a Linkiir access token and add your Grid to Claude Code, Cursor, VS Code or another MCP client.
keywords: [MCP, access token, lkp_, Claude Code, Cursor, VS Code, claude mcp add, mcp.json]
---

# Connect Your AI Client

## 1. Create an access token

1. Open **Settings → Users** and scroll to **AI Client Tokens**.
2. Click **Create Token**.
3. Give it a name that says where it will be used, for example *Claude Code on my laptop*.
4. Choose **Read**, **Edit** or **Full** access. **Edit** and **Full** are only offered when your administrator allows them. A Full token acts as you without asking first; read [A Full token acts without asking you](index.md#a-full-token-acts-without-asking-you) before you make one.
5. Choose how long it lasts. A Full token has a shorter maximum.
6. Optionally, tick **Only these projects** and pick the projects the token may reach. Left clear, it reaches every project you can, now and later. For a Full token, pick only the projects it needs.
7. Click **Create Token**.

The token, which starts with `lkp_`, is shown **once**. Linkiir keeps only a fingerprint of it, so copy it now. The same window has ready-to-paste setup for Claude Code, Cursor and VS Code, with your Grid's address and the token already filled in.

Treat the token like a password: anyone who has it can act as you, within its access, until it expires or you revoke it. Revoke it from the same list when you no longer need it, or if it may have leaked. Changing your password revokes all of your tokens, as does an administrator resetting your password or disabling your account, so create new ones afterwards.

## 2. Add Linkiir to your client

Replace `https://grid.example.com` with your Grid's address and `lkp_…` with your token. Your Grid's address is shown in **Settings → AI Clients**.

### Claude Code

```bash
claude mcp add --transport http linkiir https://grid.example.com/mcp \
  --header "Authorization: Bearer lkp_…"
```

### Cursor

In `~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project:

```json
{
  "mcpServers": {
    "linkiir": {
      "url": "https://grid.example.com/mcp",
      "headers": { "Authorization": "Bearer lkp_…" }
    }
  }
}
```

### VS Code

In `.vscode/mcp.json`, or your user MCP configuration:

```json
{
  "servers": {
    "linkiir": {
      "type": "http",
      "url": "https://grid.example.com/mcp",
      "headers": { "Authorization": "Bearer lkp_…" }
    }
  }
}
```

### Other clients

Any client that supports **Streamable HTTP** MCP servers with a custom header works. Point it at `/mcp` on your Grid, with the header `Authorization: Bearer lkp_…`.

:::note[Clients that connect from the cloud]
Some AI apps connect to MCP servers from the provider's cloud rather than from your computer, for example web-based connectors. Those can only reach a Grid that is reachable from the internet. Clients that run on your machine, like Claude Code, Cursor and VS Code, reach any Grid your machine can reach.
:::

## 3. Try it

Ask your agent something like:

> Using Linkiir, list my projects and tell me which nodes in the Lab Interfaces project are failing, and why.

Your client may ask you to approve each tool the first time. Tools that change something are marked as such, so your client can ask before every change.

Most clients also offer three ready-made prompts from Linkiir: **Diagnose a failing node**, **Write or change a node script** and **Review a Data Map**.
