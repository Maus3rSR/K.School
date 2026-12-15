# LIVECODING — Séance 3 « Inspection continue, Sabotage et QCM »

## Avant la séance

- [ ] Le pipeline S2 (`s2-ch5-discord`) tourne sur `main` et les PR : secrets `RENDER_DEPLOY_HOOK`, `DISCORD_WEBHOOK_URL`, variable `APP_URL` en place.
- [ ] `ghcr.io` accessible, `docker/login-action`/`docker/build-push-action` épinglés sur les SHA des solutions (commentaires de version en place).
- [ ] Les 4 `.patch` de `sabotage/` sont sur la branche `sabotage` du dépôt (publiée le 14/12, URLs `raw` vérifiées).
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
| « À vous » : patchs 1 à 3 (pratique) | ch2 | `01` à `03-….patch` |
| « À vous » : patch 4 (pratique) | ch2 | `04-piege-qui-passe.patch` |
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

5. **`git apply`** : un patch = un fichier texte de différences. `git apply --check` vérifie sans appliquer, `git apply` applique, `git apply -R` annule. Montrer uniquement `git apply --check` sur `01-test-casse.patch` (sans pousser).
6. **Patchs 1 à 3 (pratique étudiante, pas de démo)** : les étudiants prédisent, appliquent, poussent et lisent le pipeline eux-mêmes. Le formateur circule et ne donne pas le garde-fou concerné ; corrigé dans « Corrigé du Sabotage » ci-dessous (`sabotage/README.md` est publié sur la branche `sabotage` : il ne contient pas les réponses).
7. **Patch 4 (pratique étudiante)** : ne pas annoncer la route cassée. Les étudiants mergent, constatent que tout est vert, appellent les routes du site et trouvent le 500 sur `/excuses/random` (`function rand() does not exist` dans les logs Render), puis font le retour arrière (S2).
8. **Smoke test (slides puis pratique)** : présenter `docker run` + `curl -f` seulement **après** que les étudiants ont trouvé le 500. Pratique : avec le patch 4 encore sur `main`, le smoke test doit être rouge ; `git apply -R` → vert.
9. **Fiche d'incident** : les étudiants remplissent la fiche du patch 4 à partir de leurs constats.

## Corrigé du Sabotage (formateur uniquement)

| Patch | Ce qu'il fait | Ce qui est censé le bloquer |
|---|---|---|
| `01-test-casse.patch` | `votes += 2` au lieu de `+= 1` dans `ExcusesService.vote` | le job `test` (S2) — le test unitaire « exactement 1 » échoue |
| `02-dependance.patch` | ajoute `minimist@1.2.5` (CVE-2021-44906, CRITICAL) dans `dependencies` + lock | le scan Trivy de l'image (S3 ch1) |
| `03-secret.patch` | ajoute `src/integrations/github.ts` avec un faux `ghp_…` en dur | gitleaks (S3 ch1) |
| `04-piege-qui-passe.patch` | `RANDOM()` → `RAND()` dans `findRandom` (inexistant sous Postgres) | **rien** avant le smoke test — il passe test+lint+build+Trivy+gitleaks, déploie, puis `/excuses/random` renvoie 500. Le smoke test (S3 ch2) le bloque. |

Les patchs 1 à 3 doivent être arrêtés **avant** la mise en ligne. Le patch 4 est le vrai danger : tout est vert, le site est en ligne, et une route entière est cassée.

## Erreurs à provoquer (annonces)

- Lancer Trivy **sans** `--exit-code 1` → rapport affiché mais job vert (faux sentiment de sécurité).
- `git apply` sur le mauvais état → `error: patch failed` (d'où le `--check` et l'application sur les deux tags).
- Smoke test avec `curl` sans `-f` → 500 silencieux, faux vert.
- Oublier `load: true` → `docker run excuses:ci` → "Unable to find image" (l'action ne charge pas sans ce flag).

## Points « à vérifier au test à blanc »

- Temps réel des runs avec Trivy/gitleaks ajoutés (DB de vulnérabilités à télécharger côté runner ~30-60 s).
- `docker/login-action`/`build-push-action` sur SHA : premier run réel à observer (annotations éventuelles).
- Le smoke test complet (réseau `smoke`, attente pg_isready, migrations au boot) sur runner GitHub.
- Bilan Discord : à sauter si débordement.
