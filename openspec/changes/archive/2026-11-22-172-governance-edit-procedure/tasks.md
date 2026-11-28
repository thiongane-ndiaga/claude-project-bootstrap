## 1. Modèle `.gitignore` (`core`)

- [x] 1.1 Ajouter à `skills/project-bootstrap/assets/modules/core/templates/.gitignore`, après le bloc `archgate`, le bloc `@@module:agent-profiles` (ligne vide, commentaire français, `.proposals/`, `@@end`) ; vérifier : `.proposals/` apparaît dans le `.gitignore` généré avec `agent-profiles` et pas sans.
- [x] 1.2 Même bloc dans `core/templates.en/.gitignore`, commentaire anglais, mêmes marqueurs ; vérifier : le test de parité des modèles passe.

## 2. Prompts `agent-profiles` (français et anglais)

- [x] 2.1 `templates/.claude/agents/project-lead.md` : réécrire la fin de la ligne 8 (gouvernance hors de la délégation, push avec accord par push) et la puce « Fichiers de gouvernance » (procédure, ordre `git apply --check`, `--stat`, `git apply`, chemins sensibles, session sans `mainAgent`, phase 5, `migrate.mjs --apply` à l'utilisateur) selon design D5 ; vérifier : `Grep` de `git apply --check`, `.proposals/` et `migrate.mjs --apply` dans le fichier.
- [x] 2.2 `templates.en/.claude/agents/project-lead.md` : même contenu en anglais, mêmes marqueurs ; vérifier : parité.
- [x] 2.3 `templates/.claude/agents/developer.md` : ajouter le paragraphe de proposition et l'exception de phase 5 après « Périmètre » ; remplacer la dernière règle (« Tu ne publies rien… ») par l'interdiction d'issue, PR et release et le push sur délégation avec accord ; vérifier : `Grep` de `ne publies ni issue`, `.proposals/`, `git -C .proposals/`, `--no-prefix`, `--no-renames` ; ni `developer.md` ni `project-lead.md` ne citent `read-only-bash.mjs` (sinon les commandes citées y sont contrôlées par le test de la liste en lecture seule).
- [x] 2.4 `templates.en/.claude/agents/developer.md` : même contenu en anglais ; vérifier : parité et mêmes commandes citées.

## 3. Skill de détection (français et anglais)

- [x] 3.1 `templates/.claude/skills/pr-readiness-review/SKILL.md` : ajouter les deux puces de design D5 (liste nommant `openspec/config.yaml`, `openspec/config.yml`, `release-please-config.json` et `.release-please-manifest.json`, comparée depuis la racine sans casse ; exclusions `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/` et modèles du plugin ; sept origines ; `.proposals/` retiré par `git rm --cached` ; différence `main..HEAD` / `main...HEAD`) sans commande `gh` d'écriture ni le mot `Agent` en majuscule ; vérifier : le test « sans commande gh d'écriture » reste vert.
- [x] 3.2 `templates.en/.claude/skills/pr-readiness-review/SKILL.md` : même contenu en anglais ; vérifier : parité des titres et des marqueurs.

## 4. Documentation générée et du plugin

- [x] 4.1 `core/templates/docs/workflow.md` : sous-section `### Fichiers de gouvernance` dans « Qui fait quoi » (après le tableau, dans `@@module:agent-profiles`), sans toucher à la ligne `developer` ; vérifier : le test de la liste de gouvernance reste vert et `.proposals/` n'est pas dans la ligne `developer`.
- [x] 4.2 `core/templates.en/docs/workflow.md` : même sous-section en anglais ; vérifier : parité.
- [x] 4.3 `skills/project-bootstrap/SKILL.md` phase 5 : exception écrite à l'étape 5 ; étape 6 : `migrate.mjs --apply` reste lancé par l'utilisateur ; texte court (fin de fichier tronquée après compaction) ; vérifier : `Grep` de `--update --adopt` et `migrate.mjs --apply` dans la phase 5.
- [x] 4.4 `skills/project-bootstrap/references/pitfalls.md` : revoir les lignes 108, 111, 157, 159 (ce dépôt a le module `agent-profiles`, manifeste en 0.1.21) et 190, ajouter la puce `.proposals/` (design D6) ; vérifier : plus aucune phrase qui nie le module dans ce dépôt.

## 5. Tests

- [x] 5.1 `tests/scaffold.test.mjs` : `.gitignore` généré avec et sans `agent-profiles`, en français et en anglais ; étendre le test « dépôt existant : .gitignore fusionné sans perte » (vers les lignes 713-718, première génération dans un dépôt qui a `node_modules/` et `dist/`) avec `agent-profiles` ; ajouter le scénario « Ajout du module à un projet existant » (généré sans `agent-profiles`, puis `--config <copie>` qui l'ajoute) et le scénario « Mise à jour de version » (bloc retiré du `.gitignore`, puis `--update` : la ligne revient) ; vérifier : échec si la ligne est retirée du modèle.
- [x] 5.2 `tests/scaffold.test.mjs` : remplacer `/ne publies rien/` par l'assertion du nouveau texte de `developer` ; ajouter les assertions de `project-lead.md` et `developer.md` (français et anglais) : exclusion de la gouvernance, ordre des trois `git apply`, push avec accord, phase 5, `migrate.mjs --apply` ; vérifier : chaque assertion échoue sur le texte d'avant.
- [x] 5.3 `tests/scaffold.test.mjs` : assertions sur `pr-readiness-review` (exclusions, sept origines, `.proposals/`, comparaison depuis la racine sans casse), sur `SKILL.md` phase 5 et sur la sous-section de `docs/workflow.md` (présente avec `agent-profiles`, absente sans) ; vérifier : parité fr/en intacte.
- [x] 5.4 `agent-profiles/tests/profile-guard.test.mjs` : `developer` écrit `.proposals/x.patch` et `.proposals/x/b/.claude/settings.json` (code 0), les autres profils de la table refusent (code 2), scénario « Liste d'exclusion sans `.proposals/` » (`.proposals/` absent de `writeExcept`), `qa-engineer` lance `git diff --name-only main...HEAD` ; vérifier : `node assets/modules/agent-profiles/tests/profile-guard.test.mjs` passe.

## 6. Instantanés

- [x] 6.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs`, puis relire `git diff tests/snapshots/` : seuls `agent-profiles`, `agent-profiles-main`, `agent-profiles-optional`, `advisor`, `advisor-on`, `full`, `full-en` et `full-public` changent ; tout autre instantané qui bouge est une erreur à corriger.

## 7. Vérifications par essai (non établies à la rédaction)

- [x] 7.1 Avec des fichiers d'essai, produire un patch par `git -C .proposals/<nom> diff --no-index --no-prefix --no-renames --output=../<nom>.patch a b` (un appel, sous PowerShell 5.1 et sous Git Bash) et vérifier : (a) `--output` est relatif au dossier de `-C` (le patch est `.proposals/<nom>.patch`) ; (b) le code de sortie 1 quand les arbres diffèrent n'est pas pris pour un échec bloquant par l'outil de shell ; (c) `git apply --check`, puis `--stat`, puis `git apply` acceptent un fichier modifié, un fichier nouveau (présent seulement sous `b/`), un fichier supprimé (présent seulement sous `a/`) et plusieurs fichiers dans un patch ; (d) un `b/<chemin>` en CRLF contre un fichier LF. Consigner les résultats dans `design.md` ou `pitfalls.md` et ajuster les prompts.
- [x] 7.2 Vérifier que le message `shellHint` du hook (« Délègue cette commande à developer ») ne contredit pas la consigne de `project-lead.md` ; si la contradiction gêne, la signaler au chef de projet (changement de hook non décidé).
- [ ] 7.3 Vérifier que Glob et Grep voient un fichier sous `.proposals/` ignoré par git, et que `.proposals/x/b/.claude/…` n'appelle aucune confirmation propre à `.claude/` ; sinon, noter le contournement dans `pitfalls.md`.

## 8. Architecture

- [x] 8.1 `architect` relit arc42 §5, §6, §8 et §11 après l'application : ils décrivent déjà la procédure (§8 ligne 142, §11 ligne 30) ; corriger par le skill `arc42-update` toute section devenue inexacte, y compris la méthode du patch si elle a changé en 7.1 ; vérifier : aucune section ne dit que `developer` ne publie rien sans exception.

## 9. Contrôles

- [x] 9.1 `node .bootstrap/run-checks.mjs` renvoie 0.
- [x] 9.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [x] 9.3 `archgate check` renvoie 0.
- [x] 9.4 `openspec validate --all --strict --no-interactive` renvoie 0.
- [ ] 9.5 La PR (`Closes #172`) cite les ADR du proposal et indique que `.claude/agents/*.md`, `.claude/skills/pr-readiness-review/SKILL.md`, `docs/workflow.md` et `.gitignore` de ce dépôt ne sont pas modifiés par ce changement (ils le seront par une phase 5, avec la trace d'origine).

## 10. Corrections de revue

- [x] 10.1 Corriger les relectures de `qa-engineer` : prose des tests au présent, test de mise à jour avec les statuts `merged` et `created`, jeton propre aux chemins à relire, puce de gouvernance de `project-lead.md` selon les modules, exclusion des modèles du plugin par le premier segment du chemin dans `pr-readiness-review`, étape 6 de la phase 5 et `SKILL.md` sans citation d'ADR ; vérifier : les trois tests, `openspec validate --all --strict --no-interactive` et `quality-gate` renvoient 0.
