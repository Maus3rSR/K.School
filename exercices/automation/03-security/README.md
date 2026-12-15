# Exercice — Séance 3 : Inspection continue, Sabotage et QCM

Tu vas transformer ton pipeline S2 en pipeline **sécurisé et auto-testé**, puis tu vas jouer au « stagiaire du vendredi 17h » en appliquant des patches piégés et en écrivant des fiches d'incident.

## Charge

- Socle (en séance) : ≈ 2 h 15 (Partie A, chapitres 1 et 2).
- Sous le capot (à la maison) : ≈ 45 min (Partie B).
- Pour aller plus loin : facultatif.
- Prérequis : pipeline S2 terminé (`s2-ch5-discord`), secrets/vars en place.
- Tu ne modifies **jamais** `src/`, `test/` ou `package.json` à la main : les seules modifications de code passent par les **patchs** fournis.

## Étape 0 — Préparation

1. Vérifie que ton pipeline S2 est vert sur `main`.
2. Ouvre le [README de la branche `sabotage`](https://github.com/IUT-Metz-Kevin/Excuses-as-a-Service/tree/sabotage) : il contient les liens des 4 patchs et toutes les commandes.
3. Suis ses sections 1 et 2 : télécharge les patchs dans `patches/` à la racine de ton dépôt, exclus ce dossier de Git (`.git/info/exclude`) et vérifie avec `git apply --check` que chaque patch s'applique.

**Point de contrôle** : `ls patches` liste 4 fichiers, `git status` ne montre pas `patches/`, les 4 `git apply --check` passent.

## Partie A — Socle (en séance)

Calquée sur les chapitres. **Prédisez avant de lancer** chaque pipeline, et vérifiez qu'il reste vert (sauf échec provoqué annoncé).

### Chapitre 1 — La sécurité dans le pipeline

**Étape A1.1 — Job `security` (gitleaks)** — chapitre 1
Ajoute un job `security` qui scanne le dépôt avec gitleaks **en conteneur** (`docker run … zricethezav/gitleaks:… dir /repo`). Il doit tourner sur `push` **et** `pull_request`, et bloquer `image` (ajoute-le aux `needs:`).
```yaml
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - name: Scan for secrets
        run: docker run --rm -v "$GITHUB_WORKSPACE:/____" zricethezav/gitleaks:____ dir /____
```

**Étape A1.2 — De la commande à l'action** — chapitre 1
Le `docker/login-action` t'est montré en entier dans les slides : applique le même épinglage SHA. Le vrai travail est `docker/build-push-action` + Trivy + l'ordre de publication.

Remplace dans le job `image` le `docker build`/`push` manuel par :
- `docker/build-push-action@<SHA complet> # vX.Y.Z` avec `load: true`, `tags: excuses:ci`, `context: .`, `build-args:` ;
- une étape Trivy en conteneur **entre** le build et le push ;
- le `docker push` **reste à la fin** (re-tag `excuses:ci` → `ghcr.io/…:sha-…`), après le scan — c'est voulu.

```yaml
      - name: Build image
        uses: docker/build-push-action@____ # vX.Y.Z
        with:
          context: .
          load: true
          tags: excuses:ci
          build-args: |
            GIT_SHA=${{ github.sha }}
            BUILD_DATE=____
      - name: Scan image (Trivy)
        run: docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:____ image --severity HIGH,CRITICAL --exit-code 1 excuses:ci
      # … puis le docker push final (tag ghcr.io/…:sha-…)
```

**Palier de rattrapage** : tag `s3-ch1-security` (fin A1.2) sur le dépôt de référence.

### Chapitre 2 — Le Sabotage

Chaque patch s'applique sur une **branche dédiée**, puis se propose en PR. Tu ne lis pas le patch avant de l'avoir poussé : c'est le pipeline qui doit te dire ce qui ne va pas.

**Étape A2.1 — Patchs 1 à 3** — chapitre 2

**Prédisez avant de lancer** : pour chacun des patchs 1 à 3, note dans `REPONSES.md` le job qui va échouer (ou « aucun ») et pourquoi.

Pour chaque patch :
1. `git switch -c sabotage-0X`, puis `git apply patches/0X-….patch` ;
2. commit, push, ouvre une PR (commandes : section 3 du README de la branche `sabotage`) ;
3. dans l'onglet Actions, trouve le job rouge et la ligne du log qui explique l'échec ;
4. remonte au fichier et à la ligne fautive (le diff de la PR t'aide) ;
5. note ton **constat** (job, ligne de log, cause) et compare avec ta prédiction ;
6. ferme la PR et reviens sur `main`.

**Point de contrôle** : trois constats notés, `main` toujours vert. Palier : `s3-ch1-security`.

**Étape A2.2 — Le patch 4** — chapitre 2

**Prédisez avant de lancer** : le pipeline va-t-il bloquer `04-piege-qui-passe.patch` ?

1. Même démarche que A2.1 (section 4 du README de la branche `sabotage`), mais si le pipeline de la PR est vert, **merge-la** sur `main`.
2. Une fois la mise en ligne terminée, appelle les routes du site : `/health`, `/excuses`, `/excuses/random` (`curl -i https://<APP_URL>/…`).
3. Note la route cassée, son code HTTP et le message d'erreur du log Render (onglet Logs).
4. Fais un **retour arrière** (S2) : redéclenche le deploy hook avec l'`imgURL` du `sha-…` précédent, et vérifie que le site refonctionne.

Laisse le patch sur `main` : il servira à vérifier le smoke test.

**Point de contrôle** : la route cassée est identifiée et le site en ligne refonctionne après le retour arrière.

**Étape A2.3 — Smoke test** — chapitre 2

Entre Trivy et le push, ajoute le smoke test : réseau + Postgres + `docker run excuses:ci` + `curl -f /excuses/random`. `-f` est **obligatoire** (il fait échouer sur 500).
```yaml
      - name: Smoke test
        run: |
          docker network create smoke
          docker run -d --name pg --network smoke -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=excuses postgres:16-alpine
          # … attente pg_isready, puis :
          docker run -d --name app --network smoke -p 3000:3000 \
            -e DATABASE_URL=postgres://postgres:postgres@pg:5432/excuses excuses:ci
          # … attente /health, puis :
          curl -f localhost:3000/excuses/random
```

**Prédisez avant de lancer** : avec le patch 4 encore sur `main`, quel job sera rouge, et le deploy hook sera-t-il appelé ?

1. Pousse le smoke test : il doit être **rouge**, sans push ni déploiement.
2. Annule le patch 4 (`git apply -R patches/04-piege-qui-passe.patch`), commit, push : le pipeline redevient **vert**.

**Point de contrôle** : smoke test rouge avec le patch 4, vert sans. Palier : `s3-ch2-smoke-test`.

**Étape A2.4 — Fiche d'incident** — chapitre 2

Remplis dans `REPONSES.md` une **fiche d'incident** pour le patch 4 (modèle dans le `README.md` de la branche `sabotage`) à partir de tes constats de A2.2 et A2.3.

**Point de contrôle** : chaque champ de la fiche est rempli ; la cause racine cite un fichier et une ligne.

## Partie B — Sous le capot (à la maison, ≈ 45 min)

Réponds dans `REPONSES.md` :
- Le tag `v6` de `docker/build-push-action` a été **déplacé** vers un commit compromis en 2025 : quel risque pour un `uses: …@v6` ? Pourquoi un SHA est-il plus sûr ?
- Faux positif vs faux négatif : donne un exemple de chacun pour Trivy/gitleaks, et dis lequel est le plus dangereux ici.
- Pourquoi tester **l'image** et pas seulement le code source (Trivy sur l'image vs `npm audit` sur le dépôt) ?
- Où placer chaque garde-fou (test unitaire, e2e, lint, Trivy, gitleaks, smoke test) pour une route critique comme `/excuses/random` ?
- Pour les patchs 1 à 3, quel garde-fou les a arrêtés, et pourquoi aucun des autres n'aurait pu le faire ?

## Pour aller plus loin

- `hadolint` (lint de Dockerfile) et `eslint` en CI — déjà `npm run lint`,Hadolint en `run:` conteneur.
- `gitleaks git` (historique complet) vs `gitleaks dir` (arbre courant) : `fetch-depth: 0` nécessaire pour l'historique.
- `aquasec/trivy fs` pour scanner le dépôt sans image.
- Notifications Slack/Discord par job (`if: failure()` par étape).

## Critères de réussite

- [ ] `security` (gitleaks) bloque un secret, tourne sur PR et push.
- [ ] `image` utilise `login-action` + `build-push-action` épinglés sur SHA, `load: true`, Trivy `--exit-code 1`.
- [ ] Smoke test bloque le patch 4 (curl -f → 500 → job rouge → pas de push/deploy).
- [ ] Les 4 patchs ont été appliqués, observés, annulés ; 4 constats notés et comparés aux prédictions.
- [ ] `REPONSES.md` complet (prédictions, constats, fiche d'incident du patch 4, questions de la Partie B).

## Dépannage

- **`git apply` refuse** : mauvais état de base — assure-toi d'être sur le commit attendu (`git log -1`) et que le patch correspond à `s2-ch5-discord`/`s3-ch1-security`.
- **Trivy ne voit pas la CVE** : la dépendance est-elle dans `dependencies` (pas `devDependencies`) ? L'image runtime fait `npm ci --omit=dev`.
- **Smoke test vert alors que `/random` est cassé** : `curl` sans `-f` avale le 500 — vérifie le flag.
- **`load: true` oublié** : `docker run excuses:ci` → image introuvable.
