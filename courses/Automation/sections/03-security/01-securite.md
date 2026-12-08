---
layout: chapter
transition: slide-left | slide-right
number: 01
duration: 55 min
---

# La sécurité dans le pipeline

- Expliquer ce qu'est une vulnérabilité (CVE) et pourquoi la supply chain compte
- Scanner l'image avec Trivy et le dépôt avec gitleaks
- Épingler les actions sur un SHA et utiliser `login-action` / `build-push-action`

<!--
Durée (55 min) = slides (≈ 20 min) + « À vous » gitleaks (≈ 15 min) + « À vous » actions (≈ 20 min).
Trivy est montré en slides (sur l'image) ; gitleaks est pratiqué (sur le dépôt) — diversité des étapes.
login-action est montré en slides ; build-push-action est pratiqué — diversité des étapes.
Le push reste manuel à la fin : load:true permet d'inspecter avant publication (le smoke test arrive au ch2).
3 notions nouvelles : scan de sécurité, actions marketplace + pinning SHA, image smoke test (annoncé ch2).
-->

---
transition: slide-up | slide-down
objective: 1
---

# Le pipeline est vert… mais est-il sûr ?

<TermCard term="Supply chain" translation="(Chaîne d'approvisionnement)" definition="L'ensemble des dépendances, outils et actions dont dépend ton application — et qui peuvent tous être compromis" />

Un pipeline vert prouve que le code **compile et passe les tests**. Il ne prouve rien sur :

- les **vulnérabilités** connues dans les dépendances (CVE) ;
- les **secrets** commités par mégarde ;
- la **provenance** des outils qui construisent et publient ton image.

<v-click>

La sécurité ne s'ajoute pas à la fin : elle devient **un job du pipeline**, comme `test`.

</v-click>

<!--
Accroche : le vert n'est pas le sûr. Introduit supply chain avant de la définir par les exemples qui suivent.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Une vulnérabilité, ça a un nom : la CVE

<TermCard term="CVE" translation="(Common Vulnerabilities and Exposures)" definition="Identifiant public et unique d'une vulnérabilité connue dans un composant — ex. CVE-2021-44906" />

- Une **CVE** est publiée quand une faille est découverte dans une bibliothèque.
- Elle a une **sévérité** : `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.
- Ton `package.json` + `package-lock.json` décrivent des versions précises : si l'une est vulnérable, ton image l'embarque.

<v-click>

Un `npm install` peut donc **introduire** une CVE sans que ton code change. C'est pour ça qu'on scanne **l'image finale**, pas seulement le code.

</v-click>

---
transition: slide-up | slide-down
objective: 1
---

# Trivy : le scanner qui lit ton image

<TermCard term="Trivy" definition="Scanner open-source (Aqua) qui inspecte une image, un système de fichiers ou un dépôt pour y trouver des CVE, des secrets et des mauvaises configurations" />

Il s'exécute **en conteneur** — aucune installation :

```bash
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
  aquasec/trivy:0.58.2 image --severity HIGH,CRITICAL excuses:ci
```

- `image` : on scanne une image Docker (ici `excuses:ci`, chargée par `load: true`).
- `--severity HIGH,CRITICAL` : on ne garde que le sérieux.
- `--exit-code 1` : **Trivy fait échouer la commande** s'il trouve quelque chose → le job devient rouge.

<!--
La commande exacte est celle utilisée dans le workflow (ch1). Le socket Docker permet à Trivy de voir les images locales du runner.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Trivy en vrai : une CVE critique trouvée

Capture réelle sur une image contenant `minimist@1.2.5` :

```text
$ docker run --rm -v /var/run/docker.sock:/var/run/docker.sock \
    aquasec/trivy:0.58.2 image --severity HIGH,CRITICAL excuses:ci
…
Total: 1 (HIGH: 0, CRITICAL: 1)

│ minimist (package.json) │ CVE-2021-44906 │ CRITICAL │ fixed  │ 1.2.5 │ 1.2.6, 0.2.4 │
│                         │                │          │        │       │               │ minimist: prototype pollution │
```

<v-click>

Trivy lit `package.json`/`node_modules` **dans l'image** : il voit la version réellement embarquée, pas celle que tu crois avoir. `--exit-code 1` → le job `image` passe au rouge → pas de push, pas de déploiement.

</v-click>

---
transition: slide-up | slide-down
objective: 1
---

# Gitleaks : le secret commité

Un **secret** (token, clé, mot de passe) ne doit jamais être commité. Mais ça arrive — d'où un scanner dédié.

<TermCard term="Gitleaks" definition="Scanner qui détecte les secrets dans un dépôt via des motifs connus (ghp_…, AKIA…, -----BEGIN….) et des règles par fournisseur" />

```bash
docker run --rm -v "$GITHUB_WORKSPACE:/repo" \
  zricethezav/gitleaks:v8.24.3 dir /repo
```

- `dir` : scanne l'arbre courant des fichiers.
- Il sort en erreur (`leaks found`) dès qu'un motif de secret est trouvé → job rouge.

<v-click>

La règle `github-pat` reconnaît `ghp_` + 36 caractères. Un **faux** token au bon format suffit à déclencher — le scanner ne vérifie pas la validité, juste le motif.

</v-click>

---
transition: slide-up | slide-down
objective: 2
---

# À vous : ajouter le job `security`

<TermCard term="Job" definition="Bloc de travail dans un workflow : un runner, des étapes ; les jobs peuvent tourner en parallèle ou s'attendre via needs:" />

Dans ton `ci.yml`, ajoute un job `gitleaks` qui :

- tourne sur `push` **et** `pull_request` (pas de `if`) ;
- fait `checkout` puis lance gitleaks **en conteneur** sur le dépôt ;
- fait échouer le job si un secret est trouvé ;
- **bloque** le job `image` (ajoute-le aux `needs:`).

<Exercise
  title="Excuses-as-a-Service — job security (gitleaks)"
  duration="15 min" level="guidé"
  :criteria="[
    'Un job `security` existe et tourne sur push + pull_request',
    'Gitleaks est lancé via `docker run` (pas une action)',
    'Le job `image` a `needs: [test, security]`',
    'Le pipeline reste vert sur un dépôt propre'
  ]"
  :hints="[
    'Reprends la commande `docker run … gitleaks … dir /repo` de la slide précédente ; monte `$GITHUB_WORKSPACE` sur `/repo`.',
    'Un job sans `if:` s’exécute sur tous les événements déclencheurs — c’est ce qu’on veut pour un scan de secrets.',
    'Pense à ajouter `security` dans la liste `needs:` du job `image`, sinon une fuite ne bloquerait pas la publication.'
  ]">

**Où reprendre** : ouvrez `exercices/automation/03-security/README.md`, section « Étape A1.1 — Job `security` (gitleaks) ». Point de départ : pipeline S2 vert sur `main` (Étape 0 du README d'abord) ; en cas de blocage, tag `s2-ch5-discord` de la branche `reference`.

**Point de contrôle** : pipeline vert sur `main` et sur les PR ; le job `image` attend `security` dans ses `needs:`.

</Exercise>

<!--
Pratique : squelette à trous dans l'exercice (jamais le fichier complet). Le job est calqué sur ce que la solution ch1 contient.
-->

---
transition: slide-up | slide-down
objective: 3
---

# De la commande à l'action

Jusqu'ici on écrivait tout en `run:` (`docker login`, `docker build`, `docker push`). GitHub Marketplace propose des **actions** qui encapsulent ces commandes.

<TermCard term="Action" definition="Unité réutilisable dans un workflow `uses:` — un bout de code empaqueté (souvent un conteneur ou un script) qui fait un geste précis" />

**Mais** une action tierce est du **code qui s'exécute avec tes secrets**. Si elle est compromise, elle peut lire `GITHUB_TOKEN`, `RENDER_DEPLOY_HOOK`, tout.

<v-click>

D'où la règle d'or : **épingler sur un SHA de commit**, jamais sur un tag flottant.

</v-click>

---
transition: slide-up | slide-down
objective: 3
---

# Pourquoi un SHA et pas un tag ? L'anecdote tj-actions

En **mars 2025**, l'action `tj-actions/changed-files` (≈ 23 000 dépôts) a été compromise (**CVE-2025-30066**). L'attaquant, ayant obtenu un token en écriture, a :

1. poussé un commit malveillant qui **affichait les secrets en clair dans les logs** ;
2. **déplacé tous les tags de version** (`v35`, `v36`…) pour pointer vers ce commit.

Résultat : les workflows qui disaient `uses: tj-actions/changed-files@v35` exécutaient le code de l'attaquant → secrets fuités. **Ceux épinglés sur un SHA n'ont pas été touchés** : un SHA ne bouge pas.

<TermCard term="Pinning" translation="(Épinglage)" definition="Référencer une action par son SHA de commit complet plutôt que par un tag mobile, pour garantir que le code exécuté ne change jamais" />

```yaml
uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
```

Le commentaire `# v4.8.0` garde la lisibilité ; le SHA garantit l'intégrité.

<!--
Faits vérifiés (Wiz, Snyk, CISA, Palo Alto Unit42) : compromission ~14 mars 2025, CVE-2025-30066, tags déplacés, ~23k dépôts, SHA-pinned immunisés. reviewdog/action-setup (CVE-2025-30154) a servi de vecteur.
-->

---
transition: slide-up | slide-down
objective: 3
---

# docker/login-action : le login proprement

<TermCard term="GHCR" translation="(GitHub Container Registry)" definition="Le registre d'images Docker de GitHub, où ton job `image` pousse `ghcr.io/…`" />

Remplace le `echo $TOKEN | docker login` manuel :

```yaml
- name: Login to GHCR
  uses: docker/login-action@8aa5831fb8d48d8f76594c7ddde61ae58019f550 # v4.8.0
  with:
    registry: ghcr.io
    username: ${{ github.actor }}
    password: ${{ secrets.GITHUB_TOKEN }}
```

- `username`/`password` : le token du workflow, jamais en clair dans un `run:`.
- Le SHA `8aa5831…` correspond au tag `v4.8.0` (vérifié via `git ls-remote`).

<!--
login-action est montré en slides ; build-push-action sera pratiqué (diversité). SHA réel obtenu par git ls-remote sur docker/login-action.
-->

---
transition: slide-up | slide-down
objective: 3
---

# docker/build-push-action : build + load

<TermCard term="load: true" definition="Option de build-push-action qui charge l'image construite dans le daemon Docker du runner, sans la pousser — pour pouvoir la scanner ou la tester" />

```yaml
- name: Build image
  uses: docker/build-push-action@c3c9e263c25d99ce0380d002d59b67737d91b0dc # v7.4.0
  with:
    context: .
    load: true
    tags: excuses:ci
    build-args: |
      GIT_SHA=${{ github.sha }}
      BUILD_DATE=${{ github.event.head_commit.timestamp }}
```

- `context: .` : la racine du dépôt (comme `docker build .`).
- `tags: excuses:ci` : nom local pour Trivy et le smoke test.
- `load: true` : **l'image est disponible en local** — on peut la lancer.

<v-click>

L'action sait aussi pousser (`push: true`), mais on veut **inspecter avant de publier** : on construit sans pousser, on scanne, on teste, puis on `docker push` à la fin.

</v-click>

---
transition: slide-up | slide-down
objective: 3
---

# L'ordre qui compte : build → scan → test → push

```text
build-push-action (load: true)
        │
        ▼
   Trivy (image)      ← CVE ? job rouge, stop
        │
        ▼
   smoke test         ← 500 ? job rouge, stop   (ch2)
        │
        ▼
   docker push        ← publication, seulement si tout est vert
        │
        ▼
   deploy (imgURL sha-…)
```

<v-click>

Chaque étape est un **portail** : un garde-fou qui peut arrêter le pipeline avant que l'image n'atteigne le registre et la production. C'est le cœur de la sécurité « continue ».

</v-click>

<!--
Le smoke test est introduit ici comme « ch2 » : il est pratiqué au chapitre suivant. L'ordre est la leçon centrale.
-->

---
transition: slide-up | slide-down
objective: 3
---

# À vous : build-push-action + Trivy

Dans ton job `image`, remplace le build/push manuel et ajoute le scan :

- `docker/login-action@SHA # vX.Y.Z` pour le login ;
- `docker/build-push-action@SHA # vX.Y.Z` avec `load: true`, `tags: excuses:ci`, `build-args` ;
- une étape Trivy en conteneur (`--severity HIGH,CRITICAL --exit-code 1`) ;
- le `docker push` **reste à la fin**, après le scan (re-tag `excuses:ci` → `ghcr.io/…:sha-…`).

<Exercise
  title="Excuses-as-a-Service — build-push-action + Trivy"
  duration="20 min" level="guidé"
  :criteria="[
    'login-action et build-push-action épinglés sur un SHA complet + commentaire de version',
    'build-push-action a `load: true` et `tags: excuses:ci`',
    'Une étape Trivy `--exit-code 1` scanne `excuses:ci`',
    'Le `docker push` vers ghcr.io reste après le scan',
    'Le pipeline reste vert sur main'
  ]"
  :hints="[
    'Récupère les SHA par `git ls-remote https://github.com/docker/NOM-ACTION refs/tags/vX.Y.Z` et vérifie le tag en commentaire.',
    '`load: true` sans `push: true` : l’image est construite et chargée, pas poussée — c’est ce qui permet le scan.',
    'Le push final fait `docker tag excuses:ci ghcr.io/…:sha-${GITHUB_SHA:0:7}` puis `docker push` — même tag qu’en S2 pour ne rien casser en aval.'
  ]">

**Où reprendre** : ouvrez `exercices/automation/03-security/README.md`, section « Étape A1.2 — De la commande à l'action ». Point de départ : le job `security` de l'étape A1.1 en place, pipeline vert sur `main`.

**Point de contrôle** : pipeline vert sur `main` ; l'image est scannée par Trivy avant le `docker push`.

</Exercise>

<!--
Pratique : squelette dans l'exercice. Les SHA sont donnés dans la solution ; l'étudiant apprend à les trouver.
Le push manuel final est délibéré : le programme demande « avant publication » = avant push.
-->

---
transition: slide-up | slide-down
objective: 3
---

# Bilan du chapitre

- **Trivy** scanne l'image (CVE dans les dépendances réelles) ; **gitleaks** scanne le dépôt (secrets commités).
- Les deux tournent **en conteneur** dans le workflow, sans rien installer.
- Les **actions** remplacent les commandes verbeuses — mais s'épinglent sur un **SHA** (leçon tj-actions).
- `load: true` permet d'**inspecter l'image avant de la publier**.

Prochain chapitre : le **Sabotage** — on va casser volontairement le pipeline pour apprendre à le lire.

<!--
Transition vers ch2 « Le Sabotage ». Le QCM est différé : on le mentionne en fin de deck.
-->
