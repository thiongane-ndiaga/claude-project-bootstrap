# Tasks

## 1. Tests d'abord (doivent échouer)

- [x] 1.1 `tests/scaffold.test.mjs`, à la suite des tests de `pr-readiness-review` (lignes 3227-3244, boucle `LANGS`) : le modèle de PR généré avec `[...full, "dependabot"]` contient la section « Fichiers de gouvernance modifiés et origine » / « Modified governance files and origin », entre « Résumé » / « Summary » et « Checklist », une seule fois ; les assertions « aucun » / « none », « Une ligne par fichier » / « One line per file » et « sans ligne de tableau » portent sur le texte de la section seule (du titre au prochain `## `), le modèle contenant déjà « aucun » / « none » ailleurs ; vérifier : l'assertion échoue sur le modèle d'avant, en français et en anglais.
- [x] 1.2 Même fichier : absence sans `agent-profiles` (`github` seul, puis les modules du test de la matrice `github`) : ni titre de la section, ni `@@` ; présence avec `agent-profiles` sans `archgate`, `arc42` ni `openspec`, `## Checklist` à sa place, et avec `jira` (mode `jira`) ; vérifier : l'assertion de présence échoue sur le modèle d'avant, celle d'absence passe déjà.
- [x] 1.3 Même fichier : parité des origines (design D2) : liste extraite de la puce d'origine du skill généré (entre « une origine admise : » et « . Sans trace » ; « an admitted origin: » et « . Without a trace ») et liste extraite du commentaire du modèle de PR (entre « Origines admises : » et « . « aucun » » ; « Admitted origins: » et `. "none"`), chaque extraction en échec si un marqueur manque ou est répété ; assertions : listes non vides, strictement égales, chacune conforme aux sept expressions de `PR[lang].origins` (lignes 3223-3224, réutilisées sans les modifier) ; vérifier : échec sur le modèle d'avant, puis contrôles par mutation sur des copies du texte (jamais sur les fichiers) : le test échoue avec une origine ajoutée en tête, puis en queue de la liste du modèle, avec la première origine retirée de la liste du skill, et avec deux origines permutées.
- [x] 1.4 Même fichier, à la suite du test de la puce (#205) (~ligne 3215) : un test de mots-clés sur la puce de #199 de `references/pitfalls.md` (repérée par `(#199, ARCH-022)`), mots : `#199`, `ARCH-022`, `#198`, `modèle de PR`, `liée par un test`, `casse le test`, `phase 5`, `kept`, `conflicts` (design D5) ; aucun test ne lit aujourd'hui cette puce ; vérifier : l'assertion échoue sur la puce d'avant, `#198`, `liée par un test` et `conflicts` manquant.

## 2. Modèle de PR du module github

- [x] 2.1 `github/templates/.github/pull_request_template.md` : bloc `@@module:agent-profiles` entre `<!-- Ce qui change. -->` et `## Checklist`, texte du design D1 (ligne vide au début du bloc, `@@end` avant la ligne vide qui précède `## Checklist`) ; rien d'autre ; vérifier : 1.1 à 1.3 en français, puis la génération sans `agent-profiles` est identique octet pour octet à celle d'avant.
- [x] 2.2 `github/templates.en/.github/pull_request_template.md` : même bloc en anglais, mêmes marqueurs ; vérifier : 1.1 à 1.3 en anglais, test de marqueurs `@@module` identiques dans les deux langues, test des noms de blocs connus.

## 3. Instantanés

- [x] 3.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` (hors CI), puis `git diff tests/snapshots/` ; vérifier : seuls `advisor-on`, `agent-profiles-optional`, `full`, `full-en` et `full-public` changent, sur la seule ligne `.github/pull_request_template.md` ; `advisor`, `agent-profiles`, `agent-profiles-main`, `full-legacy`, `jenkins-cli-local`, `github` et tous les autres gardent leur empreinte (`jenkins-cli-local` et `full-legacy` partagent l'ancienne empreinte avec des instantanés qui changent : leur absence du diff est le contrôle) ; tout autre fichier ou ligne qui bouge est une erreur.

## 4. Contrôles

- [x] 4.1 `node .bootstrap/run-checks.mjs` renvoie 0 (tests de génération, matrice, état, tests de modules dont `jira` et `gitlab`).
- [ ] 4.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [x] 4.3 `openspec validate --all --strict --no-interactive` renvoie 0.
- [x] 4.4 `git diff --stat main...HEAD` (toute la branche, commits compris) ne montre aucun fichier de gouvernance (`.github/`, `.bootstrap/`, `.claude/`, `docs/workflow.md`, `CLAUDE.md`) ni `pr-readiness-review/SKILL.md`.

## 5. Documentation

- [x] 5.1 `references/pitfalls.md`, puce de #199 (ligne 194) : la phrase de design D5 (liste des origines du modèle de PR identique à celle de la puce d'origine de `pr-readiness-review`, liée par un test ; reformuler l'une casse le test, voulu ; ancien modèle de PR conservé jusqu'à la phase 5, `kept` avec `keep`, `conflicts` si la copie a divergé) ; vérifier : le test de 1.4 passe, puis `node tests/scaffold.test.mjs` renvoie 0.

## 6. PR et archivage

- [ ] 6.1 La PR (`Closes #198`) cite ARCH-020 (décision 5) et indique que `.github/pull_request_template.md` de ce dépôt n'est pas modifié (phase 5 après la release) ; la tâche 7.1 est citée dans le corps de la PR comme suivi visible du critère 4 de l'issue ; vérifier : relue par `pr-readiness-review`, qui ne relève aucun fichier de gouvernance.
- [ ] 6.2 Après la relecture de `qa-engineer` (`spec-review`) et le contrôle de PR, archiver par `openspec archive 198-pr-template-governance-section --yes` dans la PR (profil `project-lead`) ; vérifier : `openspec/specs/profile-skills/spec.md` porte les exigences « Section de gouvernance du modèle de PR » et « Origines du modèle de PR alignées sur pr-readiness-review ».

## 7. Après la release et l'archivage (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply`.

- [ ] 7.1 Après la release qui contient ce changement, mise à jour du plugin de ce dépôt (phase 5 de `SKILL.md`, `developer` sur brief de `project-lead`, accord explicite de l'utilisateur sur la simulation et le diff) : `.github/pull_request_template.md` reçoit le nouveau modèle (fusion à trois voies depuis `.bootstrap/base/` ; le fichier est `adopted` et a divergé du modèle : un conflit est probable, la base ayant `<!-- Ce qui change. -->` et la copie `<!-- Ce qui change et pourquoi. -->` à la ligne 12, juste avant le nouveau bloc ; le rapport le signale ; résolution attendue : garder « Ce qui change et pourquoi. » et ajouter la section du modèle entre « Résumé » et « Checklist » ; elle est faite par l'utilisateur, ou par un patch `.proposals/<nom>.patch` écrit par `developer` et appliqué par l'utilisateur, car `developer` n'écrit pas `.github/` ; si le fichier est fusionné à la main, `--update --adopt` réancre la base ; en cas de `keep`, le rapport le signale) ; la PR de ce changement garde `Closes #198`, et la copie du dépôt arrive par cette phase 5, sans nouveau mécanisme (ni patch sous `.proposals/`, ni écriture directe) ; vérifier : la PR de la phase 5 trace ce fichier (« phase 5 » et, pour la résolution du conflit, « proposition appliquée par l'utilisateur » ou « session sans agent principal » selon la voie suivie), la copie contient la section entre « Résumé » et « Checklist », et, si les bases ont changé, applique elle-même la trace groupée de `.bootstrap/base/` ; sa propre revue par `pr-readiness-review` relève `.github/` et `.bootstrap/`.

## Workflow follow-up

- `qa-engineer` relit le changement (`spec-review`) avant `/opsx:apply`.
