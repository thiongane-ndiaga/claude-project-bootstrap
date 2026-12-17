## Contexte

Lu pour ce changement : l'issue #238 et son corps (`.proposals/issue-jira-exemption-body.md`), `jira/templates{,.en}/scripts/check-jira-key.mjs` et `docs/jira.md`, `github/templates{,.en}/.github/workflows/ci.yml` (étape « Clé Jira » / « Jira key », lignes 107-114, sous `@@module:jira` seul), l'étape `Clé Jira` de `jenkins/templates{,.en}/Jenkinsfile` (lignes 46-56, sous `@@module:gitlab` puis `@@module:jira`), `core/templates/docs/workflow.md` (ligne 113), `github/templates/.claude/agents/traceability-checker.md` (ligne 49), `agent-profiles/templates/.claude/skills/pr-readiness-review/SKILL.md` (ligne 38) et leurs versions anglaises, les specs `update-pr-exception` et `jira-module`, le changement archivé `233-update-pr-exception` (design D7 : la limite Jira y est décrite comme une issue séparée, dont celle-ci), `tests/scaffold.test.mjs` (lignes 206-370), `jira/tests/jira.test.mjs` (lignes 84-122), `gitlab/tests/gitlab.test.mjs` (ligne 114), `references/pitfalls.md` (ligne 195), arc42 §8 (lignes 52 et 81) et §11 (ligne 73), ARCH-005 et ARCH-017.

ADR : **ARCH-005** gouverne l'exception de la PR de mise à jour (branche `chore/update-bootstrap-<version>`, ni issue propre ni `Closes #N`) ; ce changement l'applique au contrôle de clé Jira et ne l'amende pas. Le texte d'ARCH-005 de ce dépôt ne cite pas la limite Jira (seule sa ligne 25 parle de la clé Jira en général). **ARCH-017** (clé Jira dans le titre ou la branche, deux modes) reste vrai : l'exemption est une branche d'outil de plus. Pas de nouvel ADR : aucune technologie, aucun format ni contrainte transverse nouveaux.

## Décisions

### D1. Script `check-jira-key.mjs`

L'expression des branches d'outil (ligne 10) devient `/^(dependabot\/|release-please--|chore\/update-bootstrap-)/`. Elle reste avant le contrôle de la clé (ligne 17) et avant le bloc `@@module:jira-source` (contrôle `<type>/<CLE-N>-`), donc la branche de mise à jour passe en `issue-source` comme en `jira-source`. Le préfixe est ancré au début : `feat/chore/update-bootstrap-1` et `xchore/update-bootstrap-1` ne sont pas exemptées. Le commentaire d'en-tête de l'exemption cite la PR de mise à jour du plugin en plus de Dependabot et release-please. Le message de sortie (« Branche d'outil, clé Jira non exigée ») ne change pas. Même changement dans `templates.en`. Seule la branche est lue, comme pour les deux autres exemptions : le titre n'est pas contrôlé (point ouvert 2 de la proposition).

### D2. `ci.yml` et `Jenkinsfile` : aucune condition (arbitrage de niveau 3, `project-lead`)

L'issue prévoyait une condition dans l'étape « Clé Jira » de `ci.yml` (`!startsWith(github.head_ref, …)`), tenue alignée avec le script par un test. Écartée : l'exemption vit dans le seul script, comme `dependabot/` et `release-please--`. Raisons : une seule source de la règle ; aucune divergence possible entre deux expressions (casse de `startsWith`, préfixe changé d'un côté seulement) ; aucun test d'alignement à maintenir. Conséquences : `ci.yml` (fr et en) et ses instantanés ne changent pas ; l'étape garde `if: ${{ !cancelled() }}`, titre et branche passés par l'environnement (ARCH-004) ; le test existant `jira/tests/jira.test.mjs:122` reste vrai sans modification. Le critère de l'issue « l'étape de `ci.yml` exempte le même préfixe » est tenu par effet : l'étape exécute le script, qui réussit pour la branche de mise à jour. L'écart est dit dans la proposition.

Même raisonnement pour le `Jenkinsfile` avec `gitlab` : l'étape `Clé Jira` exécute le script avec `HEAD_REF=${env.CHANGE_BRANCH ?: ''}` ; le contrôle de `gitlab/tests/gitlab.test.mjs:114` (titre et branche seulement dans `withEnv`, `sh` entre guillemets simples) est cité par ce changement et n'est pas réécrit. Si `CHANGE_BRANCH` manque, `HEAD_REF` est vide, l'exemption ne joue pas et la clé est exigée (comportement connu de `pitfalls.md`, hors périmètre). Avec `github` et `jenkins`, le `Jenkinsfile` n'a pas l'étape (`ci.yml` la porte).

