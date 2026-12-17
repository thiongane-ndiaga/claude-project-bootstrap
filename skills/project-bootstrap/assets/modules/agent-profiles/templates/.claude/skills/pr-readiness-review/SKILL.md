---
name: pr-readiness-review
description: Vérifier avant d'ouvrir ou de fusionner une PR que la chaîne issue, changement, branche, PR et ADR est complète, que le modèle de PR est rempli et que la CI est verte. Lecture seule : rend un tableau maillon, statut, correction. Lancée par `qa-engineer`.
---

# Contrôle de la PR avant le merge

Contrôle décrit dans `docs/workflow.md`. Tu ne modifies rien et tu n'utilises aucune commande `gh` qui écrit.

@@module:issue-source
- Branche courante (`git branch --show-current`) au format `<type>/<issue>-<slug>`.
@@end
@@module:jira-source
- Branche courante (`git branch --show-current`) au format `<type>/<CLE-N>-<slug>`.
@@end
@@module:dependabot
@@module:issue-source
- Exception : une branche `dependabot/…` (titre `ci(deps): …`) ne suit pas `<type>/<issue>-<slug>` et n'a ni issue ni `Closes #N`.
@@end
@@module:jira-source
- Exception : une branche `dependabot/…` (titre `ci(deps): …`) ne suit pas `<type>/<CLE-N>-<slug>` et n'a ni issue ni `Refs <CLE-N>`.
@@end
@@end
@@module:release
@@module:issue-source
- Exception : une branche `release-please--…` (titre `chore(main): release X.Y.Z`) ne suit pas `<type>/<issue>-<slug>` et n'a ni issue ni `Closes #N`.
@@end
@@module:jira-source
- Exception : une branche `release-please--…` (titre `chore(main): release X.Y.Z`) ne suit pas `<type>/<CLE-N>-<slug>` et n'a ni issue ni `Refs <CLE-N>`.
@@end
@@end
@@module:issue-source
- Exception : une PR de mise à jour du plugin, reconnue à un titre qui commence par `chore: update project-bootstrap to` ou à une branche qui commence par `chore/update-bootstrap-`, ne suit pas `<type>/<issue>-<slug>` et n'a pas d'issue propre (pas de `Closes #N`). Forme attendue : branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, une ligne `Refs #N` par issue du titre. Elle est « incohérent » si son titre n'a pas la forme `chore: update project-bootstrap to <version>` avec la version de sa branche, si sa branche n'est pas `chore/update-bootstrap-<version>`, si son corps porte `Closes #N` ou si les numéros du titre diffèrent des lignes `Refs #N`.
@@module:openspec
  Elle n'a pas de changement OpenSpec.
@@end
@@module:jira
  Avec le module `jira`, le contrôle `scripts/check-jira-key.mjs` du job `pr-title` refuse cette PR : aucun contournement n'est fourni.
@@end
@@end
@@module:openspec
@@module:issue-source
- Changement OpenSpec `openspec/changes/<issue>-<slug>/` (ou archivé sous `openspec/changes/archive/`) dont `proposal.md` commence par `Issue: #<issue>` et `ADR: …`.
@@end
@@module:jira-source
- Changement OpenSpec `openspec/changes/<cle-n>-<slug>/` (ou archivé sous `openspec/changes/archive/`) dont `proposal.md` commence par `Ticket: <CLE-N>` et `ADR: …`.
@@end
@@end
@@module:archgate
- Chaque ADR cité existe (`archgate adr show <id>`).
@@end
- Commits au format Conventional Commits (`git log main..HEAD --oneline`).
- Fichiers de gouvernance : liste les fichiers de la branche (`git diff --name-only main...HEAD`) et relève ceux dont le chemin, comparé depuis la racine du dépôt sans tenir compte de la casse, est `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `release-please-config.json`, `.release-please-manifest.json`, `openspec/config.yaml` ou `openspec/config.yml`, ou se trouve sous `.archgate/`, `.bootstrap/`, `.claude/`, `.github/`, `.githooks/`, `openspec/schemas/` ou `.proposals/` (l'exclusion des modèles du plugin tient au premier segment du chemin : un chemin qui commence par `skills/` n'est ni `.claude/…`, ni `.github/…`, ni `docs/workflow.md` ; `skills/…/templates/docs/workflow.md` et `skills/…/templates/.claude/agents/x.md` ne sont pas relevés). Exclus : `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/` et `.git/` (absent de `git diff --name-only` : c'est le dépôt lui-même, non un fichier suivi). Les trois points de `main...HEAD` comparent la branche à son point de départ commun avec `main` : seul ce que la branche a changé est relevé, même si `main` a avancé ; `main..HEAD` (deux points), utilisé pour les commits, liste les commits de la branche.
- Origine des fichiers de gouvernance : pour chaque fichier relevé, la PR cite une origine admise : proposition appliquée par l'utilisateur, phase 5 du plugin, session sans agent principal, `openspec update`, écriture d'Archgate, PR Dependabot ou PR de release-please. Sans trace, le maillon est « manquant » (correction : demander la trace à l'auteur). Un fichier sous `.proposals/` est toujours signalé : ajouté malgré le `.gitignore` (`git add -f`), il est à retirer par `git rm --cached`. Pour `.bootstrap/`, une ligne « `.bootstrap/base/` : phase 5 » suffit seulement si `git log main..HEAD -- .bootstrap/base/` ne liste que des commits que la PR attribue à la phase 5 et si `.bootstrap/manifest.json` change dans la branche, tracé seul ; sinon chaque base est tracée. `manifest.json`, `checks.json` et `run-checks.mjs` sont tracés chacun, jamais avec les bases.
@@module:issue-source
- PR éventuelle (`gh pr view` et `gh pr checks`) : titre Conventional Commits, `Closes #<issue>` dans le corps (`Refs #N` à la place de `Closes #<issue>` pour une PR de mise à jour du plugin), checklist du modèle remplie, checks verts.
@@end
@@module:jira-source
- PR éventuelle (`gh pr view` et `gh pr checks`) : titre Conventional Commits, `Refs <CLE-N>` dans le corps, checklist du modèle remplie, checks verts.
@@end
- Le contrôle qualité passe (mêmes commandes que `.claude/hooks/quality-gate.mjs`).
@@module:arc42
- Si le changement touche l'architecture : sections arc42 impactées citées dans la PR.
@@end
- Rends un tableau maillon / statut (OK, manquant, incohérent) / correction proposée.
