## MODIFIED Requirements

### Requirement: Échec d'un jeton inutilisable
Le workflow SHALL faire échouer l'étape de mise à jour, avec un message fixe qui nomme `PROJECT_TOKEN`, ses scopes `project`, `repo` et `read:org`, puis `PROJECT_OWNER`, quand le jeton est refusé, expiré, de scope insuffisant ou sans accès au dépôt, ou que `gh` répond `unknown owner type`. Toute autre erreur de `gh` MUST aussi la faire échouer, avec un message fixe qui nomme `PROJECT_TOKEN`, `PROJECT_NUMBER` et `PROJECT_OWNER`. Chaque appel de `gh` est contrôlé.

#### Scenario: Jeton refusé ou expiré
- **WHEN** l'API refuse `PROJECT_TOKEN`
- **THEN** l'étape échoue et le message nomme `PROJECT_TOKEN` et ses scopes

#### Scenario: Scope insuffisant sur un dépôt privé
- **WHEN** `gh` répond `Could not resolve to a Repository` (par exemple un dépôt privé hors de portée du jeton)
- **THEN** l'étape échoue avec le message de refus du jeton, sans le déguiser en notice

#### Scenario: Propriétaire inconnu
- **WHEN** `gh` répond `unknown owner type`, par exemple avec un PAT qui a `project` et `repo` mais pas `read:org`, ou avec un `PROJECT_OWNER` mal écrit
- **THEN** l'étape échoue avec le message de refus du jeton, qui nomme `PROJECT_TOKEN` et les scopes `project`, `repo` et `read:org`, puis renvoie à `PROJECT_OWNER` sans désigner la cause

#### Scenario: Autre erreur de l'API
- **WHEN** un appel de `gh` échoue pour une autre cause, par exemple un Project introuvable
- **THEN** l'étape échoue avec un message fixe qui nomme `PROJECT_TOKEN`, `PROJECT_NUMBER` et `PROJECT_OWNER`

### Requirement: Documentation du skill
`references/github-setup.md` (étape 4) SHALL lister l'option *In Review*, les workflows intégrés à activer, « Pull request linked to issue » à désactiver avec le secret, le PAT classique (scopes `project`, `repo` et `read:org`, expiration courte, résultat de l'essai dans `pitfalls.md`), le secret `PROJECT_TOKEN` et les variables `PROJECT_NUMBER` et `PROJECT_OWNER`. `SKILL.md` range ces créations dans ce qui reste manuel.

#### Scenario: Étape 4 complète
- **WHEN** `github-setup.md` est lu
- **THEN** l'étape 4 contient ces éléments, nomme les trois scopes sans dire que `read:org` est facultatif, et demande l'accord de l'utilisateur avant chaque écriture

### Requirement: Pièges consignés
`references/pitfalls.md` SHALL consigner : le PAT classique requis (un PAT fine-grained n'accède pas aux Projects d'un compte personnel), l'absence de secret pour les forks et Dependabot, l'exposition du secret aux collaborateurs en écriture (workflow de la branche), une PR à plusieurs issues, deux branches pour une même issue, l'échec à l'expiration du PAT, « Pull request linked to issue » à désactiver et les noms exacts des options du Project.

#### Scenario: Limites présentes
- **WHEN** `pitfalls.md` est lu
- **THEN** il contient chacune de ces limites

## ADDED Requirements

### Requirement: Scopes du jeton nommés dans les modèles
Les modèles français et anglais du workflow SHALL nommer `PROJECT_TOKEN` et les scopes `project`, `repo` et `read:org` dans le message de refus du jeton et dans le commentaire d'en-tête qui précède `permissions`. Le message de refus MUST aussi renvoyer à `PROJECT_OWNER`.

#### Scenario: Message de refus
- **WHEN** le message de refus du jeton de chaque modèle est lu
- **THEN** il contient `PROJECT_TOKEN`, `project`, `repo`, `read:org` et `PROJECT_OWNER`

#### Scenario: Commentaire d'en-tête
- **WHEN** le commentaire qui précède `permissions: {}` de chaque modèle est lu
- **THEN** il contient `PROJECT_TOKEN`, `project`, `repo` et `read:org`, et ne dit plus « scopes project et repo » seuls

### Requirement: Résultat de l'essai des scopes consigné
`references/pitfalls.md` SHALL consigner le résultat de l'essai : avec `project` et `repo` seuls, l'appel échoue (`unknown owner type`) ; avec `read:org` en plus, le job passe, y compris pour un Project de compte personnel. Le rôle de `repo` MUST être noté « à confirmer séparément », l'essai ne l'ayant pas retiré. La mention « non essayé » MUST disparaître.

#### Scenario: Constat consigné
- **WHEN** `pitfalls.md` est lu
- **THEN** la puce du jeton cite `read:org`, `unknown owner type`, le Project de compte personnel et ne contient plus « non essayé »

#### Scenario: Rôle de repo non tranché
- **WHEN** la puce du jeton est lue
- **THEN** `repo` y est noté « à confirmer séparément », ni exigé par l'essai, ni déclaré inutile

### Requirement: Tests de la classification et des scopes
`assets/modules/projects/tests/projects.test.mjs` SHALL vérifier que `unknown owner type` est classé refus de jeton, que les motifs voisins (Project ou issue introuvable) ne le sont pas, et que le message de refus et le commentaire d'en-tête, en français et en anglais, nomment `PROJECT_TOKEN`, `project`, `repo` et `read:org`.

#### Scenario: Motif de refus retiré
- **WHEN** `unknown owner type` est retiré du `case` de `gh_call`
- **THEN** le test du module échoue en nommant ce cas mal classé

#### Scenario: Scope retiré d'un message
- **WHEN** `read:org` est retiré du message de refus ou du commentaire d'en-tête d'un des deux modèles
- **THEN** le test du module échoue en nommant la langue et l'élément

### Requirement: Tests de la documentation des scopes
`tests/scaffold.test.mjs` SHALL vérifier, par mots-clés, la puce du jeton de `references/pitfalls.md` (`read:org`, `unknown owner type`, `compte personnel`, `à confirmer séparément`, absence de `non essayé`) et la ligne du PAT de l'étape 4 de `references/github-setup.md` (`project`, `repo` et `read:org`).

#### Scenario: Mot-clé manquant
- **WHEN** la puce du jeton de `pitfalls.md` ne contient plus `read:org`, ou la ligne du PAT de `github-setup.md` ne cite plus les trois scopes
- **THEN** le test échoue en nommant les mots manquants

#### Scenario: Mention rétablie
- **WHEN** la puce du jeton de `pitfalls.md` contient de nouveau « non essayé »
- **THEN** le test échoue
