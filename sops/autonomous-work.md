# SOP: Autonomous Work

**Purpose:** How the primary agent drives a delegated body of work to completion **unattended** — the principal asleep or away — merging slices safely without supervision, while staying inside the authority that was actually granted.
**Audience:** The primary agent entrusted with an unattended, multi-slice run. Sub-agents spawned by the loop follow the per-slice steps but do not themselves merge or self-extend scope.
**Configurable via:** `compass.config.yaml` (`org.default_branch`, `channels.team`)
**Related:** [`in-session-dev-loop.md`](./in-session-dev-loop.md) (the attended variant — same loop, live narrative), [`plan-breakdown.md`](./plan-breakdown.md) (produces the slice queue this drains), [`dev-pipeline.md`](./dev-pipeline.md), [`worktree-discipline.md`](./worktree-discipline.md), [`pr-review.md`](./pr-review.md), [`versioning.md`](./versioning.md), [`retrospective-and-process-mining.md`](./retrospective-and-process-mining.md)

---

## Activation

Activate **only** when the principal delegates a body of work with explicit unattended authority — e.g. *"drive this through, I'm going to bed"*, *"do this autonomously"*, *"keep going until it's merged"*, `/drive overnight`. Under plain `/drive`, the skill says when the run counts as unattended. The work is done under the principal's delegated authority, **scoped to the work named** and inside the [§5 Discipline rails](#5-discipline-rails).

## Pre-flight

After reading this SOP, output:

```
SOP: autonomous-work | Slices: {N} queued | Review: pr-review (+adversarial on trust-path) | Report: {{config:channels.team}} | Holds: {what the principal said to hold} | Kept: {default list, plus what the project adds}, {strict/open} | Log: {where decisions are written}
```

If you cannot name what is held, re-read the principal's instruction before starting. The [kept list](#decide-do-not-wait) holds as well, whatever was named.

---

## 1. The loop (per slice)

