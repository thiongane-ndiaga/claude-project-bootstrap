# 8. Concepts transverses

> Règles et solutions qui s'appliquent à plusieurs briques.

- Modèle de domaine : quels concepts métier et quelles règles transverses ?
- Persistance, sécurité, gestion des erreurs, journalisation, internationalisation, tests : quelle approche pour chacun ?
- Quelles de ces règles sont vérifiées automatiquement par `archgate check` ?

## Résolution des CLI d'outillage

Les appels `openspec` et `archgate` sont identiques dans tous les modes ; jamais de `npx` dans les fichiers générés. En `local`, `node_modules/.bin` est placé dans le `PATH` par le hook qualité, la CI et l'audit (construit avec `path.delimiter`, clé `PATH` retrouvée sans tenir compte de la casse). Un hook `SessionStart` (`session-path.mjs`) l'ajoute aussi au `PATH` de l'outil Bash des sessions Claude Code via `CLAUDE_ENV_FILE` (ligne en syntaxe Bash, séparateur `:`) : `claude` suffit. L'outil PowerShell et le terminal personnel ne reçoivent pas ce `PATH` : `npm run claude` ou `npx`. Aucun `sudo` n'est proposé.

Sur un agent Jenkins auto-hébergé (`Jenkinsfile`), le préfixe global de npm n'est ni modifié ni exigé inscriptible. Hors du mode `local`, chaque CLI active s'installe à sa version épinglée par `npm install -g --prefix "$WORKSPACE/.ci-tools"`, et `.ci-tools/bin` est placé en tête du `PATH` du pipeline, donc aussi pour `run-checks`. En `local`, `npm ci` s'exécute et `node_modules/.bin` est placé en tête du `PATH`. Voir [ARCH-007](../adrs/ARCH-007-installation-des-cli-d-outillage.md) (décision 6).

## Jenkinsfile, complément de `ci.yml`

- Le `Jenkinsfile` du module optionnel `jenkins` rejoue les contrôles de `.github/workflows/ci.yml` (Node, titre de PR, CLI d'outillage, `openspec validate`, `archgate check`, chaîne d'outils, `run-checks.mjs`) ; `ci.yml` est la CI de référence. Un test compare les commandes et les versions des deux fichiers.
- Le titre de PR, contrôlé par l'auteur, est passé par `withEnv` à un `sh` en guillemets simples, sans interpolation dans la commande.
- `scripts/jenkins-setup.sh` est un fichier du projet (`owned`) : le projet y installe la chaîne d'outils de sa stack sans modifier le `Jenkinsfile` ni créer de conflit de fusion ([ARCH-006](../adrs/ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md)).
- Le module n'écrit rien dans `settings.json`, ne pose aucun hook, aucun secret et aucune question de phase 0 ([ARCH-010](../adrs/ARCH-010-modules-auto-decrits.md)).
- L'audit (`audit.mjs`), module actif, reconnaît par leur préfixe `continuous-integration/jenkins/` les contextes exigés par la protection de branche, sans les comparer aux jobs, et lit les versions du `Jenkinsfile` (hors mode `local`) dans `checkVersions`.

