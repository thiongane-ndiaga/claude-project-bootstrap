---
id: ARCH-005
title: Conventions de branches, commits et versionnement
domain: architecture
rules: false
---

# Conventions de branches, commits et versionnement

## Statut

Proposé.

## Context

Les liens issue ↔ branche ↔ changement ↔ PR doivent pouvoir se retrouver sans outil, et l'historique doit rester lisible.
@@module:release
Le changelog et les versions sont dérivés de cet historique (ARCH-004).
@@end
La langue des identifiants est l'anglais, celle de la documentation est la langue du projet.

## Decision

@@module:issue-source
- **Branche** : `<type>/<issue>-<slug>`, en anglais, à partir de `main`.
@@end
@@module:jira-source
- **Branche** : `<type>/<CLE-N>-<slug>`, en anglais, à partir de `main`.
@@end
- **Commits** : [Conventional Commits](https://www.conventionalcommits.org) en anglais ; types `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `ci`, `build`, `perf`, `style`, `revert`.
@@module:issue-source
- **PR** : titre au même format, car il devient le commit de squash sur `main` ; corps avec `Closes #N`.
@@end
@@module:jira-source
- **PR** : titre au même format, car il devient le commit de squash sur `main` ; corps avec `Refs <CLE-N>`.
@@end
@@module:dependabot
@@module:issue-source
- **Exception** : les PR de Dependabot (branche `dependabot/…`, titre `ci(deps): …`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue ni `Closes #N`.
@@end
@@module:jira-source
- **Exception** : les PR de Dependabot (branche `dependabot/…`, titre `ci(deps): …`) ne suivent pas `<type>/<CLE-N>-<slug>` et n'ont ni issue ni `Refs <CLE-N>`.
@@end
@@end
@@module:release
@@module:issue-source
- **Exception** : les PR de release-please (branche `release-please--…`, titre `chore(main): release X.Y.Z`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue ni `Closes #N`.
@@end
@@module:jira-source
- **Exception** : les PR de release-please (branche `release-please--…`, titre `chore(main): release X.Y.Z`) ne suivent pas `<type>/<CLE-N>-<slug>` et n'ont ni issue ni `Refs <CLE-N>`.
@@end
@@end
@@module:github
@@module:issue-source
- **Exception** : les PR de mise à jour du plugin (branche `chore/update-bootstrap-<version>`, titre `chore: update project-bootstrap to <version>` suivi de `(#N, …)` quand la version livre des issues du dépôt, phase 5 du skill `project-bootstrap`) ne suivent pas `<type>/<issue>-<slug>` et n'ont ni issue propre ni `Closes #N` : leur corps porte `Refs #N` pour chaque issue du dépôt qu'elles livrent.
@@end
@@end
@@module:github
- **Squash** : le dépôt garde le titre de la PR seul comme commit de squash (`squash_merge_commit_title=PR_TITLE`, `squash_merge_commit_message=BLANK`). Aucun `Closes #N` dans un commit : release-please le recopierait dans sa PR de release, que GitHub compterait comme une seconde PR fermante.
@@end
@@module:release
- **Versionnement** : [SemVer](https://semver.org), calculé par release-please à partir des commits. Avant 1.0.0, `feat` incrémente le patch et un changement cassant (`!`) le mineur ; première version `0.0.1`.
- **Tags** : `vX.Y.Z`, créés par release-please au merge de sa PR de release ; changelog dans `CHANGELOG.md`.
@@end

## Do's and Don'ts

### Do

- Un commit par étape logique.
- Mentionner `Refs #N` dans le corps des commits intermédiaires.

### Don't

@@module:release
- Ne pas créer de tag ni de release à la main.
- Ne pas éditer `CHANGELOG.md` ni `.release-please-manifest.json`.
@@end
@@module:github
- Ne pas écrire `Closes #N` dans un message de commit (il va dans le corps de la PR).
@@end
- Ne pas committer directement sur `main`.

## Consequences

### Positive

- Historique lisible, liens retrouvables par simple recherche.
@@module:release
- Changelog et versions automatiques.

### Negative

- Seuls les commits `feat` et `fix` apparaissent dans le changelog.
@@end

### Risks

- Un titre de PR mal formé fausse l'historique : contrôlé en CI par `scripts/check-pr-title.mjs`.

## Compliance and Enforcement

@@module:github
Le job `pr-title` de `ci.yml` vérifie le titre de PR. Pas de règle Archgate : l'historique git n'est pas une donnée du dépôt que `archgate check` peut lire de façon fiable.
@@end
@@module:gitlab
L'étape `Titre de PR` du `Jenkinsfile` vérifie le titre de PR (`scripts/check-pr-title.mjs`). Pas de règle Archgate : l'historique git n'est pas une donnée du dépôt que `archgate check` peut lire de façon fiable.
@@end

## References

- https://www.conventionalcommits.org
- https://semver.org
