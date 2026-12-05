Issue: #199
ADR: ARCH-022 (décisions 1 à 6, accepté ; étend le périmètre de la décision 5 d'ARCH-020 sans l'amender), ARCH-020 (décisions 1, 2, 5 et 7 : citées, non modifiées), ARCH-021 (décisions 1 et 2 : `GOVERNANCE` et message du hook inchangés), ARCH-006 (cité), ARCH-011 et ARCH-014 (table `PROFILES` inchangée)

## Why

Trois listes de chemins de gouvernance coexistent avec `agent-profiles` : `developer.writeExcept` (17 entrées), `GOVERNANCE` (12 entrées, décision 1 d'ARCH-020) et la puce « Fichiers de gouvernance » de `pr-readiness-review` (les 12, plus `.proposals/`). La différence entre `writeExcept` et la liste détectée est expliquée sauf pour `.bootstrap/` : interdit à `developer`, protégé par ARCH-020, il n'est ni dans la décision 1 ni dans la puce. `checks.json` et `run-checks.mjs`, exécutés en CI, peuvent donc changer sans trace d'origine ; les PR #190 et #193 les ont tracés « par prudence ». Aucun test ne garde l'alignement : une entrée ajoutée au hook n'est pas reportée dans le skill.

ARCH-022 décide l'option (A) : détecter `.bootstrap/`, nommer `.git/` parmi les exclusions, admettre une trace groupée pour `.bootstrap/base/` et garder l'alignement par un test dans les deux sens. Ce changement l'applique.

## What Changes

- Modèles `pr-readiness-review` (français et anglais) : la puce « Fichiers de gouvernance » relève aussi `.bootstrap/` ; sa phrase d'exclusion nomme `.git/` avec sa raison (absent de `git diff --name-only`) à côté de `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/` ; la puce « Origine des fichiers de gouvernance » dit la trace groupée de `.bootstrap/base/` (décision 3 d'ARCH-022). Les sept origines admises ne changent pas.
- Modèles `project-lead.md` (français et anglais) : une phrase sur les voies de `.bootstrap/` (décision 2 d'ARCH-022) : `manifest.json`, `run-checks.mjs` et `base/` par la phase 5 (une proposition n'y sert qu'à une réparation selon `references/versioning.md` du plugin) ; `checks.json` par proposition ou session sans agent principal.
- Test du module `agent-profiles` (`tests/profile-guard.test.mjs`), français et anglais : `developer.writeExcept` de chaque hook est comparé à la puce du modèle de même langue, dans les deux sens, avec un partage exact (treize entrées relevées, quatre exclues) (décision 5).
- `tests/scaffold.test.mjs` : `.bootstrap/` dans `GOV`, `.git/` dans l'expression des exclusions, condition de la trace groupée.
- Instantanés de `tests/snapshots/` régénérés ; `references/pitfalls.md` : une puce si utile (le test dépend des marqueurs « Exclus : » et « Excluded: »).

## Capabilities

### New Capabilities

Aucune.

### Modified Capabilities

- `profile-skills` : exigences « Fichiers de gouvernance relevés par pr-readiness-review » et « Fichiers exclus de la détection » modifiées (`.bootstrap/`, `.git/`) ; exigence ajoutée pour la trace groupée de `.bootstrap/base/`.
- `agent-profiles` : exigences ajoutées pour l'alignement de la puce sur `developer.writeExcept` (sens direct, partage exact et puce unique, sens inverse) et pour les voies de `.bootstrap/` dans `project-lead.md`.

## Écarts avec la demande et l'issue (à signaler au chef de projet)

- Capacité : la demande nommait `agent-profiles` seule. ARCH-022 (Compliance and Enforcement) place les exigences de détection, d'exclusion et de trace dans la spec `profile-skills`, où elles vivent : une modification sous `agent-profiles` laisserait deux specs contradictoires. Les deltas sont donc dans `profile-skills` (détection, exclusion, trace groupée) et `agent-profiles` (test d'alignement, `project-lead.md`).
- `project-lead.md` : absent de la liste de la demande, mais ARCH-022 le range dans ce changement (Compliance, dernier paragraphe ; Risks, « message générique ») pour les voies de la décision 2. Groupe de tâches séparé (tâche 3), demandé par ARCH-022 (Compliance and Enforcement, Risks) : il ne se retire pas seul.
- Trace groupée : la demande donnait la seule condition `git log` ; la décision 3 en exige deux (commits de phase 5 seulement et `manifest.json` modifié dans la branche, tracé seul). Les deux sont reprises. La décision 3 « peut être refusée seule » : exigence ajoutée séparée, qui dit être l'exception à « Trace d'origine exigée dans la PR » (exigence non modifiée, sept origines inchangées).
- Issue, critère 2 : « son exclusion est motivée » est écarté au profit de « `.bootstrap/` est détecté » (option A d'ARCH-022). Critère 1 : les exclusions déclarées sont celles d'ARCH-022 (décision 4).

## Hors périmètre

- La décision 1 d'ARCH-020, `GOVERNANCE` et le message de refus du hook (ARCH-021) ; la table `PROFILES` et `developer.writeExcept` (17 entrées).
- Une huitième origine admise pour `.bootstrap/` ; tout calcul de la puce par `scaffold.mjs`.
- Le message du hook pour `rm .bootstrap/x` : reste générique (ARCH-022, Risks).
- `docs/workflow.md` (modèle) : la ligne `developer` cite déjà les 17 entrées ; aucune modification.
- Les copies de ce dépôt (`.claude/skills/pr-readiness-review/SKILL.md`, `.claude/agents/project-lead.md`, `.bootstrap/base/`) : fichiers de gouvernance, reçus par la phase 5 après la release, avec trace dans la PR (tâche 8.1).
- Le renvoi d'ARCH-022 dans le statut d'ARCH-020 et la mise à jour d'arc42 après archivage : `architect`.

## Impact

Modèles `agent-profiles/templates{,.en}/.claude/skills/pr-readiness-review/SKILL.md` et `.claude/agents/project-lead.md` ; `agent-profiles/tests/profile-guard.test.mjs` ; `tests/scaffold.test.mjs` ; `tests/snapshots/` (instantanés contenant `agent-profiles`) ; éventuellement `references/pitfalls.md`. Specs `profile-skills` et `agent-profiles`. Aucun script du générateur, aucun hook, aucune table.
