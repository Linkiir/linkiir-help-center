---
title: PHI Masking
description: Choose which HL7 v2 fields, JSON keys, XML elements and FHIR and CDA paths are masked in the message content Linkiir sends, in Settings → Security → PHI Masking.
keywords: [PHI, masking, redaction, unredact, hide PHI, HL7, FHIR, CDA, C-CDA, JSON, XML, log search]
---

# PHI Masking

Message payloads carry patient identifiers. Linkiir masks them in every message it sends, and **Settings → Security → PHI Masking** decides what counts as an identifier.

The masking happens on the server, for everyone. **Masked PHI is sent unless a user with the Unredact PHI permission requests unmasked content**, for example by showing PHI on the Logs page. A user without **Unredact PHI** never receives the masked values at all, whatever page or API they read the message through, and a user with it receives them only for what they asked to see.

---

## Where masking applies

| Where | Without **Unredact PHI** | With **Unredact PHI** |
| --- | --- | --- |
| **Logs**: a message's payload | Always masked | Masked for each message you open. The inspector's **PHI** button fetches it unmasked, and masks it again with the same rules |
| **Logs**: the summary and **Preview** on each row | Always masked | Masked each time the page opens. The toolbar's **PHI** button fetches unmasked text for the rows on screen, separately from the inspector |
| **Logs**: search | Matches only what you are shown (see [Searching](#searching-masked-messages)) | Matches the masked text while PHI is hidden, and the whole message while it is shown |
| **Logs**: Download | Exported masked | Exported masked, unless you tick **Include PHI** |
| **Logs**: Resubmit | Read only, masked | Reveal a message to edit it before resubmitting; Linkiir fetches it unmasked. A message no rule matches says so, rather than offering to reveal it |
| **Integrations**, **Workflows** tab: a node's message previews in **View queue** | Masked | Masked each time the window opens. Its **PHI** button fetches them unmasked |

Masked values are replaced with `██████`. A message that still contains that character is refused for resubmission, so a masked view can never be published back onto a queue.

Fetching unmasked content with any of the **PHI** buttons is recorded as a `LOG_PHI_UNMASKED_VIEW` [audit event](../security/index.md#audit-events), once per sign-in for each project. That covers messages, and node and system events whose text masking would hide something in, such as a script printing the message it handles. Masked views aren't recorded.

---

## What is masked

Every FHIR message and CDA document is masked by a fixed set of [built-in FHIR and CDA paths](#built-in-fhir-and-cda-paths). On top of those, the policy has three parts. Each applies to its kind of payload:

| Part | Applies to | Example |
| --- | --- | --- |
| **HL7v2 Fields** | HL7 v2 messages | `PID` fields `3, 5, 7` |
| **JSON & XML Key Names** | JSON and XML: the value of every key or element with that name, wherever it appears | `ssn` |
| **Additional JSON & XML Paths** | JSON and XML: values at a path | `Observation.performer.display`, `$.patient.ssn` |

Linkiir recognises the payload's kind from its content. Plain text that is none of the three is left as it is. An HL7 v2 batch file, one that starts with an `FHS` or `BHS` header, is HL7 v2: every message in it is masked.

### Built-in FHIR and CDA paths

These paths are masked in every FHIR message, JSON or XML, and every CDA document (C-CDA included), whatever the policy says. They are the places a FHIR resource or CDA document keeps its patient's identifiers, so they can't be removed. The **PHI Masking** card lists them, locked, under **Built-in FHIR and CDA Paths**.

| Resource | Masked |
| --- | --- |
| `Patient` | `identifier`, `name`, `telecom`, `address`, `birthDate`, `deceasedDateTime`, `photo`, `contact`, `extension` (mother's maiden name, birthplace, race and ethnicity) |
| `RelatedPerson` | `identifier`, `name`, `telecom`, `address`, `birthDate`, `photo` |
| `Person` | `identifier`, `name`, `telecom`, `address`, `birthDate`, `photo` |
| `Coverage` | `identifier`, `subscriberId` (the member and subscriber numbers on an insurance card) |
| Any resource (`*`) | `subject.display`, `patient.display`, `beneficiary.display`, `subscriber.display` (a reference's display text is usually the patient's name) · `text.div` (the narrative repeats what the resource holds) |
| `ClinicalDocument` (CDA) | `recordTarget` (the whole patient: identifiers, name, address, telecom, birth time, guardian) · `participant` and `informant` (next of kin, emergency contacts, the insurance subscriber) · `componentOf.encompassingEncounter.id` (the visit number) · each section's narrative `text`, in sections and the sections nested inside them |

The built-in paths only apply inside FHIR resources and CDA documents. Other JSON and XML, such as an API's own response format, is not masked by them. Add key names or `$` paths for those.

:::note[No PHI masking rule matches]
A message that no rule matches is shown in full. This is most often JSON or XML that isn't FHIR or CDA and that no key name or path in the policy covers. In the resubmit window this is called out: *No PHI masking rule matches this message, so nothing in it is hidden.*
:::

### The defaults

A new installation masks the following, on top of the built-in FHIR paths:

| Kind | Masked by default |
| --- | --- |
| HL7 v2 | PID-2, 3, 4, 5, 6, 7, 9, 11, 12, 13, 14, 18, 19, 20, 21 · NK1-2, 4, 5 · IN1-16, 17, 18, 19 · GT1-3, 5, 6 · MRG-1 to 7 · PV1-19 |
| Key names | None |
| Additional paths | None |

**Reset everything to defaults** on the card puts these back. It does not affect the built-in FHIR paths.

PID-4, PID-20, PID-21, MRG and PV1-19 joined the defaults in 1.3.0. A policy whose HL7 fields were still the earlier defaults, saved for a key name or path, picks them up as well. A field list you changed is kept as you set it.

### Writing a path

A path is a starting point followed by element names, separated by dots:

| Starts with | Matches from | Example |
| --- | --- | --- |
| A FHIR resource type | Every resource of that type, including those inside a Bundle | `Patient.telecom` |
| `*` | Any resource | `*.subject.display` |
| `$` | The document's root, for JSON or XML that isn't FHIR | `$.patient.ssn` |

A path steps through arrays and repeated elements on its own: `Patient.name` masks every name. `*` also stands for any single element partway along a path. Masking an element masks everything inside it.

### Limits

- A segment name is three characters: a capital letter, then capitals or digits (`PID`, `ZP1`).
- Field numbers run from 1 to 999. MSH-1 and MSH-2 hold the message's delimiters and can't be masked.
- Up to 200 key names and 200 paths, each up to 200 characters.

---

## Editing the policy

1. Open **Settings → Security** and select **Edit** on the **PHI Masking** card.
2. Change the rows:
   - **HL7v2 Fields**: one row per segment, with its field numbers separated by commas. **Add segment** adds a row.
   - **JSON & XML Key Names**: one key name per line.
   - **Additional JSON & XML Paths**: one path per line, masked on top of the built-in FHIR paths. A built-in path typed here is already covered, so it isn't saved again; the card says which.
3. Check the **Preview**. The server runs the policy you are editing, built-in paths included, against sample HL7v2, FHIR JSON and FHIR XML messages, so you can see what a change hides before saving it. Previewing saves nothing.
4. Select **Save**.

The next log read, export or queue preview uses the new policy. Nothing needs restarting. Each save is recorded in the instance's history.

:::caution[Saving needs two permissions]
Saving the policy needs both **Security settings** and **Unredact PHI**. Masking less shows identifiers to everyone who can't unredact. That isn't a power to give someone who sees the masked view themselves.
:::

Anyone signed in can read the policy: it contains no patient data, and pages that show masked content can say what was masked.

---

## Messages that can't be read

A JSON or XML message is masked by locating the matched values in the text and replacing only those. The rest of the message keeps its formatting.

That requires reading the whole document. If any rule could apply to a JSON or XML message that can't be read whole, the entire message is hidden behind:

```text
██████ Hidden: this message could not be read to mask its PHI
```

This happens with malformed messages, and with summaries and queue previews that are cut off partway. That includes JSON cut off before its `resourceType`, when it holds a key a FHIR resource masks, such as `name` or `address`. Masking the part that could be read would risk showing the rest. In the Logs table, such a row's **Preview** reads *Content hidden (PHI) — select to view*.

---

## Searching masked messages

Search on the Logs page reaches into message bodies. While the page shows masked content, a row counts as a match only if the term appears in what is shown: the masked message, the error summary, or a project, workflow or node name. Otherwise a search for a patient's name would list every message about that patient, even with each one masked. This is how search always works for someone without **Unredact PHI**. Someone with it searches the whole message once they show PHI with the toolbar's **PHI** button.

Checking each row against its masked text takes longer, so each request is limited in how much it searches. When the limit is reached before a page fills, the table says **Older messages haven't been searched yet**, and **Keep searching** carries on from there. A search that stops early means only that the term matched many messages, not which ones.

Each search of masked message content is recorded as a system event. The live tail repeating a search isn't. The event records the term and how many rows the masking hid, and that detail is itself always masked: only someone with **Unredact PHI** can read it.

A search of the whole message, with PHI shown, is recorded the same way, and also as a `LOG_PHI_UNMASKED_VIEW` for each project it found messages in: knowing which messages hold a term is itself a view of their content.

---

## Related

- [Log Search and Message History](../logs/index.md)
- [Users and Roles](user-roles.md): **Unredact PHI** and **Security settings**
- [Security](../security/index.md)
