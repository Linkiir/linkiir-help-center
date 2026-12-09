---
title: AI Clients (MCP)
description: Connect your own AI agent - Claude Code, Cursor, VS Code and other MCP clients - to Linkiir Grid, so it can read your interfaces, diagnose failing nodes and change node scripts as you, with your permissions.
keywords: [MCP, Model Context Protocol, AI agent, Claude Code, Cursor, VS Code, access token, AI client]
---

# AI Clients (MCP)

Linkiir Grid serves a [Model Context Protocol](https://modelcontextprotocol.io) endpoint, so an AI agent you already use can work with your Grid directly. Claude Code, Cursor and VS Code all support it, as do other MCP clients. The agent can read projects, workflows, node scripts, logs and schemas, diagnose a failing node, and, if your administrator allows it, change node scripts and test them with Run Test, or, with a Full token, commit and operate your interfaces.

The agent acts **as you**. It signs in with an access token you create, gets your permissions and your projects, and nothing more. Two powers are never given to an agent, whatever your role or token holds:

- administration (users, roles, settings, licence, external authentication, catalogs, code lists, archivers);
- unmasked PHI, and log export.

Read and Edit tokens also never start or stop anything, resubmit, delete or commit. Only a **Full** token can.

The endpoint is off until an administrator turns it on, and it needs a licence that includes the **AI** feature.

---

## What an agent can and can't do

| | Read token | Edit token | Full token |
| --- | --- | --- | --- |
| Read projects, workflows, node configuration and files | ✓ | ✓ | ✓ |
| Read node status, queues, errors and logs (PHI masked) | ✓ | ✓ | ✓ |
| Look up HL7, X12, FHIR and CDA definitions, and the scripting API | ✓ | ✓ | ✓ |
| Check a Data Map | ✓ | ✓ | ✓ |
| Change node scripts, samples and configuration in **your development copy** | | ✓ | ✓ |
| Run Test, always simulated | | ✓ | ✓ |
| Add workflows and nodes, and connect nodes | | ✓ | ✓ |
| Commit, push and pull, start, stop, restart and kill, pin a run commit, clear errors and queues, resubmit, manage collaborators, delete | | | ✓ |
| Administer, unmask PHI, export logs | | | |

Edit and Full tokens are only available when an administrator allows them. See [Set up AI clients](setup.md). Whatever the token, the agent can only do what **your** role allows: a Full token held by someone who can't stop nodes can't stop nodes either.

## With a Read or Edit token, nothing reaches a running interface without you

An agent with an edit token changes **your development copy** only, the same copy you edit on the Scripting page. The runtime runs committed code only. So a change an agent makes does nothing to a running interface until **you** review it in **Source Control** and commit it.

The exception is the three structure tools (adding a workflow, adding a node, connecting two nodes). They write to the shared project immediately, as the workflow builder does. They only ever add, never delete.

## A Full token acts without asking you

A Full token lets the agent do what you could do yourself, **without asking you in Linkiir first**: commit to the shared project and push or pull its git remote, start, stop, restart and kill nodes and workflows, choose which commit a node runs, clear errors and queues, resubmit messages to other systems, give people access to a project or take it away, and delete files, nodes, connections and workflows. Its client may still ask you before each action; Linkiir doesn't.

- **Commits are exact.** The agent commits only the files it names. Anything else you have pending in your development copy stays uncommitted.
- **What it commits and starts runs for real.** Run Test stays simulated, but a running node always does real I/O, so code an agent commits and then starts sends real messages and makes real database, web, mail and file transfer calls.
- **Resubmitted messages go out as stored.** An agent can't edit a message before resubmitting it.
- **Deleting a workflow removes it for everyone,** including changes collaborators haven't committed in it.

Give a Full token only to an agent you'd let act for you unsupervised, limit it to the projects it needs, and keep its lifetime short. Every action it takes is in the audit log under your name.

## Run Test is always simulated

When an agent runs Run Test, no message is pushed, and no database, web, mail, file transfer or socket call really happens. That holds **even if the script passes `live = true`**, and for every kind of token. `live = true` only matters when a person runs a script themselves in the editor. A running node always does real I/O, whatever `live` says, so committed code acts for real once its node is started: by you, or by an agent holding a Full token.

If an agent saves a script that adds `live = true`, it is told to tell you.

## Run Test never gets your secrets

When an agent runs Run Test, password fields and secret project variables read as `[secret withheld from AI Run Test]` instead of their real value, and the run isn't given the key to decrypt them. A script that only passes a password on to a connection runs as usual, since that call is simulated anyway. A script that works with the value itself, for example decoding a key or signing a request with it, can fail on the placeholder. The agent is told which values were replaced and that such a failure doesn't mean the stored secret is wrong. Run the script yourself in the editor to test it with the real values.

## PHI

- **Messages and samples are always masked** for an agent, with your Grid's [PHI masking](../administration/configurations/phi-masking.md) policy, even if your own role may unmask them.
- **Content masking can't read is withheld,** not sent. Masking reads HL7 v2, X12, JSON and XML. Anything else, such as CSV, is replaced with a note.
- **When an agent runs Run Test on a saved sample,** it runs on the masked copy, so its output contains nothing the agent wasn't already shown.
- **Run Test shows an agent only what the run was given.** In its output, a word or number shows only if the sample it ran on or the node's own code and schemas contain it. Anything else reads as `█`, such as data a script read from a file beside it. Values the script makes itself, such as the current time, read as `█` too.
- **An administrator can turn message content off** for agents altogether. See [Set up AI clients](setup.md).

:::warning[Your AI provider sees what the agent reads]
An MCP client sends what it reads from Linkiir to the AI model it uses (Anthropic, OpenAI, a model your organisation hosts, and so on). Masked message content and your node scripts go to that provider under **your** agreement with them. Linkiir doesn't see or store the conversation. Make sure the client and model you use are approved for your data. Text a script prints during Run Test, or holds in a variable, can't always be recognised as PHI, so test with sample data rather than real patient messages.
:::

## Audit

Everything an agent does is recorded under your name, in **Logs**, with **Audit Events** selected:

| Event | When |
| --- | --- |
| `MCP_TOKEN_CREATED` / `MCP_TOKEN_REVOKED` | A token is created or revoked |
| `MCP_TOOL_CALL` | An agent changes or operates something (each edit or Full tool call, with what it touched, never the content) |
| `MCP_AUTH_THROTTLED` | Too many bad tokens from one address, or for one token |
| `MCP_SETTINGS_CHANGED` | An administrator changes the AI client settings |

Reads also appear as the ordinary events they would be from the browser, for example a log search.

## Next steps

- [Set up AI clients](setup.md): for administrators.
- [Connect your AI client](connect.md): create a token and add Linkiir to Claude Code, Cursor or VS Code.
- [Tools](tools.md): every tool an agent can use.
- [Troubleshooting](troubleshooting.md).
