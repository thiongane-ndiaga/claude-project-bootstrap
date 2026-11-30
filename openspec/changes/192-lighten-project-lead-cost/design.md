## Contexte

Lu pour ce changement : l'issue #192, ARCH-011 à ARCH-016, ARCH-020 et ARCH-021 (« Proposé », à accepter par l'utilisateur), `CLAUDE.md`, la spec `agent-profiles` (exigences « Bornage de project-lead », « Profil developer », « Push délégué à developer », « Valeurs de départ par agent », « Parité des langues »), les modèles `project-lead.md` et `developer.md` (français et anglais), `profile-guard.mjs` (modèles français et anglais, lignes 17, 140, 151 et 234), `profile-guard.test.mjs` (ligne 219, test du refus du shell de `project-lead`), `tests/scaffold.test.mjs` (test de parité de `writeExcept`, ligne 2711), `pitfalls.md` (lignes 26, 121-141, 191), arc42 §8 (ligne 148) et §11 (ligne 36), le changement archivé `172-governance-edit-procedure`, la documentation de Claude Code sur les modes de permission (https://code.claude.com/docs/en/permission-modes, consultée le 2026-11-29 par `architect`).

Le changement touche un hook (ARCH-011), mais pas la table `PROFILES` ni les droits ; les deux prompts changent par consignes ; `pitfalls.md` reçoit de la documentation. Le changement de hook est décidé par ARCH-021 (décisions 1 à 4), qui doit être accepté avant l'application (tâche 0.1).

## Décisions

### D1. Le second message est une constante hors de la table

La table `PROFILES` reste inchangée (critère de l'issue ; ARCH-020 interdit d'y créer une entrée pour la procédure ; ARCH-021, décisions 1 et 2). Le hook gagne, hors de la table, deux constantes : la liste des chemins de gouvernance et le texte du message de gouvernance. Un seul critère d'application : le profil porte `shellHint` (aujourd'hui `project-lead`). Au refus du shell de ce profil, le hook **remplace** `shellHint` par le message de gouvernance si la commande est détectée (D3), sinon il ajoute `shellHint` comme aujourd'hui. Un profil sans `shellHint` n'ajoute rien. L'autorisation (code 0 ou 2) est décidée avant et ne dépend pas de cette détection (ARCH-021, décision 4).

### D2. La liste détectée n'est pas `writeExcept`

`developer.writeExcept` contient aussi `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/`, `.bootstrap/` et `.git/`, qui ont un rédacteur ou sortent de la règle (ARCH-020, décisions 1 et 7 ; phase 5 pour `.bootstrap/`). Proposer un patch `.proposals/` pour `docs/architecture/x.md` serait faux. La liste est donc celle d'ARCH-020, décision 1 : `CLAUDE.md`, `AGENTS.md`, `docs/workflow.md`, `.claude/`, `.github/`, `.githooks/`, `.archgate/`, `openspec/config.yaml`, `openspec/config.yml`, `openspec/schemas/`, `release-please-config.json`, `.release-please-manifest.json`.

Deux tests alignent la liste sur la table sans modifier la table : l'inclusion (chaque entrée figure dans `writeExcept`) et son inverse (`writeExcept` privée de la liste est exactement `.bootstrap/`, `.git/`, `docs/architecture/`, `openspec/specs/`, `openspec/changes/archive/`). Les deux comparaisons se font sans casse, car `writeExcept` contient `agents.md` et `claude.md` en minuscules. L'inverse détecte l'ajout d'une entrée à `writeExcept` que la liste oublierait. Un contrôle de la tâche 1.4 compare l'empreinte (SHA-256) du bloc `PROFILES` de chaque hook modifié à celle de `main` (`git show main:<chemin>`) ; il n'est pas figé dans un test, car une modification légitime de la table l'invaliderait.

### D3. Correspondance sur les jetons

