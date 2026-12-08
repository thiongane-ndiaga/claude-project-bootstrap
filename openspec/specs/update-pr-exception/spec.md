# update-pr-exception Specification

## Purpose
Dire, dans les quatre textes générés qui décrivent la traçabilité d'une PR (`docs/workflow.md`, ARCH-005, `traceability-checker.md`, ou `pr-readiness-review` avec `agent-profiles`), que la PR de mise à jour du plugin (phase 5) est une branche sans issue propre ni changement OpenSpec, avec `Refs #N` à la place de `Closes #N`, et la faire contrôler.

## Requirements

### Requirement: Exception de la PR de mise à jour dans workflow.md
Avec `github` en mode `issue-source`, le `docs/workflow.md` généré SHALL contenir une puce « PR de mise à jour du plugin » (« plugin update PR » en anglais) : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>`, exception à `<type>/<issue>-<slug>` et à `Closes #N`, corps avec `Refs #N` pour chaque issue livrée. La puce MUST NOT nommer Dependabot ni release-please et ne dépend d'aucun de ces modules.

#### Scenario: Source GitHub, français et anglais
- **WHEN** un projet est généré avec `claude` et `github`, puis en anglais
- **THEN** `docs/workflow.md` contient une seule puce de mise à jour, qui cite `chore/update-bootstrap-<version>`, `chore: update project-bootstrap to <version>`, `<type>/<issue>-<slug>`, `Closes #N` et `Refs #N` dans sa langue

#### Scenario: Sans Dependabot ni release-please
- **WHEN** un projet est généré avec `github` sans `dependabot` ni `release`
- **THEN** la puce est présente et `docs/workflow.md` ne contient ni « dependabot » ni `release-please--`, sans tenir compte de la casse

#### Scenario: Avec les deux modules
- **WHEN** un projet est généré avec `github`, `dependabot` et `release`
- **THEN** la puce de mise à jour, celle de Dependabot et celle de release-please sont trois lignes distinctes, et la puce de mise à jour ne nomme aucun des deux outils

### Requirement: Exception de la PR de mise à jour dans pr-readiness-review
Avec `agent-profiles` et `github` en mode `issue-source`, `pr-readiness-review` SHALL reconnaître une PR de mise à jour du plugin à son titre `chore: update project-bootstrap to <version>` ou à une branche `chore/update-bootstrap-…`, et MUST NOT y signaler d'écart à `<type>/<issue>-<slug>`, d'absence de `Closes #N` ni de changement OpenSpec manquant. Sa puce de contrôle de la PR SHALL citer `Refs #N` à la place de `Closes #<issue>` pour cette PR.

#### Scenario: PR de mise à jour conforme
- **WHEN** la branche est `chore/update-bootstrap-0.1.27`, le titre `chore: update project-bootstrap to 0.1.27 (#213, #198)` et le corps porte `Refs #213` et `Refs #198`, sans `Closes`
- **THEN** le tableau rendu ne relève ni écart de branche ni absence de `Closes #N`

#### Scenario: PR conforme sans maillon OpenSpec manquant
- **WHEN** la même PR n'a ni changement sous `openspec/changes/` ni `Issue: #N`
- **THEN** le tableau rendu ne relève aucun maillon OpenSpec manquant pour cette PR

#### Scenario: Skill généré, français et anglais
- **WHEN** `pr-readiness-review` est générée avec `agent-profiles` et `github`, en français puis en anglais
- **THEN** elle contient une puce d'exception qui cite `chore/update-bootstrap-<version>`, `chore: update project-bootstrap to <version>`, `<type>/<issue>-<slug>`, `Closes #N` et `Refs #N`, et dit que la PR n'a pas d'issue propre ; avec `openspec`, une ligne de continuation dit qu'elle n'a pas de changement OpenSpec

#### Scenario: Sans le module openspec
- **WHEN** `pr-readiness-review` est générée avec `agent-profiles` et `github` sans `openspec`
- **THEN** ni la puce ni le fichier ne contiennent « OpenSpec »

### Requirement: Exception de la PR de mise à jour dans traceability-checker
Avec `github` en mode `issue-source` et sans `agent-profiles`, `traceability-checker.md` généré SHALL porter la même exception que `pr-readiness-review` : reconnaissance par le titre ou le préfixe de branche, aucun écart de branche, de `Closes #N` ni de changement OpenSpec pour une PR conforme, écarts « incohérent » sinon. Sa puce de contrôle de la PR SHALL citer `Refs #N` à la place de `Closes #<issue>`. La puce MUST NOT nommer Dependabot ni release-please.

