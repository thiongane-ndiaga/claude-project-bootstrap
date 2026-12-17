# profile-skills Specification

## Purpose
Porter les méthodes des profils dans quatre skills de projet générées avec agent-profiles (comparaison d'options, mise à jour d'arc42, revue de spec, contrôle de la PR), lancées par architect et qa-engineer.

## Requirements

### Requirement: Skills de projet générées
Avec `agent-profiles`, le module SHALL générer `.claude/skills/<nom>/SKILL.md` pour `adr-options-comparison` avec `archgate`, `arc42-update` avec `arc42`, `spec-review` avec `openspec` et `pr-readiness-review` avec `github`, en français ou en anglais. Sans `agent-profiles`, aucune MUST NOT être générée.

#### Scenario: Tous les modules
- **WHEN** un projet est généré avec `agent-profiles`, `archgate`, `arc42`, `openspec` et `github`
- **THEN** les quatre fichiers `SKILL.md` existent

#### Scenario: Module absent
- **WHEN** un projet est généré avec `agent-profiles` sans `github`
- **THEN** `pr-readiness-review` n'est pas générée et les trois autres le sont selon leurs modules

#### Scenario: Sans agent-profiles
- **WHEN** un projet est généré sans `agent-profiles`
- **THEN** aucune des quatre skills n'est générée

### Requirement: Format des skills
Chaque `SKILL.md` SHALL avoir un frontmatter `name` égal au nom de son dossier et `description` disant quand l'utiliser et quel profil la lance. Il MUST NOT contenir `context`, `hooks`, `allowed-tools` ni de consigne de lancer un agent.

#### Scenario: Frontmatter
- **WHEN** les quatre skills sont générées, en français et en anglais
- **THEN** chacune a `name` égal à son dossier, une `description` qui nomme `architect` ou `qa-engineer`, et ni `context`, ni `hooks`, ni `allowed-tools`, ni `Agent`

### Requirement: Méthodes conservées
`adr-options-comparison` SHALL exiger au moins deux options, des critères, une source par affirmation (« non vérifié » sinon), un tableau critères × options, une recommandation et les questions ouvertes. `arc42-update` SHALL limiter la mise à jour aux sections impactées, résumer avec un lien, laisser la section 9 en pointeur, ne rien inventer et rendre les sections modifiées.

#### Scenario: Skills d'architecture
- **WHEN** `adr-options-comparison` et `arc42-update` sont générées avec leurs modules
- **THEN** chacune contient tous les éléments ci-dessus

### Requirement: Méthodes conservées de qa-engineer
`spec-review` SHALL lire l'issue (avec `github`) et les ADR (avec `archgate`), chercher les exigences non couvertes, les scénarios manquants, les contradictions, le hors-périmètre absent et les tâches non vérifiables, et classer les constats (bloquant, à corriger, suggestion). `pr-readiness-review` SHALL contrôler la chaîne issue, changement, branche, PR, ADR, le modèle de PR et la CI sans commande `gh` qui écrit, et rendre un tableau maillon, statut, correction.

#### Scenario: Skills de qualité
- **WHEN** `spec-review` et `pr-readiness-review` sont générées avec tous les modules
- **THEN** chacune contient tous les éléments ci-dessus et aucune commande `gh` d'écriture

#### Scenario: Exception Dependabot
- **WHEN** `pr-readiness-review` est générée avec `dependabot`
- **THEN** elle indique qu'une branche `dependabot/…` n'a ni issue ni `Closes #N`

### Requirement: Lancement par les profils
Le corps de `architect` SHALL dire de lancer `adr-options-comparison` avant un ADR et `arc42-update` après un ADR accepté ou un changement archivé ; celui de `qa-engineer` `spec-review` avant `/opsx:apply` et `pr-readiness-review` avant le merge. Chaque mention SHALL être conditionnée au module de la skill, et le frontmatter MUST NOT utiliser le champ `skills`.

