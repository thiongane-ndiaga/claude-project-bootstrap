# jira-module Specification

## Purpose
Relier en option le workflow généré à Jira : clé Jira contrôlée dans le titre ou la branche de chaque PR, et source du besoin au choix par projet (issues GitHub ou tickets Jira), avec la documentation des étapes manuelles et des limites.

## Requirements

### Requirement: Module jira
Le module `jira` SHALL être optionnel (`default: false`), exiger `github` ou `jenkins` (`requiresAny`) et générer `scripts/check-jira-key.mjs` et `docs/jira.md`. Sans le module, aucun de ces éléments ni aucun bloc Jira n'apparaît dans les fichiers générés, qui restent identiques.

#### Scenario: Module actif
- **WHEN** un projet est généré avec `jira` et `github`
- **THEN** le script et la documentation existent et le job `pr-title` exécute le script

#### Scenario: Module absent
- **WHEN** un projet est généré sans `jira`
- **THEN** ni ces fichiers ni les blocs Jira n'existent et le gabarit de PR garde `Closes #`

#### Scenario: Sans github
- **WHEN** `jira` est demandé sans `github` ni `jenkins`
- **THEN** la génération est refusée (code 1)

#### Scenario: Avec gitlab et jenkins
- **WHEN** un projet est généré avec `gitlab`, `jenkins` et `jira`
- **THEN** le script et la documentation existent, il n'y a aucun `ci.yml` et le `Jenkinsfile` exécute le script

#### Scenario: Avec gitlab sans jenkins
- **WHEN** `jira` est demandé avec `gitlab` sans `jenkins`
- **THEN** la génération est refusée (code 1)

### Requirement: Clés jira et jiraSource
La clé `jira` SHALL être une clé de projet `[A-Z][A-Z0-9]{1,9}`, facultative ; `jiraSource` SHALL valoir `github` ou `jira` (absente = `github`, une valeur donnée est consignée). Les deux sont refusées sans le module, héritées par `--update` et par la reprise de session, retirées par `null` ; retirer le module alors que l'une est héritée échoue.

#### Scenario: Valeur invalide
- **WHEN** `jira` ne respecte pas le motif ou `jiraSource` vaut une autre valeur
- **THEN** la génération est refusée (code 1)

#### Scenario: Sans le module
- **WHEN** `jira` ou `jiraSource` est donnée sans le module `jira`
- **THEN** la génération est refusée (code 1)

#### Scenario: Héritage et retrait
- **WHEN** un projet `jiraSource: jira` est mis à jour sans la clé, puis avec `jiraSource: null`
- **THEN** le mode `jira` est conservé, puis retiré sans être consigné

#### Scenario: Retrait du module
- **WHEN** `--update` retire le module alors qu'une des clés est héritée
- **THEN** la commande échoue (code 1), sauf avec `null` pour les deux

### Requirement: Contrôle de la clé Jira
`scripts/check-jira-key.mjs` SHALL lire `PR_TITLE` et `HEAD_REF` dans l'environnement et réussir seulement si la clé Jira figure, comme mot entier, dans le titre ou la branche. En mode `jira`, la branche SHALL commencer par `<type>/<CLE-N>-`. Les branches `dependabot/`, `release-please--` et `chore/update-bootstrap-` sont exemptées avant ces contrôles, sur leur nom seul, et `docs/jira.md` le dit. Sans clé `jira`, toute clé `[A-Z][A-Z0-9]+-N` est acceptée.

#### Scenario: Clé dans la branche
- **WHEN** la branche est `feat/ABC-12-import` et le titre n'a pas de clé, en mode `github`
- **THEN** le contrôle réussit

#### Scenario: Clé absente
- **WHEN** ni le titre ni la branche n'ont de clé
- **THEN** le contrôle échoue et donne un exemple avec la clé en description du titre

#### Scenario: Autre projet ou mot plus long
- **WHEN** la clé du projet est `ABC` et seule `XYZ-1` ou `XABC-12` figure
- **THEN** le contrôle échoue

#### Scenario: Mode jira
- **WHEN** `jiraSource` vaut `jira` et la branche est `feat/import` (clé dans le titre) ou `feat/abc-12-x`
- **THEN** le contrôle échoue : la branche doit être `<type>/<CLE-N>-<slug>`

#### Scenario: Exemptions
- **WHEN** la branche commence par `dependabot/` ou `release-please--`
- **THEN** le contrôle réussit

#### Scenario: PR de mise à jour du plugin
- **WHEN** la branche est `chore/update-bootstrap-0.1.28` ou `chore/update-bootstrap-1.0.0-rc.1` et le titre `chore: update project-bootstrap to 0.1.28`, sans clé dans l'un ni l'autre, en mode `github` puis en mode `jira`
- **THEN** le contrôle réussit dans les deux modes, y compris en mode `jira` où la branche n'a pas la forme `<type>/<CLE-N>-<slug>`

