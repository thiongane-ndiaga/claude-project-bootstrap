# release-pr-exception Specification

## Purpose
Dire, dans les textes générés qui décrivent la traçabilité (workflow, ADR de conventions, contrôle de la PR), que la PR de release-please est une branche sans issue, comme celle de Dependabot, sans qu'aucune des deux soit présentée comme l'unique exception.

## Requirements

### Requirement: Exception de traçabilité de la PR de release-please
Quand le module `release` est choisi, `docs/workflow.md`, l'ADR de conventions (ARCH-005) et le contrôle de traçabilité généré (`traceability-checker`, ou `pr-readiness-review` avec `agent-profiles`) SHALL indiquer que les PR de release-please (branche `release-please--…`, titre `chore(main): release X.Y.Z`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue ni `Closes #N`. En mode `jira`, la branche attendue est `<type>/<CLE-N>-<slug>` et le corps `Refs <CLE-N>`.

#### Scenario: Source GitHub, français et anglais
- **WHEN** un projet est généré avec `claude`, `github`, `archgate`, `release`, puis en anglais
- **THEN** `docs/workflow.md`, ARCH-005 et `traceability-checker.md` citent la branche `release-please--…`, le titre `chore(main): release X.Y.Z`, `<type>/<issue>-<slug>` et `Closes #N` dans leur langue

#### Scenario: Avec agent-profiles
- **WHEN** un projet est généré avec `agent-profiles`, `github` et `release`
- **THEN** `pr-readiness-review` cite la branche `release-please--…` comme sans issue ni `Closes #N`, et `traceability-checker.md` n'existe pas

#### Scenario: Source Jira
- **WHEN** un projet est généré avec `github`, `release`, `jira` et `jiraSource: jira`
- **THEN** ces fichiers citent `<type>/<CLE-N>-<slug>` et `Refs <CLE-N>` pour la branche `release-please--…`

#### Scenario: Module absent
- **WHEN** le module `release` n'est pas choisi
- **THEN** aucun de ces fichiers ne contient `release-please--`

### Requirement: Exception propre à chaque outil
Chaque outil SHALL avoir sa puce d'exception, conditionnée par son module : celle de release-please MUST NOT nommer Dependabot, celle de Dependabot MUST NOT nommer release-please. Avec les deux modules, chacun des fichiers de l'exigence précédente porte les deux puces.

#### Scenario: Release sans Dependabot
- **WHEN** un projet est généré avec `release` sans `dependabot`
- **THEN** la puce de release-please ne nomme pas Dependabot, et `docs/workflow.md`, ARCH-005 et `traceability-checker.md` ne contiennent pas « dependabot », sans tenir compte de la casse

#### Scenario: Dependabot sans release
- **WHEN** un projet est généré avec `dependabot` sans `release`
- **THEN** la puce de Dependabot est présente dans ces fichiers et aucun ne contient `release-please--`

#### Scenario: Les deux modules
- **WHEN** un projet est généré avec `release` et `dependabot`
- **THEN** chacun de ces fichiers contient la puce `dependabot/…` et la puce `release-please--…`, distinctes

### Requirement: Aucune exception présentée comme la seule
Le `docs/workflow.md` généré MUST NOT qualifier une exception de « seule exception » (« only exception » en anglais), que `dependabot`, `release` ou les deux soient choisis. La règle de la branche de Dependabot reste celle de `dependency-updates`.

#### Scenario: Dependabot seul
- **WHEN** un projet est généré avec `dependabot` sans `release`, en français puis en anglais
- **THEN** `docs/workflow.md` ne contient ni « seule exception » ni « only exception »

#### Scenario: Les deux modules
- **WHEN** un projet est généré avec `release` et `dependabot`
- **THEN** `docs/workflow.md` ne contient ni « seule exception » ni « only exception »