#### Scenario: Corps des profils
- **WHEN** `architect` et `qa-engineer` sont générés avec tous les modules
- **THEN** chacun cite ses skills et leur moment, sans champ `skills` au frontmatter

#### Scenario: Module absent
- **WHEN** `qa-engineer` est généré sans `openspec`
- **THEN** il ne cite pas `spec-review`

#### Scenario: Changement archivé
- **WHEN** `project-lead.md` est généré avec `arc42`
- **THEN** il demande à `architect` de mettre arc42 à jour après un ADR accepté ou un changement archivé

### Requirement: Workflow généré
Avec `agent-profiles`, `docs/workflow.md` SHALL nommer, aux étapes ADR, changement OpenSpec, exécution, PR et arc42, la skill et le profil qui la lance, contenir une ligne `developer` sans condition de `profiles`, décrire `project-lead` comme orchestrateur et porter la règle « ne produit ni code ni spec » dans sa table des règles doublées.

#### Scenario: Étapes
- **WHEN** un projet est généré avec `agent-profiles` et tous les modules
- **THEN** `docs/workflow.md` cite les quatre skills, une ligne `developer`, `developer` à l'étape d'exécution et `disallowedTools` dans la table des règles doublées

### Requirement: Mise à jour d'un projet existant
`scaffold.mjs --update` sur un projet généré avec `agent-profiles` avant ce changement SHALL ajouter `developer.md` et les skills, fusionner à trois voies les profils modifiés par le projet, conserver un fichier existant hors manifeste, et MUST NOT retirer de fichier d'`agent-profiles`.

#### Scenario: Projet existant
- **WHEN** `--update` est lancé sur un projet généré sans `developer.md` ni skills
- **THEN** ces fichiers sont créés et aucun fichier d'`agent-profiles` n'est signalé dans `retired`

#### Scenario: Profil modifié par le projet
- **WHEN** `architect.md` a été modifié par le projet avant `--update`
- **THEN** la fusion à trois voies conserve la modification ou signale un conflit, sans écraser le fichier

#### Scenario: Fichier hors manifeste
- **WHEN** `.claude/skills/spec-review/SKILL.md` existe déjà hors du manifeste
- **THEN** il est conservé et signalé, pas écrasé

### Requirement: Noms de blocs connus
Un test SHALL refuser, dans les modèles du plugin, un bloc `@@module:` dont aucun nom n'est un module du catalogue ni un pseudo-module.

#### Scenario: Nom inconnu
- **WHEN** un modèle contient `@@module:profile-developer`
- **THEN** le test échoue en nommant le fichier et le bloc

### Requirement: Projets sans agent-profiles inchangés
L'ajout du module `agent-profiles` MUST NOT changer les fichiers générés sans lui : à modèles communs constants, les instantanés des combinaisons sans ce module restent identiques. L'évolution volontaire d'un modèle commun à plusieurs modules reste permise et se lit dans les instantanés.

#### Scenario: Instantanés
- **WHEN** les instantanés sans `agent-profiles` sont régénérés après l'ajout du module
- **THEN** ils sont identiques aux précédents

#### Scenario: Évolution d'un modèle commun
- **WHEN** un modèle commun à plusieurs modules évolue
- **THEN** les instantanés sans `agent-profiles` qui portent ce modèle changent, sans contredire l'exigence

