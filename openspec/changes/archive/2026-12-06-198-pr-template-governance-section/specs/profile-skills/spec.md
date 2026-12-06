# Spec Delta

## ADDED Requirements

### Requirement: Section de gouvernance du modèle de PR
Avec `github` et `agent-profiles`, le modèle de PR généré SHALL contenir, après « Résumé » et avant « Checklist », la section « Fichiers de gouvernance modifiés et origine » (« Modified governance files and origin » en anglais) : une liste, une ligne par fichier (`chemin` : origine), avec « aucun » (« none ») si la branche n'en modifie pas. Sans `agent-profiles`, le modèle MUST NOT la contenir.

#### Scenario: Avec agent-profiles, en français
- **WHEN** un projet est généré en français avec `github` et `agent-profiles`
- **THEN** le modèle de PR contient la section entre « Résumé » et « Checklist », sans tableau, et son commentaire cite « aucun »

#### Scenario: Avec agent-profiles, en anglais
- **WHEN** un projet est généré en anglais avec `github` et `agent-profiles`
- **THEN** le modèle de PR contient « Modified governance files and origin » entre « Summary » et « Checklist », et son commentaire cite « none »

#### Scenario: Sans agent-profiles
- **WHEN** un projet est généré avec `github` sans `agent-profiles`
- **THEN** le modèle de PR ne contient pas la section et reste identique à celui d'avant ce changement

#### Scenario: Instantanés
- **WHEN** les instantanés de la matrice sont régénérés
- **THEN** seuls ceux qui contiennent `github` et `agent-profiles` changent, sur la ligne `.github/pull_request_template.md`

### Requirement: Origines du modèle de PR alignées sur pr-readiness-review
Le commentaire de la section SHALL citer la liste des origines admises de la puce « Origine des fichiers de gouvernance » de `pr-readiness-review` de même langue, mot pour mot et dans le même ordre. Un test de génération MUST comparer les deux listes extraites et échouer à la moindre différence, ajout, retrait ou permutation d'une origine.

#### Scenario: Liste identique
- **WHEN** un projet est généré avec `github` et `agent-profiles`, en français ou en anglais
- **THEN** la liste extraite du commentaire du modèle de PR est non vide, égale à celle extraite de la puce d'origine du skill généré, et cite les sept origines admises

#### Scenario: Origine ajoutée au modèle
- **WHEN** une origine est ajoutée en tête ou en queue de la liste du modèle de PR
- **THEN** le test de parité échoue

#### Scenario: Origine retirée du skill
- **WHEN** la première origine est retirée de la liste du skill
- **THEN** le test de parité échoue

#### Scenario: Origine reformulée ou permutée
- **WHEN** un fichier reformule une origine, ou en change l'ordre, sans l'autre
- **THEN** le test de parité échoue
