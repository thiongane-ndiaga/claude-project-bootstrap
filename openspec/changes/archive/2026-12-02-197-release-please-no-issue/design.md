## Contexte

Lu pour ce changement : l'issue #197, ARCH-004, ARCH-005, ARCH-019 (décision 4, cible de `project-status.yml`) et ARCH-020, `CLAUDE.md`, `openspec/config.yaml`, les specs `dependency-updates` (exigence « Exception de traçabilité des PR de Dependabot »), `profile-skills`, `legacy-agents`, `squash-setting`, `workflow-document`, `projects-module`, les modèles listés ci-dessous (français et anglais), le moteur de blocs `@@module:` tel qu'utilisé par les modèles (imbrication = ET, `a|b` = OU, pas de NON), `tests/scaffold.test.mjs` (lignes 152-157, 2234, 2803, 3090-3098) et `tests/matrix.test.mjs` (instantanés par empreinte, `UPDATE_SNAPSHOTS=1`).

Endroits qui ne disent que Dependabot (relevé par Grep sur `assets/modules/*/templates*/`) :

| Modèle (fr et en) | Lignes | Texte actuel |
|---|---|---|
| `archgate/templates/docs/architecture/adrs/ARCH-005-…md` | 37-44 (puces 39 et 42) | « Exception : les PR de Dependabot (branche `dependabot/…`, titre `ci(deps): …`) n'ont ni issue ni `Closes #N` » (puis `Refs <CLE-N>`) |
| `core/templates/docs/workflow.md` | 102-109 (puces 104 et 107) | « PR de Dependabot … : seule exception à la branche `<type>/<issue>-<slug>` et à `Closes #N` » (puis `<CLE-N>`, `Refs`) |
| `agent-profiles/templates/.claude/skills/pr-readiness-review/SKILL.md` | 16-23 (puces 18 et 21) | « Exception : une branche `dependabot/…` (titre `ci(deps): …`) n'a ni issue ni `Closes #N` » (puis `Refs <CLE-N>`) |
| `github/templates/.claude/agents/traceability-checker.md` | 27-34 (lignes 29 et 32) | idem, en retrait sous la puce « Branche courante » |

Le dernier n'est pas dans la liste de l'issue : il porte la même exception, et la spec `dependency-updates` le cite. Sans lui, un projet sans `agent-profiles` garderait un contrôle de traçabilité qui signale la PR de release.

