# Spec Delta

## MODIFIED Requirements

### Requirement: Bornage de project-lead
La table `PROFILES` SHALL contenir `project-lead` : aucune écriture (`write` vide), shell limité à la lecture seule de `read-only-bash.mjs` et aux commandes de pilotage, agents limités aux profils de la table autres que lui-même, outils MCP classés, skills sans liste (`skillsOpen`). Un refus du shell SHALL inviter à déléguer à `developer` ou à demander à l'utilisateur, sauf pour un chemin de gouvernance.

#### Scenario: Entrée de table
- **WHEN** la table du hook est lue
- **THEN** elle contient `project-lead` avec `write` vide, `skillsOpen`, `namedAgents` sans `second-opinion` et une liste `agents` qui ne contient ni `project-lead` ni `general-purpose`

#### Scenario: Écriture refusée
- **WHEN** `agent_type` vaut `project-lead` et l'outil est `Write`, `Edit`, `MultiEdit` ou `NotebookEdit`, quel que soit le chemin
- **THEN** le hook se termine avec le code 2

#### Scenario: Écriture par le shell
- **WHEN** `project-lead` lance `rm x`, `Set-Content x y`, `git commit -m x` ou `git push`
- **THEN** le hook se termine avec le code 2 et le message invite à déléguer à `developer`

## ADDED Requirements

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
- **WHEN** `project-lead` lance `rm x`, `git push` ou `gh api repos/x`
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

### Requirement: Consigne de briefing de project-lead
`project-lead.md` SHALL demander dans son brief, à chaque agent délégué, un état précis avant de s'arrêter et un seul message de rapport, sans demander de commit. Il SHALL dire de relire le dépôt (`git log`, `git status`, `tasks.md`) plutôt que de relancer l'agent quand un rapport ne remonte pas, et de découper une tâche qui dépasse la limite de tours.

#### Scenario: Contenu du brief
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** la section du brief cite l'état précis avant l'arrêt et le rapport en un seul message

#### Scenario: Profil sans écriture
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** la section du brief ne demande aucun commit : la consigne de commits petits et fréquents est celle de `developer`, dans `developer.md`

#### Scenario: Rapport qui ne remonte pas
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** il dit de relire le dépôt (`git log`, `git status`, `tasks.md`) avant de relancer un agent dont le rapport ne remonte pas

#### Scenario: Tâche trop longue
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** il dit de découper une tâche qui dépasse la limite de tours de l'agent

#### Scenario: Parité des langues
- **WHEN** `project-lead.md` est généré en français puis en anglais
- **THEN** les deux versions portent les mêmes blocs de module et les mêmes commandes citées

### Requirement: Consigne de travail borné de developer
`developer.md` SHALL demander des commits petits et fréquents, en plus d'un commit atomique par tâche. Avant de s'arrêter (limite de tours, blocage), il SHALL commiter ce qui est fait, ne laisser aucune modification non commitée hors `.proposals/` et rendre l'état précis (fait, reste, prochaine commande). Il SHALL envoyer un seul message de rapport, sans le répéter.

#### Scenario: Contenu de la consigne
- **WHEN** `developer.md` est généré, en français ou en anglais
- **THEN** il cite les commits petits et fréquents, le commit avant l'arrêt, l'état précis et le rapport en un seul message

#### Scenario: Atomicité conservée
- **WHEN** `developer.md` est généré
- **THEN** il contient toujours la consigne d'un commit atomique par tâche en Conventional Commits, et `.proposals/` n'y est pas présenté comme à commiter

#### Scenario: Parité des langues
- **WHEN** `developer.md` est généré en français puis en anglais
- **THEN** les deux versions portent les mêmes blocs de module et les mêmes commandes citées

### Requirement: Accord explicite avant un merge consigné
`pitfalls.md` SHALL consigner, dans une nouvelle puce (celle sur `gh repo create --push` reste), que Claude Code demande l'accord explicite de l'utilisateur avant un merge (`CLAUDE.md`), qu'un push vers le dépôt courant n'est pas bloqué par défaut en mode auto (effet non éprouvé, accord requis par ARCH-020) et que le plugin ne propose aucune règle de permission. Le générateur MUST NOT en écrire pour `git push`, `gh pr create` ou `gh pr merge`.

#### Scenario: Pitfall consigné
- **WHEN** le test de génération lit `references/pitfalls.md`
- **THEN** une puce contient les mots-clés fixés par le design D7 (merge, accord explicite, push, mode auto, non éprouvé, aucune règle de permission, `CLAUDE.md`, ARCH-020), et la puce sur `gh repo create --push` y figure toujours

#### Scenario: Aucune règle générée
- **WHEN** un projet est généré avec tous les modules
- **THEN** aucune entrée de `permissions.allow`, `permissions.ask`, `permissions.deny` ni de `autoMode` des réglages générés ne porte sur `git push`, `gh pr create` ou `gh pr merge`
