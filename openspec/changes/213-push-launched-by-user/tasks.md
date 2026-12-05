# Tasks

## 0. Préalable

- [x] 0.1 ARCH-023 est « Accepté » (statut de l'ADR) ; vérifier : `Grep` de `Accepté` dans son statut. Sans cela, `/opsx:apply` ne démarre pas.

## 1. Tests d'abord (doivent échouer)

- [x] 1.1 `tests/scaffold.test.mjs`, prompts (lignes 3031-3062) : remplacer `PL.push` et `DEV.publish` (ancien texte mot pour mot) par les mots-clés de design D1, français et anglais, cherchés dans la ligne indiquée par la table de D1 (paragraphe d'ouverture, puce `github`, bloc `githooks` de `project-lead.md` ; puce « Tu ne publies » / « You publish no » de `developer.md`), jamais dans tout le fichier ; garder `PL.sansExclusion` et la vérification `!/writeExcept[^\n]*\.proposals/` ; vérifier : les assertions échouent sur le texte d'avant, en français et en anglais.
- [x] 1.2 Même fichier : absence des six phrases de D1 (`Un push se délègue à`, `Un push est fait par`, `Tu ne pousses que sur délégation`, `A push is delegated to`, `A push is made by`, `You push only when`) dans `project-lead.md`, `developer.md` et `docs/workflow.md` ; vérifier : l'assertion échoue sur le texte d'avant.
- [x] 1.3 Même fichier : `project-lead.md` généré avec puis sans `github`, avec puis sans `githooks` (`gen(["claude", "agent-profiles", …], extra)`) : `gh pr create --body-file` suit `github` ; sans `githooks`, `pre-push`, `SHA de tête` / `head SHA` et la phrase entière « ne relaie jamais `git push --no-verify` » (« never relay … ») sont absents, sans test d'absence de `--no-verify` seul ni de `quality-gate` (présents hors blocs) ; mêmes blocs `@@module` et mêmes commandes citées en français et en anglais ; vérifier : échec sur le texte d'avant.
- [x] 1.4 Même fichier, tests de `docs/workflow.md` (section « Qui fait quoi », autour des lignes 2714 et 3245) : paragraphe « Exception » / « Exception: » avec les mots-clés de D1, en français et en anglais, avec `agent-profiles` ; vérifier : échec sur le texte d'avant.
- [x] 1.5 Même fichier, `pitfalls.md` (lignes 3162-3170) : `arch-023` ajouté à `WORDS` ; refus des deux anciennes formules (« l'exige pour chaque push », « correction suivie par #213 ») ; la puce de `gh repo create --push` toujours présente ; vérifier : échec sur la puce d'avant.
- [x] 1.6 `agent-profiles/tests/profile-guard.test.mjs` : `git push` retiré de la liste de la ligne 236 et de la liste `generic` de la ligne 264 ; vérification ajoutée : `git push` et `git push -u origin x` lancés par `project-lead` donnent le code 2, sans lire le message ; ne pas toucher au bloc d'alignement de #199 (celui que commente « alignement de la puce « Fichiers de gouvernance » de pr-readiness-review sur developer.writeExcept ») ; vérifier : `node skills/project-bootstrap/assets/modules/agent-profiles/tests/profile-guard.test.mjs` renvoie 0 sans modifier un modèle (le comportement du hook ne change pas).

## 2. Modèles de project-lead (design D1, D3)

- [x] 2.1 `agent-profiles/templates/.claude/agents/project-lead.md` : phrase d'ouverture remplacée ; puce `github` complétée (`.proposals/<nom>.md`, `gh pr create --body-file …`) ; bloc `@@module:githooks` ajouté après le bloc `github` ; rien d'autre ; vérifier : `Grep` des mots-clés dans les lignes de D1, puis 1.1 à 1.3 en français.
- [x] 2.2 `agent-profiles/templates.en/.claude/agents/project-lead.md` : même contenu en anglais, mêmes marqueurs et mêmes commandes citées ; vérifier : 1.1 à 1.3 en anglais et parité des blocs `@@module`.

## 3. Modèles de developer (design D1)

- [x] 3.1 `agent-profiles/templates/.claude/agents/developer.md` : dernière puce de « Règles » remplacée ; la consigne de commits (« hors `.proposals/`, qui ne se commite jamais ») et le reste du fichier restent ; vérifier : `Grep` des mots-clés, puis 1.1 et 1.2 en français.
- [x] 3.2 `agent-profiles/templates.en/.claude/agents/developer.md` : même contenu en anglais ; vérifier : 1.1 et 1.2 en anglais et parité des blocs.

## 4. docs/workflow.md (modèles) et pitfalls.md

- [ ] 4.1 `core/templates/docs/workflow.md` et `core/templates.en/docs/workflow.md` : dernière phrase du paragraphe « Exception » / « Exception: » remplacée (ligne 182, bloc `@@module:agent-profiles`) ; marqueurs `@@module` inchangés et identiques dans les deux langues ; cellule `developer` du tableau sans `.proposals/` ; vérifier : 1.2 et 1.4, puis le test de marqueurs identiques et le test « Ligne developer égale à writeExcept ».
- [ ] 4.2 `references/pitfalls.md` : les deux passages de la puce de la ligne 27 remplacés (design D5) ; vérifier : 1.5, puis le test « la puce de gh repo create --push est conservée ».

## 5. Instantanés

- [ ] 5.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` (hors CI), puis relire `git diff tests/snapshots/` ; vérifier (liste établie par recherche de `agents/project-lead.md` dans `tests/snapshots/`) : seuls `advisor`, `advisor-on`, `agent-profiles`, `agent-profiles-main`, `agent-profiles-optional`, `full`, `full-en` et `full-public` changent, avec les lignes de `.claude/agents/project-lead.md`, `.claude/agents/developer.md` et `docs/workflow.md` ; tout autre fichier ou ligne qui bouge est une erreur.

## 6. Contrôles

- [ ] 6.1 `node skills/project-bootstrap/assets/modules/agent-profiles/tests/profile-guard.test.mjs` renvoie 0.
- [ ] 6.2 `node .bootstrap/run-checks.mjs` renvoie 0.
- [ ] 6.3 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [ ] 6.4 `openspec validate --all --strict --no-interactive` renvoie 0.
- [ ] 6.5 Aucune règle de permission générée : le test « aucune règle de permission sur git push, gh pr create ni gh pr merge » (`tests/scaffold.test.mjs`) reste vert, `profile-guard.mjs` et la table `PROFILES` sont inchangés (`git diff --stat`).
- [ ] 6.6 La PR (`Closes #213`) cite ARCH-023 et indique que `.claude/agents/project-lead.md`, `.claude/agents/developer.md`, `docs/workflow.md` et `.bootstrap/base` de ce dépôt ne sont pas modifiés par ce changement (ils le seront par une phase 5 après la release, avec la trace d'origine).

## 7. Archivage

- [ ] 7.1 Après la relecture de `qa-engineer` (`spec-review`) et le contrôle de PR, archiver par `openspec archive 213-push-launched-by-user --yes` dans la PR (profil `project-lead`) ; vérifier : `openspec/specs/agent-profiles/spec.md` porte l'exigence « Push lancé par l'utilisateur » et plus « Push délégué à developer », et `openspec/specs/workflow-document/spec.md` ne dit plus « le push délégué à `developer` ».

## 8. Après la release et l'archivage (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply`.

- [ ] 8.1 Après la release qui contient ce changement, mise à jour du plugin de ce dépôt (phase 5 de `SKILL.md`, `developer` sur brief de `project-lead`, accord explicite de l'utilisateur sur la simulation et le diff) : `.claude/agents/project-lead.md`, `.claude/agents/developer.md` et `docs/workflow.md` reçoivent les nouveaux modèles (fusion à trois voies ; un fichier en `keep` ou en conflit est signalé par le rapport) ; la PR de ce changement garde `Closes #213`, et les copies du dépôt arrivent par cette phase 5 après la release, sans nouveau mécanisme (ni patch sous `.proposals/`, ni écriture directe) ; vérifier : la PR de la phase 5 trace ces fichiers (« phase 5 ») et, si les bases ont changé, applique elle-même la trace groupée de `.bootstrap/base/` ; sa propre revue par `pr-readiness-review` relève `.bootstrap/`.
- [ ] 8.2 `architect` lance `arc42-update` après l'archivage : arc42 §5 (lignes ~71-72), §8 (~143) et §11 (~31, risque « Push de `developer` ») ; le renvoi à ARCH-023 dans le statut d'ARCH-020 existe déjà ; vérifier : arc42 ne dit plus que le push est fait par `developer` sur délégation.

## Workflow follow-up

- `qa-engineer` relit le changement (`spec-review`) avant `/opsx:apply`.
