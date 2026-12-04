# Tasks

## 1. Tests de génération

- [x] 1.1 `tests/scaffold.test.mjs` (en premier, doit échouer ; nouveau bloc après celui du brief borné, vers la ligne 3095) : pour le français et l'anglais, un projet généré avec `agent-profiles` contient dans `project-lead.md` une seule ligne qui commence par `Escalade :` / `Escalation:` et porte tous les mots-clés du design D4 (sous-chaîne, sans casse) ; la ligne compte moins de 500 caractères et n'est pas une ligne de tableau ; vérifier : l'assertion échoue sur le texte d'avant et nomme les mots-clés manquants.
- [x] 1.2 Même fichier (doit échouer) : la ligne d'escalade de `CLAUDE.md` et celle de `docs/workflow.md` égalent celle de `project-lead.md` de la même langue, une seule par fichier, et l'échelle garde cinq lignes égales entre les trois fichiers (les tests des lignes 2728 et 2798 restent verts) ; vérifier : l'assertion échoue avant 2.3 et 2.4.
- [x] 1.3 Même fichier (doit échouer) : `project-lead.md` généré avec `claude` et `agent-profiles` seuls, puis avec tous les modules, contient la ligne une fois ; sans `agent-profiles`, `CLAUDE.md` et `docs/workflow.md` ne contiennent ni la ligne ni `deux échecs identiques` / `two identical failures` ; vérifier : l'assertion échoue avant 2.1.
- [x] 1.4 Même fichier (doit échouer) : la table de double encodage de `docs/workflow.md` contient une ligne avec `deux échecs identiques` (`two identical failures`) et `project-lead`, dont le garde-fou est `consigne seulement` (`instruction only`) ; vérifier : l'assertion échoue avant 2.4 et le test existant de la table (cellule de garde-fou : fichier existant ou mention) reste vert.

## 2. Modèles

- [ ] 2.1 `agent-profiles/templates/.claude/agents/project-lead.md` : ajouter, après le paragraphe « Garde-fous » de la section « Échelle d'arbitrage » et hors des blocs `@@module`, la ligne française du design D3 ; ne pas toucher au tableau ni à « Garde-fous » ; vérifier : `Grep` de `deux échecs identiques`, et le test 1.1 en français passe.
- [ ] 2.2 `agent-profiles/templates.en/.claude/agents/project-lead.md` : la ligne anglaise du design D3, même emplacement ; vérifier : parité des blocs `@@module` et des commandes citées (tests existants), test 1.1 en anglais.
- [ ] 2.3 `core/templates/CLAUDE.md` et `core/templates.en/CLAUDE.md` : la même ligne, après le tableau de la section « Arbitrage » (`Arbitration`), dans le bloc `@@module:agent-profiles` existant ; vérifier : test 1.2 (égalité avec `project-lead.md`), échelle toujours à cinq lignes.
- [ ] 2.4 `core/templates/docs/workflow.md` et `core/templates.en/docs/workflow.md` : la même ligne après le paragraphe « Le « toi » est le chef de projet… » (`"You" is the project lead…`) ; et la ligne de la table de double encodage (design D3) dans le bloc `@@module:agent-profiles`, après « Qui écrit ne relit pas » ; vérifier : tests 1.2 et 1.4, et les tests existants de `workflow.md` (échelle identique, table de double encodage).

## 3. Instantanés

- [ ] 3.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs`, puis relire `git diff tests/snapshots/` ; vérifier : seuls les instantanés qui contiennent `agent-profiles` changent, uniquement par la ligne d'escalade et la ligne de la table de double encodage ; tout autre instantané qui bouge est une erreur.

## 4. Contrôles

- [ ] 4.1 `node .bootstrap/run-checks.mjs` renvoie 0.
- [ ] 4.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [ ] 4.3 `openspec validate 204-escalation-after-two-failures --strict --no-interactive` et `openspec validate --all --strict --no-interactive` renvoient 0.

## 5. Après l'archivage et fichiers de gouvernance (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply`. Archivage dans la PR par `openspec archive 204-escalation-after-two-failures --yes`.

- [ ] 5.1 `CLAUDE.md` et `docs/workflow.md` de ce dépôt (ARCH-020) : `developer` prépare, sur brief de `project-lead`, un patch `.proposals/204-escalation.patch` (en-têtes `a/<chemin>`, `b/<chemin>`) qui ajoute, mot pour mot, la ligne française du design D3 après le tableau de la section « Arbitrage » de `CLAUDE.md` et après le paragraphe « Le « toi » est le chef de projet… » de `docs/workflow.md`, plus la ligne de la table de double encodage ; l'utilisateur lance `git apply --check`, `git apply --stat`, puis `git apply` ; vérifier : `Grep` de `deux échecs identiques` dans les deux fichiers, et `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [ ] 5.2 `architect` (skill `arc42-update`) complète arc42 §8 (lignes 172 et 180 : la ligne d'escalade est doublée dans les mêmes trois fichiers) et confirme qu'ARCH-013 n'a pas besoin d'un renvoi ; vérifier : la phrase d'arc42 cite l'escalade, ARCH-013 inchangé ou renvoi justifié.
- [ ] 5.3 `.claude/agents/project-lead.md` et `.bootstrap/base` de ce dépôt : reçoivent la ligne par la phase 5 de `SKILL.md` (`scaffold.mjs --update` lancé par `developer` sur brief de `project-lead`, accord explicite de l'utilisateur sur la simulation et le diff) ; ce changement ne les modifie pas.
- [ ] 5.4 La PR (`Closes #204`) cite l'ADR du proposal (aucun nouveau), indique la décision de l'utilisateur (design D1) et l'état des fichiers de gouvernance du dépôt (5.1 et 5.3 appliqués ou non) ; le chef de projet décide de `Closes #204` selon cet état (design, question ouverte 2).

## Workflow follow-up

- `qa-engineer` relit le changement (`spec-review`) avant `/opsx:apply`.
- `/opsx:apply` par `developer` (sections 1 à 4), puis archivage, puis la section 5.
