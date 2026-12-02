# Tasks

## 1. Test de lecture de `pitfalls.md` (d'abord)

- [x] 1.1 Dans `tests/scaffold.test.mjs` (lignes 3081 à 3083), remplacer `WORDS` par la liste « après » du design D1, ajouter l'absence de `non éprouvé` et de `pas bloqué par défaut` dans la puce trouvée, et adapter le libellé du contrôle (plus de « non éprouvé »). Vérification : `node tests/scaffold.test.mjs` échoue sur ce contrôle et nomme les mots manquants (`sous-agent`, `session`, `contredit`, `2026-12-01`) ; les mots `git push` et `utilisateur` y figurent aussi.
- [x] 1.2 Laisser intacts les contrôles des lignes 3073 à 3078 (aucune règle de permission générée), 3084 (puce de `gh repo create --push` distincte) et 3085. Vérification : `git diff tests/scaffold.test.mjs` ne montre que les lignes 3081 à 3083.

## 2. Puce de `pitfalls.md`

- [x] 2.1 Remplacer la puce « Accord explicite avant un merge (#192) » (ligne 27) par le texte du design D1, sans toucher la puce de `gh repo create --push` (ligne 26). Vérification : `node tests/scaffold.test.mjs` passe pour le contrôle de la puce et les contrôles des lignes 3084 et 3085.
- [x] 2.2 Vérifier que le diff ne porte que sur cette puce : `git diff --stat` montre `pitfalls.md` et `tests/scaffold.test.mjs` seulement, aucun fichier de `skills/project-bootstrap/assets/`, de `tests/snapshots/` ni de `.claude/`.

## 3. Contrôles d'ensemble

- [ ] 3.1 `node .bootstrap/run-checks.mjs` et `node .claude/hooks/quality-gate.mjs` passent (instantanés inchangés, test des réglages générés vert).
- [ ] 3.2 `openspec validate 203-pitfalls-auto-mode --strict --no-interactive` et `openspec validate --all --strict --no-interactive` passent.

## Workflow follow-up

- Archiver dans la PR par `openspec archive 203-pitfalls-auto-mode --yes` (avec `agent-profiles`, `project-lead` ; le hook refuse `/opsx:archive`).
- Après l'archivage, hors de `/opsx:apply` : `architect` (skill `arc42-update`) peut compléter la ligne du risque « Push de `developer` » de arc42 §11 par le refus d'un sous-agent sans accord dans sa session (constat du 2026-12-01). Aucun ADR n'est à créer.
- La tension entre le constat (un push de sous-agent est refusé en mode auto) et la consigne « un push se délègue à `developer` » (ARCH-020, décision 4 ; `project-lead.md`) fait l'objet d'une issue de suite, ouverte par le chef de projet : ce changement ne modifie ni l'ADR ni `project-lead.md`.
- PR avec `Closes #203` ; branche `docs/203-pitfalls-auto-mode`.
