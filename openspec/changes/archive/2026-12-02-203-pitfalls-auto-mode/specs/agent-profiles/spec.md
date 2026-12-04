## MODIFIED Requirements

### Requirement: Accord explicite avant un merge consigné
`pitfalls.md` SHALL consigner, dans une puce distincte de celle sur `gh repo create --push`, que l'accord explicite est demandé avant un merge (`CLAUDE.md`) et que, selon l'essai du 2026-12-01, le mode auto refuse un push, une PR, une issue ou un merge lancés par un sous-agent sans accord dans la session du demandeur, et qu'un `git push` n'est lancé que par l'utilisateur. Le plugin MUST NOT proposer ni générer de règle de permission pour `git push`, `gh pr create` ou `gh pr merge`.

#### Scenario: Pitfall consigné
- **WHEN** le test de génération lit `references/pitfalls.md`
- **THEN** une puce contient les mots-clés fixés par le design D1 (merge, accord explicite, push, `git push`, mode auto, éprouvé, sous-agent, session, utilisateur, contredit, aucune règle de permission, `CLAUDE.md`, ARCH-020, 2026-11-29, 2026-12-01), elle ne contient ni « non éprouvé » ni « pas bloqué par défaut », et la puce sur `gh repo create --push` y figure toujours

#### Scenario: Aucune règle générée
- **WHEN** un projet est généré avec tous les modules
- **THEN** aucune entrée de `permissions.allow`, `permissions.ask`, `permissions.deny` ni de `autoMode` des réglages générés ne porte sur `git push`, `gh pr create` ou `gh pr merge`
