Issue: #205
ADR: aucun nouvel ADR ; ARCH-016 (profils par défaut) et ARCH-014 (profils optionnels) sont cités, non modifiés (voir design D4)

## Why

`developer` et `qa-engineer` sont génériques : le plugin ne choisit aucune stack, donc leurs modèles ne disent rien du langage, des outils de test ni de l'arborescence. Une fois l'ADR de stack écrit dans le projet généré, ni `SKILL.md` ni `pitfalls.md` n'expliquent quoi faire de ces deux profils, ni ce que devient le fichier à la mise à jour du plugin. Décision de l'utilisateur (niveau 4) : le projet les spécialise à la main, sans aide du plugin ; le changement documente ce choix (critère de l'issue : « comment, ou pourquoi pas »).

## What Changes

- `skills/project-bootstrap/SKILL.md`, phase 4 : un paragraphe de moins de 500 caractères, ajouté après la proposition de la première issue « Décision d'architecture », dit que `developer` et `qa-engineer` restent génériques, que le plugin n'écrit aucune stack, que le projet les complète à la main après son ADR de stack, et que le fichier devient une modification du projet (fusion à trois voies à la phase 5, `keep` en dernier recours).
- `skills/project-bootstrap/references/pitfalls.md` : une puce (section « Profils par défaut… ») détaille le même constat, avec ce qu'on ajoute et où.
- Spec `agent-profiles` : une exigence ajoutée, « Spécialisation des profils après l'ADR de stack ».
- Test de lecture (`tests/scaffold.test.mjs`), écrit avant le texte : mots-clés de la phase 4 et de la puce.

## Critères d'acceptation de l'issue

- « `pitfalls.md` et `SKILL.md` (phase 4) disent comment, ou pourquoi pas, spécialiser `developer` et `qa-engineer` après l'ADR de stack. » : tenu par le paragraphe de la phase 4 et la puce de `pitfalls.md` (le projet le fait à la main, sans aide du plugin).
- « Le plugin ne choisit toujours aucune stack. » : tenu, aucun modèle ni générateur ne change.
- « Si le texte généré change, un changement OpenSpec et un test de génération couvrent la modification. » : sans objet, aucun texte généré ne change ; le changement OpenSpec et un test de lecture couvrent néanmoins les deux documents du plugin.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `agent-profiles` : exigence « Spécialisation des profils après l'ADR de stack » ajoutée.

## Hors périmètre

- Tout modèle de profil (`developer.md`, `qa-engineer.md`, français et anglais), toute méthode générée, tout skill de spécialisation, toute question de configuration : aucun texte généré ne change, aucun instantané non plus.
- Le choix d'une stack : le plugin n'en fait toujours aucun.

## Impact

`skills/project-bootstrap/SKILL.md` (phase 4), `skills/project-bootstrap/references/pitfalls.md` (une puce), `tests/scaffold.test.mjs` (un contrôle), spec `agent-profiles`. Aucun script du générateur, aucun modèle, aucun instantané.
