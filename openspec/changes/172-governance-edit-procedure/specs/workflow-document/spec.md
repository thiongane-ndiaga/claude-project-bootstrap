## ADDED Requirements

### Requirement: Procédure de modification de la gouvernance dans « Qui fait quoi »
Avec `agent-profiles`, la section « Qui fait quoi » du `docs/workflow.md` généré SHALL décrire, hors du tableau, la procédure de proposition (`.proposals/`, puis `git apply --check`, `git apply --stat`, `git apply` par l'utilisateur), l'exception de la phase 5 et le push délégué à `developer` avec l'accord de l'utilisateur. La cellule d'écriture de `developer` MUST NOT citer `.proposals/`.

#### Scenario: Procédure décrite
- **WHEN** un projet est généré avec `agent-profiles`, en français puis en anglais
- **THEN** la section contient `.proposals/`, les trois commandes `git apply` dans l'ordre et l'exception de la phase 5

#### Scenario: Ligne developer égale à writeExcept
- **WHEN** un projet est généré avec `agent-profiles`
- **THEN** la liste de la ligne `developer` égale `writeExcept` du hook généré et ne contient pas `.proposals/`

#### Scenario: Sans agent-profiles
- **WHEN** `agent-profiles` n'est pas sélectionné
- **THEN** le document ne contient pas `.proposals/`
