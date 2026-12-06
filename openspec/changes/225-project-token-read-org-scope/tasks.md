# Tasks

## 1. Tests d'abord (doivent échouer)

- [x] 1.1 `projects/tests/projects.test.mjs`, `TOKEN_CASES` (lignes 142-152) : cas positif `unknown owner type` (ex. « gh: unknown owner type ») ; les cas négatifs existants restent (design D3) ; vérifier : le test de classification échoue en français et en anglais sur les modèles d'avant, en nommant ce cas.
- [x] 1.2 Même fichier, ligne 230 : les scopes attendus dans la ligne `fail "` du message de refus deviennent `scopes project, repo et read:org` (français) et `project, repo and read:org scopes` (anglais), et la ligne contient aussi `PROJECT_OWNER` ; vérifier : échec sur les modèles d'avant, en nommant la langue.
- [x] 1.3 Même fichier : nouveau contrôle du commentaire d'en-tête (ligne de commentaire qui précède `permissions:`) : `PROJECT_TOKEN`, `project`, `repo` et `read:org`, dans les deux langues ; vérifier : échec sur les modèles d'avant.
- [x] 1.4 Même fichier, bloc d'autocontrôle (lignes 247-267) : `unknown owner type` ajouté à `newPatterns` (lignes 264-266), sans quoi « la classification du jeton accepte les motifs précis » échoue après 1.1 ; puis le test échoue sur une copie du texte en mémoire (jamais le fichier) sans `unknown owner type` dans l'alternance, sans `read:org` dans le message, sans `PROJECT_OWNER` dans le message, puis sans `read:org` dans l'en-tête ; vérifier : les quatre mutations sont détectées et l'autocontrôle des motifs précis passe.
- [x] 1.5 `tests/scaffold.test.mjs`, à la suite du test de la puce de #199 (lignes 3324-3328, modèle `GOV_WORDS`) : la puce du jeton de `references/pitfalls.md` (ligne qui, après `trim()`, commence par « - Le jeton doit être un PAT **classique** ») contient `read:org`, `unknown owner type`, `compte personnel`, `à confirmer séparément` et ne contient pas `non essayé` ; message d'échec : mots manquants ou « puce absente » ; vérifier : l'assertion échoue sur la puce d'avant.
- [x] 1.6 Même fichier : la ligne du PAT de l'étape 4 de `references/github-setup.md` (celle qui contient « Tokens (classic) ») contient `project`, `repo` et `read:org` ; vérifier : l'assertion échoue sur la ligne d'avant (`read:org` manquant).

## 2. Modèle français du workflow

- [x] 2.1 `projects/templates/.github/workflows/project-status.yml` : `*"unknown owner type"*` ajouté à l'alternance du `case` de `gh_call`, même ligne et même branche (design D1) ; vérifier : 1.1 passe en français, aucune ligne `echo`, `printf`, `fail`, `fail_api` ou `skip` n'écrit `$out`.
- [x] 2.2 Même fichier : message de refus (scopes `project`, `repo` et `read:org`, puis « vérifier aussi PROJECT_OWNER ») et commentaire d'en-tête (ligne 11) selon le tableau du design D2 ; le reste du texte et le squelette YAML sont inchangés ; vérifier : 1.2 et 1.3 passent en français.

## 3. Modèle anglais du workflow

- [x] 3.1 `projects/templates.en/.github/workflows/project-status.yml` : mêmes changements qu'en 2.1 et 2.2, textes anglais du design D2 (`… project, repo and read:org scopes; also check PROJECT_OWNER …`) ; vérifier : 1.1 à 1.4 passent en anglais, le test de parité des squelettes YAML des deux langues passe.

## 4. Instantanés

