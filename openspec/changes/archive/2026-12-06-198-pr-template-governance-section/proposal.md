Issue: #198
ADR: ARCH-020 (décision 5, accepté : « Détection », `pr-readiness-review` exige dans la PR une trace d'origine admise ; la liste des origines vient de sa section « Do »), ARCH-022 (cité : périmètre de la détection, inchangé)

## Why

Avec `agent-profiles`, `pr-readiness-review` relève les fichiers de gouvernance modifiés par la branche et exige dans la PR une trace d'origine admise pour chacun (ARCH-020, décision 5) ; sans trace, le maillon est « manquant ». Le modèle de PR n'a aucune place pour cette trace : seules les sections Changement OpenSpec, ADR, Résumé et Checklist existent. Les PR #190 (tableau) et #193 (liste) ont ajouté la section à la main sous le titre « Fichiers de gouvernance modifiés et origine » : le format n'est pas stable, et un auteur qui suit le modèle oublie la trace, ce qui ne se voit qu'à la relecture.

## What Changes

- Modèles `github/templates/.github/pull_request_template.md` et `github/templates.en/.github/pull_request_template.md` : un bloc `@@module:agent-profiles` après « Résumé » (« Summary » en anglais) et avant « Checklist », qui porte la section « Fichiers de gouvernance modifiés et origine » (« Modified governance files and origin »).
- Format en liste, une ligne par fichier (`chemin` : origine), pas en tableau (lisible pour sept fichiers ou plus, cas de #190). Un commentaire HTML donne le format, les origines admises et « aucun » (« none ») quand la branche ne modifie aucun fichier de gouvernance.
- La liste des origines du commentaire est celle de la puce « Origine des fichiers de gouvernance » de `pr-readiness-review` de même langue : mot pour mot, dans le même ordre. Un test de génération extrait la liste du skill généré et celle du modèle de PR, et échoue si elles ne sont pas strictement égales (contrôlé par mutation : origine ajoutée, retirée ou permutée).
- Section présente avec `github` et `agent-profiles`, absente sinon (le skill n'existe que dans ce cas).
- Tests : `tests/scaffold.test.mjs` (présence en français et en anglais, absence sans `agent-profiles`, parité des origines) ; cinq instantanés de `tests/snapshots/` changent, sur la seule ligne `.github/pull_request_template.md`.
- `references/pitfalls.md` : une phrase dit que la liste du modèle de PR est liée au skill par un test, avec un test de mots-clés sur cette puce (aucun test ne la lit aujourd'hui).

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `profile-skills` : exigences ajoutées « Section de gouvernance du modèle de PR » et « Origines du modèle de PR alignées sur pr-readiness-review » (aucune exigence existante n'est modifiée : « Trace d'origine exigée dans la PR » et « Projets sans agent-profiles inchangés » restent vraies).

## Écarts avec la demande, l'issue et l'ADR (à signaler au chef de projet)

- Issue, piste : le commentaire proposé place « (patch `.proposals/<nom>.patch`) » dans la liste des origines. Le critère d'acceptation (« une seule liste, citée dans le même ordre ») prime et le test de parité exige l'égalité stricte avec la liste du skill : la parenthèse quitte la liste et devient une phrase finale du commentaire, « Proposition : patch `.proposals/<nom>.patch`. », hors parité et non verrouillée.
- Texte des origines : l'ADR les nomme dans sa section « Do » (« phase 5 », « session sans `mainAgent` », « PR release-please »), le skill les écrit autrement (« phase 5 du plugin », « session sans agent principal », « PR de release-please »). Le modèle de PR copie le texte du skill (critère : « reprend les origines admises de `pr-readiness-review` ») ; l'ADR n'est pas modifié.
- Titre anglais : l'issue ne donne que le titre français. « Modified governance files and origin » est un choix de ce changement.
- Critère 4 (« `.github/pull_request_template.md` du dépôt reçoit la section par la mise à jour ou par proposition de patch ») : cette copie est un fichier de gouvernance, non modifié par la PR ; elle arrive par la phase 5 après la release (tâche 7.1). La PR garde `Closes #198` (décision de niveau 3, précédents #199 et #213) : l'issue se ferme à la fusion bien que la copie du dépôt suive.
- Le manifeste de ce dépôt classe `.github/pull_request_template.md` en `adopted` (non `keep`) et la copie a divergé du modèle (`<!-- Ce qui change et pourquoi. -->` contre `<!-- Ce qui change. -->` dans la base, juste avant le nouveau bloc) : la phase 5 fait une fusion à trois voies, qui donnera probablement un conflit ; résolution attendue et voie de trace en tâche 7.1 et design (Risques). La PR cite la tâche 7.1 comme suivi visible du critère 4.

## Hors périmètre

- Tout code du générateur, les hooks, la table `PROFILES`, `GOVERNANCE`.
- Le skill `pr-readiness-review` (texte inchangé) : il est la source de la liste.
- Les ADR : ARCH-020 et ARCH-022 ne sont pas modifiés.
- La copie du dépôt `.github/pull_request_template.md` et `.bootstrap/base/` : fichiers de gouvernance, reçus par la phase 5 après la release, avec trace dans la PR.
- Une section analogue pour GitLab (pas de `pr-readiness-review` sans `github`) et pour les projets sans `agent-profiles`.
- arc42 : aucune section impactée (pas de décision d'architecture).

## Impact

Modèles `github/templates{,.en}/.github/pull_request_template.md`, `references/pitfalls.md`, `tests/scaffold.test.mjs`, cinq instantanés (`advisor-on`, `agent-profiles-optional`, `full`, `full-en`, `full-public`). Spec `profile-skills`. Aucun script du générateur, aucun hook.
