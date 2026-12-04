## Context

Observé par lecture :

- `developer.md` et `qa-engineer.md` (`skills/project-bootstrap/assets/modules/agent-profiles/templates{,.en}/.claude/agents/`) ne nomment aucun langage, outil de test ni arborescence : « Lance les tests et les contrôles du projet » (`developer`), `node .bootstrap/run-checks.mjs` et `tests/` / `test/` (`qa-engineer`). Ils sont génériques parce que le plugin ne choisit aucune stack.
- La phase 4 de `skills/project-bootstrap/SKILL.md` (de `## Phase 4 — Suite` à `## Phase 5`) fait accepter les ADR d'outillage, puis se termine par « Propose ensuite de rédiger arc42 §1 à §3, puis d'ouvrir la première issue « Décision d'architecture » pour la stack ». Rien n'y dit quoi faire des profils une fois cette décision prise.
- `references/versioning.md` : un fichier modifié par le projet dont le modèle change est fusionné à trois voies à partir de sa base (`reconciled`) ; sans base ou base invalide, conflit ; un fichier de `keep` est conservé tel quel (`kept`).
- `module.json` d'`agent-profiles` déclare `.claude/agents/developer.md` et `qa-engineer.md` comme fichiers ordinaires (ni `owned`, ni fusion par lignes ou JSON) : la fusion à trois voies s'applique à un fichier modifié. ARCH-014 et ARCH-016 ne parlent pas de la spécialisation d'un profil par le projet (ARCH-016 : un fichier modifié par le projet est conservé à la migration des agents historiques).
- Les agents sont sous `.claude/agents/`, dossier de gouvernance : ni `developer` (liste `writeExcept`), ni `qa-engineer` (écrit seulement `tests/` et `test/`) ne les écrivent ; `docs/workflow.md` (« Fichiers de gouvernance ») prévoit un patch sous `.proposals/` appliqué par l'utilisateur.
- Les repères de position de `SKILL.md` (`tests/scaffold.test.mjs`, contrôle « [STOP] avant 3 000 caractères… ») portent sur des textes des lignes 10 à 14, bien avant la phase 4 ; le texte ajouté en phase 4 ne les déplace pas. Le contrôle de la phase 5 lit `skillText.slice(skillText.indexOf("## Phase 5"))` : le texte ajouté se place avant ce titre et ne contient pas la chaîne `## Phase 5`.

## Decisions

### D1. Décision de l'utilisateur : spécialisation à la main

Niveau 4 de l'arbitrage, déjà prise : le projet complète `developer` et `qa-engineer` à la main après son ADR de stack. Aucun modèle n'est modifié, aucune méthode générée, aucun skill de spécialisation, aucune question de configuration. Le plugin n'écrit toujours aucune stack (critère d'acceptation de l'issue).

### D2. Texte de la phase 4 de `SKILL.md`

Un paragraphe (environ 400 caractères, moins de 500), après la ligne « Propose ensuite de rédiger arc42 §1 à §3… » et avant `## Phase 5` :

> Une fois l'ADR de stack accepté, avec `agent-profiles` : `developer` et `qa-engineer` restent génériques et le plugin n'écrit aucune stack. Le projet les complète à la main (commandes de build et de test, conventions de la stack). Le fichier devient une modification du projet : fusion à trois voies à la phase 5, `keep` en dernier recours (`references/versioning.md`). Détail : `references/pitfalls.md`.

### D3. Puce de `pitfalls.md`

Une puce, à la suite de celles de la section « Profils par défaut, orchestrateur et skills de méthodes (#138, ARCH-016) » :

> - Spécialiser `developer` et `qa-engineer` après l'ADR de stack (#205) : leurs modèles sont génériques, le plugin ne choisit aucune stack et ne génère ni méthode ni skill de spécialisation. Le projet les complète à la main, une fois son ADR de stack accepté : commandes de build et de test, arborescence, conventions de la stack. Leurs fichiers sont dans `.claude/agents/`, dossier de gouvernance que ces deux profils n'écrivent pas : l'utilisateur les édite, ou applique un patch écrit par `developer` sous `.proposals/` (`docs/workflow.md`). Le fichier devient une modification du projet : à la phase 5, fusion à trois voies à partir de sa base quand le modèle change (conflit si la base manque, `versioning.md`) ; `keep` en dernier recours, qui gèle aussi les correctifs du plugin pour ce fichier.

La puce dépasse 500 caractères : la limite de 500 caractères vaut pour la description de l'exigence et le paragraphe de la phase 4, pas pour une puce de référence.

### D4. Aucun ADR

Aucune décision d'architecture : le changement documente un choix déjà pris (niveau 4) sans toucher à ARCH-016 (profils par défaut) ni à ARCH-014 (profils optionnels). Les ADR ARCH-022 et ARCH-023, en attente d'acceptation, sont hors périmètre et non touchés. arc42 n'est pas modifié.

### D5. Test écrit d'abord (mots-clés)

Un contrôle dans `tests/scaffold.test.mjs`, à côté du bloc « SKILL.md du plugin, phase 5 » et du contrôle de `pitfalls.md`, en sous-chaînes sans casse :

- Phase 4 (`skillText.slice(indexOf("## Phase 4"), indexOf("## Phase 5"))`), paragraphe contenant `génériques`, un contrôle par scénario :
  1. `developer`, `qa-engineer`, `génériques`, `aucune stack` ;
  2. `à la main`, `adr de stack`, `commandes de build et de test`, `conventions de la stack` ;
  3. `modification du projet`, `fusion à trois voies`, `phase 5`, `keep`, `dernier recours` ;
  4. longueur du paragraphe inférieure à 500 ; le paragraphe est isolé en découpant la tranche de la phase 4 sur les lignes vides et en prenant le bloc qui contient `génériques`. Le contrôle de position existant (3 000, 12 000, 15 000, propre à `compaction-persistence`) reste inchangé et vert.
- `pitfalls.md`, puce contenant `(#205)` : `developer`, `qa-engineer`, `génériques`, `aucune stack`, `à la main`, `adr de stack`, `commandes de build et de test`, `conventions`, `fusion à trois voies`, `keep`, `dernier recours`, `phase 5` (même liste que le scénario « Pitfall consigné » ; `.proposals/` figure dans la puce mais n'est pas testé).
- Modèles inchangés : la matrice (`tests/matrix.test.mjs`) et ses instantanés ne changent pas ; aucun instantané n'est régénéré.

Les contrôles existants sur `pitfalls.md` (puce de l'accord explicite, puce de `gh repo create --push`, « constatée et reproduite ») et sur la phase 5 restent verts : la nouvelle puce ne contient pas leurs mots interdits et aucune puce existante n'est modifiée.

## Risks / Trade-offs

- Un test par mots-clés ne vérifie pas le sens : relecture par `qa-engineer`.
- `keep` gèle aussi les futurs correctifs du plugin sur le profil : d'où « dernier recours », la fusion à trois voies étant la voie normale.
- Le projet doit refaire la complétion si les modèles changent beaucoup : la fusion peut produire des conflits, rendus par `--diff` sans écrasement.

## Open Questions

Aucune pour ce changement. Une aide du plugin (méthode ou skill de spécialisation) a été écartée par l'utilisateur ; elle relèverait d'une nouvelle issue.