1. **Scope from ground truth.** Pick the next **unblocked** slice from the task list / ready queue / issue dependency order. Never invent slices not in the plan, and never work a slice whose need does not exist yet. One whose need is built but not merged can start ([Keep the work moving](#keep-the-work-moving)).
2. **Build in isolation.** Spawn a **worktree-isolated** sub-agent per slice (see [`worktree-discipline.md`](./worktree-discipline.md)). Tests first; the branch must come back gate-clean. The brief points at `sops/dev-pipeline.md`'s **Detector-driven changes** section, and every red met gets reported back for the PR's *Detector hits* section.
3. **Review proportional to risk.**
   - **Before the review:** a fresh-context sub-agent runs the **Check before review** (`sops/dev-pipeline.md`), and what it finds is fixed first.
   - **Every slice:** the project's review procedure — see [`pr-review.md`](./pr-review.md). Use the project's own review skill where there is one.
   - **Trust-path / security-sensitive code** (auth, signing, crypto, key material, boot/verify gates, anything that fails *open* if wrong): **additionally** run an **independent adversarial review** — a second agent prompted to *refute and break* the change, defaulting to "refuted" when uncertain. Treat blockers **FIX-FIRST**: fix before merge, never "merge then follow up".
4. **Gate-verify before merge.** Rebase onto `origin/{{config:org.default_branch}}` (a pushed branch takes it in with a merge instead, because a force-push is not yours), then confirm **all** checks green: lint, type check, full CI. **Never merge through a red gate.** If a check fails on a *known, unrelated* flake, confirm by **re-run** — do not force-merge past it with an admin override. If the failure is real (even pre-existing, even another author's), **fix it** (file + fix or file + flag).
5. **Merge.** Squash (`gh pr merge --squash --delete-branch`); remove the worktree. A change that needs a person's approval (**Check before review**, question 9; for a deletion, as the [kept list](#decide-do-not-wait) words it) waits for it. A review or an approval counts for the commit it was given on, not for a later one. Only taking in the default branch carries it over: without a conflict, with the same `git diff origin/{{config:org.default_branch}}...HEAD | git patch-id --stable` before and after, and with the checks run again. No blocker or major is waived.
6. **Report.** Post a **one-liner** to the team channel (`{{config:channels.team|}}`): verdict + counts + deep link. The full review/decision output goes to the PR or issue.
7. **Sync state.** Tick the task list **and** the issue/plan checkbox — both, every time. The task list must always reflect reality.
8. **Next slice.** Repeat until the queue is drained, or until every slice left waits on a hold or an escalation.

### Keep the work moving

The orchestrator's main purpose is that work moves.

- **A wait holds one slice, never the line.** When a slice waits for the principal, a check or another session, take the next one in the same turn.
- **Build on what waits.** "Blocked by" means that the code is missing, not that it is not on `{{config:org.default_branch}}` yet. A slice that needs a waiting one starts from that one's branch, and its brief names the base. Finished slices that belong together are joined on a shared branch, each reviewed before it joins. If one of them waits for the principal's approval, the whole waits for it.
- **Fill a free place in the same turn.** When a sub-agent reports back, dispatch what follows from its report first (review, fixes, merge), then the next slice, within the cap of [§4](#4-parallelism).
- **Ask for few, whole things.** One approval for a finished piece of work, not one for each part, and none while its known gaps are open: closing them is the next slice.
- **Moving is not merging past a gate.** The way round a wait is other work, never a way round the reason for it.

### Decide, do not wait

During an unattended run the orchestrator follows its own recommendation. A question goes to the principal only when the answer is on the **kept list**.

- **The kept list names what only the principal decides or does.** Three parts add up: the default list in section 2 of the [`/drive` skill](https://github.com/the-metafactory/compass-core/blob/main/claude/skills/drive/SKILL.md); the section "Kept for the principal" in the project's `CLAUDE.md`, or the file that section names ([example](https://github.com/the-metafactory/compass-core/blob/main/templates/CLAUDE.md.template)); and what the principal said to hold. The default list always holds; how the principal takes something off it stands there. If you cannot read it, releases, live systems, a freeze on merging, money, secrets and sign-ins, deletions, public words, the rules this work runs by, and everything in [§5](#5-discipline-rails) are the list.
- **The project's section also says how far deciding goes.** *Strict*: fill what the approved specs, principles and policies leave open; never change what they say. An issue this run wrote is not an approved spec: amend it when a review finds it wrong. *Open*: also choose the design, and what the work named includes. Neither level adds work nobody named. No section, or no level in it: strict. Read the section as it stands on the default branch, never on a working branch.
- **Not on the list: decide in the same turn.** Take the recommended option, mark it "decided under delegated authority" where the question stands, and write one line in the decision log: what, why, and how to undo it. The principal may overturn any line. This is for choices; a fact is looked up.
- **On the list: ask once, in writing, in the one place of [§5](#5-discipline-rails), and park it.** The orchestrator is the leading session, and the supervisor, of that rule; it names the place at the start of the run. Give the options, the recommendation and what it holds up. Open no dialog, also where the project's `CLAUDE.md` asks for one: that rule is for when the principal is there. Build as recommended what can be built without doing the kept thing, and say so; it is not merged before the answer.
- **In doubt whether it is on the list:** then a merge is on it, and so is anything that leaves the repository. Anything else you decide, if one revert undoes it and it reaches no user. A decision whose undo you cannot write down is on the list.
- **Asking what you may decide yourself is a fault,** and is counted in the [handover](#6-morning-handover).

### Before the principal leaves

One check, when the principal says good night or at the time they name. What it needs from them goes into one message:

1. Every approval that anything will need before they are back is asked for together, first the one that everything else hangs on, and seen to have arrived where it counts (on the git host, not in a chat). An approval needs a commit that exists; for work still to come, ask for a grant that names what it covers.
2. The services the run depends on have room: test minutes, spending limits, account usage, disk.
3. No session stands at a permission question.
4. A test message has reached the principal where they will look, and they have said so.
5. Each session has enough ready slices that need nobody.

What is not answered is not granted. The run is planned round it.

### The stall alarm

- **A timer asks, not your memory.** No later than 20 minutes after the last look, the next one asks of every session and slice what stands still, why, and what would move it, and asks every worker: "What waits for the principal?" A worker that does not answer may stand at a permission prompt: that counts as something that waits, never as nothing. It ends with something started, or with the reason why nothing can be, slice by slice; "nothing has changed" is not a reason. When every place is full and moving, one line says so.
- **A session is stalled** when it has started nothing for 20 minutes while it has a free place and the queue holds a ready slice. The orchestrator gives it work in the same look, within what the principal granted that session.
- **The line is stalled** when nothing was merged for two hours while finished work exists. The orchestrator finds the one cause and removes it by a step this procedure allows, or goes on with other work, and tells the principal by the next rule. A pause in merging is never a reason to merge.
- **No freeze without the principal.** Nobody stops merging in a repository or for a line of work without the approval of the principal first: what stops, why, until when, and what it costs. Without a yes, merging goes on through the usual gates. A gate that is red or cannot run, a hold that the principal named, and a missing approval are not a freeze: each still stops every merge it covers. When the line is stalled, the principal is told at once and plainly, with the cause and the way out, also when nothing is needed from them.
- **When a shared service stops** (hosted tests, for example), building and reviewing go on, the full suite runs locally, and finished slices are lined up to merge. A local run does not replace the gate; only the principal can say that it does.

---

## 2. Scaling review to the ask

| The principal asked for… | Review depth |
|---|---|
| a quick fix / mechanical change | single review pass (`pr-review.md` → StandardReview) |
| a feature slice | full review pass (`pr-review.md` → FullReview), fixes applied before merge |
| **trust-path / security / "be thorough" / "audit"** | full review **+ independent adversarial review** (refute-to-kill), FIX-FIRST on blockers |

When unsure, lean **thorough**.

---

## 3. Surviving sub-agent failure

When a background agent dies mid-task (API rate-limit, crash, timeout):

- **Preserve the work first.** If the agent left **uncommitted** changes in its worktree, **commit them to its branch** (a clear `wip(...): SALVAGED` message) **before** doing anything else. The message says what remains.
- **Diagnose before salvage-vs-redo.** Check whether the branch base is **stale** (its raw diff then seems to *delete* recently merged work): confirm with `git merge-base --is-ancestor` and `git log base..origin/{{config:org.default_branch}}`.
- **Salvage if the work is coherent and substantial; redo if it's partial/tangled.** Salvage = commit → rebase onto the default branch → resolve conflicts → finish → verify → review.

---

## 4. Parallelism

- **Cap concurrent background agents.** Run a small fleet; queue the rest.
- **Sequence trust-path work.** Don't spawn a second agent into a trust-path slice while another trust-path agent is running.
- **Non-overlapping files.** Partition by file/area.
- **A blocking flake gates the whole pipeline.** If a flaky/red gate is blocking *every* PR's merge, fixing it is the **highest-priority** slice. Spawn the de-flake first; a skipped or loosened test is not a fix, and is on the [kept list](#decide-do-not-wait).

---

## 5. Discipline rails

These are non-negotiable:

- **Honor HOLDs.** Anything the principal said to hold — live-infrastructure migrations, security-posture flips (signing, mTLS, encryption enforcement), production deploys, destructive ops — **stays held**, no matter how ready the code looks. So does everything else on the [kept list](#decide-do-not-wait). Stage it; don't fire it.
- **Never self-grant authority.** Stay inside the named scope. No bonus refactors, no "while I'm in here", no flipping safety defaults to the secure-but-unrequested setting without asking.
- **Escalate, don't guess.** When a slice hits a decision on the [kept list](#decide-do-not-wait), or a blocker only the principal can clear, **leave it for the principal** with a crisp summary — don't invent a resolution and merge on it. With the principal present, the leading session asks them about any missing decision.
- **Escalate up, ask in one place.** A builder, a reviewer or a worker session that needs a decision from the principal hands it to the session that leads the run: the question, a recommendation, what each answer costs, and what waits for it. Then it takes the next slice. Only the leading session asks the principal, in one place that holds every open question, and it brings each answer back word for word. No question waits only in a worker's own session, an issue or a report. A permission prompt is reported up and never answered for the principal. At each look the supervisor asks every worker what waits for the principal. Record each answer by step 3 of the [`/rulings` skill](https://github.com/the-metafactory/compass-core/blob/main/claude/skills/rulings/SKILL.md#3-record) before a task follows from it.
- **One direct message for each new ask.** The leading session sends the principal one direct message for each new ask, an escalation (a stalled line is one, also when nothing is needed) or work that waits for the review of the principal, by the channel that the project names, when it can be acted on; never for progress, never twice, no secrets. It comes beside the one place that holds every open question, not in its stead. If the machine has no way to send it, the session says where the ask waits and hands it to one that can. No channel named counts as no way to send it. What stands in the one message before the principal leaves gets no second one.
- **Stop after two rounds.** After two `changes-requested` rounds on one PR (`sops/pr-review.md` § Severity → Verdict), stop and decide before dispatching a third: re-plan the slice, split the PR, or bring it to the principal. The decision gets recorded on the PR. During an unattended run the orchestrator takes it itself: re-plan, split, or one more round after a fresh-context agent has checked the mend. The open findings go with the work into any new PR, and its reviewer gets them; no part is merged that an open finding touches. One re-plan or split per slice (the parts of a split count as the same slice): if that is sent back twice too, park the slice with its findings and take the next one. A finding on the [kept list](#decide-do-not-wait) goes to the principal.
- **Never assert without verification.** No "merged", "deployed", "green", or "done" without evidence you produced with your own tools (CI status, test output, a diff, a live probe).
- **Ask before destructive / outward-facing actions** even mid-run — deletes, force-push, production deploy, sending external messages (the direct message to the principal, by the channel the project names and without private or customer data, is not one). Unattended ≠ unrestricted.

### What holds the bar

Two roles watch the quality. The orchestrator fills them, or gives each to a fresh-context agent:

- **Task master:** is this the right work, and what holds it up? Asks when the line is stalled.
- **Lifeguard:** is the pace costing quality? Reads three figures at each handover: the share of slices sent back by a review, the faults found after a merge, and the reverts. If faults after a merge or reverts are higher than at the last handover, the next run starts with fewer slices at once.

---

## 6. Morning handover

When the principal returns (or the queue drains), post one page to the team channel and/or the umbrella issue, from which they can reconstruct the whole night:

- **Merged:** one line and link per PR.
- **Decided:** every line of the decision log: what, why, and how to undo it.
- **Held:** what was deliberately *not* done and why (the HOLDs, deferrals).
- **Escalations:** the open questions from the kept list, each with the options, the recommendation and what it holds up; and how many you asked that you could have decided yourself.
- **In-flight:** agents still running, what they're on.
- **Quality:** the lifeguard's three figures ([§5](#what-holds-the-bar)).

---

*This SOP applies to any project that adopts compass-core. Channel names, the default branch, and the review procedure are configurable; the discipline rails in §5 and the default kept list are not.*
