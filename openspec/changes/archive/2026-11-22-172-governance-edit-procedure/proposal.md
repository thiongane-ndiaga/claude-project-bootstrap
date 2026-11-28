Issue: #172
ADR: ARCH-020 (appliqué), ARCH-012 (décision 5, complétée), ARCH-013 (décision 4, complétée), ARCH-014 (risque du shell de `developer`, complété), ARCH-011 (table `PROFILES` inchangée), ARCH-006 (fusion du `.gitignore` et mise à jour, appliquée), ARCH-016 (cité, non modifié)

## Pourquoi

Avec `agent-profiles`, aucun profil n'écrit les fichiers de gouvernance sans rédacteur (`CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `.claude/`, `.github/`, `.githooks/`, `.archgate/`, `openspec/config.*`, `openspec/schemas/`, fichiers release-please). La règle est en vigueur dans la spec `agent-profiles`, mais elle n'a pas de procédure. La consigne de `project-lead.md` (« Ce qui est refusé se délègue à `developer` (code, commits, pushes, fichiers) ») a poussé un agent à écrire `docs/workflow.md` par le shell ouvert de `developer`. La même consigne lui délègue les pushes, que `developer.md` et la spec lui interdisent. La mise à jour de la phase 5 écrit `.claude/`, `.github/`, `CLAUDE.md` et `.bootstrap/` sans qu'aucun profil puisse la lancer.

## Ce qui change

- Procédure de proposition : `developer` écrit seul, sous `.proposals/`, un patch aux en-têtes `a/<chemin>` et `b/<chemin>` relatifs à la racine ; `project-lead` donne à l'utilisateur `git apply --check`, `git apply --stat`, puis `git apply` ; l'utilisateur relit et applique. Une session sans `mainAgent` reste une voie.
- Dossier `.proposals/` ignoré par une ligne du `.gitignore` racine (bloc `agent-profiles` du modèle `core`), hors de `writeExcept` ; la table `PROFILES` ne change pas.
- Modèles `project-lead.md` et `developer.md` (français et anglais) : la gouvernance est exclue de la délégation ; le push est fait par `developer` sur délégation de `project-lead`, avec l'accord explicite de l'utilisateur pour chaque push.
- Exception de la phase 5 : `developer` lance `scaffold.mjs --update`, `--config <copie>` ou `--update --adopt` sur brief, après l'accord explicite de l'utilisateur sur la simulation et la relecture du diff ; `migrate.mjs --apply` reste à l'utilisateur.
- Contrôle de détection dans `pr-readiness-review` (français et anglais) : trace d'origine exigée dans la PR pour chaque fichier de gouvernance ou de `.proposals/` modifié par la branche.
- Modèle `docs/workflow.md` (« Qui fait quoi ») : la procédure, sans toucher à la ligne `developer`.
- Documentation du plugin : `references/pitfalls.md` (dont la ligne qui nie le module `agent-profiles` de ce dépôt) et `SKILL.md` phase 5.
- Tests : génération du `.gitignore`, texte des prompts et du skill (français et anglais), écriture de `developer` sous `.proposals/`, instantanés relus, aucun jeton.

## Capacités

### Capacités modifiées

- `agent-profiles` : exigences « Profil developer » et « Exécution du parcours OpenSpec » modifiées ; procédure de proposition, ligne `.proposals/`, push délégué, consigne de `developer` sur la gouvernance et exception de la phase 5 ajoutées.
- `profile-skills` : contrôle de détection de `pr-readiness-review` ajouté.
- `workflow-document` : procédure dans « Qui fait quoi » ajoutée.

## Hors périmètre

- Profil `maintainer`, shell borné de `developer`, `quality-gate` et CI (ARCH-020, options reportées ou rejetées).
- Création du dossier `.proposals/` par le générateur : ARCH-020 ne l'exige pas (décision 2 : « dossier racine hors `writeExcept`, ignoré par la ligne `.proposals/` ») ; `developer` le crée à sa première proposition.
- Table `PROFILES` et message `shellHint` du hook.
- Les fichiers `.claude/agents/*.md`, `.claude/skills/pr-readiness-review/SKILL.md`, `docs/workflow.md` et `.gitignore` de ce dépôt : ils reçoivent les modèles par une phase 5 ou par la procédure, avec la trace dans la PR, pas par ce changement.

## Impact

Modèles `agent-profiles/templates{,.en}/.claude/agents/{project-lead,developer}.md` et `.claude/skills/pr-readiness-review/SKILL.md`, `core/templates{,.en}/.gitignore` et `docs/workflow.md`, `references/pitfalls.md`, `SKILL.md`, tests `tests/scaffold.test.mjs` et `agent-profiles/tests/profile-guard.test.mjs`, instantanés de `tests/snapshots/`. Specs : `agent-profiles`, `profile-skills` (détection de `pr-readiness-review`) et `workflow-document`. Revue d'arc42 §5, §6, §8 et §11 par `architect` après l'application (tâche 8.1 de `tasks.md`). Aucun script du générateur, aucun hook, aucune table.
