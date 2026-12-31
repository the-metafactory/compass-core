---
name: rulings
description: Put the principal's open rulings to them through the AskUserQuestion wizard, four questions a page, recommendation first, then record each answer where the question lives. USE WHEN the user says "rulings", "/rulings", "run the rulings past me", "ask me the open questions", "what needs my decision".
---

# /rulings — open decisions, through the wizard

The principal decides; the assistant prepares. Every question arrives already worked: what it is about in one line, the options, and a recommendation that says what is built today.

## 1. Gather (read only)

Collect every open question that is the principal's to rule, from where this session's work records them:

- The session's task list: items marked "waiting on", "rulings", "for the principal", "wizard", "open question".
- The repositories' issues and epics the session works on: comments with "Open questions", "For the owner", `Q<n>`, "needs a ruling" (`gh issue view <n> --comments`; `gh api .../comments --paginate`).
- Spec writers' and reviewers' reports in this conversation ("Open questions", "for the principal", "decision for you").
- The project's memory index, for standing rules that already answer a question. A question a rule already answers is not asked again.

Drop anything already answered, anything that is the assistant's own to decide, and anything that is a task for the principal rather than a choice (a secret to set, a dashboard click): those go in a short "to do" list after the wizard.

## 2. Ask

- Use `AskUserQuestion`, **four questions a page**, in the order the work needs them (what blocks the next build first).
- Each question stands alone: name the thing it is about and why it matters in the question text itself; the principal may see only the dialog.
- 2 to 4 options. **The recommended option is first and its label ends with "(Recommended)".** Its description says why, and whether it is already built that way.
- Short headers (12 characters at most). No option called "Other"; the wizard adds it.
- A question that needs a list or free text (prices, wording) is not forced into options: ask it in plain text after the pages.

## 3. Record

After each page, before the next:

- Post each answer where its question lives (the issue or epic comment that asked it), one short comment per issue: `Ruled by <principal>, <date>: Q<n> <answer>` and, where it differs from what is built, what will change and which issue carries the change.
- Append one row per page to the run's decision trail, if the session keeps one.
- **Take the answer down through the layers before any code task.** Where the project keeps layers above its code (such as principles, policies, decisions, standards, specs), go through them from the top, one line for each: `changes: <what>` or `nothing, because <why>`, in the same comment as the answer. The first work ordered is the decision record and the spec text; a code task waits until that text is approved. Where a project has no such layers, skip this step. This holds for a ruling given in chat too, not only through the wizard.
- Update the task list: close answered items; open a task for every answer that needs a code change. Where the step above applies, the tasks for the record and the spec text come first, and the code task is marked as waiting for the approved text.
- If an answer changes something already built, say so plainly in the next message, with the follow-up it needs.

## 4. Finish

One short message: what was ruled (counted, not repeated), what changes because of it, and the "to do" items that need the principal's hands.
