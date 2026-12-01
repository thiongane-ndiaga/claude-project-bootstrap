# generated-files-update Specification

## Purpose
Définir comment la mise à jour d'un projet déjà généré traite les fichiers que le projet a modifiés quand le modèle du plugin change : conservation de la base, fusion à trois voies, repli sûr sur le conflit. Les modèles du plugin sont des fichiers texte.

## Requirements

### Requirement: Conservation de la base des fichiers générés
À chaque génération, mise à jour ou adoption, le générateur SHALL enregistrer dans `.bootstrap/base/<chemin du fichier>.base` le contenu que le modèle a produit, normalisé en fins de ligne LF. Sont exclus : les fichiers fusionnés par lignes ou par JSON, les fichiers propres au projet (`owned`), ceux listés dans `keep` (leur base antérieure reste en place) et tout fichier resté en conflit non résolu. Avec `--dry-run`, aucune base n'est écrite.

#### Scenario: Première génération
- **WHEN** un projet est généré
- **THEN** chaque fichier concerné a une copie de son contenu produit dans `.bootstrap/base/` avec le suffixe `.base`, et ni les fichiers fusionnés, ni les fichiers `owned` ou `keep` n'en ont

#### Scenario: Modèle inchangé
- **WHEN** `--update` s'exécute alors que le modèle d'un fichier personnalisé n'a pas changé et que sa base manque
- **THEN** la base est écrite avec le contenu actuel du modèle, car son empreinte égale celle enregistrée au manifeste

#### Scenario: Fichier en conflit
- **WHEN** un fichier reste en conflit après `--update`
- **THEN** sa base existante n'est pas remplacée, et aucune base n'est créée s'il n'en avait pas

#### Scenario: Simulation
- **WHEN** `--update --dry-run` s'exécute
- **THEN** aucun fichier de `.bootstrap/base/` n'est créé ni modifié

### Requirement: Base neutre pour les outils du projet
Les copies de base MUST porter une extension neutre (`.base`) pour que les compilateurs, linters et formateurs du projet ne les traitent pas comme du code.

#### Scenario: Copie d'un fichier TypeScript
- **WHEN** un modèle produit un fichier `.ts` ou `.mjs`
- **THEN** sa base est enregistrée avec le suffixe `.base` ajouté au nom complet

### Requirement: Base valide
Une base SHALL être considérée valide quand l'empreinte de son contenu relu, normalisé en LF, égale l'empreinte « générée » enregistrée au manifeste pour ce fichier.

#### Scenario: Base relue en CRLF
- **WHEN** la base a été réécrite avec des fins de ligne CRLF par le système de fichiers du projet
- **THEN** elle reste valide, car son empreinte est calculée après normalisation en LF

### Requirement: Fusion à trois voies d'un fichier modifié
Quand un fichier du projet diffère du modèle, que le modèle a changé depuis la génération et que sa base est valide, le générateur SHALL fusionner la base, le fichier du projet et le nouveau modèle. La fusion se fait en LF et le style d'origine du fichier du projet (CRLF ou LF) est restauré à l'écriture. Les fichiers fusionnés par lignes ou par JSON conservent leur mécanisme propre, prioritaire.

#### Scenario: Modifications éloignées
- **WHEN** le projet a ajouté une ligne loin de celles que le nouveau modèle modifie
- **THEN** le fichier contient à la fois l'ajout du projet et le changement du modèle, il est listé dans `reconciled` du rapport, et la commande se termine avec le code 0

#### Scenario: Fichier en CRLF
- **WHEN** le fichier du projet utilise des fins de ligne CRLF et la fusion est sans conflit
- **THEN** le fichier fusionné conserve des fins de ligne CRLF

#### Scenario: Le projet contient déjà le changement du modèle
- **WHEN** la fusion donne exactement le contenu actuel du fichier
- **THEN** le fichier n'est pas réécrit, il figure dans `identical`, son entrée du manifeste prend l'empreinte du nouveau modèle et sa base est mise à jour

#### Scenario: Persistance de la personnalisation
- **WHEN** un fichier a été fusionné, puis le modèle change à nouveau
- **THEN** le fichier n'est pas remplacé par le modèle : il est fusionné de nouveau à partir de la base mise à jour

