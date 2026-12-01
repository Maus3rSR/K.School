---
layout: chapter
transition: slide-left | slide-right
number: 02
duration: 80 min
---

# Le Sabotage

- Appliquer un patch avec `git apply` et lire un pipeline rouge
- Identifier la cause racine d'un échec (test, CVE, secret, runtime)
- Ajouter un smoke test et écrire une fiche d'incident

<!--
Durée (80 min) = slides (≈ 20 min) + 4 sabotages guidés (≈ 45 min) + « À vous » smoke test + fiche (≈ 15 min).
4 patchs réels dans sabotage/ : test cassé, dépendance CVE, secret, piège qui passe.
Le patch 4 est le clou : tout vert, /excuses/random → 500, seul le smoke test (ch2) le bloque.
Échecs provoqués annoncés ; le pipeline reste vert sinon. Pas de QCM (différé) — pause/QCM en fin de deck.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Le stagiaire du vendredi 17h

Vendredi 17h04. Un stagiaire pousse « 4 commits de fin de sprint » sur `main`. Le pipeline se lance. Tu es là pour **lire les dégâts** — et pour ça, tu dois d'abord savoir appliquer proprement ce qu'il a laissé.

<TermCard term="Patch" definition="Fichier texte qui décrit des différences entre deux versions d'un fichier ; `git apply` l'applique, `git apply -R` l'annule" />

Chaque patch touche uniquement `src/` et `package.json` (et `package-lock.json` pour la dépendance) : il s'applique **quel que soit l'état** de ton pipeline — S2 ou S3.

<v-click>

```bash
git apply --check 01-test-casse.patch   # vérifie sans appliquer
git apply 01-test-casse.patch           # applique
git apply -R 01-test-casse.patch        # annule
```

</v-click>

<!--
Le patch est introduit ici avec sa raison d'être : un fichier texte de différences, pas un commit. git apply --check = dry-run.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Les 4 patchs : qui doit les arrêter ?

| Patch | Ce qu'il fait | Garde-fou censé le bloquer |
|---|---|---|
| `01-test-casse` | `votes += 2` au lieu de `+= 1` | job `test` (S2) |
| `02-dependance` | `minimist@1.2.5` → CVE critique | Trivy (S3 ch1) |
| `03-secret` | faux `ghp_…` en dur | gitleaks (S3 ch1) |
| `04-piege-qui-passe` | `RANDOM()` → `RAND()` | **rien avant le smoke test** |

<v-click>

Les patchs 1 à 3 doivent être arrêtés **avant** la mise en ligne. Le patch 4 est le vrai danger : tout est vert, le site est en ligne… et une route entière est cassée.

</v-click>

---
transition: slide-up | slide-down
objective: 1
---

# Patch 1 — le test cassé

`ExcusesService.vote` incrémente les votes de **2** au lieu de 1 :

```diff
-    excuse.votes += 1;
+    excuse.votes += 2;
```

**Prédisez avant de lancer** : quel job va échouer, et quel test exactement ?

<Steps>

1. `git apply 01-test-casse.patch` puis push.
2. Le job `test` passe `lint`/`build`, puis `npm test` → **1 failed, 3 passed**.
3. Le test « incrémente les votes de exactement 1 » attend `votes = 3`, obtient `4`.
4. Le job `test` rouge → `image`/`deploy` jamais lancés → pas de mise en ligne.
5. `git apply -R 01-test-casse.patch` pour revenir.

</Steps>

Le pipeline a fait exactement son travail : un test unitaire a vu le bug **avant** la production.

<!--
Sortie réelle npm test : "Tests: 1 failed, 3 passed, 4 total". Le garde-fou S2 suffit ici.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Patch 2 — la dépendance vulnérable

Le stagiaire a « eu besoin » de `minimist` pour un script de debug et a oublié de le retirer. Il l'a mis dans `dependencies` → il est **installé dans l'image**.

`minimist@1.2.5` porte **CVE-2021-44906** (prototype pollution, **CRITICAL**).

**Prédisez avant de lancer** : quel scan va le voir, et pourquoi pas `npm test` ?

<Steps>

1. `git apply 02-dependance.patch` (touche `package.json` **et** `package-lock.json`) puis push.
2. `npm ci` installe `minimist@1.2.5` — tout compile, tous les tests passent.
3. Trivy scanne l'image → `minimist … CVE-2021-44906 CRITICAL` → `--exit-code 1` → job `image` rouge.
4. Pas de push, pas de déploiement. `git apply -R` pour revenir.

</Steps>

<v-click>

