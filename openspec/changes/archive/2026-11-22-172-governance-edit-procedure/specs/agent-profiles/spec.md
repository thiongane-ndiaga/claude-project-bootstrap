## MODIFIED Requirements

### Requirement: Profil developer
`developer` SHALL être généré avec `agent-profiles` sans figurer dans `profiles`. Il SHALL implémenter le brief, faire un commit atomique par tâche, lancer les tests, ne pousser que sur délégation et rendre un travail relu par `qa-engineer`. Avec `openspec`, il SHALL lancer le skill `openspec-apply-change` ; sans `business-analyst`, il SHALL rédiger et réviser le changement. Son shell n'est pas borné ; il MUST NOT disposer de `Agent` ni lancer d'autre skill que celui d'apply.

#### Scenario: Profil généré
- **WHEN** `developer` est généré
- **THEN** son frontmatter a `Skill` sans `Agent` et le profil dit que `qa-engineer` relit son travail, qu'il ne publie ni issue, ni PR, ni release et ne pousse que sur délégation de `project-lead` avec l'accord explicite de l'utilisateur, et qu'il ne lance aucun agent ni autre skill que celui d'apply

#### Scenario: Profil par défaut
- **WHEN** un projet est généré avec `agent-profiles` sans clé `profiles`
- **THEN** `.claude/agents/developer.md` existe

#### Scenario: Rédaction des specs
- **WHEN** `developer` est généré avec `openspec`
- **THEN** il dit comment créer, rédiger et valider un changement et qu'il n'écrit que dans `openspec/changes/<id>/`

#### Scenario: Exécution d'un changement
- **WHEN** `developer` est généré avec `openspec`
- **THEN** il dit de lancer le skill d'apply sur le changement du brief et d'en suivre `tasks.md`

### Requirement: Exécution du parcours OpenSpec
Avec `agent-profiles`, `project-lead.md` SHALL déléguer `/opsx:apply` à `developer`, qui lance le skill d'apply, et lancer lui-même `openspec archive <id> --yes` à l'archivage, les specs vivantes étant interdites à `developer`. Il SHALL exclure de sa délégation à `developer` l'écriture des fichiers de gouvernance, dire que l'utilisateur les modifie (sur proposition, ou dans une session sans `mainAgent`) et lancer `developer` sans isolation en worktree.

#### Scenario: Apply et archivage
- **WHEN** `project-lead.md` est généré avec `openspec`
- **THEN** il confie `/opsx:apply` à `developer`, dit que celui-ci lance le skill, et cite `openspec archive <id> --yes` lancé par lui

#### Scenario: Gouvernance et worktree
- **WHEN** `project-lead.md` est généré
- **THEN** il cite les fichiers de gouvernance exclus de la délégation à `developer` et à faire appliquer par l'utilisateur, et l'absence d'isolation en worktree pour `developer`

## ADDED Requirements

### Requirement: Proposition de modification d'un fichier de gouvernance
Pour un fichier de gouvernance sans rédacteur de profil, `developer` SHALL écrire seul, sur le brief de `project-lead`, un patch sous `.proposals/`, aux en-têtes `a/<chemin>` et `b/<chemin>` relatifs à la racine du dépôt, y compris pour un contenu rédigé par un autre profil. Aucun profil n'écrit le fichier lui-même.

#### Scenario: Patch relatif à la racine
- **WHEN** `developer` propose une modification de `docs/workflow.md`
- **THEN** le patch est sous `.proposals/` et ses en-têtes sont `a/docs/workflow.md` et `b/docs/workflow.md`

#### Scenario: Contenu d'un autre profil
- **WHEN** `architect`, `qa-engineer` ou `business-analyst` fournit le contenu d'une modification de gouvernance
- **THEN** ce contenu arrive à `developer` par le brief de `project-lead` et seul `developer` écrit le patch

#### Scenario: Fichier complet
- **WHEN** `developer` dispose du fichier complet modifié et non d'un patch
- **THEN** le patch qu'il en tire a les en-têtes `a/<chemin>` et `b/<chemin>`, s'applique avec `git apply --check` et le fichier de gouvernance n'est pas écrit

#### Scenario: Fichier nouveau ou supprimé
- **WHEN** la proposition crée un fichier de gouvernance (présent seulement sous `b/`) ou en supprime un (présent seulement sous `a/`)
- **THEN** le patch le porte avec `git apply --check` accepté et ses en-têtes sont `a/<chemin>` ou `b/<chemin>`

#### Scenario: Plusieurs fichiers
- **WHEN** la proposition touche `CLAUDE.md` et `docs/workflow.md`
- **THEN** un seul fichier `.proposals/<nom>.patch` les porte tous les deux

### Requirement: Application d'une proposition par l'utilisateur
`project-lead.md` SHALL dire de donner à l'utilisateur, sur le même fichier `.proposals/<nom>.patch`, `git apply --check`, puis `git apply --stat`, puis `git apply`, et de nommer à relire avec soin `.claude/hooks/`, `.claude/settings.json`, `.github/workflows/` et `.githooks/`. L'utilisateur relit et lance les commandes ; `project-lead` ne les lance pas.

#### Scenario: Ordre des commandes
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** il cite `git apply --check`, `git apply --stat` et `git apply` dans cet ordre, sur le même fichier de `.proposals/`

