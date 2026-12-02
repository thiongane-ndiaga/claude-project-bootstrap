## MODIFIED Requirements

### Requirement: Repli sur le comportement existant
Si un fichier est modifié, que son modèle a changé et que sa base est absente, invalide ou que l'outil de fusion est indisponible, échoue ou est interrompu, le générateur SHALL le traiter comme avant l'introduction de la base : conflit signalé, jamais d'écrasement. Une base présente mais invalide SHALL alors être signalée sous `baseInvalid`. Si le modèle est inchangé, le fichier est `customized` et sa base est réécrite, sans signalement (sauf fichier retiré de `keep` sans base).

#### Scenario: Base absente
- **WHEN** un fichier non fusionné par lignes ou JSON est modifié, son modèle a changé et sa base n'existe pas
- **THEN** le fichier est listé dans `conflicts`, reste intact, et n'est pas listé dans `baseInvalid`

#### Scenario: Base altérée
- **WHEN** un fichier est modifié, son modèle a changé et le contenu de sa base a été modifié, de sorte qu'elle ne correspond plus à l'empreinte du manifeste
- **THEN** la base est ignorée, le fichier est traité comme sans base : il est listé dans `conflicts`, reste intact, et figure dans `baseInvalid`

#### Scenario: Base altérée, modèle inchangé
- **WHEN** un fichier est modifié, son modèle n'a pas changé depuis la génération et le contenu de sa base ne correspond plus à l'empreinte du manifeste
- **THEN** le fichier est listé dans `customized` et reste intact, la base est réécrite avec le contenu actuel du modèle, et il n'est listé ni dans `baseInvalid` ni dans `conflicts`

#### Scenario: Outil de fusion indisponible
- **WHEN** un fichier non fusionné par lignes ou JSON est modifié, son modèle a changé, sa base est valide et `git` n'est pas disponible au moment de la mise à jour
- **THEN** le fichier est listé dans `conflicts` et reste intact

### Requirement: Fichier retiré de keep réconcilié
Une entrée du manifeste au statut `kept`, non `owned` et non fusionnée par lignes ou JSON, dont le chemin ne figure plus dans `keep`, SHALL être traitée comme un fichier modifié par le projet : fusion à trois voies à partir de sa base, conflit, repli, adoption et simulation des autres fichiers modifiés. Sans base, le fichier est en conflit, même à modèle inchangé, jusqu'à `--adopt` ou jusqu'à ce qu'il égale le modèle. Un fichier toujours dans `keep` MUST rester intact.

#### Scenario: Retrait de keep avec base valide sans conflit
- **WHEN** un fichier retiré de `keep` a été modifié par le projet, que son modèle a changé depuis sa base et que la fusion est sans conflit
- **THEN** le fichier est fusionné et listé dans `reconciled`, son entrée du manifeste passe au statut `reconciled` avec l'empreinte du nouveau modèle, sa base devient le nouveau modèle, et le code de sortie est 0

#### Scenario: Retrait de keep avec conflit
- **WHEN** un fichier retiré de `keep` produit des conflits de fusion
- **THEN** le fichier reste intact, il figure dans `conflicts`, avec `--diff` sa proposition avec marqueurs est sous `diffs`, la base et l'entrée du manifeste ne changent pas, et le code de sortie est 3

#### Scenario: Retrait de keep sans base
- **WHEN** un fichier retiré de `keep` a un modèle changé, sa base n'existe pas et son contenu diffère du modèle
- **THEN** il est listé dans `conflicts` avec le diff simple entre le projet et le modèle, il reste intact, il n'est pas listé dans `baseInvalid`, et la commande ne s'interrompt pas sur une erreur

#### Scenario: Retrait de keep avec base altérée
- **WHEN** un fichier retiré de `keep` a un modèle changé, une base dont l'empreinte diffère de `generated` et un contenu qui diffère du modèle
- **THEN** il est listé dans `conflicts` avec le diff simple, il reste intact, il figure dans `baseInvalid`, et la commande ne s'interrompt pas sur une erreur

#### Scenario: Retrait de keep sans base, modèle inchangé
- **WHEN** un fichier retiré de `keep` n'a pas de base, parce qu'il était dans `keep` dès la première génération, que son modèle n'a pas changé et que son contenu diffère du modèle
- **THEN** il est listé dans `conflicts` et reste intact, jusqu'à ce que `--adopt` le consigne

#### Scenario: Retrait de keep sans base, fichier identique au modèle
- **WHEN** un fichier retiré de `keep` n'a pas de base et que son contenu égale le modèle actuel
- **THEN** il est listé dans `identical`, il n'est pas listé dans `conflicts`, il n'est pas réécrit, son entrée du manifeste passe au statut `created`, et sa base est écrite avec le modèle actuel

#### Scenario: Retrait de keep avec modèle inchangé
- **WHEN** un fichier retiré de `keep` a une base et a été modifié par le projet alors que son modèle n'a pas changé depuis cette base
- **THEN** il est listé dans `customized`, et ni le fichier ni son entrée du manifeste ne sont modifiés ; sa base est réécrite avec le modèle actuel si elle diffère

#### Scenario: Fichier toujours dans keep
- **WHEN** `--update` s'exécute alors que le fichier est toujours listé dans `keep`
- **THEN** il est listé dans `kept`, ni fusionné, ni remplacé, ni signalé en conflit

#### Scenario: Fichier fusionné par lignes retiré de keep
- **WHEN** un fichier fusionné par lignes ou par JSON, tel que `.gitignore`, est retiré de `keep`
- **THEN** il est fusionné par son mécanisme propre, sans base et sans fusion à trois voies

#### Scenario: Simulation d'un retrait de keep
- **WHEN** `--update --dry-run` s'exécute et la fusion d'un fichier retiré de `keep` serait sans conflit
- **THEN** le fichier est listé dans `reconciled`, mais ni lui, ni sa base, ni le manifeste ne sont modifiés

#### Scenario: Idempotence après adoption
- **WHEN** un conflit d'un fichier retiré de `keep` est consigné par `--adopt`, puis `--update` s'exécute de nouveau sans changement du modèle
- **THEN** le fichier est listé dans `customized`, et la seconde exécution n'écrit ni fichier, ni base, ni manifeste
