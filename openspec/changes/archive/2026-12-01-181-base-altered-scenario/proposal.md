Issue: #181
ADR: ARCH-006

## Why

Le scénario « Base altérée » de `generated-files-update` n'a pas la condition du scénario « Base absente » : `scaffold.mjs` ne rapporte `baseInvalid` que pour un fichier modifié dont le modèle a changé. Quand le modèle est inchangé, la règle `customized` s'applique avant le contrôle de la base : la base est réécrite, sans rien signaler. Le scénario « Retrait de keep avec base altérée » porte déjà la condition : la spec se contredit. L'exigence « Fichier retiré de keep réconcilié », `versioning.md`, `SKILL.md` et arc42 §8 disent aussi qu'un fichier sans base reste en conflit « jusqu'à `--adopt` », ou signalent `baseInvalid` sans condition, alors que le code sort aussi du conflit un fichier devenu identique au modèle. La revue de #177 a relevé ces écarts.

## What Changes

- Exigence « Repli sur le comportement existant » (MODIFIED) : condition « fichier modifié et modèle changé » posée avant le repli et `baseInvalid` ; modèle inchangé : `customized`, base réécrite, sans signalement (sauf fichier retiré de `keep` sans base).
- Scénario « Base altérée » (MODIFIED, nom conservé) : même condition que « Base absente » ; conflit, fichier intact, `baseInvalid`. Scénario ajouté : « Base altérée, modèle inchangé » (`customized`, base réécrite, ni `baseInvalid` ni `conflicts`).
- Exigence « Fichier retiré de keep réconcilié » (MODIFIED, ses 10 scénarios d'origine repris sous le même nom) : sans base, conflit jusqu'à `--adopt` ou jusqu'à ce que le fichier égale le modèle. Les WHEN de trois scénarios précisent « contenu différent du modèle », pour ne pas recouvrir le cas `identical`. Scénario ajouté : « Retrait de keep sans base, fichier identique au modèle » (`identical`, entrée `created`, base écrite).
- Scénarios « Base absente » et « Outil de fusion indisponible » (MODIFIED, noms conservés) : WHEN précisés (« non fusionné par lignes ou JSON » ; pour le second, fichier modifié, modèle changé, base valide), pour ne pas recouvrir « Base altérée, modèle inchangé » ni viser un fichier sans base ou non modifié.
- `skills/project-bootstrap/SKILL.md` : phase 5, étape 4 (ligne ~128), `baseInvalid` sous la condition « modèle changé » et sortie du conflit « ou jusqu'à ce que le fichier égale le modèle » ; tableau des cas (ligne ~40), même sortie du conflit pour un fichier retiré de `keep` (par `developer`).
- `skills/project-bootstrap/references/versioning.md` (lignes ~22, ~26 et ~31) : mêmes deux corrections (par `developer`).
- arc42 §8, lignes 98 et 99 environ, réécrites en place par `architect` après l'archivage.
- Tests de `tests/scaffold.test.mjs` : « base altérée, modèle inchangé », « retrait de keep sans base, fichier identique », contrôles existants « base absente » et « base altérée » renforcés (fichier intact), et la phrase de `SKILL.md`.

Hors périmètre : la classification `identical` (et non `reconciled`) d'une fusion qui égale le fichier du projet, antérieure à ce changement (voir design) ; `scaffold.mjs` (déjà conforme à la spec corrigée), les modèles, `audit.mjs`, arc42 §5, §6 et §11 (lues : elles ne portent pas l'omission) et ARCH-006. La décision 1 d'ARCH-006 ne pose pas de signalement ; sa décision 2 le conditionne (« dont le modèle a changé »). Seule sa section « Suites » écrit sans condition « une base invalide est signalée sous `baseInvalid` ». ADR accepté, laissé tel quel : une issue de suivi est à ouvrir si le chef de projet le décide.

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `generated-files-update` : exigences « Repli sur le comportement existant » (condition de `baseInvalid`, cas du modèle inchangé) et « Fichier retiré de keep réconcilié » (sortie du conflit d'un fichier sans base ; scénarios disjoints).

## Impact

- `openspec/specs/generated-files-update/spec.md`, mis à jour par l'archivage seulement.
- `skills/project-bootstrap/SKILL.md` (la ligne ~40 du tableau des cas et une puce de la phase 5, toutes deux après les repères de position de `compaction-persistence`, lignes 10 à 14), `skills/project-bootstrap/references/versioning.md` (trois passages), `docs/architecture/arc42/08-concepts-transverses.md` (deux puces) et `tests/scaffold.test.mjs`.
- Aucun changement de comportement du générateur ; aucun instantané de `tests/snapshots/` ne bouge.