#### Scenario: Chemins sensibles
- **WHEN** un patch touche `.claude/hooks/`, `.claude/settings.json`, `.github/workflows/` ou `.githooks/`
- **THEN** `project-lead.md` demande de nommer ces chemins à l'utilisateur avant l'application

#### Scenario: Session sans mainAgent
- **WHEN** `project-lead.md` est généré
- **THEN** il dit qu'une session sans `mainAgent` reste une voie de modification de la gouvernance, à côté de l'application par l'utilisateur

### Requirement: Dossier des propositions hors de la liste de gouvernance
La table `PROFILES` SHALL ne contenir aucune entrée propre à `.proposals/` : ce dossier racine est absent de `writeExcept`, donc ouvert à `developer`, et aucun autre profil n'y écrit.

#### Scenario: Écriture de developer
- **WHEN** `developer` écrit `.proposals/x.patch`
- **THEN** le hook se termine avec le code 0

#### Scenario: Liste d'exclusion sans .proposals/
- **WHEN** la liste `writeExcept` du hook généré est lue
- **THEN** elle ne contient pas `.proposals/` et ses entrées sont celles de l'exigence « Dossiers de gouvernance interdits à developer »

#### Scenario: Autres profils
- **WHEN** `architect`, `qa-engineer` ou `business-analyst` écrit `.proposals/x.patch`
- **THEN** le hook se termine avec le code 2

### Requirement: Ligne .proposals/ du .gitignore
Avec `agent-profiles`, le `.gitignore` généré SHALL contenir la ligne `.proposals/`, dans un bloc propre précédé d'un commentaire, et MUST NOT en contenir sans ce module. Le générateur MUST NOT créer de `.gitignore` interne à `.proposals/`. `--update` et `--config` SHALL ajouter ce bloc à un `.gitignore` existant par fusion de lignes, sans rien retirer.

#### Scenario: Avec agent-profiles
- **WHEN** un projet est généré avec `agent-profiles`, en français ou en anglais
- **THEN** son `.gitignore` contient la ligne `.proposals/` et le générateur n'écrit aucun fichier sous `.proposals/`

#### Scenario: Sans agent-profiles
- **WHEN** un projet est généré sans `agent-profiles`
- **THEN** son `.gitignore` ne contient pas `.proposals/`

#### Scenario: Ajout du module à un projet existant
- **WHEN** `--config <copie>` ajoute `agent-profiles` à un projet dont le `.gitignore` contient `node_modules/` et `dist/`
- **THEN** le `.gitignore` garde ces lignes et reçoit le commentaire et la ligne `.proposals/`

#### Scenario: Mise à jour de version
- **WHEN** `--update` s'applique à un projet qui a déjà `agent-profiles`, dont le `.gitignore` n'a pas la ligne `.proposals/` et dont un prompt a été modifié par le projet
- **THEN** la ligne est ajoutée, le prompt modifié est fusionné à partir de sa base, et seul un conflit ou un fichier en `keep` garde l'ancienne consigne

### Requirement: Consigne de developer sur la gouvernance
`developer.md` SHALL interdire d'écrire un fichier de gouvernance par le shell, hors la mise à jour de la phase 5 demandée par `project-lead`, et dire de proposer la modification sous `.proposals/`. Il MUST NOT présenter le shell ouvert comme un moyen d'écrire la gouvernance.

#### Scenario: Interdiction par le shell
- **WHEN** `developer.md` est généré, en français ou en anglais
- **THEN** il interdit d'écrire un fichier de gouvernance par le shell, hors phase 5, et cite `.proposals/`

#### Scenario: Parité des langues
- **WHEN** `developer.md` et `project-lead.md` sont générés en français puis en anglais
- **THEN** les deux versions ont les mêmes blocs de module et les mêmes commandes citées

### Requirement: Push délégué à developer
`project-lead.md` et `developer.md` SHALL dire que le push est fait par `developer`, sur délégation de `project-lead`, avec l'accord explicite de l'utilisateur pour chaque push. `project-lead` MUST NOT déléguer un push sans cet accord, et `developer` MUST NOT pousser sans délégation.

#### Scenario: Consigne de project-lead
- **WHEN** `project-lead.md` est généré
- **THEN** il confie le push à `developer` après l'accord explicite de l'utilisateur pour chaque push

#### Scenario: Consigne de developer
- **WHEN** `developer.md` est généré
- **THEN** il dit de ne pousser que sur délégation de `project-lead` avec l'accord explicite de l'utilisateur, et de ne publier ni issue, ni PR, ni release

### Requirement: Mise à jour du projet par developer en phase 5
`SKILL.md` SHALL dire, à la phase 5, que `developer` lance `scaffold.mjs --update`, `--config <copie>` ou `--update --adopt` sur brief de `project-lead`, après l'accord explicite de l'utilisateur sur la simulation et la relecture du diff. `migrate.mjs --apply` MUST rester lancé par l'utilisateur.

#### Scenario: Exception écrite
- **WHEN** la phase 5 de `SKILL.md` est lue
- **THEN** elle nomme `developer`, les trois formes de `scaffold.mjs` et l'accord explicite sur la simulation et le diff

#### Scenario: Migrations
- **WHEN** l'étape des migrations de la phase 5 est lue
- **THEN** elle dit que `migrate.mjs --apply` est lancé par l'utilisateur, après son accord explicite, et par aucun profil