#### Scenario: Fichier partagé
- **WHEN** le fichier est fusionné par lignes ou par JSON (par exemple `.gitignore`)
- **THEN** la fusion à trois voies ne s'applique pas et le mécanisme existant garde la priorité

#### Scenario: Simulation d'une fusion
- **WHEN** `--update --dry-run` s'exécute et une fusion serait sans conflit
- **THEN** le fichier est listé dans `reconciled`, mais ni lui, ni sa base, ni le manifeste ne sont modifiés

### Requirement: Conflit signalé sans écrire de marqueurs
Quand la fusion à trois voies produit des conflits, le générateur MUST NOT modifier le fichier du projet. Il SHALL le lister dans `conflicts` et se terminer avec le code 3. Avec `--diff`, il SHALL fournir sous `diffs` la proposition de fusion, marqueurs de conflit compris, à la place du diff simple avec le modèle.

#### Scenario: Modifications voisines
- **WHEN** le projet et le nouveau modèle modifient les mêmes lignes
- **THEN** le fichier reste intact, il figure dans `conflicts`, et avec `--diff` le rapport contient sous `diffs` sa proposition avec marqueurs

#### Scenario: Adoption d'un conflit
- **WHEN** `--adopt` accompagne la mise à jour et la fusion produit des conflits
- **THEN** le fichier est conservé tel quel et consigné `adopted`, sa base devient le nouveau modèle et le code de sortie est 0

#### Scenario: Fusion propre avec adoption
- **WHEN** `--adopt` accompagne la mise à jour et la fusion est sans conflit
- **THEN** la fusion est appliquée et le fichier n'est pas adopté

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

### Requirement: Date de génération figée
Le générateur SHALL enregistrer la date de génération dans la configuration du manifeste lors de la première génération, et la réutiliser aux mises à jour, y compris quand la configuration est fournie à nouveau par `--config` sans date, afin que le contenu produit par les modèles qui l'emploient ne change pas d'un jour à l'autre. Une date fournie explicitement par la configuration reste prioritaire.

#### Scenario: Mise à jour un autre jour
- **WHEN** `--update` s'exécute plusieurs jours après la génération sans changement de modèle
- **THEN** aucun fichier ne change et aucun n'est considéré comme dont le modèle a changé

#### Scenario: Mise à jour avec une nouvelle configuration
- **WHEN** `--update --config` fournit une configuration sans date
- **THEN** la date enregistrée au manifeste est conservée

### Requirement: Idempotence
Une seconde exécution de `--update` sans changement du modèle, de la configuration ni des fichiers du projet SHALL NOT créer, remplacer, fusionner ni réécrire de fichier, de base ni le manifeste.

#### Scenario: Deuxième mise à jour
- **WHEN** `--update` s'exécute deux fois de suite après une fusion sans conflit
- **THEN** la seconde exécution ne liste rien dans `created`, `updated`, `merged`, `reconciled` ni `conflicts`, le fichier fusionné figure dans `customized`, le rapport ne contient pas de clé `manifest`, et aucune base n'est réécrite

### Requirement: Référence de base figée pendant keep
Tant qu'un fichier est listé dans `keep`, le générateur SHALL conserver l'empreinte `generated` de son entrée du manifeste, qui désigne sa base, et MUST NOT la remplacer par celle du modèle actuel ; `sha256` suit le fichier du projet. Cela ne vaut ni pour un fichier `owned`, ni pour un fichier fusionné par lignes ou JSON. Sans entrée antérieure, `generated` reçoit l'empreinte du modèle actuel et aucune base n'est écrite.

#### Scenario: Modèle changé pendant keep
- **WHEN** `--update` s'exécute alors qu'un fichier est dans `keep` et que son modèle a changé
- **THEN** le fichier et sa base restent intacts, et l'empreinte `generated` de son entrée est celle d'avant la mise à jour

#### Scenario: Ajout à keep avec modèle changé
- **WHEN** un fichier est ajouté à `keep` au passage même où son modèle change
- **THEN** l'empreinte `generated` de son entrée reste celle de la génération précédente et sa base n'est pas modifiée

#### Scenario: Fichier dans keep dès la première génération
- **WHEN** un fichier du modèle est listé dans `keep` à la première génération et existe déjà dans le projet
- **THEN** aucune base n'est écrite, et `generated` est l'empreinte du modèle actuel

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
