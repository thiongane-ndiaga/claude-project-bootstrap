## Contexte

Lu pour ce changement : les deux brouillons d'issue (`.proposals/issue-arch005-update-title-body.md`, `.proposals/issue-arch005-templates-body.md`), l'ARCH-005 de ce dépôt tel que modifié par cette PR (commit `8de0c6d` : ligne 28 corrigée, ligne 73 ajoutée, ligne « Squash » alignée sur la base), les modèles `archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-…md` (ligne 55, bloc `@@module:github` puis `@@module:issue-source`, lignes 53 à 57), les modèles `pr-readiness-review/SKILL.md` fr et en (ligne 33), la spec `update-pr-exception` (lignes 62 à 70, 111, 118, 128 à 152), `tests/scaffold.test.mjs` (lignes 206 à 370), la spec `generated-files-update` (lignes 41 à 81), `.bootstrap/manifest.json` et `.bootstrap/base/…/ARCH-005-…md.base`, arc42 §8 (lignes 81 et 86).

ADR : **ARCH-005** gouverne l'exception de la PR de mise à jour ; ce changement l'applique aux modèles et ne l'amende pas. Pas de nouvel ADR : aucune technologie, aucun format ni contrainte transverse nouveaux.

## Décisions

### D1. Texte des deux modèles

Le texte français est celui de la ligne 28 de l'ARCH-005 de ce dépôt, mot pour mot. Seule l'insertion suivante sépare la ligne 55 du modèle d'avant : après le titre `` `chore: update project-bootstrap to <version>` ``, la formule ``suivi de `(#N, …)` quand la version livre des issues du dépôt`` (sans virgule avant « suivi » ; la virgule d'après est déjà celle de « …, phase 5 du skill »). Résultat attendu, ligne 55 du modèle français :

```
- **Exception** : les PR de mise à jour du plugin (branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, phase 5 du skill `project-bootstrap`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue propre ni `Closes #N` : leur corps porte `Refs #N` pour chaque issue du dépôt qu'elles livrent.
```

Le texte exact fait foi dans la ligne 28 de l'ARCH-005 de ce dépôt, relue à l'implémentation (tâche 2.1) ; l'extrait ci-dessus ne remplace pas cette relecture. Les points load-bearing : le caractère `…` est U+2026 (jamais trois points), copié de la ligne 28 ou de `EXPECT.agent`, et la fin de la puce (`: leur corps porte `Refs #N` pour chaque issue du dépôt qu'elles livrent.`) ne change pas.

Texte anglais, même formule que `pr-readiness-review` en anglais (ligne 33 : « followed by `(#N, …)` when the version delivers issues of the repository ») :

