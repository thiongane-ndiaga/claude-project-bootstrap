## Contexte

Lu pour ce changement : l'issue #233, `docs/workflow.md` (étapes PR, exceptions Dependabot et release-please, « Fichiers de gouvernance », exception de la phase 5), les modèles `core/templates{,.en}/docs/workflow.md`, `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`, `github/templates{,.en}/.claude/agents/traceability-checker.md`, `archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-*.md`, `github/templates{,.en}/.github/pull_request_template.md`, `github/templates{,.en}/.github/workflows/ci.yml` (étape « Clé Jira », lignes 107-113, sous `@@module:jira` seul), `jira/templates{,.en}/scripts/check-jira-key.mjs`, `projects/templates/.github/workflows/project-status.yml`, `core/templates/scripts/check-pr-title.mjs`, `SKILL.md` phase 5 (étapes 5 et 7), les specs `release-pr-exception`, `dependency-updates`, `profile-skills`, les changements archivés `197-release-please-no-issue` (précédent : release-please dans `traceability-checker`, ARCH-005, workflow), `198-pr-template-governance-section` et `199-governance-lists-alignment` (style, parité, instantanés), `tests/scaffold.test.mjs` (lignes 150-205 et 3220-3260), `tests/matrix.test.mjs`, le catalogue des modules (`requires`).

ADR lus directement (`archgate review-context --base main` a été refusé par le hook du profil `business-analyst`, commande hors liste) :

- **ARCH-005** (conventions de branches, commits et versionnement) gouverne la règle : branche `<type>/<issue>-<slug>`, `Closes #N`, exceptions Dependabot et release-please. **Décision de l'utilisateur : il est amendé**, dans ce dépôt (par `architect`, avant l'application des modèles : tâche 0.2) et dans le modèle `archgate{,.en}` généré (comportement du plugin : D2c, exigence et tâches 1.4, 2.7, 2.8, 4.1). Ce changement n'écrit pas l'ADR de ce dépôt.
- **ARCH-020** : la phase 5 est une exception écrite aux écritures de gouvernance et une origine admise. Inchangée ; la PR de mise à jour garde sa trace d'origine « phase 5 du plugin ».
- **ARCH-022** : détection des fichiers de gouvernance par `pr-readiness-review`, trace groupée de `.bootstrap/base/`. Inchangée.
- **ARCH-023** : `developer` prépare la branche et le corps de PR (`.proposals/<nom>.md`, jamais commité), l'utilisateur pousse. C'est lui qui produit la PR de mise à jour : sa forme suit ce changement. Inchangée.

Pas de nouvel ADR : le changement ne choisit ni technologie, ni format, ni interface, ni contrainte transverse. L'amendement d'ARCH-005 couvre la contradiction avec la liste d'exceptions.

## Décisions

### D1. Puce de workflow.md

Dans `core/templates{,.en}/docs/workflow.md`, bloc `@@module:github`, après le bloc `@@module:dependabot` (fermé), enveloppée par `@@module:issue-source`. Aucune condition sur `dependabot`, `release` ni `agent-profiles`. Pas de variante `jira-source` (D7), pas de variante `gitlab` (GitLab non touché, décision).

```
- **PR de mise à jour du plugin** (phase 5 du skill `project-bootstrap`, branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>`) : exception à la branche `<type>/<issue>-<slug>` et à `Closes #N`. Le corps porte `Refs #N` pour chaque issue du dépôt que la version livre, jamais `Closes #N`, et le titre les liste : `chore: update project-bootstrap to <version> (#N, …)`. Relire le diff, vérifier la CI, puis squash merge.
```

```
- **Plugin update PR** (phase 5 of the `project-bootstrap` skill, branch `chore/update-bootstrap-<version>`, title `chore: update project-bootstrap to <version>`): exception to the `<type>/<issue>-<slug>` branch and to `Closes #N`. The body carries `Refs #N` for each repository issue the version delivers, never `Closes #N`, and the title lists them: `chore: update project-bootstrap to <version> (#N, …)`. Review the diff, check the CI, then squash merge.
```

Huit éléments de code, dans cet ordre (identiques dans les deux langues) : `project-bootstrap`, `chore/update-bootstrap-<version>`, `chore: update project-bootstrap to <version>`, `<type>/<issue>-<slug>`, `Closes #N`, `Refs #N`, `Closes #N`, `chore: update project-bootstrap to <version> (#N, …)`. Ni « dependabot » ni `release-please--` (les tests existants vérifient leur absence quand ces modules manquent).

