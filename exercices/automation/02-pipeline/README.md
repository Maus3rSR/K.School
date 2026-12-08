# Exercice 02 — Le pipeline de bout en bout

## Objectif

Brancher **GitHub Actions** sur votre dépôt Excuses-as-a-Service : à chaque pull request, la CI teste le code ; à chaque merge sur `main`, elle construit l'image `sha-…`, la pousse sur GHCR, déclenche le déploiement Render et prévient Discord — **sans qu'aucune commande ne soit tapée à la main**.

## Prérequis

- **Exercice 01 terminé** : votre dépôt public a le `Dockerfile` multi-étapes, l'image est sur GHCR, le service Render répond sur son URL
- Un compte GitHub (celui de vos dépôts)
- Notions Git vues en S1 (branche, commit, push, merge)
- ⚠️ **Node n'est PAS installé** et ne le sera pas : tout se passe **sur GitHub** — l'éditeur web du dépôt ou `git` en local pour pousser les fichiers YAML. C'est le **runner** GitHub qui a Node, pas votre poste.
- Docker local reste utile pour **reproduire** une commande du pipeline en cas de doute (optionnel)

## Charge

| Partie | Où | Contenu |
|---|---|---|
| **Socle** | En séance | Partie A : workflow → CI → image → CD → notification, micro-étapes calées sur les 5 chapitres |
| **Sous le capot** | À la maison (≈ 45 min) | Partie B : expliquer ce qui a été construit → `REPONSES.md` |
| **Pour aller plus loin** | Facultatif | Déclencheur manuel, autres actions, protection avancée |

*Estimations indicatives (rythme rapide) : le socle tient en séance si vous avancez sans bloquer ; un étudiant lent met 2 à 3 fois plus, surtout aux chapitres 3-4 (image + déploiement). Prévoyez les temps de run GitHub (≈ 3-8 min par pipeline complet).*

---

## Étape 0 — Contrôle d'environnement

> ⚠️ À faire **en tout début de séance** : le pipeline dépend de GitHub et de votre dépôt S1, pas de Docker.

#### 0.1 · Vérifier que votre dépôt S1 est prêt

- Le dépôt contient `Dockerfile`, `.dockerignore`, `package.json`, `package-lock.json`
- L'onglet **Actions** est visible sur github.com (GitHub Actions est activé par défaut sur les dépôts publics)
- Votre service Render répond : `curl https://<votre-service>.onrender.com/health` → `{"status":"ok"}`

#### 0.2 · Pré-télécharger l'image Postgres de la CI (optionnel)

La CI utilise `postgres:16-alpine` en conteneur de service — la **même image** qu'en S1. Si vous voulez reproduire un job en local :

```bash
docker pull postgres:16-alpine
```

> ✅ **Vérification** : `/health` du service Render répond, l'onglet Actions est accessible. Sinon, reprenez le point de contrôle de l'exercice 01 avant de continuer.

---

## Partie A — Socle (en séance)

Chaque étape indique le **chapitre** qui l'enseigne. Les points de contrôle commencent par un **« Prédisez avant de lancer »** et citent leur **palier de rattrapage** (tag `reference` du dépôt public `IUT-Metz-Kevin/Excuses-as-a-Service`).

### A1 — Un workflow sur les pull requests (Chapitre 1)

📄 `.github/workflows/ci.yml` (à créer)

Les **pull requests** (PR) sont nouvelles : une PR = une proposition de changement sur une branche, relue et testée **avant** de rejoindre `main`. La CI tourne **sur la PR** — c'est là qu'elle a de la valeur.

**Étape A1.1** — Créez une branche et un fichier workflow. Deux options :

- **Sur GitHub** : votre dépôt → branche `ci-test` → **Add file → Create new file** → `.github/workflows/ci.yml` → **Commit directly to ci-test**
- **En local** : `git checkout -b ci-test`, créez `.github/workflows/ci.yml`, `git add` + `git commit` + `git push -u origin ci-test`

**Étape A1.2** — Écrivez le workflow en partant du squelette (les `____` sont à trouver ; la structure `on:`/`jobs:`/`steps:` est sur la slide « plus petit workflow ») :

```yaml
name: ci

on:
  pull_request:

jobs:
  node-version:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v6
        with:
          node-version: 24
      - run: ____
```

**Étape A1.3** — Ouvrez la PR : sur GitHub, **Pull requests → New pull request** → `base: main` ← `compare: ci-test` → **Create pull request**. L'onglet **Actions** doit montrer un run.

**Étape A1.4** — Regardez les logs : le run `node-version` affiche la version de Node (`v24.x`) — Node est installé **sur le runner**, pas sur votre poste.

