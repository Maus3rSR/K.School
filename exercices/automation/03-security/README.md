# Exercice — Séance 3 : Inspection continue, Sabotage et QCM

Tu vas transformer ton pipeline S2 en pipeline **sécurisé et auto-testé**, puis tu vas jouer au « stagiaire du vendredi 17h » en appliquant des patches piégés et en écrivant des fiches d'incident.

## Charge

- Durée : ≈ 1 h 30 (calée sur les 80 min du chapitre « Le Sabotage » + fin du chapitre sécurité).
- Prérequis : pipeline S2 terminé (`s2-ch5-discord`), secrets/vars en place.
- Tu ne modifies **jamais** `src/`, `test/` ou `package.json` à la main : les seules modifications de code passent par les **patchs** fournis.

## Étape 0 — Préparation

1. Vérifie que ton pipeline S2 est vert sur `main`.
2. Récupère les 4 patchs depuis la branche `sabotage` du dépôt (URL `raw` — **à vérifier au test à blanc**, la branche n'est pas encore publiée) :

   `https://raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/01-test-casse.patch`
   `…/02-dependance.patch` · `…/03-secret.patch` · `…/04-piege-qui-passe.patch`

   (remplace `…` par le même préfixe `raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/`)

3. En local, teste qu'un patch s'applique sans l'appliquer : `git apply --check 0X-….patch`.

## Partie A — Le pipeline sécurisé

Calquée sur les chapitres. **Prédisez avant de lancer** chaque pipeline, et vérifiez qu'il reste vert (sauf échec provoqué annoncé).

**Étape A1.1 — Job `security` (gitleaks)** — chapitre 1
Ajoute un job `security` qui scanne le dépôt avec gitleaks **en conteneur** (`docker run … zricethezav/gitleaks:… dir /repo`). Il doit tourner sur `push` **et** `pull_request`, et bloquer `image` (ajoute-le aux `needs:`).
```yaml
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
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

**Étape A1.3 — Smoke test** — chapitre 2
Entre Trivy et Push, ajoute le smoke test : réseau + Postgres + `docker run excuses:ci` + `curl -f /excuses/random`. `-f` est **obligatoire** (il fait échouer sur 500).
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

**Palier de rattrapage** : tags `s3-ch1-security` (fin A1.2) et `s3-ch2-smoke-test` (fin A1.3) sur le dépôt de référence.

## Partie B — Le Sabotage (sous le capot)

**B1.** Applique `01-test-casse.patch`, pousse, observe le job `test` rouge. Note le test en échec et la ligne fautive. Corrige avec `git apply -R`.

**B2.** Idem avec `02-dependance.patch` : observe le rapport Trivy (CVE, sévérité, version fixée). Corrige.

**B3.** Idem avec `03-secret.patch` : observe gitleaks (`github-pat`). Corrige — et demande-toi : *le secret resterait visible où, même après suppression du fichier ?*

**B4.** Applique `04-piege-qui-passe.patch`, pousse : **tout est vert**, déployé, Discord ✅. Vérifie `https://<APP_URL>/excuses/random` → **500**. Rollback (S2). Ajoute le smoke test (A1.3), re-pousse le patch → le smoke test bloque. Corrige.

**B5.** Réponds dans `REPONSES.md` :
- Le tag `v6` de `docker/build-push-action` a été **déplacé** vers un commit compromis en 2025 : quel risque pour un `uses: …@v6` ? Pourquoi un SHA est-il plus sûr ?
- Faux positif vs faux négatif : donne un exemple de chacun pour Trivy/gitleaks, et dis lequel est le plus dangereux ici.
- Pourquoi tester **l'image** et pas seulement le code source (Trivy sur l'image vs `npm audit` sur le dépôt) ?
- Où placer chaque garde-fou (test unitaire, e2e, lint, Trivy, gitleaks, smoke test) pour une route critique comme `/excuses/random` ?
- Remplis une **fiche d'incident** (modèle dans `sabotage/README.md`) pour le patch 4.

## Pour aller plus loin

- `hadolint` (lint de Dockerfile) et `eslint` en CI — déjà `npm run lint`,Hadolint en `run:` conteneur.
- `gitleaks git` (historique complet) vs `gitleaks dir` (arbre courant) : `fetch-depth: 0` nécessaire pour l'historique.
- `aquasec/trivy fs` pour scanner le dépôt sans image.
- Notifications Slack/Discord par job (`if: failure()` par étape).

## Critères de réussite

- [ ] `security` (gitleaks) bloque un secret, tourne sur PR et push.
- [ ] `image` utilise `login-action` + `build-push-action` épinglés sur SHA, `load: true`, Trivy `--exit-code 1`.
- [ ] Smoke test bloque le patch 4 (curl -f → 500 → job rouge → pas de push/deploy).
- [ ] Les 4 patchs ont été appliqués, observés, annulés ; 4 constats notés.
- [ ] `REPONSES.md` complet (5 questions + fiche d'incident).

## Dépannage

- **`git apply` refuse** : mauvais état de base — assure-toi d'être sur le commit attendu (`git log -1`) et que le patch correspond à `s2-ch5-discord`/`s3-ch1-security`.
- **Trivy ne voit pas la CVE** : la dépendance est-elle dans `dependencies` (pas `devDependencies`) ? L'image runtime fait `npm ci --omit=dev`.
- **Smoke test vert alors que `/random` est cassé** : `curl` sans `-f` avale le 500 — vérifie le flag.
- **`load: true` oublié** : `docker run excuses:ci` → image introuvable.