Phrase Jira (D7), ligne de continuation sous la puce, enveloppée par `@@module:jira` dans le bloc `issue-source`, ne contenant pas `chore/update-bootstrap-` :

```
  Avec le module `jira`, le contrôle `scripts/check-jira-key.mjs` du job `pr-title` refuse cette PR : aucun contournement n'est fourni.
  With the `jira` module, the `scripts/check-jira-key.mjs` check of the `pr-title` job refuses this PR: no workaround is provided.
```

(la première ligne pour le modèle français, la seconde pour l'anglais ; trois éléments de code : `jira`, `scripts/check-jira-key.mjs`, `pr-title`.)

### D2. Puces de pr-readiness-review, traceability-checker et ARCH-005

#### D2a. pr-readiness-review

Dans `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`, bloc `@@module:issue-source`, après les puces d'exception `dependabot` et `release` (hors de leurs blocs : présente sans ces modules), avant le bloc `openspec`. Pas de variante `jira-source`.

```
- Exception : une PR de mise à jour du plugin, reconnue à un titre qui commence par `chore: update project-bootstrap to` ou à une branche qui commence par `chore/update-bootstrap-`, ne suit pas `<type>/<issue>-<slug>` et n'a pas d'issue propre (pas de `Closes #N`). Forme attendue : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, une ligne `Refs #N` par issue du titre. Elle est « incohérent » si son titre n'a pas la forme `chore: update project-bootstrap to <version>` avec la version de sa branche, si sa branche n'est pas `chore/update-bootstrap-<version>`, si son corps porte `Closes #N` ou si les numéros du titre diffèrent des lignes `Refs #N`.
```

```
- Exception: a plugin update PR, recognized by a title that starts with `chore: update project-bootstrap to` or a branch that starts with `chore/update-bootstrap-`, does not follow `<type>/<issue>-<slug>` and has no issue of its own (no `Closes #N`). Expected form: branch `chore/update-bootstrap-<version>`, title `chore: update project-bootstrap to <version>` followed by `(#N, …)` when the version delivers issues of the repository, one `Refs #N` line per issue of the title. It is "inconsistent" if its title does not have the form `chore: update project-bootstrap to <version>` with the version of its branch, if its branch is not `chore/update-bootstrap-<version>`, if its body carries `Closes #N`, or if the numbers of the title differ from the `Refs #N` lines.
```

Douze éléments de code, dans l'ordre : `chore: update project-bootstrap to`, `chore/update-bootstrap-`, `<type>/<issue>-<slug>`, `Closes #N`, `chore/update-bootstrap-<version>`, `chore: update project-bootstrap to <version>`, `(#N, …)`, `Refs #N`, `chore: update project-bootstrap to <version>`, `chore/update-bootstrap-<version>`, `Closes #N`, `Refs #N`.

Le mot « OpenSpec » n'est pas dans la puce d'une ligne (elle existe sans le module `openspec`). Une ligne de continuation suit la puce, enveloppée par `@@module:openspec` dans le bloc `issue-source` et sans `chore/update-bootstrap-` :

```
  Elle n'a pas de changement OpenSpec.
  It has no OpenSpec change.
```

(la première ligne pour le modèle français, la seconde pour l'anglais.) La phrase Jira de D1 suit, sous `@@module:jira`. La puce du contrôle de la PR (« titre Conventional Commits, `Closes #<issue>` dans le corps, checklist … ») reçoit, juste après « dans le corps », « (`Refs #N` à la place de `Closes #<issue>` pour une PR de mise à jour du plugin) » (anglais : « in the body (`Refs #N` instead of `Closes #<issue>` for a plugin update PR) ») ; cet ajout n'entre pas dans la parité.

Reconnaissance : titre qui commence par `chore: update project-bootstrap to` **ou** branche qui commence par `chore/update-bootstrap-`. Le premier critère attrape une branche mal nommée (forme de #226 : titre conforme, branche `chore/update-project-bootstrap-…`), le second un titre faux. `chore/update-deps` sans titre de mise à jour n'est pas reconnue : la règle de branche s'applique comme avant. L'ancienne forme n'est pas nommée dans le skill (exigence « Un seul nom de branche ») : elle est attrapée par comparaison avec la forme attendue.

Quatre écarts, tous « incohérent », avec une correction qui nomme l'attendu (branche, titre, ligne `Refs #N` manquante ou en trop, retrait de `Closes #N`).

Vérification : le test lit le texte de la puce (présence, éléments, mots-clés). Les scénarios de comportement du skill (conforme, quatre écarts, autre chore) sont des consignes à un agent : ils se vérifient par la relecture de `qa-engineer` (`spec-review`) puis par la tâche 8.1, sur la première PR qui suit la forme ; aucun test automatisé ne les exécute.

#### D2b. traceability-checker

Dans `github/templates{,.en}/.claude/agents/traceability-checker.md`, même emplacement que les puces d'exception existantes (continuation indentée de deux espaces sous « Branche courante », après le bloc `@@module:release`, avant `@@module:openspec`), dans `@@module:issue-source`. Le texte est celui de D2a précédé de deux espaces (« Exception : … » / « Exception: … »), mêmes douze éléments de code, même ordre ; ligne de continuation OpenSpec (sous `@@module:openspec`) et phrase Jira de D1 (sous `@@module:jira`) comme en D2a. Le fichier n'existe que sans `agent-profiles` (avec `github`) : pas de condition supplémentaire. Le bloc des lignes 61-63 (« PR éventuelle … `Closes #<issue>` dans le corps ») reçoit, juste après « dans le corps », la même parenthèse que D2a (« `Refs #N` à la place de `Closes #<issue>` pour une PR de mise à jour du plugin »).

#### D2c. ARCH-005 généré

Dans `archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-*.md`, après le bloc `@@module:release` des exceptions et avant le bloc `@@module:github` de « Squash » : un bloc `@@module:github` qui contient `@@module:issue-source` et la puce, sans condition sur `dependabot` ni `release`.

```
- **Exception** : les PR de mise à jour du plugin (branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>`, phase 5 du skill `project-bootstrap`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue propre ni `Closes #N` : leur corps porte `Refs #N` pour chaque issue du dépôt qu'elles livrent.
```

```
- **Exception**: plugin update PRs (branch `chore/update-bootstrap-<version>`, title `chore: update project-bootstrap to <version>`, phase 5 of the `project-bootstrap` skill) do not follow `<type>/<issue>-<slug>` and have neither an issue of their own nor `Closes #N`: their body carries `Refs #N` for each repository issue they deliver.
```

Six éléments de code, dans l'ordre : `chore/update-bootstrap-<version>`, `chore: update project-bootstrap to <version>`, `project-bootstrap`, `<type>/<issue>-<slug>`, `Closes #N`, `Refs #N`. Pas de phrase Jira : un ADR énonce une convention, non une limite de CI. L'ADR de ce dépôt (tâche 0.2) reçoit une puce équivalente, rédigée par `architect`.

### D3. SKILL.md, phase 5

Étape 5 (« Appliquer ») : après la phrase du commit, ajouter : « PR de mise à jour : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, corps avec `Refs #N` et jamais `Closes #N` (la PR n'a pas d'issue propre). Avec `agent-profiles`, `developer` prépare cette branche et ce corps, l'utilisateur pousse (ARCH-023). » Étape 7 : « puis PR comme d'habitude » devient « puis PR de mise à jour (forme de l'étape 5) ». Aucune autre phrase de `SKILL.md` ne change. Le message de commit de l'étape 5 reste `chore: update project-bootstrap to <version>`.

### D4. `references/`

Aucune référence ne cite de nom de branche de mise à jour. Une puce de `pitfalls.md` consigne l'exception et ses limites (un projet déjà généré garde l'ancien texte : `kept` avec `keep`, `reconciled` ou `conflicts` ; le contrôle de clé Jira refuse la PR avec `jira`). Placement : section des profils, à côté de la puce de #199 (`(#199, ARCH-022)`). Un test de mots-clés la lit : `#233`, `chore/update-bootstrap-<version>`, `Refs #N`, `pr-readiness-review`, `traceability-checker`, `phase 5`, `kept`, `check-jira-key`.

### D5. Tests (`tests/scaffold.test.mjs`)

À côté des tests de `release-pr-exception` (~l.175-201) et des tests de `pr-readiness-review` (~l.3222-3260), pour chaque langue de `LANGS` :

- **Présence** : pour chacun des quatre fichiers (workflow avec `claude`, `github` ; ARCH-005 avec `archgate`, `github` ; `traceability-checker.md` avec `github`, `openspec`, agents historiques ; `pr-readiness-review` avec `github`, `agent-profiles`), exactement une ligne contient `chore/update-bootstrap-` ; elle contient les cinq éléments communs (`chore/update-bootstrap-<version>`, `chore: update project-bootstrap to <version>`, `<type>/<issue>-<slug>`, `Closes #N`, `Refs #N`), ni « dependabot » ni `release-please--` (sans tenir compte de la casse).
- **Conditions** : présente avec `github` seul, avec `dependabot` et `release` (trois lignes distinctes dans le workflow, ARCH-005, `traceability-checker.md`, le skill) ; absente sans `github`, avec `gitlab`, en `jiraSource: jira`, hors module du fichier (aucun `traceability-checker.md` avec `agent-profiles`).
- **Phrase Jira** : avec `github` et `jira` (`jiraSource` par défaut), dans le workflow, `traceability-checker.md` et le skill, la ligne de la phrase Jira, placée après la puce de mise à jour (et après la ligne de continuation OpenSpec s'il y en a une), contient « refuse » / « refuses » **et** `check-jira-key.mjs`, cite `jira`, `scripts/check-jira-key.mjs` et `pr-title`, sans `chore/update-bootstrap-`. Le test ne vise pas la ligne de tableau « Clé Jira » que `docs/workflow.md` contient déjà (ligne de la section Contrôles) : il doit donc échouer sur le modèle d'avant. Sans `jira`, la phrase et la puce n'ont pas cette ligne suivante.
- **Mots-clés du skill et de l'agent**, cherchés dans la ligne de la puce : « incohérent » / « inconsistent », « issue propre » / « issue of its own » avec `Closes #N`, la règle de reconnaissance (`chore: update project-bootstrap to` et `chore/update-bootstrap-` comme éléments de code), les quatre écarts (titre, branche, `Closes #N`, numéros du titre contre `Refs #N`). **OpenSpec** : avec le module `openspec`, la ligne de continuation qui suit la puce contient « OpenSpec » (« n'a pas de changement OpenSpec » / « has no OpenSpec change ») ; sans `openspec`, ni la puce ni le fichier ne contiennent « OpenSpec » (sensible à la casse), pour le skill et l'agent.
- **Nom unique** : aucun fichier texte de `skills/project-bootstrap/` (hors tests des modules et instantanés) ne contient `update-project-bootstrap` ; `chore/update-bootstrap-` figure dans les huit modèles et dans `SKILL.md`.
- **SKILL.md** : la phase 5 (marqueur « Phase 5 » unique) contient la branche, le titre, `Refs #N`, « jamais `Closes #N` » et plus « PR comme d'habitude ».
- **Titre accepté** : `check-pr-title.mjs` généré réussit avec `PR_TITLE` = `chore: update project-bootstrap to 0.1.27 (#213, #198)`, puis sans suffixe.
- **Parité fr/en** : pour chacun des quatre fichiers, éléments de code de la seule ligne de la puce, dans l'ordre, par langue ; listes non vides et strictement égales (huit pour le workflow, six pour ARCH-005, douze pour le skill et l'agent) ; extraction en échec si la ligne manque ou est répétée. La phrase Jira a son propre contrôle de parité (trois éléments).
- **Contrôles par mutation** (copies du texte généré, jamais les fichiers) : élément ajouté en tête, en queue, retiré, deux éléments permutés dans la puce d'une seule langue, pour chacun des quatre fichiers : le test de parité échoue.

À vérifier à l'implémentation : aucun test existant ne compte les puces `Exception :` ni les lignes de `docs/workflow.md`, du skill, de `traceability-checker.md` ou d'ARCH-005, et aucun ne lit la puce de contrôle de la PR (`Closes #<issue>`, expressions de `PR[lang]`) à laquelle D2a et D2b ajoutent une phrase.

### D6. Instantanés

Établi par recherche dans `tests/snapshots/`, à confirmer par `git diff --stat tests/snapshots/` après `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` (hors CI) :

| Fichier généré | Instantanés qui changent | Nombre |
|---|---|---|
| `docs/workflow.md` | `full`, `full-en`, `full-public`, `full-legacy`, `advisor-on`, `agent-profiles-optional`, `jenkins-cli-local`, `sonar-server`, `default`, `default-stack`, `default-en`, `default-cli-local`, `default-cli-user`, `projects`, `sonar`, `release`, `jira`, `jenkins`, `github`, `dependabot` (les vingt et un qui contiennent `.github/pull_request_template.md`, moins `jira-source`) | 20 |
| ARCH-005 généré | `full`, `full-en`, `full-public`, `full-legacy`, `default`, `default-stack`, `default-en`, `default-cli-local`, `default-cli-user`, `jenkins-cli-local`, `advisor-on`, `agent-profiles-optional` (les quinze qui contiennent ARCH-005, moins `gitlab-jenkins`, `gitlab-sonar-jira`, `jira-source`) | 12 |
| `traceability-checker.md` | `full-legacy`, `default`, `default-stack`, `default-en`, `default-cli-local`, `default-cli-user` | 6 |
| `pr-readiness-review/SKILL.md` | `full`, `full-en`, `full-public`, `advisor-on`, `agent-profiles-optional` | 5 |

Les trois autres fichiers sont contenus dans la liste de `docs/workflow.md` : vingt instantanés changent au total. La phrase Jira ajoute des lignes dans les fichiers ci-dessus pour les instantanés qui contiennent `jira` en `issue-source` (attendus : `jira`, `full`, `full-en`, `full-public`, `full-legacy`, à confirmer). `jira-source`, `gitlab*`, `core`, `claude`, `openspec`, `archgate`, `arc42`, `advisor`, `agent-profiles`, `agent-profiles-main` et les autres sans `github` ne changent pas. `.github/pull_request_template.md` ne change dans aucun. Tout autre fichier ou ligne qui bouge est une erreur. Des empreintes partagées peuvent faire croire à un changement ou à son absence (#198, D4) : le contrôle est la comparaison de chaque instantané avec le précédent, ligne par ligne.

Exigence « Projets sans agent-profiles inchangés » (`profile-skills`) : lue littéralement, elle est contredite par ces changements (quinze instantanés sans `agent-profiles` changent). Elle date de #138 ; #51 et #197 ont modifié `docs/workflow.md` sans condition sur `agent-profiles` sans la modifier. Décision : le delta `specs/profile-skills/spec.md` la MODIFIE en la bornant (l'ajout du module ne change pas les fichiers générés sans lui ; l'évolution d'un modèle commun à plusieurs modules, sans liste fermée, est permise), avec tous ses scénarios.

### D7. Jira

Diagnostic : l'étape « Clé Jira » de `ci.yml` (lignes 107-113) est sous `@@module:jira` seul, donc présente dès que le module `jira` est choisi, en `issue-source` comme en `jira-source`. `check-jira-key.mjs` n'exempte que `dependabot/` et `release-please--` (ligne 10) et exige une clé dans le titre ou la branche (ligne 17) : ni `chore/update-bootstrap-<version>` ni `chore: update project-bootstrap to <version> (#N, …)` n'en portent. Le job `pr-title` échoue donc pour toute PR de mise à jour d'un projet `jira` ; en `jira-source`, la ligne 24 refuse en plus une branche sans `<type>/<CLE-N>-`.

Décision de l'utilisateur : issue séparée pour corriger le script (exemption du préfixe, exigence et test propres). Ici : l'exception n'est écrite qu'en `issue-source` ; avec `jira`, une phrase dit que le contrôle refuse la PR, sans promettre de contournement ; l'exigence du titre accepté est bornée « sans `jira` ». La phrase sera retirée par l'issue séparée. Aucune forme de corps Jira n'est inventée.

`project-status.yml` (module `projects`) : la cible est `^[a-z]+/([0-9]+)-` ; `chore/update-bootstrap-0.1.27` n'y correspond pas : « Branche sans numéro d'issue : aucun statut à poser », le workflow réussit sans toucher une carte.

### D8. Ce qui ne change pas, projets déjà générés

Le modèle de PR du module `github` (le corps d'une PR de mise à jour est écrit par `developer` sous `.proposals/<nom>.md`, ARCH-023, et n'utilise pas le modèle), le bloc GitLab de `docs/workflow.md`, `check-jira-key.mjs`, `check-pr-title.mjs` (le titre est déjà accepté, un test le verrouille), la trace d'origine des fichiers de gouvernance, les hooks, la table `PROFILES`, `CLAUDE.md`. Les copies de ce dépôt (`docs/workflow.md`, `.claude/skills/pr-readiness-review/SKILL.md`) sont des fichiers de gouvernance : phase 5 après la release (tâche 8.1). L'ADR ARCH-005 de ce dépôt est écrit par `architect` (tâche 0.2), non par ce changement.

Projets déjà générés : un fichier en `keep` garde l'ancien texte (`kept`, `conflicts`, `reconciled` à la phase 5). Les puces de workflow, d'ARCH-005 et de `traceability-checker` se fusionnent en général sans conflit ; celle de `pr-readiness-review`, dans une zone modifiée par #199 et #198, peut en produire un.

## Risques

- **Faux signalement persistant avec `jira`** : le contrôle de clé Jira refuse la PR tant que l'issue séparée n'est pas livrée ; dit dans les textes générés (D7).
- **Reconnaissance** : par le titre ou par le préfixe `chore/update-bootstrap-`. Une PR dont ni l'un ni l'autre n'a la forme reste soumise à la règle de branche.
- **Sens de `#N` dans un projet généré** : `Refs #N` pointe vers l'issue du dépôt du projet. Décision : suffixe et lignes `Refs` conditionnels (« quand la version livre des issues du dépôt ») ; sans issue livrée, la PR est conforme. Conséquence assumée : quand la version livre bien des issues, aucun contrôle ne voit une PR sans suffixe ni lignes `Refs` ; seul le contrôle de cohérence entre le titre et les `Refs` existe.
- **Quatre textes à garder alignés** : le test de parité compare fr et en pour chaque fichier, non les fichiers entre eux ; le test du nom unique et les cinq éléments communs les relient.
- **Première PR conforme** : la PR de phase 5 qui livre l'exception à ce dépôt (tâche 8.1) est la première de la forme ; la copie de `pr-readiness-review` qui la relit dépend de la session, aucune vérification n'en dépend.
- **Un test dépend de formulations** : éléments de code, titre « Phase 5 » de `SKILL.md`, mots-clés de la puce de `pitfalls.md` ; les reformuler oblige à mettre à jour le test (voulu).
