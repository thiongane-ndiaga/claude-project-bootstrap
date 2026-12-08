---
id: ARCH-023
title: Push lancé par l'utilisateur avec agent-profiles
domain: architecture
rules: false
files: ["skills/project-bootstrap/assets/modules/agent-profiles/**", "skills/project-bootstrap/assets/modules/core/templates/docs/workflow.md", "skills/project-bootstrap/assets/modules/core/templates.en/docs/workflow.md", "skills/project-bootstrap/references/pitfalls.md"]
---

# Push lancé par l'utilisateur avec agent-profiles

## Statut

Accepté. Complète ARCH-020 (décision 2 : second usage de `.proposals/` ; décision 4) et en remplace quatre passages, nommés par la décision 6 : la phrase du push de la décision 4, le Do du push, l'assertion du push de « Compliance and Enforcement » et le risque « Push sans accord ». Les passages d'ARCH-020 qui décrivent son plan déjà exécuté (« pour le push avec accord » dans la liste du changement `172-governance-edit-procedure`, alignement d'arc42 « sur le push avec accord ») ne sont pas remplacés : ils rendent compte de ce qui a été fait. Cite ARCH-011, ARCH-012, ARCH-013 et ARCH-021 sans les modifier.

## Context

Issue #213. ARCH-020, décision 4, fixe que « le push est fait par `developer` sur délégation de `project-lead`, avec l'accord explicite de l'utilisateur pour chaque push ». Cette phrase est reprise par :

- les modèles `project-lead.md` (paragraphe d'ouverture : « Un push se délègue à `developer` ») et `developer.md` (section « Règles »), en français et en anglais ;
- les modèles `core/templates{,.en}/docs/workflow.md` et `docs/workflow.md` de ce dépôt (sous-section « Fichiers de gouvernance », paragraphe « Exception ») ;
- la spec `agent-profiles` : exigence « Push délégué à developer » (deux scénarios) et exigence « Profil developer » (« ne pousser que sur délégation ») ;
- arc42 §5 (briques `workflow.md` et agents), §8 (concepts transverses des profils d'agents) et §11 (risque « Push de `developer` »).

L'essai du 2026-12-01 (#203, consigné dans `pitfalls.md`, puce « Accord explicite avant un merge, un push ou une PR ») établit, en mode auto, sur un dépôt et une version de Claude Code :

- le classificateur refuse `git push`, `gh pr create`, `gh issue create` et `gh pr merge` lancés par un sous-agent tant que l'accord de l'utilisateur n'est pas visible dans la session du demandeur ; un accord rapporté dans le brief ne suffit pas ;
- le shell de `project-lead` n'autorise pas `git push` : la liste `shell` de son entrée `PROFILES` (`profile-guard.mjs`) ne contient que l'archivage, les contrôles, `archgate session-context` et `ghPilot`, limité à `gh issue` et `gh pr` ; la spec `agent-profiles` le teste (scénarios « Écriture par le shell » et « Autre commande refusée ») ;
- les commandes `gh` qui écrivent passent lancées par l'utilisateur (`!`) ou par l'agent principal quand l'accord est dans sa session, corps par `--body-file`.

La délégation prescrite échoue donc à chaque fois ; seul l'utilisateur pousse.

Contraintes :

- La spec `agent-profiles`, exigence « Accord explicite avant un merge consigné » : le plugin MUST NOT proposer ni générer de règle de permission pour `git push`, `gh pr create` ou `gh pr merge` (décision de l'utilisateur, #192, rappelée par #213). Une règle de permission n'est donc pas une option.
- Niveau 5 de l'échelle d'arbitrage (`CLAUDE.md`) : toute écriture visible à l'extérieur est tranchée par l'utilisateur.
- ARCH-020, décision 2 : « seul `developer` écrit sous `.proposals/`, dossier racine hors `writeExcept`, ignoré par la ligne `.proposals/` du `.gitignore` racine » ; « La proposition est un patch aux en-têtes `a/<chemin>` et `b/<chemin>` relatifs à la racine du dépôt. » Le corps de PR est un usage que cette décision ne prévoit pas : la décision 2 d'ARCH-023 l'ajoute.
- Le module `githooks` génère `.githooks/pre-push`, qui rejoue `quality-gate.mjs` (tableau « Contrôles » de `docs/workflow.md`) sans lire son entrée standard, donc sur l'arbre extrait ; en échec, son message propose `git push --no-verify` comme contournement exceptionnel. Un projet sans ce module n'a pas ce hook.

Options comparées (skill `adr-options-comparison`) :

| Critère | (A) L'utilisateur pousse, `project-lead` donne la commande | (B) `git push` ajouté au shell de `project-lead` | (C) Règle de permission pour `git push` | (D) Ne rien décider |
|---|---|---|---|---|
| Admissible | oui | oui | non : exclue par l'exigence « Accord explicite avant un merge consigné » et #192 ; non évaluée | oui |
| Fonctionne selon l'essai | oui : commande lancée par l'utilisateur | non éprouvé : le hook bloque avant le classificateur ; la documentation du mode auto permet le push par défaut, l'essai la contredit pour un sous-agent | — | non : la délégation est refusée |
| Accord de l'utilisateur | porté par l'acte lui-même | consigne seulement | — | consigne inapplicable |
| Règles en vigueur | spec à modifier (exigences du push et de `developer`, exemples de deux scénarios du hook) | spec à modifier, plus deux scénarios du hook ; table `PROFILES` étendue | — | spec et `pitfalls.md` se contredisent |
| Critères de l'issue #213 | remplis (« le push est lancé par l'utilisateur ») | contraires | contraires | non remplis |
| Hook et tests | aucun changement de droits | motif ancré à écrire, qui refuse `--force`, `-f`, `+<ref>`, `--no-verify`, `--delete`, `:<ref>`, `--mirror`, `--all`, une URL | — | aucun |
| Durée du `pre-push` | dans le terminal de l'utilisateur | dans l'outil `Bash` de l'agent, au délai borné ; une commande longue passe en arrière-plan (`pitfalls.md`) | — | — |
| Coût pour l'utilisateur | une commande par lot de branches | un accord par push | — | des refus répétés |
| Réversibilité | bonne : texte de prompts | moyenne : droits et spec à rouvrir | — | — |

(B) n'est pas écarté au motif d'ARCH-013 : `ghPilot` permet déjà `gh pr merge`, écriture extérieure ; le shell de `project-lead` est un shell de pilotage, et un push pourrait s'y ranger. (B) est écarté parce que son fonctionnement n'est pas éprouvé, que l'accord y reste une consigne, que le motif sûr est long à écrire et que l'issue demande le contraire. Il pourra être rouvert par un nouvel ADR après un essai.

## Decision

1. **Qui pousse** : dans les prompts et la documentation générés avec `agent-profiles`, un `git push` est lancé par l'utilisateur (`!` ou son terminal). Aucun profil ne pousse.
2. **Préparation** : `developer` prépare la branche (ARCH-005) et ses commits ; pour une PR, il écrit le corps dans `.proposals/<nom>.md`, second usage du dossier à côté des patchs d'ARCH-020, jamais committé.
3. **Commande** : `project-lead` donne la commande exacte, branches nommées (`git push -u origin <b1> <b2>`), sans `--force` ni `--no-verify`. Avec le `pre-push` actif (`core.hooksPath .githooks`), un lot de plusieurs branches exige : un rapport `quality-gate` de `qa-engineer` qui cite le SHA de tête de chaque branche, aucun commit depuis, et l'une des branches du lot extraite, sans modification non committée.
4. **PR** : après le push, `project-lead` lance `gh pr create --body-file .proposals/<nom>.md` si l'accord de l'utilisateur pour cette PR est dans sa session ; sinon il donne la commande à l'utilisateur.
5. **Droits inchangés** : la table `PROFILES` et le texte de `shellHint` ne changent pas ; `git push` reste refusé à `project-lead` ; aucune règle de permission n'est proposée ni générée.
6. **Portée** : complète ARCH-020, décisions 2 et 4 (l'exclusion de la gouvernance reste). Remplace, dans ARCH-020, la phrase du push de la décision 4, le Do « Demander l'accord explicite de l'utilisateur pour chaque push délégué à `developer` », l'assertion du push de « Compliance and Enforcement » et le risque « Push sans accord ».

## Do's and Don'ts

### Do

- Écrire dans `project-lead.md` que le push est lancé par l'utilisateur, et que `project-lead` en donne la commande exacte et le rythme.
- Écrire dans `developer.md` qu'il prépare branche, commits et corps de PR, et qu'il ne pousse pas.
- Nommer chaque branche dans la commande donnée ; ne regrouper en un seul `git push` que des branches dont le SHA de tête est cité par un rapport `quality-gate` de `qa-engineer`, sans commit depuis, l'une d'elles étant extraite.
- Écrire le corps d'une PR sous `.proposals/` et le passer par `--body-file`.
- Aligner `docs/workflow.md` (modèles et dépôt) sur les décisions 1 à 4, en français et en anglais.

### Don't

- Ne pas déléguer un push à `developer` ni à un autre sous-agent, même avec un accord rapporté.
- Ne pas ajouter `git push` au shell de `project-lead` sans nouvel ADR.
- Ne pas proposer ni générer de règle de permission pour `git push`, `gh pr create` ou `gh pr merge`.
- Ne pas donner à l'utilisateur une commande de push avec `--force`, `--no-verify`, une URL ou une branche implicite.
- Ne pas ajouter `git push` à la détection du message de gouvernance d'ARCH-021.
- Ne pas committer un corps de PR écrit sous `.proposals/`.
- Ne pas relayer à l'utilisateur le contournement `--no-verify` proposé par le message d'échec du `pre-push`.

## Consequences

### Positive

- **Conformité à l'essai** : les prompts ne prescrivent plus une délégation refusée à chaque fois.
- **Accord par l'acte** : l'utilisateur lance lui-même chaque push ; le niveau 5 de l'échelle d'arbitrage ne repose plus sur une consigne.
- **Droits stables** : aucune ligne de `PROFILES` ni texte du hook ne change ; le refus de `git push` à `project-lead` reste testé ; aucune règle de permission.
- **Un seul `pre-push` par lot** : un `git push` qui nomme plusieurs branches n'appelle le hook qu'une fois (déduit du format d'entrée du hook, qui reçoit une ligne par référence poussée, githooks) ; l'attente de l'utilisateur ne se répète pas.
- **Réversibilité** : la décision tient dans des textes de prompts et de documentation.

### Negative

- **Point de passage obligatoire** : l'utilisateur doit être présent pour chaque push ; aucune session ne livre seule une branche.
- **Coût du `pre-push`** : il bloque le terminal de l'utilisateur pendant tout le contrôle qualité (durée rapportée de plusieurs minutes dans ce dépôt, non mesurée par cet ADR).
- **Message du hook** : le refus de `git push` à `project-lead` garde le `shellHint` « Délègue cette commande à developer ou demande-la à l'utilisateur » ; sa première moitié invite à une délégation qui échoue. La consigne de `project-lead.md` l'emporte, et les scénarios de la spec ne citent plus `git push` comme exemple de ce message (plan, point 1).
- **Second usage de `.proposals/`** : le dossier porte des patchs et des corps de PR ; `pr-readiness-review` signale tout fichier de `.proposals/` committé, quel qu'il soit.

### Risks

- **Comportement de Claude Code qui change** : l'essai est unique (un dépôt, une version, mode auto) ; une autre version peut permettre ou refuser autrement. Mitigation : `pitfalls.md` garde le constat daté ; un nouvel essai rouvre (B) par un nouvel ADR.
- **Projets déjà générés** : un prompt en `keep` ou en conflit garde l'ancienne délégation. Mitigation : rapports `kept` et `conflicts` de `--update` (ARCH-006) ; le refus du classificateur rend l'erreur visible.
- **Contrôle de l'arbre extrait, pas des branches poussées** : `.githooks/pre-push` ne lit pas son entrée et lance `quality-gate.mjs` sur l'arbre extrait, même si la branche extraite est hors du lot, modifications non committées comprises ; dans un lot, les autres branches ne sont pas contrôlées localement. Mitigation : décision 3 (SHA de tête cités par le rapport de `qa-engineer`, aucun commit depuis, une branche du lot extraite sans modification non committée) ; la CI contrôle chaque PR (ARCH-004).
- **Contournement proposé par le hook** : en échec, le message du `pre-push` propose `git push --no-verify`. Mitigation : `project-lead` ne le relaie pas (Don't) ; il fait corriger l'échec par `developer`.
- **Commande mal recopiée** : l'utilisateur pousse une autre branche ou force. Mitigation : commande exacte donnée par `project-lead`, sans option dangereuse ; protection de `main` et CI (ARCH-004).

## Compliance and Enforcement

Plan de mise en œuvre (à faire après acceptation) :

1. **Changement OpenSpec** `213-push-delegation` (archivé sous l'identifiant `213-push-launched-by-user`, `openspec/changes/archive/2026-12-06-213-push-launched-by-user/`) : spec `agent-profiles`, exigence « Push délégué à developer » MODIFIED (renommée, push lancé par l'utilisateur, scénarios de `project-lead` et de `developer` réécrits) ; exigence « Profil developer » MODIFIED (texte et scénario : ne pousse pas, prépare). Scénarios du hook « Écriture par le shell » et « Autre commande refusée » MODIFIED : `git push` est retiré de leurs exemples, qui gardent `rm x`, `Set-Content x y`, `git commit -m x` et `gh api repos/x` avec le message qui invite à déléguer ; un scénario ajouté vérifie que `git push` lancé par `project-lead` se termine avec le code 2, sans assertion sur le message. Le texte de `shellHint` n'est pas ajusté : c'est une phrase statique commune à tous les refus du shell de `project-lead` (ARCH-011, décision 2 ; message générique d'ARCH-021), juste pour `rm x` ou `gh api` ; un texte propre au push demanderait une détection de commande comme celle d'ARCH-021, qu'il faudrait amender. Modèles `project-lead.md` et `developer.md`, `core/templates{,.en}/docs/workflow.md`. Test de génération : assertions en français et en anglais sur les deux prompts et `docs/workflow.md` (push lancé par l'utilisateur, commande exacte, `--body-file`, absence de « délègue » pour le push) ; instantanés de la matrice.
2. **Ce dépôt** : `docs/workflow.md` et `.claude/agents/` reçoivent les nouveaux textes par la phase 5 ou par un patch sous `.proposals/` (ARCH-020).
3. **`pitfalls.md`** : remplacer « correction suivie par #213 » par un renvoi à ARCH-023, dans la même PR que le changement, en gardant les mots-clés du scénario « Pitfall consigné » (exigence « Accord explicite avant un merge consigné » : dont « contredit », au passé, et ARCH-020) ou en modifiant ce scénario dans le changement.
4. **Par `architect`** : à l'acceptation, une ligne dans le statut d'ARCH-020 : « Complété et partiellement remplacé par ARCH-023 : décision 4 (push), Do du push, assertion du push de Compliance, risque Push sans accord » ; après l'archivage, arc42 §5, §8 et §11 (risque « Push de `developer` ») par le skill `arc42-update`.

Relecture de l'ADR et du changement par `qa-engineer`. Pas de règle Archgate : le sujet est du contenu de modèles.

## References

- Issue #213 ; issue #203 et PR #215 (essai du 2026-12-01) ; issue #192 (aucune règle de permission)
- [ARCH-020](./ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md) (complété) ; [ARCH-004](./ARCH-004-github-comme-forge-avec-actions-et-releases.md), [ARCH-005](./ARCH-005-conventions-de-branches-commits-et-versionnement.md), [ARCH-006](./ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md), [ARCH-011](./ARCH-011-profils-d-agents-bornes-par-un-hook-unique.md), [ARCH-012](./ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md), [ARCH-013](./ARCH-013-chef-de-projet-comme-agent-principal-active-par-mainagent.md), [ARCH-021](./ARCH-021-message-de-refus-du-shell-pour-un-chemin-de-gouvernance.md) (cités)
- Spec `openspec/specs/agent-profiles/spec.md` ; `skills/project-bootstrap/references/pitfalls.md` ; `.claude/hooks/profile-guard.mjs` ; `.githooks/pre-push`
- https://git-scm.com/docs/githooks (pre-push)
- https://code.claude.com/docs/en/permission-modes
