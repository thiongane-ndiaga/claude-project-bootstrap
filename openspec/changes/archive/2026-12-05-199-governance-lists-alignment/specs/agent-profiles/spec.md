## ADDED Requirements

### Requirement: Entrées de writeExcept reportées dans pr-readiness-review
Chaque entrée de `developer.writeExcept` du hook SHALL figurer, dans la puce « Fichiers de gouvernance » du modèle de `pr-readiness-review` de même langue, dans exactement une de ses deux parties : les fichiers relevés, ou la phrase d'exclusion introduite par « Exclus : » (« Excluded: » en anglais). Les jetons sont lus entre accents graves, sans tenir compte de la casse. Le test du module MUST échouer sinon.

#### Scenario: Entrée absente du skill
- **WHEN** `developer.writeExcept` d'un hook, français ou anglais, reçoit une entrée que la puce du modèle de même langue ne cite dans aucune de ses deux parties
- **THEN** le test du module échoue et nomme l'entrée

#### Scenario: Entrée dans les deux parties
- **WHEN** une entrée de `developer.writeExcept` figure à la fois dans la partie relevée et dans la phrase d'exclusion de la puce
- **THEN** le test du module échoue et nomme l'entrée

### Requirement: Partage exact et puce unique
Le partage de `developer.writeExcept` entre les deux parties de la puce MUST être exact : les entrées de la partie relevée sont les treize attendues, celles de la phrase d'exclusion les quatre attendues. Une seule ligne du modèle MUST commencer par la puce, et son marqueur MUST y apparaître une seule fois. Le test du module MUST échouer sinon. La comparaison se fait par appartenance à un ensemble de jetons : un jeton répété n'est pas une erreur.

#### Scenario: Partage actuel des dix-sept entrées
- **WHEN** le test du module lit les modèles français et anglais
- **THEN** les jetons de la partie relevée présents dans `developer.writeExcept` sont exactement `.archgate/`, `.bootstrap/`, `.claude/`, `.githooks/`, `.github/`, `.release-please-manifest.json`, `agents.md`, `claude.md`, `docs/workflow.md`, `openspec/config.yaml`, `openspec/config.yml`, `openspec/schemas/` et `release-please-config.json`, et ceux de la phrase d'exclusion exactement `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/` et `.git/`

#### Scenario: Entrée du mauvais côté
- **WHEN** `.bootstrap/` figure dans la phrase d'exclusion, après « Exclus : » (« Excluded: »), et non dans la partie relevée
- **THEN** le test du module échoue et nomme l'entrée

#### Scenario: Puce ou marqueur absent : le test échoue
- **WHEN** aucune ligne du modèle ne commence par la puce « Fichiers de gouvernance » (« Governance files »), ou plusieurs, ou que le marqueur « Exclus : » (« Excluded: ») est absent de la puce ou y apparaît deux fois
- **THEN** le test du module échoue au lieu de passer à vide

### Requirement: Chemins relevés par pr-readiness-review connus du hook
Chaque jeton de chemin de la partie relevée de la puce SHALL figurer dans `developer.writeExcept` du hook de même langue, sauf `.proposals/`, absent de la table par l'exigence « Dossier des propositions hors de la liste de gouvernance ». Un jeton de chemin est un jeton entre accents graves, sans blanc ni `…`, qui ne commence pas par `skills/`. La comparaison est une égalité, non une sous-chaîne. Le test du module MUST échouer sinon.

#### Scenario: Chemin inconnu du hook
- **WHEN** la partie relevée de la puce, française ou anglaise, cite un chemin entre accents graves qui n'est pas dans `developer.writeExcept` du hook de même langue
- **THEN** le test du module échoue et nomme le chemin

#### Scenario: Dossier des propositions
- **WHEN** la partie relevée cite `.proposals/`
- **THEN** le test du module n'exige pas cette entrée dans `developer.writeExcept`

#### Scenario: Modèle du plugin cité en exemple
- **WHEN** la puce cite `skills/…/templates/docs/workflow.md` ou `skills/…/templates/.claude/agents/x.md` comme exemples de modèles non relevés
- **THEN** ces jetons ne sont pas pris pour des chemins de la table, et `docs/workflow.md` n'est pas confondu avec `skills/…/templates/docs/workflow.md`

### Requirement: Voies de .bootstrap/ dans project-lead.md
`project-lead.md` SHALL dire que `manifest.json`, `run-checks.mjs` et `base/` de `.bootstrap/` s'écrivent par la phase 5 (une proposition n'y servant qu'à une réparation selon `references/versioning.md` du plugin) et que `checks.json`, contenu du projet, s'édite par proposition ou dans une session sans `mainAgent`. Le hook MUST NOT changer : `GOVERNANCE`, message de refus et décision 1 d'ARCH-020 restent tels quels (scénario existant « Chemin qui a un rédacteur »).

#### Scenario: Voies de .bootstrap/
- **WHEN** `project-lead.md` est généré, en français ou en anglais
- **THEN** il cite `.bootstrap/`, la phase 5 pour `manifest.json`, `run-checks.mjs` et `base/`, la réparation selon `references/versioning.md` du plugin, et la proposition ou la session sans `mainAgent` pour `checks.json`

#### Scenario: Parité des langues
- **WHEN** `project-lead.md` est généré en français puis en anglais
- **THEN** les deux versions portent les mêmes blocs de module et les mêmes commandes citées
