Issue: #238
ADR: ARCH-005 (gouverne l'exception de la PR de mise à jour et la liste des exceptions de branche ; appliquée, non amendée : le texte de ce dépôt ne cite pas la limite Jira), ARCH-017 (cité : `check-jira-key.mjs` et ses deux modes, inchangés)

## Why

La PR de mise à jour du plugin (phase 5 de `skills/project-bootstrap/SKILL.md`, branche `chore/update-bootstrap-<version>`, exception d'ARCH-005 écrite par #233) est refusée par la CI de tout projet qui active le module `jira` : `scripts/check-jira-key.mjs` n'exempte que `dependabot/` et `release-please--`, exige une clé dans le titre ou la branche, et en mode `jira-source` une branche `<type>/<CLE-N>-<slug>`. La limite n'est aujourd'hui que documentée (une phrase « aucun contournement n'est fourni ») : le projet ne peut pas fusionner sa PR de mise à jour sans contourner la CI à la main.

## Critères d'acceptation de l'issue #238 (repris tels quels)

- [ ] `check-jira-key.mjs` réussit pour une branche `chore/update-bootstrap-<version>` avec un titre `chore: update project-bootstrap to <version>`, en mode `issue-source` et en mode `jira-source`, sans clé dans le titre ni la branche ; il échoue toujours pour une branche d'un autre préfixe sans clé. → `jira-module` (« Contrôle de la clé Jira »), tâches 1.1, 2.1, 2.2.
- [ ] L'étape « Clé Jira » de `ci.yml` exempte le même préfixe : une PR de mise à jour passe la CI d'un projet avec le module `jira`. → **écart assumé** (voir ci-dessous) : l'étape exécute le script, qui exempte le préfixe ; exigence « Étapes de clé Jira sans condition de branche », tâches 1.3, 3.1.
- [ ] La phrase « … refuse cette PR : aucun contournement n'est fourni » (et sa version anglaise) n'apparaît plus dans `docs/workflow.md`, `traceability-checker.md` ni `pr-readiness-review/SKILL.md`, avec ou sans `jira`. → exigence « Aucune limite Jira dite dans les textes de la PR de mise à jour », tâches 1.5, 2.4, 2.5.
- [ ] La spec `update-pr-exception` (exigence « Jira limit ») et la spec `jira-module` décrivent l'exemption ; arc42 §8 cite le préfixe parmi les exemptions Jira. → deltas des deux specs ; arc42 : suivi du workflow (`architect`, dans la même PR, après l'archive et avant la fusion).
- [ ] Des tests de génération vérifient le script et l'étape de `ci.yml` (fr et en), et un test de parité fr/en vérifie que les deux versions retirent la phrase ; `node .bootstrap/run-checks.mjs` passe. → tâches 1.1 à 1.7, 5.1.
- [ ] Les instantanés de `tests/snapshots/` sont à jour et le changement OpenSpec est validé (`openspec validate <id> --strict --no-interactive`). → tâches 4.1, 5.3.

## What Changes

Décisions actées (chef de projet) : exempter `chore/update-bootstrap-` dans `check-jira-key.mjs`, avant tout contrôle de forme `<type>/<CLE-N>-` (mode `jira-source`) ; retirer la phrase Jira des modèles, avec ou sans le module `jira` ; couvrir l'étape `Clé Jira` du `Jenkinsfile` (avec `gitlab`) par le script, sans modifier le `Jenkinsfile` ; parité fr/en ; instantanés régénérés.

**Écart avec l'issue (arbitrage de niveau 3, `project-lead`)** : l'issue prévoyait aussi une condition dans l'étape « Clé Jira » de `ci.yml`, tenue alignée avec le script par un test. Le changement s'en écarte : l'exemption vit dans le seul script, comme `dependabot/` et `release-please--`. Raisons : source unique de la règle, aucune divergence possible (par exemple de casse avec `startsWith`), aucun test d'alignement à maintenir. `ci.yml` et ses instantanés ne changent pas ; le test existant de `jira.test.mjs` sur l'étape (`if: ${{ !cancelled() }}`, ligne 122) reste vrai.

- `jira/templates{,.en}/scripts/check-jira-key.mjs` : le préfixe rejoint l'expression des branches d'outil, avant le contrôle de clé et avant le contrôle de branche de `jira-source`.
- `jira/templates{,.en}/docs/jira.md` : la liste des branches exemptées cite le préfixe et dit que l'exemption se fonde sur le nom de branche seul. **Décision (niveau 1, cohérence documentation/script) : dans le périmètre** ; l'issue ne le liste pas.
- Phrase Jira retirée, avec son bloc `@@module:jira` : `core/templates{,.en}/docs/workflow.md`, `github/templates{,.en}/.claude/agents/traceability-checker.md`, `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`.
- `skills/project-bootstrap/references/pitfalls.md` : la puce de #233 ne dit plus que le contrôle refuse la PR.
- Tests : `jira/tests/jira.test.mjs` (script, deux modes, mutations côté script ; `docs/jira.md`), `tests/scaffold.test.mjs` (`ci.yml` inchangé, absence de la phrase, parité fr/en ; les tests de #233 qui exigent la phrase sont inversés), `gitlab/tests/gitlab.test.mjs` (le contrôle du `Jenkinsfile` de la ligne 114 est cité, non réécrit ; un contrôle du script avec `gitlab` s'y ajoute) ; instantanés régénérés.
- Specs : `update-pr-exception` (REMOVED de l'exigence de la phrase, ADDED de deux exigences, MODIFIED de deux), `jira-module` (MODIFIED de « Contrôle de la clé Jira », tous les scénarios gardés plus trois).

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `update-pr-exception` : exigence « Limite du contrôle de clé Jira dite sous le module jira » REMOVED ; exigences ADDED (étapes de clé Jira sans condition de branche, phrase Jira absente) ; « Titre de la PR de mise à jour accepté par le contrôle » et « Périmètre de l'exception » MODIFIED (tous leurs scénarios gardés).
- `jira-module` : « Contrôle de la clé Jira » MODIFIED (le préfixe est exempté sur le nom de branche seul, tous les scénarios gardés plus trois).

## Hors périmètre

- Toute autre exemption (autre préfixe de branche, autre contrôle de la CI) ; `ci.yml` (aucune condition ajoutée) ; `check-pr-title.mjs` ; le contrôle de la forme du titre ou de `Refs` pour la PR de mise à jour.
- Le `Jenkinsfile` (aucune modification : l'étape `Clé Jira` exécute le script) et le comportement quand `CHANGE_BRANCH` manque.
- Le mode `jira-source` côté relecture : aucune puce de mise à jour n'y est écrite (#233, inchangé), donc `pr-readiness-review` et `traceability-checker` y signalent la branche `chore/update-bootstrap-…` comme écart à `<type>/<CLE-N>-<slug>` ; seul le contrôle de clé l'exempte. À dire dans la PR.
- Les copies de ce dépôt (`docs/workflow.md`, `.claude/`, `.github/`, `CLAUDE.md`) : fichiers de gouvernance, phase 5 après la release.
- `docs/architecture/` de ce dépôt (ARCH-005, arc42) : écrit par `architect`, hors de ce changement.

## Points ouverts

1. **arc42 et ARCH-005 (à `architect`, dans la même PR, après l'archive et avant la fusion)** : §8 ligne « Contrôle par l'environnement » (exemptions : ajouter `chore/update-bootstrap-`) ; §8 puce « Exception, PR de mise à jour du plugin » (la fin « avec le module `jira`, `check-jira-key.mjs` refuse encore cette PR (section 11) » devient fausse) ; §11 ligne de risque « Faux signalement persistant avec le module `jira` » (levée : à retirer ou à passer en risque clos). ARCH-005 de ce dépôt ne cite pas la limite Jira : aucun amendement.
2. **Exemption par le seul nom de branche** : comme `dependabot/`, le préfixe suffit, le titre n'est pas contrôlé. Quiconque nomme une branche `chore/update-bootstrap-…` échappe au contrôle de clé ; risque assumé, déjà celui des deux autres exemptions, dit dans `docs/jira.md`.

## Impact

Modèles `jira/templates{,.en}` (script, `docs/jira.md`), `core/templates{,.en}/docs/workflow.md`, `github/templates{,.en}/.claude/agents/traceability-checker.md`, `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`, `references/pitfalls.md`, `jira/tests/jira.test.mjs`, `gitlab/tests/gitlab.test.mjs`, `tests/scaffold.test.mjs`, huit instantanés pour le script et `docs/jira.md` (liste exacte dans le design D6). Aucun `ci.yml`, aucun `Jenkinsfile`, aucun script du générateur, aucun hook.
