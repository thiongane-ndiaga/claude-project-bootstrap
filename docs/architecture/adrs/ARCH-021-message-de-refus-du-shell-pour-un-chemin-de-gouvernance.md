---
id: ARCH-021
title: Message de refus du shell pour un chemin de gouvernance
domain: architecture
rules: false
files: ["skills/project-bootstrap/assets/modules/agent-profiles/**", "skills/project-bootstrap/references/pitfalls.md"]
---

# Message de refus du shell pour un chemin de gouvernance

## Statut

Accepté. Complète ARCH-011 (décision 2), ARCH-013 (conséquence négative) et ARCH-020 (décision 4), sans en amender aucun.

## Context

Issue #192 ; changement OpenSpec `192-lighten-project-lead-cost` (design D1 à D4 et D6).

Avec `agent-profiles`, un refus du shell de `project-lead` se termine par le `shellHint` de sa ligne de `PROFILES` : « Délègue cette commande à developer ou demande-la à l'utilisateur. » (anglais : « Delegate this command to developer or ask the user. » ; `profile-guard.mjs` des modèles : option `shellHint` de l'entrée `project-lead` et message du refus du shell). Pour une commande qui écrit un fichier de gouvernance sans rédacteur de profil, ce texte invite à ce qu'ARCH-020 interdit (Don't : « Ne pas déléguer à `developer` l'écriture d'un fichier de gouvernance »). arc42 §8 (bornage des profils d'agents), §11 (risques des profils d'agents) et `pitfalls.md` (section « Profils par défaut, orchestrateur et skills de méthodes ») le consignent comme un changement de hook non décidé ; la consigne de `project-lead.md` l'emporte en attendant.

Contraintes lues :