**Étape A1.5** — **Échec provoqué** : cassez volontairement l'indentation du YAML (retirez deux espaces devant `run:`), commit + push sur la branche → la PR affiche un run en échec « Invalid workflow file ». Corrigez.

> 🔮 **Prédisez avant de lancer** : pourquoi le workflow de la PR se déclenche-t-il alors que le fichier n'est pas encore sur `main` ? que se passerait-il avec `on: push` seulement ?
> ✅ **Vérification** : run vert sur la PR avec `v24.x` dans les logs ; indentation cassée → échec visible. **Palier** : tag `s2-ch1-workflow`.

**Indices** (si bloqué) :
- **Niveau 1** : `on: pull_request` se déclenche à l'ouverture de la PR ; le fichier YAML vit dans la PR elle-même.
- **Niveau 2** : `actions/setup-node` installe Node sur le runner ; `node --version` l'affiche. Seules actions permises : `checkout` et `setup-node`.
- **Niveau 3** : doc « Workflow syntax » (Ressources) pour `on:` ; doc « setup-node » pour `node-version`.

### A2 — Le job `test` avec Postgres (Chapitre 2)

📄 `.github/workflows/ci.yml` (modifier sur `ci-test`)

**Objectif** : un job `test` qui lance la suite complète — `npm ci`, `lint`, `build`, `test`, `test:e2e` — avec Postgres en **conteneur de service**.

**Étape A2.1** — Ajoutez le service Postgres et la variable d'environnement au job, en complétant le squelette :

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16-alpine
        env:
          POSTGRES_PASSWORD: ____
          POSTGRES_DB: ____
        ports:
          - 5432:5432
    env:
      DATABASE_URL: postgres://postgres:____@localhost:5432/excuses
    steps:
      - uses: actions/checkout@v5
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: ____        # installe les deps (lockfile)
      - run: ____        # lint
      - run: ____        # build
      - run: ____        # tests unitaires
      - run: ____        # tests e2e
```

**Étape A2.2** — Repoussez sur `ci-test` : la PR existante se met à jour, un **nouveau run** `test` démarre. Suivez les étapes dans Actions.

**Étape A2.3** — **Échec provoqué** : changez le mot de passe dans `DATABASE_URL` (ex. `postgres:wrong`), push → le run `test` passe au **rouge** à `test:e2e`. Regardez l'annotation et le log. Remettez la bonne valeur, push → **vert**.

**Étape A2.4** — **Protection de branche** : Settings → **Branches** → **Add branch ruleset** (ou « Add rule ») sur `main` → cochez **« Require status checks to pass »** → sélectionnez le check `test` → Save.

**Étape A2.5** — **Mergez la PR** : le bouton de fusion n'est actif que si le check `test` est vert — la protection fonctionne.

> 🔮 **Prédisez avant de lancer** : pourquoi `DATABASE_URL` utilise `localhost` et pas `db` comme en S1 ? que se passe-t-il si le mot de passe est faux ?
> ✅ **Vérification** : pipeline vert sur `main` ; protection de branche exige `test`. **Palier** : tag `s2-ch2-ci`.

**Indices** (si bloqué) :
- **Niveau 1** : le service Postgres est un conteneur **à côté** du job — joint par `localhost:5432`, pas par nom.
- **Niveau 2** : `POSTGRES_PASSWORD`/`POSTGRES_DB` initialisent la base ; `DATABASE_URL` = `postgres://postgres:<mdp>@localhost:5432/excuses` ; les scripts sont dans `package.json` (`npm run lint`, `npm test`, `npm run test:e2e`…).
- **Niveau 3** : doc « Workflow syntax » → `services:` ; doc « Jest »/`package.json` pour les scripts de test.

### A3 — Construire et publier l'image (Chapitre 3)

📄 `.github/workflows/ci.yml` (ajouter le job `image` sur `main`)

**Objectif** : un job `image` qui construit et pousse l'image `sha-…` vers GHCR — uniquement sur `main`, uniquement si les tests passent.

**Étape A3.1** — Ajoutez le job `image` en complétant le squelette (les `____` sont à trouver ; la structure `needs:`/`if:`/`permissions:`/`steps:` est sur les slides du chapitre) :

```yaml
  image:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: ____        # le droit de pousser une image sur GHCR
    steps:
      - uses: actions/checkout@v5
      - name: Login to GHCR
        run: echo "${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u "${{ github.actor }}" --password-stdin
      - name: Build and push image
        run: |
          IMAGE="ghcr.io/${GITHUB_REPOSITORY_OWNER,,}/excuses-as-a-service"
          TAG="____"        # sha-… : le sha court du commit
          docker build \
            --build-arg GIT_SHA="____" \
            --build-arg BUILD_DATE="____" \
            -t "${IMAGE}:${TAG}" \
            .
          docker push "____"
```

