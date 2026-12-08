# Spec Delta

## MODIFIED Requirements

### Requirement: Projets sans agent-profiles inchangés
L'ajout du module `agent-profiles` MUST NOT changer les fichiers générés sans lui : à modèles communs constants, les instantanés des combinaisons sans ce module restent identiques. L'évolution volontaire d'un modèle commun à plusieurs modules reste permise et se lit dans les instantanés.

#### Scenario: Instantanés
- **WHEN** les instantanés sans `agent-profiles` sont régénérés après l'ajout du module
- **THEN** ils sont identiques aux précédents

#### Scenario: Évolution d'un modèle commun
- **WHEN** un modèle commun à plusieurs modules évolue
- **THEN** les instantanés sans `agent-profiles` qui portent ce modèle changent, sans contredire l'exigence
