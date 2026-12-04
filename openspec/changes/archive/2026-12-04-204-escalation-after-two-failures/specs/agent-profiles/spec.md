## ADDED Requirements

### Requirement: Escalade après deux échecs identiques
Avec `agent-profiles`, `project-lead.md` SHALL dire qu'après deux échecs identiques d'un même agent délégué (même brief, même résultat), `project-lead` n'en lance pas un troisième : il s'arrête, rapporte l'état précis et demande à l'utilisateur. `CLAUDE.md` et `docs/workflow.md` générés SHALL porter la même ligne après l'échelle, qui garde ses cinq lignes. La ligne MUST tenir en moins de 500 caractères.

#### Scenario: Consigne du prompt
- **WHEN** `project-lead.md` est généré avec `agent-profiles`, en français puis en anglais
- **THEN** il contient une seule ligne d'escalade avec les mots-clés fixés par le design D4 : « deux échecs identiques », « même brief », « même résultat », « limite de tours », « refus du hook », « test rouge », « troisième », « état précis », « cause établie », « ce qui reste », « utilisateur » (« two identical failures », « same brief », « same result », « turn limit », « hook refusal », « red test », « third », « precise state », « established cause », « what remains », « the user »)

#### Scenario: Même ligne dans les modèles de gouvernance
- **WHEN** un projet est généré avec `agent-profiles`, en français puis en anglais
- **THEN** la ligne d'escalade de `CLAUDE.md` et celle de `docs/workflow.md` égalent celle de `project-lead.md` de la même langue, ne sont pas des lignes de tableau, et l'échelle de chaque fichier compte toujours cinq lignes identiques à celles de `project-lead.md`

#### Scenario: Ligne hors des blocs de module
- **WHEN** `project-lead.md` est généré avec `claude` et `agent-profiles` seuls, puis avec tous les modules
- **THEN** il contient la ligne d'escalade une fois dans les deux cas

#### Scenario: Longueur de la ligne
- **WHEN** la ligne d'escalade est lue dans `project-lead.md`, en français puis en anglais
- **THEN** elle compte moins de 500 caractères

#### Scenario: Ligne du double encodage
- **WHEN** `docs/workflow.md` est généré avec `agent-profiles` et une table de double encodage
- **THEN** la table contient une ligne sur l'escalade après deux échecs identiques, dont le garde-fou est « consigne seulement » (« instruction only » en anglais)

#### Scenario: Sans agent-profiles
- **WHEN** un projet est généré sans `agent-profiles`
- **THEN** ni `CLAUDE.md` ni `docs/workflow.md` ne contiennent la ligne d'escalade ni le mot-clé « deux échecs identiques » (« two identical failures » en anglais)
