# Spec Delta

## ADDED Requirements

### Requirement: Étapes de clé Jira sans condition de branche
L'étape « Clé Jira » du job `pr-title` de `ci.yml` (avec `github`) et l'étape `Clé Jira` du `Jenkinsfile` (avec `gitlab`) SHALL exécuter `scripts/check-jira-key.mjs` et MUST NOT porter de condition sur le nom de la branche : l'exemption de `chore/update-bootstrap-` vit dans le seul script.

#### Scenario: ci.yml sans condition de branche, français et anglais
- **WHEN** `ci.yml` est généré avec `github` et `jira`, en français puis en anglais, avec `jiraSource` par défaut puis `jira`
- **THEN** la condition de l'étape est `${{ !cancelled() }}` seule, sans `startsWith` ni `head_ref`, et l'étape exécute `node scripts/check-jira-key.mjs` avec `PR_TITLE` et `HEAD_REF`

#### Scenario: Jenkinsfile sans condition de branche
- **WHEN** un projet est généré avec `gitlab`, `jenkins` et `jira`, en français puis en anglais
- **THEN** l'étape `Clé Jira` (`Jira key`) exécute le script avec `HEAD_REF` pris dans `CHANGE_BRANCH`, sans condition sur le nom de la branche

#### Scenario: Branche de mise à jour avec gitlab
- **WHEN** le script généré avec `gitlab`, `jenkins` et `jira` reçoit la branche `chore/update-bootstrap-0.1.28` sans clé
- **THEN** il réussit

### Requirement: Aucune limite Jira dite dans les textes de la PR de mise à jour
`docs/workflow.md`, `traceability-checker.md` (sans `agent-profiles`) et `pr-readiness-review` (avec) MUST NOT contenir la phrase qui dit que `scripts/check-jira-key.mjs` refuse la PR de mise à jour, avec ou sans le module `jira`, en français et en anglais. Un test de parité MUST vérifier que les deux langues la retirent.

#### Scenario: Avec jira, français et anglais
- **WHEN** un projet est généré avec `github` et `jira` (`jiraSource` par défaut), en français puis en anglais
- **THEN** aucune ligne qui suit la puce de mise à jour ne cite `check-jira-key.mjs`, et aucun de ces trois fichiers ne contient `aucun contournement`, `no workaround`, `refuse cette PR` ni `refuses this PR`

#### Scenario: Sans jira
- **WHEN** un projet est généré avec `github` sans `jira`
- **THEN** aucun de ces fichiers ne contient `check-jira-key` ni l'une de ces quatre chaînes

#### Scenario: Phrase réintroduite dans une seule langue
- **WHEN** une ligne de continuation qui cite `check-jira-key.mjs` est ajoutée sous la puce dans une copie anglaise de la variante générée avec `jira`
- **THEN** le test qui compare les lignes de continuation françaises et anglaises (éléments de code ligne à ligne) échoue, et celui qui exige qu'aucune ligne de continuation ne cite `check-jira-key` échoue aussi

#### Scenario: Puce et ligne de contrôle inchangées
- **WHEN** un projet est généré avec `github` et `jira`
- **THEN** la puce de mise à jour garde ses éléments de code, et la ligne « Clé Jira » du tableau des contrôles de `docs/workflow.md` est présente

## MODIFIED Requirements

### Requirement: Titre de la PR de mise à jour accepté par le contrôle
Le titre `chore: update project-bootstrap to <version> (#N, …)` SHALL être accepté par `scripts/check-pr-title.mjs`, avec ou sans le module `jira`, afin que la PR de mise à jour passe le job `pr-title` sans intervention. Avec `jira`, la clé Jira n'est pas exigée pour cette PR : voir l'exemption du préfixe de branche.

#### Scenario: Titre de PR de mise à jour
- **WHEN** `check-pr-title.mjs` reçoit `chore: update project-bootstrap to 0.1.27 (#213, #198)`, puis `chore: update project-bootstrap to 0.1.27`
- **THEN** le contrôle réussit dans les deux cas

#### Scenario: Avec jira
- **WHEN** un projet est généré avec `github` et `jira`, puis `check-pr-title.mjs` et `check-jira-key.mjs` reçoivent le titre `chore: update project-bootstrap to 0.1.27 (#213)` et la branche `chore/update-bootstrap-0.1.27`
- **THEN** les deux contrôles réussissent

### Requirement: Périmètre de l'exception
La puce de mise à jour MUST NOT apparaître sans `github`, avec `gitlab`, ni en mode `jira-source` ; `pr-readiness-review` et `traceability-checker.md` MUST NOT l'avoir hors de leur module (`agent-profiles`, ou `github` sans lui). Les instantanés SHALL changer seulement dans les fichiers qui portent la puce, la phrase Jira retirée, ou le script de clé Jira et sa documentation.

#### Scenario: Générations sans la puce
- **WHEN** un projet est généré sans `github`, avec `gitlab`, ou avec `github` et `jiraSource: jira`
- **THEN** `docs/workflow.md`, ARCH-005, `traceability-checker.md` et `pr-readiness-review` ne contiennent ni `chore/update-bootstrap-` ni `update project-bootstrap`

#### Scenario: Instantanés
- **WHEN** les instantanés de la matrice sont régénérés après l'exemption Jira de la PR de mise à jour
- **THEN** seuls changent `scripts/check-jira-key.mjs` et `docs/jira.md` (instantanés avec `jira`) et les lignes de la phrase retirée de `docs/workflow.md`, `traceability-checker.md` et `pr-readiness-review` ; `ci.yml` et les `Jenkinsfile` ne changent pas

## REMOVED Requirements

### Requirement: Limite du contrôle de clé Jira dite sous le module jira
**Reason**: La limite est levée : `check-jira-key.mjs` exempte la branche `chore/update-bootstrap-`, et les étapes de `ci.yml` et du `Jenkinsfile` qui l'exécutent en bénéficient sans changer. L'exigence imposait la phrase « refuse cette PR » ; son en-tête ne peut pas être modifié pour exiger l'inverse.
**Migration**: `jira-module`, « Contrôle de la clé Jira » (exemption dans le script) ; ici, « Étapes de clé Jira sans condition de branche » et « Aucune limite Jira dite dans les textes de la PR de mise à jour ».
