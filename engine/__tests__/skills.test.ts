/**
 * Guard for the shipped skills.
 *
 * arc links a skill into ~/.claude only when arc-manifest.yaml declares it
 * under `provides.files`. A skill directory without an entry is in the package
 * and on no machine, and nothing else says so. So this test holds the
 * directories, the manifest and the places that name the skills in step.
 *
 * SKILLS is written out on purpose: comparing the manifest with the directory
 * listing alone would stay green when a skill and its entry go together.
 */

import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { parse } from "yaml";

const REPO = resolve(import.meta.dir, "..", "..");
const read = (...path: string[]) => readFileSync(join(REPO, ...path), "utf8");

/** Skill directory → the name arc links it under. */
const SKILLS: Record<string, string> = {
  drive: "drive",
  governance: "Governance",
  "plan-breakdown": "plan-breakdown",
  rulings: "rulings",
};

const manifest = parse(read("arc-manifest.yaml")) as {
  description: string;
  provides: { files: Array<{ source: string; target: string }> };
};

describe("arc-manifest.yaml declares what the package ships", () => {
  test("claude/skills/ holds exactly the known skills", () => {
    const dirs = readdirSync(join(REPO, "claude", "skills"), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name);
    expect(dirs.sort()).toEqual(Object.keys(SKILLS).sort());
  });

  test("provides.files links every skill and the subagent, and nothing else", () => {
    const expected = Object.entries(SKILLS).map(([dir, name]) => ({
      source: `claude/skills/${dir}`,
      target: `~/.claude/skills/${name}`,
    }));
    expected.push({
      source: "claude/agents/governance.md",
      target: "~/.claude/agents/governance.md",
    });
    const bySource = (a: { source: string }, b: { source: string }) =>
      a.source.localeCompare(b.source);
    expect([...manifest.provides.files].sort(bySource)).toEqual(expected.sort(bySource));
    for (const { source } of manifest.provides.files) {
      expect(existsSync(join(REPO, source))).toBe(true);
    }
  });

  for (const dir of Object.keys(SKILLS)) {
    test(`${dir}: the frontmatter parses, and the manifest and README name it`, () => {
      const front = read("claude", "skills", dir, "SKILL.md").match(/^---\n([\s\S]*?)\n---\n/);
      const meta = parse(front?.[1] ?? "") as { name: string; description: string };
      expect(meta.name).toBe(dir);
      expect(meta.description.length).toBeGreaterThan(0);
      expect(manifest.description).toContain(dir);
      expect(read("README.md")).toContain(`| \`${dir}\` |`);
    });
  }
});

describe("/drive points at the procedure", () => {
  const skill = read("claude", "skills", "drive", "SKILL.md");
  const sop = read("sops", "autonomous-work.md");

  test("every part of the procedure it sends the reader to exists", () => {
    for (const part of [
      "Decide, do not wait",
      "Before the principal leaves",
      "The stall alarm",
    ]) {
      expect(skill).toContain(`"${part}"`);
      expect(sop).toContain(`\n### ${part}\n`);
    }
  });

  test("the default kept list stands in section 2, where the procedure says it does", () => {
    expect(sop).toContain("the default list in section 2 of the [`/drive` skill]");
    expect(skill).toMatch(/\n## 2\. [^\n]*default kept list[^\n]*\n/);
  });

  /**
   * One word or two for each thing the default kept list must name, so that a
   * line can be reworded and not dropped. The second half takes each line out in
   * turn: a line that no entry of KEPT notices is a line nothing holds.
   */
  test("the default kept list is whole", () => {
    const KEPT = [
      /^- releases/i, /live deploys/i, /live migrations/i,
      /freeze on merging/i,
      /person's approval/i, /loosens/i, /opens access/i,
      /rules this work runs by/i, /branch rules/i,
      /secret/i, /credential/i,
      /money/i,
      /account settings/i,
      /DNS/,
      /outside the session/i, /to the public/i,
      /customer data/i,
      /deleting data/i, /destructive/i,
      /force-push/i, /history rewrite/i,
    ];
    const section = skill.split(/\n## 2\. /)[1]?.split("\n## ")[0] ?? "";
    const items = section.split("\n").filter((line) => line.startsWith("- "));
    const missing = (lines: string[]) =>
      KEPT.filter((word) => !lines.some((line) => word.test(line))).map(String);

    expect(items.length).toBeGreaterThan(0);
    expect(missing(items)).toEqual([]);
    for (const item of items) {
      expect({ item, noticed: missing(items.filter((i) => i !== item)).length > 0 }).toEqual({
        item,
        noticed: true,
      });
    }
  });

  test("the CLAUDE.md template shows the project's own section, at the strict level", () => {
    const tpl = read("templates", "CLAUDE.md.template");
    const section = tpl.slice(tpl.indexOf("\n## Kept for the principal\n") + 1).split("\n## ")[0];
    expect(section).toStartWith("## Kept for the principal\n");
    expect(section).toContain("- **Level:** strict.");
  });
});