**Étape A3.2** — Mergez votre PR sur `main` (ou créez-en une depuis `ci-test`) : le merge déclenche un **push sur `main`** → le run `test → image` doit être **vert**.

**Étape A3.3** — Vérifiez : GitHub → **Packages** → `excuses-as-a-service` → le tag `sha-<votre-sha>` est là ; `docker pull` ou l'onglet Tags le montre.

> 🔮 **Prédisez avant de lancer** : pourquoi `if: github.event_name == 'push'` ? que se passerait-il sans `permissions: packages: write` ?
> ✅ **Vérification** : image `sha-…` publiée, tag visible dans Packages. **Palier** : tag `s2-ch3-image-ci`.

**Indices** (si bloqué) :
- **Niveau 1** : `needs: test` = attendre les tests ; `if:` = ne tourner que sur push main ; `permissions:` = les droits du jeton — il en faut un pour **pousser** une image (portée `packages`).
- **Niveau 2** : `packages: write` ; `GITHUB_TOKEN` est automatique (`${{ secrets.GITHUB_TOKEN }}`) ; `${GITHUB_REPOSITORY_OWNER,,}` met le owner en minuscules (GHCR exige des minuscules) ; `${GITHUB_SHA:0:7}` = sha court du commit.
- **Niveau 3** : doc « Workflow syntax » → `needs:`, `if:`, `permissions:` ; doc « GitHub Packages — Container registry » pour `docker login`.

### A4 — Déployer sur Render (Chapitre 4)

📄 `.github/workflows/ci.yml` (ajouter le job `deploy`) — et vos secrets/variables.

**Objectif** : un job `deploy` qui appelle le deploy hook Render avec `imgURL` sur `sha-…`, puis attend que `/version` réponde avec le bon sha.

**Étape A4.1** — **Secret** : Render → votre service → **Settings → Deploy Hook** → copier l'URL → GitHub → Settings → Secrets and variables → Actions → **New repository secret** → `RENDER_DEPLOY_HOOK`.

**Étape A4.2** — **Variable** : même page → **New repository variable** → `APP_URL` = `https://<votre-service>.onrender.com` (**sans slash final**).

**Étape A4.3** — Ajoutez le job `deploy` en complétant le squelette :

```yaml
  deploy:
    needs: image
    runs-on: ubuntu-latest
    steps:
      - name: Trigger Render deploy
        run: |
          curl -fsS -X POST \
            "${{ secrets.RENDER_DEPLOY_HOOK }}&imgURL=ghcr.io%2F<owner>%2Fexcuses-as-a-service%3Asha-${GITHUB_SHA:0:7}"
      - name: Wait for /version
        run: |
          for i in $(seq 1 18); do
            BODY="$(curl -fsS "${{ vars.APP_URL }}/version" || true)"
            echo "essai $i : $BODY"
            # TODO : si BODY contient le sha du commit → exit 0
            # TODO : attendre ~10 s puis réessayer
          done
          # TODO : la version n'est jamais arrivée → exit 1
          exit 1
```

Remplacez `<owner>` par votre login GitHub **en minuscules**.

**Étape A4.4** — Mergez sur `main` : le pipeline complet `test → image → deploy` tourne. Le job `deploy` peut prendre **2-4 min** (Render gratuit : réveil + pull + démarrage).

**Étape A4.5** — Vérifiez : `curl https://<votre-service>.onrender.com/version` → `commit` = le sha du commit mergé.

**Étape A4.6** — **Retour arrière** : rejouez le deploy hook à la main avec l'`imgURL` d'un **ancien** tag `sha-…` (visible dans Packages) :

```bash
curl -X POST "$RENDER_DEPLOY_HOOK&imgURL=ghcr.io%2F<owner>%2Fexcuses-as-a-service%3Asha-<ancien>"
```

`/version` doit afficher l'ancien sha — la prod est revenue en arrière.

> 🔮 **Prédisez avant de lancer** : pourquoi `imgURL` est URL-encodé ? que se passe-t-il si le deploy hook est rejoué deux fois de suite ?
> ✅ **Vérification** : pipeline vert de bout en bout ; `/version` = sha du commit ; retour arrière vérifié. **Palier** : tag `s2-ch4-cd`.

