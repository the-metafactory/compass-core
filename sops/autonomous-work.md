# SOP: Autonomous Work

**Purpose:** How the primary agent drives a delegated body of work to completion **unattended** — the principal asleep or away — merging slices safely without supervision, while staying inside the authority that was actually granted.
**Audience:** The primary agent entrusted with an unattended, multi-slice run. Sub-agents spawned by the loop follow the per-slice steps but do not themselves merge or self-extend scope.
**Configurable via:** `compass.config.yaml` (`org.default_branch`, `channels.team`)
**Related:** [`in-session-dev-loop.md`](./in-session-dev-loop.md) (the attended variant — same loop, live narrative), [`plan-breakdown.md`](./plan-breakdown.md) (produces the slice queue this drains), [`dev-pipeline.md`](./dev-pipeline.md), [`worktree-discipline.md`](./worktree-discipline.md), [`pr-review.md`](./pr-review.md), [`versioning.md`](./versioning.md), [`retrospective-and-process-mining.md`](./retrospective-and-process-mining.md)

---

## Activation

Activate **only** when the principal delegates a body of work with explicit unattended authority — e.g. *"drive this through, I'm going to bed"*, *"do this autonomously"*, *"keep going until it's merged"*. The work is done under the principal's delegated authority, **scoped to the work named**. It is not a licence to invent new scope, flip safety toggles, or take destructive/outward-facing actions the principal did not authorise (see [§5 Discipline rails](#5-discipline-rails)).

## Pre-flight

After reading this SOP, output:

```
SOP: autonomous-work | Slices: {N} queued | Review: pr-review (+adversarial on trust-path) | Report: {{config:channels.team}} | Holds: {what the principal said to hold}
```

If you cannot name what is held, re-read the principal's instruction before starting — an unstated hold is the most common way autonomous runs overstep.

---

## 1. The loop (per slice)

Ground truth → build → review → gate → merge → report → sync → next.