### D3. Tests du script (`jira/tests/jira.test.mjs`)

À côté de la ligne 92, avec l'aide `checkKey`, en mode `github` (clé `ABC`) puis en mode `jira` (`jiraSource: jira`), les mutations du préfixe sont vérifiées directement côté script, par des cas positifs et négatifs :

- positifs (branche sans clé, titre `chore: update project-bootstrap to <version>`) : `chore/update-bootstrap-0.1.28` et `chore/update-bootstrap-1.0.0-rc.1` réussissent, dans les deux modes (un préfixe plus étroit, par exemple terminé par une version, échoue sur le second) ;
- négatifs (branche sans clé dans le titre ni la branche) : `chore/update-deps` (préfixe plus large `chore/update-`), `chore/update-bootstrap` sans tiret final (préfixe plus court), `feat/update-bootstrap-1` et `xchore/update-bootstrap-1` (autre début), `feat/chore/update-bootstrap-1` (ancrage au début de branche) et `Chore/update-bootstrap-1` (casse : l'expression est sensible à la casse) échouent ;
- ordre : en mode `jira`, la branche de mise à jour réussit alors qu'elle n'a pas la forme `<type>/<CLE-N>-<slug>` (l'exemption précède le contrôle de forme), et `feat/import` avec clé dans le titre échoue toujours ;
- `docs/jira.md`, fr et en : cite `dependabot/`, `release-please--` et `chore/update-bootstrap-` et dit que l'exemption se fonde sur le nom de branche seul.

Un contrôle de `scaffold.test.mjs` verrouille `ci.yml` : étape « Clé Jira » / « Jira key » avec `if: ${{ !cancelled() }}` seul, sans `startsWith` ni `head_ref` (spec « Étapes de clé Jira sans condition de branche »), avec `jiraSource` par défaut puis `jira`. Dans `gitlab/tests/gitlab.test.mjs`, à côté de la ligne 114, un contrôle ajoute : le script généré avec `gitlab`, `jenkins` et `jira` réussit avec `chore/update-bootstrap-0.1.28` sans clé. Le scénario « Avec jira » du titre accepté (spec « Titre de la PR de mise à jour accepté par le contrôle ») : génération `github` et `jira`, titre `chore: update project-bootstrap to 0.1.27 (#213)` et branche `chore/update-bootstrap-0.1.27`, `check-pr-title.mjs` et `check-jira-key.mjs` réussissent tous deux.

### D4. Phrase Jira retirée, tests inversés

Les trois modèles perdent la ligne de continuation et son bloc `@@module:jira` (`core/templates{,.en}/docs/workflow.md` lignes 112-114, `traceability-checker.md` ligne 49 et son bloc, `pr-readiness-review/SKILL.md` ligne 38 et son bloc). La ligne « Clé Jira » du tableau des contrôles de `docs/workflow.md` (ligne 258, sous `@@module:jira`) reste : elle décrit le contrôle, non une limite. Chaînes testées, absentes des trois fichiers avec et sans `jira`, en français et en anglais : `aucun contournement`, `no workaround`, `refuse cette PR`, `refuses this PR` ; avec `jira`, aucune ligne qui suit la puce de mise à jour ne cite `check-jira-key.mjs`. Tests de #233 dans `tests/scaffold.test.mjs` : la vérification de la phrase avec `jira` (ligne 287) devient ces absences ; l'aide `jiraLine` (ligne 242) et les vérifications des lignes 288 (« sans jira », aucun `check-jira-key` dans le fichier) et 289 (`jiraSource: jira`, aucune phrase après la puce) sont gardées tant que l'aide existe ; l'ordre OpenSpec/phrase Jira (ligne 291) et la parité de la phrase (trois éléments) disparaissent. Test de parité de remplacement, capable d'échouer : sur la variante générée avec `jira`, pour chacun des trois fichiers, comparer les lignes de continuation françaises et anglaises, `same(contAfter(fr).map(codes), contAfter(en).map(codes))` (les éléments de code de chaque ligne, dans l'ordre), et exiger qu'aucune ligne de continuation ne cite `check-jira-key`. Mutation sur une copie anglaise de cette variante (jamais les fichiers) : une ligne de continuation qui cite `scripts/check-jira-key.mjs` est ajoutée sous la puce ; la comparaison des continuations et l'exigence d'absence échouent toutes deux. La puce de `references/pitfalls.md` (ligne 195, test de mots-clés ligne 368, qui exige `check-jira-key`) est réécrite : le script exempte la branche (#238) ; le mot-clé reste présent et le test ajoute `#238` et « exempt ».

### D5. Forme des deltas de spec

L'exigence « Limite du contrôle de clé Jira dite sous le module jira » est REMOVED, non MODIFIED : un MODIFIED garde son en-tête, qui deviendrait faux (« Limite… dite »), et son scénario « Avec jira » exige la phrase que l'on retire. Les comportements nouveaux sont deux exigences ADDED (une par comportement, moins de 500 caractères) ; l'exigence d'alignement entre `ci.yml` et le script de la première version du changement disparaît avec la condition de `ci.yml` (D2). Deux exigences qui citent la limite sont MODIFIED avec tous leurs scénarios : « Titre de la PR de mise à jour accepté par le contrôle » (la fin « Avec `jira`, le contrôle de clé Jira la refuse : hors périmètre » devient fausse ; un scénario avec `jira` s'ajoute) et « Périmètre de l'exception » : sa phrase des instantanés citait la phrase Jira, et son scénario « Instantanés » est réécrit, sans renvoi à une tâche (celui d'avant renvoyait à la tâche 4.1 de #233), par une liste de fichiers stable : `scripts/check-jira-key.mjs` et `docs/jira.md`, les lignes de la phrase retirée ; `ci.yml` et les `Jenkinsfile` ne changent pas. `jira-module`, « Contrôle de la clé Jira » : MODIFIED, les cinq scénarios gardés tels quels, trois ajoutés (PR de mise à jour dans les deux modes, autre branche sans clé, exemptions documentées) ; la description reste sous 500 caractères.

### D6. Instantanés

Attendus (à vérifier par `git diff --stat tests/snapshots/` après `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs`, hors CI, et comparaison ligne à ligne avec le précédent) :

| Fichier généré | Instantanés | Nombre |
|---|---|---|
| `scripts/check-jira-key.mjs`, `docs/jira.md` | `jira`, `jira-source`, `full`, `full-en`, `full-public`, `full-legacy`, `gitlab-sonar-jira`, `gitlab-sonar-server` | 8 |
| `docs/workflow.md` (ligne retirée) | `jira`, `full`, `full-en`, `full-public`, `full-legacy` | 5 |
| `traceability-checker.md` (ligne retirée) | `full-legacy` | 1 |
| `pr-readiness-review/SKILL.md` (ligne retirée) | `full`, `full-en`, `full-public` | 3 |

`ci.yml` et `Jenkinsfile` : aucun instantané ne change (D2). `jira-source` : `docs/workflow.md` ne change pas (la phrase n'y existait pas). Tout autre fichier ou ligne qui bouge est une erreur. Un instantané qui contient `jira` mais n'est pas dans la liste est à expliquer avant d'être accepté.

### D7. Ce qui ne change pas, projets déjà générés

`ci.yml`, `check-pr-title.mjs`, le `Jenkinsfile`, `project-status.yml` (la branche n'a pas de numéro d'issue : « aucun statut à poser », inchangé), le modèle de PR, les copies de ce dépôt (gouvernance, phase 5 après la release), la table `PROFILES`, les hooks. Projets déjà générés avec `jira` : leur `check-jira-key.mjs` se met à jour à la phase 5 suivante (fusion à trois voies) ; un fichier en `keep` garde l'ancienne exemption et la PR de mise à jour reste refusée jusqu'à la fusion du script. Le conflit possible est limité à la ligne d'exemption et au commentaire qui la précède.

## Risques

- **Contournement par le nom de branche** : toute branche `chore/update-bootstrap-…` échappe au contrôle de clé ; même nature que les exemptions `dependabot/` et `release-please--`, sans vérification du titre. Accepté, dit dans `docs/jira.md`.
- **Relecture en `jira-source`** : `pr-readiness-review` et `traceability-checker` y signalent la branche de mise à jour (aucune puce d'exception en `jira-source`) ; seul le contrôle de clé l'exempte. Hors périmètre, dit dans la PR.
- **Instantanés** : des empreintes partagées peuvent masquer ou simuler un changement ; le contrôle est la comparaison ligne à ligne (D6).
- **Test de `ci.yml`** : il verrouille l'absence de condition de branche ; ajouter plus tard une condition (par exemple pour une autre exemption) oblige à le mettre à jour (voulu).