### Requirement: Fichiers de gouvernance relevés par pr-readiness-review
`pr-readiness-review` SHALL relever, parmi les fichiers modifiés par la branche, ceux de gouvernance : `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `openspec/config.yaml`, `openspec/config.yml`, `release-please-config.json`, `.release-please-manifest.json`, et tout fichier sous `.archgate/`, `.bootstrap/`, `.claude/`, `.github/`, `.githooks/`, `openspec/schemas/` ou `.proposals/`. Les chemins SHALL être comparés depuis la racine du dépôt, sans tenir compte de la casse.

#### Scenario: Fichier racine relevé
- **WHEN** la branche modifie `CLAUDE.md`
- **THEN** ce fichier est relevé

#### Scenario: Fichier sous un dossier relevé
- **WHEN** la branche modifie `.claude/agents/x.md`
- **THEN** ce fichier est relevé

#### Scenario: Casse différente
- **WHEN** la branche modifie `Docs/Workflow.md`
- **THEN** ce fichier est relevé comme `docs/workflow.md`

#### Scenario: Fichier de .proposals/
- **WHEN** la branche contient un fichier sous `.proposals/`, ajouté malgré le `.gitignore` (`git add -f`)
- **THEN** il est signalé, à retirer par `git rm --cached`, sans origine admise

#### Scenario: Fichier de .bootstrap/
- **WHEN** la branche modifie `.bootstrap/checks.json`, `.bootstrap/run-checks.mjs` ou `.bootstrap/manifest.json`
- **THEN** ce fichier est relevé et demande une trace d'origine

### Requirement: Fichiers exclus de la détection
`pr-readiness-review` MUST exclure de la détection `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/`, écrits par leurs rédacteurs et par l'archivage, `.git/`, absent de `git diff --name-only`, et les modèles du plugin, dont le chemin ne part pas de la racine du dépôt comme un fichier de gouvernance.

#### Scenario: Dossiers exclus
- **WHEN** la branche modifie `docs/architecture/adrs/x.md`, `openspec/specs/x/spec.md` ou `openspec/changes/archive/x/proposal.md`
- **THEN** aucun de ces fichiers n'est relevé

#### Scenario: Modèle du plugin sous un dossier de gouvernance
- **WHEN** la branche modifie `skills/project-bootstrap/assets/modules/x/templates/.github/workflows/ci.yml` ou `skills/x/templates/docs/workflow.md`
- **THEN** ces fichiers ne sont pas relevés

#### Scenario: Dépôt git nommé parmi les exclusions
- **WHEN** `pr-readiness-review` est générée, en français ou en anglais
- **THEN** sa phrase d'exclusion nomme `.git/` avec sa raison (absent de `git diff --name-only`) à côté des trois dossiers exclus, et aucune autre entrée de `developer.writeExcept`

### Requirement: Trace d'origine exigée dans la PR
Pour chaque fichier relevé, `pr-readiness-review` SHALL exiger dans la PR une trace d'une origine admise : proposition appliquée par l'utilisateur, phase 5, session sans `mainAgent`, `openspec update`, écriture d'Archgate, PR Dependabot ou PR release-please. Sans trace, le maillon est « manquant » avec la correction proposée. Le skill MUST NOT utiliser de commande `gh` qui écrit.

#### Scenario: Origines admises
- **WHEN** `pr-readiness-review` est générée, en français ou en anglais
- **THEN** elle cite les sept origines admises

#### Scenario: Aucune trace
- **WHEN** la branche modifie `.claude/settings.json` et que la PR n'indique aucune origine admise
- **THEN** le tableau rendu porte un maillon « manquant » qui nomme ce fichier et demande la trace

#### Scenario: Skill de lecture seule
- **WHEN** `pr-readiness-review` est générée avec `github`
- **THEN** elle ne contient aucune commande `gh issue` ou `gh pr` qui écrit, ni `gh release`

### Requirement: Trace groupée de .bootstrap/base/
Par exception à « Trace d'origine exigée dans la PR », `pr-readiness-review` SHALL accepter une trace unique pour `.bootstrap/base/` seulement si `git log main..HEAD -- .bootstrap/base/` ne liste que des commits que la PR attribue à la phase 5 et si `.bootstrap/manifest.json` change dans la branche, tracé seul. Sinon chaque base MUST être tracée. `manifest.json`, `checks.json` et `run-checks.mjs` MUST NOT être groupés avec les bases.

#### Scenario: Conditions remplies
- **WHEN** `git log main..HEAD -- .bootstrap/base/` ne liste que des commits attribués à la phase 5 et que `.bootstrap/manifest.json` est tracé seul
- **THEN** une ligne « `.bootstrap/base/` : phase 5 » suffit pour les bases, sans nouvelle origine admise

#### Scenario: Commit hors phase 5
- **WHEN** `git log main..HEAD -- .bootstrap/base/` liste un commit que la PR n'attribue pas à la phase 5
- **THEN** chaque base modifiée est tracée une par une

#### Scenario: Manifeste inchangé
- **WHEN** des bases sont modifiées et que `.bootstrap/manifest.json` ne change pas dans la branche
- **THEN** chaque base modifiée est tracée une par une

#### Scenario: Fichiers jamais groupés
- **WHEN** la branche modifie `.bootstrap/checks.json` ou `.bootstrap/run-checks.mjs` en plus des bases
- **THEN** chacun de ces fichiers porte sa propre trace, hors de la ligne des bases

#### Scenario: Texte du skill
- **WHEN** `pr-readiness-review` est générée, en français ou en anglais
- **THEN** la puce des origines cite `git log main..HEAD -- .bootstrap/base/`, la phase 5 et `manifest.json` tracé seul, et la puce des fichiers relevés ne cite pas `.bootstrap/base/`

### Requirement: Section de gouvernance du modèle de PR
Avec `github` et `agent-profiles`, le modèle de PR généré SHALL contenir, après « Résumé » et avant « Checklist », la section « Fichiers de gouvernance modifiés et origine » (« Modified governance files and origin » en anglais) : une liste, une ligne par fichier (`chemin` : origine), avec « aucun » (« none ») si la branche n'en modifie pas. Sans `agent-profiles`, le modèle MUST NOT la contenir.

#### Scenario: Avec agent-profiles, en français
- **WHEN** un projet est généré en français avec `github` et `agent-profiles`
- **THEN** le modèle de PR contient la section entre « Résumé » et « Checklist », sans tableau, et son commentaire cite « aucun »

#### Scenario: Avec agent-profiles, en anglais
- **WHEN** un projet est généré en anglais avec `github` et `agent-profiles`
- **THEN** le modèle de PR contient « Modified governance files and origin » entre « Summary » et « Checklist », et son commentaire cite « none »

#### Scenario: Sans agent-profiles
- **WHEN** un projet est généré avec `github` sans `agent-profiles`
- **THEN** le modèle de PR ne contient pas la section et reste identique à celui d'avant ce changement

#### Scenario: Instantanés
- **WHEN** les instantanés de la matrice sont régénérés
- **THEN** seuls ceux qui contiennent `github` et `agent-profiles` changent, sur la ligne `.github/pull_request_template.md`

### Requirement: Origines du modèle de PR alignées sur pr-readiness-review
Le commentaire de la section SHALL citer la liste des origines admises de la puce « Origine des fichiers de gouvernance » de `pr-readiness-review` de même langue, mot pour mot et dans le même ordre. Un test de génération MUST comparer les deux listes extraites et échouer à la moindre différence, ajout, retrait ou permutation d'une origine.

#### Scenario: Liste identique
- **WHEN** un projet est généré avec `github` et `agent-profiles`, en français ou en anglais
- **THEN** la liste extraite du commentaire du modèle de PR est non vide, égale à celle extraite de la puce d'origine du skill généré, et cite les sept origines admises

#### Scenario: Origine ajoutée au modèle
- **WHEN** une origine est ajoutée en tête ou en queue de la liste du modèle de PR
- **THEN** le test de parité échoue

#### Scenario: Origine retirée du skill
- **WHEN** la première origine est retirée de la liste du skill
- **THEN** le test de parité échoue

#### Scenario: Origine reformulée ou permutée
- **WHEN** un fichier reformule une origine, ou en change l'ordre, sans l'autre
- **THEN** le test de parité échoue