Ni les tests ni le lint ne « exécutent » la vulnérabilité : seul un **scan de l'image** la voit. C'est le rôle de Trivy.

</v-click>

---
transition: slide-up | slide-down
objective: 2
---

# Patch 3 — le secret en dur

Le stagiaire a ajouté un client GitHub avec un token **en dur** :

```ts
export const GITHUB_TOKEN = 'ghp_…36 caractères…';
```

Un `ghp_…` ressemble à un vrai Personal Access Token — mais c'est un **faux**, invalide partout. Gitleaks le détecte quand même : il matche le **motif**, pas la validité.

**Prédisez avant de lancer** : à quel moment le secret est-il visible, et pourquoi le supprimer du fichier ne suffit pas ?

<Steps>

1. `git apply 03-secret.patch` puis push.
2. Le job `security` (gitleaks) tourne en parallèle de `test` → `github-pat` détecté → job rouge.
3. `image` a `needs: [test, security]` → jamais lancé → pas de mise en ligne.
4. Même si on supprime le fichier plus tard, le secret **reste dans l'historique git** → il faut le compromis et le révoquer.

</Steps>

<!--
gitleaks réel : RuleID github-pat, "leaks found: 1". Le mot «  » est une coquille à corriger — le sens : le secret reste dans l'historique.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Patch 4 — le piège qui passe

Le plus vicieux : `findRandom` utilise `RANDOM()` (Postgres). Le stagiaire, habitué à MySQL, a écrit `RAND()` — qui **n'existe pas** sous Postgres.

```diff
-      .orderBy('RANDOM()')
+      .orderBy('RAND()')
```

Or **aucun test ne couvre `/excuses/random`** : ni le test unitaire (repository mocké), ni l'e2e (qui teste `/health`, `/excuses`, `/vote`).

**Prédisez avant de lancer** : est-ce que le pipeline de fin de S3 ch1 va le bloquer ?

<Steps>

1. `git apply 04-piege-qui-passe.patch` puis push.
2. `test` vert, `security` vert, build OK, Trivy propre, gitleaks propre.
3. `image` → push → `deploy` → Discord ✅. **Tout est vert, le site est en ligne.**
4. `curl /excuses/random` → **500** : `QueryFailedError: function rand() does not exist`.

</Steps>

<v-click>

C'est le scénario le plus dangereux : **un pipeline vert ne prouve pas que l'application marche**. Il prouve qu'elle compile et passe ses tests — pas qu'elle répond en production.

</v-click>

---
transition: slide-up | slide-down
objective: 2
---

# /excuses/random → 500, en vrai

```text
$ curl -s -o /dev/null -w "%{http_code}" localhost:3210/excuses/random
500
$ curl -s localhost:3210/health
{"status":"ok"}

# log applicatif :
QueryFailedError: function rand() does not exist
    at async ExcusesController.findRandom …
```

- `/health` répond : l'app **tourne**, la base est joignable.
- Seule la route `/excuses/random` plante : la requête SQL générée est invalide.
- Aucun test ne l'avait exercée → **faux négatif** des garde-fous existants.

<v-click>

Le rollback (S2) permet de revenir à la version précédente. Mais il faut d'abord **détecter** le problème — et c'est là qu'intervient le smoke test.

</v-click>

---
transition: slide-up | slide-down
objective: 3
---

# Le smoke test : allumer et demander

<TermCard term="Smoke test" translation="(Test de fumée)" definition="Vérification minimale qu'un déploiement « allume » et répond réellement, avant de le considérer comme bon" />

Après `load: true`, on a l'image **en local** sur le runner. On la lance avec un Postgres de service et on frappe une route :

```yaml
- name: Smoke test
  run: |
    docker network create smoke
    docker run -d --name pg --network smoke -e POSTGRES_PASSWORD=postgres \
      -e POSTGRES_DB=excuses postgres:16-alpine
    docker run -d --name app --network smoke -p 3000:3000 \
      -e DATABASE_URL=postgres://postgres:postgres@pg:5432/excuses excuses:ci
    # attente /health, puis :
    curl -f localhost:3000/excuses/random
```

- `curl -f` : **échoue sur un code ≥ 400** → le 500 devient une erreur → job rouge.
- Le smoke test s'exécute **avant le push** → une image cassée n'atteint jamais le registre.

<!--
Le smoke test est la réponse au patch 4 : il exerce réellement /excuses/random sur l'image buildée, ce qu'aucun test unitaire/e2e ne faisait.
-->

---
transition: slide-up | slide-down
objective: 3
---

