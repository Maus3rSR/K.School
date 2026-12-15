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
Durée (80 min) = slides (≈ 10 min) + patchs 1 à 3 (≈ 30 min) + patch 4 et retour arrière (≈ 15 min) + smoke test (≈ 15 min) + fiche (≈ 10 min).
4 patchs réels dans sabotage/ : les étudiants les appliquent eux-mêmes, aucune slide ne donne le résultat.
Le patch 4 est le clou : tout vert, une route en 500, seul le smoke test le bloque.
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

# Les 4 commits du stagiaire : qui doit les arrêter ?

| Patch | Message de commit du stagiaire | Garde-fou qui l'arrêtera ? |
|---|---|---|
| `01-test-casse` | « fix: compteur de votes » | ? |
| `02-dependance` | « chore: outil de debug » | ? |
| `03-secret` | « feat: client GitHub » | ? |
| `04-piege-qui-passe` | « refactor: tirage aléatoire » | ? |

**Prédisez avant de lancer** : pour chaque patch, notez dans `REPONSES.md` le job qui va échouer (`test`, `security`, `image`… ou aucun) et la raison. Vous vérifierez vos prédictions sur le pipeline.

<!--
Pas de réponse sur la slide : les étudiants découvrent chaque garde-fou en appliquant le patch. Corrigé formateur : sabotage/README.md (scénario).
-->

---
transition: slide-up | slide-down
objective: 2
---

# À vous : les patchs 1 à 3

Pour chaque patch, sur une branche dédiée :

1. `git apply --check`, puis `git apply` ;
2. commit, push, ouvrez une PR et regardez le pipeline ;
3. trouvez le **job rouge**, puis la **ligne** du log qui explique l'échec ;
4. remontez au fichier et à la ligne fautive dans le code ;
5. revenez en arrière avec `git apply -R` et vérifiez que tout redevient vert.

<Exercise
  title="Excuses-as-a-Service — patchs 1 à 3"
  duration="30 min" level="guidé"
  :criteria="[
    'Chaque patch a été appliqué, poussé, puis annulé',
    'Pour chaque patch : le job en échec et la ligne de log qui l’explique sont notés',
    'Chaque prédiction de la slide précédente est confirmée ou corrigée',
    'Le pipeline redevient vert après chaque `git apply -R`'
  ]"
  :hints="[
    'Dans l’onglet Actions, cliquez sur le job rouge puis dépliez l’étape en échec : la cause est rarement sur la dernière ligne.',
    'Un patch qui touche `package.json` passe tous les tests : cherchez le garde-fou qui lit ce qui est installé dans l’image.',
    'Pour un secret, demandez-vous où il reste visible une fois le fichier supprimé.'
  ]">

**Où reprendre** : ouvrez `exercices/automation/03-security/README.md`, section « Étape A2.1 — Patchs 1 à 3 ». Point de départ : pipeline de l'étape A1.2, vert ; en cas de blocage, tag `s3-ch1-security` de la branche `reference`.

**Point de contrôle** : trois constats notés dans `REPONSES.md`, pipeline vert sur `main`.

</Exercise>

---
transition: slide-up | slide-down
objective: 2
---

# À vous : le patch 4

Même démarche avec `04-piege-qui-passe.patch`, mais cette fois **mergez la PR** sur `main` si le pipeline est vert.

**Prédisez avant de lancer** : le pipeline va-t-il bloquer ce patch ? Et si le site est mis en ligne, toutes les routes répondent-elles ?

<Exercise
  title="Excuses-as-a-Service — le piège qui passe"
  duration="15 min" level="guidé"
  :criteria="[
    'Le patch 4 est appliqué et mergé sur `main`',
    'Les routes `/health`, `/excuses` et `/excuses/random` du site en ligne ont été appelées',
    'La route cassée, son code HTTP et le message du log Render sont notés',
    'Un retour arrière (S2) remet le site en état'
  ]"
  :hints="[
    'Un pipeline vert prouve que le code compile et passe ses tests : regardez quelles routes les tests appellent vraiment.',
    'Le log de l’application est dans Render, onglet Logs.',
    'Retour arrière : redéclenchez le deploy hook avec l’`imgURL` du `sha-…` précédent.'
  ]">

