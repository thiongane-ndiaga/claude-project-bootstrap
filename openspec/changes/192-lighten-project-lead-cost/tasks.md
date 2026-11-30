# Tasks

## 0. Préalable

- [x] 0.1 ARCH-021 (décisions 1 à 4, message du hook) est accepté par l'utilisateur (statut « Proposé » aujourd'hui) ; la section Compliance d'ARCH-021 place la mise à jour d'arc42 après l'archivage ; vérifier : le statut de l'ADR n'est plus « Proposé ». Sans cet accord, `/opsx:apply` ne démarre pas.

## 1. Hook : message de refus pour un chemin de gouvernance

- [x] 1.1 `agent-profiles/tests/profile-guard.test.mjs` (en premier, doit échouer) : scénarios de la spec « Message de refus du shell pour un chemin de gouvernance » avec le hook français : les douze chemins de la liste (casse et `\` compris) et les dossiers sans `/` final (`rm -r .github`, `rm -r .claude`, `rm -r openspec/schemas`) portent le message de gouvernance ; `./CLAUDE.md`, `.\.github\x`, `rm CLAUDE.md;`, `echo x >CLAUDE.md` et `Remove-Item -Path:CLAUDE.md` aussi ; `git apply .proposals/x.patch` sort avec le code 2 et le message de gouvernance ; `docs/architecture/…`, `openspec/specs/…`, `.bootstrap/x`, `.proposals/x/b/.claude/settings.json`, `.proposals/x.patch` (avec `rm`) et `src/.claude/x` le message générique ; `.claudeignore`, `.github-x`, `CLAUDE.md.bak`, `xCLAUDE.md` et `C:/r/CLAUDE.md` aussi (faux positifs figés) ; le texte du message est comparé sur le suffixe ajouté après la sortie de `read-only-bash.mjs` (design D4) : `rm CLAUDE.md` puis `rm docs/workflow.md` donnent le même suffixe sans le chemin ; `gh issue create --title "Titre simple" --body-file .github/corps.md` sort avec le code 0 ; `architect` et `qa-engineer` n'ont aucun des deux messages ; chaque entrée de la liste est dans `developer.writeExcept` et `writeExcept` privée de la liste vaut exactement `.bootstrap/`, `.git/`, `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/` (comparaisons sans casse) ; vérifier : le test échoue avant 1.2.
- [x] 1.2 `templates/.claude/hooks/profile-guard.mjs` : ajouter, hors de `PROFILES`, la liste de la décision 1 d'ARCH-020 et le message de gouvernance ; au refus du shell d'un profil à `shellHint`, choisir le message à la ligne du refus (jetons et séparateurs du design D3, minuscules, `/`, `./` retiré, égalité ou début de jeton, cas `git apply` sur `.proposals/`) et le mettre à la place de `shellHint` ; mettre à jour le commentaire de la ligne 17 ; ne toucher ni la table ni la lecture de `shellHint` ; vérifier : `node skills/project-bootstrap/assets/modules/agent-profiles/tests/profile-guard.test.mjs` passe.
- [x] 1.3 `agent-profiles/tests/profile-guard.test.mjs` (en premier pour l'anglais, doit échouer) : second passage sur le hook anglais (copie de `templates.en`), mêmes cas que 1.1, et parité des chemins détectés ; vérifier : le test échoue sur le hook anglais d'avant 1.4 et échouerait si la liste de l'un diffère de l'autre.
- [x] 1.4 `templates.en/.claude/hooks/profile-guard.mjs` : même contenu, texte anglais, mêmes motifs et mêmes constantes ; vérifier : `node skills/project-bootstrap/assets/modules/agent-profiles/tests/profile-guard.test.mjs` passe pour les deux langues, le test de parité de `writeExcept` (`tests/scaffold.test.mjs`, vers la ligne 2711) reste vert, et l'empreinte (SHA-256) du bloc `PROFILES` de chaque hook modifié est celle de `main` (`git show main:<chemin>`, bloc de `const PROFILES` à son `};`) : non figée dans un test.

## 2. Consignes de briefing

- [x] 2.1 `tests/scaffold.test.mjs` (en premier, doit échouer) : assertions sur `project-lead.md` et `developer.md`, français et anglais, avec les mots-clés exacts du design D5 : section « Brief borné » (`## Bounded brief`) de `project-lead.md` (état précis, rapport en un seul message, relecture du dépôt par `git log`, `git status` et `tasks.md`, découpe d'une tâche qui dépasse la limite de tours, aucun mot « commit ») ; `developer.md` (commits petits et fréquents, aucune modification non commitée avec `.proposals/` dans la même ligne, état précis, un seul message) ; `developer.md` garde « un commit atomique par tâche » ; parité des blocs `@@module` et des commandes citées ; vérifier : l'assertion échoue sur le texte d'avant.
- [x] 2.2 `templates/.claude/agents/project-lead.md` : section « Brief borné » (consignes d'envoi du brief : état précis et rapport unique pour tout agent ; relecture du dépôt ; découpe d'une tâche trop longue, selon design D5), hors des blocs de module, sans mot « commit », sans citer `read-only-bash.mjs` ; vérifier : `Grep` des mots-clés ajoutés et le test 2.1 en français.
- [x] 2.3 `templates.en/.claude/agents/project-lead.md` : même contenu en anglais, mêmes marqueurs ; vérifier : parité.
- [x] 2.4 `templates/.claude/agents/developer.md` : paragraphe de travail borné après « Méthode » (design D5) ; vérifier : `Grep` des mots-clés et des phrases existantes (« commit atomique », « ne publies ni issue »).
- [x] 2.5 `templates.en/.claude/agents/developer.md` : même contenu en anglais ; vérifier : parité et test 2.1 en anglais.

