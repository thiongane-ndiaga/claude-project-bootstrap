# workflow-document Specification

## Purpose
Définir le contenu du `docs/workflow.md` généré au-delà de l'ordre des étapes : qui fait quoi, échelle d'arbitrage, journal des décisions, table de double encodage des règles et commandes OpenSpec.

## Requirements

### Requirement: Qui fait quoi
Avec le module `agent-profiles`, le `docs/workflow.md` généré SHALL contenir une section « Qui fait quoi » listant chaque agent généré dans `.claude/agents/`, une ligne par agent, avec son rôle dans les étapes et ses droits d'écriture. Un agent généré sans ligne, ou une ligne d'un agent non généré, MUST NOT exister.

#### Scenario: Profil optionnel choisi
- **WHEN** `profiles` contient `scout`
- **THEN** la table contient la ligne de `scout`

#### Scenario: Profil optionnel absent
- **WHEN** `profiles` ne contient pas `scout`
- **THEN** la table ne contient pas de ligne `scout`

#### Scenario: Sans agent-profiles
- **WHEN** le module `agent-profiles` n'est pas sélectionné
- **THEN** le document ne contient ni « Qui fait quoi », ni échelle d'arbitrage, ni journal des décisions

#### Scenario: Agents fixes absents
- **WHEN** `agent-profiles` est sélectionné sans `openspec`, `github`, `arc42` ni `archgate`
- **THEN** la table ne contient aucune ligne de `spec-reviewer`, `traceability-checker`, `arc42-keeper` ni `architecture-explorer`

#### Scenario: Agents historiques absents de la table
- **WHEN** `agent-profiles` est sélectionné avec tous les modules
- **THEN** la table ne contient aucune ligne de `spec-reviewer`, `traceability-checker`, `arc42-keeper` ni `architecture-explorer`, qui ne sont pas générés

### Requirement: Échelle d'arbitrage et journal des décisions
Avec `agent-profiles`, le document SHALL contenir l'échelle d'arbitrage à cinq niveaux, ses lignes reprises mot pour mot de `project-lead`, et le journal des décisions : un ADR pour le structurant (mention omise sans le module `archgate`), le message de livraison pour le courant. Les deux langues MUST respecter cette égalité avec le `project-lead` de leur langue.

#### Scenario: Échelle identique
- **WHEN** un projet est généré avec `agent-profiles`, en français puis en anglais
- **THEN** les cinq lignes de l'échelle de `workflow.md` égalent celles de `project-lead.md` de la même langue

### Requirement: Table de double encodage
Le document SHALL contenir, dès qu'une règle y figure, une table « Double encodage » : une ligne par puce de la section `## Règles` du `CLAUDE.md` généré, par règle de `project-lead` (« qui écrit ne relit pas ») et par garde-fou de profil, avec le texte de la règle et son garde-fou ou la mention « consigne seulement » (« instruction only » en anglais). Sans règle applicable, la section MUST NOT apparaître.

#### Scenario: Règle sans garde-fou
- **WHEN** `archgate` est sélectionné sans `agent-profiles`
- **THEN** la ligne de la règle sur `rules.d.ts` porte « consigne seulement » et ne cite aucun fichier

#### Scenario: Règle bornée pour les profils
- **WHEN** `agent-profiles` est sélectionné
- **THEN** une ligne distincte cite `.claude/hooks/profile-guard.mjs` pour le périmètre d'écriture des profils

#### Scenario: Puce de CLAUDE.md sans ligne
- **WHEN** une puce de `## Règles` du `CLAUDE.md` généré n'a pas de ligne dans la table
- **THEN** le test échoue en nommant la puce

#### Scenario: Module core seul
- **WHEN** seul `core` est sélectionné
- **THEN** le document ne contient pas la section

### Requirement: Fichiers cités par la table de double encodage
Une cellule de garde-fou SHALL nommer ses fichiers par leur chemin complet depuis la racine ; chacun MUST exister dans le projet généré.

#### Scenario: Garde-fou cité
- **WHEN** une ligne cite `scripts/check-pr-title.mjs`
- **THEN** ce fichier existe dans le projet généré

