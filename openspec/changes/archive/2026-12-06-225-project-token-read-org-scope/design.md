## Contexte

Lu pour ce changement : l'issue #225, ARCH-019 (contexte, décision 2, risques « Scope `repo` peut-être exigé » et « Jeton configuré mais inopérant »), la spec `projects-module` (exigences « Échec d'un jeton inutilisable », « Journal sans réponse brute de l'API », « Documentation du skill », « Pièges consignés », « Tests du module »), les modèles `projects/templates{,.en}/.github/workflows/project-status.yml` (`gh_call`, `fail_api`, commentaire d'en-tête ligne 11), `projects/tests/projects.test.mjs` (`TOKEN_CASES`, `tokenClassification`, lignes 140-158 et 227-266), `references/github-setup.md` (étape 4), `references/pitfalls.md` (lignes 57-65), les `docs/workflow.md` (modèles `core` et dépôt), arc42 §5, §8 et §11, `tests/snapshots/`, `.bootstrap/manifest.json` (entrée du workflow), le groupe 7 du changement archivé `198-pr-template-governance-section`.

Fait établi par l'utilisateur (essai, Project n°4, compte personnel) : avec `project` et `repo`, l'appel échoue (`unknown owner type`) ; avec `project`, `repo` et `read:org`, le job passe. L'essai n'a pas retiré `repo` : son rôle n'est pas établi.

## Décisions

### D1. Classement de `unknown owner type`

Dans le `case` de `gh_call` des deux modèles, un motif `*"unknown owner type"*` s'ajoute à l'alternance existante, sur la même ligne et dans la même branche (`fail` avec le message de refus du jeton). Le motif est la sous-chaîne exacte relevée par l'essai, comme les motifs actuels : pas de variante de casse ni de motif plus court (`owner`), qui classerait à tort des erreurs d'un autre ordre. `fail_api` et la structure du reste du script ne changent pas. Le motif n'écrit rien : `$out` n'est lu que par le `case`, l'exigence « Journal sans réponse brute de l'API » reste vraie et son contrôle (`workflowProblems`) ne change pas.

### D2. Texte des messages

