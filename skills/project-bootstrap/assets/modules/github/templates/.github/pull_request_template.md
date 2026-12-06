<!-- Titre de la PR : Conventional Commit en anglais, ex. "feat(auth): add password reset" -->

@@module:issue-source
Closes #
@@module:jira
Jira : 
@@end
@@end
@@module:jira-source
Refs {{JIRA_KEY_EXAMPLE}}
@@end
@@module:openspec

## Changement OpenSpec
@@module:issue-source
`openspec/changes/<issue>-<slug>/` (archivé sous `openspec/changes/archive/` avant le merge)
@@end
@@module:jira-source
`openspec/changes/<cle-n>-<slug>/` (archivé sous `openspec/changes/archive/` avant le merge)
@@end
@@end
@@module:archgate

## ADR
<!-- PREFIXE-NNN, ... ou « aucun » -->
@@end

## Résumé
<!-- Ce qui change. -->
@@module:agent-profiles

## Fichiers de gouvernance modifiés et origine
<!-- Une ligne par fichier : `chemin` : origine. Origines admises : proposition appliquée par l'utilisateur, phase 5 du plugin, session sans agent principal, `openspec update`, écriture d'Archgate, PR Dependabot ou PR de release-please. « aucun » si la branche n'en modifie pas. Proposition : patch `.proposals/<nom>.patch`. -->
@@end

## Checklist
@@module:openspec
- [ ] `openspec validate --all --strict --no-interactive` passe
- [ ] Changement OpenSpec archivé (`/opsx:archive`)
@@end
@@module:archgate
- [ ] `archgate check` passe
@@end
@@module:arc42
- [ ] Sections arc42 impactées mises à jour : <!-- ex. 5, 8, ou « aucune » -->
@@end
