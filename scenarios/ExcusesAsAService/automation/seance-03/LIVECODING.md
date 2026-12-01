# LIVECODING — Séance 3 « Inspection continue, Sabotage et QCM »

## Avant la séance

- [ ] Le pipeline S2 (`s2-ch5-discord`) tourne sur `main` et les PR : secrets `RENDER_DEPLOY_HOOK`, `DISCORD_WEBHOOK_URL`, variable `APP_URL` en place.
- [ ] `ghcr.io` accessible, `docker/login-action`/`docker/build-push-action` épinglés sur les SHA des solutions (commentaires de version en place).
- [ ] Les 4 `.patch` de `sabotage/` sont sur la branche `sabotage` du dépôt (URLs `raw` prêtes pour les consignes — **à vérifier au test à blanc**, branche pas encore publiée).
- [ ] `git` local à jour sur `main` ; `git apply` disponible.
- [ ] Pré-tirer `aquasec/trivy:0.58.2`, `zricethezav/gitleaks:v8.24.3`, `postgres:16-alpine` (les runners les tirent aussi, mais le formateur en a besoin pour les démos).

> **Budget** : 55 + 80 = 135 min sur 140. La marge interne de 5 min absorbe les lenteurs de pipeline. **Le bilan Discord final est le premier élément à sauter** si on déborde (noter le bilan en 30 s ou reporter à la séance suivante).

## Table moment ↔ chapitre ↔ tag

| Moment | Chapitre | Tag / artefact |
|---|---|---|
| Intro « le pipeline est vert… mais est-il sûr ? » | ch1 | — |
| Trivy sur l'image (démo) | ch1 | `aquasec/trivy` en conteneur |
| « À vous » : job gitleaks | ch1 | squelette `security` |
| De la commande à l'action (login-action) | ch1 | SHA épinglé |
| « À vous » : build-push-action + Trivy | ch1 | `load: true` |
| LeSabotage — patch 1 test cassé | ch2 | `01-test-casse.patch` |
| patch 2 dépendance CVE | ch2 | `02-dependance.patch` |
| patch 3 secret en dur | ch2 | `03-secret.patch` |
| patch 4 piège qui passe | ch2 | `04-piege-qui-passe.patch` |
| « À vous » : smoke test | ch2 | `curl -f /excuses/random` |
| Rollback + fiche d'incident | ch2 | `s3-ch2-smoke-test` |
| Pause / QCM (différé) | fin | — |

## Déroulé des démos flash

### ch1 — sécurité

1. **Trivy sur l'image (slides)** : `docker run aquasec/trivy image <image>` sur une image contenant une vieille dépendance → table CVE. Insister : Trivy lit `package.json`/`node_modules` **dans l'image**, pas le code source.
2. **« À vous » gitleaks** : l'étudiant ajoute le job `security` (gitleaks en conteneur). Démo : `gitleaks dir` sur le dépôt → propre. Puis montrer ce que ça donne **avec** un secret (patch 3 plus tard, ou un faux token jetable).
3. **login-action (slides)** : remplacer `echo $TOKEN | docker login` par `docker/login-action@<sha>` — montrer le `with:` registry/username/password.
4. **build-push-action (pratique)** : remplacer `docker build`+`push` par l'action `load: true`. **Point clé à expliquer** : `load: true` charge l'image dans le runner sans la pousser → Trivy et le futur smoke test peuvent la lancer. Le `docker push` reste manuel **à la fin**, après inspection — c'est voulu (portail d'inspection avant publication).

### ch2 — sabotage

5. **`git apply`** : un patch = un fichier texte de différences. `git apply --check` vérifie sans appliquer, `git apply` applique, `git apply -R` annule. Montrer sur `01-test-casse.patch`.
6. **Piège 1** : appliquer → push → job `test` rouge (vote ×2). Lire le log, remonter à `excuses.service.ts`. **Correction** : `git apply -R`.
7. **Piège 2** : appliquer → push → Trivy rouge (minimist CVE-2021-44906 CRITICAL). Expliquer : la dépendance est dans `dependencies` → installée dans l'image runtime → scannée.
8. **Piège 3** : appliquer → push → gitleaks rouge (`github-pat`). Expliquer : le secret est commité → visible dans l'historique même après suppression du fichier.
9. **Piège 4 (le clou)** : appliquer → push → **tout est vert**, deploy OK, Discord ✅. Puis `curl /excuses/random` → **500** (`function rand() does not exist`). Rollback (S2) + leçon : les tests unitaires/e2e ne couvrent pas `/random`.
10. **Smoke test** : ajouter le job/étape `docker run` + `curl -f`. Re-pousser le patch 4 → smoke test rouge → push bloqué. Montrer que `curl -f` échoue sur 500.
11. **Fiche d'incident** : remplir le modèle pour le patch 4 (ou un au choix).

## Erreurs à provoquer (annonces)

- Lancer Trivy **sans** `--exit-code 1` → rapport affiché mais job vert (faux sentiment de sécurité).
- `git apply` sur le mauvais état → `error: patch failed` (d'où le `--check` et l'application sur les deux tags).
- Smoke test avec `curl` sans `-f` → 500 silencieux, faux vert.
- Oublier `load: true` → `docker run excuses:ci` → "Unable to find image" (l'action ne charge pas sans ce flag).

## Points « à vérifier au test à blanc »

- URLs `raw` de la branche `sabotage` (pas encore publiée).
- Temps réel des runs avec Trivy/gitleaks ajoutés (DB de vulnérabilités à télécharger côté runner ~30-60 s).
- `docker/login-action`/`build-push-action` sur SHA : premier run réel à observer (annotations éventuelles).
- Le smoke test complet (réseau `smoke`, attente pg_isready, migrations au boot) sur runner GitHub.
- Bilan Discord : à sauter si débordement.
