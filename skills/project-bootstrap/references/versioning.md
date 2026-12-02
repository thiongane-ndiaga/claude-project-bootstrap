# Versions du plugin et projets générés

## Politique
- **SemVer** du plugin (`.claude-plugin/plugin.json`). La version est incrémentée par release-please à la release, d'après les types de commits : `fix` → patch, `feat` → minor (avant 1.0.0, `feat!` → minor). Le cache du plugin est indexé par cette version : une correction n'atteint les utilisateurs qu'à la release suivante.
- Un projet généré enregistre la version qui l'a produit dans `.bootstrap/manifest.json` (`plugin.version`). `scaffold.mjs --detect` signale `updateAvailable` quand elle diffère de celle du plugin installé.
- Pas de retour en arrière géré : une mise à jour se défait avec git.

## Ce qu'une release change pour un projet généré
Un changement de **modèle** (`assets/modules/<module>/templates*/`), du **catalogue** (`assets/modules/<module>/module.json`) ou d'une **migration** touche les projets générés. Dans ce cas, le commit utilise le scope `templates`, `scaffold` ou `migrations` (`fix(templates): …`) pour que le journal des modifications le fasse apparaître. Un changement de documentation ou de test n'a aucun effet sur eux.

À la mise à jour (`scaffold.mjs --update`), chaque fichier est classé d'après le manifeste :

| Cas | Effet |
|---|---|
| nouveau fichier du modèle | ajouté |
| fichier resté tel que généré | remplacé par le nouveau modèle |
| fichier partagé (`.gitignore`, `.gitattributes`, `settings.json`, `.archgate/config.json`) | fusionné |
| fichier modifié, modèle inchangé | laissé tel quel (`customized`) |
| fichier modifié, modèle changé, base valide | **fusion à trois voies** : sans conflit, écrite et consignée `reconciled` ; avec conflit, rien n'est écrit et la proposition avec marqueurs est dans `diffs` (`--diff`) |
| fichier modifié, modèle changé, base absente ou invalide | **conflit** : diff proposé, jamais écrasé (`baseInvalid` si la base est altérée, ou si le manifeste est dérivé) |
| fichier listé dans `keep` | conservé tel quel (`kept`) ; sa base et son empreinte `generated` ne bougent pas |
| fichier retiré de `keep` | traité comme un fichier modifié : fusion à trois voies à partir de sa base d'avant `keep` ; sans base, conflit jusqu'à `--adopt` ou jusqu'à ce que le fichier égale le modèle |
| fichier que le modèle ne produit plus | signalé (`retired`), jamais supprimé |

