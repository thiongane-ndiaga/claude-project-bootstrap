## MODIFIED Requirements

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

## ADDED Requirements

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
