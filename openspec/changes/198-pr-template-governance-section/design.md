## Contexte

Lu pour ce changement : l'issue #198, ARCH-020 (décision 5 et section « Do »), ARCH-022 (cité), la spec `profile-skills` (exigences « Trace d'origine exigée dans la PR », « Trace groupée de .bootstrap/base/ », « Projets sans agent-profiles inchangés »), les modèles `github/templates{,.en}/.github/pull_request_template.md`, la puce « Origine des fichiers de gouvernance » de `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md` (ligne 45), `tests/scaffold.test.mjs` (lignes 3221-3252, tests de `pr-readiness-review`), `references/pitfalls.md` (ligne 194, puce de #199), la liste de `tests/snapshots/`, `.bootstrap/manifest.json` (entrée de `.github/pull_request_template.md`), le groupe 8 du changement archivé `213-push-launched-by-user`.

Source du texte : ARCH-020 décision 5 fixe la règle (une trace d'origine admise pour chaque fichier de gouvernance modifié) ; sa section « Do » donne la liste et l'ordre des origines ; `pr-readiness-review` en donne la formulation exacte, que le modèle de PR copie. Ce document ne restate pas l'ADR.

## Décisions

### D1. Texte des deux modèles

Le bloc se place entre la ligne `<!-- Ce qui change. -->` et le `## Checklist`. La ligne vide qui précède le titre est la première ligne du bloc, comme pour le bloc `archgate` : sans `agent-profiles`, le fichier reste identique octet pour octet (la ligne vide d'avant `## Checklist` reste hors du bloc).

Français :

```
## Résumé
<!-- Ce qui change. -->
@@module:agent-profiles

## Fichiers de gouvernance modifiés et origine
<!-- Une ligne par fichier : `chemin` : origine. Origines admises : proposition appliquée par l'utilisateur, phase 5 du plugin, session sans agent principal, `openspec update`, écriture d'Archgate, PR Dependabot ou PR de release-please. « aucun » si la branche n'en modifie pas. Proposition : patch `.proposals/<nom>.patch`. -->
@@end

## Checklist
```

Anglais :

```
## Summary
<!-- What changes. -->
@@module:agent-profiles

## Modified governance files and origin
<!-- One line per file: `path`: origin. Admitted origins: proposal applied by the user, plugin phase 5, session without a main agent, `openspec update`, an Archgate write, Dependabot PR or release-please PR. "none" if the branch changes none. Proposal: patch `.proposals/<name>.patch`. -->
@@end

## Checklist
```

Le bloc est indépendant de `issue-source` / `jira-source` : le skill existe avec `github`, quel que soit le mode. Les listes sont celles de la puce d'origine du skill, recopiées. La parenthèse « (patch `.proposals/<nom>.patch`) » de l'issue ne peut pas rester dans la liste (parité stricte) : elle devient la phrase finale « Proposition : patch `.proposals/<nom>.patch`. » (« Proposal: patch `.proposals/<name>.patch`. »), placée après la phrase « aucun », donc hors de la liste extraite, hors parité et non verrouillée par le test. Le titre anglais est un choix du changement.

### D2. Test de parité (égalité de deux listes extraites)

Dans `tests/scaffold.test.mjs`, à côté des tests de `pr-readiness-review` (lignes 3227-3244), pour chaque langue, avec les modules `[...full, "dependabot"]` :

- côté skill : la puce d'origine (ligne qui commence par « - Origine des fichiers de gouvernance » / « - Origin of governance files », déjà utilisée par le test existant) ; la liste est comprise entre « une origine admise : » (« an admitted origin: ») et « . Sans trace » (« . Without a trace ») ;
- côté modèle de PR : la liste est comprise entre « Origines admises : » (« Admitted origins: ») et « . « aucun » » (`. "none"`), dans le commentaire de la section ;
- chaque extraction échoue si l'un de ses deux marqueurs est absent ou apparaît plus d'une fois ;
- assertions : les deux listes sont non vides, strictement égales, et chacune satisfait les sept expressions de `PR[lang].origins` (lignes 3223-3224), réutilisées sans les modifier (elles ne contrôlent pas l'ordre ; l'égalité le fait).

Contrôles du test par mutation (sur des copies du texte généré, jamais sur les fichiers) : le test de parité échoue avec une origine ajoutée en tête de la liste du modèle de PR, avec une origine ajoutée en queue, avec la première origine retirée de la liste du skill, et avec deux origines permutées dans l'un des deux textes. Reformuler la puce du skill ou le commentaire du modèle casse le test : voulu, comme pour la puce « Fichiers de gouvernance » (#199).

Le texte de la section seule, du titre au prochain `## ` (« Checklist »), est isolé avant les assertions sur « aucun » / « none », sur « Une ligne par fichier » / « One line per file » et sur l'absence de ligne de tableau : le modèle contient déjà « aucun » (« none ») dans la section ADR.

### D3. Présence et absence

Quatre générations par langue, lues sur `.github/pull_request_template.md` :

| Modules | Section |
|---|---|
| `github`, `agent-profiles` | présente, entre « Résumé » (« Summary ») et « Checklist », commentaire avec « aucun » (« none »), sans ligne de tableau (`\|`) |
| `github` seul (avec les modules du test de la matrice `github`) | absente (aucun titre de la section, aucun `@@`) |
| `github`, `agent-profiles`, `jira` en mode `jira` | présente (indépendante de `issue-source` / `jira-source`) |
| `github`, `agent-profiles` sans `archgate`, `arc42`, `openspec` | présente, `## Checklist` à sa place |

La mise en forme (liste, pas tableau) est vérifiée par l'absence de ligne de tableau dans la section et la présence de « Une ligne par fichier » (« One line per file »).

### D4. Instantanés

Les instantanés sont des empreintes. Cinq contiennent à la fois `.github/pull_request_template.md` et `.claude/skills/pr-readiness-review/SKILL.md` (recherche dans `tests/snapshots/`) : `advisor-on`, `agent-profiles-optional`, `full`, `full-en`, `full-public`. Seule leur ligne `.github/pull_request_template.md` change. `advisor`, `agent-profiles` et `agent-profiles-main` ont `agent-profiles` sans `github` : inchangés. `full-legacy` (agents historiques, sans `agent-profiles`), `jenkins-cli-local`, `github`, `default*`, `dependabot`, `jira*`, `projects`, `release`, `sonar*`, `jenkins` : inchangés. Deux hachages communs pourraient faire croire à un changement : `jenkins-cli-local` partage l'empreinte du modèle de PR avec `advisor-on` et `agent-profiles-optional`, `full-legacy` avec `full` et `full-public` ; après régénération, les deux premiers et `full-legacy` gardent l'ancienne valeur, les autres prennent la nouvelle (deux empreintes en français, une en anglais pour `full-en`).

### D5. `pitfalls.md`

La puce de #199 (section « Les profils absorbent les agents historiques », ligne 194, repérée par « (#199, ARCH-022) ») reçoit une phrase : « La liste des origines du modèle de PR (#198) est celle de la puce d'origine de `pr-readiness-review` : même texte, même ordre, liée par un test ; reformuler l'une casse le test, voulu. Un projet déjà généré garde l'ancien modèle de PR jusqu'à la phase 5 (`kept` avec `keep`, `conflicts` si la copie a divergé du modèle). » Aucun test ne lit aujourd'hui cette puce : un test de mots-clés est ajouté sur le modèle du test de la puce (#205), qui cherche la puce par `(#205)` puis ses mots (`tests/scaffold.test.mjs`, ~ligne 3215). Mots cherchés : `#199`, `ARCH-022`, `#198`, `modèle de PR`, `liée par un test`, `casse le test`, `phase 5`, `kept`, `conflicts`. Aucun mot déjà présent dans la puce n'est retiré.

### D6. Ce qui ne change pas

Le skill `pr-readiness-review` (texte et tests existants), la spec « Trace d'origine exigée dans la PR », `docs/workflow.md`, la copie du dépôt `.github/pull_request_template.md` (fichier de gouvernance : phase 5 après la release, tâche 7.1).

## Risques

- Un projet déjà généré garde son modèle de PR tant que ce fichier est en `keep` ou en conflit : rapports `kept` et `conflicts` de `--update`. Une section ajoutée à la main (#190, #193) peut entrer en conflit à trois voies.
- Le modèle de PR de ce dépôt a divergé du modèle du plugin (mentions de `tests/state.test.mjs` et de la matrice, case sur les noms de projet extérieur) ; son manifeste le classe `adopted`. Un conflit à trois voies en phase 5 est probable : la base a `<!-- Ce qui change. -->`, la copie `<!-- Ce qui change et pourquoi. -->` (ligne 12), et le nouveau bloc s'insère juste après cette ligne.
  - Résolution attendue : garder « Ce qui change et pourquoi. » et ajouter la section du modèle telle quelle (bloc de D1, sans les marqueurs `@@`), entre « Résumé » et « Checklist ».
  - Qui la fait : `developer` ne peut pas écrire `.github/` ; la résolution est faite par l'utilisateur, ou par un patch `.proposals/<nom>.patch` écrit par `developer` et appliqué par l'utilisateur (ARCH-020, décisions 2 et 3). Si le fichier est fusionné à la main, `--update --adopt` réancre la base (`references/versioning.md`).
  - Origine à tracer dans la PR de phase 5 : « phase 5 » pour le fichier généré ; pour la résolution, « proposition appliquée par l'utilisateur » (patch) ou « session sans agent principal » selon la voie réellement suivie.
- Une consigne de gabarit n'est pas un garde-fou : seule la relecture par `pr-readiness-review` rend le maillon « manquant ».
- Le test de parité dépend des marqueurs « une origine admise : » et « . Sans trace » du skill : le reformuler oblige à mettre à jour le test (voulu).