## Base et fusion à trois voies
À chaque génération ou mise à jour, `scaffold.mjs` conserve dans `.bootstrap/base/<chemin>.base` ce que le modèle a produit (LF), pour les fichiers du modèle qui ne sont ni partagés (`.gitignore`, `settings.json`…), ni `owned`, ni dans `keep` (tant qu'un fichier est dans `keep`, sa base reste en place, inchangée). Le suffixe `.base` évite que les outils du projet traitent ces copies comme du code. La base est valide si son empreinte, après normalisation en LF, égale `generated` du manifeste ; sinon elle est ignorée ; elle n'est signalée (`baseInvalid`) que pour un fichier modifié dont le modèle a changé (modèle inchangé : `customized`, base réécrite, sans signalement).

- Fusion par `git merge-file` (git est déjà requis pour les diffs). Les fins de ligne CRLF du fichier du projet sont restituées.
- Un fichier fusionné prend le statut `reconciled` : il n'est jamais remplacé par le modèle aux mises à jour suivantes, mais refusionné. Un fichier jamais modifié peut rester `reconciled` sans effet.
- Pendant `keep`, l'empreinte `generated` de l'entrée du manifeste reste celle de la dernière base (`sha256` suit le fichier du projet) : à la sortie de `keep`, la base reste valide. Retirer un fichier de `keep` (par `--update --config` sans la clé, ou en éditant `config.keep` du manifeste puis `--update`) suffit : il est fusionné à partir de sa base d'avant `keep`, avec les changements du modèle accumulés depuis ; une entrée `kept` hors `keep` peut rester `kept` sans effet (`customized`, modèle inchangé).
- Un fichier sans base (dans `keep` dès la première génération, ou ancien `owned`) reste en conflit avec le diff simple jusqu'à `--adopt` ou jusqu'à ce que le fichier égale le modèle (il est alors `identical` et sa base est écrite) ; il n'est jamais adopté implicitement. Les fichiers fusionnés par lignes ou JSON gardent leur mécanisme propre, avec ou sans `keep`.
- Jamais de marqueurs de conflit écrits dans un fichier du projet.
- Une fusion sans conflit peut produire un fichier invalide (clé YAML en double, étape ajoutée des deux côtés) : relire `ci.yml` et les hooks avant de commiter.
- Un fichier aux fins de ligne mélangées est réécrit entièrement en CRLF.
- La date de génération est enregistrée dans `config.date` : un manifeste antérieur sans date reçoit la date du jour à la première mise à jour, ce qui peut changer une fois la date écrite dans ARCH-004 si ce fichier est resté tel que généré.
- Les bases de fichiers que le modèle ne produit plus restent en place (rien n'est supprimé).

### Manifeste dérivé par une version antérieure
Un manifeste écrit par une version qui réécrivait `generated` pendant `keep` (#170) peut ne plus correspondre à la base d'un fichier resté longtemps dans `keep` : `generated` porte l'empreinte d'un modèle plus récent que sa base (`.bootstrap/base/`). Au retrait de `keep`, recommande (a) dans tous les cas :
- **(a) retrouver la valeur d'origine de `generated`, avant le premier `--update` sans `keep`** : lire l'ancienne valeur dans l'historique (`git log -p .bootstrap/manifest.json`), ou calculer le sha256 du `.base` normalisé en LF (`Get-FileHash` donne un faux résultat si la copie de travail est en CRLF) ; puis l'écrire dans `generated` de l'entrée du fichier. La fusion à trois voies repart de la base réelle ;
- **(b) modèle changé depuis le dernier passage de la version qui dérivait, sans (a)** : `baseInvalid` et conflit ; fusionner à la main avec le diff (`--diff`), puis relancer avec `--adopt` ;
- **(c) modèle inchangé depuis ce dernier passage, sans (a)** : la base est réancrée sur le modèle actuel sans `baseInvalid`. Les changements du modèle depuis la base d'origine sont abandonnés, et une fusion ultérieure ne porte que les changements postérieurs à ce passage, sans perte du contenu du projet. C'est la conséquence acceptée de ne rien faire.

Reconnaître la cause d'un `baseInvalid` : l'historique du `.base` et du manifeste (`git log -p -- .bootstrap/base/<fichier>.base .bootstrap/manifest.json`) la désigne. Un `git diff` de la base ne suffit pas : il ne voit pas une altération déjà committée.
- **base altérée** : un commit change le `.base` sans que `generated` du manifeste prenne son empreinte. Restaurer la version du `.base` dont l'empreinte (sha256 du contenu en LF) égale `generated`.
- **manifeste dérivé** : un commit change `generated` pendant `keep` sans que le `.base` change. Conserver la base, c'est le seul ancêtre récupérable, et suivre (a), (b) ou (c).
- **sans historique git, ou sans version qui convienne** : `--update --dry-run --diff`, fusion à la main, puis `--adopt`. Ce repli ne dépend pas de la validité de la base.

Le raccourci de (a) par le sha256 du `.base` valide une base altérée : il n'est sûr que si la base ne l'a pas été.

Calcul du sha256 du `.base` en LF :

```
node -e "const c=require('node:crypto'),f=require('node:fs');console.log(c.createHash('sha256').update(f.readFileSync(process.argv[1],'utf8').replace(/\r\n/g,'\n')).digest('hex'))" .bootstrap/base/<fichier>.base
```

`--update --config <fichier>` sans la clé `keep` vide toute la liste (`keep` n'est pas héritée) : tous les fichiers qu'elle gardait sont alors fusionnés. Applique (a) à chacun avant de la lancer.

Le dépôt du plugin est concerné : `ARCH-005` y est dans le même cas que `docs/workflow.md`.

## Fichiers propres au projet
Une entrée de `files` d'un descripteur de module (`assets/modules/<module>/module.json`) marquée `"owned": true` est créée à la première génération, puis appartient au projet : jamais remplacée, fusionnée ni signalée en conflit, consignée `kept` dans le manifeste. C'est le cas de `.bootstrap/checks.json` (commandes de tests et systèmes de la CI). Pas besoin de la lister dans `keep`.

## Audit d'un projet
`scripts/audit.mjs --target <dépôt>` inspecte un projet généré en lecture seule et propose une correction pour chaque écart (voir `SKILL.md`, phase 3). Il réutilise `scaffold.mjs --update --dry-run` pour la mise à jour en attente et les bases invalides, et `plan()` de **toutes** les migrations applicables (avec `--forge`), consignées ou non : une migration consignée dont la forge a dérivé depuis apparaît comme un écart. Le conseil de l'écart `bases` dépend du statut de l'entrée du manifeste : hors `kept`, restaurer la version de la base dont l'empreinte égale `generated` ; `kept` ou entrée absente, cause ambiguë (base altérée ou manifeste dérivé), conserver la base et suivre « Manifeste dérivé par une version antérieure ». Il ne conseille jamais de supprimer une base : sans base, un fichier modifié dont le modèle a changé reste en conflit jusqu'à `--adopt` ou jusqu'à ce que le fichier redevienne identique au modèle. Codes de sortie : 0 aucun écart, 1 au moins un écart, 2 erreur d'usage (les autres scripts n'ont pas de rapport). À lancer après chaque mise à jour du projet.

## Chaîne d'outils de la CI : `project-setup`
`ci.yml` est entièrement géré par le plugin. L'installation de la chaîne d'outils du projet (langage, dépendances) se place dans `.github/actions/project-setup/action.yml`, une action composite locale créée une seule fois (`owned`) et appelée par `ci.yml` avant les commandes de `.bootstrap/checks.json`. Les noms des jobs et des checks ne changent pas. L'action utilise `bash` (exécuteurs hébergés) ; une installation qui change la version de Node doit garder Node ≥ 20.19, nécessaire à `run-checks.mjs`.

Mise à jour d'un projet généré avant ce point d'extension : l'action est créée ; `ci.yml` est remplacé s'il est resté tel que généré, fusionné à partir de sa base si la modification du projet est éloignée de l'ancien commentaire d'installation (rapporté `reconciled` : le relire), et sinon signalé en conflit. Pour résoudre le conflit : déplacer l'étape d'installation dans l'action, reprendre le `ci.yml` du modèle (ou `--adopt`), puis relancer `--update`.

## Actions épinglées et module `dependabot`
`resolve-versions.mjs` choisit chaque action par **numéro de version** (pas par date de publication, car une action peut publier un correctif sur une ancienne majeure après la dernière majeure), parmi les versions publiées depuis au moins 14 jours. `scaffold.mjs` écrit la référence `<sha> # <tag>` : le commentaire `# <tag>` est ce que Dependabot met à jour avec le SHA.

Le module optionnel `dependabot` (requiert `github`) ajoute `.github/dependabot.yml` : écosystème `github-actions`, une seule PR hebdomadaire pour toutes les actions, `cooldown` de 14 jours (même délai que `resolve-versions.mjs`), titres `ci(deps): …` acceptés par `scripts/check-pr-title.mjs`. Il couvre aussi les `uses:` de l'action composite locale `.github/actions/project-setup` (l'action locale elle-même n'a pas de version). Les PR de Dependabot font avancer les SHA des workflows : avec le module, l'audit ne les compare plus à `config.actions` du manifeste, mais exige le même SHA dans `ci.yml` et `release.yml`. Ces PR n'ont ni branche `<type>/<issue>-<slug>` ni `Closes #N` (exception consignée dans `workflow.md` du projet). Le délai de 14 jours du `cooldown` est fixe dans le modèle; `resolve-versions.mjs --min-age-days` peut en choisir un autre pour la résolution initiale.

## Migrations hors fichiers
Ce qui n'est pas un fichier (réglage du dépôt, labels, protection de branche) se corrige par une migration dans `migrations/`, un module `.mjs` par migration, numéroté (`0001-…`) :

```js
export const id = "0001-actions-pr-permission";
export const title = "…";
export const modules = ["release"];          // modules du projet qui la rendent utile
export function plan({ gh, repo, target, manifest }) {
  // vérifie l'état réel ; renvoie [] s'il est déjà conforme, sinon [{ description, command, run }]
  // ou { actions, notes } : les notes sont des informations à présenter, jamais exécutées
}
```

`scripts/migrate.mjs` simule par défaut ; le dépôt GitHub (`--repo`) n'est exigé que par les migrations qui appellent `gh` (`needsForge`) : sans lui elles sont ignorées avec une note, et les migrations de fichiers restent proposées ; `--apply` exécute les actions et consigne l'identifiant dans le manifeste. Toute action visible hors de la machine demande l'accord de l'utilisateur, comme dans le reste du skill.

## Pas encore géré
- Zones gérées délimitées par des marqueurs dans `CLAUDE.md`, `docs/workflow.md` et `ci.yml`.
- Reconnaissance automatique des fichiers non modifiés d'une version antérieure au manifeste (table d'empreintes par version).
- Retrait d'un module.