Sources : changements OpenSpec `24-jenkins-module` (issue #24) et `147-audit-jenkinsfile` (issue #147).

## Analyse Sonar optionnelle

- Le job `sonar` de `ci.yml` est inactif sans jeton : l'étape d'analyse est conditionnée par `env.SONAR_TOKEN != ''` (un secret ne se teste pas dans un `if` de job). Sans secret (projet neuf, PR de fork, PR de Dependabot) le job reste vert et une étape `::notice::` le signale ; l'étape est aussi sautée sur l'événement `edited` d'une PR.
- La quality gate n'est pas bloquante : pas de `sonar.qualitygate.wait`, le job ne rougit pas pour elle. Pour bloquer sur la gate, `docs/sonar.md` indique le contexte posté par SonarCloud à exiger ; l'audit le classe « autre application, non comparable ».
- En mode `server`, l'analyse se limite à l'événement `push` : l'analyse des branches et des PR est réservée aux éditions commerciales de SonarQube Server.
- Le plugin n'écrit aucun secret : `SONAR_TOKEN` (et la variable `SONAR_HOST_URL` en `server`) sont créés par l'utilisateur, ce qui vaut accord explicite au sens d'ARCH-004. `SKILL.md` les range dans ce qui reste manuel.
- `sonar-project.properties` est un fichier du projet (`owned`) ; ses exclusions écartent les fichiers d'outillage des mesures. Passer de `cloud` à `server` par `--update` laisse ces propriétés intactes.

Source : changement OpenSpec `22-sonar-module` (issue #22). Voir [ARCH-004](../adrs/ARCH-004-github-comme-forge-avec-actions-et-releases.md) et [ARCH-006](../adrs/ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md).

## Statut du Project par une Action optionnelle

- Répartition : *Todo* et *Done* reviennent aux workflows intégrés du Project (auto-add, *Item added*, *Item closed*, *Pull request merged*) ; *In Progress* et *In Review* au workflow `project-status.yml` du module `projects`. Aucun workflow intégré ne réagit à la création d'une branche, et `GITHUB_TOKEN` n'accède pas aux Projects.
- Valeurs lues à l'exécution, jamais à la génération : secret `PROJECT_TOKEN` (PAT classique, scopes `project`, `repo` et `read:org` : l'essai du changement `225-project-token-read-org-scope` a montré que `read:org` est exigé en plus, y compris pour un Project de compte personnel, et n'a pas retiré `repo`, dont le rôle reste à confirmer séparément ; `read:org` élargit le jeton à la lecture de l'appartenance de son titulaire aux organisations ; un PAT fine-grained n'accède pas aux Projects d'un compte personnel), variable `PROJECT_NUMBER`, variable facultative `PROJECT_OWNER` avec repli sur `github.repository_owner`. Le plugin n'écrit aucun jeton : la création du secret par l'utilisateur vaut accord explicite au sens d'ARCH-004, comme `SONAR_TOKEN`.
- Même motif que le job `sonar` : présence testée par `env` dans une condition d'étape, jamais dans un `if` de job ; `GH_TOKEN` posé sur la seule étape de mise à jour ; `permissions: {}` ; nom de branche passé par l'environnement, aucun `${{` dans un bloc `run:`.
- Déclencheurs : `create` d'une branche (premier push ou création distante) et `pull_request` (`opened`, `reopened`, `ready_for_review`, `converted_to_draft`, `closed` sans merge) ; ni `push`, ni `synchronize`, ni `pull_request_target`, ni `workflow_dispatch`.
- Cible dérivée de l'état : l'issue lue dans la branche (`^[a-z]+/([0-9]+)-`) ; issue fermée ou carte en *Done*, rien ; PR ouverte hors brouillon, du dépôt et non d'un fork, qui a cette branche pour tête, *In Review* ; sinon *In Progress* ; aucune écriture si la carte a déjà ce statut. L'écriture passe par la seule mutation GraphQL `updateProjectV2ItemFieldValue`.
- Concurrence : groupe `project-status-${{ github.head_ref || github.ref_name }}`, sans annulation. Il met en file sans garantir l'ordre ; c'est la lecture de l'état à chaque exécution qui rend l'ordre des événements sans effet.
- Erreurs : une configuration absente (secret, `PROJECT_NUMBER`, issue introuvable, carte ou option *In Review* absente) donne une notice et un succès ; un jeton configuré mais inopérant (refusé, expiré, scope insuffisant, dépôt inaccessible) fait échouer l'étape avec un message fixe qui nomme `PROJECT_TOKEN`, ses scopes `project`, `repo` et `read:org`, puis `PROJECT_OWNER` ; `unknown owner type`, message fourre-tout de `gh` (scope `read:org` manquant, peut-être aussi `PROJECT_OWNER` mal écrit), est classé dans ce cas. Toute autre erreur de `gh` fait aussi échouer l'étape, avec un message fixe qui nomme `PROJECT_TOKEN`, `PROJECT_NUMBER` et `PROJECT_OWNER`. Aucun message ne reproduit la réponse brute de l'API.
- Sans secret : workflows intégrés seuls, *In Progress* et *In Review* à la main. Avec le secret : option *In Review* à ajouter au champ Status et workflow intégré « Pull request linked to issue » à désactiver à la main (`references/github-setup.md`, étape 4).
- Périmètre : Projects de comptes personnels ; les organisations (GitHub App) relèvent d'une version suivante.

Source : changement OpenSpec `175-project-status-action` (issue #175). Voir [ARCH-019](../adrs/ARCH-019-statuts-in-progress-et-in-review-du-project-par-une-action-optionnelle.md) et [ARCH-004](../adrs/ARCH-004-github-comme-forge-avec-actions-et-releases.md).

## Source du besoin : GitHub ou Jira

- Le projet choisit sa source du besoin (`jiraSource`, `github` par défaut). En `jira`, la branche est `<type>/<CLE-N>-<slug>`, le corps de PR dit `Refs CLE-N` (le ticket se ferme dans Jira) et `proposal.md` porte `Ticket: CLE-N`. Le moteur de blocs n'ayant pas de négation, deux pseudo-modules complémentaires (`jira-source`, `issue-source`) sélectionnent la variante d'un modèle.
- Contrôle par l'environnement : `scripts/check-jira-key.mjs` cherche la clé, comme mot entier, dans le titre de la PR et la branche. Le titre (`PR_TITLE`) et la branche (`HEAD_REF`) passent par des variables d'environnement, jamais interpolés dans le shell ([ARCH-004](../adrs/ARCH-004-github-comme-forge-avec-actions-et-releases.md)). Les branches `dependabot/` et `release-please--` sont exemptées. Le scope de `check-pr-title.mjs` reste `[a-z0-9-]+` : la clé va dans la description du titre. Sans clé de projet configurée, toute clé `[A-Z][A-Z0-9]+-N` est acceptée, au risque de faux positifs.
- Id OpenSpec en minuscules : OpenSpec refuse les majuscules, l'id est donc `<cle-n>-<slug>` (`abc-12-import`) alors que la branche garde la casse de la clé.
- Table de lecture, substitut à la réécriture : la prose qui dit encore « issue » (profils, ARCH-004) n'est pas réécrite en mode `jira`. `docs/jira.md` donne la correspondance (issue vers ticket, `#N` vers `CLE-N`, `Closes #N` vers `Refs CLE-N`, `gh issue` non utilisable) et `CLAUDE.md` y renvoie. En `jira`, les agents ne lisent pas Jira : `spec-review` et `spec-reviewer` demandent le texte du ticket.
- Les « Autolink references » du dépôt et la fermeture des tickets sont des étapes manuelles ; le plugin ne synchronise rien avec Jira.

Source : changement OpenSpec `23-jira-module` (issue #23). Voir [ARCH-017](../adrs/ARCH-017-source-du-besoin-github-ou-jira-au-choix-par-projet.md).

## GitLab, hébergement seulement

- GitLab n'héberge que le code : le module `gitlab`, exclusif de `github`, ne génère ni GitLab CI ni release ni tableau de projet, et aucun profil d'agent n'a de variante `glab`. Les modules `release`, `projects` et `dependabot` restent réservés à `github`.
- CI : le `Jenkinsfile` du module `jenkins` est la seule CI d'un projet GitLab (il exige `github` ou `gitlab`, `requiresAny`). Il n'y est pas le « complément de `ci.yml` » décrit ci-dessus ; `gitlab` sans `jenkins` est accepté mais le projet n'a alors aucune CI, ce que `docs/gitlab.md` dit.
- Variante par module plutôt que gabarits paramétrés : une variante GitLab s'écrit en bloc `@@module:gitlab` ou `@@module:forge`, pas en variable de vocabulaire PR/MR. Le moteur de blocs n'ayant pas de négation, le pseudo-module `not-gitlab` complète `gitlab`.
- Table de lecture, substitut à la réécriture : les modèles gardent « PR » et « `gh` » ; `docs/gitlab.md` donne PR vers MR et `gh` vers `glab`. `Closes #N` s'écrit pareil sur GitLab, et `jiraSource: github` désigne les issues de la forge.
- ADR de forge sous `forge` : ARCH-004 et ARCH-005 se génèrent avec `github` ou `gitlab` ; sous `gitlab`, ARCH-004 décrit GitLab et Jenkins, sans fichier de règles (`rules: false`).
- Audit et reprise : les contrôles de forge de l'audit sont non vérifiables avec `gitlab` et les étapes de forge du skill sont manuelles (`phase2-gitlab`) ; l'acceptation des ADR par merge request (`phase4-adr`) s'applique aux deux forges.
- Confiance des MR de fork : le `Jenkinsfile` d'une MR de fork s'exécute avec les identifiants du job ; `docs/jenkins.md` demande de régler la confiance dans GitLab Branch Source.
- Le contrôle du titre refuse une MR en brouillon (`Draft:`) ; documenté dans `docs/gitlab.md`.

- Jira et Sonar sur Jenkins avec GitLab : `sonar` et `jira` exigent `github` ou `jenkins` (`requiresAny`). Avec `gitlab`, le `Jenkinsfile` gagne les étapes `Clé Jira` et `Sonar` ; avec `github`, il ne change pas, car `ci.yml` porte déjà ces contrôles et les doubler produirait deux analyses concurrentes et consommerait le quota.
- Étape `Sonar` : conditionnée par `SONAR_ENABLED` (inactive sans la variable), exclue pour les merge requests de fork (`CHANGE_FORK`) car le code du fork s'exécute avant l'étape, qui détient le jeton. Le jeton est lu par `withCredentials` (identifiant `SONAR_TOKEN`) et `sh` entre guillemets simples, sans interpolation Groovy. En `server`, analyse de `main` seulement et refus de lancer `sonar-scanner` sans `SONAR_HOST_URL`, pour qu'un jeton de serveur interne ne parte pas vers SonarCloud.
- `SONAR_ENABLED` est une convention du plugin, pas un réglage natif de Jenkins ; elle et `SONAR_HOST_URL` se posent dans l'environnement global ou du dossier. Leur création et celle de l'identifiant valent accord explicite au sens d'ARCH-004, comme le secret `SONAR_TOKEN` avec GitHub.
- Avec `gitlab`, le lien Jira passe par l'intégration Jira de GitLab (réglage du projet, manuel) ; le plugin ne synchronise rien.

Sources : changements OpenSpec `25-gitlab-module` (premier lot) et `25-gitlab-sonar-jira` (second lot), issue #25. Voir [ARCH-018](../adrs/ARCH-018-gitlab-comme-forge-d-h-bergement-seulement.md), [ARCH-017](../adrs/ARCH-017-source-du-besoin-github-ou-jira-au-choix-par-projet.md) et [ARCH-004](../adrs/ARCH-004-github-comme-forge-avec-actions-et-releases.md).

## Réglage de squash du dépôt GitHub

- Le squash du dépôt prend le titre de la PR seul (`squash_merge_commit_title=PR_TITLE`, `squash_merge_commit_message=BLANK`) : le titre de la PR, déjà contrôlé comme Conventional Commit, est le commit de squash. Sans ce réglage, un `Closes #N` d'un commit est copié dans le commit de squash puis dans la PR de release-please, que GitHub compte comme seconde PR fermante, et un workflow intégré du Project remet la carte en « In Progress ».
- Convention : `Closes #N` s'écrit dans le corps de la PR, jamais dans un commit ; les commits portent `Refs #N`. `docs/workflow.md` et ARCH-005 générés (avec `github`) et ceux du plugin le disent. En mode `jira`, la clé doit figurer dans le titre de la PR, car les `Refs` des commits n'arrivent pas sur `main`.
- Application : le skill règle le squash à la mise en place GitHub (`references/github-setup.md`, avec accord) ; la migration `0004-squash-title-only` et l'audit `--forge` rattrapent un dépôt existant. L'audit signale l'écart, le déclare non vérifiable si les champs de squash sont absents de la réponse (droits insuffisants) et note un squash désactivé (`allow_squash_merge: false`).
- Migration consignée : `migrate.mjs` ne rejoue pas une migration déjà consignée alors que l'audit la recalcule ; la correction de l'audit cite donc aussi la commande directe (`gh api -X PATCH`) de chaque action, pour toutes les migrations.
- GitLab est hors périmètre : `docs/gitlab.md` demande de régler le squash avec le titre de la MR.

Source : changement OpenSpec `156-squash-setting` (issue #156). Voir [ARCH-005](../adrs/ARCH-005-conventions-de-branches-commits-et-versionnement.md).

## Internationalisation de la documentation générée

- L'arborescence est le contrat : les noms de fichiers sont identiques dans toutes les langues, y compris les slugs français d'arc42 et des ADR.
- Le vocabulaire du statut d'un ADR suit la langue du projet (`## Statut` / `## Status`, `Accepté` / `Accepted`) ; la règle ARCH-003 de chaque langue accepte le sien.
- Parité contrôlée par les tests : mêmes marqueurs `@@module` et paramètres `{{…}}`, mêmes squelettes de code (chaînes et commentaires retirés), règles `.rules.ts` comparées sans chaînes, commentaires ni regex. Un modèle sans version traduite ne contient aucune lettre accentuée.
- La génération est reproductible par langue, donc valable comme base de fusion de `--update` ([ARCH-006](../adrs/ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md)).

Voir [ARCH-008](../adrs/ARCH-008-modeles-de-documentation-par-langue.md).

## Base de fusion et `keep`

- La base `.bootstrap/base/<chemin>.base` est écrite avec le contenu produit par le modèle (LF), dont l'empreinte devient `generated` de l'entrée du manifeste ; elle n'est valide que si son empreinte égale `generated`, sinon elle est ignorée et, pour un fichier modifié dont le modèle a changé, signalée `baseInvalid` ; un fichier modifié dont le modèle est inchangé est `customized` et sa base est réécrite, sans signalement ([ARCH-006](../adrs/ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md), décisions 1 et 2).
- Pendant `keep`, `generated` reste figé et désigne la base du fichier ; seul `sha256` suit le fichier du projet. Retirer un fichier de `keep` suffit à le rendre réconciliable : il est fusionné à trois voies à partir de sa dernière base, avec les changements du modèle accumulés depuis. Sans base (fichier dans `keep` dès la première génération), il reste en conflit jusqu'à `--adopt` ou jusqu'à ce que le fichier égale le modèle (il est alors `identical`, sa base est écrite et son entrée passe à `created`), sans adoption implicite.
- Les fichiers `owned` et ceux fusionnés par lignes ou JSON n'ont pas de base et gardent leur mécanisme propre, dans `keep` comme hors de `keep`.

Détail dans [`versioning.md`](../../../skills/project-bootstrap/references/versioning.md). Source : changement OpenSpec `170-keep-removed-reconcile` (issue #170).

## Propriété des fichiers par module

- Un fichier appartient au module qui le déclare ; `when` ne liste que les modules supplémentaires nécessaires. Les ADR d'outillage ARCH-001 à ARCH-005 appartiennent à `archgate`, les formulaires d'issues à `github`, les fichiers transverses à `core`.
- `.claude/settings.json`, `package.json`, `.bootstrap/manifest.json`, `.bootstrap/base/**`, `.bootstrap/local/**` et `.git/**` sont réservés au générateur : un module ne peut pas les déclarer.
- Les liens symboliques ne sont pas suivis dans un dossier de module.
- Un fichier est généré si son module propriétaire et tous ses `when` sont actifs ; les instantanés de la matrice le vérifient.

Voir [ARCH-010](../adrs/ARCH-010-modules-auto-decrits.md).

## Reprise et traçabilité des effets

- L'état et le journal sont propres à la machine : `.bootstrap/local/` s'ignore seul, même avant la génération des fichiers du projet ; le manifeste `.bootstrap/manifest.json` reste versionné.
- L'état ne contient que les clés du schéma de `bootstrap.json` et les statuts des étapes, jamais de jeton.
- La reprise ne croit pas l'état aveuglément : une étape faite sans preuve vérifiable est à refaire.
- Le journal est écrit avant l'action et porte la valeur précédente ; une annulation qui retirerait un élément déjà présent avant l'action n'est pas proposée sans mise en garde.
- Le format est versionné : une version inconnue est refusée, pas convertie.

Voir [ARCH-009](../adrs/ARCH-009-etat-de-reprise-et-journal-des-effets.md).

## Bornage des agents par profil

- Les droits d'outils d'un profil viennent de la liste `tools` de son frontmatter, dont `Skill` (`architect`, `qa-engineer`, `developer`) ; `developer` n'a pas `Agent`. Seul `project-lead` lance des agents (les profils de la table) ; aucun autre profil n'a d'agent lançable ([ARCH-016](../adrs/ARCH-016-les-profils-absorbent-les-agents-historiques.md), qui amende ARCH-011 §6 et [ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md)) : les méthodes sont des skills de projet, `adr-options-comparison` et `arc42-update` pour `architect` (qui lance aussi `archgate:adr-author` et `archgate:cli-reference`), `spec-review` et `pr-readiness-review` pour `qa-engineer`, et `developer` ne lance que `openspec-apply-change` ou `opsx:apply` ([ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md), décisions 4 à 6). Les skills qu'un profil peut lancer sont ceux de la table `PROFILES` ; tout le reste est refusé, sauf pour `project-lead` (skills non bornés). Ce qu'un profil ne peut pas lancer, il le demande à l'agent principal.
- Les écritures, les commandes de shell, les agents, les skills et les outils MCP sont bornés par un seul hook, déclaré par deux entrées `PreToolUse` de `.claude/settings.json` (outils nommés : écriture, shell, `Agent`, l'ancien nom `Task` et `Skill` ; et `mcp__.*`), car il voit l'agent principal, les sous-agents et les teammates, ce que ne font ni le hook de frontmatter ni les règles `permissions`. Il lit `agent_type` et applique la table `PROFILES`. Pas de hook de frontmatter dans les profils générés.
- Refus par défaut : pour un profil de la table, une entrée incomplète, un chemin absent, une racine inconnue ou une erreur interne donnent le code 2 ; pour les agents et skills lançables, tout ce que la table n'autorise pas est refusé ([ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md)). Un `agent_type` absent de la table (autre agent) n'est pas borné, y compris un ancien agent (`arc42-keeper`, `spec-reviewer`, etc.) resté dans un projet : la table ne le contient plus et son éventuel hook de frontmatter est le seul garde-fou qui lui reste. L'agent principal `project-lead` est dans la table.
- Convention de nommage : un teammate porte le nom de son profil (`qa-engineer`), car `agent_type` vaut le nom du teammate ; un teammate nommé autrement n'est pas borné. Le hook borne aussi les skills d'un teammate par nom de profil (`architect` : `arc42-update` accepté, `spec-review` refusé).
- Commandes supplémentaires d'un profil : motifs ancrés sur la commande entière, sans séparateur ni redirection ; la lecture seule est déléguée à `read-only-bash.mjs`.
- Agent principal borné : `project-lead` est l'agent principal quand `mainAgent` est présent ; l'entrée du hook porte `agent_type: "project-lead"` pour l'agent principal défini par le réglage `agent`, et `project-lead` est dans la table `PROFILES` ([ARCH-013](../adrs/ARCH-013-chef-de-projet-comme-agent-principal-active-par-mainagent.md), décision 1).
  - Écritures refusées, doublées par `disallowedTools` (`Write`, `Edit`, `MultiEdit`, `NotebookEdit`) dans son frontmatter, qui s'applique à l'agent principal.
  - Shell réduit à la lecture seule et à une liste fermée de commandes de pilotage : `openspec archive <id> --yes`, `node .claude/hooks/quality-gate.mjs`, `node .bootstrap/run-checks.mjs`, `archgate review-context` et `session-context`, `gh issue|pr create|comment|edit|close|reopen|merge|ready`. Sont refusés `--admin`, `--web`, `--repo`, `--delete-last`, `--body` et `--editor` ; une chaîne entre guillemets droits n'est admise qu'après `--title`, `-t` ou `--subject` ; `--body-file` prend un chemin relatif sans `..`.
  - Agents réduits aux profils de la table (liste `agents`) ; un teammate est permis si son `name` égale son `subagent_type` (option `namedAgents`, hors `second-opinion`). `archgate:reviewer` n'est lancé par personne, ses agents `general-purpose` étant refusés ([ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md), décisions 2 à 4).
  - Skills non bornés par nom (`skillsOpen`), sauf ceux à nom invalide ou à `context: fork`, refusés comme pour tout profil de la table ; sa consigne lui interdit `/opsx:apply`, `/opsx:archive` et `/opsx:sync` : il archive par `openspec archive <id> --yes`.
  - Seul profil à recevoir les outils MCP de la session ; ils sont bornés comme pour tout profil de la table (voir ci-dessous).
  - Ses autres garde-fous (délégation, arbitrage, accord pour les écritures visibles, absence de code et de spec) sont des consignes de son prompt. Les ADR sont des bloquants (niveau 1 de l'échelle d'arbitrage) ; la validation et la rédaction d'ADR d'Archgate sont réparties entre `qa-engineer` (valider) et `architect` (décider, rédiger), `project-lead` lançant `lessons-learned` que le hook interdit à `architect`.
  - Consignes de briefing (spec `agent-profiles`, changement `192-lighten-project-lead-cost`) : son brief demande à chaque agent délégué un état précis avant de s'arrêter et un seul message de rapport, sans le répéter ; le brief ne demande aucun commit ; si un rapport ne remonte pas, il relit le dépôt (`git log`, `git status`, `tasks.md`) avant de relancer l'agent, et découpe une tâche qui dépasse la limite de tours. `developer` fait des commits petits et fréquents, en plus d'un commit atomique par tâche, et committe ce qui est fait avant de s'arrêter.
- Outils MCP : pour un profil de la table, un outil MCP n'est permis que s'il est de lecture ou listé dans `mcpAllow` de l'entrée du profil (défaut fermé). Est de lecture l'outil dont la partie finale du nom, après le dernier `__`, est `get`, `list`, `search`, `read`, `find`, `fetch`, `view`, `describe`, `show` ou `check`, seul ou suivi de `_`, ou finit par `_read`, `_get`, `_list` ou `_search`, sans mot d'écriture de `WRITE_WORDS` (par exemple `create`, `update`, `run`, `query`, `or`). Le refus oriente vers `mcpAllow`, l'utilisateur et, pour GitHub, `gh issue|pr`. Les profils à liste `tools` n'ont aucun outil MCP ; seul `project-lead` reçoit ceux de la session ([ARCH-011](../adrs/ARCH-011-profils-d-agents-bornes-par-un-hook-unique.md), décision 7).
- Skills à contexte isolé : les outils d'un skill `context: fork` portent `agent_type: "general-purpose"`, hors de la table. Le hook refuse donc à tout profil de la table un skill à nom invalide ou dont l'en-tête déclare `context: fork`, cherché dans le projet, la configuration de l'utilisateur et les plugins installés ; un skill introuvable est permis, un skill illisible est refusé ([ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md)).
- Précédence : le réglage `agent` du `.claude/settings.json` du projet l'emporte sur l'agent `archgate:developer` imposé par le plugin Archgate ; les deux modules se combinent sans conflit.
- Autres profils ([ARCH-014](../adrs/ARCH-014-profils-optionnels-choisis-par-la-cle-profiles.md)) : `product-owner`, `acceptance-tester`, `scout`, `second-opinion`, `devops-engineer` et `compliance-reviewer` n'écrivent nulle part et ne lancent ni agent ni skill (`second-opinion` n'a pas de shell, et est lancé en sous-agent sur un brief neutre), `business-analyst` n'écrit que dans `openspec/changes/`. `developer`, profil par défaut, écrit partout sauf dans une liste d'exclusion (dossiers et fichiers de gouvernance, dont `.claude/`, `.git/`, `docs/architecture/`, `openspec/specs/`, `CLAUDE.md`). La comparaison ignore la casse et les points et espaces finals d'un segment. Une liste d'exclusion est plus faible qu'une liste d'autorisation : elle doit suivre les nouveaux dossiers de gouvernance.
- Chemin réel : pour tous les profils de la table, le hook compare le chemin réel de l'écriture (liens, jonctions, noms courts 8.3, casse réelle), refuse un segment contenant `:` (flux NTFS) et un chemin hors du projet.
- Shell de `developer` non borné : la pile n'étant pas choisie, aucune commande de build ou de test n'est connue. Le bornage des dossiers de gouvernance ne vaut que pour les outils d'écriture ; la ligne de commande peut y écrire ; `developer` ne pousse pas : il prépare branche, commits et corps de PR (sous `.proposals/<nom>.md`, second usage du dossier, jamais committé) ; le push est lancé par l'utilisateur (`!` ou son terminal) sur la commande exacte donnée par `project-lead`, un `git push` par lot de branches prêtes quand le `pre-push` du module `githooks` est actif, et `gh pr create --body-file` est lancé par `project-lead` avec l'accord de l'utilisateur dans sa session, sinon donné à l'utilisateur. `git push` reste refusé au shell de `project-lead` et aucune règle de permission n'est générée ([ARCH-023](../adrs/ARCH-023-push-lanc-par-l-utilisateur-avec-agent-profiles.md), changement `213-push-launched-by-user`). Le seul skill qu'il lance, `openspec-apply-change` ou `opsx:apply`, n'élargit pas ses droits réels (sans `context: fork`, sans agent lancé) ; `opsx:sync` et `opsx:archive` lui restent refusés ([ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md), décision 5).
- Fichiers de gouvernance sans rédacteur de profil (`CLAUDE.md`, `docs/workflow.md`, `.claude/`, `.github/`…) : `developer` prépare un patch sous `.proposals/` (ignoré par le `.gitignore` racine) ; l'utilisateur le relit et l'applique par `git apply --check`, `git apply --stat`, puis `git apply`. `pr-readiness-review` exige dans la PR l'origine de chaque fichier de gouvernance modifié, `.bootstrap/` compris (trace groupée de `.bootstrap/base/` seulement pour des commits de phase 5, `manifest.json` tracé seul ; `.git/` exclu, absent de `git diff --name-only`) ; un test aligne sa liste sur `developer.writeExcept` dans les deux sens ([ARCH-022](../adrs/ARCH-022-fichiers-de-gouvernance-d-tect-s-par-pr-readiness-review-align-s-sur-le-hook.md)). La mise à jour par le plugin (`scaffold.mjs`) est lancée par `developer` sur l'accord explicite de l'utilisateur ; les migrations, par l'utilisateur ([ARCH-020](../adrs/ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md)). Faits établis par essai (Git 2.55.0 pour Windows, Git Bash et PowerShell 5.1, changement `172-governance-edit-procedure`) :
  - le patch vient de `git -C .proposals/<nom> diff --no-index --no-prefix --no-renames --output=../<nom>.patch a b`, écrit dans `.proposals/<nom>.patch` ; un fichier modifié, nouveau ou supprimé passe `git apply --check`, `--stat` puis `git apply` ;
  - un patch périmé (fichier modifié entre-temps) est refusé par `git apply --check` sans rien écrire ;
  - sans `.gitattributes` et avec `core.autocrlf=false`, un `b/<chemin>` en CRLF donne un patch qui remplace toutes les lignes et rend le fichier CRLF, ce que `--stat` montre par un nombre de lignes anormal ; la parade est le LF demandé par le prompt de `developer` (avec `* text=auto eol=lf`, seule la ligne changée figure dans le patch) ;
  - `Glob` voit `.proposals/` ; `Grep` lancé depuis la racine ne le voit pas (le `.gitignore` est respecté), avec `path` sur `.proposals/` ou sur le fichier oui ; `Read` d'un chemin cité fonctionne ;
  - la détection n'existe qu'avec le module `github`, condition de `pr-readiness-review`.
- Message de refus du shell pour un chemin de gouvernance ([ARCH-021](../adrs/ARCH-021-message-de-refus-du-shell-pour-un-chemin-de-gouvernance.md)) : quand le shell de `project-lead` est refusé pour une commande qui cite un fichier de gouvernance sans rédacteur (liste de la décision 1 d'ARCH-020) ou lance `git apply` sur `.proposals/`, le hook remplace `shellHint` par un message statique : ne pas déléguer l'écriture à `developer`, lui faire écrire un patch sous `.proposals/` que l'utilisateur applique. La liste et le texte sont deux constantes hors de `PROFILES` ; la détection se fait par jetons (sans casse, sans sous-chaîne) et ne change aucun droit ; toute autre commande refusée garde `shellHint` (« Délègue cette commande à developer ou demande-la à l'utilisateur »). Limites acceptées : un chemin absolu ou construit (`$x`) n'est pas détecté et garde `shellHint`, la consigne de `project-lead.md` l'emportant ; `git add CLAUDE.md` est pris pour une écriture.
- Portée : garde-fou contre l'erreur d'un agent, pas un bac à sable. La relecture humaine des changements reste la garantie.

Voir [ARCH-011](../adrs/ARCH-011-profils-d-agents-bornes-par-un-hook-unique.md) (mécanisme de bornage), [ARCH-012](../adrs/ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md) (agents, skills et droits par profil) [ARCH-013](../adrs/ARCH-013-chef-de-projet-comme-agent-principal-active-par-mainagent.md) (agent principal `project-lead`), [ARCH-014](../adrs/ARCH-014-profils-optionnels-choisis-par-la-cle-profiles.md) (profils optionnels, liste d'exclusion, chemin réel), [ARCH-016](../adrs/ARCH-016-les-profils-absorbent-les-agents-historiques.md) (plus d'agent lançable), [ARCH-020](../adrs/ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md) (fichiers de gouvernance par proposition), [ARCH-021](../adrs/ARCH-021-message-de-refus-du-shell-pour-un-chemin-de-gouvernance.md) (message de refus du shell pour un chemin de gouvernance) et [ARCH-022](../adrs/ARCH-022-fichiers-de-gouvernance-d-tect-s-par-pr-readiness-review-align-s-sur-le-hook.md) (fichiers détectés par `pr-readiness-review` alignés sur le hook).

## Réglages payants ou expérimentaux de l'utilisateur

Le plugin n'écrit pas dans un projet généré un réglage payant ou expérimental de l'utilisateur (par exemple `advisorModel`) ; il le documente. Seule exception encadrée : `settings.local.json`, avec l'accord de l'utilisateur. Voir [ARCH-015](../adrs/ARCH-015-le-plugin-n-ecrit-pas-de-reglage-payant-ou-experimental.md).

## Modèle, effort et bornes des agents générés

- Chaque agent généré porte `model`, `effort` et `maxTurns` en valeurs fixes dans son frontmatter ; le projet les édite, ou les surcharge par l'environnement (`CLAUDE_CODE_SUBAGENT_MODEL`, `CLAUDE_CODE_EFFORT_LEVEL`). Le coût de ces valeurs est documenté dans ARCH-015 et `pitfalls.md`.
- `maxTurns` est une borne de coût : un sous-agent arrêté par la limite rend une sortie partielle (comportement de Claude Code, non vérifié ici) ; sa reprise par un teammate n'est pas constatée.
- Une surcharge de modèle peut laisser la consigne de l'advisor sur un profil devenu `opus`, et un niveau `effort` peut ne pas exister sur le modèle de remplacement (non vérifié).
- Contrôle automatique : le frontmatter de tous les agents générés n'utilise que les champs documentés des agents de projet (un champ inconnu est ignoré en silence), avec `effort` et `maxTurns` valides et un nom de fichier égal à `name`.

Voir [ARCH-015](../adrs/ARCH-015-le-plugin-n-ecrit-pas-de-reglage-payant-ou-experimental.md).

## Double encodage des règles

- Le `docs/workflow.md` généré (modèles `skills/project-bootstrap/assets/modules/core/templates{,.en}/docs/workflow.md`) porte une table « Double encodage des règles » : une ligne par puce de `## Règles` du `CLAUDE.md` généré, par règle de `project-lead` et par garde-fou de profil, avec son garde-fou (hook, permission de `.claude/settings.json`, CI, règle Archgate) ou « consigne seulement ». La règle « ne produit ni code ni spec » de `project-lead` y a sa ligne : consigne de son prompt doublée par `disallowedTools` et par `profile-guard.mjs` (écritures et shell). `disallowedTools` retire `Write` et `Edit` de la liste d'outils de l'agent principal (essai de #114, Claude Code 2.1.318) ; `MultiEdit` et `NotebookEdit` n'ont pas été essayés.
- Un test (`tests/scaffold.test.mjs`) exige qu'une règle de `CLAUDE.md` ait sa ligne et que les fichiers cités existent. Il ne vérifie pas l'effet du garde-fou : une ligne dit où il est censé se trouver, pas qu'il bloque.
- Le même document décrit « Qui fait quoi » (une ligne par agent généré, droits repris à la main de la table `PROFILES` de `profile-guard.mjs`, donc à tenir alignés avec elle), l'échelle d'arbitrage (copie testée de celle de `project-lead`) et le journal des décisions.

Source : changement OpenSpec `38-workflow-who-does-what` (issue #38) ; pas d'ADR.

## Persistance après compaction

- Le `CLAUDE.md` racine est relu depuis le disque après une compaction ; les règles à frontmatter `paths:` et les `CLAUDE.md` de sous-dossier ne le sont pas. Le plugin n'en génère aucun, ce qu'un test fige sur la sélection complète ; les fichiers créés par les CLI d'outillage sont hors de ce contrôle.
- Le corps d'un skill est tronqué à 5 000 jetons, début conservé. Dans le `SKILL.md` du plugin, les étapes critiques sont en tête, ce que vérifie un test de position.
- La survie du corps de l'agent principal n'étant pas établie, l'échelle d'arbitrage existe en trois copies comparées par un test : `project-lead.md`, `CLAUDE.md` et `docs/workflow.md`.
- L'échelle garde ses cinq niveaux ; dans les trois copies, une ligne d'escalade la suit, hors tableau : après deux échecs identiques d'un même agent délégué, `project-lead` s'arrête, rapporte l'état précis et demande à l'utilisateur. Décision de l'utilisateur (niveau 4) ; aucun garde-fou technique (pas de compteur d'échecs), consigne seulement. Source : changement archivé `204-escalation-after-two-failures` (issue #204), exigence « Escalade après deux échecs identiques » de [la spec `agent-profiles`](../../../openspec/specs/agent-profiles/spec.md) ; pas d'ADR.
- Le hook `compact-recall` (module optionnel) ne lit que le disque et git : branche courante et tâches faites par changement OpenSpec en cours ; il ne bloque jamais la session.
- Non vérifié : une compaction réelle, et le déclenchement de `SessionStart` pour un teammate (#114).

Source : changement OpenSpec `39-compaction-persistence` (issue #39). Voir [ARCH-013](../adrs/ARCH-013-chef-de-projet-comme-agent-principal-active-par-mainagent.md) (règles critiques doublées) et [ARCH-010](../adrs/ARCH-010-modules-auto-decrits.md) (permissions et hooks de `settings.json` par module).

_Le reste de la section reste à rédiger._
