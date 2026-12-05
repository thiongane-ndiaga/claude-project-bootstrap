#!/usr/bin/env node
// Tests du hook profile-guard.mjs (ARCH-011) : table des profils, écritures, shell, sous-agent et teammate.
// Lancé par tests/modules.test.mjs ou seul : node profile-guard.test.mjs
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const modules = path.join(here, "..", "..");

let failures = 0;
const check = (name, ok, detail = "") => {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok ? "" : ` — ${detail}`}`);
  if (!ok) failures++;
};

// projet d'essai : hooks copiés tels que le générateur les écrit
const project = path.join(mkdtempSync(path.join(tmpdir(), "pb-guard-")), "projet avec espace");
mkdirSync(path.join(project, ".claude", "hooks"), { recursive: true });
for (const [dir, file] of [["agent-profiles", "profile-guard.mjs"], ["claude", "read-only-bash.mjs"]]) {
  cpSync(path.join(modules, dir, "templates", ".claude", "hooks", file), path.join(project, ".claude", "hooks", file));
}
const guard = path.join(project, ".claude", "hooks", "profile-guard.mjs");

// dossiers réels des périmètres d'écriture : les cas de casse (#182) n'ont de sens que s'ils existent déjà
mkdirSync(path.join(project, "tests"), { recursive: true });
mkdirSync(path.join(project, "docs", "architecture"), { recursive: true });
// sonde du volume de l'essai, sans process.platform : la casse inversée d'un dossier existant (.claude) existe-t-elle ?
const caseInsensitive = existsSync(path.join(project, ".CLAUDE"));
// sur un volume insensible à la casse, le hook reprend la casse réelle (realpathSync.native) : même primitive, même volume
const restoresCase = caseInsensitive && path.basename(realpathSync.native(path.join(project, ".CLAUDE"))) === ".claude";
const volume = caseInsensitive ? (restoresCase ? "insensible à la casse, casse réelle reprise" : "insensible à la casse, casse réelle non reprise") : "sensible à la casse";
console.log(`volume de l'essai : ${volume}`);

// configuration utilisateur factice : le hook ne lit jamais la vraie (skills et plugins)
const config = path.join(path.dirname(project), "config-utilisateur");
mkdirSync(config, { recursive: true });
const env = { ...process.env, CLAUDE_PROJECT_DIR: project, CLAUDE_CONFIG_DIR: config, HOME: path.dirname(config), USERPROFILE: path.dirname(config) };

const run = (event) => {
  const res = spawnSync(process.execPath, [guard], { input: JSON.stringify({ cwd: project, ...event }), encoding: "utf8", env });
  return { code: res.status, err: res.stderr };
};
const write = (agent, file, tool = "Write") => run({ agent_type: agent, tool_name: tool, tool_input: { file_path: file } });
const shell = (agent, command, tool = "Bash") => run({ agent_type: agent, tool_name: tool, tool_input: { command } });

// écritures
check("architect : écriture dans docs/architecture/ permise", write("architect", path.join(project, "docs", "architecture", "adrs", "x.md")).code === 0);
check("architect : chemin relatif permis", write("architect", "docs/architecture/arc42/05.md").code === 0);
const outside = write("architect", path.join(project, "src", "x.js"));
check("architect : écriture hors périmètre refusée (code 2, chemin nommé)", outside.code === 2 && /src\/x\.js/.test(outside.err), outside.err);
check("qa-engineer : écriture dans tests/ et test/ permise", write("qa-engineer", "tests/a.test.js").code === 0 && write("qa-engineer", "test/a.js", "Edit").code === 0);
check("qa-engineer : écriture dans src/ refusée", write("qa-engineer", "src/x.js").code === 2);
check("remontée de dossier refusée", write("architect", "docs/architecture/../../src/x.js").code === 2);
check("préfixe voisin refusé (docs/architecture-old/)", write("architect", "docs/architecture-old/x.md").code === 2);
check("chemin hors du projet refusé", write("architect", path.resolve(project, "..", "docs", "architecture", "x.md")).code === 2);
// tests/ et docs/architecture/ existent (voir le projet d'essai) : le résultat ne dépend plus de l'ordre des cas
const wantCase = restoresCase ? 0 : 2;
check(
  `casse différente (Tests/a.js, DOCS/architecture/x.md) avec tests/ et docs/architecture/ existants : ${restoresCase ? "permise" : "refusée"} (volume ${volume})`,
  write("qa-engineer", "Tests/a.js").code === wantCase && write("architect", "DOCS/architecture/x.md").code === wantCase,
);
// dossier jamais créé par le projet d'essai (seul tests/ existe) : refusé sur tout volume
check("casse différente, dossier absent (Test/a.js, test/ n'existe pas) : refusé sur tout volume", write("qa-engineer", "Test/a.js").code === 2);
check("dossier voisin tests-x/ refusé", write("qa-engineer", "tests-x/a.js").code === 2);
check("NotebookEdit et MultiEdit bornés", run({ agent_type: "qa-engineer", tool_name: "NotebookEdit", tool_input: { notebook_path: "src/n.ipynb" } }).code === 2 && write("qa-engineer", "src/x.js", "MultiEdit").code === 2);
check("écriture sans chemin refusée pour un profil", run({ agent_type: "architect", tool_name: "Write", tool_input: {} }).code === 2);

// shell
check("lecture seule permise (git status)", shell("qa-engineer", "git status").code === 0 && shell("architect", "git log --oneline").code === 0);
check("cat refusé (hors liste de lecture seule)", shell("architect", "cat README.md").code === 2);
check("commande composée refusée", shell("architect", "git status && rm -rf x").code === 2 && shell("qa-engineer", "git status; rm x").code === 2);
check("redirection refusée", shell("qa-engineer", "git log > x.txt").code === 2);
check("PowerShell borné comme Bash", shell("architect", "Remove-Item x", "PowerShell").code === 2 && shell("architect", "git status", "PowerShell").code === 0);

// commandes supplémentaires
const gate = "node .claude/hooks/quality-gate.mjs";
check("qa-engineer : quality-gate et run-checks permis", shell("qa-engineer", gate).code === 0 && shell("qa-engineer", "node .bootstrap/run-checks.mjs").code === 0 && shell("qa-engineer", "node .claude\\hooks\\quality-gate.mjs", "PowerShell").code === 0);
check("qa-engineer : archgate review-context avec options permis", shell("qa-engineer", "archgate review-context --base --run-checks").code === 0 && shell("qa-engineer", "archgate review-context --base main --domain architecture").code === 0);
check("architect : quality-gate refusé", shell("architect", gate).code === 2);
check("qa-engineer : options inconnues ou chaînage refusés", shell("qa-engineer", "archgate review-context --output x").code === 2 && shell("qa-engineer", `${gate} && rm x`).code === 2 && shell("qa-engineer", `${gate} --fix`).code === 2);
const adr = 'archgate adr create --title "Choix de la base" --domain architecture';
check("architect : archgate adr create permis", shell("architect", adr).code === 0);
check("qa-engineer : archgate adr create refusé", shell("qa-engineer", adr).code === 2);
check("architect : titre avec séparateur ou substitution refusé", ["archgate adr create --title \"a\" && rm x --domain d", 'archgate adr create --title "a; rm x" --domain d', 'archgate adr create --title "$(rm x)" --domain d', 'archgate adr create --title "a" --domain d extra'].every((c) => shell("architect", c).code === 2));
const injections = [
  'archgate adr create --title "x” (Remove-Item src -Recurse) “" --domain architecture', // guillemets typographiques : PowerShell évalue les parenthèses
  'archgate adr create --title "x" (Remove-Item src) --domain architecture',
  'archgate adr create --title "a`b" --domain architecture',
  'archgate adr create --title "a\nb" --domain architecture',
  'archgate adr create --title "a" --domain architecture --body "x"',
  'archgate adr create --title "a (b)" --domain architecture',
  'archgate adr create --title "" --domain architecture',
  'archgate adr create --title "a" --domain Architecture',
];
check("architect : injections par le titre ou les options refusées", injections.every((c) => shell("architect", c).code === 2 && shell("architect", c, "PowerShell").code === 2), injections.filter((c) => shell("architect", c).code !== 2).join(" | "));
check("architect : titres légitimes (accents, apostrophe, ponctuation) permis", ["Choix d'une base", "Décision : stockage, v2", "Règles de l’équipe"].every((t) => shell("architect", `archgate adr create --title "${t}" --domain architecture`).code === 0));
check("architect : archgate adr domain list permis", shell("architect", "archgate adr domain list").code === 0 && shell("architect", "archgate adr domain list --x").code === 2);
check("qa-engineer : archgate review-context --domain exige un domaine", shell("qa-engineer", "archgate review-context --domain").code === 2 && shell("qa-engineer", "archgate review-context --staged --strict --verbose").code === 0);

