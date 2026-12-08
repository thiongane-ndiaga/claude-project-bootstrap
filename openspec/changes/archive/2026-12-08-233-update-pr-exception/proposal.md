Issue: #233
ADR: ARCH-005 (gouverne la branche `<type>/<issue>-<slug>`, `Closes #N` et la liste de ses exceptions ; amendé par décision de l'utilisateur : ADR de ce dépôt par `architect`, modèle `archgate` généré par ce changement), ARCH-020 (cité : la phase 5 est une origine admise de fichier de gouvernance, inchangée), ARCH-022 (cité : périmètre de détection de `pr-readiness-review`, inchangé), ARCH-023 (cité : `developer` prépare la branche et le corps de PR, l'utilisateur pousse, inchangé)

## Why

Une PR de mise à jour du plugin (phase 5 de `skills/project-bootstrap/SKILL.md`, `scaffold.mjs --update`) n'a pas d'issue propre : sa branche ne peut pas suivre `<type>/<issue>-<slug>` et son corps ne peut pas porter `Closes #N`. Les textes générés n'énoncent que deux exceptions de ce genre (Dependabot, release-please). L'exception « mise à jour du plugin » ne repose que sur le précédent des PR #226 (`chore/update-project-bootstrap-0.1.26`) et #232 (`chore/update-bootstrap-0.1.27`), qui ont compensé par des lignes `Refs #N` et un titre listant les issues. Deux défauts : `pr-readiness-review` signale à tort un écart de branche et de `Closes` sur une PR de mise à jour conforme ; le nom de branche n'est pas unifié. Relevé par `qa-engineer` à la revue de la PR #232.

## Critères d'acceptation de l'issue #233 (repris tels quels)

- [ ] Les modèles fr et en de `docs/workflow.md` décrivent l'exception « PR de mise à jour du plugin » : branche, `Refs #N` au lieu de `Closes #N`, titre `chore: update project-bootstrap to <version> (#…)`. → exigence « Exception de la PR de mise à jour dans workflow.md », tâches 1.1, 2.1, 2.2. Écart : le suffixe `(#…)` du titre est conditionnel (décisions 5 et 7).
- [ ] Le skill `pr-readiness-review` (agent-profiles, fr et en) ne signale plus d'écart de branche ni de `Closes` pour une PR de mise à jour conforme, et signale une PR de mise à jour qui s'écarte de la forme prévue. → exigences « Exception de la PR de mise à jour dans pr-readiness-review » et « PR de mise à jour non conforme signalée », tâches 1.2, 2.3, 2.4. Écart : mode `jira-source` exclu, limite Jira dite sous `jira` (décision 3).
- [ ] Un seul nom de branche est retenu et utilisé dans tous les modèles et dans les messages du skill `project-bootstrap`. → exigences « Un seul nom de branche de mise à jour » et « Phase 5 du skill alignée », tâches 1.5, 3.1. Le modèle de PR du module `github` n'est pas modifié (décision 6) : il ne cite aucun nom de branche.
- [ ] Un test de parité vérifie que les versions fr et en portent la même exception, et `node .bootstrap/run-checks.mjs` passe. → exigence « Parité fr/en des éléments de l'exception », tâches 1.7, 5.1.
- [ ] Les instantanés de `tests/snapshots/` sont à jour et le changement OpenSpec est validé (`openspec validate <id> --strict --no-interactive`). → tâches 4.1, 5.3.

## What Changes

Décisions déjà prises par le chef de projet (niveau 3) : nom de branche unique `chore/update-bootstrap-<version>` ; corps avec `Refs #N` (issues livrées dans la version) au lieu de `Closes #N` ; titre `chore: update project-bootstrap to <version> (#N, …)`.

Quatre textes générés reçoivent la même exception, en mode `issue-source` seulement (D1, D2) :

- `core/templates{,.en}/docs/workflow.md` : puce « PR de mise à jour du plugin » dans le bloc `github`, sans condition sur `dependabot`, `release` ni `agent-profiles`.
- `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md` : puce d'exception qui reconnaît la PR de mise à jour (titre ou préfixe de branche), n'y signale ni écart de branche, ni absence de `Closes #N`, ni changement OpenSpec manquant (le mot OpenSpec est sur une ligne de continuation sous `openspec`, non dans la puce), et la déclare « incohérent » dans quatre cas (titre, branche, `Closes #N`, numéros du titre contre `Refs #N`). La puce de contrôle de la PR cite `Refs #N` à la place de `Closes #<issue>`.
- `github/templates{,.en}/.claude/agents/traceability-checker.md` (sans `agent-profiles`) : même puce.
- `archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-*.md` : puce « Exception » (bloc `github`, `issue-source`).
- Avec le module `jira`, une phrase sous la puce (workflow, skill, agent) dit que `scripts/check-jira-key.mjs` refuse cette PR, sans promettre de contournement.

Et :

- `skills/project-bootstrap/SKILL.md`, phase 5, étapes 5 et 7 : branche, titre et corps de la PR de mise à jour (l'étape 7 dit « PR comme d'habitude »).
- `references/pitfalls.md` : une puce liée par un test de mots-clés.
- `tests/scaffold.test.mjs` : présence et absence, nom de branche unique, titre accepté par `check-pr-title.mjs`, parité fr/en des éléments de code des quatre fichiers avec contrôles par mutation sur des copies. Instantanés régénérés : vingt au total (vingt pour `docs/workflow.md`, douze pour ARCH-005, six pour `traceability-checker.md`, cinq pour `pr-readiness-review`, voir design D6).
- Delta MODIFIED de `profile-skills`, « Projets sans agent-profiles inchangés » : exigence bornée à l'ajout du module, tout modèle commun pouvant évoluer (design D6).

