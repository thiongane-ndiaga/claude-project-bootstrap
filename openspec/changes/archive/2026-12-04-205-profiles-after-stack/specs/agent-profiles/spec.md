## ADDED Requirements

### Requirement: Spécialisation des profils après l'ADR de stack
`SKILL.md` (phase 4) et `pitfalls.md` SHALL dire que `developer` et `qa-engineer` sont génériques et que le plugin n'écrit aucune stack ; que le projet les complète à la main après son ADR de stack (commandes de build et de test, conventions de la stack) ; que le fichier devient une modification du projet (fusion à trois voies à la phase 5, `keep` en dernier recours). Les modèles de profils MUST NOT changer.

#### Scenario: Profils génériques dans la phase 4
- **WHEN** le test lit la phase 4 de `SKILL.md` (de `## Phase 4` à `## Phase 5`)
- **THEN** elle dit que `developer` et `qa-engineer` sont génériques et que le plugin n'écrit aucune stack

#### Scenario: Spécialisation à la main dans la phase 4
- **WHEN** le test lit la phase 4 de `SKILL.md`
- **THEN** elle dit que le projet complète les deux profils à la main après son ADR de stack, avec les commandes de build et de test et les conventions de la stack

#### Scenario: Traitement à la mise à jour dans la phase 4
- **WHEN** le test lit la phase 4 de `SKILL.md`
- **THEN** elle dit que le fichier devient une modification du projet, fusionnée à trois voies à la phase 5, avec `keep` en dernier recours

#### Scenario: Texte ajouté borné et à sa place
- **WHEN** le test mesure le paragraphe ajouté à la phase 4
- **THEN** il compte moins de 500 caractères et se trouve entre `## Phase 4` et `## Phase 5`

#### Scenario: Pitfall consigné
- **WHEN** le test lit `references/pitfalls.md`
- **THEN** la puce identifiée par `(#205)` cite `developer`, `qa-engineer`, génériques, aucune stack, à la main, ADR de stack, commandes de build et de test, conventions, fusion à trois voies, `keep`, dernier recours et phase 5

#### Scenario: Modèles de profils inchangés
- **WHEN** la matrice de génération s'exécute
- **THEN** `developer.md` et `qa-engineer.md` (français et anglais) restent identiques, et aucun instantané de `tests/snapshots/` ne change