#### Scenario: Agent généré, français et anglais
- **WHEN** un projet est généré avec `github`, `openspec` et les agents historiques, en français puis en anglais
- **THEN** `traceability-checker.md` contient une puce d'exception avec les mêmes éléments de code que celle de `pr-readiness-review`

#### Scenario: PR conforme sans maillon OpenSpec manquant
- **WHEN** une PR de mise à jour conforme n'a ni changement OpenSpec ni `Issue: #N`
- **THEN** le tableau rendu par l'agent ne relève aucun maillon OpenSpec manquant

#### Scenario: Sans le module openspec
- **WHEN** `traceability-checker.md` est généré avec `github` sans `openspec`
- **THEN** ni la puce ni le fichier ne contiennent « OpenSpec »

#### Scenario: Avec agent-profiles
- **WHEN** un projet est généré avec `agent-profiles`
- **THEN** `traceability-checker.md` n'existe pas et la puce est portée par `pr-readiness-review`

### Requirement: Exception de la PR de mise à jour dans ARCH-005
Avec `archgate` et `github` en mode `issue-source`, l'ARCH-005 généré SHALL contenir une puce « Exception » pour les PR de mise à jour du plugin : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>`, ni issue propre ni `Closes #N`, corps avec `Refs #N`. La puce MUST NOT nommer Dependabot ni release-please.

#### Scenario: ARCH-005 généré, français et anglais
- **WHEN** un projet est généré avec `archgate` et `github`, puis en anglais
- **THEN** ARCH-005 contient une seule puce de mise à jour, avec ses six éléments de code dans sa langue

#### Scenario: Sans Dependabot ni release-please
- **WHEN** un projet est généré avec `archgate` et `github` sans `dependabot` ni `release`
- **THEN** ARCH-005 contient la puce et ne contient ni « dependabot » ni `release-please--`, sans tenir compte de la casse

### Requirement: PR de mise à jour non conforme signalée
`pr-readiness-review` et `traceability-checker` SHALL signaler « incohérent » une PR reconnue comme PR de mise à jour dont le titre n'a pas la forme `chore: update project-bootstrap to <version>` avec la version de la branche, dont la branche n'est pas `chore/update-bootstrap-<version>`, dont le corps porte `Closes #N`, ou dont les numéros du titre diffèrent des lignes `Refs #N`. Une autre branche `chore/…` MUST rester soumise à la règle de branche.

#### Scenario: PR de mise à jour d'un projet généré, sans issue livrée
- **WHEN** un projet généré (hors de ce dépôt) a une PR de branche `chore/update-bootstrap-0.1.28`, de titre `chore: update project-bootstrap to 0.1.28` sans suffixe, sans ligne `Refs` ni `Closes`
- **THEN** le tableau rendu ne signale aucun écart de forme de la PR de mise à jour

#### Scenario: Ancienne forme de branche
- **WHEN** la branche est `chore/update-project-bootstrap-0.1.26` pour le titre `chore: update project-bootstrap to 0.1.26 (#198)`
- **THEN** le tableau signale un maillon « incohérent » qui nomme la branche attendue `chore/update-bootstrap-0.1.26`

#### Scenario: Titre ou version différents
- **WHEN** la branche est `chore/update-bootstrap-0.1.27` et le titre `chore: bump project-bootstrap`, ou `chore: update project-bootstrap to 0.1.26`
- **THEN** le tableau signale un maillon « incohérent » qui nomme le titre attendu

#### Scenario: Closes dans le corps
- **WHEN** le corps d'une PR de mise à jour porte `Closes #198`
- **THEN** le tableau signale un maillon « incohérent » et demande `Refs #198`

#### Scenario: Refs absent du corps
- **WHEN** le titre cite `(#213, #198)` et le corps ne porte que `Refs #213`
- **THEN** le tableau signale un maillon « incohérent » qui nomme `#198`

#### Scenario: Refs en trop absent du titre
- **WHEN** le corps porte `Refs #213` et `Refs #198` et le titre ne cite que `(#213)`
- **THEN** le tableau signale un maillon « incohérent » qui nomme `#198`

#### Scenario: Autre chore
- **WHEN** la branche est `chore/update-deps` sans titre de mise à jour du plugin
- **THEN** la PR n'est pas reconnue comme PR de mise à jour : la règle de branche `<type>/<issue>-<slug>` s'applique et l'écart est signalé comme avant

### Requirement: Un seul nom de branche de mise à jour
Les modèles de `docs/workflow.md`, d'ARCH-005, de `traceability-checker.md` et de `pr-readiness-review` (fr et en), `skills/project-bootstrap/SKILL.md` et `references/` SHALL ne citer que `chore/update-bootstrap-<version>` comme branche de mise à jour. Ces fichiers MUST NOT contenir `update-project-bootstrap`.