```
- **Exception**: plugin update PRs (branch `chore/update-bootstrap-<version>`, title `chore: update project-bootstrap to <version>` followed by `(#N, …)` when the version delivers issues of the repository, phase 5 of the `project-bootstrap` skill) do not follow `<type>/<issue>-<slug>` and have neither an issue of their own nor `Closes #N`: their body carries `Refs #N` for each repository issue they deliver.
```

Le reste de la ligne ne change pas (la négation de `NEG`, « neither an issue of their own nor `Closes #N` », est gardée). La puce reste sous `@@module:issue-source` : les marqueurs `@@module` ne bougent pas, donc aucune variante `jira-source` ni `gitlab` ne la reçoit (spec « Périmètre de l'exception »).

### D2. Tests (TDD, avant les modèles)

`tests/scaffold.test.mjs`, bloc de #233 (lignes 206 à 370) :

- `EXPECT.arch5` (ligne 221) devient `["chore/update-bootstrap-<version>", "chore: update project-bootstrap to <version>", "(#N, …)", "project-bootstrap", "<type>/<issue>-<slug>", "Closes #N", "Refs #N"]` (sept éléments). `n = EXPECT[key].length` (ligne 314) suit seul : la parité fr/en (lignes 315 et 319) et les contrôles par mutation (ligne 353, dont la précondition est `parity(fr, en, n)`) exigent sept éléments. Sur les modèles d'avant, `extract` en rend six : ces contrôles échouent, ce qui prouve que le test mord. Les mutations restent valides : `spans[0]` et `spans[1]` (permutation) sont toujours la branche et le titre. Les sept éléments sont, dans l'ordre du texte français : la branche, le titre, `(#N, …)`, `project-bootstrap`, `<type>/<issue>-<slug>`, le `Closes #N` de « ni issue propre ni `Closes #N` », puis `Refs #N`.
- `COMMON` (ligne 217, cinq éléments cités par chaque fichier) et `NEG` (ligne 232, négation de `Closes #N`) ne changent pas : le suffixe n'en retire ni n'en déplace aucun, et `bulletLines` (ligne 238, repère `chore/update-bootstrap-`) trouve toujours une seule ligne.
- Nouveau contrôle de la condition (la liste d'éléments de code ne la voit pas : c'est du texte hors code) : constante `COND = { fr: "`(#N, …)` quand la version livre des issues du dépôt", en: "`(#N, …)` when the version delivers issues of the repository" }`, c'est-à-dire que la formule conditionnelle suit immédiatement `(#N, …)` dans la puce. Elle est vérifiée dans l'unique puce d'ARCH-005 avec `github` seul, avec `openspec` et avec `jira` (variantes `v.bare`, `v.plain`, `v.jira`), en français puis en anglais, comme `NEG` (ligne 281). Mutation sur une copie anglaise (jamais le fichier) : remplacer la formule par une forme inconditionnelle, la retirer, ou la séparer de `(#N, …)` par un autre mot fait échouer le contrôle, sur le modèle des lignes 344 à 349.

Un test permanent qui compare la puce française générée à la ligne 28 de l'ARCH-005 de ce dépôt n'est pas ajouté : l'ARCH-005 de ce dépôt est un fichier de gouvernance, adopté et libre d'évoluer ; lier le test du plugin à son texte le rendrait fragile. La reprise mot pour mot est une vérification d'implémentation (tâche 3.1), pas un comportement du plugin.

### D3. Instantanés

Les instantanés sont une empreinte sha256 par fichier généré (clé `docs/architecture/adrs/ARCH-005-…md`), d'où l'absence du texte dans `tests/snapshots/`. 15 instantanés contiennent la clé ARCH-005 ; 12 portent la puce (`github` en `issue-source`) et changent :

`advisor-on`, `agent-profiles-optional`, `default`, `default-cli-local`, `default-cli-user`, `default-en`, `default-stack`, `full`, `full-en`, `full-legacy`, `full-public`, `jenkins-cli-local`.

`gitlab-jenkins`, `gitlab-sonar-jira` et `jira-source` n'ont pas la puce et ne changent pas (à confirmer par la régénération). Contrôle après `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` (hors CI : le test refuse la mise à jour quand `CI` est défini) : `git diff --stat tests/snapshots/` liste exactement ces 12 fichiers, une insertion et une suppression chacun (la seule clé ARCH-005) ; tout autre fichier ou toute autre clé qui bouge est une erreur à expliquer avant d'accepter. Comme la valeur est une empreinte, la comparaison ligne à ligne n'apporte rien de plus : le décompte de lignes modifiées par fichier est le contrôle.

### D4. Exigences de la spec qui ne changent pas

- « Parité fr/en des éléments de l'exception » : son scénario « Éléments identiques » dit « les cinq éléments attendus », qui sont `COMMON` (inchangé) ; la parité de l'ordre complet est tenue par `EXPECT`. Aucun delta.
- « Périmètre de l'exception » : « les instantanés SHALL changer seulement dans les fichiers qui portent la puce » reste vrai (ARCH-005 la porte) ; son scénario « Instantanés » est borné à la régénération de #238. Aucun delta.
- « Un seul nom de branche de mise à jour », « Phase 5 du skill alignée » : inchangées.

### D5. Effet sur les projets déjà générés (ARCH-006)

Le modèle change, donc à la phase 5 suivante `--update` traite l'ARCH-005 de chaque projet avec `archgate` et `github` en `issue-source`, selon `generated-files-update` :

- fichier inchangé depuis la génération : remplacé par le nouveau modèle ;
- fichier modifié ailleurs que sur la puce (section ajoutée, par exemple) : fusion à trois voies sans conflit, listé dans `reconciled`, code de sortie 0 (scénario « Modifications éloignées ») ;
- fichier dont la puce a été réécrite autrement : conflit sur ces lignes, fichier intact, `conflicts`, code 3 ; `--adopt` le conserve tel quel et fait du nouveau modèle sa base (scénario « Adoption d'un conflit ») ;
- fichier dont la puce a été corrigée de la même façon, mot pour mot : la fusion donne le contenu actuel, le fichier n'est pas réécrit, il figure dans `identical` et sa base est mise à jour (scénario « Le projet contient déjà le changement du modèle »). C'est le cas de ce dépôt : `.bootstrap/manifest.json` porte pour l'ARCH-005 le statut `adopted` (le fichier diffère du modèle depuis les ajouts du dépôt, dont la ligne 73) et `.bootstrap/base/…/ARCH-005-…md.base` garde la puce d'avant à la ligne 27. Les lignes propres au dépôt (références, ligne 73) sont conservées.

La fusion propre de ce dépôt exige deux conditions, pas une :

1. le texte français du modèle est identique mot pour mot à la ligne 28 de l'ARCH-005 du dépôt (D1) : la correction de #246 et le nouveau modèle modifient alors la même ligne de la même façon ;
2. la ligne « Squash » de l'ARCH-005 du dépôt reste égale à celle de la base (`.bootstrap/base/…/ARCH-005-…md.base`, ligne 28, qui suit immédiatement la puce de mise à jour). Si elle changeait côté dépôt, deux lignes contiguës changeraient côté dépôt contre une seule côté modèle, et `git merge-file` donnerait un conflit. Elle est aujourd'hui égale à la base (ligne 29 de l'ADR du dépôt, même texte) : le déplacement de la précision sur la migration `0004-squash-title-only` vers « Compliance and Enforcement » (ligne 66, fait dans l'ADR par cette PR, commit `8de0c6d`) la garantit. Cette ligne ne doit donc plus être retouchée.

Deux détails du générateur, lus dans `scaffold.mjs` : la fusion ne s'applique que si `sha256(.base)` égale `before.generated` du manifeste (ligne 476), sinon le fichier va dans `baseInvalid` ; et la ligne 487 réécrit le statut du manifeste en `reconciled` même quand le fichier est `identical` (le statut `adopted` de ce dépôt devient donc `reconciled` après la mise à jour, sans effet sur le contenu).

Aucune migration ni changement du générateur : c'est le mécanisme ordinaire. Le fichier est de statut `adopted` dans le manifeste de ce dépôt, il ne passe pas par `keep`. La preuve de bout en bout est la tâche 2.3.

### D6. arc42

arc42 §8 ligne 81 dit que `docs/workflow.md`, ARCH-005, `traceability-checker.md` et `pr-readiness-review` générés « énoncent » le suffixe `(#N, …)` : exact pour ARCH-005 une fois les modèles alignés, donc aucune réécriture attendue de la ligne. Reste, pour `architect` (skill `arc42-update`, après le merge ou dans la PR, hors de ce changement) : confirmer que la phrase est exacte, et ajouter ce changement (issue #246, `246-arch005-template-title`) aux sources du paragraphe (ligne 86, qui cite 156, 233 et 238). Le brouillon d'issue parle de « corriger » la ligne : écart signalé dans la proposition (point ouvert 1).

## Risques

- **Texte français divergent d'un caractère** (espace, apostrophe, `…` remplacé par `...`) : conflit au prochain `--update` de ce dépôt. Parade : copie de la ligne 28, vérification de tâche 3.1 (recherche littérale, deux occurrences exactement).
- **Condition du suffixe perdue** : un modèle qui écrit le suffixe sans condition passe la liste d'éléments de code ; le contrôle `COND` (formule immédiatement après `(#N, …)`, avec `jira`) et sa mutation (D2) le rattrapent.
- **Conflit au `--update` de ce dépôt** : texte français différent d'un caractère, ou ligne « Squash » retouchée (D5) ; la tâche 2.3 le détecte avant la PR.
- **Instantanés** : une empreinte qui change dans un fichier autre qu'ARCH-005 masquerait une régression ; le contrôle est le décompte par fichier (D3).
- **Champ Decision plus long** : voir « Points ouverts » 3 de la proposition.
