Issue: #213
ADR: ARCH-023 (décisions 1 à 6, accepté ; complète ARCH-020, décisions 2 et 4, et en remplace quatre passages), ARCH-020 (cité : ses renvois à ARCH-023 existent déjà), ARCH-021 (cité : `GOVERNANCE` et message du hook inchangés), ARCH-011, ARCH-012, ARCH-013 (cités, table `PROFILES` inchangée)

## Why

Les prompts générés avec `agent-profiles` prescrivent une délégation qui échoue. `project-lead.md` dit « Un push se délègue à `developer`, avec l'accord explicite de l'utilisateur pour chaque push » ; `developer.md` dit qu'il pousse sur délégation ; `docs/workflow.md` dit « Un push est fait par `developer` sur délégation de `project-lead` ». L'essai du 2026-12-01 (#203, `references/pitfalls.md`) montre le contraire en mode auto : le classificateur refuse le `git push` d'un sous-agent même quand l'accord de l'utilisateur lui est rapporté, et le shell de `project-lead` n'autorise pas `git push`. Seul l'utilisateur pousse (`!`).

ARCH-023 décide : le push est lancé par l'utilisateur ; `project-lead` donne la commande exacte, `developer` prépare la branche et le corps de PR sans pousser ; la table `PROFILES` ne change pas ; aucune règle de permission. Ce changement applique cette décision aux modèles, aux specs, aux tests et à `pitfalls.md`.

## What Changes

- Modèles `agent-profiles/templates{,.en}/.claude/agents/project-lead.md` : la phrase du push du paragraphe d'ouverture est remplacée (push jamais délégué, lancé par l'utilisateur, commande exacte, branches nommées, sans `--force` ni `--no-verify`, `developer` prépare la branche et le corps de PR sous `.proposals/<nom>.md`) ; avec `github`, la consigne `gh pr create --body-file .proposals/<nom>.md` (accord de l'utilisateur pour cette PR dans la session, sinon commande donnée) et la phrase `--body-file` existante alignée ; avec `githooks`, la condition du push de plusieurs branches (rapport `quality-gate` de `qa-engineer`, SHA de tête, aucun commit depuis, une branche extraite sans modification non commitée) ; `--no-verify` du message d'échec du `pre-push` jamais relayé.
- Modèles `developer.md` (français et anglais) : il ne pousse jamais, prépare branche, commits et corps de PR sous `.proposals/<nom>.md`, jamais commité.
- Modèles `core/templates{,.en}/docs/workflow.md` : paragraphe « Exception » de « Fichiers de gouvernance », même contenu sur le push.
- Spec `agent-profiles` : exigence « Push délégué à developer » renommée « Push lancé par l'utilisateur » ; exigence « Profil developer » ; scénarios du hook « Écriture par le shell » et « Autre commande refusée » (`git push` retiré de leurs exemples), scénario ajouté sur le refus de `git push` à `project-lead` sans assertion sur le message ; exigences ajoutées pour la commande exacte, la PR, le lot et le verrouillage par test.
- Spec `workflow-document` : exigence de la procédure de modification de la gouvernance (le push n'est plus « délégué à `developer` »).
- `references/pitfalls.md` : la puce de l'essai du 2026-12-01 ne dit plus que le projet exige l'accord pour chaque push délégué ni que « la correction est suivie par #213 » ; elle renvoie à ARCH-023.
- Tests : `tests/scaffold.test.mjs` (textes de `project-lead.md`, `developer.md` et `docs/workflow.md`, fr et en, plus l'absence de l'ancienne délégation, plus la puce de `pitfalls.md`), `agent-profiles/tests/profile-guard.test.mjs` (`git push` sorti de la liste « message générique », vérifié au code 2 seul) ; instantanés de `tests/snapshots/` régénérés.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `agent-profiles` : « Push délégué à developer » (renommée « Push lancé par l'utilisateur »), « Profil developer », « Bornage de project-lead », « Message de refus du shell pour un chemin de gouvernance » modifiées (« Accord explicite avant un merge consigné » reste inchangée : la puce de `pitfalls.md` en garde les mots-clés) ; exigences ajoutées : « Commande de push donnée par project-lead », « Corps de PR et gh pr create », « Push de plusieurs branches sous pre-push », « Texte du push verrouillé par un test de génération ».
- `workflow-document` : « Procédure de modification de la gouvernance dans « Qui fait quoi » » modifiée.

## Écarts avec la demande, l'issue et l'ADR (à signaler au chef de projet)

- Identifiant : la demande donne `213-push-launched-by-user` ; le plan d'ARCH-023 (Compliance and Enforcement) nomme `213-push-delegation`. L'identifiant de la demande est retenu ; ARCH-023 n'est pas modifié (fichier d'`architect`).
- Capacité ajoutée : la demande cite la spec `agent-profiles` ; `workflow-document` affirme aussi « le push délégué à `developer` ». Sans delta, les deux specs se contrediraient après archivage.
- « Aucune règle de permission » : l'issue et la demande l'attribuent à ARCH-021 ; l'interdiction vient de l'exigence « Accord explicite avant un merge consigné » (spec `agent-profiles`) et de #192 ; ARCH-023 les cite ainsi. ARCH-021 traite le message du hook. Aucune exigence nouvelle : le scénario « Aucune règle générée » existe déjà et reste vrai.
- Issue, critère 3 (« ARCH-020, décision 4, est cohérente ») : traité hors de ce changement. ARCH-020 porte déjà ses renvois à ARCH-023 (statut). Ce changement ne touche aucun ADR.
- Issue, critère 1 (« textes … de `docs/workflow.md` ») : seul le modèle change dans la PR ; la copie du dépôt est un fichier de gouvernance (voir Hors périmètre).
- Le texte de `shellHint` (« Délègue cette commande à developer ou demande-la à l'utilisateur ») n'est pas modifié (ARCH-023, Negative, « Message du hook ») : la consigne de `project-lead.md` l'emporte.
- `.githooks/pre-push` : la règle du lot est conditionnée au module `githooks` (marqueur `@@module:githooks`) ; l'ADR dit « avec le `pre-push` actif » sans nommer le marqueur. Choix consigné en design (D3).

## Hors périmètre

- Tout code du générateur, le hook `profile-guard.mjs`, la table `PROFILES` (`git push` reste refusé à `project-lead`), `GOVERNANCE` et le texte de `shellHint`.
- Toute règle de permission ou d'`autoMode` pour `git push`, `gh pr create` ou `gh pr merge`.
- L'option (B) d'ARCH-023 (`git push` dans le shell de `project-lead`) : rouverte seulement par un nouvel ADR.
- Les ADR : ARCH-020 est à jour, ARCH-023 n'est pas modifié.
- Les copies de ce dépôt (`.claude/agents/project-lead.md`, `.claude/agents/developer.md`, `docs/workflow.md`, `.bootstrap/base/`) : fichiers de gouvernance, reçus par la phase 5 après la release, avec trace dans la PR (tâche 8.1). La PR de ce changement garde `Closes #213` (décision de `project-lead`, niveau 3, précédent #199) ; l'issue se ferme à la fusion bien que les copies du dépôt suivent après la release, sans nouveau mécanisme.
- arc42 §5 (lignes ~71-72), §8 (~143) et §11 (~31) : alignés par `architect` après archivage (tâche 8.2).
- Un second usage de `.proposals/` dans `pr-readiness-review` : le modèle signale déjà tout fichier de `.proposals/` ajouté, quel qu'il soit ; aucun changement de ce skill.

## Impact

Modèles `agent-profiles/templates{,.en}/.claude/agents/project-lead.md` et `developer.md`, `core/templates{,.en}/docs/workflow.md`, `references/pitfalls.md` ; `tests/scaffold.test.mjs`, `agent-profiles/tests/profile-guard.test.mjs` ; `tests/snapshots/` (les huit instantanés qui contiennent `agent-profiles`). Specs `agent-profiles` et `workflow-document`. Aucun script du générateur, aucun hook, aucune table.
