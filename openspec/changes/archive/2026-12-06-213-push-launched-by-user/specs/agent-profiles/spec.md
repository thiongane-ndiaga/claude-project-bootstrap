# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Push délégué à developer`
- TO: `### Requirement: Push lancé par l'utilisateur`

## MODIFIED Requirements

### Requirement: Push lancé par l'utilisateur
`project-lead.md` et `developer.md` SHALL dire que le push est lancé par l'utilisateur (`!`) et qu'aucun profil ne le lance. `project-lead` SHALL donner la commande exacte et le rythme ; `developer` SHALL préparer la branche, ses commits et le corps de PR sous `.proposals/<nom>.md`, jamais commité, et MUST NOT pousser. Les deux prompts MUST NOT demander de déléguer un push, même avec un accord rapporté.

#### Scenario: Consigne de project-lead
- **WHEN** `project-lead.md` est généré
- **THEN** il dit que le push n'est jamais délégué, que l'utilisateur le lance lui-même, que `project-lead` en donne la commande exacte et le rythme et que `developer` prépare la branche et le corps de PR

#### Scenario: Consigne de developer
- **WHEN** `developer.md` est généré
- **THEN** il dit de ne jamais pousser, de préparer la branche, les commits et le corps de PR sous `.proposals/<nom>.md` sans le commiter, et de ne publier ni issue, ni PR, ni release

#### Scenario: Ancienne délégation absente
- **WHEN** `project-lead.md` et `developer.md` sont générés, en français ou en anglais
- **THEN** ni l'un ni l'autre ne confie le push à `developer`, ne le conditionne à une délégation de `project-lead` ni à l'accord de l'utilisateur pour chaque push

### Requirement: Profil developer
`developer` SHALL être généré avec `agent-profiles` sans figurer dans `profiles`. Il SHALL implémenter le brief, faire un commit atomique par tâche, lancer les tests, ne jamais pousser, et rendre un travail relu par `qa-engineer`. Avec `openspec`, il SHALL lancer le skill `openspec-apply-change` ; sans `business-analyst`, il SHALL rédiger et réviser le changement. Son shell n'est pas borné ; il MUST NOT disposer de `Agent` ni lancer d'autre skill que celui d'apply.

