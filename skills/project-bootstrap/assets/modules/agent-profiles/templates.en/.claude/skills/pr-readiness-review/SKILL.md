---
name: pr-readiness-review
description: Check before opening or merging a PR that the issue, change, branch, PR and ADR chain is complete, the PR template is filled in and CI is green. Read-only: returns a link / status / fix table. Run by `qa-engineer`.
---

# PR check before the merge

Check described in `docs/workflow.md`. You modify nothing and use no `gh` command that writes.

@@module:issue-source
- Current branch (`git branch --show-current`) in the format `<type>/<issue>-<slug>`.
@@end
@@module:jira-source
- Current branch (`git branch --show-current`) in the format `<type>/<KEY-N>-<slug>`.
@@end
@@module:dependabot
@@module:issue-source
- Exception: a `dependabot/…` branch (title `ci(deps): …`) does not follow `<type>/<issue>-<slug>` and has neither an issue nor `Closes #N`.
@@end
@@module:jira-source
- Exception: a `dependabot/…` branch (title `ci(deps): …`) does not follow `<type>/<KEY-N>-<slug>` and has neither an issue nor `Refs <KEY-N>`.
@@end
@@end
@@module:release
@@module:issue-source
- Exception: a `release-please--…` branch (title `chore(main): release X.Y.Z`) does not follow `<type>/<issue>-<slug>` and has neither an issue nor `Closes #N`.
@@end
@@module:jira-source
- Exception: a `release-please--…` branch (title `chore(main): release X.Y.Z`) does not follow `<type>/<KEY-N>-<slug>` and has neither an issue nor `Refs <KEY-N>`.
@@end
@@end
@@module:issue-source
- Exception: a plugin update PR, recognized by a title that starts with `chore: update project-bootstrap to` or a branch that starts with `chore/update-bootstrap-`, does not follow `<type>/<issue>-<slug>` and has no issue of its own (no `Closes #N`). Expected form: branch `chore/update-bootstrap-<version>`, title `chore: update project-bootstrap to <version>` followed by `(#N, …)` when the version delivers issues of the repository, one `Refs #N` line per issue of the title. It is "inconsistent" if its title does not have the form `chore: update project-bootstrap to <version>` with the version of its branch, if its branch is not `chore/update-bootstrap-<version>`, if its body carries `Closes #N`, or if the numbers of the title differ from the `Refs #N` lines.
@@module:openspec
  It has no OpenSpec change.
@@end
@@module:jira
  With the `jira` module, the `scripts/check-jira-key.mjs` check of the `pr-title` job refuses this PR: no workaround is provided.
@@end
@@end
@@module:openspec
@@module:issue-source
- OpenSpec change `openspec/changes/<issue>-<slug>/` (or archived under `openspec/changes/archive/`) whose `proposal.md` starts with `Issue: #<issue>` and `ADR: …`.
@@end
@@module:jira-source
- OpenSpec change `openspec/changes/<key-n>-<slug>/` (or archived under `openspec/changes/archive/`) whose `proposal.md` starts with `Ticket: <KEY-N>` and `ADR: …`.
@@end
@@end
@@module:archgate
- Each cited ADR exists (`archgate adr show <id>`).
@@end
- Commits in Conventional Commits format (`git log main..HEAD --oneline`).
- Governance files: list the branch's files (`git diff --name-only main...HEAD`) and pick those whose path, compared from the repository root ignoring case, is `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `release-please-config.json`, `.release-please-manifest.json`, `openspec/config.yaml` or `openspec/config.yml`, or lies under `.archgate/`, `.bootstrap/`, `.claude/`, `.github/`, `.githooks/`, `openspec/schemas/` or `.proposals/` (the exclusion of the plugin templates rests on the first segment of the path: a path that starts with `skills/` is neither `.claude/…`, nor `.github/…`, nor `docs/workflow.md`; `skills/…/templates/docs/workflow.md` and `skills/…/templates/.claude/agents/x.md` are not picked). Excluded: `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/` and `.git/` (absent from `git diff --name-only`: it is the repository itself, not a tracked file). The three dots of `main...HEAD` compare the branch to its common starting point with `main`: only what the branch changed is picked, even if `main` has moved on; `main..HEAD` (two dots), used for the commits, lists the branch's commits.
- Origin of governance files: for each file picked, the PR cites an admitted origin: proposal applied by the user, plugin phase 5, session without a main agent, `openspec update`, an Archgate write, Dependabot PR or release-please PR. Without a trace, the link is "missing" (fix: ask the author for the trace). A file under `.proposals/` is always flagged: added despite the `.gitignore` (`git add -f`), it is to be removed with `git rm --cached`. For `.bootstrap/`, a line "`.bootstrap/base/`: phase 5" is enough only if `git log main..HEAD -- .bootstrap/base/` lists only commits the PR attributes to phase 5 and `.bootstrap/manifest.json` changes in the branch, traced alone; otherwise each base is traced. `manifest.json`, `checks.json` and `run-checks.mjs` are traced one by one, never with the bases.
@@module:issue-source
- The PR if any (`gh pr view` and `gh pr checks`): Conventional Commits title, `Closes #<issue>` in the body (`Refs #N` instead of `Closes #<issue>` for a plugin update PR), template checklist filled in, checks green.
@@end
@@module:jira-source
- The PR if any (`gh pr view` and `gh pr checks`): Conventional Commits title, `Refs <KEY-N>` in the body, template checklist filled in, checks green.
@@end
- The quality check passes (same commands as `.claude/hooks/quality-gate.mjs`).
@@module:arc42
- If the change touches the architecture: impacted arc42 sections cited in the PR.
@@end
- Return a link / status (OK, missing, inconsistent) / proposed fix table.