Déjà corrects ou sans exception : `projects/…/project-status.yml` l. 65 (`dependabot/*|release-please--*`), `jira/…/check-jira-key.mjs` l. 9-10, `jira/…/docs/jira.md` l. 31 (les deux), `pr-readiness-review` l. 37 (« PR de release-please » parmi les origines d'un fichier de gouvernance). `core/templates/CLAUDE.md`, le modèle de PR, `ci.yml` (`pr-title`), `SKILL.md` et `references/` ne parlent pas de l'exception. Aucune section d'arc42 de ce dépôt non plus.

## Décisions

### D1. Une puce par outil, conditionnée par son module

Le moteur n'a pas de négation : une puce commune « Dependabot et release-please » demanderait quatre variantes selon les modules choisis, sans compter les deux sources du besoin. Chaque outil a donc sa puce : celle de Dependabot reste dans `@@module:dependabot`, celle de release-please entre dans `@@module:release`, chacune avec ses blocs `@@module:issue-source` et `@@module:jira-source`. Les deux puces gardent la forme de l'exception actuelle. Écart avec la piste de l'issue (« Exceptions : … et … » en une phrase), sans effet sur ses critères d'acceptation.

### D2. Texte des puces

Dependabot, source GitHub : « les PR de Dependabot (branche `dependabot/…`, titre `ci(deps): …`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue ni `Closes #N` ». release-please : « les PR de release-please (branche `release-please--…`, titre `chore(main): release X.Y.Z`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue ni `Closes #N` ». En mode Jira : `<type>/<CLE-N>-<slug>` (`<KEY-N>` en anglais) et `Refs <CLE-N>`, comme les puces actuelles. Dans `workflow.md`, la puce de release-please suit la puce **Release** (bloc `@@module:release`) et renvoie à elle ; les puces de Dependabot perdent « seule » (« l'unique » n'est pas utilisé non plus).

### D3. Dependabot : alignement sur la spec en vigueur

La spec `dependency-updates` exige déjà que ces textes disent « ni branche `<type>/<issue>-<slug>` ni `Closes #N` ». Les modèles ne disent que « ni issue ni `Closes #N` » : le changement les rend conformes, par la formulation « une branche `dependabot/…` (titre …) ne suit pas `<type>/<issue>-<slug>` et n'a ni issue ni `Closes #N` ». La règle de la branche reste portée par cette seule spec, qui n'est pas modifiée ; la nouvelle exigence « Aucune exception présentée comme la seule » se limite à l'interdiction de « seule exception » dans `docs/workflow.md`. Les tests 1.1 à 1.3 vérifient aussi la branche de Dependabot, au titre de `dependency-updates`.

Assertions de `tests/scaffold.test.mjs` relues : celles qui dépendent du texte de l'exception sont l. 156 (`/dependabot\//` dans workflow.md, ARCH-005 et `traceability-checker.md`), l. 157 (aucun « dependabot » sans le module), l. 2234 et 2803 (`/dependabot\//` dans `pr-readiness-review`). Elles restent vraies si « `dependabot/…` » est conservé dans chaque puce. Celles de l. 3090-3098 (liste de gouvernance, origines admises dont `/PR Dependabot/` et `/PR de release-please/`) dépendent de la ligne 37 du skill, inchangée. Aucune assertion ne porte sur « ni issue ni `Closes #N` ». Les scénarios « Exception Dependabot » de `profile-skills` (« n'a ni issue ni `Closes #N` ») et de `legacy-agents` (« ni branche `<type>/<issue>-<slug>` ni `Closes #N` ») restent vrais avec cette formulation.

### D4. Une nouvelle spec plutôt qu'un ajout à `dependency-updates`

Le module `release` n'a pas de spec ; l'exception de release-please dans les textes générés n'est pas une fonction du module `dependabot`. La spec `release-pr-exception` suit le style des petites specs du projet (`squash-setting`). Les scénarios « Les deux modules » couvrent le croisement avec `dependabot`.

### D5. Tests : cibler `release-please--`

`pr-readiness-review` contient déjà « PR de release-please » (origines d'un fichier de gouvernance) et `workflow.md` cite `release-please-config.json` : une recherche de « release-please » serait toujours vraie. Les tests cherchent `release-please--` (le motif de la branche), qui n'apparaît que dans la nouvelle puce. Le test existant « sans dependabot : aucun de ces fichiers ne mentionne Dependabot » (`scaffold.test.mjs` l. 157) reste valable, et un test de même forme vérifie, avec `release` sans `dependabot`, que `docs/workflow.md`, ARCH-005 et `traceability-checker.md` ne contiennent pas « dependabot ». `pr-readiness-review` est exclu de cette vérification : sa ligne 37 (origines admises) cite « PR Dependabot » sans condition ; pour ce skill, le test borne la puce de release-please (elle ne nomme pas Dependabot).

### D6. Fichiers de ce dépôt et ADR

`docs/workflow.md`, `.claude/skills/pr-readiness-review/SKILL.md`, `.claude/agents/` et `.bootstrap/` de ce dépôt ne sont pas modifiés par ce changement (gouvernance, ARCH-020) : proposition de patch pour `docs/workflow.md` (tâche 5.2), phase 5 après la release pour la copie de `pr-readiness-review` (tâche 5.3), avec la trace dans la PR concernée. La PR de ce changement porte `Refs #197` : l'issue est fermée par le chef de projet après la phase 5, car son critère 2 n'est atteint pour ce dépôt qu'à ce moment.

Aucun ADR nouveau : l'exception est déjà décidée par ARCH-019 (décision 4) et la règle de traçabilité par ARCH-005. ARCH-005 de ce dépôt (`docs/architecture/adrs/`) est complété par `architect` après l'archivage (tâche 5.1, hors `/opsx:apply`), sans perdre ses personnalisations (puce Clé Jira, migration `0004-squash-title-only`). La façon dépend du statut d'ARCH-005 à ce moment : « Proposé » aujourd'hui, son acceptation par l'utilisateur relève de #196 ; Proposé, `architect` le modifie directement ; Accepté, la règle des ADR acceptés s'applique. Dépendance à #196 : l'ordre des deux issues n'est pas fixé ici.

## Risques

- **Instantanés** : les empreintes de `docs/workflow.md`, d'ARCH-005, de `pr-readiness-review` et de `traceability-checker.md` changent dans toute combinaison qui contient `release` ou `dependabot`. Mitigation : relire `git diff tests/snapshots/` (tâche 3.1).
- **Parité des langues** : les marqueurs `@@module` et `@@end` de `workflow.md` doivent rester identiques en français et en anglais (spec `workflow-document`, test existant). Mitigation : modifier les deux modèles dans la même tâche.
- **Projets déjà générés** : `--update` fusionne les puces dans les fichiers inchangés ; un fichier modifié par l'utilisateur est fusionné à partir de sa base (ARCH-006) et peut produire un conflit sur ces lignes. Mitigation : rapport `conflicts` de la phase 5.
