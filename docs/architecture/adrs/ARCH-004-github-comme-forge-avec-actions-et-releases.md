---
id: ARCH-004
title: GitHub comme forge, avec Actions et Releases
domain: architecture
rules: true
---

# GitHub comme forge, avec Actions et Releases

## Statut

Accepté. Amendement #247 (macOS informatif, règle de relance) : proposé le 2026-12-28 ; son acceptation par l'utilisateur précède le merge de la PR, et le statut devient alors « Accepté ; amendement #247 accepté le <date> ». La protection actuelle (checks des trois systèmes exigés, plus `pr-title`) prévaut jusqu'à l'acceptation.

## Context

Le projet a besoin de tout le cycle — ticket, suivi, revue, CI, livraison — sur le plan GitHub Free d'un compte personnel. Le dépôt est public. Conditions vérifiées le 2026-10-31 sur docs.github.com :
- en public, branches protégées et rulesets sont disponibles sur le plan Free ;
- les runners standards hébergés par GitHub sont gratuits.

### macOS non acquis (amendement #247)

Depuis le 16 novembre 2026 (première non-acquisition relevée), le job `checks (macos-latest)` n'obtient parfois aucun runner : annotation « The job was not acquired by Runner of type hosted even after multiple attempts », notice « Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times », job annulé à 15 minutes. Constat : `gh api repos/{owner}/{repo}/actions/jobs/<id>` rend `runner_name` vide et `steps` vide (critère établi par les sorties `gh` lues sur les jobs des PR #241 et #243). Fréquence relevée dans #247 (non-acquisitions sur tentatives) : 0/70 du 3 au 15 novembre, 1/28 du 16 au 30 novembre, 7/63 du 1er au 15 décembre, 9/20 du 16 au 28 décembre. Dans les six runs relus un par un dans #247, seul le job macOS n'est pas acquis ; le relevé n'a pas compté les échecs d'acquisition d'Ubuntu et de Windows sur l'ensemble des runs. Sources web, consultées le 2026-12-28 par une lecture résumée par un outil, à lire avec prudence :
- discussion communautaire GitHub #211885 : un commentaire d'un membre identifié du personnel de GitHub, selon le profil, le 13 décembre 2026, annonce plus de capacité macOS en janvier et une reprise progressive en janvier-février, pas « en une fois », sous la réserve « plans are only plans » ;
- issue `actions/runner-images` #15291 (ouverte le 10 novembre 2026) : un commentaire de la personne assignée à l'issue (20 novembre) parle d'un problème de capacité des hôtes macOS et non des images, sans échéance, et note qu'une relance n'aide pas toujours ;
- githubstatus.com : aucun incident macOS déclaré sur la période ;
- la documentation des runners hébergés dit seulement qu'en période de forte demande un job macOS « may take longer to start ».

Options écartées : délai d'acquisition réglable côté workflow (la page de référence des runners hébergés, consultée le 2026-12-28 par une lecture résumée par un outil, ne décrit aucun délai d'acquisition réglable ; base empirique de #247 : les jobs jamais acquis sont annulés à 900 ou 901 secondes alors que `ci.yml` fixe `timeout-minutes: 25`, donc ce délai ne régit pas l'acquisition) ; autre étiquette macOS (la même page, même lecture, liste des étiquettes Intel hébergées, `macos-15-intel` et `macos-26-intel` ; gain de capacité non établi : aucune preuve d'une file moins chargée) ; relance automatique (consomme des runs sans lever la cause, et masque un vrai échec) ; macOS hors de la matrice ou sur un déclencheur limité (perd la couverture que demandent `CONTRIBUTING.md` et [ARCH-006](./ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md)). La relance manuelle est établie empiriquement : `gh run rerun <run> --failed` a relancé le job macOS conclu `cancelled` (PR #239, #241, #243), sans que la documentation le garantisse.

## Decision