- [x] 4.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` (hors CI), puis `git diff tests/snapshots/` ; vérifier : seuls `default`, `default-cli-local`, `default-cli-user`, `default-en`, `default-stack`, `full`, `full-en`, `full-legacy`, `full-public` et `projects` changent, sur la seule ligne `.github/workflows/project-status.yml` ; tout autre fichier ou ligne qui bouge est une erreur.

## 5. Documentation du skill

- [ ] 5.1 `references/github-setup.md`, étape 4, sous-puce 1 : scopes `project`, `repo` et `read:org`, avec renvoi à `pitfalls.md` pour le résultat de l'essai (design D5) ; la sous-puce 4 n'est pas touchée ; vérifier : 1.6 passe, le texte ne contient plus « à confirmer à l'essai ».
- [ ] 5.2 `references/pitfalls.md`, puce du jeton (ligne 59) et phrase d'ouverture de la section (ligne 57) : le constat remplace « non essayé » (design D5) ; `repo` noté « à confirmer séparément » ; vérifier : 1.5 passe.
- [ ] 5.3 Contrôle sans modification : `docs/workflow.md` des modèles `core/templates{,.en}`, `docs/workflow.md` du dépôt, `.bootstrap/base/docs/workflow.md.base` et les modèles d'ARCH-004 de `archgate/templates{,.en}` ne citent aucun scope du jeton (recherche de `scope`, `portée`, `repo`, `read:org` près de `PROJECT_TOKEN`) ; vérifier : aucune occurrence ; sinon, la corriger dans ce groupe pour les modèles, signaler au chef de projet les copies du dépôt (gouvernance, phase 5).

## 6. Contrôles, PR et archivage

- [ ] 6.1 `node .bootstrap/run-checks.mjs` renvoie 0 (génération, matrice, état, tests de modules dont `projects`).
- [ ] 6.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [ ] 6.3 `openspec validate --all --strict --no-interactive` renvoie 0.
- [ ] 6.4 `git diff --stat main...HEAD` (toute la branche, commits compris) ne montre aucun fichier de gouvernance (`.github/`, `.bootstrap/`, `.claude/`, `docs/workflow.md`, `CLAUDE.md`).
- [ ] 6.5 La PR (`Closes #225`) cite ARCH-019 (note de résultat par `architect` après archivage, décision inchangée) et indique que `.github/workflows/project-status.yml` de ce dépôt n'est pas modifié (phase 5 après la release) ; la tâche 8.1 est citée comme suivi visible du critère 1 de l'issue ; vérifier : relue par `pr-readiness-review`, qui ne relève aucun fichier de gouvernance.
- [ ] 6.6 Après la relecture de `qa-engineer` (`spec-review`) et le contrôle de PR, archiver par `openspec archive 225-project-token-read-org-scope --yes` dans la PR (profil `project-lead`) ; vérifier : `openspec/specs/projects-module/spec.md` porte les exigences « Scopes du jeton nommés dans les modèles », « Résultat de l'essai des scopes consigné », « Tests de la classification et des scopes » et « Tests de la documentation des scopes », et l'exigence « Échec d'un jeton inutilisable » modifiée.

## 7. Après l'archivage : `architect` (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply`.

- [ ] 7.1 ARCH-019, note de résultat de l'essai, décision inchangée : contexte (ligne 24, la source GitHub reste citée telle quelle), décision 2 (ligne 40, « scope `project`, et `repo` selon l'essai »), risques des lignes 94, 96 et 97 (« Scope `repo` peut-être exigé » est tranché pour `read:org`, `repo` à confirmer séparément ; `pitfalls.md` consigne le résultat) ; dans le risque d'exfiltration (ligne 94, « scope minimal »), mentionner que `read:org` élargit le jeton ; vérifier : le statut, les décisions et les `files` du frontmatter sont inchangés ; les scopes cités sont ceux de `github-setup.md`.
- [ ] 7.2 arc42 (`arc42-update`) : §8 `08-concepts-transverses.md` (lignes 38 et 43), §11 `11-risques-et-dette-technique.md` (ligne 89, risque « le besoin du scope `repo` n'est pas établi », « portée » et « scope » harmonisés au passage ; ligne 90, risque d'exfiltration : mentionner que `read:org` élargit le jeton, avec « scope minimal ») ; vérifier : mêmes scopes et même résultat que `github-setup.md`, `pitfalls.md` et ARCH-019.

## 8. Après la release et l'archivage (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply`.

- [ ] 8.1 Après la release qui contient ce changement, mise à jour du plugin de ce dépôt (phase 5 de `SKILL.md`, `developer` sur brief de `project-lead`, accord explicite de l'utilisateur sur la simulation et le diff) : `.github/workflows/project-status.yml` reçoit le nouveau modèle (fusion à trois voies depuis `.bootstrap/base/` ; le manifeste note le fichier `created`, copie identique au modèle : aucun conflit attendu ; si le rapport signale `kept` ou `conflicts`, le dire dans la PR) ; la PR de ce changement garde `Closes #225`, et la copie du dépôt arrive par cette phase 5, sans nouveau mécanisme ; vérifier : la PR de la phase 5 trace ce fichier (« phase 5 »), la copie contient `unknown owner type` et les scopes `project`, `repo` et `read:org` dans le message et l'en-tête, et applique elle-même la trace groupée de `.bootstrap/base/` ; sa propre revue par `pr-readiness-review` relève `.github/` et `.bootstrap/`.

## Workflow follow-up

- `qa-engineer` relit le changement (`spec-review`) avant `/opsx:apply`.
