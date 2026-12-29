Issue: #246
ADR: ARCH-005 (gouverne l'exception de la PR de mise à jour ; appliquée, non amendée : le changement aligne les modèles générés sur la puce déjà corrigée dans ce dépôt par #246, correction de forme sans changement de décision)

## Why

Le titre de la PR de mise à jour du plugin est `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt (`docs/workflow.md`, `pr-readiness-review`, spec `update-pr-exception` lignes 111 et 118). Les modèles de l'ARCH-005 généré (`archgate/templates{,.en}`, ligne 55) disent encore le titre nu : un projet bootstrappé garde la contradiction que #246 vient de supprimer dans l'ARCH-005 de ce dépôt, et la prochaine mise à jour du plugin ferait entrer en conflit la puce corrigée avec le modèle.

## Critères dérivés (décision du chef de projet)

L'issue #246 ne porte pas ces critères : ils sont tirés de la décision de livrer les modèles dans #246 (même issue, même PR), à partir du brouillon de la part « modèles » (`.proposals/issue-arch005-templates-body.md`, section « Critères d'acceptation », repris tels quels) :

- [ ] Les modèles français et anglais de l'ARCH-005 donnent le titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt. → exigence « Exception de la PR de mise à jour dans ARCH-005 », tâches 2.1, 2.2.
- [ ] Le texte français du modèle est identique mot pour mot à la puce de l'ARCH-005 de ce dépôt corrigée par #246. → design D1, tâches 2.1, 3.1.
- [ ] `openspec/specs/update-pr-exception/spec.md` est à jour (exigence et scénario à sept éléments de code). → delta MODIFIED de ce changement, appliqué à l'archivage (tâche 6.2).
- [ ] `tests/scaffold.test.mjs` (`EXPECT.arch5`) et les instantanés régénérés sont verts : `node .bootstrap/run-checks.mjs`. → tâches 1.1 à 1.3, 4.1, 5.1.
- [ ] arc42 §8 (ligne 81) est corrigé. → suivi d'`architect` (hors périmètre de ce changement, voir « Points ouverts » 1).
- [ ] Le changement OpenSpec est archivé dans la PR. → tâche 6.2.

Critères de l'issue #246 elle-même (corps de l'issue), repris tels quels, qui touchent ce changement :

- [ ] « Les deux modèles d'ARCH-005 sont soit alignés (par un changement OpenSpec, dans cette issue ou une autre nommée dans la PR), soit laissés tels quels par décision écrite. » → ce changement les aligne (décision du chef de projet : même issue, même PR).
- [ ] « `grep -rn "update project-bootstrap to" docs/` : chaque ligne qui donne la forme du titre de la PR de mise à jour dit la même chose. » → hors `docs/` de ce dépôt, tenu par le test de parité (tâche 1.1) ; les autres critères de #246 (ARCH-005 de ce dépôt, champ Decision de 2000 caractères, décision de fond, `quality-gate`) ne relèvent pas de ce changement.

## What Changes

Décisions actées (chef de projet) : type de commit `fix` ; le texte français du modèle reprend la ligne 28 de l'ARCH-005 de ce dépôt ; le texte anglais reprend la formule des modèles `pr-readiness-review` ; tests d'abord ; arc42 par `architect`.

- `archgate/templates/docs/architecture/adrs/ARCH-005-…md` (français) et `templates.en/…` (anglais), ligne 55, dans le bloc `@@module:github` / `@@module:issue-source` : la puce « Exception » de la PR de mise à jour dit que le titre `chore: update project-bootstrap to <version>` est suivi de `(#N, …)` quand la version livre des issues du dépôt. Aucune autre ligne ne change.
- Spec `update-pr-exception`, exigence « Exception de la PR de mise à jour dans ARCH-005 » : MODIFIED (le titre énoncé porte le suffixe conditionnel ; le scénario « ARCH-005 généré, français et anglais » passe de six à sept éléments de code ; un scénario dit la condition du suffixe ; le scénario « Sans Dependabot ni release-please » est gardé tel quel).
- `tests/scaffold.test.mjs` : `EXPECT.arch5` gagne `(#N, …)` en troisième position ; un contrôle de la condition du suffixe, avec sa mutation, s'ajoute.
- 12 instantanés de `tests/snapshots/` régénérés (une seule empreinte change dans chacun : celle du fichier ARCH-005).

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `update-pr-exception` : exigence « Exception de la PR de mise à jour dans ARCH-005 » MODIFIED (suffixe `(#N, …)` conditionnel dans la puce, sept éléments de code, scénario de la condition ; tous les scénarios d'avant gardés).

## Hors périmètre

- L'ARCH-005 de ce dépôt (`docs/architecture/adrs/…`) : modifié par cette PR même (commit `8de0c6d`) : puce « Exception » avec `(#N, …)`, ligne « Squash » alignée sur la base, nouveau paragraphe en « Compliance and Enforcement », ligne « References ». Ce changement OpenSpec ne le modifie pas et les tâches n'y touchent plus ; le déplacement de la clause de la migration `0004-squash-title-only` est expliqué au design D5.
- arc42 (§8 ligne 81 et suivantes) : écrit par `architect`, voir « Points ouverts » 1.
- Les autres modèles qui citent le titre (`docs/workflow.md`, `traceability-checker.md`, `pr-readiness-review`) : déjà conformes, inchangés ; les autres exigences de la spec (« Parité fr/en des éléments de l'exception », « Périmètre de l'exception ») : inchangées, raison dans le design D4.
- Le contrôle de forme du titre par `pr-readiness-review` et `check-pr-title.mjs` : inchangés.
- Les ARCH-005 de ce dépôt et des projets déjà générés au-delà de la mise à jour par fusion (ARCH-006) : aucune migration.

## Points ouverts

1. **arc42 §8 ligne 81 (à `architect`, après le merge ou dans la PR)** : la phrase dit que `docs/workflow.md`, ARCH-005, `traceability-checker.md` et `pr-readiness-review` générés « l'énoncent » ; elle devient exacte une fois les modèles alignés. Écart avec le brouillon de l'issue (« corrigé ») : aucune réécriture de la ligne n'est attendue, seulement sa vérification et l'ajout de ce changement aux sources du paragraphe (ligne 86, après `238-jira-update-exemption`). `architect` confirme.
2. ~~Numéro d'issue~~ **Fermé** (chef de projet) : même issue, même PR ; #246 sert aussi de support à la livraison des modèles. `Issue: #246`, identifiant `246-arch005-template-title`, aucun renommage.
3. **Champ Decision d'ARCH-005 généré** : #246 relève un champ de 1991 caractères pour l'ARCH-005 de ce dépôt et un plafond de 2000 du briefing `archgate review-context`, non documenté. Le texte français est imposé mot pour mot, donc le dépassement éventuel du modèle (variantes `full`, `full-en`) ne bloque pas ; `architect` le mesure (suivi du workflow de `tasks.md`) et tranche.
4. ~~Type de commit~~ **Fermé** : la PR prévue part de la branche `fix/246-arch005-update-title` (slug différent de celui du changement, même numéro d'issue) et porte le titre `fix(archgate): …` ; la description de PR le dit (tâche 6.1).

## Impact

`skills/project-bootstrap/assets/modules/archgate/templates{,.en}/docs/architecture/adrs/ARCH-005-…md`, `tests/scaffold.test.mjs`, 12 fichiers de `tests/snapshots/`, spec `update-pr-exception`. Projets déjà générés avec `archgate` et `github` en `issue-source` : leur ARCH-005 est mis à jour par fusion à trois voies à la phase 5 suivante (design D5). Aucun script du générateur, aucun hook, aucun `ci.yml`, aucune table `PROFILES`.
