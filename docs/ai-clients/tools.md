---
title: AI Client Tools
sidebar_label: Tools
description: Every tool an AI client can use on Linkiir Grid over MCP, what each returns, and which need an edit or Full token.
keywords: [MCP tools, AI client, node_run_test, node_file_save, node_file_edit, node_file_copy, project_create, data_map_generate, logs_search, schema_definition, data_map_check]
---

# AI Client Tools

An agent finds these itself; you don't call them directly. This page explains what an agent can reach, so you can decide which access to give it.

Every tool takes GUIDs, which the agent gets from `project_list` and `workflow_list`. Large results are cut short and marked as such, so the agent knows to ask for less.

## Read tools (every token)

| Tool | What it returns |
| --- | --- |
| `grid_info` | Grid version, who the token acts as, and what it may do |
| `project_list` | The projects the token can reach, with their workflows, a page at a time; optionally only those whose name contains some text. Descriptions are shortened |
| `project_status` | Live status of a project's running nodes |
| `project_collaborators` | Who works on a project: users, and roles whose holders are all on it |
| `project_variables` | A project's variables and where they're used; secret values are never returned |
| `workflow_list` | A project's workflows with their nodes and connections |
| `workflow_status` | Live status of a workflow's running nodes |
| `node_list` | Every running node the token can reach |
| `node_status` | One node's state, message counts, last error and the commit it is running |
| `node_config` | A node's configuration; password values are never returned |
| `node_files` / `node_file_read` | A node's files from your development copy. Data files are masked or withheld |
| `node_samples` | A node's saved sample messages, masked. *Not offered when message content is off* |
| `node_schema` | The message grammar files in a node's folder |
| `node_queue` | Queue depth and the messages around the node's position; never their content |
| `node_errors` | A node's recent errors, with masked summaries |
| `logs_search` / `logs_related` | Log records by project, node, level, type, id, time or text (masked text only) |
| `log_payload` | One record's content, masked. *Not offered when message content is off* |
| `git_status` / `git_diff` / `git_log` | Uncommitted changes in your development copy, and commit history. Changes to data files, and to any file that holds a message (such as a sample saved as `.json`), are not shown; `node_file_read` shows such a file masked |
| `schema_catalog` / `schema_definition` | HL7 v2, X12, FHIR and CDA messages, segments, data types, tables and templates |
| `data_map_check` | A Data Map node's checks: issues, required elements filled, auto-map suggestions, out-of-date generated files. Changes nothing |
| `code_tables` | A Data Map node's code tables |
| `template_list` / `catalog_list` / `catalog_browse` / `library_list` | Node templates, catalogs and project libraries |
| `scripting_api_search` / `scripting_api_get` | The Linkiir scripting API reference |

## Edit tools (Edit and Full tokens, when allowed)

All of these work on **your development copy** and commit nothing, except the last four, which write to the shared project as the workflow builder and the Projects page do.

| Tool | What it does |
| --- | --- |
| `node_file_save` | Replace a file's content, creating it if needed. Warns if the change adds `live = true` |
| `node_file_edit` | Change part of a code file without sending the whole file: replace exact text, once or everywhere. Several changes apply together or not at all. Sample and other data files are replaced whole with `node_file_save` |
| `node_file_copy` | Copy a file or folder from another node, in any project the token can reach, or within one node. The content stays in Linkiir and doesn't pass through the AI client, which suits large files such as a Data Map's schemas |
| `node_file_create` / `node_folder_create` | Create an empty file or a folder |
| `node_entry_rename` / `node_entry_move` | Rename or move a file or folder within a node |
| `node_sample_create` / `node_sample_update` | Save or change a sample message |
| `node_update_config` | Change config field values by label. Password fields can't be changed by an agent |
| `node_run_test` | Run Test, always simulated, on a saved sample (masked) or the agent's own sample message. Password fields and secret project variables read as a placeholder. In what it returns, a word or number shows only if the sample or the node's code has it; anything else reads as █, including values the script makes, such as the time |
| `data_map_generate` | Do what saving in the Map view does: turn a Data Map node's maps into the code it runs, and write the files that are out of date. A generated file changed by hand is left alone and named |
| `node_create` | Add a node to a workflow, from a template or a node type |
| `node_connect` | Connect two nodes |
| `workflow_create` | Add an empty workflow |
| `project_create` | Create an empty project, owned by you. Not offered to a token limited to certain projects |

## Full tools (Full tokens, when allowed)

These act on running interfaces, the shared project and other systems, with your permissions and no confirmation in Linkiir. Each call is recorded in the audit log.

| Tool | What it does |
| --- | --- |
| `node_start` / `node_stop` / `node_restart` | Start, stop or restart a node, or up to 20 nodes of one workflow in a single call. Stopping is always graceful; messages wait in the queue |
| `workflow_start` / `workflow_stop` / `workflow_restart` | The same for every node of a workflow |
| `git_commit` | Commit exactly the files named, from your development copy to the shared project. A running node picks a commit up when restarted |
| `node_set_run_commit` | Make a node run a given commit (a rollback), or the newest again |
| `errors_clear` | Mark a node's or workflow's current errors as seen. The log records stay |
| `logs_resubmit` | Send stored messages again, to their original queue or another node, exactly as stored |
| `node_entry_delete` / `node_sample_delete` | Delete a file, folder or sample in your development copy |
| `node_disconnect` / `node_delete` / `workflow_delete` | Remove a connection, node or workflow from the shared project, as the workflow builder does |
| `node_kill` | Force kill a node whose stop stalled. The call it was making is abandoned mid-way |
| `queue_clear` | Skip every message waiting in a stopped node's queue, or every queue in a workflow. The messages stay in the logs |
| `project_collaborator_add` / `project_collaborator_remove` | Give users or roles access to a project, or take it away |
| `git_push` / `git_pull` | Push the project to its cloud git remote, or pull from it, with your SSH key |

## Resources and prompts

- **Resources:** `linkiir://concepts` (how Linkiir is organised) and `linkiir://scripting-api/<module>` (the scripting API, one module at a time).
- **Prompts:** **Diagnose a failing node**, **Write or change a node script** and **Review a Data Map**.

## Never available

There is no tool, for any token, for: administration; unmasked PHI or log export; repositioning a queue; deleting a project; git remote configuration; or the step debugger.