// agents et skills lançables
const launch = (agent, input) => run({ agent_type: agent, tool_name: "Agent", tool_input: input });
const skill = (agent, name) => run({ agent_type: agent, tool_name: "Skill", tool_input: { skill: name } });
check("architect et qa-engineer ne lancent aucun agent, anciens agents compris", ["architect", "qa-engineer"].every((n) => ["architecture-explorer", "arc42-keeper", "spec-reviewer", "general-purpose"].every((a) => launch(n, { subagent_type: a, prompt: "x" }).code === 2)));
// mécanisme conservé : un agent de la liste `agents` d'une entrée de la table est permis (copie du hook avec une liste renseignée)
{
  const copy = path.join(project, ".claude", "hooks", "profile-guard-liste.mjs");
  writeFileSync(copy, readFileSync(guard, "utf8").replace("agents: [],", 'agents: ["outil-x"],'));
  const viaCopy = (input) => spawnSync(process.execPath, [copy], { input: JSON.stringify({ cwd: project, agent_type: "architect", tool_name: "Agent", tool_input: input }), encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: project } }).status;
  check("agent de la liste permis, autre agent et agent nommé refusés", viaCopy({ subagent_type: "outil-x", prompt: "x" }) === 0 && viaCopy({ subagent_type: "outil-y" }) === 2 && viaCopy({ subagent_type: "outil-x", name: "n" }) === 2);
}
const gp = launch("architect", { subagent_type: "general-purpose", prompt: "x" });
check("general-purpose refusé, agent nommé dans le message", gp.code === 2 && /general-purpose/.test(gp.err), gp.err);
check("appel sans subagent_type (vaut general-purpose) refusé", launch("architect", { prompt: "x" }).code === 2 && launch("qa-engineer", {}).code === 2);
check("agent d'un autre profil refusé (qa-engineer ne lance pas arc42-keeper)", launch("qa-engineer", { subagent_type: "arc42-keeper" }).code === 2 && launch("architect", { subagent_type: "spec-reviewer" }).code === 2);
check("agent nommé ou d'équipe refusé même s'il est permis", launch("architect", { subagent_type: "arc42-keeper", name: "k" }).code === 2 && launch("qa-engineer", { subagent_type: "spec-reviewer", team_name: "t" }).code === 2);
check("noms hérités d'Object.prototype refusés comme agents", launch("architect", { subagent_type: "constructor" }).code === 2 && launch("architect", { subagent_type: "toString" }).code === 2);
check("architect : archgate:adr-author permis", skill("architect", "archgate:adr-author").code === 0);
check("architect : archgate:cli-reference permis, archgate:planner et archgate:reviewer refusés", skill("architect", "archgate:cli-reference").code === 0 && skill("architect", "archgate:planner").code === 2 && skill("architect", "archgate:reviewer").code === 2);
check("developer : skills d'apply permis (openspec-apply-change et opsx:apply)", skill("developer", "openspec-apply-change").code === 0 && skill("developer", "opsx:apply").code === 0);
check("developer : autres skills refusés (reviewer, adr-author, cli-reference, opsx:archive, opsx:sync, opsx:propose, openspec-propose, sans nom)", ["archgate:reviewer", "archgate:adr-author", "archgate:cli-reference", "opsx:archive", "opsx:sync", "opsx:propose", "openspec-propose", "openspec-apply-change-bis", ""].every((n) => skill("developer", n).code === 2));
check("developer : agent refusé même avec le skill permis", launch("developer", { subagent_type: "general-purpose" }).code === 2 && launch("developer", { subagent_type: "architect" }).code === 2);
check("architect : adr-options-comparison et arc42-update permis, spec-review et pr-readiness-review refusés", skill("architect", "adr-options-comparison").code === 0 && skill("architect", "arc42-update").code === 0 && skill("architect", "spec-review").code === 2 && skill("architect", "pr-readiness-review").code === 2);
check("qa-engineer : spec-review et pr-readiness-review permis, arc42-update, adr-options-comparison et la forme /spec-review refusés", skill("qa-engineer", "spec-review").code === 0 && skill("qa-engineer", "pr-readiness-review").code === 0 && skill("qa-engineer", "arc42-update").code === 2 && skill("qa-engineer", "adr-options-comparison").code === 2 && skill("qa-engineer", "/spec-review").code === 2);
check("skills non permis refusés (reviewer, onboard, sans nom, autre profil)", skill("architect", "archgate:onboard").code === 2 && skill("qa-engineer", "archgate:reviewer").code === 2 && skill("qa-engineer", "archgate:adr-author").code === 2 && run({ agent_type: "architect", tool_name: "Skill", tool_input: {} }).code === 2);
check("agent principal et autres agents peuvent lancer agents et skills", run({ tool_name: "Agent", tool_input: { subagent_type: "general-purpose" } }).code === 0 && launch("writer", { subagent_type: "general-purpose" }).code === 0 && skill("writer", "x").code === 0);

check("Task, ancien nom de l'outil Agent, est borné comme Agent", run({ agent_type: "architect", tool_name: "Task", tool_input: { subagent_type: "general-purpose" } }).code === 2 && run({ agent_type: "architect", tool_name: "Task", tool_input: { subagent_type: "arc42-keeper" } }).code === 2);
check("team_name seul refusé ; un profil ne lance ni un autre profil ni lui-même", launch("architect", { subagent_type: "arc42-keeper", team_name: "t" }).code === 2 && launch("architect", { subagent_type: "qa-engineer" }).code === 2 && launch("architect", { subagent_type: "architect" }).code === 2 && launch("qa-engineer", { subagent_type: "architect" }).code === 2);
check("agent de plugin préfixé et casse différente refusés", launch("architect", { subagent_type: "archgate:developer" }).code === 2 && launch("architect", { subagent_type: "Arc42-Keeper" }).code === 2 && launch("architect", { subagent_type: "" }).code === 2 && launch("architect", { subagent_type: null }).code === 2);

// la table ne contient plus les agents historiques (leurs méthodes sont dans architect et qa-engineer)
check("la table ne cite aucun agent historique", !/arc42-keeper|spec-reviewer|architecture-explorer|traceability-checker/.test(readFileSync(guard, "utf8")));
check("un agent absent de la table n'est pas borné (ancien agent resté dans un projet)", write("arc42-keeper", "src/x.js").code === 0 && launch("spec-reviewer", { subagent_type: "general-purpose" }).code === 0);