**Indices** (si bloqué) :
- **Niveau 1** : `RENDER_DEPLOY_HOOK` = secret (jamais affiché) ; `APP_URL` = variable (`${{ vars.* }}`) ; `imgURL` encodé (`%2F`, `%3A`).
- **Niveau 2** : la boucle `for` réessaie `curl` jusqu'au bon sha (~3 min max) ; `exit 0` si trouvé, `exit 1` sinon.
- **Niveau 3** : doc « Render — Deploy hooks » (Ressources) pour `imgURL` ; doc « Workflow syntax » pour `vars:`/`secrets:`.

> ⚠️ **À vérifier au test à blanc** (gestes d'interface non vérifiés en direct) : l'emplacement exact du « Deploy Hook » dans Render (Settings → Deploy Hook), le format de l'URL de webhook Discord, et le comportement du plan gratuit sous charge. En cas de doute, la doc officielle liée dans les Ressources fait foi.

### A5 — Prévenir l'équipe (Chapitre 5)

📄 `.github/workflows/ci.yml` (ajouter le job `notify-ko`) — et votre webhook Discord.

**Objectif** : un job `notify-ko` qui poste un message d'échec dans Discord quand un maillon du pipeline casse.

**Étape A5.1** — **Webhook Discord** : c'est le webhook **partagé de la promo** (fourni par le formateur — un webhook permet de poster dans le salon, il est donc traité comme un secret). Copiez l'URL → secret GitHub `DISCORD_WEBHOOK_URL`. (Si vous créez le vôtre pour tester : Discord → Paramètres du salon → Intégrations → Webhooks → New Webhook → copier l'URL.)

**Étape A5.2** — Ajoutez le job `notify-ko` en complétant le squelette (les `____` sont à trouver ; la distinction succès/échec est sur la slide « `if:` : un job conditionnel ») :

```yaml
  notify-ko:
    needs: [test, image, deploy]
    if: ____        # le job tourne si un maillon a échoué
    runs-on: ubuntu-latest
    steps:
      - name: Notify Discord — failed
        env:
          RUN_URL: ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}
        run: |
          curl -fsS -X POST "${{ secrets.DISCORD_WEBHOOK_URL }}" \
            -H "Content-Type: application/json" \
            -d "{\"content\":\"❌ ____ (sha ${GITHUB_SHA:0:7}) : ${RUN_URL}\"}"
```

**Étape A5.3** — **Succès aussi** : le job `notify-ok` (message ✅) est montré complet sur la slide « `if:` : un job conditionnel » — ajoutez-le pour que les déploiements réussis notifient aussi.

**Étape A5.4** — **Échec provoqué** : cassez une commande `run:` dans le workflow sur votre branche (ex. `npm run lint` → `npm run lintt`), push → la PR affiche un run en échec → le message ❌ arrive dans Discord avec le lien du run. Corrigez, push → le run repasse vert.

> 🔮 **Prédisez avant de lancer** : pourquoi `if: failure()` au niveau du job et pas dans un step ? que se passe-t-il sur une PR où `deploy` est ignoré ?
> ✅ **Vérification** : pipeline vert avec notification ; échec provoqué → message Discord. **Palier** : tag `s2-ch5-discord`.

**Indices** (si bloqué) :
- **Niveau 1** : `needs:` dit quels jobs attendre ; il faut une **condition** pour que le job tourne quand l'un d'eux a échoué — la fonction de statut est sur la slide « `if:` : un job conditionnel ».
- **Niveau 2** : la fonction est `failure()` ; `${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}` reconstruit l'URL du run.
- **Niveau 3** : doc « Workflow syntax » → `if:`, `needs:` ; doc « Discord — Webhooks » pour le format JSON.

---

## Partie B — Sous le capot (à la maison, ≈ 45 min)

Répondez à ces questions **par écrit** dans `REPONSES.md` à la racine de votre dépôt (créez-le). Ce sont des questions de compréhension : relisez votre `ci.yml`, les docs liées, et votre historique de runs si besoin.

1. **`actions/checkout` et `actions/setup-node`** : que font-ils **sous le capot** ? Pourquoi `checkout` est-il nécessaire avant `npm ci` ? que se passerait-il si vous retiriez `setup-node` ?
2. **`sha-…` vs `latest`** : pourquoi le tag `sha-…` est-il préférable à `latest` pour la mise en production ? comment le retour arrière devient-il possible ?
3. **`GITHUB_TOKEN` vs PAT** : en quoi `GITHUB_TOKEN` est-il plus sûr qu'un Personal Access Token pour `docker login` ? quelles sont ses limites (durée de vie, scope) ?
4. **Secrets et variables** : pourquoi `RENDER_DEPLOY_HOOK` est-il un **secret** et `APP_URL` une **variable** ? que se passerait-il si le deploy hook fuite ? (pensez à « Regenerate »)
5. **CI vs CD, livraison vs déploiement** : dans votre pipeline, quelle est la différence entre le job `test` (CI) et le job `deploy` (CD) ? et entre **livraison continue** (l'image est prête, le déploiement attend un geste) et **déploiement continu** (la prod se met à jour toute seule) ? où se situe votre pipeline ?
6. **`if: failure()`** : pourquoi le job `notify-ko` utilise-t-il `if: failure()` au niveau du **job** et pas dans un step ? que se passerait-il si vous mettiez `if: failure()` dans un step ?

> ✅ **Vérification** : `REPONSES.md` commité et poussé sur votre dépôt. **Palier** : questions orales en début de S3.

---

## Pour aller plus loin (facultatif)

- **Déclencheur manuel** : ajoutez `workflow_dispatch:` à `on:` pour lancer le pipeline à la demande (utile pour redéployer sans commit).
- **`pull_request` types** : déclenchez la CI seulement sur `opened`/`synchronize` (pas sur `closed`) — doc « Workflow syntax » → `on.pull_request.types`.
- **Autres actions** : explorez la marketplace GitHub (actions pour `docker/build-push-action`, `github-script`, notifications Slack…) — attention : la séance 3 apprendra à les évaluer et à les épingler sur un SHA.
- **Branche Neon par PR** : créez une branche Neon par PR pour isoler les tests e2e — doc Neon « branching ».
- **Protection avancée** : exigez aussi une **revue** avant merge (Settings → Branches → « Require approvals »).

---

## Critères de réussite (socle)

- [ ] `.github/workflows/ci.yml` créé, déclencheur `pull_request`, version Node affichée
- [ ] Job `test` avec `services: postgres` + `DATABASE_URL` localhost:5432, suite complète (ci/lint/build/test/e2e)
- [ ] Run vert sur PR ; run rouge provoqué (`DATABASE_URL` fausse) puis corrigé
- [ ] Protection de branche sur `main` exige le check `test`
- [ ] Job `image` (`needs: test`, `if: push`, `packages: write`) publie `sha-…` sur GHCR
- [ ] Secrets `RENDER_DEPLOY_HOOK` + `DISCORD_WEBHOOK_URL`, variable `APP_URL` créés
- [ ] Job `deploy` appelle le hook + `imgURL` encodé, boucle d'attente `/version` OK
- [ ] `/version` = sha du commit ; retour arrière sur ancien `sha-…` vérifié
- [ ] Job `notify-ko` (`if: failure()`) poste le message ❌ dans Discord

---

## Dépannage rapide

| Symptôme | Cause probable | Solution |
|---|---|---|
| Run absent dans Actions | `on:` mal configuré ou fichier pas poussé | vérifiez `on: pull_request`, le fichier est sur la branche de la PR |
| « Invalid workflow file » | indentation YAML cassée | YAML = 2 espaces par niveau ; validez sur un éditeur YAML |
| `node: command not found` | `setup-node` absent ou mal configuré | `uses: actions/setup-node@v6` + `node-version: 24` |
| `npm ci` échoue | lockfile absent ou divergé | `package-lock.json` doit être commité ; `npm ci` exige lock+package.json en sync |
| `test:e2e` timeout/connexion | `DATABASE_URL` fausse ou service pas prêt | vérifiez le mot de passe, `localhost:5432`, le `POSTGRES_DB` |
| Job `image` ignoré (skipped) sur PR | `if: github.event_name == 'push'` | normal — les images ne se publient que sur `main` |
| `docker push` denied | `permissions: packages: write` absent, **ou** paquet non lié à ce dépôt (LABEL de la S1 absent/faux) | ajoutez la permission ; sinon Package settings → **Manage Actions access** → Add Repository (Write) |
| `imgURL` rejeté (400) | pas URL-encodé ou tag inexistant | encodez `%2F`/`%3A`, vérifiez le tag `sha-…` dans Packages |
| `/version` timeout dans deploy | Render lent ou mauvais `APP_URL` | attendez ~3 min, vérifiez `APP_URL` sans slash final, le service est-il Free (sommeil) ? |
| Pas de message Discord | webhook mal copié ou `DISCORD_WEBHOOK_URL` absent | recréez le webhook, vérifiez le secret, testez le `curl` en local |
| `notify-ko` ne tire pas | `if: failure()` mal placé ou needs incomplet | `needs: [test, image, deploy]` + `if: failure()` au niveau **job** |