### Requirement: Commandes OpenSpec documentées
Avec le module `openspec`, les étapes du document SHALL décrire `/opsx:explore` (qui, quand, ce qu'il produit), `/opsx:update` (révision des artefacts, jamais du code), `/opsx:sync` et le marqueur `skip_specs: true` de `.openspec.yaml` pour un changement sans comportement.

#### Scenario: Module openspec sélectionné
- **WHEN** un projet est généré avec `openspec`
- **THEN** le document cite `/opsx:explore`, `/opsx:update`, `/opsx:sync` et `skip_specs: true`

#### Scenario: Sans openspec
- **WHEN** `openspec` n'est pas sélectionné
- **THEN** le document ne cite ni `/opsx:explore`, ni `/opsx:update`, ni `/opsx:sync`, ni `skip_specs`

### Requirement: Liste de gouvernance de developer dans « Qui fait quoi »
Avec `agent-profiles`, la cellule d'écriture de la ligne `developer` du `docs/workflow.md` généré SHALL citer, entre accents graves et séparées par des virgules, exactement les entrées de `writeExcept` du profil `developer` du hook généré, dans le même ordre, sans autre élément entre accents graves. Les deux langues MUST respecter cette égalité ; le test de génération MUST échouer, en nommant les entrées, à la moindre divergence.

#### Scenario: Liste du tableau égale à la liste du hook
- **WHEN** un projet est généré avec `agent-profiles`, en français puis en anglais
- **THEN** la liste de la ligne `developer` égale `writeExcept` de `.claude/hooks/profile-guard.mjs`, entrée par entrée et dans le même ordre

#### Scenario: Entrée de fichier et d'archive citée
- **WHEN** la ligne `developer` est lue dans le document généré
- **THEN** elle cite `openspec/changes/archive/`, `openspec/config.yaml`, `claude.md` et `release-please-config.json`

#### Scenario: Liste présente sans module optionnel
- **WHEN** seuls `claude` et `agent-profiles` sont sélectionnés
- **THEN** la ligne `developer` porte la liste complète, sans dépendre d'un autre module

#### Scenario: Entrée manquante dans le tableau
- **WHEN** le tableau généré omet `openspec/schemas/`
- **THEN** le test échoue en nommant `openspec/schemas/`

#### Scenario: Entrée ajoutée au hook seulement
- **WHEN** une entrée est ajoutée à `writeExcept` sans l'être au modèle de `workflow.md`
- **THEN** le test échoue en nommant l'entrée, en français comme en anglais

#### Scenario: Ordre différent
- **WHEN** le tableau cite les mêmes entrées dans un autre ordre que `writeExcept`
- **THEN** le test échoue en signalant l'ordre

#### Scenario: Entrée citée deux fois
- **WHEN** le tableau cite deux fois `.github/`
- **THEN** le test échoue en nommant `.github/` comme entrée répétée

#### Scenario: Élément en trop entre accents graves
- **WHEN** la cellule d'écriture de `developer` cite entre accents graves un élément absent de `writeExcept`, par exemple dans la phrase qui suit la liste
- **THEN** le test échoue en nommant l'élément

### Requirement: Statuts du Project dans le workflow
Avec `projects` et `issue-source`, `docs/workflow.md` SHALL dire que la carte passe en *In Progress* à la création de la branche sur GitHub et en *In Review* à l'ouverture de la PR, « automatiques avec le secret, manuels sans » (« automatic with the secret, manual without » en anglais), et nommer `PROJECT_TOKEN` et `PROJECT_NUMBER`. Avec `projects` et `jira-source`, il SHALL dire que ces statuts se règlent à la main, sans « auto-add ». Sans `projects`, il n'en parle pas.

#### Scenario: Source GitHub
- **WHEN** un projet est généré avec `github` et `projects`, en français puis en anglais
- **THEN** le document contient « automatiques avec le secret, manuels sans » puis « automatic with the secret, manual without », cite `PROJECT_TOKEN` et `PROJECT_NUMBER`, la création de la branche sur GitHub et l'ouverture de la PR

#### Scenario: Source Jira
- **WHEN** un projet est généré avec `github`, `projects`, `jira` et `jiraSource: jira`
- **THEN** le document ne cite ni `PROJECT_TOKEN`, ni `PROJECT_NUMBER`, ni « auto-add » et dit que *In Progress* et *In Review* se règlent à la main

#### Scenario: Sans projects
- **WHEN** un projet est généré avec `github` sans `projects`
- **THEN** le document ne cite ni *In Progress*, ni *In Review*, ni `PROJECT_TOKEN`, ni `PROJECT_NUMBER`

#### Scenario: Marqueurs identiques dans les deux langues
- **WHEN** les modèles français et anglais de `docs/workflow.md` sont comparés
- **THEN** leurs marqueurs `@@module` et `@@end` sont identiques, dans le même ordre d'imbrication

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
