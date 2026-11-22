## Contexte

ARCH-020 (accepté, PR #186) fixe huit décisions ; ce changement les met en spec, en modèles, en documentation et en tests. Rien ne touche un script du générateur, un hook ni la table `PROFILES` (ARCH-011, ARCH-012 décision 5, ARCH-014 inchangés). Lu pour ce changement : l'ADR, l'issue #172 et ses commentaires, les specs `agent-profiles`, `profile-skills` et `workflow-document`, les modèles de `project-lead.md`, `developer.md`, `pr-readiness-review`, `core/.gitignore` et `docs/workflow.md`, `merge.mjs`, `scaffold.mjs` (blocs `@@module`), `pitfalls.md`, `SKILL.md`, les tests cités par leur nom.

## Décisions

### D1. Où vit chaque comportement

| Comportement | Spec | Fichiers |
|---|---|---|
| Procédure, push, consigne de `developer`, ligne `.proposals/`, phase 5 | `agent-profiles` | `project-lead.md`, `developer.md`, `core/.gitignore`, `SKILL.md` |
| Détection | `profile-skills` (le contenu de `pr-readiness-review` y est déjà spécifié) | `pr-readiness-review/SKILL.md` |
| Procédure dans le document | `workflow-document` | `core/docs/workflow.md` |

L'ADR et la demande nomment la spec `agent-profiles` pour la détection : le comportement du skill est déjà décrit par `profile-skills` (exigence « Méthodes conservées de qa-engineer »), donc le delta y est placé (voir « Ambiguïtés »).

### D2. Mécanisme du patch depuis un fichier complet

`developer` n'écrit jamais le fichier de gouvernance. Il prépare deux dossiers sous `.proposals/<nom>/` puis laisse git comparer les deux arbres, en un seul appel :

1. `a/<chemin>` : copie du fichier actuel, par une copie de fichier du shell (pas de relecture ni de redirection) ; absent pour un fichier nouveau.
2. `b/<chemin>` : le fichier complet modifié, écrit par `Write`, fins de ligne LF ; absent pour un fichier supprimé.
3. `git -C .proposals/<nom> diff --no-index --no-prefix --no-renames --output=../<nom>.patch a b`. Cette forme n'a ni `cd`, ni `&&`, ni redirection : elle vaut sous PowerShell 5.1, Git Bash, Linux et macOS, et chaque appel de l'outil de shell repart de la racine du projet. Plusieurs fichiers : ils sont tous sous `a/` et `b/`, et un seul patch les porte. `--no-renames` évite qu'un fichier supprimé et un fichier nouveau semblables soient fusionnés en renommage. Git sort avec le code 1 quand les arbres diffèrent : « des différences », pas une erreur.

`--no-prefix` supprime le préfixe que git ajoute : avec les dossiers `a` et `b`, les en-têtes sont `a/<chemin>` et `b/<chemin>`. `--output` fait écrire le fichier à git lui-même, ce qui évite la redirection `>` du shell. Ce choix ne touche pas au hook de `qa-engineer` : `read-only-bash.mjs` refuse `git diff --output` (test « option git d'écriture refusée »), ce qui est voulu pour un profil en lecture seule ; le shell de `developer` est ouvert.

Établi par essai (Git de ce poste, shell de `business-analyst` en lecture) :
- `git diff --no-index --no-prefix -- <ancien> <nouveau>` sur deux fichiers écrit `diff --git <ancien> <nouveau>`, `--- <ancien>`, `+++ <nouveau>` : les en-têtes reprennent les chemins tels que donnés. Sans `--no-prefix`, git ajoute `a/` et `b/` devant des chemins différents (`a/.gitignore b/skills/…`), donc `--src-prefix` et `--dst-prefix` seuls ne donnent pas deux chemins égaux.
- Sur deux dossiers, les en-têtes portent le dossier donné devant le chemin relatif (`diff --git .archgate/lint/README.md .bootstrap/base/.archgate/lint/README.md.base`), ce qui donne `a/<chemin>` et `b/<chemin>` avec les dossiers `a` et `b`. Deux fichiers de noms différents mais semblables sont fusionnés en renommage (`similarity index 100%`, `rename from`) : d'où `--no-renames`.
- Pour un fichier nouveau, `git diff --no-index --no-prefix -- /dev/null <fichier>` donne `new file mode 100644`, `--- /dev/null`, `+++ <fichier>`.
- `git diff --name-only main...HEAD` est accepté par le hook de `business-analyst`.

Non établi (le shell de ce profil ne peut ni créer de fichier ni lancer `git apply`, et `git diff --output` y écrirait un fichier) :
- que `git apply --check` accepte le patch produit par la forme dossier contre dossier, pour un fichier modifié, un fichier nouveau (présent seulement sous `b/`) et un fichier supprimé (présent seulement sous `a/`) ; attendu : oui, avec `-p1` par défaut ;
- que `--output=../<nom>.patch` soit relatif au dossier de `-C` ;
- que l'outil de shell ne prenne pas le code de sortie 1 pour un échec au point de bloquer la suite ; le patch est écrit dans tous les cas ;
- le comportement de `git apply` avec CRLF : non essayé. Le dépôt et les projets générés ont `* text=auto eol=lf`, et `docs/workflow.md` de ce dépôt n'a aucun CR (constaté), donc le fichier actuel est en LF ; le risque porte sur un `b/<chemin>` écrit en CRLF. Mitigation : `git apply --check` avant tout, le prompt demande LF ;
- la redirection `>` de PowerShell 5.1, réputée écrire en UTF-16 : évitée par `--output`, non essayée ;
- si le chemin `.proposals/<nom>/b/.claude/…` déclenche une confirmation propre à Claude Code pour un dossier `.claude` : non essayé.

Ces points sont des tâches de vérification (tasks.md, section 7) à faire par `developer` au moment de `apply`, avec un fichier d'essai.

Établi à l'application (tâche 7.1 ; essais dans des dossiers jetables hors du dépôt, Git 2.55.0 pour Windows, Git Bash et PowerShell 5.1.26100) :
- `--output=../<nom>.patch` est relatif au dossier de `-C` : le patch est écrit dans `.proposals/<nom>.patch` (Git Bash et PowerShell 5.1, aucune redirection).
- `git diff --no-index` sort avec le code 1 quand les arbres diffèrent (constaté sous Git Bash et PowerShell 5.1) ; l'outil de shell de ce poste n'a pas signalé d'erreur pour une commande qui se termine par ce code 1, le patch est écrit.
- Le patch dossier contre dossier a les en-têtes `a/<chemin>` et `b/<chemin>`. Pour un fichier nouveau, la ligne `diff --git` porte `b/<chemin>` des deux côtés, `new file mode` et `--- /dev/null` ; pour un fichier supprimé, elle porte `a/<chemin>` des deux côtés et `deleted file mode` ; `git apply` les accepte (il lit `---` et `+++`).
- Un patch de quatre fichiers (un modifié sous `docs/`, un modifié à la racine, un nouveau sous `.claude/`, un supprimé sous `.claude/hooks/`) passe `git apply --check` (code 0), `--stat` (quatre fichiers) puis `git apply` (code 0) : le fichier nouveau est créé, le supprimé disparaît, les deux autres changent. Les fichiers appliqués étaient ceux d'un dépôt d'essai.
- Fichier modifié entre-temps : `git apply --check` échoue (`patch does not apply`, code 1) sans rien écrire.
- CRLF : avec `* text=auto eol=lf` au dépôt, git normalise le `b/<chemin>` en CRLF et le patch ne porte que la ligne changée, sans CR. Sans `.gitattributes` et avec `core.autocrlf=false`, le patch remplace toutes les lignes (trois lignes retirées, trois ajoutées avec CR) : `git apply --check` l'accepte et le fichier devient CRLF, ce que `git apply --stat` montre par un nombre de lignes anormal. Le prompt demande donc le LF, ce qui est la seule parade.
- Glob voit un dossier ignoré par git et ses fichiers (`.proposals/x.patch`, `.proposals/x/b/.claude/settings.json`). `Grep` lancé depuis la racine ne le voit pas (ripgrep respecte le `.gitignore`) ; avec `path` sur `.proposals/` ou sur le fichier, il le voit ; `Read` d'un chemin cité fonctionne. La relecture de `qa-engineer` passe donc par `Read` ou par `Grep` avec `path`.

Non essayé : la confirmation propre à Claude Code pour un chemin sous `.claude/` quand `developer` écrit `.proposals/x/b/.claude/…` par `Write` (aucun `.proposals/` ne doit être créé dans ce dépôt, et un sous-agent `developer` n'a pas été lancé) ; le comportement de l'outil de shell d'un sous-agent `developer` devant le code de sortie 1 ; `git apply` sous Linux et macOS (le code ne dépend que de git). Aucun essai ne contredit les prompts ; le prompt de `developer` n'a pas changé.

### D3. Visibilité de `.proposals/` pour Glob et Grep

Établi : Glob et Grep voient un fichier ignoré par git (`.claude/settings.local.json`, ligne du `.gitignore` racine, trouvé par Glob et par Grep). Non établi pour un dossier ignoré contenant des fichiers : ce dépôt n'en a pas (`.proposals/`, `.bootstrap/local/`, `node_modules/` sont absents). Conséquence si Grep ignorait le dossier : `qa-engineer` relit le patch avec `Read` sur le chemin cité par `project-lead`. Tâche de vérification en section 7.

### D4. Ligne `.proposals/` du `.gitignore` (décision 2, lecture)

Placement : en fin de `core/templates/.gitignore` et `core/templates.en/.gitignore`, après le bloc `archgate`, dans un bloc `@@module:agent-profiles` dont la première ligne est vide (même forme que le bloc `archgate`) :

```
@@module:agent-profiles

# Propositions de modification de la gouvernance (agent-profiles)
.proposals/
@@end
```

Anglais : `# Governance change proposals (agent-profiles)`. Les marqueurs sont identiques dans les deux langues (test de parité). `agent-profiles` est un nom de module du catalogue, donc admis par le test des noms de blocs. Sans `agent-profiles`, le bloc disparaît et le fichier reste identique : les instantanés sans ce module ne bougent pas.

Fusion dans un projet déjà généré (lecture de `merge.mjs`, `mergeLines`, et de `core/module.json` : `.gitignore` en `"merge": "lines"`) : les blocs sont séparés par une ligne vide ; un bloc n'est ajouté, avec son commentaire, que s'il apporte une ligne absente. Le bloc `# …` + `.proposals/` est donc ajouté en fin de fichier, précédé d'une ligne vide, et rien n'est retiré. La ligne vide en tête du bloc du modèle sert à séparer ce bloc du précédent. Si le projet a déjà `.proposals/`, rien n'est ajouté. La fusion de lignes ne produit ni `reconciled` ni conflit (`merged`).

Pas de `.gitignore` interne : ARCH-020, précision 1 (il s'ignorerait lui-même). Le générateur ne crée pas `.proposals/` : ARCH-020 ne l'exige pas, et `developer` écrit le dossier lui-même (le hook n'exige pas son existence).

### D5. Formulations des prompts (français ; l'anglais en est la traduction, mêmes marqueurs de module et mêmes commandes)

`project-lead.md`, ligne 8 : « Ce qui est refusé se délègue à `developer` (code, commits, fichiers hors gouvernance) ou se demande à l'utilisateur. Les fichiers de gouvernance ne se délèguent pas : voir « Déléguer ». Un push se délègue à `developer`, avec l'accord explicite de l'utilisateur pour chaque push. »

`project-lead.md`, puce « Fichiers de gouvernance » de « Déléguer » (remplace la puce actuelle) : « Fichiers de gouvernance (`CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `.claude/`, `.github/`, `.githooks/`, `.archgate/`, `openspec/config.*`, `openspec/schemas/`, fichiers release-please) : aucun profil ne les écrit et tu ne les fais écrire par aucun, pas même par le shell de `developer`. Fais écrire par `developer` un patch `.proposals/<nom>.patch` aux en-têtes `a/<chemin>` et `b/<chemin>` (le contenu d'un autre profil lui arrive dans ton brief). Donne ensuite à l'utilisateur, sur ce fichier, `git apply --check`, puis `git apply --stat`, puis `git apply`, en nommant les chemins à relire avec soin (`.claude/hooks/`, `.claude/settings.json`, `.github/workflows/`, `.githooks/`) ; il relit et lance. Une session sans `mainAgent` reste une voie. La mise à jour du plugin (phase 5 de `SKILL.md`) est la seule écriture de gouvernance confiée à `developer`, sur ton brief, après l'accord explicite de l'utilisateur sur la simulation et le diff ; `migrate.mjs --apply` reste à l'utilisateur. »

`developer.md`, après « Périmètre » : « Pour modifier un fichier de gouvernance, n'écris jamais le fichier, ni par `Write`, ni par le shell : écris sous `.proposals/<nom>.patch` un patch aux en-têtes `a/<chemin>` et `b/<chemin>` relatifs à la racine (copie le fichier actuel sous `.proposals/<nom>/a/<chemin>` ; écris le fichier complet modifié sous `.proposals/<nom>/b/<chemin>`, en LF ; un fichier nouveau n'existe que sous `b/`, un fichier supprimé que sous `a/`, et plusieurs fichiers vont dans le même patch ; puis, en un seul appel, `git -C .proposals/<nom> diff --no-index --no-prefix --no-renames --output=../<nom>.patch a b`, dont le code de sortie 1 signifie « des différences ») ; l'utilisateur l'applique. Seule exception : la mise à jour du plugin (`scaffold.mjs --update`, `--config <copie>` ou `--update --adopt`) sur brief du chef de projet, après l'accord explicite de l'utilisateur sur la simulation et le diff ; tu ne lances jamais `migrate.mjs --apply`. »

`developer.md`, dernière règle (remplace « Tu ne publies rien (push, issue, PR, release) : demande-le au chef de projet. ») : « Tu ne publies ni issue, ni PR, ni release. Tu ne pousses que sur délégation du chef de projet, avec l'accord explicite de l'utilisateur pour ce push. » La description de frontmatter reste valable.

`pr-readiness-review`, après la puce des commits (hors bloc de module : le skill n'existe qu'avec `github`) : « Fichiers de gouvernance : liste les fichiers de la branche (`git diff --name-only main...HEAD`) et relève ceux dont le chemin, comparé depuis la racine du dépôt sans tenir compte de la casse, est `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `release-please-config.json`, `.release-please-manifest.json`, `openspec/config.yaml` ou `openspec/config.yml`, ou se trouve sous `.archgate/`, `.claude/`, `.github/`, `.githooks/`, `openspec/schemas/` ou `.proposals/` (`skills/…/templates/docs/workflow.md` n'est pas `docs/workflow.md`). Exclus : `docs/architecture/`, `openspec/specs/` et `openspec/changes/archive/`. » et « Pour chaque fichier relevé, la PR cite une origine admise : proposition appliquée par l'utilisateur, phase 5 du plugin, session sans agent principal, `openspec update`, écriture d'Archgate, PR Dependabot ou PR de release-please. Sans trace, le maillon est « manquant » (correction : demander la trace à l'auteur). Un fichier sous `.proposals/` est toujours signalé : ajouté malgré le `.gitignore` (`git add -f`), il est à retirer par `git rm --cached`. » Le skill dit aussi pourquoi la détection prend trois points : `main..HEAD` (deux points, déjà utilisé pour les commits) liste les commits de la branche ; `main...HEAD` (trois points) compare la branche à son point de départ commun avec `main`, donc ne relève que ce que la branche a changé, même si `main` a avancé. Contraintes de test existantes : aucun `gh` d'écriture, aucun mot `Agent` en majuscule, les titres comptés à l'identique en anglais.

`docs/workflow.md`, dans `@@module:agent-profiles`, après le tableau et avant « Échelle d'arbitrage » : un sous-titre `### Fichiers de gouvernance` puis trois paragraphes (liste et règle ; procédure numérotée `.proposals/` → `git apply --check`, `--stat`, `git apply` → l'utilisateur relit ; exception de la phase 5 et push délégué avec accord). `.proposals/` n'est jamais cité dans la ligne `developer` : le test de cohérence extrait tous les jetons entre accents graves de cette cellule et exige exactement `writeExcept`, avec une seule paire de parenthèses. Pas de nouvelle ligne de la table « Double encodage » obligatoire : `CLAUDE.md` ne change pas ; une ligne facultative « consigne seulement » est possible, sans chemin entre accents graves qui n'existe pas dans tous les projets (le test exige l'existence des chemins cités).

Vérification C7, établie par lecture de `tests/scaffold.test.mjs` (fonctions `section` et `rows`, test de la ligne `developer`, test de la table « Double encodage », puis recherche de tous les `matchAll` sur des accents graves) : l'existence des chemins cités entre accents graves n'est exigée que pour la colonne « Garde-fou » des lignes de « Double encodage » (`cells(l)[1]`). La section « Qui fait quoi » n'est lue que par ses lignes de tableau (`| …`) ; la ligne `developer` est le seul endroit où tous les jetons entre accents graves sont comparés à `writeExcept`. Une sous-section `###` en prose, avec `.proposals/` et des commandes entre accents graves, ne casse donc aucun test, hors le nombre de titres (un `###` dans chaque langue). Autres tests qui lisent des commandes entre accents graves (`git|gh|openspec|archgate …`) : ils ne portent que sur les agents qui citent `read-only-bash.mjs` et sur `qa-engineer`, `devops-engineer`, `compliance-reviewer` ; `project-lead.md` et `developer.md` ne citent pas ce hook et ne doivent pas le citer, sinon `git apply` et `git -C …` y seraient contrôlés et refusés.

`SKILL.md` phase 5, étape 5 « Appliquer » : « Avec `agent-profiles`, `developer` lance cette commande sur brief de `project-lead` (exception de ARCH-020 : `--update`, `--config <copie>` ou `--update --adopt`), après l'accord explicite de l'utilisateur sur la simulation (étape 3) et sa relecture du diff (étape 4). » Étape 6 « Migrations » : ajouter « `--apply` est lancé par l'utilisateur, jamais par un profil. » Le texte est court : la phase 5 est en fin de fichier, que la compaction tronque.

### D6. `pitfalls.md`

Lignes à revoir (numéros de la lecture actuelle) : ligne 108 (shell ouvert de `developer` : ajouter la consigne et la détection), ligne 111 (ajouter une entrée à `writeExcept` : `.proposals/` n'y est pas, volontairement), ligne 157 (« Qui fait quoi » : la procédure est hors du tableau), ligne 159 (« ce dépôt n'a pas le module `agent-profiles` » : faux, le manifeste le porte en 0.1.21 et `"agent": "project-lead"` est réglé ; réécrire : `docs/workflow.md` de ce dépôt suit le modèle par une phase 5 ou par la procédure), ligne 190 (règle des fichiers de gouvernance : procédure `.proposals/`, exceptions). Une puce neuve sur `.proposals/` : ligne du `.gitignore` racine, pas de `.gitignore` interne, patch par `git -C … diff --no-index --no-prefix --no-renames`, points non établis, et le risque du message `shellHint` du hook (« Délègue cette commande à developer ou demande-la à l'utilisateur ») : il est générique, donc devant un refus d'écriture de gouvernance par le shell de `project-lead`, il invite à une délégation que la consigne exclut ; la consigne de `project-lead.md` l'emporte, et la correction du message est un changement de hook non décidé.

### D7. Tests (par nom de fichier, sans les relire ici)

- `tests/scaffold.test.mjs` : ligne `.proposals/` du `.gitignore` généré avec `agent-profiles` (français et anglais), absente sans ; trois cas pour un `.gitignore` existant : (a) le test « dépôt existant : .gitignore fusionné sans perte » (`tests/scaffold.test.mjs`, vers les lignes 713-718, première génération dans un dépôt qui a déjà `node_modules/` et `dist/`) est étendu avec `agent-profiles` : lignes conservées et `.proposals/` ajoutée ; (b) scénario « Ajout du module à un projet existant » : projet généré sans `agent-profiles`, puis `--config <copie>` qui l'ajoute ; (c) scénario « Mise à jour de version » : projet généré avec `agent-profiles`, bloc retiré du `.gitignore`, puis `--update` (la ligne revient, `merged`) ; le prompt modifié par le projet est déjà couvert par le test de fusion à trois voies d'`architect.md` (vers la ligne 2284) ; la ligne `developer : consigne de ne rien publier…` (`/ne publies rien/`) devient `/ne publies ni issue/` ; le test de `project-lead` (« nomme les fichiers de gouvernance ») ajoute `git apply --check`, `--stat`, l'ordre, `.proposals/`, l'exclusion de la délégation et l'accord par push, en français et en anglais ; `developer` : interdiction par le shell, exception de phase 5, `migrate.mjs --apply` ; `pr-readiness-review` : exclusions, sept origines, `.proposals/`, sans `gh` d'écriture ; `SKILL.md` phase 5 ; `workflow.md` : procédure présente, `.proposals/` absent de la ligne `developer`, absente sans `agent-profiles`. Le test de parité et celui du `workflow.md` (liste de gouvernance) restent inchangés.
- `agent-profiles/tests/profile-guard.test.mjs` : `developer` écrit `.proposals/x.patch` et `.proposals/x/b/.claude/settings.json` (code 0) ; `architect`, `qa-engineer` et `business-analyst` le refusent (code 2) ; scénario « Liste d'exclusion sans `.proposals/` » : `.proposals/` absent de `writeExcept` ; `qa-engineer` lance `git diff --name-only main...HEAD` (code 0 attendu, non établi).
- `tests/matrix.test.mjs` : aucun changement de code ; instantanés réécrits par `UPDATE_SNAPSHOTS=1 node tests/matrix.test.mjs` puis relus. Aucun jeton : les invariants de la matrice cherchent les préfixes de jetons GitHub ; les textes ajoutés n'en contiennent pas.

Instantanés qui changent (toute combinaison avec `agent-profiles`, par déduction du catalogue, à confirmer par la régénération) : `agent-profiles`, `agent-profiles-main`, `agent-profiles-optional`, `advisor`, `advisor-on`, `full`, `full-en`, `full-public` (`.gitignore`, `docs/workflow.md`, `project-lead.md`, `developer.md`, et `pr-readiness-review` avec `github`). Inchangés : `core`, les autres modules seuls, `default*`, `full-legacy`, `jenkins-cli-local`, `sonar-server`, `jira-source`, les trois `gitlab-*`. Un instantané sans `agent-profiles` qui bouge est un échec.

## Cas limites

- Projet déjà généré sans mise à jour du plugin : pas de ligne `.proposals/` ; `pr-readiness-review` signale tout fichier de `.proposals/` de la branche (risque de l'ADR).
- Projet avec `keep` sur un prompt : il garde l'ancienne consigne de la ligne 8 (rapport `kept`).
- Prompt modifié par le projet : fusion à trois voies (`reconciled`) ou conflit.
- Fichier de gouvernance nouveau : présent seulement sous `b/`, git le porte comme `new file` ; supprimé : présent seulement sous `a/`. Les deux cas sont à essayer avec `git apply --check` (tâche 7.1).
- Plusieurs fichiers : tous sous `a/` et `b/`, un seul patch ; `git apply --check` valide l'ensemble ou rien (aucun fichier écrit en cas d'échec).
- Patch qui ne s'applique pas (fichier modifié entre-temps) : `--check` échoue sans rien écrire ; `developer` régénère.
- Casse : `Docs/Workflow.md` est relevé comme `docs/workflow.md` par la détection, comme par `writeExcept`.

## Risques

- Chaque risque de l'ADR reste ouvert ; ce changement ajoute celui d'une procédure plus longue (copies `a/`, `b/`) : `git -C … diff --no-index --no-prefix --no-renames --output=…` en un seul appel, sans script nouveau.
- Les consignes ne sont pas des garde-fous : le shell de `developer` reste ouvert (ARCH-014) ; seule la détection, qui dépend du lancement du skill par `qa-engineer`, rend visible un contournement.
- Le message `shellHint` du hook (« Délègue cette commande à developer ») est inchangé, donc générique ; il peut inviter à déléguer une écriture de gouvernance. Voir « Ambiguïtés ».
- Éléments de ce dépôt (`.claude/agents/*.md`, `.claude/skills/pr-readiness-review/SKILL.md`, `docs/workflow.md`, `.gitignore`) : hors de ce changement ; une phase 5 ou la procédure les met à jour, avec la trace dans la PR.

## Ambiguïtés avec ARCH-020 (à trancher par le chef de projet)

1. Spec de la détection : l'ADR et la demande nomment `agent-profiles` ; le delta est dans `profile-skills`, qui spécifie déjà `pr-readiness-review`.
2. Décision 1 liste les fichiers sans rédacteur mais pas `.bootstrap/` ni `.git/`, que `writeExcept` interdit aussi et que la phase 5 écrit (`.bootstrap/`). La détection suit la décision 1 à la lettre. Faut-il y ajouter `.bootstrap/` ?
3. Ligne 707 de la spec (« Écriture par le shell » de `project-lead`, message qui invite à déléguer à `developer`) : cohérente pour `git push` ; pour `Set-Content x y` sur un fichier de gouvernance, le message générique (`shellHint` du hook) invite à une délégation que la décision 4 exclut. Le scénario n'est pas modifié (le hook ne change pas, ARCH-020 le garde intact) ; reformuler le message est un changement de code non décidé.
4. Le push avec accord « pour chaque push » est une consigne ; `.claude/settings.json` n'a aucune règle `ask` sur `git push` (risque de l'ADR). Hors périmètre.
5. Fichier nouveau ou supprimé par une proposition : l'ADR ne les cite pas ; la forme dossier contre dossier les porte (présent seulement sous `b/` ou sous `a/`), sous réserve de l'essai de la tâche 7.1.
6. Détection sans `github` : le `module.json` d'`agent-profiles` génère `.claude/skills/pr-readiness-review/SKILL.md` avec la condition `"when": ["github"]` seule. Sans le module `github` (y compris avec `gitlab`), le skill n'existe pas et aucune détection n'est faite ; ARCH-020 ne le dit pas (la décision 5 vise le skill, et ses tests citent `github`). Le risque « Clone sans la ligne `.proposals/` » n'est alors couvert que par la relecture humaine.
