# Spec Delta

## MODIFIED Requirements

### Requirement: Contrôle de la clé Jira
`scripts/check-jira-key.mjs` SHALL lire `PR_TITLE` et `HEAD_REF` dans l'environnement et réussir seulement si la clé Jira figure, comme mot entier, dans le titre ou la branche. En mode `jira`, la branche SHALL commencer par `<type>/<CLE-N>-`. Les branches `dependabot/`, `release-please--` et `chore/update-bootstrap-` sont exemptées avant ces contrôles, sur leur nom seul, et `docs/jira.md` le dit. Sans clé `jira`, toute clé `[A-Z][A-Z0-9]+-N` est acceptée.

#### Scenario: Clé dans la branche
- **WHEN** la branche est `feat/ABC-12-import` et le titre n'a pas de clé, en mode `github`
- **THEN** le contrôle réussit

#### Scenario: Clé absente
- **WHEN** ni le titre ni la branche n'ont de clé
- **THEN** le contrôle échoue et donne un exemple avec la clé en description du titre

#### Scenario: Autre projet ou mot plus long
- **WHEN** la clé du projet est `ABC` et seule `XYZ-1` ou `XABC-12` figure
- **THEN** le contrôle échoue

#### Scenario: Mode jira
- **WHEN** `jiraSource` vaut `jira` et la branche est `feat/import` (clé dans le titre) ou `feat/abc-12-x`
- **THEN** le contrôle échoue : la branche doit être `<type>/<CLE-N>-<slug>`

#### Scenario: Exemptions
- **WHEN** la branche commence par `dependabot/` ou `release-please--`
- **THEN** le contrôle réussit

#### Scenario: PR de mise à jour du plugin
- **WHEN** la branche est `chore/update-bootstrap-0.1.28` ou `chore/update-bootstrap-1.0.0-rc.1` et le titre `chore: update project-bootstrap to 0.1.28`, sans clé dans l'un ni l'autre, en mode `github` puis en mode `jira`
- **THEN** le contrôle réussit dans les deux modes, y compris en mode `jira` où la branche n'a pas la forme `<type>/<CLE-N>-<slug>`

#### Scenario: Autre branche sans clé
- **WHEN** la branche est `chore/update-deps`, `chore/update-bootstrap` (sans tiret final), `feat/update-bootstrap-1`, `xchore/update-bootstrap-1`, `feat/chore/update-bootstrap-1` ou `Chore/update-bootstrap-1` (casse), sans clé dans le titre ni la branche
- **THEN** le contrôle échoue : seul le préfixe `chore/update-bootstrap-` en début de branche est exempté

#### Scenario: Exemptions documentées
- **WHEN** `docs/jira.md` est généré avec `jira`, en français puis en anglais
- **THEN** il cite `dependabot/`, `release-please--` et `chore/update-bootstrap-` parmi les branches exemptées et dit que l'exemption se fonde sur le nom de la branche seul