## 3. Documentation du plugin

- [x] 3.1 `tests/scaffold.test.mjs` (en premier, doit échouer) : (a) un projet généré avec tous les modules ne contient aucune entrée sur `git push`, `gh pr create` ni `gh pr merge` dans les tableaux `permissions.allow`, `permissions.ask`, `permissions.deny` et `autoMode` des réglages générés (pas dans le texte libre) ; (b) `references/pitfalls.md` contient une puce avec les mots-clés du design D7 (`merge`, `accord explicite`, `push`, `mode auto`, `non éprouvé`, `aucune règle de permission`, `CLAUDE.md`, `ARCH-020`, `2026-11-29`), et la puce de `gh repo create --push` y figure toujours ; vérifier : (a) passe et échoue si une telle règle est ajoutée à un modèle ; (b) échoue avant 3.2.
- [x] 3.2 `references/pitfalls.md` : ajouter une puce (design D7) sans réécrire la puce de la ligne 26 : Claude Code demande l'accord explicite de l'utilisateur avant un merge (voulu : `CLAUDE.md`, Règles) ; un push vers le dépôt courant n'est pas bloqué par défaut en mode auto (documentation consultée le 2026-11-29, effet non éprouvé), mais le projet exige l'accord pour chaque push (ARCH-020 décision 4) ; le plugin ne propose aucune règle de permission pour le contourner ; remplacer à la ligne 191 « le corriger est un changement de hook non décidé » par le comportement décidé (ARCH-021) ; ajouter la note des commandes longues d'un sous-agent, « constatée et reproduite en session de revue » (aucune règle n'en découle) ; vérifier : `Grep` de « non décidé » sans résultat, de « aucune règle de permission » et de `gh repo create --push` (puce conservée), et le test 3.1 (b) passe.

## 4. Instantanés

- [x] 4.1 `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs`, puis relire `git diff tests/snapshots/` ; vérifier : seuls les instantanés qui contiennent `agent-profiles` changent (`agent-profiles`, `agent-profiles-main`, `agent-profiles-optional`, `advisor`, `advisor-on`, `full`, `full-en`, `full-public` au plus) ; tout autre instantané qui bouge est une erreur.

## 5. Après l'archivage (hors `/opsx:apply`)

Cette section ne se traite pas par `/opsx:apply` : `architect` la fait après `openspec archive 192-lighten-project-lead-cost --yes`, dans la PR.

- [ ] 5.1 `architect` lance `arc42-update` sur §8 (ligne 148) et §11 (ligne 36), comme le prévoit ARCH-021 (Compliance and Enforcement) ; vérifier : plus aucune mention d'un message de hook « non décidé ».

## 6. Contrôles

- [x] 6.1 `node .bootstrap/run-checks.mjs` renvoie 0.
- [x] 6.2 `node .claude/hooks/quality-gate.mjs` renvoie 0.
- [x] 6.3 `openspec validate --all --strict --no-interactive` renvoie 0.
- [ ] 6.4 La PR (`Closes #192`) cite les ADR du proposal et indique que `.claude/hooks/profile-guard.mjs`, `.claude/agents/*.md` et `.bootstrap/base` de ce dépôt ne sont pas modifiés par ce changement (ils le seront par une phase 5 ou par la procédure de proposition, avec la trace d'origine).

## Workflow follow-up

- `qa-engineer` relit le changement (`spec-review`) avant `/opsx:apply`.
- Archiver dans la PR par `openspec archive 192-lighten-project-lead-cost --yes`, puis traiter la section 5.