**Où reprendre** : section « Étape A2.2 — Le patch 4 » du README.

**Point de contrôle** : la route cassée est identifiée et le site en ligne refonctionne après le retour arrière.

</Exercise>

<!--
Ne pas annoncer la route cassée : les étudiants doivent la trouver en appelant les routes du site en ligne. Le patch reste appliqué sur main jusqu'à l'ajout du smoke test.
-->

---
transition: slide-up | slide-down
objective: 3
---

# Le smoke test : allumer et demander

<TermCard term="Smoke test" translation="(Test de fumée)" definition="Vérification minimale qu'un déploiement « allume » et répond réellement, avant de le considérer comme bon" />

Le patch 4 est passé parce qu'aucun garde-fou n'a **lancé l'image** pour l'interroger. Grâce à `load: true`, l'image construite est disponible **en local** sur le runner : on la démarre avec un Postgres à côté, puis on appelle une route.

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

# Tests ou smoke test : qu'est-ce qui change ?

| | Tests (S2) | Smoke test (S3) |
|---|---|---|
| **Ce qui est vérifié** | le code source : fonctions (unitaires) et routes (e2e) | l'image construite, démarrée comme en production |
| **Base de données** | conteneur de service Postgres du job `test` | conteneur Postgres sur un réseau Docker dédié |
| **Ce qui est couvert** | uniquement les cas écrits dans les tests | le démarrage réel : lancement, migrations, réponse d'une route |
| **`/excuses/random`** | appelée par aucun test | appelée par `curl -f` |

<v-click>

Le smoke test ne remplace pas les tests : il vérifie que **l'image démarre et répond**, pas que le code est juste. C'est le dernier filet avant la production.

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
    'Avec le patch 4 encore présent, le smoke test est rouge et rien n’est poussé ni déployé',
    'Après `git apply -R` du patch 4, le pipeline redevient vert sur main'
  ]"
  :hints="[
    'Sans `-f`, curl affiche le corps du 500 mais sort en succès — le job resterait vert. C’est le piège classique.',
    'La boucle d’attente (`pg_isready`, puis `curl /health`) évite de frapper l’app avant qu’elle ait booté et migré.',
    'Le nom `pg` sur le réseau `smoke` remplace `localhost` : l’app joint la base par son nom de conteneur.'
  ]">

**Où reprendre** : ouvrez `exercices/automation/03-security/README.md`, section « Étape A2.3 — Smoke test ». Point de départ : `main` avec le patch 4 appliqué (étape A2.2) ; en cas de blocage, tag `s3-ch1-security` de la branche `reference`.

**Point de contrôle** : smoke test rouge tant que le patch 4 est là, puis pipeline vert sur `main` une fois le patch annulé.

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

**À vous (10 min)** : remplissez la fiche du **patch 4** dans `REPONSES.md` à partir de vos constats (README, « Étape A2.4 »). La cause racine se trouve dans le diff du patch : nommez le fichier, la ligne et la raison de l'échec.

---
transition: slide-up | slide-down
objective: 3
---

# Bilan : trois leçons du sabotage

1. **Un pipeline vert n'est pas une application qui marche.** Il prouve compilation + tests, pas le comportement réel → d'où le smoke test.
2. **Chaque garde-fou a un angle mort.** Tests unitaires (logique mockée), e2e (routes couvertes), Trivy (dépendances), gitleaks (secrets), smoke test (réponse réelle). Aucun ne suffit seul.
3. **Lire un rouge, c'est une compétence.** `git apply`, remonter à la ligne, distinguer cause et symptôme, écrire la fiche — c'est le vrai travail du DevOps.