La commande est découpée en jetons. Séparateurs : blancs, guillemets, `=`, `>`, `<`, `|`, `;`, `&`, `(`, `)`, `,` et `:` dans un jeton qui commence par `-` (une option, comme `-Path:CLAUDE.md`). Ainsi `C:/r/CLAUDE.md` reste un seul jeton. Chaque jeton est mis en minuscules, ses barres obliques inverses deviennent `/` et un `./` initial est retiré. Un jeton correspond à un fichier de la liste s'il lui est égal ; à un dossier (entrée terminée par `/`) s'il lui est égal sans la barre finale (`rm -r .github`) ou s'il commence par le dossier avec la barre (`.github/x`). Pas de recherche de sous-chaîne : `.proposals/x/b/.claude/settings.json` et `src/.claude/x` ne déclenchent pas le message de gouvernance.

Faux positifs et limites figés par la spec (message générique, droits inchangés) : `.claudeignore`, `.github-x`, `CLAUDE.md.bak`, `xCLAUDE.md` et un chemin absolu (`C:/r/CLAUDE.md`). Autre limite connue, acceptée : un jeton de gouvernance cité sans être écrit déclenche le message (`git add CLAUDE.md`) ; le message est rédigé pour rester vrai dans ce cas (D4). Le choix ne touche qu'une phrase d'aide, pas un droit : il n'a pas besoin d'être exhaustif.

Cas `git apply` : une commande dont les deux premiers jetons sont `git` et `apply` et dont un jeton commence par `.proposals/` reçoit aussi le message de gouvernance. Ce n'est pas un chemin de la liste ; c'est la procédure d'ARCH-020 (décision 3) : l'utilisateur seul lance `git apply`. Le message dit déjà qu'il applique le patch, et `project-lead` n'a pas le droit de le lancer : la règle n'ajoute aucun droit, elle évite seulement « délègue à `developer` ». `rm .proposals/x.patch` reste générique.
### D4. Texte du message

