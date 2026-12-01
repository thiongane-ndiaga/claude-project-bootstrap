# Design

## Context

Voir `proposal.md` (Why). Cadre : [ARCH-006](../../../docs/architecture/adrs/ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md) (base valide si son empreinte égale `generated`, fusion à trois voies, repli sur le conflit). Aucune décision d'architecture nouvelle : la spec décrit le comportement existant.

### Constats, vérifiés par lecture

- **Code** (`skills/project-bootstrap/scripts/scaffold.mjs`, boucle des sorties). L'ordre des règles pour un fichier existant est : identique au modèle (`identical`, base écrite, entrée `created`) ; resté tel que généré (`updated`) ; modèle inchangé depuis la base, soit `before.generated === generated` (`customized`, base réécrite si elle diffère) ; puis seulement le contrôle de la base (`baseInvalid` si l'empreinte de la base diffère de `before.generated`), la fusion, `--adopt`, enfin le conflit. `baseInvalid` n'est donc atteint que pour un fichier modifié dont le modèle a changé. Un fichier retiré de `keep` sans base reste en conflit même à modèle inchangé (la règle `customized` exige une base pour une entrée `kept`), sauf s'il égale le modèle (branche `identical`, évaluée avant tout).
- **Spec** : « Base absente » porte la condition, « Retrait de keep avec base altérée » la porte, « Base altérée » non. L'exigence « Repli » dit seulement « une base présente mais invalide SHALL être signalée », sans condition. La conception de #170 avait déjà assumé cet écart (« `baseInvalid` n'apparaît que si le modèle a changé »), sans corriger l'exigence. « Fichier retiré de keep réconcilié » dit « Sans base, le fichier est en conflit jusqu'à `--adopt` » : elle omet la sortie par l'identité au modèle. Trois de ses scénarios (« sans base », « avec base altérée », « sans base, modèle inchangé ») ne précisent pas que le contenu diffère du modèle : ils recouvriraient le cas `identical`.
- **arc42 §8** : l'issue cite les lignes 84 et 85 ; elles ne parlent pas de `baseInvalid`. Les passages visés sont les puces des lignes 98 et 99 environ. §5 (ligne ~146), §6 (ligne ~23) et §11 (ligne ~81) ont été lues : elles ne portent pas l'omission.
- **`SKILL.md`** (phase 5, étape 4, ligne ~128) : la clause `conflicts` dit déjà « dont le modèle a changé » pour les fichiers en conflit, mais « `baseInvalid` liste les bases altérées » n'a pas la condition, et « conflit jusqu'à `--adopt` » omet la sortie par l'identité.
- **`versioning.md`** : les lignes 20 (tableau, « modèle changé ») et 65 (« jusqu'à ce que le fichier redevienne identique ») portent la condition. Les lignes 22 (« sans base, conflit jusqu'à `--adopt` »), 26 (« sinon elle est ignorée et signalée (`baseInvalid`) ») et 31 (« reste en conflit … jusqu'à `--adopt` ») ne la portent pas. Ce fichier n'est vérifié par aucun test de contenu (`tests/` ne le cite que comme renvoi de l'audit) : relecture seulement.
- **ARCH-006** : la décision 1 (« Ignorée si son empreinte diffère de `generated` ») ne pose pas de signalement ; la décision 2 le conditionne (fichier modifié « dont le modèle a changé », « base absente ou invalide : conflit comme avant »). Seule la section « Suites » écrit sans condition « une base invalide est signalée sous `baseInvalid` ». arc42 §8 ligne 98 cite « décision 1 » pour `baseInvalid` : à rectifier par `architect`.
- **Écart spec/code** : aucun une fois la spec corrigée ; aucun défaut de code.
- **Tests** : `tests/scaffold.test.mjs` couvre « base altérée, modèle changé », « base absente » (lignes ~929 et ~934 : statut, `conflicts` et `baseInvalid` vérifiés, mais pas que le fichier reste intact, contrairement au contrôle ~938), « manifeste dérivé, modèle inchangé » après retrait de `keep` (`customized`, base réancrée, pas de `baseInvalid`) et « retrait de keep, sans base, modèle inchangé » (conflit, puis `--adopt`). Il ne couvre pas « base altérée, modèle inchangé » hors `keep`, ni « retrait de keep sans base, fichier identique au modèle ». La phase 5 de `SKILL.md` est déjà vérifiée par des expressions régulières (bloc « SKILL.md du plugin, phase 5 »).

## Goals / Non-Goals

**Goals:**
- Exigences et scénarios sans contradiction ni recouvrement, fidèles à `scaffold.mjs`, dans la spec, `SKILL.md`, `versioning.md` et arc42 §8.
- Noms des scénarios existants conservés (les 10 scénarios d'origine de « Fichier retiré de keep réconcilié » repris sous le même nom) ; texte de chaque exigence sous 500 caractères.

**Non-Goals:**
- Modifier le code du générateur, les modèles ou `audit.mjs`.
- Modifier ARCH-006 (voir ci-dessus : seule la section « Suites » porte l'omission ; ADR accepté).
- Décrire `--adopt` combiné à une base altérée (le fichier est alors aussi listé `baseInvalid` et consigné `adopted` : traité par « Adoption d'un conflit »).

## Decisions

1. **Poser la condition dans l'exigence, pas seulement dans le scénario.** « Fichier modifié et modèle changé » ouvre « Repli sur le comportement existant » ; `baseInvalid` n'est signalé qu'à cette condition. La phrase finale couvre le modèle inchangé (`customized`, base réécrite, sans signalement) avec la réserve « sauf fichier retiré de `keep` sans base », seul cas où un fichier modifié sans base à modèle inchangé reste en conflit.
2. **Garder le nom « Base altérée » et ajouter deux scénarios**, « Base altérée, modèle inchangé » et « Retrait de keep sans base, fichier identique au modèle » : un cas nommé par l'issue ou par le comportement ajouté à l'exigence doit avoir son scénario, donc son test. Ce sont des ajouts, pas des renommages.
3. **Élargir à « Fichier retiré de keep réconcilié »** (décision du chef de projet), avec des scénarios disjoints. Le texte devient : « Sans base, le fichier est en conflit, même à modèle inchangé, jusqu'à `--adopt` ou jusqu'à ce qu'il égale le modèle ». Le code classe un fichier égal au modèle `identical` avant toute autre règle : les WHEN de « Retrait de keep sans base », « Retrait de keep avec base altérée » et « Retrait de keep sans base, modèle inchangé » reçoivent « et son contenu diffère du modèle », leurs noms restent. Le scénario ajouté couvre le cas égal au modèle (`identical`, entrée du manifeste au statut `created`, base écrite).
4. **`SKILL.md` et `versioning.md` par `developer`**, comme documentation du plugin. `SKILL.md` : le contrôle de la phrase est écrit d'abord et doit échouer sur l'ancien texte. Comme la clause `conflicts` contient déjà « dont le modèle a changé », l'expression régulière est ancrée sur la clause de `baseInvalid`. `versioning.md` : relecture contre la spec archivée (aucun test de contenu existant). Contrainte de position pour `SKILL.md` : `compaction-persistence` exige `[STOP]` avant le caractère 3 000, « Reprise et journal des effets » avant 12 000 et « Demande l'accord avant chaque action globale ou GitHub » avant 15 000 (test « SKILL.md : [STOP] avant 3 000 caractères… »). Ces repères sont aux lignes 10 à 14, bien avant la phase 5 (ligne ~116) : l'édition d'une puce de la ligne ~128 ne les déplace pas. Ne rien ajouter avant la phase 5 et relancer ce test.
5. **arc42 §8 en place, après l'archivage** (hors des tâches cochables, comme l'archivage) : `architect` réécrit les deux puces sans changer le reste de la section, une fois la spec en vigueur à jour, et rectifie la citation de ARCH-006 (décisions 1 et 2).

## Risks / Trade-offs

- [ARCH-006 (Suites) garde l'omission] → ADR accepté, hors périmètre, issue de suivi à ouvrir si décidé ; la spec en vigueur, `versioning.md` et arc42 §8 font foi pour la condition.
- [Les tests ajoutés fixent un comportement déjà en place] → aucun risque de régression de code ; ils verrouillent la condition contre un futur réordonnancement des règles.
- [Scénario ajouté « fichier identique au modèle »] → retirable sans toucher au reste si la revue le refuse ; la clause de l'exigence resterait alors sans scénario propre.
- [`versioning.md` sans test de contenu] → les trois corrections reposent sur la relecture ; un défaut ne serait pas détecté par la CI.
