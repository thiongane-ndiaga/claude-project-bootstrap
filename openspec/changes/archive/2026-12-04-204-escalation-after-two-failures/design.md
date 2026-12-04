## Contexte

Lu pour ce changement : l'issue #204 ; `CLAUDE.md` (section « Arbitrage », niveaux 1 à 5) ; `docs/workflow.md` du dépôt (lignes 60 à 70) ; les modèles `project-lead.md` (français et anglais : sections « Brief borné », « Échelle d'arbitrage » et sa ligne « Garde-fous : … deux tours de confrontation au plus avant d'arbitrer … »), `core/templates{,.en}/CLAUDE.md` (lignes 118 à 130) et `core/templates{,.en}/docs/workflow.md` (lignes 184 à 194, table de double encodage lignes 293 à 335) ; les specs `agent-profiles` (« Profil project-lead », « Garde-fous de project-lead », « Consigne de briefing de project-lead »), `compaction-persistence` (« Échelle d'arbitrage dans le CLAUDE.md ») et `workflow-document` (« Échelle d'arbitrage et journal des décisions », « Table de double encodage ») ; `tests/scaffold.test.mjs` (échelle à cinq lignes : lignes 2130, 2146, 2728, 2786-2801 ; mots-clés du brief : lignes 3066-3095) ; ARCH-013 (décision 6), ARCH-020, ARCH-021, ARCH-023 ; arc42 §8 (lignes 172 et 180) ; le changement archivé `192-lighten-project-lead-cost` (modèle de méthode).

Constat : ni l'échelle, ni « Garde-fous », ni « Brief borné » ne disent quoi faire après un échec répété d'un agent délégué. « Brief borné » dit seulement de relire le dépôt avant de relancer un agent dont le rapport ne remonte pas, et de découper une tâche qui dépasse la limite de tours. Aucune exigence de la spec ne traite l'escalade (Grep `arbitrage`, `deux tours`, `escalade` dans `openspec/specs/` : aucune exigence à modifier).

## Décisions

### D1. Décision de l'utilisateur (niveau 4)

« Escalader à l'utilisateur » : après deux échecs identiques d'un même agent délégué, `project-lead` s'arrête et demande à l'utilisateur, sans troisième lancement. Les deux pistes de l'issue sont tranchées en faveur de la première (solliciter l'utilisateur dès le deuxième échec identique) ; la seconde (arbitrage préalable : autre profil, découpe, contre-avis de `second-opinion`) est écartée, au motif du coût. Cette décision est de niveau 4 de l'échelle (périmètre du comportement de `project-lead`) ; elle est consignée ici, sans ADR (D6).

### D2. Une ligne hors du tableau, pas une sixième ligne

Les specs en vigueur et les tests exigent une échelle à cinq lignes de tableau, identiques dans `project-lead.md`, `CLAUDE.md` et `docs/workflow.md` (`/^\| [1-5] \|/`, longueur 5). L'escalade n'est pas un niveau de « qui tranche » : c'est un déclencheur (quand remonter). Elle est donc une ligne de texte distincte, après le tableau, qui commence par `Escalade :` (`Escalation:` en anglais) : aucune exigence existante ne change, aucun MODIFIED. Elle est placée :

