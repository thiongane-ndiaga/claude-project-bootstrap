Issue: #197
ADR: ARCH-005 (conventions de branches ; aucune décision nouvelle, la copie de ce dépôt est complétée par `architect` après l'archivage selon son statut, voir design D6), ARCH-019 (cité, inchangé : traite déjà `release-please--*` comme branche sans issue), ARCH-020 (cité, inchangé : procédure des fichiers de gouvernance)

## Why

Les textes générés ne citent que Dependabot comme exception à `<type>/<issue>-<slug>` et à `Closes #N`, et `docs/workflow.md` parle de « seule exception ». La PR de release-please (branche `release-please--…`, titre `chore(main): release X.Y.Z`) n'a pourtant ni issue ni `Closes #N`, et le workflow `project-status.yml` (ARCH-019) la traite déjà comme une branche sans issue. Le contrôle de la PR peut donc la signaler à tort. La puce d'ARCH-005 ne dit pas non plus que la branche `dependabot/…` déroge à `<type>/<issue>-<slug>`, ce que la spec `dependency-updates` exige déjà.

## What Changes

- Quand le module `release` est choisi, les modèles générés disent que la PR de release-please ne suit pas `<type>/<issue>-<slug>` (ou `<type>/<CLE-N>-<slug>` en mode Jira) et n'a ni issue ni `Closes #N` (ni `Refs <CLE-N>`) : ARCH-005, `docs/workflow.md`, `pr-readiness-review` (avec `agent-profiles`) et `traceability-checker`, en français et en anglais. Une puce par outil, conditionnée par son module (design D1).
- Quand le module `dependabot` est choisi, ces mêmes textes disent que la branche `dependabot/…` ne suit pas `<type>/<issue>-<slug>` ; « seule exception » disparaît de `docs/workflow.md` (design D3).
- Tests de génération d'abord, puis les modèles, puis les instantanés de la matrice relus.
- Tâches hors `/opsx:apply`, après l'archivage : `architect` complète ARCH-005 de ce dépôt (selon son statut, qui dépend de #196) ; `docs/workflow.md` de ce dépôt par une proposition de patch (ARCH-020) ; la copie de `pr-readiness-review` de ce dépôt par la phase 5 après la release.
- La PR de ce changement porte `Refs #197`, pas `Closes #197` : le chef de projet ferme l'issue après la phase 5, quand les fichiers de gouvernance du dépôt sont alignés (critère 2 de l'issue).

## Capabilities

### New Capabilities

- `release-pr-exception` : exception de traçabilité de la PR de release-please dans les textes générés, et absence de la mention « seule exception ».

### Modified Capabilities

Aucune. La spec `dependency-updates` (exigence « Exception de traçabilité des PR de Dependabot ») demande déjà la dérogation à la branche : le changement aligne les modèles sur elle (design D3).

## Hors périmètre

- Les fichiers de gouvernance de ce dépôt (`docs/workflow.md`, `.claude/skills/pr-readiness-review/SKILL.md`, `.claude/agents/`, `.bootstrap/`) ne sont pas modifiés par ce changement : ils reçoivent les modèles par la phase 5 de `SKILL.md` ou par la procédure de proposition (ARCH-020), avec la trace dans la PR, comme pour les changements 172 et 192. Le critère 2 de l'issue (« `docs/workflow.md`, son modèle et `pr-readiness-review` disent la même chose ») n'est donc atteint pour ce dépôt qu'après ces étapes (tâches 5.2 et 5.3), d'où `Refs #197`.
- Les scripts, workflows et le contrôle `pr-title` (`check-pr-title.mjs`, `ci.yml`, `project-status.yml`, `check-jira-key.mjs`) : ils traitent déjà ces branches ; `jira.md` les cite déjà toutes deux.
- `CLAUDE.md` généré, modèle de PR, `SKILL.md` du plugin, `references/` : aucun ne dit l'exception (relevé en lecture).
- Les arc42 de ce dépôt : aucune section ne dit l'exception (relevé en lecture).
- Les autres exceptions possibles (autre bot) et toute règle de nommage des branches de bot.

## Impact

Modèles `archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-…md`, `core/templates{,.en}/docs/workflow.md`, `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`, `github/templates{,.en}/.claude/agents/traceability-checker.md`. Tests `tests/scaffold.test.mjs` et instantanés de `tests/snapshots/`. Nouvelle spec `release-pr-exception`. ARCH-005 de ce dépôt après l'archivage, `docs/workflow.md` et `pr-readiness-review` de ce dépôt ensuite. Aucun script du générateur, aucune table, aucune permission.