#### Scenario: Nom unique
- **WHEN** un test parcourt ces fichiers du plugin
- **THEN** `chore/update-bootstrap-<version>` figure dans les quatre modèles (fr et en) et dans `SKILL.md`, et `update-project-bootstrap` ne figure nulle part

### Requirement: Phase 5 du skill alignée
La phase 5 de `SKILL.md` SHALL décrire la PR de mise à jour : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, lignes `Refs #N` et jamais `Closes #N`. L'étape de contrôle MUST NOT renvoyer à « PR comme d'habitude ».

#### Scenario: Étapes 5 et 7
- **WHEN** un test lit la phase 5 de `SKILL.md`
- **THEN** elle cite la branche, le titre, `Refs #N` et l'absence de `Closes #N`, et ne contient plus « PR comme d'habitude »

### Requirement: Titre de la PR de mise à jour accepté par le contrôle
Sans le module `jira`, le titre `chore: update project-bootstrap to <version> (#N, …)` SHALL être accepté par `scripts/check-pr-title.mjs`, afin que la PR de mise à jour passe le job `pr-title` sans intervention. Avec `jira`, le contrôle de clé Jira la refuse : hors périmètre.

#### Scenario: Titre de PR de mise à jour
- **WHEN** `check-pr-title.mjs` reçoit `chore: update project-bootstrap to 0.1.27 (#213, #198)`, puis `chore: update project-bootstrap to 0.1.27`
- **THEN** le contrôle réussit dans les deux cas

### Requirement: Limite du contrôle de clé Jira dite sous le module jira
Avec `jira` et `github` en mode `issue-source`, `docs/workflow.md`, `traceability-checker.md` (sans `agent-profiles`) et `pr-readiness-review` (avec) SHALL dire, sous la puce de mise à jour, que `scripts/check-jira-key.mjs` refuse cette PR au job `pr-title`, sans promettre de contournement. Sans `jira`, cette phrase MUST NOT apparaître.

#### Scenario: Avec jira
- **WHEN** un projet est généré avec `github` et `jira` (`jiraSource: github`), en français puis en anglais
- **THEN** la phrase cite `jira`, `scripts/check-jira-key.mjs` et `pr-title`, et ne promet aucun contournement

#### Scenario: Sans jira
- **WHEN** un projet est généré avec `github` sans `jira`
- **THEN** aucun de ces fichiers ne contient `check-jira-key`

### Requirement: Parité fr/en des éléments de l'exception
Les puces d'exception de `docs/workflow.md`, d'ARCH-005, de `traceability-checker.md` et de `pr-readiness-review` SHALL porter, en français et en anglais, les mêmes éléments de code (entre apostrophes inverses), dans le même ordre. Un test MUST extraire ces éléments dans chaque langue et échouer à la moindre différence, ajout, retrait ou permutation.

#### Scenario: Éléments identiques
- **WHEN** un projet est généré avec les modules qui portent chacun de ces fichiers, en français puis en anglais
- **THEN** pour chaque fichier, la liste des éléments de code de la puce est non vide, identique dans les deux langues, et contient les cinq éléments attendus

#### Scenario: Élément retiré ou ajouté
- **WHEN** un élément est retiré ou ajouté dans la puce d'une seule langue (copie du texte généré)
- **THEN** le test de parité échoue

#### Scenario: Éléments permutés
- **WHEN** deux éléments sont permutés dans la puce d'une seule langue (copie du texte généré)
- **THEN** le test de parité échoue

### Requirement: Périmètre de l'exception
La puce de mise à jour MUST NOT apparaître sans `github`, avec `gitlab`, ni en mode `jira-source` ; `pr-readiness-review` et `traceability-checker.md` MUST NOT l'avoir hors de leur module (`agent-profiles`, ou `github` sans lui). Les instantanés SHALL changer seulement dans les fichiers qui portent la puce ou la phrase Jira.

#### Scenario: Générations sans la puce
- **WHEN** un projet est généré sans `github`, avec `gitlab`, ou avec `github` et `jiraSource: jira`
- **THEN** `docs/workflow.md`, ARCH-005, `traceability-checker.md` et `pr-readiness-review` ne contiennent ni `chore/update-bootstrap-` ni `update project-bootstrap`

#### Scenario: Instantanés
- **WHEN** les instantanés de la matrice sont régénérés
- **THEN** seuls changent `docs/workflow.md` (vingt instantanés), l'ARCH-005 généré (douze), `traceability-checker.md` (six) et `pr-readiness-review` (cinq), et la liste exacte est celle de la tâche 4.1
