# Tasks

## 1. Test de lecture (d'abord)

- [x] 1.1 Dans `tests/scaffold.test.mjs`, à côté du bloc « SKILL.md du plugin, phase 5 », ajouter les contrôles de la phase 4 de `SKILL.md` (design D5, quatre contrôles : génériques, à la main, traitement à la mise à jour, paragraphe de moins de 500 caractères). Vérification : `node tests/scaffold.test.mjs` échoue sur ces contrôles.
- [x] 1.2 À côté du contrôle de `pitfalls.md` (puce de l'accord explicite), ajouter le contrôle de la puce contenant `(#205)` avec les mots-clés du design D5. Vérification : `node tests/scaffold.test.mjs` échoue sur ce contrôle ; les autres contrôles de `pitfalls.md` et de la phase 5 ne sont pas modifiés.

## 2. Texte de la phase 4 de `SKILL.md`

- [x] 2.1 Ajouter le paragraphe du design D2 à la fin de la phase 4, après « Propose ensuite de rédiger arc42 §1 à §3… » et avant `## Phase 5`. Vérification : les contrôles de la tâche 1.1 passent, ainsi que le contrôle de position (`[STOP]`, reprise, accord avant les actions GitHub) et ceux de la phase 5.

## 3. Puce de `pitfalls.md`

- [x] 3.1 Ajouter la puce du design D3 à la fin de la section « Profils par défaut, orchestrateur et skills de méthodes (#138, ARCH-016) », sans toucher aux autres puces. Vérification : le contrôle de la tâche 1.2 passe, ainsi que les contrôles existants sur `pitfalls.md`.

## 4. Contrôles d'ensemble

- [x] 4.1 `node .bootstrap/run-checks.mjs` passe (instantanés inchangés : `git diff --stat` ne montre que `SKILL.md`, `pitfalls.md` et `tests/scaffold.test.mjs`, aucun fichier de `skills/project-bootstrap/assets/`, de `tests/snapshots/` ni de `.claude/`).
- [x] 4.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [x] 4.3 `openspec validate 205-profiles-after-stack --strict --no-interactive` et `openspec validate --all --strict --no-interactive` passent.

## Workflow follow-up

- Archiver dans la PR par `openspec archive 205-profiles-after-stack --yes` (avec `agent-profiles`, `project-lead` ; le hook refuse `/opsx:archive`). Hors de `/opsx:apply`.
- Aucun ADR à créer ; ARCH-022 et ARCH-023 (en attente d'acceptation) ne font pas partie de ce changement.
- PR avec `Closes #205` ; branche `docs/205-profiles-after-stack`.
