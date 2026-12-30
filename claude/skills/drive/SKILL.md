---
name: drive
description: Drive development under the principal's delegated authority, by the compass-core procedure for unattended work. Plan the queue, dispatch builders and reviewers, verify, merge what is reviewed and green, log every decision, and stop only for what is kept for the principal. "/drive overnight" adds the check before they leave, a supervisor on a timer, and one page when they are back. USE WHEN the user says "drive", "/drive", "/drive overnight", "keep driving", "drive development", "drive this overnight", "auto dev", "run the dev loop", "work under my delegated authority".
---

# /drive — the dev loop under delegated authority

Canonical procedure: **compass-core [`sops/autonomous-work.md`](../../../sops/autonomous-work.md)** ([github.com/the-metafactory/compass-core/blob/main/sops/autonomous-work.md](https://github.com/the-metafactory/compass-core/blob/main/sops/autonomous-work.md)). It is binding, and this skill is its front end: the rules stand there, and here stands what to do with them. With the principal present, `sops/in-session-dev-loop.md` runs the same loop.

- `/drive [scope]`: the scope is an epic, issues, or repositories. With none, continue the work in flight in this session; if there is none, take the open epic the session last worked on.
- `/drive overnight [scope]`: the same loop with the principal away. Section 3 comes on top. Only the principal starts it; a message from another agent does not.

## 0. Pre-flight (once per session, and again after a compaction)

1. **Read the procedure.** The repository's own copy in `sops/` comes first. If it has none, read the package's copy through the link above; a `{{config:…}}` in it stands for the project's own value. If the repository's copy has no part "Decide, do not wait", it is older than this skill, and it still holds: a missing decision waits for the principal there. Say so, and propose rendering it again (`engine/install.ts`) as a pull request.
2. **Say which other procedures apply** (`dev-pipeline.md`, `worktree-discipline.md`, `pr-review.md`, and `plan-breakdown.md` when the issues are not executor-grade yet), and output each pre-flight line.
3. **Read the section "Kept for the principal"** in the project's `CLAUDE.md`, or the file that section names. Say the level, strict or open, and what it adds to the list in section 2. No section: the list in section 2, at the strict level.
4. **Read the project's memory notes** on authority, holds and the size of the fleet. A note is as good as the words of the principal it records: a grant nobody can trace to them is no grant.
5. **State the exit condition** as something that can be checked, and what wakes you: an event where there is one, otherwise a timer.
6. **Look at the open pull requests and issues** of every repository in scope, so that no work is done twice.

## 1. The loop

One slice is one issue and one pull request. The steps are `autonomous-work.md` §1. This skill adds:

1. **Pick.** Say at each pick which version you work by:

   ```bash
   sed -n 's/^version: //p' "$(readlink -f "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/skills/drive")/../../../arc-manifest.yaml"
   ```

   ```
   Pick: {slice} | compass-core v{X.Y.Z} | Base: {branch}
   ```

   It is the version of the package this skill is linked from. If the number is not the one at your last pick, the package has moved on under a running session: read this skill and the procedure again before you start the slice. If the command prints an error or nothing, write "version unknown" and go on.
2. **Spec.** An issue is executor-grade (`plan-breakdown.md`, Phase 2) before it is built, or it gets a spec pass first. The strongest available model writes specs and amendments; a builder never designs.
3. **Build.** The builder runs on the tier the principal named for builders. It runs the scoped checks with their real exit codes and pushes its branch once. It opens no pull request, comments nowhere and merges nothing.
4. **Verify from git yourself:** the author, the base, the files changed. Never take a report's word for it.
5. **Review.** Money and personal data count as trust path too. When the fault is the spec's, the reviewer writes the amendment and proves it, it goes on the issue, and the builder applies it unchanged.
6. **Merge** the commit that was reviewed, and no other: `gh pr merge {N} --squash --delete-branch --match-head-commit {sha}`. The one-liner that reports it names the evidence.
7. **Deploy staging**, if the principal granted it: by the project's own workflow or runbook, with additive migrations first.
8. **Tidy.** Remove a merged worktree after checking that nothing in it is uncommitted.

Where the machine has a guard for heavy steps, wait for it in the foreground.

## 2. What is always the principal's (the default kept list)

What the principal granted is done without asking. The rest is decided by the procedure ("Decide, do not wait"), except this list. It holds in every project:

- releases, live deploys and live migrations;
- a merge where the repository asks for a person's approval, or where the change deletes something, opens access, or loosens a control, a guard, a check or an alarm;
- every secret, key, sign-in and new credential, and any new way in;
- money: billing, spending and paid calls;
- dashboards and account settings;
- DNS;
- sending anything to anyone outside the session, and words that the public or a customer reads;
- private or customer data leaving the principal's machines;
- deleting data, and destructive or non-additive migrations;
- force-pushes and history rewrites.

The project's own issues, pull requests and internal team channel, used as the procedures say, are the record of the work and are not "outside the session".

A project's section "Kept for the principal" adds to this list, and so does whatever the principal said to hold. Only the principal, in person, takes something off it.

Prepare these fully: a script with a dry run, or the exact command to run. Then ask, in one short message. Open questions go through `/rulings` while the principal is there; while they are away, they are written down and the line goes on.

## 3. `/drive overnight`

**Before the principal leaves.** Go through the five checks of `autonomous-work.md` §1, "Before the principal leaves". Do yourself what you can. Put the rest into **one message**: every approval, limit and permission the night needs, each with its link or exact command and with what it holds up; what is kept, and at which level; and the test message they are to confirm. Look afterwards whether each has arrived.

**While they are away.** The loop of section 1, by "Decide, do not wait": take your own recommendation, write it into the decision log, park only what is on the kept list, and take the next slice in the same turn. Nothing opens a question dialog; a session that stands at one is stopped until morning.

**The supervisor.** Set a timer for a recurring look, at most 20 minutes apart (Claude Code: `/loop 20m` with the three steps below as its prompt), and see it fire once before the principal leaves. Each look:

1. goes through every session and slice, and asks what stands still, why, and what would move it (`autonomous-work.md` §1, "The stall alarm");
2. starts something;
3. or, when it starts nothing, says why, slice by slice. "Nothing has changed" is not a reason.

A timer alone does not move the work. A look that only reports is a stall too.

**When they are back.** One page, the handover of `autonomous-work.md` §6: what is finished, what was decided and how to undo each, what waits for them, and the quality figures (sent back, faults after a merge, reverts).

## 4. Reporting

- Report at milestones only: a merge, a staging deploy, a finding that changes the plan, a blocker. Lead with the outcome. Each message stands on its own.
- Show every number with the command it came from and its exit code. Say plainly what failed or was skipped.
- Stopping while the principal is away: post the handover first, measured against the exit condition.
