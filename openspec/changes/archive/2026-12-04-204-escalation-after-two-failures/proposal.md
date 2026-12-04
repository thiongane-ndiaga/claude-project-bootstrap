Issue: #204
ADR: aucun nouvel ADR (décision de niveau 4 prise par l'utilisateur, consignée au design D1) ; ARCH-013 (décision 6, échelle d'arbitrage doublée : inchangé, voir design D6), ARCH-020 (gouvernance par proposition : tâche 5.1), ARCH-021 et ARCH-023 (inchangés)

## Why

Quand un agent délégué échoue deux fois de la même manière (limite de tours, refus du hook, test rouge identique), l'échelle d'arbitrage ne dit pas quoi faire : elle règle qui décide d'un désaccord ou d'une écriture visible, pas quand remonter un échec répété. Relancer une troisième fois coûte des tours et de l'argent sans information nouvelle. L'utilisateur a tranché (niveau 4) : après deux échecs identiques, `project-lead` s'arrête et demande à l'utilisateur, sans troisième lancement ni arbitrage préalable.

## What Changes

- Modèle `project-lead.md` (français et anglais, avec `agent-profiles`) : une ligne d'escalade après la ligne « Garde-fous », hors de tout bloc de module.
- Modèles `CLAUDE.md` (section « Arbitrage ») et `docs/workflow.md` (section « Échelle d'arbitrage »), français et anglais : la même ligne, mot pour mot. L'échelle garde ses cinq lignes de tableau.
- Modèle `docs/workflow.md` : une ligne de la table de double encodage (« consigne seulement »).
- Tests de génération (mots-clés fixés au design D4), instantanés de la matrice.
- Exigence ajoutée à la spec `agent-profiles` : « Escalade après deux échecs identiques ».

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `agent-profiles` : exigence ajoutée « Escalade après deux échecs identiques ». Les exigences de `compaction-persistence` et de `workflow-document` sur l'échelle à cinq lignes restent exactes (la ligne d'escalade n'est pas une ligne du tableau).

## Hors périmètre

- Une sixième ligne au tableau de l'échelle, un compteur d'échecs, un contre-avis ou un arbitrage avant l'escalade : écartés par la décision de l'utilisateur.
- `CLAUDE.md`, `docs/workflow.md` et `.claude/agents/project-lead.md` de ce dépôt, et `.bootstrap/base` : fichiers de gouvernance, non modifiés par ce changement (tâche 5.1 : patch ARCH-020 ; phase 5 de `SKILL.md`).
- `SKILL.md`, les scripts du générateur, le hook `profile-guard.mjs`, les ADR et arc42 (arc42 §8 : tâche 5.2, `architect`, après l'archivage).

## Impact

Modèles `agent-profiles/templates{,.en}/.claude/agents/project-lead.md`, `core/templates{,.en}/CLAUDE.md` et `core/templates{,.en}/docs/workflow.md`, `tests/scaffold.test.mjs`, instantanés de `tests/snapshots/` qui contiennent `agent-profiles`. Spec `agent-profiles`. Aucun script, aucune table, aucune permission.