- **GitHub** est la forge : Issues (formulaires YAML), pull requests en squash merge, Actions.
- **Projects** : colonnes Todo, In Progress, In Review, Done ; automatisations natives (auto-add, item closed et PR merged → Done).
  *In Progress* et *In Review* sont posés par le workflow `.github/workflows/project-status.yml` (appels à l'API GitHub par `gh`), inactif tant que le secret `PROJECT_TOKEN` et la variable `PROJECT_NUMBER` n'existent pas ; la création du secret vaut accord explicite pour ces appels.
- **CI** (`.github/workflows/ci.yml`) : `ubuntu-latest`, `windows-latest` et `macos-latest` (`ciOs` de `.bootstrap/checks.json`, gratuits en public) ; `checks (macos-latest)` est informatif (amendement #247, revue en février 2027).
- **Release** (`.github/workflows/release.yml`) par `googleapis/release-please-action` (Apache-2.0).
- **Analyse de qualité** facultative (module `sonar` des projets générés) : job `sonar` de `ci.yml` par `SonarSource/sonarqube-scan-action` (LGPL-3.0) vers un service externe (SonarCloud ou serveur) ; inactif tant que l'utilisateur n'a pas créé le secret `SONAR_TOKEN`, ce qui vaut accord explicite pour cette analyse. Avec GitLab et Jenkins, l'accord est l'identifiant Jenkins `SONAR_TOKEN` et la variable `SONAR_ENABLED`.
- Actions tierces open source uniquement, **épinglées sur un SHA de commit** (les actions locales `./…` exceptées).
- Aucune automatisation qui consomme des tokens d'API en CI sans accord explicite.
- La branche `main` est protégée ; checks exigés avant merge : `pr-title`, `checks (ubuntu-latest)`, `checks (windows-latest)`. « CI verte » désigne ces checks, plus la règle macOS des Do's.
- Claude Code passe par la CLI `gh` : lecture pré-approuvée, écriture soumise à approbation.

## Do's and Don'ts

### Do

- Activer `git config core.hooksPath .githooks` dans chaque clone.
- Ne merger qu'une PR dont la CI est verte : checks exigés verts, et `checks (macos-latest)` vert ou non acquis. Non acquis : annotation « The job was not acquired by Runner of type hosted… » et `gh api repos/{owner}/{repo}/actions/jobs/<id>` rendant `runner_name` vide et `steps` vide, alors qu'Ubuntu et Windows sont verts.
- macOS non acquis : au plus deux relances (`gh run rerun <run> --failed`), lancées par l'utilisateur ou par un agent délégué (`developer`) avec son accord (écriture visible ; le shell de `project-lead` refuse `gh run rerun`) ; puis merge sans macOS, le corps de la PR consignant le constat (identifiants des runs et des tentatives, annotation).
- Après le merge, lire le run du push sur `main`. Job macOS acquis puis en échec : proposer aussitôt une issue à l'utilisateur. Non acquis : une seule relance du run, à la demande de l'utilisateur ; toujours non acquis, la validation est reportée au prochain push sur `main` qui acquiert macOS, le constat est consigné dans #247, sans nouvelle issue.

### Don't

- Ne pas référencer une action par tag mobile (`@v4`).
- Ne pas fusionner une PR dont le job macOS a acquis un runner et conclut autrement que `success` (étape en échec, annulation après démarrage) : c'est un vrai échec, bloquant.

## Consequences

### Positive

- Cycle complet sans coût.
- Traçabilité native : `Closes #N`.

### Negative

- La CI de la PR de release-please demande une approbation manuelle (run déclenché par le bot).
- Les conditions du plan Free peuvent changer.
- macOS informatif (#247) : la couverture macOS avant merge, sur laquelle s'appuient `CONTRIBUTING.md` (ligne 23) et [ARCH-006](./ARCH-006-strategie-de-mise-a-jour-des-fichiers-generes.md) (`git merge-file`, action composite locale), n'est plus garantie ; une régression propre à macOS peut atteindre `main` et n'est vue qu'au run du push. L'exigence de `CONTRIBUTING.md` (« Les tests doivent passer sous Linux, Windows et macOS ») reste vraie pour la CI, qui exécute macOS à titre informatif ; la tension avec un merge sans macOS est assumée jusqu'à la revue de février 2027.
- Chaque relance attend jusqu'à 15 minutes et demande l'accord de l'utilisateur : merge retardé.

### Risks

- Changement des conditions du plan Free : à revérifier sur docs.github.com avant tout ajout de CI.
- Capacité macOS arm64 non rétablie, ou non-acquisition étendue à Ubuntu ou Windows (non comptée dans #247). Mesure : revue en février 2027 (capacité annoncée pour janvier-février, à confirmer) ; `checks (macos-latest)` redevient exigé si l'on compte moins d'une non-acquisition sur 20 tentatives sur un mois ; un autre système non acquis relève d'une nouvelle décision.
- Push sur `main` non acquis sur macOS (cas vu dans #247, runs 50025963036 et 50327573137) : plusieurs commits peuvent s'accumuler sur `main` sans validation macOS. Mesure : une relance à la demande de l'utilisateur, puis validation par le prochain push qui acquiert macOS (Do's) ; constat dans #247.

## Compliance and Enforcement

`ARCH-004-github-comme-forge-avec-actions-et-releases.rules.ts` vérifie la présence des templates (`.github/ISSUE_TEMPLATE/`, `pull_request_template.md`), des workflows, et l'épinglage sur un SHA de chaque `uses:`.

Checks exigés : réglage du dépôt, appliqué par l'utilisateur. Ordre de transition de l'amendement #247 :
1. l'utilisateur accepte l'amendement ; le statut passe à « Accepté ; amendement #247 accepté le <date> » et la mention « proposé, non accepté » de la ligne macOS d'arc42 §11 est retirée ;
2. l'utilisateur applique `.proposals/247-workflow-macos.patch` (`docs/workflow.md`) avant le merge ;
3. l'utilisateur retire `checks (macos-latest)` de la protection de `main` ;
4. la PR de l'amendement est fusionnée, sans exception admin.

Sans cet ordre, la PR de l'amendement ne pourrait être fusionnée, en cas de non-acquisition, que par contournement admin (`enforce_admins` est `false`).

Retrait du check (étape 3) : Settings > Branches > règle de `main` > Require status checks to pass before merging > retirer `checks (macos-latest)` ; ou, par l'API (endpoint « Remove status check contexts ») :

```
gh api -X DELETE repos/{owner}/{repo}/branches/main/protection/required_status_checks/contexts -f "contexts[]=checks (macos-latest)"
```

Commande à vérifier : la documentation décrit le corps `{"contexts": [...]}` sans dire si l'endpoint retire un check posé par le champ `checks` (avec `app_id`) ; en cas de doute, passer par l'interface. Relecture : `gh api repos/{owner}/{repo}/branches/main/protection` doit lister `pr-title`, `checks (ubuntu-latest)` et `checks (windows-latest)` seulement. Le contrôle `forge-protection` de `skills/project-bootstrap/scripts/audit.mjs` ne signale qu'un check exigé sans job correspondant, donc pas ce retrait. La règle de relance et le constat dans la PR sont des consignes, relues en revue de PR.

## References

- https://docs.github.com/en/billing/concepts/product-billing/github-actions
- https://github.com/github/docs : `data/reusables/gated-features/protected-branches.md`, `repo-rules.md`
- https://github.com/googleapis/release-please-action
- Issue #247 (cause, fréquence, configuration)
- Consultées le 2026-12-28, lecture résumée par un outil, à lire avec prudence :
  - https://github.com/orgs/community/discussions/211885
  - https://github.com/actions/runner-images/issues/15291
  - https://www.githubstatus.com/
  - https://docs.github.com/en/actions/reference/runners/github-hosted-runners (« During periods of high demand, jobs that run on macOS runners may take longer to start »)
  - https://docs.github.com/en/rest/branches/branch-protection#remove-status-check-contexts