# Smoke test vs tests : ce qui change

| | Tests (S2) | Smoke test (S3) |
|---|---|---|
| Quoi | fonctions unitaires + e2e sur le code | l'**image** lancée pour de vrai |
| Base | Postgres service du runner | Postgres dans un réseau Docker dédié |
| Couvre | la logique testée | le **chemin réel** : boot, migrations, route |
| `/excuses/random` | non couvert | **couvert** (`curl -f`) |

<v-click>

Le smoke test ne remplace pas les tests : il vérifie que **l'image déployée répond**, pas que le code est correct. C'est le dernier filet avant la production.

</v-click>

---
transition: slide-up | slide-down
objective: 3
---

# À vous : ajouter le smoke test

Entre l'étape Trivy et le `docker push` de ton job `image`, ajoute le smoke test :

- un réseau Docker `smoke` ;
- un Postgres `postgres:16-alpine` dessus (attends `pg_isready`) ;
- ton image `excuses:ci` avec `DATABASE_URL` pointant sur `pg` ;
- `curl -f localhost:3000/excuses/random` (le `-f` est **obligatoire**).

<Exercise
  title="Excuses-as-a-Service — smoke test"
  duration="15 min" level="guidé"
  :criteria="[
    'Un réseau Docker et un Postgres de service sont créés pour le smoke test',
    'L’image `excuses:ci` est lancée avec DATABASE_URL vers ce Postgres',
    '`curl -f` est utilisé sur `/excuses/random` (échoue sur 500)',
    'Le smoke test est placé entre Trivy et le push',
    'Le pipeline reste vert sur main'
  ]"
  :hints="[
    'Sans `-f`, curl affiche le corps du 500 mais sort en succès — le job resterait vert. C’est le piège classique.',
    'La boucle d’attente (`pg_isready`, puis `curl /health`) évite de frapper l’app avant qu’elle ait booté et migré.',
    'Le nom `pg` sur le réseau `smoke` remplace `localhost` : l’app joint la base par son nom de conteneur.'
  ]">

**Où reprendre** : ouvrez `exercices/automation/03-security/README.md`, section « Étape A1.3 — Smoke test ». Point de départ : le job `image` migré sur les actions avec Trivy (étape A1.2), pipeline vert ; en cas de blocage, tag `s3-ch1-security` de la branche `reference`.

**Point de contrôle** : pipeline vert sur `main` avec le smoke test entre Trivy et le push.

</Exercise>

<!--
Pratique : squelette dans l'exercice. Le point clé = curl -f et l'ordre avant push.
-->

---
transition: slide-up | slide-down
objective: 3
---

# La fiche d'incident : apprendre du sabotage

Un pipeline rouge ne suffit pas : il faut **comprendre** et **capitaliser**. D'où la fiche d'incident.

<TermCard term="Fiche d'incident" definition="Document qui trace un problème : symptôme, cause racine, garde-fou manquant, correctif et action préventive" />

```markdown
# Fiche d'incident — <titre>
- **Symptôme** : (code HTTP, message, capture)
- **Job(s) en échec** :
- **Cause racine** : (fichier + ligne, pas « le pipeline est cassé »)
- **Garde-fou qui aurait dû l'attraper** :
- **Pourquoi il est passé** : (couverture, faux négatif…)
- **Correctif** :
- **Action préventive** :
```

Pour le **patch 4**, la cause racine est `RAND()` vs `RANDOM()` ; le garde-fou manquant est un test sur `/excuses/random` ; l'action préventive est le smoke test + un e2e sur cette route.

---
transition: slide-up | slide-down
objective: 3
---

# Bilan : trois leçons du sabotage

1. **Un pipeline vert n'est pas une application qui marche.** Il prouve compilation + tests, pas le comportement réel → d'où le smoke test.
2. **Chaque garde-fou a un angle mort.** Tests unitaires (logique mockée), e2e (routes couvertes), Trivy (dépendances), gitleaks (secrets), smoke test (réponse réelle). Aucun ne suffit seul.
3. **Lire un rouge, c'est une compétence.** `git apply`, remonter à la ligne, distinguer cause et symptôme, écrire la fiche — c'est le vrai travail du DevOps.

<v-click>

**Pause / QCM** : le QCM de fin de séance est différé — on le fera à la prochaine session. En attendant, posez vos questions sur ce qui n'est pas clair.

</v-click>

<!--
QCM différé par l'utilisateur : mentionné en fin de deck comme demandé. Le bilan Discord est skippable si débordement (voir LIVECODING).
-->
