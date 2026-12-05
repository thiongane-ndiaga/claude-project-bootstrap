# Tasks

## 0. Préalable

- [x] 0.1 ARCH-022 est « Accepté » (statut de l'ADR) ; vérifier : `Grep` de `Accepté` dans son statut. Sans cela, `/opsx:apply` ne démarre pas.

## 1. Tests d'abord (doivent échouer)

- [x] 1.1 `agent-profiles/tests/profile-guard.test.mjs` : fonction de comparaison (design D3) et, pour `templates` puis `templates.en`, test de la puce « Fichiers de gouvernance » contre `developer.writeExcept` du hook de même langue : exactement une ligne qui commence par la puce et un marqueur « Exclus : » / « Excluded: » unique dans cette ligne ; chaque entrée de `writeExcept` dans exactement une partie (ensembles de jetons, appartenance) ; partage exact : les jetons de la partie relevée présents dans `writeExcept` sont exactement les treize attendus (`.archgate/`, `.bootstrap/`, `.claude/`, `.githooks/`, `.github/`, `.release-please-manifest.json`, `agents.md`, `claude.md`, `docs/workflow.md`, `openspec/config.yaml`, `openspec/config.yml`, `openspec/schemas/`, `release-please-config.json`) et ceux de la phrase d'exclusion exactement les quatre (`docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/`, `.git/`) ; chaque jeton de chemin de la partie relevée (sans blanc ni `…`, hors `skills/`), sauf `.proposals/`, dans `writeExcept`, et `.proposals/` lui-même est bien un jeton de la partie relevée (sans cette vérification, le retrait de `.proposals/` de la puce passerait inaperçu) ; vérifier : le test échoue sur les modèles actuels (`.bootstrap/` et `.git/` absents de la puce), pour les deux langues.
- [x] 1.2 Même fichier, garde-fous de la fonction sur cas synthétiques : entrée de plus dans la liste, entrée dans les deux parties, `.bootstrap/` placé après « Exclus : » (échec), chemin inconnu dans la partie relevée (chacun fait échouer), `.proposals/` toléré mais exigé dans la partie relevée (son retrait fait échouer), jeton `skills/…` ignoré, `skills/…/templates/docs/workflow.md` non confondu avec `docs/workflow.md`, `docs/workflow.md` répété dans la partie relevée sans erreur, puce absente, puce en double, marqueur absent, marqueur en double (chacun fait échouer) ; vérifier : ces cas passent sans toucher aux modèles.
- [x] 1.3 `tests/scaffold.test.mjs` : `` `.bootstrap/` `` dans `GOV` ; expressions des exclusions de `PR.fr.names` et `PR.en.names` mises à jour avec `.git/` (design D5) ; mots-clés de D2 pour la raison de `.git/` et la trace groupée (français et anglais), cherchés dans la puce concernée (phrase après « Exclus : » / « Excluded: » pour `.git/`, `absent de` et `git diff --name-only` ; puce « Origine » pour la trace groupée), non dans tout le fichier ; `.bootstrap/base/` absent de la puce de détection, sept origines et absence de commande `gh` d'écriture conservées ; vérifier : l'assertion échoue sur le texte d'avant.

## 2. Modèles de pr-readiness-review

- [ ] 2.1 `agent-profiles/templates/.claude/skills/pr-readiness-review/SKILL.md` : puce « Fichiers de gouvernance » avec `.bootstrap/` dans la partie relevée et phrase « Exclus : … et `.git/` (absent de `git diff --name-only` …) » ; puce « Origine » avec la trace groupée de `.bootstrap/base/` (design D2) ; aucune autre modification, aucune origine ajoutée ; vérifier : `Grep` des mots-clés de D2 dans la puce concernée (design D2, « Où chercher »), puis 1.1 et 1.3 en français.
- [ ] 2.2 `agent-profiles/templates.en/.claude/skills/pr-readiness-review/SKILL.md` : même contenu en anglais, mêmes jetons ; vérifier : 1.1 et 1.3 en anglais, parité des blocs `@@module`.

## 3. Voies de .bootstrap/ dans project-lead.md (volet de la décision 2 d'ARCH-022, demandé par son Compliance and Enforcement)

- [x] 3.1 `tests/scaffold.test.mjs` (en premier, doit échouer) : `project-lead.md` français et anglais cite les mots-clés de design D4, cherchés dans la puce qui commence par « - `.bootstrap/` » et non dans tout le fichier (« phase 5 » et « session sans » / « session without » existent déjà ailleurs), a les mêmes blocs `@@module` et les mêmes commandes citées dans les deux langues ; vérifier : l'assertion échoue sur le texte d'avant.
- [ ] 3.2 `agent-profiles/templates/.claude/agents/project-lead.md` : puce `.bootstrap/` après celle des fichiers de gouvernance de « Déléguer », hors des blocs de module ; ne pas toucher au hook, à `GOVERNANCE` ni à la décision 1 d'ARCH-020 ; vérifier : `Grep` des mots-clés et 3.1 en français.
- [ ] 3.3 `agent-profiles/templates.en/.claude/agents/project-lead.md` : même contenu en anglais ; vérifier : 3.1 en anglais et parité.

## 4. Instantanés

- [ ] 4.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` (hors CI), puis relire `git diff tests/snapshots/` ; vérifier (listes établies par recherche dans `tests/snapshots/`) : `.claude/agents/project-lead.md` figure dans 8 instantanés (`advisor`, `advisor-on`, `agent-profiles`, `agent-profiles-main`, `agent-profiles-optional`, `full`, `full-en`, `full-public`) et `.claude/skills/pr-readiness-review/SKILL.md` dans 5 d'entre eux (`advisor-on`, `agent-profiles-optional`, `full`, `full-en`, `full-public`) ; seuls ces 8 instantanés changent, avec la ligne de `project-lead.md` dans les 8 et celle de `pr-readiness-review` dans les 5 ; tout autre fichier ou ligne qui bouge est une erreur.

## 5. Pitfalls (facultatif)

- [ ] 5.1 `references/pitfalls.md` : une puce dans la section des profils : la puce « Fichiers de gouvernance » de `pr-readiness-review` est liée par test à `developer.writeExcept` et aux marqueurs « Exclus : » / « Excluded: » ; un `keep` sur le skill garde l'ancienne puce (rapport `kept`) ; vérifier : `Grep` de la puce, les tests de `pitfalls.md` de `tests/scaffold.test.mjs` restent verts. Sinon, noter l'omission dans la PR.

## 6. Contrôles

- [ ] 6.1 `node skills/project-bootstrap/assets/modules/agent-profiles/tests/profile-guard.test.mjs` renvoie 0.
- [ ] 6.2 `node .bootstrap/run-checks.mjs` renvoie 0.
- [ ] 6.3 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [ ] 6.4 `openspec validate --all --strict --no-interactive` renvoie 0.
- [ ] 6.5 La PR (`Closes #199`) cite ARCH-022 et indique que `.claude/skills/pr-readiness-review/SKILL.md`, `.claude/agents/project-lead.md` et `.bootstrap/base` de ce dépôt ne sont pas modifiés par ce changement (ils le seront par une phase 5 après la release, avec la trace d'origine).

## 7. Archivage

- [ ] 7.1 Après la relecture de `qa-engineer` (`spec-review`) et le contrôle de PR, archiver par `openspec archive 199-governance-lists-alignment --yes` dans la PR (profil `project-lead`) ; vérifier : `openspec/specs/profile-skills/spec.md` et `openspec/specs/agent-profiles/spec.md` portent les exigences du changement.

## 8. Après la release et l'archivage (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply`.

- [ ] 8.1 Après la release qui contient ce changement, mise à jour du plugin de ce dépôt (phase 5 de `SKILL.md`, `developer` sur brief de `project-lead`, accord explicite de l'utilisateur sur la simulation et le diff) : `.claude/skills/pr-readiness-review/SKILL.md` et `.claude/agents/project-lead.md` reçoivent les nouveaux modèles (fusion à trois voies ; un fichier en `keep` ou en conflit est signalé par le rapport) ; aucune écriture directe ; vérifier : la PR de la phase 5 trace ces fichiers (« phase 5 ») et, si les bases ont changé, applique elle-même la trace groupée de `.bootstrap/base/` ; sa propre revue par `pr-readiness-review` relève `.bootstrap/`.
- [ ] 8.2 `architect` lance `arc42-update` après l'archivage et ajoute le renvoi à ARCH-022 dans le statut d'ARCH-020, comme le prévoit ARCH-022 (Compliance and Enforcement) ; vérifier : arc42 ne dit plus que `.bootstrap/` échappe à la détection.

## Workflow follow-up

- `qa-engineer` relit le changement (`spec-review`) avant `/opsx:apply`.
