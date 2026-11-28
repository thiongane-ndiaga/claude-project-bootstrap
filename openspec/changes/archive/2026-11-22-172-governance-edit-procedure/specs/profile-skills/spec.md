## ADDED Requirements

### Requirement: Fichiers de gouvernance relevés par pr-readiness-review
`pr-readiness-review` SHALL relever, parmi les fichiers modifiés par la branche, ceux de gouvernance : `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `openspec/config.yaml`, `openspec/config.yml`, `release-please-config.json`, `.release-please-manifest.json`, et tout fichier sous `.archgate/`, `.claude/`, `.github/`, `.githooks/`, `openspec/schemas/` ou `.proposals/`. Les chemins SHALL être comparés depuis la racine du dépôt, sans tenir compte de la casse.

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

### Requirement: Fichiers exclus de la détection
`pr-readiness-review` MUST exclure de la détection `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/`, écrits par leurs rédacteurs et par l'archivage, et les modèles du plugin, dont le chemin ne part pas de la racine du dépôt comme un fichier de gouvernance.

#### Scenario: Dossiers exclus
- **WHEN** la branche modifie `docs/architecture/adrs/x.md`, `openspec/specs/x/spec.md` ou `openspec/changes/archive/x/proposal.md`
- **THEN** aucun de ces fichiers n'est relevé

#### Scenario: Modèle du plugin sous un dossier de gouvernance
- **WHEN** la branche modifie `skills/project-bootstrap/assets/modules/x/templates/.github/workflows/ci.yml` ou `skills/x/templates/docs/workflow.md`
- **THEN** ces fichiers ne sont pas relevés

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