#### Scenario: Autre branche sans clé
- **WHEN** la branche est `chore/update-deps`, `chore/update-bootstrap` (sans tiret final), `feat/update-bootstrap-1`, `xchore/update-bootstrap-1`, `feat/chore/update-bootstrap-1` ou `Chore/update-bootstrap-1` (casse), sans clé dans le titre ni la branche
- **THEN** le contrôle échoue : seul le préfixe `chore/update-bootstrap-` en début de branche est exempté

#### Scenario: Exemptions documentées
- **WHEN** `docs/jira.md` est généré avec `jira`, en français puis en anglais
- **THEN** il cite `dependabot/`, `release-please--` et `chore/update-bootstrap-` parmi les branches exemptées et dit que l'exemption se fonde sur le nom de la branche seul

### Requirement: Conventions du mode jira
En mode `jira`, les modèles listés dans la conception SHALL poser la branche `<type>/<CLE-N>-<slug>`, l'id OpenSpec en minuscules `<cle-n>-<slug>`, l'en-tête `Ticket: CLE-N` de `proposal.md` et `Refs CLE-N` au lieu de `Closes #N` ; `spec-review` et `spec-reviewer` ne lisent pas le ticket par `gh`, y compris avec `gitlab`. En mode `github`, ils gardent `Closes #N` et ajoutent la clé Jira en lien.

#### Scenario: Corps de PR
- **WHEN** un projet est généré avec `jiraSource: jira`
- **THEN** le gabarit de PR contient `Refs` et pas `Closes #`, et `openspec-config.md` annonce `Ticket:`

#### Scenario: Mode github
- **WHEN** un projet est généré avec `jira` sans `jiraSource`
- **THEN** le gabarit garde `Closes #`, ajoute la ligne Jira, et les formulaires ont un champ « Clé Jira »

#### Scenario: Lecture du ticket avec gitlab
- **WHEN** un projet est généré avec `gitlab`, `openspec` et `jiraSource: jira`
- **THEN** `spec-reviewer` demande le texte du ticket à l'utilisateur et la description parle de ticket Jira

### Requirement: Documentation des étapes manuelles
`docs/jira.md` (français et anglais) SHALL lister les étapes manuelles (projet Jira, app Jira Cloud pour GitHub, « Autolink references », fermeture des tickets), les règles de nommage (clé dans la description du titre, branche non renommable), les limites (faux positifs sans clé de projet, aucun essai réel, aucune écriture dans Jira, `Jenkinsfile` sans contrôle avec `github`) et, en mode `jira` seulement, la table de lecture « issue → ticket ».

#### Scenario: Étapes présentes
- **WHEN** un projet est généré avec `jira`, en français puis en anglais
- **THEN** `docs/jira.md` contient ces éléments, la table de lecture seulement en mode `jira`

### Requirement: Documentation avec GitLab
Avec `gitlab`, `docs/jira.md` SHALL remplacer l'app Jira Cloud pour GitHub et les « Autolink references » par l'intégration Jira du projet GitLab, citer l'étape `Clé Jira` du `Jenkinsfile`, ne pas proposer le module `projects` et ne citer ni `ci.yml` ni les issues GitHub.

#### Scenario: Variante GitLab
- **WHEN** un projet est généré avec `gitlab`, `jenkins` et `jira`, en français puis en anglais
- **THEN** `docs/jira.md` cite l'intégration Jira de GitLab et l'étape du `Jenkinsfile`, et ne cite ni l'app Jira Cloud ni `ci.yml`

### Requirement: Conventions Jira avec GitLab
Avec `gitlab` et `jira`, le gabarit de merge request, les gabarits d'issues, `CLAUDE.md` et `docs/workflow.md` SHALL suivre la source du besoin : en mode `github`, `Closes #`, une ligne Jira et un champ « Clé Jira » ; en mode `jira`, `Refs <CLE-N>`, la branche `<type>/<CLE-N>-<slug>` et le ticket Jira comme besoin. Le tableau des contrôles et la table « Double encodage » citent l'étape `Clé Jira` du `Jenkinsfile`.

#### Scenario: Mode jira avec gitlab
- **WHEN** un projet est généré avec `gitlab`, `jenkins`, `jira` et `jiraSource: jira`
- **THEN** le gabarit de merge request contient `Refs` et pas `Closes #`, et `CLAUDE.md` parle de ticket Jira

#### Scenario: Mode github avec gitlab
- **WHEN** un projet est généré avec `gitlab`, `jenkins` et `jira` sans `jiraSource`
- **THEN** le gabarit de merge request garde `Closes #` et ajoute la ligne Jira, et les gabarits d'issues ont le champ « Clé Jira »
