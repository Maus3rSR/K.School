# Fil à suivre — Séance 2 : « Le pipeline de bout en bout »

Guide du formateur. Ordre calé sur les slides de `courses/Automation/slides-pipeline.md` (5 chapitres, un cycle « théorie courte → démo flash → pratique longue » chacun). **Aucun code n'est retapé** : on part de l'état du tag `reference` du dépôt de l'étudiant (ou d'un dépôt de démo), on provoque les erreurs en direct, on montre les résultats dans l'interface GitHub.

**Node n'est PAS installé chez les étudiants** : tout se passe sur GitHub (éditeur web ou git pour pousser les YAML). Les workflows montrés ici sont ceux de la branche `reference` du dépôt public `IUT-Metz-Kevin/Excuses-as-A-Service` (un tag par chapitre, cumulatif).

## Moment ↔ chapitre ↔ tag

| Moment | Chapitre | Tag `reference` |
|---|---|---|
| 1.1 Workflow minimal `on: push` + `run: echo` → run visible dans l'onglet Actions | 1 — Anatomie d'un workflow | `s2-ch1-workflow` |
| 1.2 `pull_request` : ouvrir une PR → le workflow de la PR se déclenche ; logs + annotations | 1 | `s2-ch1-workflow` |
| 2.1 Job `test` : `npm ci` → `lint` → `build` → `test` → `test:e2e` avec service Postgres → run vert | 2 — CI : tester à chaque PR | `s2-ch2-ci` |
| 2.2 Échec provoqué : `DATABASE_URL` fausse → e2e rouge → croix sur la PR ; puis protection de branche (checks obligatoires) | 2 | `s2-ch2-ci` |
| 3.1 Job `image` : `docker login` GITHUB_TOKEN + `permissions: packages: write`, build `--build-arg GIT_SHA`, push `sha-…` → paquet GHCR | 3 — Construire et publier | `s2-ch3-image-ci` |
| 3.2 Tag `latest` vs `sha-…` : montrer que `latest` bouge, `sha-` est immuable (retour arrière) | 3 | `s2-ch3-image-ci` |
| 4.1 Job `deploy` : `curl` deploy hook + `imgURL` URL-encodé → Render déploie ; `/version` attendu avec réessais | 4 — CD : déployer sur Render | `s2-ch4-cd` |
| 4.2 Retour arrière : repointer `imgURL` sur un ancien `sha-…` (deploy hook rejoué à la main) | 4 | `s2-ch4-cd` |
| 5.1 Job `notify` : webhook Discord, message de succès (`if: needs.deploy.result`) puis échec provoqué (`failure`) | 5 — Prévenir l'équipe | `s2-ch5-discord` |

## Avant la séance

- [ ] Dépôt de démo : `main` + `reference` à jour avec les tags `s2-ch1-workflow` → `s2-ch5-discord` (republier via `publish.sh` si besoin)
- [ ] Compte GitHub de démo avec un PAT `write:packages` (pour reproduire le push manuel si besoin) et un dépôt de test avec le workflow final
- [ ] **Secrets prêts sur le dépôt de démo** : `RENDER_DEPLOY_HOOK` (depuis le service Render « Existing image » de la S1), `DISCORD_WEBHOOK_URL` (webhook du canal promo de test), variable `APP_URL` = URL publique du service
- [ ] Le service Render de démo déployé et `/version` qui répond ; une image `sha-…` déjà dans GHCR pour le retour arrière
- [ ] Terminal propre ; onglets ouverts : dépôt GitHub (Actions), Render, Discord, doc Render deploy-hooks
- [ ] **Piège à ne pas divulguer** : `/excuses/random` n'est couvert par aucun test — c'est le piège 4 du Sabotage (S3)

---

## Chapitre 1 — Anatomie d'un workflow (≈ 4 min)

**État de départ** : dépôt de démo sur `main` (état `s1-ch5-manual-release` = fin de S1). **Pas de Node** : tout se passe sur github.com.

### 1.1 Le workflow minimal (≈ 2 min)

```yaml
# .github/workflows/ci.yml — version « hello » de la slide
name: ci
on: push
jobs:
  hello:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Hello depuis GitHub Actions"
```

Pousser ce fichier sur une branche → onglet **Actions** → le run apparaît → ouvrir → voir le job `hello`, l'étape, les logs. Annoncer les 4 notions : **workflow** (le fichier YAML), **job** (un bloc de travail), **step** (une commande dans le job), **runner** (la machine Ubuntu louée par GitHub).

### 1.2 `pull_request` + les actions (≈ 2 min)

```bash
git checkout -b essai-ci
# déposer le ci.yml de l'état s2-ch1-workflow (checkout + setup-node + node --version)
git push -u origin essai-ci
# ouvrir la PR sur github.com → le workflow de la PR se déclenche
git checkout main && git branch -D essai-ci && git push origin --delete essai-ci
```

