# Spec Delta

## MODIFIED Requirements

### Requirement: Procédure de modification de la gouvernance dans « Qui fait quoi »
Avec `agent-profiles`, la section « Qui fait quoi » du `docs/workflow.md` généré SHALL décrire, hors du tableau, la procédure de proposition (`.proposals/`, puis `git apply --check`, `git apply --stat`, `git apply` par l'utilisateur), l'exception de la phase 5 et le push lancé par l'utilisateur (commande exacte donnée par `project-lead`, branche et corps de PR préparés par `developer`). La cellule d'écriture de `developer` MUST NOT citer `.proposals/`.

#### Scenario: Procédure décrite
- **WHEN** un projet est généré avec `agent-profiles`, en français puis en anglais
- **THEN** la section contient `.proposals/`, les trois commandes `git apply` dans l'ordre et l'exception de la phase 5

#### Scenario: Push lancé par l'utilisateur
- **WHEN** un projet est généré avec `agent-profiles`, en français puis en anglais
- **THEN** la section dit que le push est lancé par l'utilisateur (`!`), que `project-lead` en donne la commande exacte et que `developer` prépare la branche et le corps de PR, et ne dit plus qu'il est fait par `developer` sur délégation

#### Scenario: Ligne developer égale à writeExcept
- **WHEN** un projet est généré avec `agent-profiles`
- **THEN** la liste de la ligne `developer` égale `writeExcept` du hook généré et ne contient pas `.proposals/`

#### Scenario: Sans agent-profiles
- **WHEN** `agent-profiles` n'est pas sélectionné
- **THEN** le document ne contient pas `.proposals/`