Le mot « scopes » est conservé (texte actuel et libellé de l'interface GitHub), plutôt que « portées » de l'issue. L'ordre des scopes est celui de l'issue : `project`, `repo`, `read:org`.

| Élément | Français | Anglais |
|---|---|---|
| Message de refus | `… il doit être un PAT classique avec les scopes project, repo et read:org ; vérifier aussi PROJECT_OWNER (voir github-setup.md du skill project-bootstrap, étape 4)` | `… it must be a classic PAT with the project, repo and read:org scopes; also check PROJECT_OWNER (see github-setup.md of the project-bootstrap skill, step 4)` |
| Commentaire d'en-tête | `… seul PROJECT_TOKEN (PAT classique, scopes project, repo et read:org) écrit dans le Project.` | `… only PROJECT_TOKEN (classic PAT, project, repo and read:org scopes) writes to the Project.` |

Le début du message de refus (« Le jeton du secret PROJECT_TOKEN est refusé, expiré ou sans accès : ») est inchangé. Les squelettes YAML des deux langues restent identiques (exigence « Modèles de langue »). Le message de refus est unique : toutes les réponses classées en refus de jeton, dont `unknown owner type`, affichent le même texte, qui nomme `PROJECT_TOKEN`, les trois scopes, puis renvoie à `PROJECT_OWNER` (décision de `project-lead`, niveau 3 : `unknown owner type` est le message fourre-tout de `gh`, la cause n'est pas désignée). Il reste fixe et sans réponse brute de l'API. Il ne dit pas que chacun des trois scopes est établi seul : l'essai valide l'ensemble ; le rôle de `repo` est tenu dans `pitfalls.md`. Le texte de l'issue (« nomme `PROJECT_TOKEN` et les scopes ») est étendu par `PROJECT_OWNER` : écart signalé dans la proposition.

### D3. Tests (`projects.test.mjs`)

- `TOKEN_CASES` reçoit un cas positif `unknown owner type` (par exemple « gh: unknown owner type ») ; les cas négatifs existants (Project ou issue introuvable, `1403`, `4010`) restent et prouvent que le motif n'élargit pas le classement. Un cas négatif d'un propriétaire voisin ne contenant pas cette sous-chaîne est ajouté si l'essai en donne un réel.
- La vérification « l'échec nomme `PROJECT_TOKEN` et ses scopes » (ligne 230) compare aujourd'hui `scopes project et repo` / `project and repo scopes` : elle devient `scopes project, repo et read:org` / `project, repo and read:org scopes`, et exige aussi `PROJECT_OWNER`, sur la ligne `fail "` du message de refus.
- `newPatterns` de l'autocontrôle (lignes 264-266) reçoit `unknown owner type` : sans lui, « la classification du jeton accepte les motifs précis » échoue dès que `TOKEN_CASES` a son cas positif. `oldPatterns` ne change pas (il sert à montrer le rejet des motifs nus).
- `tests/scaffold.test.mjs`, à la suite du test de la puce de #199 (lignes 3324-3328, modèle `GOV_WORDS`) : la puce du jeton de `pitfalls.md` est repérée par sa ligne (après `trim()`, elle commence par « - Le jeton doit être un PAT **classique** ») ; mots exigés : `read:org`, `unknown owner type`, `compte personnel`, `à confirmer séparément` ; mot refusé : `non essayé`. La ligne du PAT de `github-setup.md` (étape 4, celle qui contient « Tokens (classic) ») doit contenir `project`, `repo` et `read:org`. Reformuler l'une casse le test : voulu. Le message d'échec nomme les mots manquants, ou « puce absente ».
- Une vérification nouvelle lit le commentaire d'en-tête (la ligne de commentaire qui précède `permissions:`) et exige les mêmes scopes ; elle échoue en nommant la langue.
- Autocontrôle : le test échoue si `unknown owner type` est retiré de l'alternance (copie du texte en mémoire, jamais le fichier) et si `read:org` est retiré du message ou de l'en-tête.
- Ordre de travail : les tests d'abord, en échec sur les modèles d'avant (motif absent, scopes sans `read:org`).

### D4. Instantanés

Dix instantanés contiennent `.github/workflows/project-status.yml` (recherche dans `tests/snapshots/`) : `default`, `default-cli-local`, `default-cli-user`, `default-en`, `default-stack`, `full`, `full-en`, `full-legacy`, `full-public`, `projects`. Seule cette ligne change dans chacun : empreinte française (huit instantanés) ou anglaise (`default-en`, `full-en`). Les autres instantanés (`advisor*`, `agent-profiles*`, `github`, `jenkins*`, `jira*`, `release`, `sonar*`, `dependabot`…) n'ont pas ce fichier : inchangés, et leur absence du diff est le contrôle. `references/github-setup.md` et `pitfalls.md` ne sont pas des fichiers générés : aucun instantané ne les couvre.

### D5. `github-setup.md` et `pitfalls.md`

- `github-setup.md`, étape 4, sous-puce 1 : « scopes `project` et `repo` (la nécessité de `repo` est à confirmer à l'essai : voir `pitfalls.md`) » devient « scopes `project`, `repo` et `read:org` (`read:org` est exigé par l'essai, y compris pour un Project de compte personnel ; le rôle de `repo` reste à confirmer séparément : voir `pitfalls.md`) ». La sous-puce 4 (expiration) n'est pas touchée.
- `pitfalls.md`, puce du jeton (ligne 59) : la phrase « Le scope `repo` est **non essayé** […] Le résultat de l'essai se consigne ici. » est remplacée par le constat : avec `project` et `repo` seuls, `gh project view` répond `unknown owner type` (job rouge en 2 s, message de refus du jeton depuis ce changement) ; avec `read:org` ajouté, le job passe et la carte change de statut ; `read:org` est donc exigé en plus, y compris pour un compte personnel ; `repo` : à confirmer séparément (l'essai ne l'a pas retiré). La phrase d'ouverture de la section (ligne 57, « aucun de ces points n'a été observé par un essai réel ») devient inexacte pour ce point : elle est reformulée pour excepter l'essai des scopes. La date de l'essai n'est pas connue du changement : elle n'est pas inscrite.
- Un test de mots-clés couvre la puce de `pitfalls.md` et la ligne du PAT de `github-setup.md` (D3, exigence « Tests de la documentation des scopes »).

### D6. Gouvernance et suivi

Copies du dépôt non modifiées dans la PR : `.github/workflows/project-status.yml`, `.bootstrap/base/.github/workflows/project-status.yml.base`. Le manifeste note le workflow `created` avec `sha256` égal à `generated` (copie identique au modèle, égale à l'empreinte de l'instantané `projects`) : la mise à jour de la phase 5 après la release l'applique sans conflit attendu ; la PR de phase 5 trace l'origine « phase 5 » et applique elle-même la trace groupée de `.bootstrap/base/`. Les `docs/workflow.md` ne citent aucun scope : rien à changer ni à suivre.

ARCH-019 et arc42 sont à la charge d'`architect` après archivage (note de résultat, décision inchangée). Cible : ARCH-019 (contexte ligne 24 : la source GitHub reste citée telle quelle, suivie de la note de résultat ; décision 2 ligne 40 ; risques lignes 94, 96 et 97), arc42 §8 (lignes 38 et 43), §11 (ligne 89, risque « le besoin du scope `repo` n'est pas établi », avec « portée » et « scope » harmonisés ; ligne 90, risque d'exfiltration). Dans les deux textes (ARCH-019, ligne 94 ; arc42 §11, ligne 90), la mention « scope minimal » reçoit que `read:org` élargit le jeton.

## Risques

- `unknown owner type` est le message fourre-tout de `gh` : un scope `read:org` manquant, mais aussi un propriétaire mal écrit (`PROJECT_OWNER`) ou une panne passagère peuvent le produire. Ce changement ne distingue pas ces causes et ne le promet pas : le message de refus est unique, il nomme `PROJECT_TOKEN` et les trois scopes puis renvoie à `PROJECT_OWNER`. Un utilisateur dont la cause est un propriétaire mal écrit ou une panne verra donc un message « jeton refusé » ; le renvoi à `PROJECT_OWNER` et la relance du job sont son recours. Le comportement de `gh` pour un propriétaire inexistant n'est pas relevé (voir Questions ouvertes).
- `read:org` élargit le jeton (accès en lecture aux organisations du compte, en plus de `project` et `repo`) : l'atténuation « scope minimal » de l'exfiltration du jeton (ARCH-019, arc42 §11) s'en trouve affaiblie ; c'est consigné par `architect` (tâches 7.1 et 7.2).
- Un jeton avec `project` et `repo` seuls échoue désormais en rouge avec un message de refus au lieu d'un message générique : même comportement (échec), meilleur diagnostic. Aucun projet qui fonctionne ne change de comportement.
- Le texte demande `repo` alors que son rôle est non établi : choix prudent (le jeton qui fonctionne l'a), à réviser par un essai séparé qui retirerait `repo` (hors périmètre).
- La copie du dépôt garde l'ancien message jusqu'à la phase 5 : l'échec `unknown owner type` y reste affiché par `fail_api` en attendant.
- Un projet déjà généré garde son modèle jusqu'à `--update` (`kept` avec `keep`, `conflicts` si la copie a divergé).

## Questions ouvertes

- Non vérifié, sans bloquer le changement : le texte exact de la réponse de `gh` pour un `PROJECT_OWNER` inexistant n'est pas relevé (`unknown owner type` peut-il l'être ?). Un essai local en lecture seule (`gh project view <n> --owner <login-inexistant>`) pourrait le dire ; le changement ne le suppose pas, le renvoi à `PROJECT_OWNER` couvre les deux cas.
