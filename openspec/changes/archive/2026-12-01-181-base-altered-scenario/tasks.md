# Tasks

## 1. Tests du générateur

- [x] 1.1 Dans `tests/scaffold.test.mjs`, section de la fusion à trois voies (plugins factices `p1`/`p2`, près du contrôle « repli : base altérée -> conflit et baseInvalid »), ajouter un contrôle : fichier personnalisé, base réécrite avec un contenu altéré, `--update` avec le même plugin (modèle inchangé). Attendu : code 0, fichier dans `customized` et intact, absent de `baseInvalid` et de `conflicts`, base réécrite avec le contenu actuel du modèle. Vérifier : `node tests/scaffold.test.mjs` passe, et le contrôle échoue si l'on inverse l'ordre de la règle `customized` et du contrôle de la base (essai local, non conservé).
- [x] 1.2 Dans la section « fichier retiré de keep » du même fichier, ajouter un contrôle : fichier dans `keep` dès la première génération (sans base), dont le contenu égale le modèle, retiré de `keep`. État de départ vérifié avant le `--update` : `!exists(base)` et entrée du manifeste au statut `kept`. Pour prouver que le fichier n'est pas réécrit, fixer une date passée avant le `--update` (`past = new Date("2000-01-01T00:00:00Z")`, `utimesSync(f, past, past)`), puis vérifier après `statSync(f).mtimeMs === past.getTime()` (une comparaison de dates prises à la suite est faible sur un système de fichiers à horloge grossière). Attendu : code 0, fichier dans `identical`, absent de `conflicts`, non réécrit (date inchangée), entrée du manifeste au statut `created`, base écrite avec le modèle. Vérifier : `node tests/scaffold.test.mjs` passe.
- [x] 1.3 Renforcer les contrôles existants « repli : base absente -> conflit, fichier intact, pas signalée invalide » (~ligne 929) et « repli : base altérée -> conflit et baseInvalid » (~ligne 934) : vérifier aussi que le fichier du projet reste intact, comme le fait le contrôle « git indisponible » (~ligne 938) avec `read(noGit, WF)`. Vérifier : `node tests/scaffold.test.mjs` passe ; `tests/snapshots/` inchangé.

## 2. Spec en vigueur

- [x] 2.1 (relecture faite par `qa-engineer`, constats traités ; le delta est revalidé après chaque révision) Relire le delta de `specs/generated-files-update/spec.md` contre `scaffold.mjs` (règles `identical`, `customized`, contrôle de la base) : exigence « Repli » (4 scénarios), exigence « Fichier retiré de keep réconcilié » (les 10 scénarios d'origine au même nom, plus un, sans recouvrement : le cas égal au modèle relève seulement du scénario ajouté), textes d'exigence sous 500 caractères. Vérifier : `openspec validate 181-base-altered-scenario --strict --no-interactive` passe.

La spec en vigueur n'est jamais éditée directement : elle est mise à jour par l'archivage (voir « Workflow follow-up »).

## 3. Documentation du plugin (par `developer`)

- [x] 3.1 Dans le bloc de tests « SKILL.md du plugin, phase 5 » de `tests/scaffold.test.mjs`, ajouter d'abord des contrôles par expression régulière : (a) sur la clause de `baseInvalid` de la puce `conflicts` de la phase 5 (par exemple `baseInvalid` suivi de la condition « modèle changé » avant le point-virgule suivant) et sur « ou jusqu'à ce que le fichier égale le modèle » ; (b) sur la ligne du tableau des cas de `SKILL.md` (ligne ~40, « retiré de `keep` ») : le test lit aujourd'hui seulement la phase 5, il doit aussi lire ce tableau et exiger « ou jusqu'à ce que le fichier égale le modèle ». La clause `conflicts` contient déjà « dont le modèle a changé » : l'ancrage sur `baseInvalid` est obligatoire. Vérifier : chaque contrôle échoue sur l'ancien texte de `SKILL.md` (contre-épreuve).
- [x] 3.2 Dans `skills/project-bootstrap/SKILL.md` : (a) phase 5, étape 4 (puce `conflicts`, ligne ~128) : `baseInvalid` liste les bases altérées des fichiers modifiés dont le modèle a changé (modèle inchangé : `customized`, base réécrite, sans signalement), et « conflit jusqu'à `--adopt` » complété par « ou jusqu'à ce que le fichier égale le modèle » ; (b) tableau des cas (ligne ~40, « retiré de `keep` ») : « sinon conflit jusqu'à `--adopt` ou jusqu'à ce que le fichier égale le modèle ». Ne rien ajouter ni retirer avant la ligne 14 (repères de position). Vérifier : les contrôles de 3.1 passent, et le test « SKILL.md : [STOP] avant 3 000 caractères, reprise avant 12 000, accord pour les actions GitHub avant 15 000 » passe, inchangé.
- [x] 3.3 Dans `skills/project-bootstrap/references/versioning.md` : ligne ~22 (tableau, « fichier retiré de `keep` ») et ligne ~31 (« sans base… reste en conflit »), compléter par « ou jusqu'à ce que le fichier égale le modèle » ; ligne ~26, `baseInvalid` signalé seulement pour un fichier modifié dont le modèle a changé. Aucun test de contenu n'existe pour ce fichier. Vérifier : relecture des lignes 20, 22, 26, 31 et 65 contre la spec archivée (mêmes termes), et `node .bootstrap/run-checks.mjs` passe.

## 4. Contrôles d'ensemble

- [x] 4.1 `node .bootstrap/run-checks.mjs` passe (tests de comportement, matrice, état).
- [x] 4.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.

## Workflow follow-up

- Après les tâches 1 à 4 : archiver (`openspec archive 181-base-altered-scenario --yes`) ; vérifier que `openspec/specs/generated-files-update/spec.md` contient le texte des deux exigences et leurs scénarios.
- Après l'archivage, par `architect` (skill `arc42-update`), hors des tâches cochables : réécrire en place deux puces de `docs/architecture/arc42/08-concepts-transverses.md`, section « Base de fusion et `keep` » : (a) ligne 98 environ, `baseInvalid` n'est signalé que si le fichier est modifié et que son modèle a changé, sinon la base est réécrite sans signalement ; la citation d'ARCH-006 devient « décisions 1 et 2 » ; (b) ligne 99 environ, un fichier sans base reste en conflit jusqu'à `--adopt` ou jusqu'à ce qu'il redevienne identique au modèle (la base est alors écrite), sans adoption implicite. Arc42 §5, §6 et §11 n'ont pas à changer. Vérifier : relecture contre la spec archivée, `archgate check` passe.
- Branche `fix/181-base-altered-scenario`, PR `Closes #181` ; archivage dans la PR.
- ARCH-006 (« Suites ») garde l'imprécision sur `baseInvalid` : hors périmètre, issue de suivi à ouvrir si le chef de projet le décide.
