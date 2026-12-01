# Automation (R5.Deploi.05) — règles pour les agents

À lire avec `programme.md` (section « Format de séance ») et les skills `pedagogie`, `slides`, `slidev`, `exercices`. Ce cours reprend les conventions de `courses/Framework` sauf mention contraire ci-dessous.

## Domaine unique et diversité des étapes

- **Une seule application** : Excuses-as-a-Service, pour les slides, la démo flash et les exercices. Pas de pacte des deux domaines : l'objet du cours est la chaîne de production, pas le code de l'application.
- **Dérogation** à la règle « Diversité des sujets » du skill `pedagogie` : la diversité porte sur **les étapes**, pas sur le domaine. L'exemple des slides et la consigne diffèrent par au moins un élément significatif (ex. slides : job `build`, consigne : job `test` ; slides : tag `latest`, consigne : tag `sha-…` ; slides : `hello.js`, consigne : l'application NestJS). Table de correspondance : « Résumé des séances » de `programme.md`.
- **Exception déclarée** : un artefact unique (le job de déploiement) se montre en squelette à placeholders ; ce qui ne se copie pas, c'est le branchement de l'infra de l'étudiant (comptes, secrets, URL).
- **Jamais de recopie** : une consigne ne recolle pas le code des slides ; elle renvoie à la slide, donne l'objectif, un lien vers la doc, des fragments à trous et le résultat attendu.
- Point de départ d'un exercice = état du dépôt de l'étudiant au palier précédent.

## Séquencement

- Une séance = une suite de cycles : théorie courte → démo flash (3-5 min : gestes d'interface, erreurs provoquées, résultats visibles) → pratique longue. Aucun livecoding complet.
- Ratio cible ≈ 1/3 slides + démo, 2/3 pratique (justification dans `programme.md`).
- Ordre des chapitres = ordre des moments de `LIVECODING.md` = ordre des étapes de la Partie A. Chaque moment de `LIVECODING.md` indique son chapitre et son tag `reference`.
- `duration` d'un chapitre = slides + démo + pratique ; total ≤ **180 min utiles** en S1-S2, ≤ **140 min utiles** en S3 (QCM de 60 min en fin de séance).
- Chaque point de contrôle de la Partie A commence par un « Prédisez avant de lancer ».
- À partir de la S2, chaque point de contrôle exige un **pipeline vert** (sauf échec provoqué annoncé).

## Pipelines écrits à la main

- En S1-S2, tout s'écrit en `run:` : `docker login`, `docker build`, `docker push`, `curl` du deploy hook, `curl` vers Discord, Trivy et gitleaks lancés en conteneur.
- **Seules actions autorisées en S1-S2** : `actions/checkout` et `actions/setup-node`. Leur fonctionnement est une question de Partie B.
- **À partir de S3 ch1** (« de la commande à l'action ») : `docker/login-action` et `docker/build-push-action` remplacent `docker login` / `build` / `push`, après que la version manuelle a été pratiquée en S2. Toute action tierce est **épinglée sur un SHA de commit**, jamais sur un tag. Le test de fumée (S3 ch2) s'appuie sur `load: true`.
- Les autres actions de la marketplace n'apparaissent que dans un Panorama ou en « Pour aller plus loin ».
- Secrets GitHub : `RENDER_DEPLOY_HOOK`, `DISCORD_WEBHOOK_URL` ; variable GitHub : `APP_URL`. `DATABASE_URL` vit dans Render, jamais dans GitHub. Les tests de la CI utilisent un conteneur de service Postgres, jamais Neon.
- Mise en ligne : service Render **sur image** (jamais branché sur Git), déclenché uniquement par le deploy hook avec `imgURL` épinglé sur le tag `sha-…`.

## Application et dépôt de référence

- Source unique dans K.School : `scenarios/ExcusesAsAService/automation/`
  - `base/` : l'application NestJS + TypeORM + Jest, sans Dockerfile ni workflow
  - `seance-XX/LIVECODING.md` : moments de démo flash
  - `seance-XX/solution/chY-slug/` : fichiers ajoutés ou modifiés par le chapitre (états successifs, appliqués dans l'ordre)
  - `sabotage/*.patch` + `sabotage/README.md`
- Publication vers `git@github.com:IUT-Metz-Kevin/Excuses-as-a-Service.git` (dépôt public, modèle GitHub) par le script de publication du scénario :
  - `main` = `base/` (figée avant la S1 : une correction ne se propage pas aux dépôts créés depuis le modèle)
  - `reference` = `main` + chaque `solution/chY-slug/` dans l'ordre, un commit et **un tag par chapitre** au format `sX-chY-slug`
  - `sabotage` = branche orpheline contenant uniquement les patches, publiée le jour de la S3
- Republier `reference` réécrit son historique (force push des tags) : opération destructive, accord explicite de l'utilisateur à chaque fois.

## Rattrapage

- Palier de rattrapage = tag `reference` du chapitre : l'étudiant compare deux tags dans l'interface GitHub et **refait** l'étape dans son dépôt.
- Aucun tag Git dans K.School.

## Compatibilité

- Les étudiants ne modifient jamais `src/`, `test/` ni `package.json` (hors Sabotage) : aucune consigne ne le demande.
- Noms attendus stables d'une séance à l'autre : `Dockerfile`, `.dockerignore`, `.github/workflows/ci.yml`, routes `/health`, `/version`, `/excuses/random`, `REPONSES.md` à la racine.
- Changer un de ces noms après la S1 est interdit.

## Sabotage

- Les patches ne touchent que `src/` et `package.json` : ils s'appliquent quel que soit l'état du dépôt de l'étudiant.
- Le script de publication vérifie chaque patch (`git apply --check`) sur les états `s2-ch5-discord` et `s3-ch1-security` avant de publier la branche `sabotage`.
- Les faux secrets ont un format détecté par gitleaks mais ne sont valides nulle part.
- Le piège 4 doit passer le pipeline de fin de `s3-ch1-security` et être bloqué par celui de `s3-ch2-smoke-test`.

## Panoramas

- Données des slides `<Panorama>` dans `references/` (un fichier `<concept>.ts` par Panorama), même convention `seen: 'sN-chM'` que `courses/Framework`.

## Nommage

Fichiers, dossiers et scripts en anglais (`slides-pipeline.md`, `sections/02-ci/`, `exercices/automation/02-pipeline`), contenu en français.