- ARCH-011, décision 2 : la table `PROFILES` porte les droits et les options, dont `shellHint` ; le changement 192 ne la modifie pas.
- ARCH-020, décision 1 : liste des fichiers de gouvernance sans rédacteur ; décision 3 : l'utilisateur lance `git apply` sur `.proposals/<nom>.patch` ; Don't : aucune entrée `PROFILES` pour la procédure de proposition.
- La liste `writeExcept` de `developer` (table `PROFILES` du hook) contient aussi des chemins hors de la décision 1 d'ARCH-020 : `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/`, qui ont un rédacteur (décision 7) ; `.bootstrap/`, écrit par la phase 5 (décision 6) ; `.git/`, absent de la décision 1. Y proposer un patch sous `.proposals/` serait faux.
- Le message de refus reprend déjà la commande (`commande refusée « … »`, dans le refus du shell du hook) ; la phrase ajoutée, elle, est statique.
- Le test du refus (`profile-guard.test.mjs`, vérification « project-lead : shell d'écriture refusé avec invitation à déléguer ») attend `developer` dans le message.

Options comparées (rapport d'`architect`, skill `adr-options-comparison`, à consigner dans l'issue #192) :

| Critère | (a) Amender ARCH-011 d. 2 et ARCH-020 d. 4 | (b) Nouvel ADR qui complète ARCH-011, ARCH-013 et ARCH-020 | (c) Ne rien décider |
|---|---|---|---|
| Accord avec le Don't d'ARCH-020 | oui | oui | non : le message contredit la règle |
| Place des règles de détection | aucune : ARCH-011 d. 2 décrit la table, ARCH-020 d. 4 les consignes des prompts | une section Decision qui porte le message et sa détection | — |
| Acceptation | deux ADR acceptés rouverts | un ADR à accepter, renvois ajoutés ensuite | aucune |
| Effet sur le changement 192 | possible | possible | bloqué : `CLAUDE.md` exige un ADR avant le changement de hook ; arc42 et `pitfalls.md` gardent « non décidé » |
| Réversibilité | moyenne : retirer le message réécrit encore deux ADR | bonne : l'ADR se remplace | — |

(a) est écartée : le message est un mécanisme du hook, hors de la table que décrit ARCH-011 décision 2 et hors des consignes de prompt que fixe ARCH-020 décision 4 ; ses règles de détection n'ont leur place dans aucun des deux, et l'amendement rouvre l'acceptation de deux ADR pour une phrase d'aide. (c) maintient un message qui contredit une règle acceptée. (b) est retenue.

Hors de cet ADR : le changement 192 ne documente aucune règle de permission qui supprime la confirmation avant un push, une PR ou un merge (décision de l'utilisateur, issue #192). Fait établi (documentation de Claude Code, page `permission-modes`, consultée le 2026-11-29) : le mode auto permet par défaut « Pushing to any branch of the repository you're working in, including the default branch » et bloque « Merging a pull request no human has approved ». Ce défaut ne vaut pas permission : le projet exige l'accord explicite de l'utilisateur pour chaque push (ARCH-020, décision 4). Les refus rapportés pour les sessions du changement 192 portaient sur des merges : cet accord est voulu (`CLAUDE.md`, Règles : « Les commandes `gh` qui écrivent (issue/pr/release create, merge) demandent toujours l'accord de l'utilisateur » ; niveau 5 de l'échelle d'arbitrage) ; `pitfalls.md` consigne seulement ce fait.

## Decision

1. **Message de gouvernance** : au refus du shell d'un profil qui porte `shellHint` (aujourd'hui `project-lead`), le hook ajoute, au lieu de `shellHint`, un message statique quand la commande cite un chemin de la décision 1 d'ARCH-020 : une commande qui écrit ce chemin n'est pas déléguée à `developer`, qui écrit un patch sous `.proposals/` que l'utilisateur applique ; une autre est déléguée à `developer` ou demandée à l'utilisateur. Le message ne contient aucune donnée de la commande.
2. **Hors de la table** : la liste des chemins et le texte sont deux constantes hors de `PROFILES`, qui ne change pas ; `shellHint` reste une option de table (ARCH-011, décision 2). La liste n'est pas `writeExcept`.
3. **Détection** : la commande est découpée en jetons aux blancs, aux guillemets, à `=`, aux opérateurs `> < | ; & ( ) ,` et, dans un jeton qui commence par `-`, à `:`. Chaque jeton est comparé sans casse, `\` converti en `/`, `./` initial retiré : un fichier correspond par égalité ; un dossier (entrée terminée par `/`) si le jeton lui est égal sans la barre finale ou commence par le dossier avec la barre ; aucune sous-chaîne. Une commande dont les deux premiers jetons sont `git` et `apply` et dont un jeton commence par `.proposals/` reçoit aussi ce message : l'utilisateur seul la lance (ARCH-020, décision 3). Un chemin absolu ou construit (`$x`) garde `shellHint`.
4. **Droits inchangés** : l'autorisation (code 0 ou 2) est décidée avant la détection et n'en dépend pas, `git apply` compris ; un profil sans `shellHint` n'ajoute rien. Les hooks français et anglais portent la même liste et les mêmes séparateurs.
5. **Complète** ARCH-011 (décision 2), ARCH-013 (conséquence négative) et ARCH-020 (décision 4), sans en amender aucun.

## Do's and Don'ts

### Do

- Écrire le message français selon le design D4 : « Cette commande cite un fichier de gouvernance : si elle l'écrit, ne la délègue pas à `developer` ; fais-lui écrire un patch sous `.proposals/` que l'utilisateur applique. Sinon, délègue-la à `developer` ou demande-la à l'utilisateur. » ; le message anglais équivalent cite `.proposals/`, `developer` et `user`.
- Garder la liste égale aux douze entrées de la décision 1 d'ARCH-020 (design D2), et vérifier par un test qu'elle est incluse dans `developer.writeExcept` et égale dans les deux langues.
- Donner le message générique à toute commande refusée qui ne remplit pas la décision 3. Cas limites : voir les scénarios du changement 192 (`openspec/changes/archive/2026-11-30-192-lighten-project-lead-cost/specs/agent-profiles/spec.md`).
- Modifier la liste du hook dans la même PR qu'une modification de la décision 1 d'ARCH-020.

### Don't

- Ne pas ajouter d'option ni d'entrée à `PROFILES` pour ce message, ni modifier `shellHint`.
- Ne pas faire dépendre le code de sortie du hook de la détection, ni permettre `git apply` à `project-lead`.
- Ne pas insérer dans le message ajouté le chemin détecté ni un fragment de la commande.
- Ne pas chercher un chemin de gouvernance par sous-chaîne.
- Ne pas citer les commandes `git apply` dans le message : la procédure reste dans `project-lead.md`.

## Consequences

### Positive

- **Cohérence** : pour un chemin détecté, le message du hook ne contredit plus le Don't d'ARCH-020 ; arc42 et `pitfalls.md` peuvent retirer « non décidé ».
- **Droits stables** : la table et les codes de sortie ne changent pas ; aucun profil ne gagne ni ne perd de commande.
- **Texte statique** : la phrase ajoutée ne renvoie au modèle aucune donnée de la commande.
- **Testabilité** : la détection se vérifie par des cas simples, dans les deux langues.

### Negative

- **Deux listes** dans le hook (`writeExcept` et la liste de gouvernance) : à tenir alignées.
- **Faux négatifs** : un chemin absolu, construit (`$x`) ou cité autrement reçoit le message générique, qui invite encore à la délégation ; la consigne de `project-lead.md` l'emporte.
- **Message plus long** pour une commande qui cite la gouvernance sans l'écrire (`git add CLAUDE.md`) : il reste vrai, au prix d'une phrase.

### Risks

- **Liste qui dérive de la décision 1 d'ARCH-020** : le test vérifie l'inclusion dans `writeExcept` et la parité des langues, pas l'égalité avec le texte de l'ADR. Mitigation : Do de mise à jour dans la même PR, relecture par `qa-engineer`.
- **Phase 5** : une commande de mise à jour refusée à `project-lead` qui cite un chemin de gouvernance reçoit le message de gouvernance, alors qu'elle se délègue à `developer`. Mitigation : l'exception reste régie par ARCH-020, décision 6, et par `project-lead.md`.
- **Projets générés** : `keep` sur `profile-guard.mjs` garde l'ancien message. Mitigation : rapport `kept` de `--update` (ARCH-014) ; la consigne de `project-lead.md` l'emporte.

## Compliance and Enforcement

- Tests du module (`assets/modules/agent-profiles/tests/profile-guard.test.mjs`), hooks français et anglais : scénarios de l'exigence « Message de refus du shell pour un chemin de gouvernance » de la spec du changement 192, inclusion dans `developer.writeExcept`, parité des listes.
- Instantanés de la matrice ; relecture de l'ADR et du changement par `qa-engineer`.
- Pas de règle Archgate : le sujet est du contenu de modèles.

À l'acceptation d'ARCH-021, `architect` ajoute une ligne de renvoi à ARCH-021 dans le statut d'ARCH-011, d'ARCH-013 et d'ARCH-020, complétés et non amendés ; après l'archivage du changement 192 (`openspec archive 192-lighten-project-lead-cost --yes`, dans la PR), il met à jour arc42 §8 (puce « Message de refus du shell pour un chemin de gouvernance ») et §11 (risques d'ARCH-021) par le skill `arc42-update`.

## References

- Issue #192 ; changement OpenSpec `192-lighten-project-lead-cost` (`proposal.md`, `design.md`, `specs/agent-profiles/spec.md`)
- [ARCH-011](./ARCH-011-profils-d-agents-bornes-par-un-hook-unique.md), [ARCH-013](./ARCH-013-chef-de-projet-comme-agent-principal-active-par-mainagent.md), [ARCH-020](./ARCH-020-fichiers-de-gouvernance-modifi-s-par-proposition-avec-agent-profiles.md) (complétés) ; [ARCH-012](./ARCH-012-agents-skills-et-commandes-lancables-par-un-profil.md), [ARCH-014](./ARCH-014-profils-optionnels-choisis-par-la-cle-profiles.md) (cités, non modifiés)
- `skills/project-bootstrap/assets/modules/agent-profiles/templates{,.en}/.claude/hooks/profile-guard.mjs`, `skills/project-bootstrap/assets/modules/agent-profiles/tests/profile-guard.test.mjs`, `skills/project-bootstrap/references/pitfalls.md`
- arc42 : [§8](../arc42/08-concepts-transverses.md), [§11](../arc42/11-risques-et-dette-technique.md)
- https://code.claude.com/docs/en/permission-modes