Montrer : la PR déclenche le workflow **ajouté dans la PR elle-même** ; les logs affichent la version de Node (24.x) ; `uses: actions/checkout` / `actions/setup-node` = des **actions** (des morceaux de workflow réutilisables — on n'écrit que `actions/checkout` et `actions/setup-node` cette séance). Erreur à provoquer : casser l'indentation du YAML → run en échec immédiat avec annotation « Invalid workflow file ».

---

## Chapitre 2 — CI : tester à chaque PR (≈ 5 min)

**État de départ** : `git checkout s2-ch2-ci` — le `test` job complet est en place.

### 2.1 Le job `test` vert (≈ 2 min)

```bash
git checkout s2-ch2-ci
# pousser la branche de test + ouvrir une PR → Actions → job test
```

Parcourir les logs : `npm ci` (le runner a Node 24 via setup-node — **c'est le runner qui a Node, pas le poste**), `lint`, `build`, `test` (4 unitaires), `test:e2e` (5 e2e contre le **service Postgres**). Montrer le bloc `services:` : un conteneur `postgres:16-alpine` jetable, joint par `localhost:5432`, `DATABASE_URL` en `env:` du job.

### 2.2 L'échec provoqué + protection de branche (≈ 3 min)

```bash
# modifier DATABASE_URL dans le workflow (mauvais mot de passe) → pousser → PR → job test ROUGE
# montrer le croix sur la PR + le job en échec dans Actions → remettre la bonne valeur
```

Puis **Settings → Branches → Add branch ruleset** (ou « Add rule ») sur `main` : cocher **Require status checks to pass** → sélectionner les checks du job `test` → Save. Montrer qu'une PR avec un check en échec ne peut plus être fusionnée.

---

## Chapitre 3 — Construire et publier depuis la CI (≈ 4 min)

**État de départ** : `git checkout s2-ch3-image-ci`.

### 3.1 Le job `image` (≈ 2 min)

```bash
git checkout s2-ch3-image-ci
# merger la PR précédente (s2-ch2) puis pousser s2-ch3 sur main → run complet
```

Montrer : `needs: test` (le job image n'attend que si les tests passent), `if: github.event_name == 'push'` (pas d'image sur les PR), `permissions: packages: write`, `secrets.GITHUB_TOKEN` pour `docker login`, `docker build --build-arg GIT_SHA`, `docker push ghcr.io/<owner>/excuses-as-a-service:sha-…`. Ouvrir GHCR : le nouveau tag `sha-…` est là. Vérifier `/version` : le `commit` = le sha du commit.

### 3.2 `latest` vs `sha-…` (≈ 2 min)

Montrer la différence : `latest` est une **étiquette mobile** (chaque build l'écrase — impossible de savoir quelle image tourne), `sha-…` est **figée** (une image = un commit, retour arrière = repointer sur un ancien tag). C'est pour ça que le deploy hook de la S2 épinglera `imgURL` sur `sha-…`.

---

## Chapitre 4 — CD : déployer sur Render (≈ 5 min)

**État de départ** : `git checkout s2-ch4-cd` ; secrets `RENDER_DEPLOY_HOOK` + variable `APP_URL` déjà créés (ou les créer en direct : Settings → Secrets and variables → Actions).

### 4.1 Le job `deploy` (≈ 2 min)

```bash
git checkout s2-ch4-cd
# pousser un commit sur main → test → image → deploy
```

Montrer le `curl` du deploy hook : `…&imgURL=ghcr.io%2F…%2Fexcuses-as-a-service%3Asha-…` — **imgURL URL-encodé** (doc Render). Puis la boucle d'attente : `curl $APP_URL/version` en réessai jusqu'à voir le bon sha (~1-3 min, réveil Render gratuit). Le message Discord n'existe pas encore — c'est le ch5.

### 4.2 Le retour arrière (≈ 2 min)

```bash
# rejouer le deploy hook À LA MAIN avec l'imgURL d'un ANCIEN sha-…
curl -X POST "$RENDER_DEPLOY_HOOK&imgURL=ghcr.io%2F<owner>%2Fexcuses-as-a-service%3Asha-<ancien>"
# /version affiche l'ancien sha → la prod est revenue en arrière
```

C'est le geste du « vendredi 17h » de la S2, fait à la main — en S3 il sera outillé.

### 4.3 Secrets et variables (≈ 1 min)

Rappeler : `RENDER_DEPLOY_HOOK` = **secret** (jamais visible, `${{ secrets.* }}`), `APP_URL` = **variable** (`${{ vars.* }}`, non secrète). Si le hook fuit → Render → Settings → Deploy Hook → **Regenerate**.

---

## Chapitre 5 — Prévenir l'équipe (≈ 3 min)

**État de départ** : `git checkout s2-ch5-discord` ; secret `DISCORD_WEBHOOK_URL` créé (Discord → Paramètres du salon → Intégrations → Webhooks → copier l'URL).

### 5.1 Le job `notify` (≈ 2 min)

```bash
git checkout s2-ch5-discord
# pousser sur main → test → image → deploy → notify → message ✅ dans Discord
# puis provoquer un échec (casser un run: ou DATABASE_URL) → message ❌ avec le lien du run
```

Montrer les deux `if:` : `needs.deploy.result == 'success'` → message de déploiement ; `needs.*.result == 'failure'` → message d'échec avec l'URL du run. `if: always()` sur le job : il tourne même quand un need a échoué. Le canal Discord de la promo devient le **tableau des déploiements**.

### 5.2 Bilan de la séance (≈ 1 min)

La chaîne complète en une phrase : **push sur main → tests → image `sha-…` → deploy Render → message Discord**, sans qu'aucune main ne touche quoi que ce soit. Transition vers la S3 : « et si le code qui passe les tests casse quand même la prod ? »

---

## Notes pour la fin de séance

- Si un run GitHub est lent (> 5 min), c'est normal : `npm ci` + build + e2e + image Docker + deploy + attente Render. Annoncer les temps dès le départ.
- Les étudiants qui n'ont pas fini A4-A5 : le pipeline S2 est complet à `s2-ch5-discord` — le diff entre tags montre ce qui manque.
- Piège classique : `imgURL` non URL-encodé → Render répond 400 ; secret `RENDER_DEPLOY_HOOK` régénéré → l'ancien dans GitHub ne marche plus.
- Ne pas montrer le webhook Discord en clair : il permet de poster dans le salon — `${{ secrets.* }}` seulement.