1. **Scope from ground truth.** Pick the next **unblocked** slice from the task list / ready queue / issue dependency order. Never invent slices not in the plan, and never work a slice whose need does not exist yet. A slice whose need is built but not merged can start: see [Keep the work moving](#keep-the-work-moving). "Do the rest" means finish the named scope, not expand it.
2. **Build in isolation.** Spawn a **worktree-isolated** sub-agent per slice (see [`worktree-discipline.md`](./worktree-discipline.md)). Tests first; the branch must come back gate-clean. Parallel agents must touch **non-overlapping files**. The brief points at `sops/dev-pipeline.md`'s **Detector-driven changes** section: a change made only to quiet a scanner is refused, and every red met gets reported back for the PR's *Detector hits* section.
3. **Review proportional to risk.**
   - **Before the review:** a fresh-context sub-agent runs the **Check before review** (`sops/dev-pipeline.md`), and what it finds is fixed first.
   - **Every slice:** the project's review procedure — see [`pr-review.md`](./pr-review.md). If your project ships a review skill or automation, use it rather than reviewing by hand.
   - **Trust-path / security-sensitive code** (auth, signing, crypto, key material, boot/verify gates, anything that fails *open* if wrong): **additionally** run an **independent adversarial review** — a second agent prompted to *refute and break* the change, defaulting to "refuted" when uncertain. Treat blockers **FIX-FIRST**: fix before merge, never "merge then follow up".
4. **Gate-verify before merge.** Rebase onto `origin/{{config:org.default_branch}}`, then confirm **all** checks green: lint, type check, full CI. **Never merge through a red gate.** If a check fails on a *known, unrelated* flake, confirm by **re-run** — do not force-merge past it with an admin override. If the failure is real (even pre-existing, even another author's), **fix it** (file + fix or file + flag); a red default branch blocks everyone.
5. **Merge.** Squash (`gh pr merge --squash --delete-branch`); remove the worktree. A change that needs a person's approval (**Check before review**, question 9) waits for it.
6. **Report.** Post a **one-liner** to the team channel (`{{config:channels.team|}}`): verdict + counts + deep link. The full review/decision output goes to the PR or issue — the durable record lives on the git host; the channel carries the pointer, not the prose.
7. **Sync state.** Tick the task list **and** the issue/plan checkbox — both, every time. The task list must always reflect reality; no stale "in-progress" on finished work.
8. **Next slice.** Repeat until the queue is drained, or until every slice left waits on a hold or an escalation. One slice that waits does not stop the loop.

### Keep the work moving

The orchestrator's main purpose is that work moves through the pipeline. Building, reviewing and merging are how; a session that only guards the gates has not done its job.

- **A wait holds one slice, never the line.** When a slice waits for the principal, a check or another session, step over it and take the next one in the same turn.
- **Build on what waits.** "Blocked by" means that the code is missing, not that it is not on `{{config:org.default_branch}}` yet. A slice that needs a waiting one starts from that one's branch, and its brief names the base. Finished slices that belong together are joined on a shared branch, each reviewed before it joins. The principal's approval of the whole is still needed before it is merged.
- **At every look, ask what stands still, why, and what would move it.** "Nothing has changed" is a finding to act on, not a result to report. A look ends with something started, or with the reason why nothing can be, slice by slice.
- **Fill a free place in the same turn.** When a sub-agent reports back, dispatch what follows from its report first (review, fixes, merge), then the next slice, within the cap of [§4](#4-parallelism).
- **Before the principal leaves, look for the one thing that would stop the rest.** A single approval that everything hangs on is settled while they are there, or the run is planned round it.
- **Ask for few, whole things.** One approval for a finished piece of work, not one for each part, and none for work whose known gaps are still open: closing them is the next slice.
- **Moving is not merging past a gate.** The way round a wait is other work, never a way round the reason for it. The review, the checks and [§5](#5-discipline-rails) stand as they are.

---

## 2. Scaling review to the ask

| The principal asked for… | Review depth |
|---|---|
| a quick fix / mechanical change | single review pass (`pr-review.md` → StandardReview) |
| a feature slice | full review pass (`pr-review.md` → FullReview), fixes applied before merge |
| **trust-path / security / "be thorough" / "audit"** | full review **+ independent adversarial review** (refute-to-kill), FIX-FIRST on blockers |

When unsure, lean **thorough**. The cost of an extra review pass is minutes; the cost of an unattended bad merge is the principal waking up to a broken default branch.

---

## 3. Surviving sub-agent failure

Background agents die mid-task (API rate-limit, crash, timeout). When one does:

- **Preserve the work first.** If the agent left **uncommitted** changes in its worktree, **commit them to its branch** (a clear `wip(...): SALVAGED` message) **before** doing anything else — never let effort evaporate. Note in the message that it is incomplete and what remains.
- **Diagnose before salvage-vs-redo.** Check whether the branch base is **stale** (commits merged to `origin/{{config:org.default_branch}}` since it forked) — a stale base makes a raw diff look like it *deletes* recently-merged work when it only lacks it. Confirm with `git merge-base --is-ancestor` and `git log base..origin/{{config:org.default_branch}}` before judging the change.
- **Salvage if the work is coherent and substantial; redo if it's partial/tangled.** Salvage = commit → rebase onto the default branch → resolve conflicts → finish → verify → review. Redo from a fresh default branch when the salvage cost exceeds a clean re-run.

---

## 4. Parallelism

- **Cap concurrent background agents.** Too many in flight invites API rate-limiting — and a rate-limited agent can die mid-task (see §3). Run a small fleet; queue the rest.
- **Sequence trust-path work.** Don't spawn a second agent into a trust-path slice while another trust-path agent is running — serialise so an adversarial review has a stable target and rate-limit risk stays low.
- **Non-overlapping files.** Two agents editing the same file in parallel will conflict at merge. Partition by file/area.
- **A blocking flake gates the whole pipeline.** If a flaky/red gate is blocking *every* PR's merge, fixing it is the **highest-priority** slice — it unblocks everything else. Spawn the de-flake first.

---

## 5. Discipline rails

These are non-negotiable, and they are the difference between trusted autonomy and a revoked grant:

- **Honor HOLDs.** Anything the principal said to hold — live-infrastructure migrations, security-posture flips (signing, mTLS, encryption enforcement), production deploys, destructive ops — **stays held**, no matter how ready the code looks. Stage it; don't fire it.
- **Never self-grant authority.** Stay inside the named scope. No bonus refactors, no "while I'm in here", no flipping safety defaults to the secure-but-unrequested setting without asking.
- **Escalate, don't guess.** When a slice hits genuine ambiguity, a missing decision, or a blocker only the principal can clear, **leave it for the principal** with a crisp summary — don't invent a resolution and merge on it.
- **Stop after two rounds.** After two `changes-requested` rounds on one PR (`sops/pr-review.md` § Severity → Verdict), stop and decide — before dispatching a third — one of: re-plan the slice, split the PR, or bring it to the principal. A third round is a decision, not a default, and the decision gets recorded on the PR. #34 ran five request-changes rounds with no such checkpoint recorded. Round 1 (F1) blocked on a real regression, and rounds 3–5 each also carried a false-claim blocker under Severity → Verdict § 4's criterion 3 (H3, J3, K1) — but the deliberate-evasion constructions in rounds 3 and 4 (H1's NUL-byte exemption, J1's phantom file header) would have been recorded as `info` under A2, not blockers, had #32 stated a threat model up front.
- **Never assert without verification.** No "merged", "deployed", "green", or "done" without evidence you produced with your own tools (CI status, test output, a diff, a live probe). Unattended is exactly when unverified claims do the most damage.
- **Ask before destructive / outward-facing actions** even mid-run — deletes, force-push, production deploy, sending external messages. Unattended ≠ unrestricted.

---

## 6. Morning handover

When the principal returns (or the queue drains), post a single handover to the team channel and/or the umbrella issue:

- **Merged:** PRs landed, one line each (with links).
- **Held:** what was deliberately *not* done and why (the HOLDs, deferrals).
- **Escalations:** anything waiting on a principal decision, with the options.
- **In-flight:** agents still running, what they're on.

During an unattended run, every decision the agent needs is recorded as an open ruling for the principal to review.

The principal should be able to reconstruct the whole night from that one message without reading the transcript.

---

*This SOP applies to any project that adopts compass-core. Channel names, the default branch, and the review procedure are configurable; the discipline rails in §5 are not.*