#### Scenario: Profil généré
- **WHEN** `developer` est généré
- **THEN** son frontmatter a `Skill` sans `Agent` et le profil dit que `qa-engineer` relit son travail, qu'il ne publie ni issue, ni PR, ni release, qu'il ne pousse jamais (le push est lancé par l'utilisateur), et qu'il ne lance aucun agent ni autre skill que celui d'apply

#### Scenario: Profil par défaut
- **WHEN** un projet est généré avec `agent-profiles` sans clé `profiles`
- **THEN** `.claude/agents/developer.md` existe

#### Scenario: Rédaction des specs
- **WHEN** `developer` est généré avec `openspec`
- **THEN** il dit comment créer, rédiger et valider un changement et qu'il n'écrit que dans `openspec/changes/<id>/`

#### Scenario: Exécution d'un changement
- **WHEN** `developer` est généré avec `openspec`
- **THEN** il dit de lancer le skill d'apply sur le changement du brief et d'en suivre `tasks.md`

### Requirement: Bornage de project-lead
La table `PROFILES` SHALL contenir `project-lead` : aucune écriture (`write` vide), shell limité à la lecture seule de `read-only-bash.mjs` et aux commandes de pilotage, agents limités aux profils de la table autres que lui-même, outils MCP classés, skills sans liste (`skillsOpen`). Un refus du shell SHALL inviter à déléguer à `developer` ou à demander à l'utilisateur, sauf pour un chemin de gouvernance. Cette invitation ne vaut pas pour un push, que seul l'utilisateur lance.

#### Scenario: Entrée de table
- **WHEN** la table du hook est lue
- **THEN** elle contient `project-lead` avec `write` vide, `skillsOpen`, `namedAgents` sans `second-opinion` et une liste `agents` qui ne contient ni `project-lead` ni `general-purpose`

#### Scenario: Écriture refusée
- **WHEN** `agent_type` vaut `project-lead` et l'outil est `Write`, `Edit`, `MultiEdit` ou `NotebookEdit`, quel que soit le chemin
- **THEN** le hook se termine avec le code 2

#### Scenario: Écriture par le shell
- **WHEN** `project-lead` lance `rm x`, `Set-Content x y` ou `git commit -m x`
- **THEN** le hook se termine avec le code 2 et le message invite à déléguer à `developer`

#### Scenario: Push refusé
- **WHEN** `project-lead` lance `git push` ou `git push -u origin x`
- **THEN** le hook se termine avec le code 2, sans assertion sur le message

### Requirement: Message de refus du shell pour un chemin de gouvernance
Quand le shell d'un profil à `shellHint` (donc `project-lead`) est refusé et que la commande cite un fichier de gouvernance sans rédacteur de profil, ou lance `git apply` sur `.proposals/`, le hook SHALL remplacer `shellHint` par un message statique : ne pas déléguer l'écriture à `developer`, lui faire écrire un patch sous `.proposals/` que l'utilisateur applique. Ce message MUST NOT contenir de donnée de la commande ; la détection MUST NOT changer l'autorisation.

#### Scenario: Chemin de gouvernance
- **WHEN** `project-lead` lance `Set-Content CLAUDE.md x`, `rm .claude/settings.json` ou `rm .github/workflows/ci.yml`
- **THEN** le hook se termine avec le code 2 et le message cite `.proposals/`, `developer` et l'utilisateur, sans la phrase du message générique

#### Scenario: Liste détectée
- **WHEN** `project-lead` lance `rm` sur `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `.claude/x`, `.github/x`, `.githooks/x`, `.archgate/x`, `openspec/config.yaml`, `openspec/config.yml`, `openspec/schemas/x`, `release-please-config.json` ou `.release-please-manifest.json`
- **THEN** chaque refus porte le message de gouvernance, sans tenir compte de la casse ni du sens des barres

#### Scenario: Dossier cité sans barre finale
- **WHEN** `project-lead` lance `rm -r .github`, `rm -r .claude` ou `rm -r openspec/schemas`
- **THEN** chaque refus porte le message de gouvernance

#### Scenario: Chemin collé à un séparateur ou à un préfixe
- **WHEN** `project-lead` lance `rm ./CLAUDE.md`, `rm .\.github\x`, `rm CLAUDE.md;`, `echo x >CLAUDE.md` ou `Remove-Item -Path:CLAUDE.md`
- **THEN** chaque refus porte le message de gouvernance

#### Scenario: Chemin qui a un rédacteur
- **WHEN** `project-lead` lance `rm docs/architecture/adrs/x.md`, `rm openspec/specs/x/spec.md` ou `rm .bootstrap/x`
- **THEN** le hook se termine avec le code 2 et le message est le message générique

#### Scenario: Chemin de gouvernance seulement en sous-dossier
- **WHEN** `project-lead` lance `rm .proposals/x/b/.claude/settings.json`, `rm .proposals/x.patch` ou `rm src/.claude/x`
- **THEN** le hook se termine avec le code 2 et le message est le message générique

#### Scenario: Faux positifs acceptés
- **WHEN** `project-lead` lance `rm .claudeignore`, `rm .github-x`, `rm CLAUDE.md.bak`, `rm xCLAUDE.md` ou `rm C:/r/CLAUDE.md`
- **THEN** le hook se termine avec le code 2 et le message est le message générique (limite acceptée : pas de sous-chaîne ni de chemin absolu)

#### Scenario: Application d'un patch
- **WHEN** `project-lead` lance `git apply .proposals/x.patch`
- **THEN** le hook se termine avec le code 2 (droits inchangés) et le message de gouvernance renvoie à l'utilisateur, qui seul lance `git apply`, sans la phrase du message générique

#### Scenario: Autre commande refusée
- **WHEN** `project-lead` lance `rm x` ou `gh api repos/x`
- **THEN** le hook se termine avec le code 2 et le message invite à déléguer à `developer` ou à demander à l'utilisateur

#### Scenario: Texte statique
- **WHEN** `project-lead` lance `rm CLAUDE.md` puis `rm docs/workflow.md`
- **THEN** le suffixe ajouté après le message de `read-only-bash.mjs` est identique dans les deux cas et ne contient ni `CLAUDE.md` ni `docs/workflow.md`

#### Scenario: Commande permise
- **WHEN** `project-lead` lance `gh issue create --title "Titre simple" --body-file .github/corps.md`
- **THEN** le hook se termine avec le code 0

#### Scenario: Autres profils
- **WHEN** `architect` ou `qa-engineer` lance `rm CLAUDE.md`
- **THEN** le hook se termine avec le code 2 et le refus ne porte ni le message générique ni celui de gouvernance

#### Scenario: Liste alignée sur la table
- **WHEN** la liste de gouvernance est comparée à `developer.writeExcept`, sans tenir compte de la casse
- **THEN** elle y est incluse, et `writeExcept` privée de la liste vaut exactement `.bootstrap/`, `.git/`, `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/`

#### Scenario: Parité des langues
- **WHEN** le hook est généré en français puis en anglais
- **THEN** les deux versions détectent les mêmes chemins, portent un message de gouvernance qui cite `.proposals/` et `developer`, et leurs tables `PROFILES` portent les mêmes droits (le texte de `shellHint` mis à part)

## ADDED Requirements

### Requirement: Commande de push donnée par project-lead
La commande de push que `project-lead` donne à l'utilisateur SHALL nommer chaque branche (`git push -u origin <b1> <b2>`) et MUST NOT contenir `--force`, `--no-verify`, une URL ni une branche implicite. Avec `githooks`, `project-lead` MUST NOT relayer le contournement `--no-verify` que propose le message d'échec du `pre-push` : il fait corriger l'échec par `developer`.

#### Scenario: Commande exacte
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** il dit de donner la commande exacte, branches nommées, sans `--force` ni `--no-verify`

#### Scenario: Contournement non relayé
- **WHEN** `project-lead.md` est généré avec `githooks`, en français ou en anglais
- **THEN** il dit de ne pas relayer `--no-verify` et de faire corriger l'échec du `pre-push` par `developer`

### Requirement: Corps de PR et gh pr create
Avec `github`, `project-lead.md` SHALL dire de lancer, après le push, `gh pr create --body-file .proposals/<nom>.md` si l'accord de l'utilisateur pour cette PR est dans sa session, sinon de lui donner la commande. Sans `github`, ce texte et toute commande `gh` MUST NOT y figurer. Le corps long d'une issue ou d'une PR SHALL passer par `--body-file`.

#### Scenario: Avec github
- **WHEN** `project-lead.md` est généré avec `github`, en français ou en anglais
- **THEN** il cite `gh pr create --body-file .proposals/<nom>.md`, l'accord de l'utilisateur pour cette PR dans sa session et la commande donnée à l'utilisateur sinon

#### Scenario: Sans github
- **WHEN** `project-lead.md` est généré sans `github`
- **THEN** il ne contient ni `gh pr create` ni `--body-file`

### Requirement: Push de plusieurs branches sous pre-push
Avec `githooks`, `project-lead.md` SHALL n'admettre un seul `git push` de plusieurs branches que si un rapport `quality-gate` de `qa-engineer` cite le SHA de tête de chaque branche, qu'aucun commit n'a suivi et que l'une des branches est extraite sans modification non commitée. Sans `githooks`, cette consigne MUST NOT apparaître.

#### Scenario: Avec githooks
- **WHEN** `project-lead.md` est généré avec `githooks`, en français ou en anglais
- **THEN** il cite le rapport `quality-gate` de `qa-engineer`, le SHA de tête de chaque branche, l'absence de commit depuis et la branche extraite sans modification non commitée

#### Scenario: Sans githooks
- **WHEN** `project-lead.md` est généré sans `githooks`
- **THEN** il ne cite ni `pre-push` ni le SHA de tête

### Requirement: Texte du push verrouillé par un test de génération
Un test de génération SHALL vérifier, en français et en anglais, que `project-lead.md`, `developer.md` et `docs/workflow.md` disent que le push est lancé par l'utilisateur et ne contiennent plus la délégation du push à `developer`. Le même test SHALL vérifier que les consignes de PR et de lot suivent les modules `github` et `githooks`, et que `pitfalls.md` renvoie à ARCH-023.

#### Scenario: Textes en français et en anglais
- **WHEN** le projet est généré avec les modules de `full`, plus `githooks` pour le bloc des hooks, en français puis en anglais
- **THEN** `project-lead.md`, `developer.md` et `docs/workflow.md` portent chacun les mots-clés du design D1 du changement `213-push-launched-by-user` dans le paragraphe visé, et non ailleurs dans le fichier

#### Scenario: Ancienne délégation
- **WHEN** le même projet est généré
- **THEN** aucun de ces trois fichiers ne contient l'ancienne phrase du push (« Un push se délègue à `developer` », « Un push est fait par `developer` », leurs équivalents anglais, ni « Tu ne pousses que sur délégation », « You push only when the project lead delegates it »)

#### Scenario: Consignes selon les modules
- **WHEN** `project-lead.md` est généré avec puis sans `github`, avec puis sans `githooks`
- **THEN** la consigne de `gh pr create` suit `github`, celle du lot suit `githooks`, et les blocs de module sont les mêmes en français et en anglais

#### Scenario: Puce de pitfalls.md
- **WHEN** le test lit `references/pitfalls.md`
- **THEN** la puce de l'essai du 2026-12-01 cite ARCH-023 et #213, ne dit plus que le projet exige l'accord pour chaque push ni que la correction est « suivie par #213 », et garde les mots-clés du scénario « Pitfall consigné »
