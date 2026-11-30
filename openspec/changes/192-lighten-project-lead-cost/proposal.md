Issue: #192
ADR: ARCH-021 (décisions 1 à 4, message du hook ; à accepter par l'utilisateur avant l'application ; complète ARCH-011 décision 2, ARCH-013 et ARCH-020 décision 4, voir design D6), ARCH-011 (table `PROFILES` inchangée), ARCH-012 (inchangé), ARCH-013 (inchangé), ARCH-014 (inchangé), ARCH-020 (décision 4 : accord explicite pour chaque push ; l'accord avant un merge vient de `CLAUDE.md`, voir design D7)

## Why

En session réelle, `project-lead` délègue à des sous-agents qui s'arrêtent à leur limite de tours (`maxTurns`) sans rapport exploitable, avec des modifications non commitées, et dont le rapport ne remonte pas quand il est envoyé deux fois : le travail est refait, ce qui coûte des tours et de l'argent. Par ailleurs, le message de refus du shell de `project-lead` (« Délègue cette commande à developer ou demande-la à l'utilisateur ») invite à déléguer aussi l'écriture d'un fichier de gouvernance que la procédure d'ARCH-020 exclut ; arc42 §8 et §11 le consignent comme un changement de hook non décidé, que ARCH-021 décide.

L'issue cite aussi un refus de push par le classificateur de permissions et propose de documenter une règle de permission. La documentation officielle de Claude Code (mode auto, consultée le 2026-11-29) ne bloque pas par défaut un push vers le dépôt courant et exige l'approbation humaine d'un merge ; d'après le chef de projet, les refus constatés en session portaient sur des merges. L'utilisateur a décidé que le plugin ne documente aucune règle de permission : ce changement consigne seulement le fait (design D7). Écart avec la piste 3 de l'issue, signalé au chef de projet.

## What Changes

- Modèles `project-lead.md` et `developer.md` (français et anglais) : consignes de briefing. Pour tous les profils, par le brief de `project-lead` : un état précis avant de s'arrêter et un seul message de rapport. Pour `developer` seul (`developer.md`) : commits petits et fréquents (en plus d'un commit atomique par tâche) et aucune modification non commitée à l'arrêt. `project-lead` relit le dépôt (`git log`, `git status`, `tasks.md`) au lieu de relancer un agent dont le rapport ne remonte pas, et découpe une tâche qui dépasse la limite de tours.
- Hook `profile-guard.mjs` (modèles français et anglais) : quand le shell d'un profil à `shellHint` (donc `project-lead`) est refusé et que la commande cite un fichier de gouvernance sans rédacteur de profil, ou lance `git apply` sur `.proposals/`, le refus remplace `shellHint` par un message statique (patch sous `.proposals/` appliqué par l'utilisateur). Le message générique reste pour les autres commandes. La table `PROFILES` et les droits ne changent pas ; l'autorisation d'une commande ne dépend pas de cette détection.
- `references/pitfalls.md` : une nouvelle puce (celle de `gh repo create --push` est conservée) consigne que Claude Code demande l'accord explicite de l'utilisateur avant un merge (voulu : `CLAUDE.md`), qu'un push vers le dépôt courant n'est pas bloqué par défaut en mode auto (documentation consultée le 2026-11-29, effet non éprouvé) alors que le projet exige l'accord pour chaque push (ARCH-020 décision 4), et que le plugin ne propose aucune règle de permission pour le contourner. La ligne 191 (« changement de hook non décidé ») est corrigée ; une note sur les commandes longues d'un sous-agent est ajoutée, marquée « constatée et reproduite en session de revue » (aucune règle n'en découle).
- Tests : génération (mots-clés des deux prompts en français et en anglais, parité, contenu de `pitfalls.md`), hook (message de gouvernance, message générique, séparateurs, faux positifs figés, `git apply`, alignement sur `developer.writeExcept` dans les deux sens, parité fr/en), absence de règle de permission générée pour push, PR et merge dans les réglages générés, instantanés de la matrice.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `agent-profiles` : exigence « Bornage de project-lead » modifiée (le message de refus du shell n'est plus unique) ; exigences ajoutées pour le message du hook sur un chemin de gouvernance, les consignes de briefing de `project-lead` et de `developer`, et la consignation de l'accord explicite avant un merge.

## Hors périmètre

- La table `PROFILES`, les droits d'écriture, les permissions et les valeurs `maxTurns` (60 pour `developer`) : les changer modifie l'exigence « Valeurs de départ par agent » et la table de `pitfalls.md` ; à traiter, si utile, par une autre issue.
- Le message de refus d'une écriture (`Write`, `Edit`) de `project-lead` : il n'a pas de `shellHint` aujourd'hui, inchangé.
- Le message des profils autres que `project-lead` (aucun `shellHint`).
- Le constat « un agent a écrit un fichier temporaire dans le dépôt alors qu'il lui était interdit » : ni le profil ni l'outil n'ont été établis ; à reproduire avant toute règle.
- Toute règle de permission pour `git push`, `gh pr create` ou `gh pr merge`, écrite ou documentée : décision de l'utilisateur (niveau 4), le plugin n'en propose aucune.
- La mise à jour du hook, des agents et de `.bootstrap/base` de ce dépôt : ils reçoivent les modèles par la phase 5 de `SKILL.md` ou par la procédure de proposition, avec la trace dans la PR (comme pour le changement 172).
- La rédaction et l'acceptation d'ARCH-021, et les renvois dans le statut des ADR complétés : `architect` et l'utilisateur, avant l'application.
- Mise à jour d'arc42 §8 (ligne 148) et §11 (ligne 36) : confiée à `architect` (skill `arc42-update`) après l'archivage du changement, hors de `/opsx:apply` (tâche 5.1).

## Impact

Modèles `agent-profiles/templates{,.en}/.claude/agents/{project-lead,developer}.md` et `.claude/hooks/profile-guard.mjs`, `references/pitfalls.md`, tests `tests/scaffold.test.mjs` et `agent-profiles/tests/profile-guard.test.mjs`, instantanés de `tests/snapshots/`. Spec `agent-profiles`. ARCH-021 (accepté avant l'application) et arc42 §8 et §11 (après l'archivage). Aucun script du générateur, aucune table, aucune permission.
