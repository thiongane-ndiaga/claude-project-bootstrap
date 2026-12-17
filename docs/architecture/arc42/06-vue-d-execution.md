# 6. Vue d'exécution

> Comportement dynamique : comment les briques collaborent dans les scénarios importants.

- Quels scénarios (cas d'usage critiques, démarrage, erreurs) faut-il illustrer ?
- Pour chacun : quelle séquence d'interactions entre briques ?

## Reprise après redémarrage

1. Le skill lance `scaffold.mjs --detect` : `resumable` indique qu'un état existe dans `.bootstrap/local/`.
2. `state.mjs resume` renvoie la prochaine étape et les incohérences ; `config --out` restitue `bootstrap.json` dans la nouvelle session.
3. Une étape marquée faite dont la preuve vérifiable manque est à refaire ; sans état, l'avancement est déduit des preuves.
4. Avant chaque étape, `step --status doing` ; avant chaque action globale, `effect` (commande, valeur précédente, annulation), puis `effect --done`.
5. `effects --undo` liste les annulations, la plus récente d'abord ; l'utilisateur les exécute lui-même.

Voir [ARCH-009](../adrs/ARCH-009-etat-de-reprise-et-journal-des-effets.md).

## Mise à jour d'un projet déjà généré (phase 5)

1. Le skill lance `scaffold.mjs --detect` : `updateAvailable` compare la version du manifeste à celle du plugin, et `available` liste les modules et profils du catalogue que le manifeste n'a pas choisis.
2. Avant toute simulation, le skill propose ces nouveautés en questions de quatre options au plus, sans en omettre : modules (avec leurs `requires`, jamais deux modules incompatibles), questions des modules retenus, puis profils. Il complète une copie de `config` du manifeste.
3. Il simule avec `--update --dry-run --diff`, ou avec `--config` sur la copie complétée quand une nouveauté est retenue, puis présente les fichiers créés, mis à jour, fusionnés et en conflit.
4. Après accord, il applique, puis renvoie aux migrations : ajouter `agent-profiles` à un ancien projet retire des agents historiques ([ARCH-016](../adrs/ARCH-016-les-profils-absorbent-les-agents-historiques.md)). Avec `agent-profiles` et `mainAgent`, l'application (`--update`, `--config <copie>` ou `--update --adopt`) est lancée par `developer` sur brief de `project-lead`, après l'accord explicite de l'utilisateur sur la simulation et sa relecture du diff ; `migrate.mjs --apply` est lancé par l'utilisateur ([ARCH-020](../adrs/ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md)).
5. La PR de mise à jour n'a pas d'issue propre ([ARCH-005](../adrs/ARCH-005-conventions-de-branches-commits-et-versionnement.md), exception) : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, corps avec une ligne `Refs #N` par issue livrée et jamais `Closes #N`. Avec `agent-profiles`, `developer` prépare la branche et les commits ; il écrit le corps de la PR sous `.proposals/<nom>.md`. L'utilisateur pousse ensuite sur la commande donnée par `project-lead` ([ARCH-023](../adrs/ARCH-023-push-lanc-par-l-utilisateur-avec-agent-profiles.md)). Changement OpenSpec `233-update-pr-exception` (issue #233).

Le manifeste ne consigne pas les refus : un module décliné est reproposé à chaque mise à jour. Voir [ARCH-010](../adrs/ARCH-010-modules-auto-decrits.md).

## Modification d'un fichier de gouvernance (`agent-profiles`)

1. `project-lead` confie la modification à `developer` ; le contenu rédigé par un autre profil lui arrive dans le brief.
2. `developer` copie le fichier actuel sous `.proposals/<nom>/a/<chemin>` et écrit le fichier complet modifié, en LF, sous `.proposals/<nom>/b/<chemin>` (un fichier nouveau seulement sous `b/`, un fichier supprimé seulement sous `a/`).
3. `developer` produit le patch en un seul appel : `git -C .proposals/<nom> diff --no-index --no-prefix --no-renames --output=../<nom>.patch a b` (code de sortie 1 : des différences, le patch est écrit).
4. `project-lead` donne à l'utilisateur `git apply --check`, `git apply --stat`, puis `git apply` sur `.proposals/<nom>.patch`, en nommant les chemins sensibles (`.claude/hooks/`, `.claude/settings.json`, `.github/workflows/`, `.githooks/`).
5. L'utilisateur relit et applique ; la PR cite l'origine de chaque fichier de gouvernance modifié, contrôlée par `pr-readiness-review`.

Voir [ARCH-020](../adrs/ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md) ; changement OpenSpec `172-governance-edit-procedure` (issue #172).

_Le reste de la section reste à rédiger._