Statique, sans donnée de la commande ni chemin détecté, aligné en français et en anglais, et rédigé pour ne pas mentir : une commande qui cite la gouvernance sans l'écrire (par exemple `git add` d'un fichier appliqué par l'utilisateur) reste déléguable. Contenu : « Cette commande cite un fichier de gouvernance : si elle l'écrit, ne la délègue pas à `developer` ; fais-lui écrire un patch sous `.proposals/` que l'utilisateur applique. Sinon, délègue-la à `developer` ou demande-la à l'utilisateur. » (version anglaise équivalente). Il garde les mots `developer`, `.proposals/` et « utilisateur » / `user` : le test existant (ligne 219, `/developer/`) reste vert. Les commandes `git apply` ne figurent pas dans le message : elles sont dans `project-lead.md` (source unique de la procédure ; ARCH-021, Don't).

Le refus complet contient déjà la commande (`commande refusée « … »`, ligne 234) : un test qui chercherait l'absence de `CLAUDE.md` dans le refus entier échouerait toujours. Le test du message isole donc le **suffixe** ajouté après la sortie de `read-only-bash.mjs` (message de refus de la commande ; `shellHint` ou message de gouvernance) et vérifie le texte sur ce suffixe seulement.

### D5. Consignes de briefing

Elles tiennent en peu de lignes, car un prompt plus long coûte à chaque session : alléger le coût passe par des consignes courtes. Elles dépendent du profil :

- Pour tous les profils, par le brief de `project-lead` : **un état précis avant de s'arrêter** et **un seul message de rapport**. Aucune demande de commit : un profil sans écriture (`architect`, `qa-engineer`, `scout`…) n'a rien à commiter.
- `project-lead.md`, section « Brief borné » (hors des blocs `@@module`) : ces deux points ; une phrase pour relire le dépôt (`git log`, `git status`, `tasks.md`) quand un rapport ne remonte pas ; une phrase pour découper une tâche qui dépasse la limite de tours de l'agent. La section ne contient pas le mot « commit ».
- `developer.md`, après « Méthode » : un paragraphe court, seul porteur des commits. « Commits petits et fréquents » complète « un commit atomique par tâche » sans le remplacer ; « aucune modification non commitée » exclut `.proposals/`, qui ne se commite jamais (ARCH-020, Don't) ; un commit partiel à l'arrêt est admis, le squash du merge l'absorbe.
- Les autres profils reçoivent la consigne par le brief de `project-lead`, sans toucher leurs modèles.
- Aucune consigne ne dépend de la cause d'un arrêt de Claude Code : seuls des comportements du dépôt sont demandés.

Mots-clés que les tests de génération cherchent (sous-chaîne, sans casse ; le texte généré les contient tels quels) :

| Fichier | Français | Anglais |
|---|---|---|
| `project-lead.md`, section « Brief borné » / « Bounded brief » | `état précis`, `un seul message`, `relis le dépôt`, `git log`, `git status`, `tasks.md`, `limite de tours` ; absent : `commit` | `precise state`, `a single message`, `re-read the repository`, `git log`, `git status`, `tasks.md`, `turn limit` ; absent : `commit` |
| `developer.md` | `commits petits et fréquents`, `commit atomique par tâche`, `état précis`, `modification non commitée`, `un seul message`, `.proposals/` | `small, frequent commits`, `one atomic commit per task`, `precise state`, `uncommitted change`, `a single message`, `.proposals/` |

Pour `developer.md`, `.proposals/` doit figurer dans la même ligne que `modification non commitée` / `uncommitted change` (le fichier le cite déjà ailleurs). La section « Brief borné » va du titre `## Brief borné` (`## Bounded brief` en anglais) au titre suivant. L'implémentation peut conjuguer autour des mots-clés, pas les reformuler : si elle doit le faire, elle met d'abord la table à jour (`opsx:update`).

### D6. ADR : ARCH-021

ARCH-021 (écrit par `architect`, à accepter par l'utilisateur avant l'application) ne porte plus que le message du hook ; il complète ARCH-011 (décision 2), ARCH-013 (conséquence négative) et ARCH-020 (décision 4), sans en amender aucun. Décisions : 1 message de gouvernance ; 2 constantes hors de la table, liste distincte de `writeExcept` ; 3 détection par jetons ; 4 droits inchangés, mêmes listes en français et en anglais. Ce changement applique ces décisions 1 à 4 ; la règle de permission n'en relève plus (D7). À l'acceptation, `architect` ajoute les renvois à ARCH-021 dans le statut des ADR complétés ; il met à jour arc42 §8 (ligne 148) et §11 (ligne 36) après l'archivage de ce changement (tâche 5.1), pas pendant `/opsx:apply`. ARCH-013 (Negative : « qu'il faut alors déléguer à `developer` ou demander à l'utilisateur ») reste exact sauf pour la gouvernance, déjà complété par ARCH-020.

### D7. Accord explicite avant un merge : consigné, aucune règle de permission

Décision de l'utilisateur (niveau 4) : le plugin ne documente ni n'écrit aucune règle de permission qui supprimerait la confirmation avant un push, une PR ou un merge. L'accord explicite de l'utilisateur avant un merge est voulu : `CLAUDE.md` (Règles) exige l'accord de l'utilisateur pour toute commande `gh` qui écrit, merge compris (niveau 5 de l'échelle d'arbitrage), et Claude Code le demande ; ce changement ne le contourne pas. Pour le push, ARCH-020 (décision 4) exige l'accord explicite pour chaque push. La piste 3 de l'issue (documenter une règle qui évite le refus) est donc remplacée par la consignation du fait, sans la règle.

**Fait de la documentation officielle** (page `permission-modes`, consultée le 2026-11-29 par `architect`) : le mode auto autorise par défaut un push vers le dépôt courant (hors branche de déploiement ou de publication) et bloque le merge d'une PR sans approbation humaine. L'effet n'a pas été éprouvé ici.

**Correction de la prémisse de l'issue** : l'issue #192 part d'un refus du classificateur pour un push. D'après la documentation, un push ordinaire n'est pas bloqué par défaut ; d'après le chef de projet, les refus constatés en session portaient sur des merges. La cause d'un éventuel refus de push n'est pas établie. C'est un écart avec le texte de l'issue, signalé au chef de projet.

**Nouvelle puce de `pitfalls.md`.** Elle s'ajoute à la puce de la ligne 26, qui reste inchangée : le conseil sur `gh repo create --push` et l'installation d'un plugin (ne pas contourner, faire lancer la commande par l'utilisateur avec `!`) est toujours valable. Contenu : Claude Code demande l'accord explicite de l'utilisateur avant un merge (voulu : `CLAUDE.md`, Règles) ; un push vers le dépôt courant n'est pas bloqué par défaut en mode auto (documentation consultée le 2026-11-29, effet non éprouvé), mais le projet exige l'accord pour chaque push (ARCH-020, décision 4) ; le plugin ne propose aucune règle de permission pour le contourner. Le test de génération lit `references/pitfalls.md` et cherche (sous-chaîne, sans casse) : `merge`, `accord explicite`, `push`, `mode auto`, `non éprouvé`, `aucune règle de permission`, `CLAUDE.md`, `ARCH-020`, `2026-11-29` et la persistance de `gh repo create --push`. Un second test, conservé comme garde-fou, vérifie qu'aucune entrée de `permissions.allow`, `permissions.ask`, `permissions.deny` ni de `autoMode` des réglages générés ne porte sur `git push`, `gh pr create` ou `gh pr merge`.

### D8. Constats de session intégrés ou écartés

| Constat | Traitement |
|---|---|
| `developer` à 60 tours | Hors périmètre : la valeur est dans une exigence et dans `pitfalls.md` ; les consignes atténuent l'arrêt |
| Rapports envoyés deux fois qui ne remontent pas | Consigne du rapport unique (D5) et relecture du dépôt par `project-lead` |
| Commande longue (`quality-gate` > 3 minutes, passée en arrière-plan à 180 s, attente d'une notification) | Une note dans `pitfalls.md`, « constatée et reproduite en session de revue » (commande de 600 s de délai maximal passée en arrière-plan après 180 s, puis notification) ; aucune règle n'en découle, aucune consigne dont le mécanisme n'est pas établi |
| Fichier temporaire écrit dans le dépôt par un agent à qui c'était interdit | Hors périmètre : profil et outil inconnus ; le dossier temporaire du système est hors du projet et refusé par `Write` à `developer` ; à reproduire avant une règle |
| Refus du classificateur « pour un push » | Prémisse corrigée (D7) : documentation officielle, push non bloqué par défaut, merge soumis à l'accord ; cause non établie pour un push ; aucune règle de permission documentée ni écrite (décision de l'utilisateur) |

## Risques et limites

- La détection par jeton rate un chemin absolu ou construit (`$x`) et déclenche à tort pour une commande qui cite la gouvernance sans l'écrire (`git add CLAUDE.md`) : message de gouvernance ou générique sans effet sur les droits ; les faux positifs listés en D3 sont figés par la spec.
- Un projet généré garde l'ancien message et les anciens prompts tant qu'il n'a pas de mise à jour ; `keep` sur `profile-guard.mjs` garde l'ancien hook (rapport de `--update`).
- Le hook, les agents et `.bootstrap/base` de ce dépôt sont des fichiers de gouvernance : ils ne sont pas modifiés par ce changement.
- La documentation du classificateur peut changer entre deux versions de Claude Code : la puce porte la date de consultation (2026-11-29) et « non éprouvé ».

## Questions ouvertes

1. Archivage avec des cases non cochées : la section 5 est traitée après `openspec archive`, donc archivée avec 5.1 non cochée ; c'est le précédent de `172-governance-edit-procedure` (cases 7.3 et 9.5 non cochées à l'archivage). `openspec archive … --yes` n'a pas été essayé ici.
