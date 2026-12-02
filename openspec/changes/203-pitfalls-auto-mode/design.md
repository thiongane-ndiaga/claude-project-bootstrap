## Context

La puce « Accord explicite avant un merge (#192) » de `skills/project-bootstrap/references/pitfalls.md` (ligne 27) dit qu'un push vers le dépôt courant n'est pas bloqué par défaut en mode auto (documentation de Claude Code consultée le 2026-11-29, effet non éprouvé). L'exigence en vigueur « Accord explicite avant un merge consigné » (`openspec/specs/agent-profiles/spec.md`) impose cette formule, et le test de lecture de `pitfalls.md` (`tests/scaffold.test.mjs`, lignes 3079 à 3085) en vérifie les mots-clés. L'essai du 2026-12-01 a éprouvé le contraire pour un sous-agent. Ce changement ne touche ni modèle, ni générateur, ni ADR.

## Decisions

### D1. Puce réécrite et mots-clés du test

Le texte de la puce (une seule ligne, à la place de la ligne 27 ; la ligne 26 sur `gh repo create --push` reste) :

> - Accord explicite avant un merge, un push ou une PR (#192, #203) : Claude Code demande l'accord explicite de l'utilisateur avant un merge, ce qui est voulu (`CLAUDE.md`, Règles : toute commande `gh` qui écrit), et le projet l'exige pour chaque push (ARCH-020, décision 4). Constat éprouvé le 2026-12-01 en mode auto : le classificateur refuse `git push`, `gh pr create`, `gh issue create` et `gh pr merge` lancés par un sous-agent tant que l'accord de l'utilisateur n'est pas visible dans la session du demandeur ; `gh run rerun` et `gh pr update-branch` sont passés pour un sous-agent. Les commandes `gh` qui écrivent (PR, issue, merge) passent lancées par l'utilisateur lui-même (`!`) ou par l'agent principal quand l'accord est dans sa session (corps par `--body-file`). Un `git push` n'est lancé que par l'utilisateur (`!`) : un sous-agent est refusé, et le shell de l'agent principal n'autorise pas `git push` (`.claude/hooks/profile-guard.mjs`, liste de `project-lead`). La documentation de Claude Code (consultée le 2026-11-29) dit qu'un push vers le dépôt courant est autorisé par défaut en mode auto : elle n'est valable que comme documentation, l'essai la contredit pour un sous-agent. Le plugin ne propose aucune règle de permission pour contourner ces refus, et le générateur n'en écrit aucune pour `git push`, `gh pr create` ni `gh pr merge`.

Mots-clés du test (sous-chaîne, sans casse, dans une même puce), avant : `merge`, `accord explicite`, `push`, `mode auto`, `non éprouvé`, `aucune règle de permission`, `claude.md`, `arch-020`, `2026-11-29`. Après : `merge`, `accord explicite`, `push`, `git push`, `mode auto`, `éprouvé`, `sous-agent`, `session`, `utilisateur`, `contredit`, `aucune règle de permission`, `claude.md`, `arch-020`, `2026-11-29`, `2026-12-01`. Comme `éprouvé` est une sous-chaîne de `non éprouvé`, le test vérifie aussi l'absence de `non éprouvé` et de `pas bloqué par défaut` dans la puce ; les mots `sous-agent`, `session`, `contredit` et `2026-12-01` font échouer le test sur l'ancienne puce. Les contrôles de la puce sur `gh repo create --push` (distincte de la nouvelle), de « non décidé » et de « constatée et reproduite », et le test des réglages générés (aucune règle sur push, PR ni merge) restent inchangés.

La documentation officielle n'est citée que comme documentation (« autorisé par défaut ») : le constat éprouvé porte sur un sous-agent, et la puce ne généralise pas à l'agent principal, pour lequel l'essai a seulement montré qu'une commande `gh` passe quand l'accord est dans sa session.

**Preuve que l'agent principal ne lance pas `git push`** (hook `skills/project-bootstrap/assets/modules/agent-profiles/templates/.claude/hooks/profile-guard.mjs`) : l'entrée `project-lead` de la table (lignes 169 à 171) n'autorise que `openspec archive <id> --yes`, `quality-gate`, `run-checks`, `archgate review-context`, `archgate session-context` et `ghPilot`. `ghPilot` (lignes 28 à 54) ne reconnaît que `gh issue|pr` avec les verbes `create`, `comment`, `edit`, `close`, `reopen`, `merge`, `ready` (ligne 21) ; aucun `git push`. Toute autre commande retombe sur `read-only-bash.mjs`, dont la liste blanche git (ligne 19 du modèle du module `claude`) se limite à `status`, `diff`, `log`, `show`, `rev-parse`, `ls-files` et `branch --show-current`. Le modèle anglais est identique en structure.

### D2. Exigence modifiée, nom conservé

« Accord explicite avant un merge consigné » est remplacée sous le même nom (delta MODIFIED) : le texte (moins de 500 caractères) remplace « n'est pas bloqué par défaut en mode auto (effet non éprouvé, accord requis par ARCH-020) » par le constat du 2026-12-01, dont le fait qu'un `git push` n'est lancé que par l'utilisateur ; les deux scénarios sont repris, « Pitfall consigné » avec les mots-clés de D1 et « Aucune règle générée » à l'identique.

### D3. Aucun ADR, aucune règle de permission

Décision de l'utilisateur (ARCH-021, niveau 4, déjà prise) : le plugin ne documente ni n'écrit aucune règle de permission pour `git push`, `gh pr create`, `gh pr merge` (ni `gh issue create`). La puce décrit un fait observé et ce qui passe ; elle ne dit pas comment contourner le classificateur par un réglage. ARCH-020 (décision 4 : accord explicite pour chaque push) n'est pas modifié. Aucun nouvel ADR n'est nécessaire : le changement corrige un constat dans un document de référence.

### D4. Texte généré inchangé

`pitfalls.md` est une référence du skill, pas un modèle : aucun fichier de `assets/modules/` ne change, donc aucun instantané de `tests/snapshots/`, aucun projet généré ni le manifeste. Le `CLAUDE.md` du dépôt et `docs/workflow.md` ne citent pas la puce.

### D5. arc42

`docs/architecture/arc42/` ne contient pas « non éprouvé » (recherche faite). La ligne du risque « Push de `developer` » de §11 cite `pitfalls.md` (« consigne l'accord explicite demandé avant un merge ; le plugin ne propose aucune règle de permission ») : elle reste exacte mais ignore le refus d'un sous-agent. `architect` peut la compléter par `arc42-update` après l'archivage (tâche hors apply).

## Risks / Trade-offs

- Le constat vient d'un essai unique (2026-12-01, un seul dépôt, une version de Claude Code) : le classificateur peut changer. La puce date le constat ; la puce garde la documentation citée comme documentation.
- Un test par mots-clés ne vérifie pas le sens (un mot peut figurer dans une phrase fausse) : relecture par `qa-engineer`.

## Open Questions

Aucune pour ce changement. Hors périmètre : la consigne « un push se délègue à `developer` » (ARCH-020, décision 4 ; `project-lead.md`) est en tension avec le constat (un push de sous-agent est refusé en mode auto). Elle fait l'objet d'une issue de suite, ouverte par le chef de projet ; ce changement ne modifie ni l'ADR ni `project-lead.md`.
