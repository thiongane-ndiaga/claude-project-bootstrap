Issue: #203
ADR: aucun nouvel ADR ; ARCH-020 (décision 4 : accord explicite pour chaque push, inchangé) et ARCH-021 (aucune règle de permission, inchangé) sont cités, non modifiés (voir design D3)

## Why

Le 2026-12-01, le classificateur du mode auto a refusé `git push`, `gh pr create`, `gh issue create` et `gh pr merge` lancés par un sous-agent, parce que l'accord de l'utilisateur n'est pas visible dans la session du demandeur. La même commande passe lancée par l'utilisateur ou par l'agent principal quand l'accord est dans sa session ; `gh run rerun` et `gh pr update-branch` sont passés pour un sous-agent. La puce de `pitfalls.md` (#192) dit encore qu'un push n'est pas bloqué par défaut en mode auto, « effet non éprouvé », et l'exigence en vigueur l'impose : l'essai les contredit. Le changement aligne la puce, l'exigence et le test sur ce constat, sans documenter de règle de permission (décision de l'utilisateur, ARCH-021).

## What Changes

- `skills/project-bootstrap/references/pitfalls.md` : la puce « Accord explicite avant un merge (#192) » est réécrite. Elle consigne le constat éprouvé du 2026-12-01 (refus pour un sous-agent sans accord dans la session du demandeur ; push, PR, issue, merge). Les commandes `gh` qui écrivent passent lancées par l'utilisateur ou par l'agent principal avec l'accord dans sa session ; un `git push` n'est lancé que par l'utilisateur, le shell de l'agent principal ne l'autorisant pas (preuve : `profile-guard.mjs`, design D1). La documentation de Claude Code (push vers le dépôt courant autorisé par défaut) n'y est citée que comme documentation, contredite par l'essai. Elle ne propose aucune règle de permission. La puce sur `gh repo create --push` reste.
- Spec `agent-profiles` : l'exigence « Accord explicite avant un merge consigné » est modifiée (nom conservé), avec ses deux scénarios (« Pitfall consigné » aux nouveaux mots-clés, « Aucune règle générée » inchangé).
- Test de lecture de `pitfalls.md` (`tests/scaffold.test.mjs`) : mots-clés mis à jour (design D1), écrit avant la puce.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `agent-profiles` : exigence « Accord explicite avant un merge consigné » modifiée.

## Hors périmètre

- Toute règle de permission pour `git push`, `gh pr create`, `gh issue create` ou `gh pr merge`, écrite ou documentée : décision de l'utilisateur (niveau 4), le plugin n'en propose aucune.
- Le texte généré du plugin : aucun modèle, aucune table, aucun instantané ne change.
- La consigne d'ARCH-020 (décision 4) et de `project-lead.md` : un push se délègue à `developer`. Le constat y est en tension en mode auto ; c'est une question d'architecture hors de ce changement, traitée par une issue de suite ouverte par le chef de projet. Ni l'ADR ni `project-lead.md` ne sont modifiés ici.
- Mise à jour d'arc42 §11 (ligne du risque « Push de `developer` ») : confiée à `architect` (skill `arc42-update`) après l'archivage, hors de `/opsx:apply`.

## Impact

`skills/project-bootstrap/references/pitfalls.md` (une puce), `tests/scaffold.test.mjs` (mots-clés du test de lecture), spec `agent-profiles`. Aucun script du générateur, aucun modèle, aucune permission, aucun instantané.
