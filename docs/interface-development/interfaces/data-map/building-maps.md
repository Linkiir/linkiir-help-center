---
title: Building a Map
description: Use the Data Map node's Map view to link source fields to destination fields, convert and normalize values, fill fixed values, add custom Lua, change the schemas, reuse custom messages, move maps between nodes, print a report, and commit.
keywords: [data map, map view, auto-map, rules, functions, code map, normalize, date format, custom Lua, custom.lua, fixed value, narrative, custom message, go to definition, report, PDF, export map, import map, undo, commit]
---

# Building a Map

A **map** turns one message type into another: an ADT^A01 into a FHIR Bundle, or a `Patient` resource into an ADT^A28. It is a list of **rules**, and each rule fills one destination field. A node can have as many maps as it needs.

---

## The Map view

Opening a Data Map node on the Scripting page shows the **Map** view. The switch at the right of its toolbar moves between **Map**, **Source schema**, **Destination schema** and **Code**. In the Map view, **Code** opens `custom.lua`, where your own functions live.

| Area | Shows |
| --- | --- |
| **Toolbar** | The map picker, **Show** (see [Choosing what the columns list](#choosing-what-the-columns-list)), **Generate Report** (see [The report](#the-report)), and the **PreMap** and **PostMap** buttons |
| **Source column**, left | The message the map takes, from the source schema, with the selected sample's values beside each field |
| **Destination column**, right | The message it builds, from the destination schema. Its **Output** column shows each field's fixed value, and after a run what the map wrote there |
| **Links** between the columns | One per rule. Hover over a field to highlight its links. Scrolling over the links scrolls both columns together. The **Legend**, **Undo** and **Redo** buttons sit at the top |
| **Bottom panel** | **Rule**: the selected rule's settings, what it read and wrote on the last run, and the map's problems. **Output**: running the map on a sample |

The destination column's header counts the fields mapped and the destination's required fields that are filled (**required 12/14**), and holds **Auto-map**. The filter box at the top of each column narrows it by name.

Selecting a link makes it stand out: it is drawn thicker, with a dot at each end where it meets its two fields, and the other links fade back until you select elsewhere. Both columns scroll to bring its two fields into view.

A map opens with both columns folded to their top-level rows. **Expand all** and **Collapse all**, at the right of each column's toolbar, open or close the whole column at once. **Collapse all** folds everything back to its top-level rows: segments, resources, loops, tables or sections. **Expand all** opens those top-level rows one level down, so a large message stays readable. Open a row further with its own arrow. Links to a folded field end on the nearest row still showing, such as its segment. When several links end on the same folded row, or run from one folded source row into the same segment, resource or table, they are drawn as one dashed line with a chip showing how many there are: hover over it to draw them one by one and list them, click it to open the folded row, or Shift-click (Cmd-click on a Mac) to select them all.

A link whose field is scrolled out of view runs faded to the edge of the column. The count at the top or bottom of the links column, such as **↓ 3**, says how many links lead out of view that way; click it to scroll to the nearest.

A fixed value has no line. It shows in the destination's **Output** column after an **=**, such as **= F**, until a run shows what was written.

The bottom panel opens when you select a rule or run the map, and closes with its **×** to give the board more room. While it is closed, a **problems** button shows when the map has any, and opens it.

Drag the edges between the columns to resize them. The links column keeps the width you give it, and a wider window widens the source and destination columns.

### Choosing what the columns list

**Show** in the toolbar sets what both columns list. Your browser remembers the choice.

| Show | Source column | Destination column |
| --- | --- | --- |
| **All** | Every segment and field the message has | Everything the map writes |
| **Populated** (the default) | What the selected sample fills, or everything when there is no sample | Everything the map writes |
| **Mapped** | Only what rules read | Only what rules write |

A field a rule reads or writes is always listed. The legend button (**?**) at the top of the links column explains the lines, chips and the colored marker beside each field: mapped, partly mapped, covered by a whole-segment copy, required but not mapped, or not mapped.

### Source and destination settings

Each column's title reads what that end of the map is, such as **Source · ADT_A01 · HL7 v2.5**. Click it to open that end's settings:

- **Source**: the version, the message it takes and, for CDA, how strictly incoming documents are checked.
- **Destination**: what it builds, the message, how the output starts and, for CDA, how strictly the documents it builds are checked.

The node's protocols can't be changed while a map has content.

### Picking a map

The map picker in the toolbar lists the node's maps, each with the messages it takes and its condition. With a map selected, its menu offers:

| Action | Does |
| --- | --- |
| **New map** | Opens the **New map** wizard: the message it takes, optional samples, its condition, and what it builds. A new map can start empty or as a copy of an existing map |
| **Condition** | Changes when the map takes a message. See [Conditions](conditions.md) |
| The up and down arrows | For maps that share a message type, change the order they are tried in |
| **Rename** | Renames the map. Its files in `mapping/maps/` are renamed to match |
| **Delete** | Removes the map and its files |
| **Export** | Saves the map as a file, with the samples you choose, to import into another node. See [Moving maps between nodes](#moving-maps-between-nodes) |
| **Import** | Adds a map from another Data Map node, or from a file saved with **Export**. See [Moving maps between nodes](#moving-maps-between-nodes) |

### The New map wizard

**New map** asks for the message the map takes, optional samples, its condition, and what it builds.

The message lists start with the messages the node's schemas already have, each tagged with its file (**source schema** or **destination schema**), then the standard catalog's, tagged **standard**. For HL7 v2, the schema's own messages also show the version the node reads or builds, such as **v2.5.1**. The HL7 **ACK** isn't listed on either step, since acknowledgments are handled by the nodes, not by a map. Pick one of the schema's own to map a message shaped by hand, such as your own ORU^R01. See [Custom messages](#custom-messages).

**Copy from another schema…**, on both the source and destination steps, takes a message from another node's schema, or from a schema file on your computer, and has the map take or build it. See [Custom messages](#custom-messages).

For database rows, the source step picks **Tables it reads** and the destination step **Tables it writes**, as many as the map needs:

- **Reading**, the first table is the one a message is a row of, and the others hold the rows that go with it. The **Sample data** step starts with an empty row of each table to fill in, the first as one row and the others as lists.
- **Writing**, the first table gets a row per message, and the others a row each. The destination column can then make any of them a row per item.
- When a Database source sends to this node, **Use tables from** _node_ copies its tables into the source schema. **Import from database…** reads tables from the database, through that Database source's connection when there is one. See [Database rows](formats.md#database-rows).

---

## Linking fields

There are three ways to add a rule:

- **Drag** from a source field to a destination field.
- **Click** a source field, then a destination field.
- **Right-click** a row and select **Map to destination…** (or **Map to source…** on a destination row), then click the other end. **Escape** cancels.

The new rule uses the conversion that suits the two fields. For example, an HL7 `XPN` name going into a FHIR `HumanName` uses **Name**. Select the link to change it in the **Rule** tab.

To remove a rule, right-click its link and select **Delete link**, or right-click a field and select **Remove mapping**.

### Rule settings

| Setting | What it does |
| --- | --- |
| **Function** | How the value is converted (see below) |
| **Source**, **Destination** | The two ends, as paths: `PID-5`, `Patient.name[]`, `2010BA/NM1-3`, `patients.mrn` |
| **Occurrence** | HL7 v2 only: which segment and which repetition of the field the rule reads, under **Source**, or writes, under **Destination** (see below) |
| Function options | For example, a code map's codes, a date's **Output format**, or a fixed value |
| **Normalize data** | Clean-up applied to the value before it is written (see below) |
| **When empty** | When the source has no value: **skip the field**, or **reject the message** |
| **Applies to** | In a map that takes several message types, which of them the rule applies to |
| **Note** | Your own comment. It is written into the generated code beside the rule |

### The 2nd segment or repetition

A rule reading HL7 v2 reads the first segment of its name, and the first repetition of the field that has a value. To read a later one, set the rule's **Occurrence**. The number goes into the source path:

| Source | Reads |
| --- | --- |
| `DG1-3.1` | Field 3.1 of the first DG1 |
| `DG1[2]-3.1` | Field 3.1 of the 2nd DG1 |
| `PID-3[2].1` | Component 1 of the 2nd repetition of PID-3 |

This is for a destination that spreads the segments over separate fields, such as a table with columns `ICD10_1` to `ICD10_8` filled from the 1st to the 8th DG1. Make one link from `DG1-3.1` to each column, and set **Occurrence** on each. When the message has fewer segments or repetitions, the rule reads nothing and the field stays empty.

Inside a segment, row or resource made once per segment, the count starts again for each one. For example, in a row made per OBX, `NTE[2]-3` is the 2nd note of that result.

To make one output item for each segment, use **made per** instead (see [Items made inside other items](#items-made-inside-other-items)).

On the board, the link starts at the plain field and its label shows the number, for example **Copy · DG1[2]**.

A rule building HL7 v2 takes an **Occurrence** under **Destination** the same way, to write the 2nd segment or repetition. This is the other direction: columns `ICD10_1` to `ICD10_3` become the 1st to 3rd DG1, or repetitions 1 to 3 of `OBR-31`.

| Destination | Writes |
| --- | --- |
| `DG1-3.1` | Field 3.1 of the first DG1 |
| `DG1[2]-3.1` | Field 3.1 of the 2nd DG1 |
| `PID-13[2].1` | Component 1 of the 2nd repetition of PID-13 |

- **No number.** With **Occurrence** left empty, the rule writes the first segment and the first repetition. When the source repeats, such as a FHIR list, it writes one repetition per value instead.
- **Nothing to write.** A segment or repetition left empty isn't sent, and the ones after it move up. When `ICD10_2` is empty and `ICD10_3` has a value, the message has two DG1s, and the second one holds `ICD10_3`.
- **None to write.** When every one is empty, none is sent, so an order with no diagnoses has no DG1. A segment the message must have is the exception: one empty one is sent.
- **Fixed values.** A fixed value or other value of the map's own, such as `W` in `DG1[2]-6`, goes into a segment written by number only when the source gives that segment something. An empty `ICD10_2` leaves out the 2nd DG1, fixed Diagnosis Type and all.
- **Required fields.** Each segment written by number needs its own required fields, so the checks list `DG1[2]-6` as well as `DG1-6`.
- **Set ID.** Use the **Set ID** function on field 1 to number the segments 1, 2, 3 in the order the message has them, after any empty ones are left out. One Set ID rule, on `DG1-1`, numbers the 2nd and later DG1s too.
- **Inside another segment.** When the segment is under a segment made per item, the count starts again in each one. For example, with DG1 under an ORC made per order, `DG1[2]` is each order's 2nd DG1.
- **Not with made per.** A segment can't be made per item and written by number in the same map. Use one or the other.

On the board, the link ends at the plain field, and its label shows the number, for example **Copy → DG1[2]**.

---

## Functions

The functions on offer depend on the formats being mapped. The common ones:

| Function | Converts |
| --- | --- |
| **Copy** | The value as it is |
| **Date**, **Date & time** | Between HL7 `DT`/`DTM`, FHIR `date`/`dateTime`, X12 and CDA dates. **Output format** picks how it is written (see below) |
| **Gender** | HL7 table 0001 to and from FHIR administrative-gender |
| **Code map** | Translates codes through codes typed into the rule, or through one of the node's [code tables](code-tables.md), with a choice for anything not found |
| **Identifier**, **Name**, **Address**, **Phone / email** | Whole data types between formats: `CX` ↔ `Identifier`, `XPN` ↔ `HumanName`, `XAD` ↔ `Address`, `XTN` ↔ `ContactPoint` |
| **Coding**, **Coded concept**, **Coded value** | `CE`/`CWE` ↔ `Coding` and `CodeableConcept` |
| **Number**, **Yes / No** | Text to numbers, and `Y`/`N`, `T`/`F` and `1`/`0` to booleans |
| **Set ID** | 1, 2, 3… for a segment made once per item (counting again inside each item it is made under) |
| **Row number** | 1, 2, 3… for a database row made once per item (counting again inside each row it is made under) |
| **Parent's value** | Into a database table made under another: a column of the row it is under, usually its key (`results.order_id` from `orders.id`) |
| **Custom Lua** | Your own function (see below) |

The **Rule** tab describes the chosen function as it works for the formats in this map.

### Code map

A **Code map** rule takes its codes from one of two places, chosen under **Codes**:

- **In this rule**: a two-column table of the **Code** that arrives and what it **Becomes**. Type in the **+ add a code** row to add one, and use a row's **×** to remove it. When the source field has an HL7 table, a link under the table adds all of that table's codes at once.
- **Code table**: one of the node's code tables, for a longer or shared translation such as lab codes to LOINC. **Open** shows it in the **Code tables** tab.

**When not found** says what happens to a code that isn't there: **Keep the code as it is**, **Use a value**, **Skip**, or **Reject the message**. For a coded destination, such as a FHIR CodeableConcept or an HL7 `CWE` field, **Keep the original code too** writes the source code beside the translation. See [Code Tables](code-tables.md) for the whole feature.

### Date output formats

**Output format** on a date or time rule picks how the value is written, such as `YYYY-MM-DD`, `MM/DD/YYYY` or `YYYYMMDDHHmmss`. Each destination format has its own default. **Custom…** takes your own pattern, built from these tokens:

| Token | Gives |
| --- | --- |
| `YYYY`, `YY` | Year: `2026`, `26` |
| `MMMM`, `MMM`, `MM`, `M` | Month: `October`, `Oct`, `10`, `10` |
| `DD`, `D` | Day: `05`, `5` |
| `HH`, `H`, `hh`, `h` | Hour, 24-hour or 12-hour |
| `mm`, `ss`, `SSS` | Minutes, seconds, milliseconds |
| `A`, `a` | `AM`/`PM`, `am`/`pm` |
| `ZZ`, `Z` | Time zone offset: `-0400`, `-04:00` |
| `[text]` | The text as it is, such as `[T]` |

The Map view warns when a pattern is written into a field whose own format it doesn't match, such as a FHIR `date`.

---

## Normalizing values

**Normalize data** on a rule cleans the value before it is written. Tick the steps you need:

| Group | Steps |
| --- | --- |
| Characters | **Remove invisible characters**, **Remove accents** (José to Jose), **Remove punctuation** |
| Keep only | **Digits only**, **Letters only** |
| Spaces | **Remove all spaces**, **Collapse spaces**, **Trim spaces** |
| Case | **lower case**, **UPPER CASE**, **Title Case** |
| Length | **Strip leading zeros**, **Pad with zeros** to a length, **Cut to length** |

The steps always run in a fixed order, whatever order you tick them in, with **Cut to length** last. Steps that contradict each other can't be chosen together. For a database destination, **Cut to length** can't exceed the column's length. On structured values, such as a FHIR identifier or a CDA code, normalizing changes the text but leaves systems, URLs and code system IDs alone.

**+ Add custom normalization** adds your own step, as a function in `custom.lua` that takes the text and returns it cleaned. It runs after the ticked steps:

```lua
function NoDashes(text)
  return (text:gsub('-', ''))
end
```

---

## Values with no source

Right-click a destination field and choose **Set value** to fill it without a source:

| Value | Fills |
| --- | --- |
| **Fixed value** | The same text every time, such as `2.5.1` in MSH-12. In HL7, `^` separates components |
| **Current date/time** | The time the message is mapped, in a format you choose, optionally shifted (`-1d`, `+2h`, `+30min`, `+1mo`, `-1y`) |
| **New UUID** | A new random UUID per message |
| **New control ID** | A new unique ID, such as for MSH-10 (HL7 and X12 destinations) |
| **Narrative** | A FHIR resource's `text`: a readable summary of what the map wrote into the resource (FHIR destinations) |
| **Custom Lua** | Whatever your function returns |

### Narrative

FHIR expects each resource to carry a `text` that a person can read, and validators warn when it is missing (`dom-6`). Right-click a resource's `text` and choose **Set value > Narrative** to fill it. Narrative is offered only on `text`, and there only it and **Custom Lua** are.

The narrative is built after the resource's other rules, from what they wrote, so it never says more than the resource holds. Each element is a line, such as **Birth date**: 1980-01-01, with names, addresses and coded values written out in words. The map fills both parts of `text`:

- `status` is `generated`, or `extensions` when an extension is shown.
- `div` is the summary as XHTML, in the namespace FHIR requires.

Under **Show**, tick the elements to include. With none ticked, every element that has a value is shown.

---

## Auto-map

**Auto-map** in the destination column's header adds the standard mappings for the segments, resources or loops in the map. Its badge counts how many it can add. For example, ADT^A01 to FHIR maps PID into a `Patient` and PV1 into an `Encounter`, and fills MSH-7, MSH-9 and MSH-10 when building HL7.

When building FHIR, Auto-map also gives each resource it maps into a [Narrative](#narrative), unless something already fills that resource's `text`.

Auto-map only adds rules, and never changes or removes one you made. Review what it adds as you would your own: it maps the standard meaning of a field, and your trading partner may use that field differently.

---

## Building the output

What you set up in the destination column depends on the destination format:

| Destination | You choose |
| --- | --- |
| HL7 v2 | **Output starts as** a **Copy of the input** (change only what differs) or an **Empty message**. Every segment of the message is there to map into; each is written once or once per item of the input (one `NK1` per contact), and in a copy, a segment can be dropped |
| FHIR | The Bundle type (**transaction**, **batch**, **collection**) or a **Single resource**, and the resources it holds. A resource can be made once per item, such as one `Observation` per `OBX`, and references between them, such as `Observation.subject` → `Patient`, are filled in for you |
| X12 | The loops it holds, each written once or per item. Envelope control numbers, HL numbering, loop qualifiers and segment counts are filled in when the message is finished |
| CDA, C-CDA | The document type and its sections. What C-CDA fixes for the document is written for you |
| Database | The main table, and the other tables it writes. Each, the main table too, is written once or once per item of the input: a main table written per `OBR` gets a row for each order an ORM carries |
| JSON, XML | The structure, and the lists made per item |

For HL7 v2, the destination column lists every segment of the output message, as the destination schema defines it, standard or custom. Link to a field of any of them and the map writes that segment. Segments nothing writes yet are folded. An output that starts as an **Empty message** holds every segment of the message all the same, with every field's `|` in place, so a segment nothing writes is marked **empty**. When the output starts as a copy of the input, the segments the input brings along are marked **from the input**, and nothing in them is trimmed; a segment the input doesn't bring and nothing writes is marked **not in output**. To change the message's segments, edit the message in the Schema Editor. A segment's **×** clears it: its links and how it is written.

For a C-CDA document type, every section of the document is listed, and the ones it must have are marked **REQ**.

See [Formats](formats.md) for each format's paths and particulars.

---

## Items made inside other items

Many messages repeat inside a repeat. An ORU^R01 has tests, and results under each test:

```
OBR|1|ORD-A||CBC^Complete Blood Count     ← test 1
OBX|1|NM|WBC^White cells||7.2             ←   its results
OBX|2|NM|HGB^Hemoglobin||13.5
NTE|1||repeat drawn                       ←     a note on HGB
OBR|2|ORD-B||BMP^Metabolic Panel          ← test 2
OBX|1|NM|NA^Sodium||140
```

A claim has service lines, and a panel has observations. To keep each result with its own test, make the inner item **under** the outer one.

**In the destination column**, next to **once / each …** on a segment, table or resource, choose what it is made under:

| Destination | Set | What you get |
| --- | --- | --- |
| HL7 v2 | `OBX` **each OBX**, **under OBR** | Each OBR's own OBXs, written right after it, and each OBX's NTEs after it |
| Database | `results` **each OBX**, **under orders** | A results row per OBX of each order. A **Parent's value** rule gives each row its order's key: `results.order_id` ← `orders.id` |
| FHIR | `Observation` **each OBX**, **under Report** | Each DiagnosticReport refers to its own Observations (`result`), and each Observation to its own report |
| X12, CDA, JSON, XML | A list inside a list (`orders[].results[]`, a 2400 inside its 2300) | Nested by the path, nothing to set |

Nested items are indented under the one they are made under, and can go as deep as the message does: an NTE under an OBX under an OBR.

**Reading**, items are found the same way:

- **HL7 v2:** an OBX made under an OBR reads that OBR's OBXs, by the message structure's groups (ORDER_OBSERVATION, OBSERVATION). A specimen's OBX is not a result.
- **Database rows:** a table made under another names **the column holding its parent row's key**, on the line below it: *its results rows are those whose* `order_id` *holds the orders row's* `id`. The Map view proposes the two columns by name.
- **FHIR Bundle:** a resource made under another **follows** a reference, chosen on the line below it: the outer one's (**those its result[] refers to**), or the inner one's pointing back (**those referring to it by basedOn[]**).
- **X12, CDA, JSON, XML:** a list inside a list reads the outer item's.

**A rule reads its own item's surroundings.** In an OBX made per OBX, a rule reading `OBR-4` reads the OBR that OBX belongs to, and `PID-3` its own patient's PID. It never reads the message's first OBR. This holds whether or not the OBX is made under anything.

**A list inside a FHIR resource** can have its items made per item too. Next to a list element, such as `contact`, choose **each NK1** instead of **per value**: you get one contact per NK1, each with that NK1's phones.

The checks point out a segment made per item that belongs under another, such as an OBX made per OBX while the OBR is made per OBR. Without **Under**, every OBX would follow the last OBR.

An HL7 v2 map lists each segment once, so an NTE can be under OBX or under OBR in one map, not both.

---

## Changing the schemas from the board

When a message carries something the schema doesn't have, such as a Z-segment field or an extra JSON property, add it without leaving the Map view. Right-click a row in either column:

| Action | Does |
| --- | --- |
| **Add field to …** (or element, column, property) | Opens a form for its name, description and type, and whether it repeats or is required (or, in XML, is an attribute). When the row is part of a data type used in several places, the new part is added everywhere that type is used |
| **Remove field** | Removes it from the schema |
| **Remove segment** | On HL7 v2, removes a segment from the message: on the source side once nothing reads it, on the destination side once nothing writes it (remove the segment from the map with its **×** first). MSH can't be removed |
| **Go to definition** | Opens the Schema Editor on where the row is defined: the segment, table, structure or resource, or the field in the segment or data type that holds it, scrolled to and marked |

HL7 v2 and X12 fields are numbered by position, so a new field goes on the end and only the last one can be removed. Nothing is removed while a rule, a segment or resource made per item, or a condition still uses it. The change is saved to the source or destination schema, the same file the [Schema Editor](../../schema-editor.md) edits.

---

## Custom messages

A trading partner's message often differs from the standard: an ORU^R01 with extra segments, Z-segments, or fields used their own way. Shape it once in a schema, then reuse it.

- **In a map:** the **New map** wizard lists the messages the node's schemas already have first, tagged **source schema** or **destination schema**, before the catalog's, tagged **standard**. Pick your own to map it as you shaped it.
- **From another node:** **Copy from another schema…** in the wizard, or **+ Message > From another schema…** in the [Schema Editor](../../schema-editor.md#copying-a-message-from-another-schema), copies a message from any node's schema in your projects, or from a schema file on your computer. The copy is exact: it reads just as it did where it came from, and your schema's other messages don't change.
- **Both, side by side:** to map your own ORU^R01 and the standard one in the same node, give yours a name of its own, such as `ORU_R01_LAB`, since maps tell messages apart by name. Picking the standard message while the schema has one of that name adds the standard one beside it as `ORU_R01_2`.

Which of two such messages an incoming message is read as depends on the schema's [matching rules](../../schema-editor.md#matching-rules): the first that matches wins. A copied message's rules go before any rule that would match everything they match and more. When two messages can only be told apart by MSH-9, the copy warns that one of them can never be reached. Add a condition on MSH-3 or MSH-21 to the rule that should win.

---

## Custom Lua

When no function does what you need, use **Custom Lua**: as a rule's function, as a **Set value**, or as a custom step that runs after a segment, resource or loop is built. Your code lives in `custom.lua`, as ordinary Lua functions. The map only stores the function's name.

When you choose Custom Lua, the Rule tab suggests a name, such as `PatientNameGiven`, which you can change. It shows the function's parameters and where it is in `custom.lua`. Once the map is saved, `custom.lua` gets an empty function with that name, and **Edit** opens it there. The Map view never changes a function once it exists.

A rule's function is called for each value and returns what to write, or `nil` to write nothing:

| Parameter | Holds |
| --- | --- |
| `field` | The source of this rule. From HL7 v2, X12, CDA or FHIR it is the parsed field or element, read like the message: from HL7, `field[2]` is its second component. From database rows, JSON or XML it is the plain value. A repeating source is handed over one repetition at a time. With no source, `field` is `nil` |
| `MsgIn` | The whole incoming message |
| `MsgType` | Its type (`ADT_A01`, `Patient`, …) |
| `SegIn`, `ItemIn`, `LoopIn` | In a segment, resource or loop made per item: the item it is made from |

```lua
-- HL7 source: the attending doctor's ID, lower-cased, without a trailing -X.
function AttendingId(field, MsgIn, MsgType)
  return (hl7.part(field, 1):lower():gsub('%-x$', ''))
end
```

`custom.lua` starts with the helpers the map's code uses, such as `hl7`, so your functions can use them too. `hl7.part(field, i, j)` gives component `i` (and subcomponent `j`) as plain text, with HL7 escapes decoded. To read another segment of the message, use `hl7.first_segment(MsgIn, 'PV1')`: it finds the first one in the message's groups too, where `MsgIn.PV1` reaches only a segment at the top of the message. The functions are global, so one function can serve several rules, and PreMap and PostMap can call them.

A custom step after a segment, resource or loop gets what was built, then `MsgIn`, `MsgType` and, when it is made per item, the item:

```lua
function FinishPV1(segment, MsgIn, MsgType)
  hl7.put(segment, '3.4', 'MAIN')
end
```

---

## Moving maps between nodes

A map built in one Data Map node can be reused in another: in the same project, in another project, or on another Linkiir grid. The map travels with what it needs: the parts of the source and destination schemas it reads and builds, and the functions it calls in `custom.lua`. The receiving node generates the map's code itself, as after any change.

### Exporting a map

1. Select the map in the map picker, then **Export**.
2. Choose the samples to include. Samples of the messages the map takes are ticked to start with; **Select all** and **Select none** change them all at once.
3. Select **Export**. The map is saved as a file named after it, such as `lab_results.linkiir-map.json`.

:::warning[Use test data]
Samples go into the file exactly as they are, so anyone with the file can read them. Include test data only, never real patient data.
:::

**Export** also works on a node you can't edit.

### Importing a map

Select **Import** in the map picker or, in a node with no maps yet, **Import existing map** beside **New map** on the **Create your first map** card. The **Import existing map** window offers two sources:

- **Another Data Map node.** Your projects' Data Map nodes are listed by project, each with what it converts and how many maps it has; select a node to see its maps, then select a map. The search box finds projects, nodes, maps and message types. A node whose formats differ from this one is shown, but its maps can't be picked, and the reason is given. A node that hasn't been opened in the Map view since an update is listed under **can't be read yet**: open it once on the Scripting page to list its maps.
- **A map file.** **Open a map file** takes a file saved with **Export**. A file exported from a newer Linkiir that uses something this grid doesn't have is refused, and the message names the release to upgrade to.

The **Import map** window then shows, before anything changes:

| Section | Shows |
| --- | --- |
| Summary | What the map converts, the messages it takes, and its condition |
| **Map name** | The name it gets in this node. A name already in use gets a number added |
| **This node gains** | The source and destination schema messages and the **Custom Lua functions** the node doesn't have yet. When it already has everything, only the map is added |
| **Add its samples to this node** | For a file with samples: they are added to the node's samples, a name already in use getting a number, such as `Lab result (2)`. Untick it to leave them out |
| **Check before importing** | Anything to look at after importing, such as a function renamed or a schema part this node defines differently |

Select **Import** to add the map. The whole import is one change: one **Undo** takes it back. As with any change, commit the node's files to put it into service.

### What happens to differences

An import never changes what the node already has, since its other maps depend on it:

- **Formats.** A node with no maps takes on the formats of the map imported. Otherwise the map must convert the same kinds of message as the node, such as HL7 v2 to FHIR. A different version, such as HL7 v2 2.3 into a 2.5 node, is allowed and listed under **Check before importing**.
- **Schemas.** Messages, segments and types the node lacks are added. Where the node already defines one differently, the node's own definition stays, and the map's problems show any field it no longer finds.
- **Functions.** A function the node already has, with the same code, is shared. A different function of the same name is added under a new one, such as `LabNote_2`, and the imported map is pointed at it. A function the map calls that wasn't in its original node gets an empty function in `custom.lua` for you to fill in.

An imported map is a copy: later changes to the original don't reach it, and importing the same map again adds a second one. A map taken straight from another node doesn't bring that node's samples. To carry samples, export the map to a file and import the file.

---

## The report

**Generate Report** in the toolbar opens a report of the whole node in a new browser tab, to read, print or keep as a PDF. It shows:

- a summary: the source and destination formats and versions, and how many maps and rules the node has;
- the **Source definition** and **Destination definition**: each message, table or structure, down to its fields, with every element the schema says must be present marked **Required**, and every element a rule reads or writes marked **Mapped**;
- the **Mappings**: each map's messages, condition and output, and its rules, each with its source, function, destination and options.

**Only mapped elements in the definitions**, on when the report opens, hides everything no rule touches; turn it off to see the whole definitions. **Print / Save as PDF** prints the report as it is shown, with or without the unmapped elements; choose **Save as PDF** as the printer to keep a PDF. The report is built from the node's files as they are on screen, and nothing is run. If nothing opens, allow pop-ups for the Linkiir Grid in your browser.

---

## Undo and redo

**Undo** and **Redo**, at the top of the links column, step back and forward through your changes in the Map view: links, rule settings, segments and resources, conditions, schema changes, and adding, importing, renaming or deleting maps. The keyboard works too: <kbd>Ctrl</kbd>+<kbd>Z</kbd> (<kbd>⌘</kbd>+<kbd>Z</kbd> on a Mac) to undo, and <kbd>Ctrl</kbd>+<kbd>Y</kbd> or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> to redo.

The history lasts while the Map view is open. If a file changes outside the Map view, for example after a revert in Source Control, the history is cleared rather than undo something it no longer matches.

---

## Saving and committing

Every change in the Map view is written to the node's files at once: the map's `.map.lua` and its regenerated code. As with any node, the runtime only runs committed code, so **commit** the node's files to put a change into service.

**Commit** at the top of the page opens the commit dialog. While the node has changes that aren't committed yet, the button turns amber and shows how many files have changed. It describes what changed in the terms of the Map view, rather than as a list of files:

- **This node**: changes to the formats and the maps' order.
- **Each map**: links added, removed or changed, segments, resources and loops, and its condition, with **New map**, **Removed** or **Renamed** where that applies.
- **Custom Lua**: functions added, changed or removed in `custom.lua`, `premap.lua`, `postmap.lua` and `main.lua`.

**Use the summary** turns it into the commit message, which you can then edit. When only generated files changed, the dialog lists the files instead. **Revert** sets changes back to the last commit; a new file is deleted.

## Next

- [Conditions](conditions.md)
- [Testing and Errors](testing-and-errors.md)
