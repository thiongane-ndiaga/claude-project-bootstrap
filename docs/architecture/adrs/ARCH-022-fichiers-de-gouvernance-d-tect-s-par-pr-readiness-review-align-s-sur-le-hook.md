---
id: ARCH-022
title: Fichiers de gouvernance détectés par pr-readiness-review alignés sur le hook
domain: architecture
rules: false
files: ["skills/project-bootstrap/assets/modules/agent-profiles/**", "tests/scaffold.test.mjs"]
---

# Fichiers de gouvernance détectés par pr-readiness-review alignés sur le hook

## Statut

Accepté. Étend le périmètre de la décision 5 d'ARCH-020, sans l'amender ; l'exclusion déclarée de `.git/` est propre à cet ADR. Cite ARCH-021 sans le modifier.

## Context

Issue #199.

Trois listes de chemins de gouvernance coexistent avec `agent-profiles` :

| Liste | Où | Entrées | Décidée par |
|---|---|---|---|
| `developer.writeExcept` | table `PROFILES` de `profile-guard.mjs` (modèles français et anglais), reprise par la ligne `developer` de `docs/workflow.md` et par le contexte d'ARCH-020 | 17 | ARCH-011, ARCH-014 (décision 4) |
| `GOVERNANCE` | constante du même hook, hors de `PROFILES` | 12, égales à la décision 1 d'ARCH-020 | ARCH-021 (décisions 1 et 2) |
| puce « Fichiers de gouvernance » | modèle de `pr-readiness-review` (français et anglais) | les 12 de la décision 1, plus `.proposals/` | ARCH-020 (décision 5) |

