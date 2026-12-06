Issue: #225
ADR: ARCH-019 (accepté ; amendé par une note de résultat de l'essai, décision inchangée : action optionnelle, PAT classique)

## Why

Le workflow `project-status.yml` du module `projects` lit le secret `PROJECT_TOKEN`. La documentation et le message d'échec annoncent un PAT classique avec les scopes `project` et `repo`. L'essai sur le Project n°4 (compte personnel) montre que ce jeton ne suffit pas : l'appel `gh project view` répond `unknown owner type` et le job échoue en 2 s. Avec `read:org` en plus, le job passe et la carte change de statut.

L'échec est invisible pour l'utilisateur : `gh_call` ne classe pas `unknown owner type` comme refus de jeton, l'erreur tombe dans `fail_api`, dont le message ne cite aucun scope. Le message et la documentation envoient donc l'utilisateur chercher ailleurs que dans les scopes du jeton.

## What Changes

- Modèles `projects/templates/.github/workflows/project-status.yml` (français) et `projects/templates.en/…` (anglais) :
  - `gh_call` classe `unknown owner type` comme refus de jeton, dans la même branche que `Bad credentials`, `HTTP 401`, `HTTP 403`, `required scopes`, `Resource not accessible` et `Could not resolve to a Repository` ;
  - le message de refus et le commentaire d'en-tête (« scopes project et repo ») nomment `PROJECT_TOKEN` et les scopes `project`, `repo` et `read:org` ; le message de refus renvoie aussi à `PROJECT_OWNER`, car `unknown owner type` est le message fourre-tout de `gh` (scope manquant, mais aussi propriétaire mal écrit) et ce changement ne promet pas de distinguer les causes ;
  - les messages restent fixes : la réponse capturée de `gh` n'est ni lue dans un `echo`/`fail`, ni reproduite (exigence « Journal sans réponse brute de l'API », inchangée).
- `references/github-setup.md` (étape 4) : le PAT classique porte les scopes `project`, `repo` et `read:org` ; la remarque « la nécessité de `repo` est à confirmer à l'essai » est remplacée par un renvoi au constat de `pitfalls.md`.
- `references/pitfalls.md` : la puce « `repo` : non essayé » est remplacée par le constat de l'essai : `read:org` est exigé en plus de `project` et `repo`, y compris pour un Project de compte personnel ; le rôle de `repo` reste à confirmer séparément (l'essai ne l'a pas retiré), noté comme tel : ni exigé par l'essai, ni inutile.
- Tests : `projects/tests/projects.test.mjs` (classification de `unknown owner type`, texte des scopes en français et en anglais, dans le message et l'en-tête) ; `tests/scaffold.test.mjs` (test de mots-clés sur la puce du jeton de `pitfalls.md` et sur la ligne du PAT de `github-setup.md`) ; dix instantanés de `tests/snapshots/` changent, sur la seule ligne `.github/workflows/project-status.yml`.
- Après archivage, hors `/opsx:apply` : `architect` amende ARCH-019 (contexte, décision n°2, risque « scope `repo` peut-être exigé ») par une note de résultat, sans changer la décision, et met à jour arc42 §8 et §11.
- Après la release, hors `/opsx:apply` : phase 5 du plugin pour les copies du dépôt (`.github/workflows/project-status.yml`, `.bootstrap/base/`).

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `projects-module` :
  - « Échec d'un jeton inutilisable » : MODIFIED (scopes `project`, `repo` et `read:org` nommés, `unknown owner type` classé en refus de jeton, tous les scénarios repris) ;
  - « Documentation du skill » : MODIFIED (scopes de l'étape 4) ;
  - « Pièges consignés » : MODIFIED (le résultat de l'essai du scope `repo` en sort) ;
  - ADDED : « Scopes du jeton nommés dans les modèles », « Résultat de l'essai des scopes consigné », « Tests de la classification et des scopes », « Tests de la documentation des scopes ».

## Écarts avec l'issue (à signaler au chef de projet)

- Point 5 de l'issue (« `docs/workflow.md` du modèle […] mettre à jour les portées là où elles figurent ») : aucun `docs/workflow.md` (modèles `core/templates{,.en}`, copie du dépôt, base `.bootstrap/base/`) ne cite de scope ; ils nomment seulement `PROJECT_TOKEN` et `PROJECT_NUMBER`. Aucune modification n'est prévue ; une tâche de vérification le consigne. Il en va de même des modèles d'ARCH-004 générés. La mention « scope `project` » de `SKILL.md` et du paragraphe `gh auth status` concerne la session `gh` de l'utilisateur, pas `PROJECT_TOKEN` : inchangée.
- Critère 1 (« message de refus du workflow et de son modèle ») : la copie du dépôt `.github/workflows/project-status.yml` est un fichier de gouvernance, non modifiée par la PR ; elle reçoit le texte par la phase 5 après la release (tâche 8.1). Son manifeste la note `created`, `sha256` égal à `generated` : copie identique au modèle, mise à jour attendue sans conflit. La PR garde `Closes #225` (décision de niveau 3, précédent #198) : l'issue se ferme à la fusion bien que la copie du dépôt suive.
- Critère 3 (« ARCH-019, les `docs/workflow.md` et arc42 citent les mêmes portées et le résultat de l'essai ») : ARCH-019 et arc42 relèvent d'`architect` après archivage (tâches 7.1 et 7.2), pas de `/opsx:apply` ; les `docs/workflow.md` ne citent pas de scope (voir ci-dessus).
- Message de refus : l'issue demande qu'il nomme `PROJECT_TOKEN` et les scopes ; il renvoie en plus à `PROJECT_OWNER` (décision de `project-lead`, niveau 3), car `unknown owner type` ne désigne pas sa cause.
- Scénario existant « Scope insuffisant sur un dépôt privé » (« le PAT n'a pas le scope `repo` ») : il affirme un rôle de `repo` que l'essai n'a pas établi. Son titre est conservé (OpenSpec refuse qu'un MODIFIED retire un scénario) ; son texte ne désigne plus `repo`, il parle de la réponse `Could not resolve to a Repository` (par exemple un dépôt privé hors de portée du jeton). Un scénario « Propriétaire inconnu » (réponse `unknown owner type`) est ajouté.

## Hors périmètre

- Tout changement de la décision d'ARCH-019 (action optionnelle, PAT classique, périmètre : comptes personnels) ; aucun nouvel ADR.
- Le retrait de `repo` du jeton, ou tout essai de ce retrait : à faire séparément, avec l'accord de l'utilisateur (écriture externe, niveau 5).
- Les organisations et GitHub App (hors périmètre d'ARCH-019).
- Code du générateur, hooks ; copies du dépôt (`.github/workflows/project-status.yml`, `docs/workflow.md`, `.bootstrap/base/`) : gouvernance, phase 5 après la release.
- Les autres classes d'erreur de `gh_call` et le message de `fail_api` (inchangé).

## Impact

Modèles `projects/templates{,.en}/.github/workflows/project-status.yml`, `references/github-setup.md`, `references/pitfalls.md`, `projects/tests/projects.test.mjs`, `tests/scaffold.test.mjs`, dix instantanés (`default`, `default-cli-local`, `default-cli-user`, `default-en`, `default-stack`, `full`, `full-en`, `full-legacy`, `full-public`, `projects`). Spec `projects-module`. Après archivage : ARCH-019, arc42 §8 et §11. Aucun script du générateur, aucun hook.