// profils optionnels : product-owner, developer, business-analyst
check("product-owner : n'écrit nulle part, shell en lecture seule", write("product-owner", "docs/x.md").code === 2 && write("product-owner", "src/x.js").code === 2 && shell("product-owner", "git log --oneline").code === 0 && shell("product-owner", "gh issue view 3").code === 0 && shell("product-owner", "rm x").code === 2 && shell("product-owner", "cat x").code === 2);
check("developer : écrit dans le code et les tests", write("developer", "src/a.js").code === 0 && write("developer", "tests/a.test.js").code === 0 && write("developer", "README.md").code === 0 && write("developer", "openspec/changes/12-x/tasks.md").code === 0);
const govern = ["docs/architecture/arc42/05.md", "docs/architecture/adrs/x.md", ".claude/settings.json", ".claude/hooks/profile-guard.mjs", ".archgate/config.json", ".github/workflows/ci.yml", ".bootstrap/manifest.json", "openspec/specs/x/spec.md", "openspec/config.yaml", "openspec/schemas/s/schema.yaml"];
check("developer : dossiers de gouvernance refusés", govern.every((f) => write("developer", f).code === 2), govern.filter((f) => write("developer", f).code !== 2).join(", "));
const dg = write("developer", ".claude/settings.json");
check("developer : le refus nomme le dossier de gouvernance", dg.code === 2 && /\.claude\//.test(dg.err), dg.err);
check("developer : contournements de casse et de points finals refusés", [".CLAUDE/settings.json", ".Claude/settings.json", "DOCS/Architecture/x.md", ".claude./settings.json", ".claude /settings.json", "docs/architecture./x.md", "OpenSpec/Specs/x.md"].every((f) => write("developer", f).code === 2));
check("developer : dossier voisin de gouvernance permis (docs/architecture-old/, openspec/changes/)", write("developer", "docs/architecture-old/x.md").code === 0 && write("developer", ".github-notes/x.md").code === 0);
check("developer : chemin hors du projet refusé", write("developer", path.resolve(project, "..", "ailleurs.txt")).code === 2 && write("developer", "../x.js").code === 2);
check("developer : shell non borné, aucun agent, seuls les skills d'apply", shell("developer", "npm test").code === 0 && shell("developer", "rm -rf build").code === 0 && launch("developer", { subagent_type: "general-purpose" }).code === 2 && skill("developer", "archgate:adr-author").code === 2);
const governance2 = ["CLAUDE.md", "claude.md", "AGENTS.md", ".git/hooks/pre-commit", ".git/config", ".githooks/pre-push", "docs/workflow.md", "openspec/config.yml", "openspec/changes/archive/2026-01-01-x/tasks.md", "release-please-config.json", ".release-please-manifest.json"];
check("developer : fichiers de gouvernance et de livraison refusés (CLAUDE.md, .git, .githooks, workflow, archive, release)", governance2.every((f) => write("developer", f).code === 2), governance2.filter((f) => write("developer", f).code !== 2).join(", "));
check("developer : un fichier exact n'en bloque pas un voisin (CLAUDE.md.bak, claude.mdx, docs/workflow.md.old)", ["CLAUDE.md.bak", "claude.mdx", "docs/workflow.md.old", "openspec/config.yaml.bak"].every((f) => write("developer", f).code === 0));
// propositions de modification de la gouvernance (#172) : dossier racine hors de writeExcept, ouvert à developer seul
check("developer : écrit sous .proposals/ (patch et copies a/ et b/ d'un fichier de gouvernance)", write("developer", ".proposals/x.patch").code === 0 && write("developer", ".proposals/x/b/.claude/settings.json").code === 0 && write("developer", ".proposals/x/a/docs/workflow.md").code === 0);
check("architect, qa-engineer, business-analyst et project-lead : écriture sous .proposals/ refusée", ["architect", "qa-engineer", "business-analyst", "project-lead"].every((n) => write(n, ".proposals/x.patch").code === 2 && write(n, ".proposals/x/b/CLAUDE.md").code === 2));
check("Liste d'exclusion sans .proposals/ : writeExcept du hook ne contient que des chemins de gouvernance", (() => {
  const m = /developer: \{ writeExcept: (\[[^\]]*\])/.exec(readFileSync(guard, "utf8"));
  const list = m ? JSON.parse(m[1]) : [];
  return list.length === 17 && !list.some((e) => /proposals/i.test(e)) && [".claude/", ".github/", ".githooks/", "docs/workflow.md", "claude.md", "agents.md"].every((e) => list.includes(e));
})());
check("qa-engineer : git diff --name-only main...HEAD (détection de pr-readiness-review) permis, git diff --output refusé", shell("qa-engineer", "git diff --name-only main...HEAD").code === 0 && shell("qa-engineer", "git diff --output=x.patch a b").code === 2);
check("developer : MultiEdit et NotebookEdit bornés comme Write", write("developer", ".claude/x", "MultiEdit").code === 2 && run({ agent_type: "developer", tool_name: "NotebookEdit", tool_input: { notebook_path: "docs/architecture/n.ipynb" } }).code === 2 && write("developer", "src/x.js", "MultiEdit").code === 0);
check("developer : remontée de dossier vers les specs refusée", write("developer", "openspec/changes/../specs/x/spec.md").code === 2);
check("chemin avec deux-points refusé (flux NTFS)", write("developer", ".claude::$INDEX_ALLOCATION/settings.json").code === 2 && write("developer", "src/a.txt:flux").code === 2 && write("qa-engineer", "tests/a.txt:flux").code === 2);
// chemins réels : jonction vers un dossier interdit, et noms courts 8.3 (Windows)
{
  mkdirSync(path.join(project, ".claude"), { recursive: true });
  mkdirSync(path.join(project, "src"), { recursive: true });
  let linked = false;
  try {
    symlinkSync(path.join(project, ".claude"), path.join(project, "src", "lien"), "junction");
    linked = true;
  } catch {
    console.log("skip jonction : création refusée par le système");
  }
  if (linked) check("developer : un lien ou une jonction vers un dossier de gouvernance est résolu et refusé", write("developer", "src/lien/settings.json").code === 2 && write("developer", "src/lien/nouveau/x.json").code === 2);
  if (linked) {
    mkdirSync(path.join(project, "tests"), { recursive: true });
    const outsideDir = path.join(path.dirname(project), "hors-projet");
    mkdirSync(outsideDir, { recursive: true });
    symlinkSync(outsideDir, path.join(project, "tests", "evasion"), "junction");
    check("qa-engineer : une jonction de tests/ vers l'extérieur du projet est refusée", write("qa-engineer", "tests/evasion/x.js").code === 2);
  }
  if (process.platform === "win32") {
    const listing = spawnSync("cmd", ["/c", "dir", "/x", "/a:d", project], { encoding: "utf8" }).stdout;
    const alias = /\s(\S+~\d)\s+\.claude\s*$/m.exec(listing)?.[1];
    if (alias) check("developer : le nom court 8.3 d'un dossier de gouvernance est refusé (" + alias + ")", write("developer", alias + "/settings.json").code === 2 && write("developer", alias + "/hooks/profile-guard.mjs").code === 2);
    else console.log("skip noms courts 8.3 : désactivés sur ce volume");
  }
}
check("business-analyst : formes réelles des skills OpenSpec (guillemets) et openspec context permis", shell("business-analyst", 'openspec new change "12-ma-feature"').code === 0 && shell("business-analyst", 'openspec instructions "proposal" --change "12-x" --json').code === 0 && shell("business-analyst", "openspec instructions proposal --change 12-x --json").code === 0 && shell("business-analyst", "openspec context --json").code === 0 && shell("business-analyst", "openspec context").code === 0);
check("business-analyst : variantes dangereuses refusées (substitution, chaînage, option inconnue)", ['openspec new change "$(rm x)"', "openspec new change x; rm y", 'openspec new change "a b"', "openspec instructions proposal --change x --output y", "openspec context --json && rm x", "openspec context --root /"].every((c) => shell("business-analyst", c).code === 2));
check("business-analyst : skills openspec-propose et openspec-update-change permis", skill("business-analyst", "openspec-propose").code === 0 && skill("business-analyst", "openspec-update-change").code === 0 && skill("business-analyst", "openspec-archive-change").code === 2);
check("business-analyst : écrit dans openspec/changes/ seulement", write("business-analyst", "openspec/changes/12-x/proposal.md").code === 0 && write("business-analyst", "openspec/specs/x/spec.md").code === 2 && write("business-analyst", "src/x.js").code === 2);
check("business-analyst : openspec new change et instructions permis, le reste refusé", shell("business-analyst", "openspec new change 12-ma-feature").code === 0 && shell("business-analyst", "openspec instructions proposal --change 12-x --json").code === 0 && shell("business-analyst", "openspec validate 12-x --strict --no-interactive").code === 0 && shell("business-analyst", "openspec archive 12-x").code === 2 && shell("business-analyst", "openspec new change x && rm y").code === 2);
check("business-analyst : skills opsx:propose et opsx:update permis, les autres refusés, aucun agent", skill("business-analyst", "opsx:propose").code === 0 && skill("business-analyst", "opsx:update").code === 0 && skill("business-analyst", "opsx:archive").code === 2 && skill("business-analyst", "archgate:adr-author").code === 2 && launch("business-analyst", { subagent_type: "spec-reviewer" }).code === 2);
check("profils optionnels : teammate nommé comme son profil, mêmes bornes", write("developer", ".claude/x").code === 2 && write("product-owner", "x").code === 2 && write("business-analyst", "src/x").code === 2);

// profils des lots 2a et 2b : acceptance-tester, scout, second-opinion, devops-engineer, compliance-reviewer (lecture seule, aucun lancement)
for (const n of ["acceptance-tester", "scout", "second-opinion", "devops-engineer", "compliance-reviewer"]) {
  check(`${n} : n'écrit nulle part, shell en lecture seule`, write(n, "docs/x.md").code === 2 && write(n, "src/x.js").code === 2 && write(n, "README.md", "Edit").code === 2 && shell(n, "git log --oneline").code === 0 && shell(n, "gh issue view 3").code === 0 && shell(n, "rm x").code === 2 && shell(n, "node .claude/hooks/quality-gate.mjs").code === 2 && shell(n, "node .bootstrap/run-checks.mjs").code === 2);
  check(`${n} : aucun agent ni skill lançable`, launch(n, { subagent_type: "general-purpose" }).code === 2 && launch(n, { subagent_type: "spec-reviewer" }).code === 2 && skill(n, "opsx:propose").code === 2);
}

// agents non bornés et entrées inattendues
check("agent principal (sans agent_type) non borné", run({ tool_name: "Write", tool_input: { file_path: "src/x.js" } }).code === 0 && run({ tool_name: "Bash", tool_input: { command: "rm -rf x" } }).code === 0);
check("agent hors de la table non borné", write("writer", "src/x.js").code === 0 && shell("developer", "npm test").code === 0);
check("noms hérités d'Object.prototype non bornés", write("constructor", "src/x.js").code === 0 && write("toString", "src/x.js").code === 0);
check("autres outils non concernés", run({ agent_type: "architect", tool_name: "Read", tool_input: { file_path: "src/x.js" } }).code === 0);
const garbage = spawnSync(process.execPath, [guard], { input: "pas du json", encoding: "utf8", env: { ...process.env, CLAUDE_PROJECT_DIR: project } });
check("entrée illisible : code 0", garbage.status === 0, String(garbage.status));

// teammate : agent_type est le nom du teammate, identique à celui du profil
check("teammate nommé comme son profil : mêmes refus et autorisations", write("qa-engineer", "src/x.js").code === 2 && write("qa-engineer", "tests/x.js").code === 0);
check("teammate nommé autrement : non borné (limite documentée)", write("qa", "src/x.js").code === 0);

// refus par défaut : racine inconnue, chemin absent
const noRoot = (() => {
  const env = { ...process.env };
  delete env.CLAUDE_PROJECT_DIR;
  const res = spawnSync(process.execPath, [guard], { input: JSON.stringify({ agent_type: "architect", tool_name: "Write", tool_input: { file_path: "docs/architecture/x.md" } }), encoding: "utf8", env });
  return res.status;
})();
check("racine du projet inconnue : refus (code 2)", noRoot === 2, String(noRoot));
check("agent non borné sans racine : code 0", (() => {
  const env = { ...process.env };
  delete env.CLAUDE_PROJECT_DIR;
  return spawnSync(process.execPath, [guard], { input: JSON.stringify({ agent_type: "writer", tool_name: "Write", tool_input: { file_path: "x" } }), encoding: "utf8", env }).status === 0;
})());

// project-lead (#141) : agent principal borné par la table
const lead = (command, tool = "Bash") => shell("project-lead", command, tool);
check("project-lead : aucune écriture, quel que soit l'outil", ["Write", "Edit", "MultiEdit"].every((t) => write("project-lead", "src/x.js", t).code === 2 && write("project-lead", "docs/architecture/x.md", t).code === 2) && run({ agent_type: "project-lead", tool_name: "NotebookEdit", tool_input: { notebook_path: "n.ipynb" } }).code === 2);
check("project-lead : lecture seule permise", lead("git status").code === 0 && lead("gh pr view 5").code === 0 && lead("openspec list", "PowerShell").code === 0);
{
  const refused = lead("git commit -m x");
  check("project-lead : shell d'écriture refusé avec invitation à déléguer", ["rm x", "git commit -m x", "Set-Content x y", "gh api repos/x", "gh release create v1"].every((c) => lead(c).code === 2) && /developer/.test(refused.err), refused.err);
}
// push lancé par l'utilisateur (#213, ARCH-023) : refusé à project-lead (code 2), le message n'est pas vérifié (phrase commune à tous les refus du shell)
check("project-lead : git push refusé (code 2), seul l'utilisateur pousse", ["git push", "git push -u origin x"].every((c) => lead(c).code === 2));
check("project-lead : pilotage permis", ["openspec archive 141-x --yes", gate, "node .bootstrap/run-checks.mjs", "archgate review-context --base --run-checks", "archgate session-context", "archgate session-context --max-entries 5"].every((c) => lead(c).code === 0));
check("project-lead : archivage sans --yes ou chaîné refusé", lead("openspec archive 141-x").code === 2 && lead("openspec archive 141-x --yes && rm y").code === 2 && lead("openspec archive 141-x --yes; Remove-Item y", "PowerShell").code === 2);
check("project-lead : gh issue et gh pr permis", ["gh pr merge 5 --squash", "gh pr merge 5 --squash --delete-branch", "gh pr create --fill", "gh issue create --title \"Titre simple\" --body-file corps.md", "gh issue create -t \"Titre (simple)\" --body-file=docs/corps.md", "gh issue comment 5 --body-file c.md", "gh issue edit 5 --add-label enhancement", "gh pr ready 5", "gh issue close 5", "gh issue reopen 5"].every((c) => lead(c).code === 0));
check("project-lead : options gh dangereuses refusées", ["gh pr merge 5 --admin", "gh pr merge 5 --admin=true", "gh pr create -dw", "gh pr create -w", "gh pr create --web", "gh issue create --body x", "gh issue create -b x", "gh issue create --body=x", "gh issue comment 5 --repo a/b", "gh issue comment 5 -R a/b", "gh issue comment 5 --delete-last", "gh issue comment 5 --editor", "gh issue comment 5 -e"].every((c) => lead(c).code === 2));
check("project-lead : chaîne entre guillemets seulement après --title, -t ou --subject", lead("gh issue create \"Titre\"").code === 2 && lead("gh issue create --label \"x y\"").code === 2 && lead("gh pr merge 5 --subject \"feat(x): y (#5)\"").code === 0);
check("project-lead : injection par chaîne, séparateur ou saut de ligne refusée", ["gh issue create --title \"a $(rm x)\"", "gh issue create --title \"a `rm x`\"", "gh issue create --title \"a \\\"b\\\"\"", "gh issue create --title “a (b)”", "gh pr merge 5 --squash; Remove-Item x", "gh pr merge 5 --squash && rm x", "gh pr merge 5 | tee x", "gh pr merge 5 > x", "gh pr merge 5\nrm x"].every((c) => lead(c).code === 2) && lead("gh pr merge 5 --squash; Remove-Item x", "PowerShell").code === 2);
check("project-lead : --body-file limité à un chemin relatif sans ..", ["gh issue create --body-file ../x", "gh issue create --body-file a/../../x", "gh issue create --body-file /etc/x", "gh issue create --body-file ~/.env", "gh issue create --body-file C:/x", "gh issue create --body-file -", "gh issue create -F ../x", "gh issue create --body-file=../x"].every((c) => lead(c).code === 2) && lead("gh issue create -F corps.md").code === 0 && lead("gh issue create --body-file ./corps.md").code === 0);
check("project-lead : lance les profils, nommés comme leur type", ["architect", "qa-engineer", "developer"].every((a) => launch("project-lead", { subagent_type: a, prompt: "x" }).code === 0 && launch("project-lead", { subagent_type: a, name: a, prompt: "x" }).code === 0 && launch("project-lead", { subagent_type: a, name: a, team_name: "eq", prompt: "x" }).code === 0));
check("project-lead : agents hors profils refusés", ["general-purpose", "Explore", "Plan", "archgate:planner", "project-lead", "arc42-keeper"].every((a) => launch("project-lead", { subagent_type: a, prompt: "x" }).code === 2) && launch("project-lead", { prompt: "x" }).code === 2);
check("project-lead : nom absent, différent du type, ou second-opinion en teammate refusés", launch("project-lead", { subagent_type: "architect", name: "x", prompt: "x" }).code === 2 && launch("project-lead", { subagent_type: "architect", team_name: "eq", prompt: "x" }).code === 2 && launch("project-lead", { subagent_type: "second-opinion", name: "second-opinion", prompt: "x" }).code === 2 && launch("project-lead", { subagent_type: "second-opinion", prompt: "x" }).code === 0 && launch("project-lead", { subagent_type: "general-purpose", name: "general-purpose", prompt: "x" }).code === 2);
check("project-lead : l'outil Task est borné comme Agent", run({ agent_type: "project-lead", tool_name: "Task", tool_input: { subagent_type: "developer" } }).code === 0 && run({ agent_type: "project-lead", tool_name: "Task", tool_input: { subagent_type: "general-purpose" } }).code === 2);
check("project-lead : skills non bornés, les autres profils restent bornés", skill("project-lead", "archgate:lessons-learned").code === 0 && skill("project-lead", "opsx:explore").code === 0 && skill("qa-engineer", "archgate:lessons-learned").code === 2 && skill("developer", "opsx:explore").code === 2);
check("un profil sans namedAgents refuse toujours un agent nommé", launch("architect", { subagent_type: "architect", name: "architect" }).code === 2 && launch("developer", { subagent_type: "architect", name: "architect" }).code === 2);

// message de refus du shell pour un chemin de gouvernance (#192, ARCH-021) : français puis anglais, mêmes cas, mêmes chemins détectés
const GOVERNANCE = ["CLAUDE.md", "AGENTS.md", "docs/workflow.md", ".claude/", ".github/", ".githooks/", ".archgate/", "openspec/config.yaml", "openspec/config.yml", "openspec/schemas/", "release-please-config.json", ".release-please-manifest.json"];
const WITH_WRITER = [".bootstrap/", ".git/", "docs/architecture/", "openspec/specs/", "openspec/changes/archive/"];
const governanceCases = {
  list: GOVERNANCE.flatMap((entry) => {
    const concrete = entry.endsWith("/") ? entry + "x" : entry;
    return [concrete, concrete.toUpperCase(), concrete.replace(/\//g, "\\")].map((p) => `rm ${p}`);
  }),
  folders: ["rm -r .github", "rm -r .claude", "rm -r openspec/schemas"],
  stuck: ["rm ./CLAUDE.md", "rm .\\.github\\x", "rm CLAUDE.md;", "echo x >CLAUDE.md", "Set-Content CLAUDE.md x", "rm .claude/settings.json", "rm .github/workflows/ci.yml", "git apply .proposals/x.patch"],
  generic: [
    "rm docs/architecture/adrs/x.md", "rm openspec/specs/x/spec.md", "rm .bootstrap/x", "rm .proposals/x/b/.claude/settings.json", "rm .proposals/x.patch", "rm src/.claude/x",
    "rm .claudeignore", "rm .github-x", "rm CLAUDE.md.bak", "rm xCLAUDE.md", "rm C:/r/CLAUDE.md", "rm x", "gh api repos/x", "Set-Content x y", "git commit -m x",
  ],
};

// alignement de la puce « Fichiers de gouvernance » de pr-readiness-review sur developer.writeExcept (#199, ARCH-022, décision 5)
// Références écrites ici : le partage exact des dix-sept entrées entre la partie relevée et la phrase d'exclusion.
const PICKED = [".archgate/", ".bootstrap/", ".claude/", ".githooks/", ".github/", ".release-please-manifest.json", "agents.md", "claude.md", "docs/workflow.md", "openspec/config.yaml", "openspec/config.yml", "openspec/schemas/", "release-please-config.json"];
const EXCLUDED = ["docs/architecture/", "openspec/specs/", "openspec/changes/archive/", ".git/"];
const BULLET = { fr: { start: "- Fichiers de gouvernance :", marker: "Exclus :" }, en: { start: "- Governance files:", marker: "Excluded:" } };
const backticked = (text) => new Set([...text.matchAll(/`([^`]+)`/g)].map((m) => m[1].toLowerCase()));
const sameSet = (found, expected) => found.length === expected.length && expected.every((e) => found.includes(e));
// reçoit la liste (developer.writeExcept, en minuscules) et le texte du modèle ; rend les erreurs, vide si la puce est alignée
const alignmentErrors = (writeExcept, text, lang) => {
  const { start, marker } = BULLET[lang];
  const lines = text.split(/\r?\n/).filter((l) => l.startsWith(start));
  if (lines.length !== 1) return [`${lines.length} ligne(s) commencent par « ${start} » (une attendue)`];
  const cut = lines[0].split(marker);
  if (cut.length !== 2) return [`le marqueur « ${marker} » apparaît ${cut.length - 1} fois dans la puce (une attendue)`];
  const picked = backticked(cut[0]);
  const excluded = backticked(cut[1]);
  const errors = [];
  for (const entry of writeExcept) {
    const where = [picked.has(entry) && "partie relevée", excluded.has(entry) && "phrase d'exclusion"].filter(Boolean);
    if (where.length === 0) errors.push(`${entry} : absent de la puce`);
    if (where.length === 2) errors.push(`${entry} : dans les deux parties`);
  }
  const inPicked = writeExcept.filter((e) => picked.has(e));
  const inExcluded = writeExcept.filter((e) => excluded.has(e));
  if (!sameSet(inPicked, PICKED)) errors.push(`partie relevée : ${inPicked.sort().join(", ")} au lieu de ${PICKED.join(", ")}`);
  if (!sameSet(inExcluded, EXCLUDED)) errors.push(`phrase d'exclusion : ${inExcluded.sort().join(", ")} au lieu de ${EXCLUDED.join(", ")}`);
  for (const token of picked) {
    if (/\s/.test(token) || token.includes("…") || token.startsWith("skills/")) continue;
    if (token !== ".proposals/" && !writeExcept.includes(token)) errors.push(`${token} : chemin relevé inconnu du hook`);
  }
  if (!picked.has(".proposals/")) errors.push(".proposals/ : absent de la partie relevée");
  return errors;
};

const detections = {};
for (const lang of ["fr", "en"]) {
  const tag = `[${lang}]`;
  const dir = path.join(mkdtempSync(path.join(tmpdir(), `pb-gov-${lang}-`)), "projet");
  mkdirSync(path.join(dir, ".claude", "hooks"), { recursive: true });
  const folder = lang === "en" ? "templates.en" : "templates";
  for (const [dirName, file] of [["agent-profiles", "profile-guard.mjs"], ["claude", "read-only-bash.mjs"]]) {
    cpSync(path.join(modules, dirName, folder, ".claude", "hooks", file), path.join(dir, ".claude", "hooks", file));
  }
  const hook = path.join(dir, ".claude", "hooks", "profile-guard.mjs");
  const readOnlyHook = path.join(dir, ".claude", "hooks", "read-only-bash.mjs");
  const prefix = lang === "en" ? "Profile" : "Profil";
  const sep = lang === "en" ? ":" : " :";
  // refus d'une commande par un profil : code, texte complet, et suffixe ajouté après la sortie de read-only-bash.mjs
  const refusal = (agent, command, tool = "Bash") => {
    const input = JSON.stringify({ cwd: dir, agent_type: agent, tool_name: tool, tool_input: { command } });
    const guardEnv = { ...env, CLAUDE_PROJECT_DIR: dir };
    const res = spawnSync(process.execPath, [hook], { input, encoding: "utf8", env: guardEnv });
    const base = spawnSync(process.execPath, [readOnlyHook], { input, encoding: "utf8", env: guardEnv }).stderr.trim();
    const head = `${prefix} ${agent}${sep} ${base}`;
    const err = res.stderr.trim();
    return { code: res.status, err, suffix: err.startsWith(head) ? err.slice(head.length).trim() : null };
  };
  const generic = refusal("project-lead", "rm x").suffix;
  const governance = refusal("project-lead", "rm CLAUDE.md").suffix;
  const hintStart = lang === "en" ? "Delegate this command to developer" : "Délègue cette commande à developer";
  check(`${tag} refus générique : invite à déléguer à developer ou à demander à l'utilisateur`, !!generic && generic.startsWith(hintStart), String(generic));
  check(
    `${tag} message de gouvernance : cite .proposals/, developer et l'utilisateur, sans la phrase générique`,
    !!governance && governance !== generic && governance.includes(".proposals/") && governance.includes("developer") && new RegExp(lang === "en" ? "user" : "utilisateur").test(governance) && !governance.includes(hintStart),
    String(governance),
  );
  // sans message de gouvernance distinct du message générique, aucune commande n'est dite détectée
  const distinct = !!governance && governance !== generic;
  const same = (commands, expected, tool = "Bash") => commands.filter((c) => { const r = refusal("project-lead", c, tool); return !distinct || r.code !== 2 || r.suffix !== expected; });
  const missed = (name, commands, expected, tool) => {
    const bad = same(commands, expected, tool);
    check(`${tag} ${name}`, bad.length === 0, bad.join(" | "));
  };
  missed("les douze chemins de la liste (casse et barres inverses comprises) portent le message de gouvernance", governanceCases.list, governance);
  missed("dossiers cités sans barre finale : message de gouvernance", governanceCases.folders, governance);
  missed("chemin collé à un séparateur ou précédé de ./ : message de gouvernance", governanceCases.stuck, governance);
  missed("Remove-Item -Path:CLAUDE.md (PowerShell) : message de gouvernance", ["Remove-Item -Path:CLAUDE.md"], governance, "PowerShell");
  missed("chemin avec rédacteur, sous-dossier, faux positifs figés et autres commandes : message générique", governanceCases.generic, generic);
  const twice = [refusal("project-lead", "rm CLAUDE.md").suffix, refusal("project-lead", "rm docs/workflow.md").suffix];
  check(`${tag} texte statique : même suffixe pour deux fichiers de gouvernance, sans le chemin`, distinct && twice[0] === twice[1] && !!twice[0] && !/CLAUDE\.md|workflow/.test(twice[0]), twice.join(" | "));
  const gitApply = refusal("project-lead", "git apply .proposals/x.patch");
  check(`${tag} git apply sur .proposals/ : code 2 (droits inchangés) et message de gouvernance`, distinct && gitApply.code === 2 && gitApply.suffix === governance, gitApply.err);
  const permitted = refusal("project-lead", 'gh issue create --title "Titre simple" --body-file .github/corps.md');
  check(`${tag} commande permise citant un chemin de gouvernance : code 0`, permitted.code === 0, permitted.err);
  const others = ["architect", "qa-engineer"].map((n) => refusal(n, "rm CLAUDE.md"));
  check(`${tag} architect et qa-engineer : refus sans message générique ni de gouvernance`, others.every((r) => r.code === 2 && !r.err.includes(governance) && !r.err.includes(hintStart)), others.map((r) => r.err).join(" | "));
  // alignement de la liste sur la table, sans la modifier : inclusion et inverse, sans tenir compte de la casse
  const source = readFileSync(hook, "utf8");
  const table = /developer: \{ writeExcept: (\[[^\]]*\])/.exec(source);
  const writeExcept = (table ? JSON.parse(table[1]) : []).map((e) => e.toLowerCase());
  const listed = GOVERNANCE.map((e) => e.toLowerCase());
  check(`${tag} chaque chemin de la liste est dans developer.writeExcept`, listed.every((e) => writeExcept.includes(e)), listed.filter((e) => !writeExcept.includes(e)).join(", "));
  const rest = writeExcept.filter((e) => !listed.includes(e)).sort();
  check(`${tag} writeExcept privée de la liste vaut exactement .bootstrap/, .git/, docs/architecture/, openspec/specs/, openspec/changes/archive/`, JSON.stringify(rest) === JSON.stringify([...WITH_WRITER].sort()), rest.join(", "));
  const prrText = readFileSync(path.join(modules, "agent-profiles", folder, ".claude", "skills", "pr-readiness-review", "SKILL.md"), "utf8");
  const misaligned = alignmentErrors(writeExcept, prrText, lang);
  check(`${tag} pr-readiness-review : la puce « Fichiers de gouvernance » reprend developer.writeExcept, partage exact entre les deux parties`, misaligned.length === 0, misaligned.join(" | "));
  detections[lang] = {
    outcomes: [...governanceCases.list, ...governanceCases.folders, ...governanceCases.stuck, ...governanceCases.generic].map((c) => refusal("project-lead", c).suffix === governance),
    table: (/const PROFILES = \{[\s\S]*?\n\};/.exec(source)?.[0] ?? "").split("\n").filter((l) => !l.trim().startsWith("//") && !l.includes("shellHint")).join("\n"),
    governance,
  };
  rmSync(path.dirname(dir), { recursive: true, force: true });
}
// garde-fous de la comparaison : cas synthétiques, aucun modèle réel n'est modifié pour prouver qu'elle échoue
{
  const all = [...PICKED, ...EXCLUDED];
  const tick = (list) => list.map((t) => `\`${t}\``).join(", ");
  const bullet = (picked, excluded, lang = "fr", { start = BULLET[lang].start, marker = BULLET[lang].marker } = {}) =>
    `${start} liste (\`git diff --name-only main...HEAD\`) : ${tick(picked)}, \`.proposals/\` (\`docs/workflow.md\` ; \`skills/…/templates/docs/workflow.md\` et \`.claude/…\` non relevés). ${marker} ${tick(excluded)}. Les trois points de \`main...HEAD\` et \`main..HEAD\`.`;
  const model = (picked, excluded, lang) => `# Skill\n- autre puce\n${bullet(picked, excluded, lang)}\n- suite`;
  const synthetic = (name, errors, expected) => check(`garde-fou de l'alignement : ${name}`, expected === null ? errors.length === 0 : errors.length > 0 && (expected === "" || errors.some((e) => e.includes(expected))), errors.join(" | "));
  for (const lang of ["fr", "en"]) {
    const without = (list, entry) => list.filter((e) => e !== entry);
    synthetic(`[${lang}] modèle synthétique aligné : aucune erreur (docs/workflow.md répété, .proposals/ toléré, jeton skills/… ignoré)`, alignmentErrors(all, model(PICKED, EXCLUDED, lang), lang), null);
    synthetic(`[${lang}] entrée de plus dans la liste : échec qui la nomme`, alignmentErrors([...all, "nouveau/"], model(PICKED, EXCLUDED, lang), lang), "nouveau/");
    synthetic(`[${lang}] entrée dans les deux parties : échec qui la nomme`, alignmentErrors(all, model(PICKED, [...EXCLUDED, ".claude/"], lang), lang), ".claude/ : dans les deux parties");
    synthetic(`[${lang}] .bootstrap/ après le marqueur : échec qui le nomme`, alignmentErrors(all, model(without(PICKED, ".bootstrap/"), [...EXCLUDED, ".bootstrap/"], lang), lang), "phrase d'exclusion : .bootstrap/");
    synthetic(`[${lang}] chemin inconnu dans la partie relevée : échec qui le nomme`, alignmentErrors(all, model([...PICKED, "inconnu/"], EXCLUDED, lang), lang), "inconnu/ : chemin relevé inconnu");
    synthetic(`[${lang}] .proposals/ retiré de la partie relevée : échec`, alignmentErrors(all, model(PICKED, EXCLUDED, lang).replace(", `.proposals/` (", " ("), lang), ".proposals/ : absent");
    synthetic(`[${lang}] jeton skills/… non confondu avec docs/workflow.md : l'entrée manquante est nommée`, alignmentErrors(all, model(without(PICKED, "docs/workflow.md"), EXCLUDED, lang).replace("`docs/workflow.md` ; ", ""), lang), "docs/workflow.md : absent");
    synthetic(`[${lang}] jeton skills/x/templates/CLAUDE.md (sans …) : ignoré par la seule règle skills/`, alignmentErrors(all, model([...PICKED, "skills/x/templates/CLAUDE.md"], EXCLUDED, lang), lang), null);
    synthetic(`[${lang}] jeton x/templates/CLAUDE.md hors de skills/ : échec qui le nomme (contrôle de la règle)`, alignmentErrors(all, model([...PICKED, "x/templates/CLAUDE.md"], EXCLUDED, lang), lang), "x/templates/claude.md : chemin relevé inconnu");
    synthetic(`[${lang}] puce absente : échec`, alignmentErrors(all, "# Skill\n- autre puce", lang), "0 ligne");
    synthetic(`[${lang}] puce en double : échec`, alignmentErrors(all, `${model(PICKED, EXCLUDED, lang)}\n${bullet(PICKED, EXCLUDED, lang)}`, lang), "2 ligne");
    synthetic(`[${lang}] marqueur absent : échec`, alignmentErrors(all, model(PICKED, EXCLUDED, lang).replace(BULLET[lang].marker, "Sauf"), lang), "0 fois");
    synthetic(`[${lang}] marqueur en double : échec`, alignmentErrors(all, model(PICKED, EXCLUDED, lang).replace("Les trois points", `${BULLET[lang].marker} les trois points`), lang), "2 fois");
  }
}
if (detections.fr && detections.en) {
  check("parité fr/en : mêmes chemins détectés", JSON.stringify(detections.fr.outcomes) === JSON.stringify(detections.en.outcomes) && detections.fr.outcomes.includes(true) && detections.fr.outcomes.includes(false));
  check("parité fr/en : tables PROFILES aux mêmes droits (shellHint et commentaires mis à part)", detections.fr.table.length > 500 && detections.fr.table === detections.en.table);
  check("parité fr/en : le message de gouvernance diffère d'une langue à l'autre", detections.fr.governance !== detections.en.governance);
}

// outils MCP (#143) : classement par le nom, défaut fermé
const mcp = (agent, tool) => run({ agent_type: agent, tool_name: tool, tool_input: {} });
check("MCP : outils de lecture permis", ["mcp__plugin_github_github__get_file_contents", "mcp__plugin_github_github__issue_read", "mcp__plugin_github_github__list_issues", "mcp__plugin_github_github__search_code", "mcp__claude_ai_Claude_Docs__read", "mcp__plugin_github_github__pull_request_read", "mcp__x__get"].every((t) => mcp("project-lead", t).code === 0));
check("MCP : outils d'écriture refusés", ["mcp__plugin_github_github__issue_write", "mcp__plugin_github_github__merge_pull_request", "mcp__plugin_github_github__create_pull_request", "mcp__claude-in-chrome__navigate", "mcp__claude-in-chrome__computer"].every((t) => mcp("project-lead", t).code === 2));
check("MCP : préfixes et suffixes de lecture trompeurs refusés", ["mcp__plugin_github_github__mark_all_notifications_read", "mcp__docs__find_and_replace", "mcp__x__get_or_create_label", "mcp__sql__run_query", "mcp__sql__query", "mcp__x__getaway_x", "mcp__x__checkout_branch", "mcp__x__listen_x", "mcp__x__readwrite_x", "mcp__x__search_and_replace"].every((t) => mcp("project-lead", t).code === 2));
check("MCP : nom mal formé ou serveur à double soulignement", ["mcp__x__", "mcp__x", "mcp__", "mcp__x__list__create_item", "mcp__x__Get_issue"].every((t) => mcp("project-lead", t).code === 2) && mcp("project-lead", "mcp__a__b__get_thing").code === 0);
{
  const refused = mcp("project-lead", "mcp__plugin_github_github__issue_write");
  check("MCP : le refus nomme l'outil, mcpAllow, l'utilisateur et gh issue", /issue_write/.test(refused.err) && /mcpAllow/.test(refused.err) && /utilisateur/.test(refused.err) && /gh issue/.test(refused.err) && !/gh issue/.test(mcp("project-lead", "mcp__claude-in-chrome__navigate").err), refused.err);
}
check("MCP : tous les profils de la table sont bornés, les agents hors table ne le sont pas", ["architect", "qa-engineer", "developer", "business-analyst", "scout"].every((a) => mcp(a, "mcp__x__send_message").code === 2 && mcp(a, "mcp__x__get_thing").code === 0) && mcp("writer", "mcp__x__send_message").code === 0 && run({ tool_name: "mcp__x__send_message", tool_input: {} }).code === 0);
{
  const copy = path.join(project, ".claude", "hooks", "profile-guard-mcp.mjs");
  writeFileSync(copy, readFileSync(guard, "utf8").replace("mcpAllow: [],", 'mcpAllow: ["mcp__serveur__publish"],'));
  const viaCopy = (agent, tool) => spawnSync(process.execPath, [copy], { input: JSON.stringify({ cwd: project, agent_type: agent, tool_name: tool, tool_input: {} }), encoding: "utf8", env }).status;
  check("mcpAllow : l'outil listé est permis à l'entrée qui le porte seulement", viaCopy("project-lead", "mcp__serveur__publish") === 0 && viaCopy("project-lead", "mcp__serveur__delete") === 2 && viaCopy("architect", "mcp__serveur__publish") === 2);
}

// skills à contexte isolé (#143)
const header = (lines, eol = "\n", bom = "") => bom + ["---", ...lines, "---", "", "Corps."].join(eol) + eol;
const putSkill = (file, text) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
};
putSkill(path.join(project, ".claude", "skills", "forky", "SKILL.md"), header(["name: forky", "context: fork"]));
putSkill(path.join(project, ".claude", "skills", "calme", "SKILL.md"), header(["name: calme", "description: x"]));
putSkill(path.join(project, ".claude", "skills", "guillemets", "SKILL.md"), header(["name: guillemets", 'context: "fork"']));
putSkill(path.join(project, ".claude", "skills", "commentaire", "SKILL.md"), header(["name: commentaire", "context: fork   # contexte isolé"]));
putSkill(path.join(project, ".claude", "skills", "crlf", "SKILL.md"), header(["name: crlf", "context: fork"], "\r\n"));
putSkill(path.join(project, ".claude", "skills", "bom", "SKILL.md"), header(["name: bom", "context: fork"], "\n", "﻿"));
putSkill(path.join(project, ".claude", "skills", "autre-contexte", "SKILL.md"), header(["name: autre-contexte", "context: inline"]));
putSkill(path.join(project, ".claude", "commands", "opsx", "isole.md"), header(["description: x", "context: fork"]));
putSkill(path.join(project, ".claude", "commands", "commande-isolee.md"), header(["description: x", "context: fork"]));
putSkill(path.join(config, "skills", "utilisateur", "SKILL.md"), header(["name: utilisateur", "context: fork"]));
putSkill(path.join(config, "commands", "cmd-utilisateur.md"), header(["description: x", "context: fork"]));
{
  const installed = path.join(config, "plugins", "cache", "marche", "p", "1.0.0");
  putSkill(path.join(installed, "skills", "forky", "SKILL.md"), header(["name: forky", "context: fork"]));
  putSkill(path.join(installed, "skills", "calme", "SKILL.md"), header(["name: calme"]));
  putSkill(path.join(installed, "commands", "cmd.md"), header(["description: x", "context: fork"]));
  writeFileSync(path.join(config, "plugins", "installed_plugins.json"), JSON.stringify({ version: 2, plugins: { "p@marche": [{ installPath: installed }], "q@marche": [{ installPath: path.join(config, "plugins", "cache", "marche", "q", "2.0.0") }] } }));
  putSkill(path.join(config, "plugins", "cache", "marche", "q", "2.0.0", "skills", "isole", "SKILL.md"), header(["name: isole", "context: fork"]));
  // plugin absent du registre, présent dans le cache : repli sur le cache
  putSkill(path.join(config, "plugins", "cache", "marche", "r", "0.1.0", "commands", "cache.md"), header(["description: x", "context: fork"]));
}
const refusedSkill = skill("project-lead", "forky");
check("skills isolés : skill de projet refusé, message nommant le skill", refusedSkill.code === 2 && /forky/.test(refusedSkill.err) && /context: fork/.test(refusedSkill.err), refusedSkill.err);
check("skills isolés : variantes d'écriture de l'en-tête refusées (guillemets, commentaire, CRLF, BOM)", ["guillemets", "commentaire", "crlf", "bom"].every((n) => skill("project-lead", n).code === 2));
check("skills isolés : nom avec / initial ou blancs évalué comme le nom nu", skill("project-lead", "/forky").code === 2 && skill("project-lead", " forky ").code === 2 && skill("project-lead", "/calme").code === 0);
check("skills isolés : commandes de projet et d'utilisateur, skill d'utilisateur", skill("project-lead", "commande-isolee").code === 2 && skill("project-lead", "opsx:isole").code === 2 && skill("project-lead", "utilisateur").code === 2 && skill("project-lead", "cmd-utilisateur").code === 2);
check("skills isolés : plugin du registre (skill et commande), plugin du cache seul", skill("project-lead", "p:forky").code === 2 && skill("project-lead", "p:cmd").code === 2 && skill("project-lead", "q:isole").code === 2 && skill("project-lead", "r:cache").code === 2);
check("skills non isolés, introuvables ou context autre : permis", ["calme", "autre-contexte", "introuvable", "p:calme", "p:introuvable", "inconnu:x", "opsx:explore"].every((n) => skill("project-lead", n).code === 0));
check("skills isolés : nom piégé refusé", ["../x", "..", "", "   ", "a/b", "a:b:c", ":x", "x:", "a b", "a;b", ".."].every((n) => skill("project-lead", n).code === 2));
check("skills isolés : un profil à liste est contrôlé aussi, ses skills ordinaires passent", (() => {
  putSkill(path.join(project, ".claude", "skills", "spec-review", "SKILL.md"), header(["name: spec-review", "context: fork"]));
  const refused = skill("qa-engineer", "spec-review").code === 2;
  rmSync(path.join(project, ".claude", "skills", "spec-review"), { recursive: true });
  return refused && skill("qa-engineer", "spec-review").code === 0 && skill("qa-engineer", "forky").code === 2;
})());
check("skills isolés : developer, skill d'apply à contexte isolé refusé", (() => {
  putSkill(path.join(project, ".claude", "skills", "openspec-apply-change", "SKILL.md"), header(["name: openspec-apply-change", "context: fork"]));
  const refused = skill("developer", "openspec-apply-change").code === 2;
  rmSync(path.join(project, ".claude", "skills", "openspec-apply-change"), { recursive: true });
  return refused && skill("developer", "openspec-apply-change").code === 0;
})());
check("skills isolés : agent hors de la table non borné", skill("writer", "forky").code === 0);
check("skills isolés : registre des plugins illisible, racine inconnue : refus", (() => {
  const registry = path.join(config, "plugins", "installed_plugins.json");
  const saved = readFileSync(registry, "utf8");
  writeFileSync(registry, "{pas du json");
  const broken = skill("project-lead", "p:calme").code === 2;
  writeFileSync(registry, saved);
  const noRoot = spawnSync(process.execPath, [guard], { input: JSON.stringify({ agent_type: "project-lead", tool_name: "Skill", tool_input: { skill: "calme" } }), encoding: "utf8", env: { ...env, CLAUDE_PROJECT_DIR: "" } }).status === 2;
  return broken && noRoot;
})());
check("skills isolés : fichier de skill présent mais illisible : refus", (() => {
  const dir = path.join(project, ".claude", "skills", "dossier-pas-fichier");
  mkdirSync(path.join(dir, "SKILL.md"), { recursive: true });
  return skill("project-lead", "dossier-pas-fichier").code === 2;
})());

// lecture seule absente : refus par défaut
rmSync(path.join(project, ".claude", "hooks", "read-only-bash.mjs"));
check("read-only-bash.mjs absent : commande refusée", shell("architect", "git status").code === 2);

rmSync(path.dirname(project), { recursive: true, force: true });
console.log(failures ? `\n${failures} échec(s)` : "\nTous les tests du hook passent");
process.exit(failures ? 1 : 0);