- dans `project-lead.md`, après le paragraphe « Garde-fous » (section « Échelle d'arbitrage »), hors de tout bloc `@@module` : elle existe quels que soient les modules ;
- dans `CLAUDE.md` (section « Arbitrage »), après le tableau, dans le bloc `@@module:agent-profiles` existant ;
- dans `docs/workflow.md` (section « Échelle d'arbitrage »), après le paragraphe « Le « toi » est le chef de projet… ».

La même ligne figure mot pour mot dans les trois fichiers d'une même langue (comme l'échelle : ARCH-013 décision 6, spec `compaction-persistence`).

### D3. Texte exact

Français (290 caractères environ) :

> Escalade : après deux échecs identiques d'un même agent délégué (même brief, même résultat : limite de tours, refus du hook, test rouge identique), n'en lance pas un troisième ; arrête-toi, rapporte l'état précis (ce qui est fait, la cause établie, ce qui reste) et demande à l'utilisateur.

Anglais :

> Escalation: after two identical failures of the same delegated agent (same brief, same result: turn limit, hook refusal, identical red test), do not launch a third; stop, report the precise state (what is done, the established cause, what remains) and ask the user.

Ligne de la table de double encodage de `docs/workflow.md` (bloc `agent-profiles`, après « Qui écrit ne relit pas ») :

```
| Après deux échecs identiques d'un même agent délégué, `project-lead` s'arrête et demande à l'utilisateur. | consigne seulement |
| After two identical failures of the same delegated agent, `project-lead` stops and asks the user. | instruction only |
```

(la première ligne pour le modèle français, la seconde pour l'anglais)

### D4. Mots-clés des tests

Sous-chaîne, sans casse ; le texte généré les contient tels quels. L'implémentation peut conjuguer autour des mots-clés, pas les reformuler ; si elle doit le faire, elle met d'abord cette table à jour (`opsx:update`).

| Fichier | Français | Anglais |
|---|---|---|
| ligne d'escalade (`project-lead.md`, `CLAUDE.md`, `docs/workflow.md`) | `deux échecs identiques`, `même brief`, `même résultat`, `limite de tours`, `refus du hook`, `test rouge`, `troisième`, `état précis`, `cause établie`, `ce qui reste`, `utilisateur` | `two identical failures`, `same brief`, `same result`, `turn limit`, `hook refusal`, `red test`, `third`, `precise state`, `established cause`, `what remains`, `the user` |
| ligne de la table de double encodage | `deux échecs identiques`, `project-lead`, `consigne seulement` | `two identical failures`, `project-lead`, `instruction only` |

Contrôles structurels : la ligne commence par `Escalade :` / `Escalation:` ; elle apparaît une fois par fichier ; elle n'est pas une ligne de tableau ; les trois lignes d'une langue sont égales ; sa longueur est inférieure à 500 caractères ; l'échelle garde cinq lignes égales entre les trois fichiers (tests existants) ; sans `agent-profiles`, ni `CLAUDE.md` ni `docs/workflow.md` ne contiennent `deux échecs identiques` / `two identical failures` ; `project-lead.md` généré avec `claude` et `agent-profiles` seuls, puis avec tous les modules, contient la ligne une fois.

### D5. Sens de « identique » et lien avec le brief borné

Un échec est identique à un autre quand le brief et le résultat sont les mêmes. Relancer avec un brief changé (tâche découpée, contraintes précisées, consigne « relis le dépôt » appliquée) n'est pas un échec identique : la consigne de « Brief borné » (relire le dépôt, découper une tâche trop longue) reste la voie du premier échec. Le deuxième échec avec le même brief déclenche l'escalade. Le jugement « même résultat » reste celui de `project-lead` : le texte donne trois exemples (limite de tours, refus du hook, test rouge identique) sans prétendre à l'exhaustivité.

### D6. ADR et arc42

- Aucun nouvel ADR : la décision est de niveau 4 mais elle ne fixe ni stack, ni format, ni contrainte transverse durable ; elle est une consigne de prompt, consignée ici et dans la spec, comme les consignes de briefing de `192-lighten-project-lead-cost`.
- ARCH-013 (décision 6, « Règles critiques doublées ») porte l'échelle d'arbitrage dans `project-lead.md` et `CLAUDE.md`. La ligne d'escalade ne la contredit pas (l'échelle garde cinq niveaux) ; `architect` confirme s'il faut un renvoi dans ARCH-013 (tâche 5.2). Aucune autre ADR ne cite l'échelle (Grep `Échelle d'arbitrage` dans `docs/architecture/adrs/` : ARCH-013, ARCH-020, ARCH-021 et ARCH-023 ; seule ARCH-013 la décrit, les autres y renvoient).
- arc42 §8 (lignes 172 et 180, « échelle d'arbitrage … trois copies comparées par un test ») : à compléter par `architect` après l'archivage (tâche 5.2) ; la ligne d'escalade est une quatrième consigne doublée dans les mêmes trois fichiers.

### D7. Fichiers de gouvernance de ce dépôt

`CLAUDE.md`, `docs/workflow.md` et `.claude/agents/project-lead.md` de ce dépôt (et `.bootstrap/base`) sont des fichiers de gouvernance (ARCH-020) : ce changement ne les modifie pas. `CLAUDE.md` et `docs/workflow.md` suivent la procédure de proposition (tâche 5.1 : `developer` prépare un patch `.proposals/`, l'utilisateur l'applique) ; `project-lead.md` et `.bootstrap/base` par la phase 5 de `SKILL.md` (mise à jour du plugin), avec l'accord de l'utilisateur. Écart avec l'issue : son critère demande la décision écrite « dans les trois fichiers (modèles et dépôt) » ; le dépôt est traité après les modèles, par ces deux voies (signalé au chef de projet).

## Risques et limites

- Un projet généré garde l'ancien prompt tant qu'il n'est pas mis à jour (`keep` sur un fichier garde l'ancien).
- La consigne est un texte de prompt : aucun hook ne compte les échecs ni n'empêche un troisième lancement. Sa survie à une compaction repose sur la copie dans `CLAUDE.md` (ARCH-013).
- « Identique » reste un jugement (D5) ; une relance avec un brief légèrement différent échappe à la règle. Accepté : le but est d'éviter les relances à l'identique, pas de borner toute relance.

## Questions ouvertes

1. Le renvoi dans ARCH-013 et la phrase d'arc42 §8 : à confirmer par `architect` (tâche 5.2).
2. `Closes #204` : le critère d'acceptation de l'issue vise aussi les fichiers du dépôt ; soit l'utilisateur applique le patch de la tâche 5.1 avant le merge de la PR, soit l'issue est refermée après (décision du chef de projet).
