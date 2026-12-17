---
title: AI Client Troubleshooting
sidebar_label: Troubleshooting
description: What an AI client's errors from Linkiir Grid mean, and how to fix them - 401, 403, 404, 429, HTTPS, rate limits, withheld content.
keywords: [MCP troubleshooting, 401, 403, 404, 429, https_required, invalid_token, rate limited, withheld]
---

# AI Client Troubleshooting

| What the client reports | Why | What to do |
| --- | --- | --- |
| **404 Not Found** at `/mcp` | AI clients are off, or the licence lacks the AI feature | An administrator turns on **Allow AI clients** in **Settings → AI Clients**. If the tab isn't there, the licence needs the AI feature |
| **401**, *invalid_token*: missing, malformed, unknown, expired or revoked token | The header isn't `Authorization: Bearer lkp_…`, or the token expired or was revoked | Check the client's configuration; create a new token on the **Users** tab |
| **401**: *the token's owner is disabled* / *no longer exists* | The account was disabled or deleted, which also revoked its tokens | An administrator re-enables the account; then create a new token |
| **401**: *no longer holds the Connect AI clients permission* | The permission was unticked on the owner's role, or the role was taken away. Their tokens were revoked | An administrator gives the permission back; then create a new token |
| **401**: *must change their Linkiir password* | A password reset is pending | Sign in to Linkiir and change your password |
| **401**: *must sign in to Linkiir again* | You sign in through LDAP, OpenID Connect or SAML, and your last sign-in is older than the maximum session length | Sign in to Linkiir in the browser; the same token works again |
| **403**, *https_required* | The client reached the Grid over plain HTTP from another machine | Use the Grid's `https://` address. Plain HTTP only works from the Grid's own server |
| **403**, *Cross-origin request rejected* | The request came from a web page on another site | Use a desktop or command-line client, not a browser page |
| **429** with *Retry-After* | Too many bad tokens from this address, or for this token, within 15 minutes | Fix the token, then wait the number of seconds given. Bad tokens are counted apart from browser sign-ins, so a client retrying one never locks people at the same address out of the sign-in page |
| A tool answers *Rate limited* | The token used its calls for this minute | Wait, or ask an administrator to raise **Calls per Minute** |
| A tool answers *No tool named …* | The tool isn't offered to this token: an edit tool for a read token, a Full tool for a read or edit token, or the token's kind is no longer allowed (it then acts as a read token); or a message-content tool with content off | Create an Edit or Full token, or ask an administrator to change the setting |
| A tool answers *This Linkiir access token is read-only* | A read token tried to change something | Use an Edit or Full token |
| A tool answers *The token's owner may not do this* | Your role lacks the permission, or it is one an agent never gets | See [what a token never carries](setup.md#3-let-users-create-tokens) |
| *Not found, or not in a project this token can reach* | The project isn't one you collaborate on, or the token is limited to other projects | Check the token's projects on the **Users** tab |
| Content reads *[withheld: … format PHI masking cannot read …]* | The message isn't HL7 v2, JSON or XML, so it can't be masked and isn't sent | Expected. Read it yourself in **Logs** if you may |
| Content reads *[withheld: message content is switched off …]* | **Message content** is **Off** | Expected, or ask an administrator to set **Masked** |
| Run Test results show `█` in fields | The agent ran on a saved sample, which runs masked | Expected. Have the agent pass its own test message instead |
| Run Test results show `█` for a timestamp, ID or reformatted value | An agent sees only words and numbers from the sample it ran on or the node's code; values the script makes aren't among them | Expected. Run it yourself in the editor to see them |
| A web, database or mail call in Run Test returns a simulated result | Run Test from an agent is always simulated | Expected. Run the script yourself in the editor to test real I/O |
| A secret reads *[secret withheld from AI Run Test]* in Run Test, or the script fails using it | An agent's Run Test never gets password fields or secret project variables | Expected; the stored secret is fine. Run the script yourself in the editor to test with the real values |
| `git_diff` says a file *holds a message, so its changes are not shown* | The file is a message, such as a sample saved as `.json`, which a diff can't mask | Expected. The agent can read it masked with `node_file_read` |
| The agent's change doesn't show on the running interface | Agents change your development copy and never commit | Review the change in **Source Control** and commit it |

The Grid records refused and throttled attempts in **Logs** as `MCP_AUTH_THROTTLED` and `MCP_TOOL_CALL` (outcome *refused*) audit events.
