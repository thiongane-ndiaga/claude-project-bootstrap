## MODIFIED Requirements

### Requirement: Exception de la PR de mise à jour dans ARCH-005
Avec `archgate` et `github` en mode `issue-source`, l'ARCH-005 généré SHALL contenir une puce « Exception » pour les PR de mise à jour du plugin : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, ni issue propre ni `Closes #N`, corps avec `Refs #N`. La puce MUST NOT nommer Dependabot ni release-please.

#### Scenario: ARCH-005 généré, français et anglais
- **WHEN** un projet est généré avec `archgate` et `github`, puis en anglais
- **THEN** ARCH-005 contient une seule puce de mise à jour, avec ses sept éléments de code dans sa langue et dans cet ordre : la branche `chore/update-bootstrap-<version>`, le titre `chore: update project-bootstrap to <version>`, `(#N, …)`, `project-bootstrap`, `<type>/<issue>-<slug>`, `Closes #N`, `Refs #N`

#### Scenario: Suffixe conditionnel
- **WHEN** un projet est généré avec `archgate` et `github` seuls, avec en plus `openspec`, puis avec en plus `openspec` et `jira`, en français puis en anglais
- **THEN** dans la puce, `(#N, …)` est suivi immédiatement de « quand la version livre des issues du dépôt » (« when the version delivers issues of the repository » en anglais)

#### Scenario: Sans Dependabot ni release-please
- **WHEN** un projet est généré avec `archgate` et `github` sans `dependabot` ni `release`
- **THEN** ARCH-005 contient la puce et ne contient ni « dependabot » ni `release-please--`, sans tenir compte de la casse