La différence entre `writeExcept` et la liste détectée vaut `.bootstrap/`, `.git/`, `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/` (soustraction des deux listes ; c'est aussi ce que vérifie, côté hook, la vérification « writeExcept privée de la liste vaut exactement … » de `profile-guard.test.mjs`). Écarts voulus : `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/` ont un rédacteur ou passent par l'archivage (ARCH-020, décision 7, et exigence « Fichiers exclus de la détection » de la spec `profile-skills`) ; `.git/` est le dépôt lui-même, à la racine de la copie de travail (documentation de git, `gitrepository-layout`), et non un fichier suivi : il n'apparaît pas dans `git diff --name-only`, mais la puce ne le dit pas. Seul `.bootstrap/` est un vrai écart : interdit à `developer`, rangé par ARCH-020 parmi les chemins protégés (« le manifeste et les bases de fusion », ARCH-006), il n'est ni dans la décision 1 ni dans la puce.

Faits établis sur `.bootstrap/` :

- fichiers suivis de ce dépôt (`git ls-files .bootstrap`) : `manifest.json`, `checks.json`, `run-checks.mjs` et 57 fichiers sous `base/` ;
- `run-checks.mjs` exécute les commandes de `checks.json` ; la CI le lance (`.github/workflows/ci.yml`, étape des contrôles et calcul des systèmes par `--print-os`), le contrôle qualité local et le `pre-push` aussi (`docs/workflow.md`, section des contrôles). Modifier ces deux fichiers change du code exécuté en CI, comme `.github/workflows/` ;
- `checks.json` est `owned` : il appartient au projet après la première génération (`references/versioning.md`, entrées `owned`) ; il n'est donc pas « écrit par le script de mise à jour » ;
- le manifeste se répare à la main (`references/versioning.md`, retrait de `keep` et `baseInvalid`) : dans la PR #193, `.bootstrap/manifest.json` a été modifié par une proposition appliquée, puis par la phase 5 ; dans la PR #190, la phase 5 a écrit le manifeste et les bases. Les deux PR ont tracé ces fichiers alors que le skill ne l'exigeait pas.

Contraintes lues :

- ARCH-021 (Do) : `GOVERNANCE` reste égale à la décision 1 d'ARCH-020 et change dans la même PR qu'elle. Son contexte range `.bootstrap/` parmi les chemins de `writeExcept` hors de la décision 1 et dit : « Y proposer un patch sous `.proposals/` serait faux. » ; la spec `agent-profiles` garde le message générique pour `rm .bootstrap/x` lancé par `project-lead`. Ajouter `.bootstrap/` à la décision 1 rouvrirait donc ARCH-021, le hook, la spec et ce test. Le fait observé nuance ce contexte sans changer le message du hook : dans la PR #193, `.bootstrap/manifest.json` a été réparé par une proposition appliquée. Cet ADR applique ce passage au manifeste et aux bases, écrits par la phase 5 : une proposition n'y sert qu'à une réparation selon `versioning.md`. `checks.json`, contenu du projet (`owned`) interdit à `developer`, s'édite comme un fichier de la décision 1 : par proposition ou dans une session sans agent principal (décision 2). Le message du hook reste générique pour `.bootstrap/` (voir les risques).
- Spec `profile-skills`, exigence « Trace d'origine exigée dans la PR » : sept origines admises, ni plus ni moins (scénario « Origines admises »).
- `scaffold.mjs`, fonction `applyParams` : un modèle ne reçoit que des paramètres `{{NOM}}` (majuscules, chiffres et `_`) tirés de la configuration ; aucun modèle n'est calculé à partir d'un autre.
- Le skill est du texte lu par un agent : il ne peut pas importer la liste du hook.

Options comparées (skill `adr-options-comparison`, rapport d'`architect` à consigner dans l'issue #199) :

| Critère | (A) `.bootstrap/` détecté, test d'alignement | (B) `.bootstrap/` exclu et motivé | (C) liste du skill générée depuis le hook | (D) ne rien décider |
|---|---|---|---|---|
| Écart `.bootstrap/` | fermé : tracé | fermé par une exclusion écrite | fermé | ouvert |
| `checks.json`, `run-checks.mjs` (exécutés en CI) | visibles à la revue | invisibles ; motif faux pour `checks.json` (`owned`) | visibles | invisibles |
| Dérive future du hook | un test échoue | aucune garde | impossible par construction pour le texte généré | aucune garde |
| Accord avec ARCH-020 et ARCH-021 | étend le périmètre de la décision 5 ; décision 1 et `GOVERNANCE` inchangées | complète la décision 7 | nouveau mécanisme du générateur (ARCH-010) ; listes d'exclusions toujours nécessaires | contredit le tableau d'ARCH-020 |
| Coût | une phrase par langue, un test du module, `GOV` de `scaffold.test.mjs` | une phrase par langue | paramètre calculé, rendu de liste en prose dans deux langues, tests du hook qui lisent le modèle à revoir | nul |
| Faux positifs | PR de phase 5 : jusqu'à 60 fichiers de plus (ce dépôt) à tracer, réduits par la trace groupée de `base/` | aucun | comme A | aucun |
| Réversibilité | bonne : retirer une entrée et une exclusion | bonne | faible : mécanisme à démonter | — |

(B) laisse sans trace des fichiers exécutés en CI et repose sur un motif faux pour `checks.json`. (C) coûte un mécanisme du générateur pour une liste de 17 entrées, et ne suit pas un hook en `keep`. (D) garde l'écart que les PR #190 et #193 ont compensé à la main. (A) est retenue.

## Decision

1. **Détection** : `pr-readiness-review` relève aussi les fichiers de `.bootstrap/`. La décision 1 d'ARCH-020 et `GOVERNANCE` (ARCH-021) ne changent pas.
2. **Voies et origines** : `manifest.json`, `run-checks.mjs` et `base/` s'écrivent par la phase 5 ; une proposition n'y sert qu'à une réparation selon `versioning.md`. `checks.json` (`owned`) s'édite par proposition (ARCH-020, décisions 2 et 3) ou dans une session sans agent principal. Origines attendues : phase 5, proposition appliquée, session sans agent principal ; les sept origines admises ne changent pas.
3. **Trace groupée** : une trace unique couvre `.bootstrap/base/` seulement si `git log main..HEAD -- .bootstrap/base/` ne liste que les commits que la PR attribue à la phase 5 et si `manifest.json` change dans la branche, tracé seul ; sinon chaque base est tracée. Cette décision peut être refusée seule ; sans elle, chaque fichier de `.bootstrap/` est tracé un par un.
4. **Exclusions** : la puce nomme `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/` (ARCH-020, décision 7) et `.git/` (absent de `git diff --name-only`, exclusion propre à cet ADR) ; aucune autre entrée de `writeExcept`.
5. **Test** : `developer.writeExcept` est la référence, recopiée sans génération. Un test du module lit `writeExcept` de chaque hook et la puce du modèle de même langue, coupée en partie relevée et phrase d'exclusion ; jetons entre accents graves, sans casse : chaque entrée de `writeExcept` est dans exactement une partie ; chaque jeton de chemin de la partie relevée (sans blanc ni `…`, ne commençant pas par `skills/`), sauf `.proposals/`, est dans `writeExcept`.
6. **Étend** le périmètre de la décision 5 d'ARCH-020, sans l'amender.

## Do's and Don'ts

### Do

- Citer `.bootstrap/` dans la partie relevée de la puce, en français et en anglais, avec les dossiers déjà cités.
- Citer `.git/` dans la phrase d'exclusion avec sa raison : absent de `git diff --name-only`.
- Accepter une ligne unique « `.bootstrap/base/` : phase 5 » seulement après avoir lancé `git log main..HEAD -- .bootstrap/base/` et constaté que seuls les commits attribués à la phase 5 y figurent et que `manifest.json` change dans la branche.
- Faire éditer `.bootstrap/checks.json` par une proposition appliquée ou dans une session sans agent principal, comme un fichier de la décision 1 d'ARCH-020.
- Ajouter une entrée à `developer.writeExcept` dans la même PR que son report dans la puce ou dans la phrase d'exclusion.
- Placer le test d'alignement dans `assets/modules/agent-profiles/tests/profile-guard.test.mjs`, à côté de la vérification d'ARCH-021 qui lit déjà `writeExcept`.
- Ajouter `.bootstrap/` au tableau `GOV` de `tests/scaffold.test.mjs` et `.git/` à l'expression des exclusions.

### Don't

- Ne pas ajouter `.bootstrap/` à la décision 1 d'ARCH-020 ni à `GOVERNANCE`.
- Ne pas ajouter d'origine admise pour `.bootstrap/`.
- Ne pas grouper la trace de `manifest.json`, `checks.json` ou `run-checks.mjs` avec celle des bases.
- Ne pas vérifier l'alignement par sous-chaîne : `skills/…/templates/docs/workflow.md` n'est pas `docs/workflow.md`.
- Ne pas faire calculer la puce du skill par `scaffold.mjs`.

## Consequences

### Positive

- **Écart fermé** : une modification de `checks.json` ou de `run-checks.mjs`, exécutés en CI, demande une trace, comme `.github/workflows/`.
- **Pratique alignée** : les traces des PR #190 et #193 deviennent la règle et non une prudence.
- **Dérive détectée dans les deux sens** : une entrée de `writeExcept` sans report dans le skill, ou un chemin relevé par le skill absent de `writeExcept` (hors `.proposals/`), fait échouer les tests du module.
- **ARCH-021 intact** : `GOVERNANCE`, le message de refus et la spec du hook ne changent pas.
- **`.git/` explicite** : la puce dit pourquoi il n'est pas relevé.

### Negative

- **PR de mise à jour plus longues** : chaque phase 5 relève le manifeste et les bases ; la trace groupée de `base/` limite le tableau à quelques lignes.
- **Quatre copies** restent à tenir : `writeExcept`, `GOVERNANCE`, la puce (deux langues) et `GOV` de `scaffold.test.mjs`, plus les exigences de la spec `profile-skills`.
- **Test lié au texte** : il dépend des marqueurs « Exclus : » et « Excluded: » de la puce ; une reformulation le casse.
- **Copie du dépôt** : `.claude/skills/pr-readiness-review/SKILL.md` de ce dépôt est un fichier de gouvernance ; elle change par la phase 5 ou par une proposition, avec sa trace.

### Risks

- **Jeton de chemin mal reconnu** : le sens inverse du test repose sur une définition du jeton de chemin (sans blanc ni `…`, hors `skills/`) ; un chemin écrit autrement dans la puce échappe à la vérification. `GOV` de `scaffold.test.mjs` vérifie la présence des entrées, pas l'exhaustivité. Mitigation : relecture de la puce par `qa-engineer` à chaque modification.
- **Base modifiée à la main dans un commit de phase 5** : la condition de la décision 3 voit les commits, pas leur contenu ; une retouche mêlée au commit de la mise à jour passe sous la ligne groupée. Mitigation partielle : `--update` ne signale `baseInvalid` qu'à la mise à jour suivante, et seulement si le fichier est modifié et son modèle changé ; relecture du diff de la phase 5 par l'utilisateur (ARCH-020, décision 6). La décision 3 peut être refusée seule.
- **Message générique pour `.bootstrap/`, maintenu à dessein** : `rm .bootstrap/x` refusé à `project-lead` reçoit l'invitation à déléguer à `developer` ou à l'utilisateur (ARCH-021, spec `agent-profiles`), alors que `developer` n'écrit `.bootstrap/` qu'en phase 5. Mitigation : voies de la décision 2 dans `project-lead.md` par le changement OpenSpec ; trace exigée à la revue de PR.
- **Projets générés** : `keep` sur `pr-readiness-review` garde l'ancienne puce. Mitigation : rapport `kept` de la phase 5 (ARCH-006, ARCH-014).

## Compliance and Enforcement

- Tests du module (`profile-guard.test.mjs`), français et anglais : partition de `developer.writeExcept` entre partie relevée et exclusions de la puce ; chaque jeton de chemin de la partie relevée, sauf `.proposals/`, dans `writeExcept`.
- Tests de génération (`tests/scaffold.test.mjs`) : `.bootstrap/` dans `GOV`, `.git/` dans les exclusions, condition de la trace groupée de `.bootstrap/base/` (`git log main..HEAD -- .bootstrap/base/`, `manifest.json` tracé seul) ; instantanés de la matrice.
- Relecture de l'ADR et du changement par `qa-engineer`. Pas de règle Archgate : le sujet est du contenu de modèles.

Le changement OpenSpec `199-…` traite : la spec `profile-skills` (exigences « Fichiers de gouvernance relevés par pr-readiness-review », « Fichiers exclus de la détection », « Trace d'origine exigée dans la PR » pour la trace groupée) ; les modèles français et anglais de `pr-readiness-review` et, pour les voies de la décision 2, de `project-lead.md` ; les deux tests ; la copie du dépôt par la phase 5 ou une proposition.

À l'acceptation d'ARCH-022, `architect` ajoute une ligne de renvoi à ARCH-022 dans le statut d'ARCH-020, complété et non amendé ; après l'archivage du changement, il met à jour arc42 par le skill `arc42-update`.

## References

- Issue #199 ; PR #190 et #193 (traces de `.bootstrap/`)
- [ARCH-020](./ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md) (complété) ; [ARCH-021](./ARCH-021-message-de-refus-du-shell-pour-un-chemin-de-gouvernance.md), [ARCH-011](./ARCH-011-profils-d-agents-bornes-par-un-hook-unique.md), [ARCH-014](./ARCH-014-profils-optionnels-choisis-par-la-cle-profiles.md), [ARCH-006](./ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md), [ARCH-010](./ARCH-010-modules-auto-decrits.md) (cités, non modifiés)
- Spec `openspec/specs/profile-skills/spec.md` ; spec `openspec/specs/agent-profiles/spec.md`
- `skills/project-bootstrap/assets/modules/agent-profiles/templates{,.en}/.claude/hooks/profile-guard.mjs`, `…/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md`, `…/agent-profiles/tests/profile-guard.test.mjs`, `tests/scaffold.test.mjs`, `skills/project-bootstrap/scripts/scaffold.mjs` (`applyParams`), `skills/project-bootstrap/references/versioning.md`, `.github/workflows/ci.yml`, `docs/workflow.md`
- https://git-scm.com/docs/gitrepository-layout (consultée le 2026-12-02)