## Capabilities

### New Capabilities

- `update-pr-exception` : l'exception de traçabilité de la PR de mise à jour du plugin dans `docs/workflow.md`, ARCH-005, `traceability-checker.md` et `pr-readiness-review`, sa reconnaissance, le signalement d'une PR non conforme, le nom de branche unique, la limite du contrôle de clé Jira, la parité fr/en.

### Modified Capabilities

- `profile-skills` : exigence « Projets sans agent-profiles inchangés » MODIFIED (bornée à l'ajout du module, avec tous ses scénarios plus un). Les exigences de `release-pr-exception` et `dependency-updates` restent vraies.

## Décisions prises (chef de projet et utilisateur) et points restants

Prises :

1. **ARCH-005 est amendé.** Il gouverne la règle et énonce les exceptions Dependabot et release-please ; une troisième exception l'amende. L'ADR de ce dépôt est écrit par `architect` avant l'application des modèles (tâche 0.2) ; le modèle `archgate{,.en}` généré est dans ce changement (exigence, tests 1.4, modèles 2.7 et 2.8). Ce changement n'écrit pas l'ADR de ce dépôt.
2. **`traceability-checker.md` est inclus** (projets sans `agent-profiles`) : sans lui, le faux signalement de l'issue persiste. Précédent : changement archivé #197.
3. **Jira : hors périmètre, issue séparée.** L'étape « Clé Jira » de `ci.yml` (lignes 107-113, sous `@@module:jira` seul) lance `check-jira-key.mjs`, qui n'exempte que `dependabot/` et `release-please--` et exige une clé dans le titre ou la branche : la PR de mise à jour échoue au job `pr-title` dès que le module `jira` est présent, en `issue-source` comme en `jira-source`. Une issue séparée corrige le script ; ici, l'exception est écrite en `issue-source` seulement, une phrase sous `jira` dit que le contrôle refuse la PR, et le titre accepté est borné « sans `jira` ». Aucune forme de corps Jira n'est inventée.
4. **GitLab non touché** : le bloc MR de `docs/workflow.md` ne reçoit pas la puce ; aucun contrôle de branche n'y existe.
5. **Sens de `#N` hors de ce dépôt** : `Refs #N` et `(#N, …)` désignent les issues du dépôt que la version livre ; ils sont conditionnels (« quand la version livre des issues du dépôt »). Dans un projet généré sans issue livrée, la PR sans suffixe ni `Refs` est conforme (scénario). Assumé : quand la version livre des issues, aucun contrôle ne voit une PR sans suffixe ni `Refs`.
6. **Modèle de PR du module `github` inchangé** : le corps d'une PR de mise à jour est écrit par `developer` sous `.proposals/<nom>.md` (ARCH-023), il n'utilise pas le modèle.
7. **Titre de l'issue** : l'issue donne `chore: update project-bootstrap to <version> (#…)` ; le suffixe est conditionnel (décision 5).
8. **La trace de gouvernance reste exigée** : la PR de mise à jour garde sa trace d'origine « phase 5 du plugin » (spec `profile-skills`, « Trace d'origine exigée dans la PR »).

Restants (non bloquants pour l'application) :

- L'issue séparée du contrôle de clé Jira reste à ouvrir : écriture visible à l'extérieur, décision de l'utilisateur (niveau 5).
- Le libellé exact de la puce d'ARCH-005 de ce dépôt est celui d'`architect` ; le modèle généré en donne le texte (design D2c).
- Copies de ce dépôt : `docs/workflow.md` et `.claude/skills/pr-readiness-review/SKILL.md` ne sont pas modifiés par ce changement : phase 5 après la release (tâche 8.1), dont la PR sera la première à suivre la forme.
- Outils : `archgate review-context --base main` a été refusé par le hook du profil `business-analyst` ; les ADR ont été lus directement (ARCH-005, ARCH-020, ARCH-022, ARCH-023).

## Hors périmètre

- `CLAUDE.md`, `docs/workflow.md`, `.claude/`, `.github/` de ce dépôt (gouvernance : phase 5 après la release), et l'ADR ARCH-005 de ce dépôt (tâche 0.2, `architect`).
- Le modèle de PR du module `github`, `check-jira-key.mjs` et le mode `jira-source` (issue séparée), le bloc GitLab de `docs/workflow.md`.
- Toute autre PR `chore` : l'exception ne vaut que pour la PR de mise à jour du plugin ; `chore/update-deps` reste soumise à la règle de branche.
- Le code du générateur (`scaffold.mjs`), les migrations, la table `PROFILES` et les hooks.
- La trace d'origine des fichiers de gouvernance (inchangée).

## Impact

Modèles `core/templates{,.en}/docs/workflow.md`, `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`, `github/templates{,.en}/.claude/agents/traceability-checker.md`, `archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-*.md`, `skills/project-bootstrap/SKILL.md`, `references/pitfalls.md`, `tests/scaffold.test.mjs`, vingt instantanés. Nouvelle spec `update-pr-exception`, delta de `profile-skills`. Aucun script du générateur, aucun hook.
