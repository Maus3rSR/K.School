---
layout: chapter
transition: slide-left | slide-right
number: 05
duration: 16 min
---

# Prévenir l'équipe

- Notifier l'équipe d'un déploiement ou d'un échec depuis la CI
- Distinguer message de succès et message d'échec
- Suivre les déploiements dans le salon Discord de l'équipe

<!--
Durée (16 min) = slides (≈ 6 min) + démo flash (≈ 3 min : notify-ok succès, échec provoqué → notify-ko) + « À vous » A5 (≈ 7 min).
La slide montre le message de SUCCÈS ; la consigne demande le message d'ÉCHEC (if: failure()) : diversité.
Secret : DISCORD_WEBHOOK_URL. Le canal Discord de la promo = le tableau des déploiements du projet.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Un webhook, comme le deploy hook

```mermaid {scale: 0.7}
sequenceDiagram
    participant P as Pipeline (job notify)
    participant D as Discord
    participant S as Salon de l'équipe
    P->>D: POST sur l'URL secrète du webhook (+ le message en JSON)
    D-->>P: 204 : message reçu
    D->>S: affiche le message
```

<div class="grid grid-cols-2 gap-6 text-sm">
<div v-click="1">

Même principe que le deploy hook Render : une **URL secrète**, un appel HTTP, une action chez le service. Ici, l'action est de poster un message.

</div>
<div v-click="2">

Différence : on envoie **un contenu** (le texte du message, en JSON) en plus de l'appel.

</div>
</div>

<!--
Théorie avant la syntaxe : renvoyer au schéma du deploy hook (ch4), seul le destinataire change.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Le pipeline parle

<v-click>

Un pipeline qui déploie **tout seul** doit **dire** ce qu'il fait : « nouvelle version en ligne » ou « ça a cassé, regarde ici ».

</v-click>

<v-click>

Un **webhook** est une URL qui reçoit un appel HTTP pour déclencher une action : ici, poster un message dans un salon Discord.

</v-click>

<v-click>

Discord → Paramètres du salon → **Intégrations → Webhooks** → « New Webhook » → copier l'URL. Elle devient le secret **`DISCORD_WEBHOOK_URL`** : quiconque l'a peut poster dans le salon. C'est donc un secret, pas une variable.

</v-click>

```yaml
run: |
  curl -fsS -X POST "${{ secrets.DISCORD_WEBHOOK_URL }}" \
    -H "Content-Type: application/json" \
    -d "{\"content\":\"✅ excuses-as-a-service déployé : ${APP_URL}\"}"
```

<!--
Webhook Discord = URL secrète ; le curl POST JSON {content: ...} est le format documenté.
Le canal de la promo devient le « tableau des déploiements » : tout le monde voit les mises en prod sans ouvrir GitHub.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# `if:` : un job conditionnel

::left::

```yaml
notify-ok:
  needs: deploy
  runs-on: ubuntu-latest
  steps:
    - run: curl … "✅ déployé"
```

<v-click>

`needs: deploy` **sans `if:`** : le job ne tourne que si `deploy` a **réussi**. C'est le comportement par défaut.

</v-click>

::right::

```yaml
notify-ko:
  needs: [test, image, deploy]
  if: failure()
  runs-on: ubuntu-latest
  steps:
    - run: curl … "❌ échec"
```

<v-click>

`if: failure()` : le job tourne si **un des needs a échoué**, même si les autres ont été ignorés. C'est le pattern « notifier l'échec ».

</v-click>

<v-click>

`needs:` dit **quoi attendre**, `if:` dit **quand tourner**. Les deux mécanismes se combinent.

</v-click>

<!--
if: failure() au niveau JOB = le pattern canonique « notify on failure » des docs GitHub.
needs: [test,image,deploy] + if: failure() → tourne dès qu'un maillon casse, même si les suivants sont ignorés.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Quel job notifie, et quand ?

<script setup>
import { jobRunNotify } from '/references/pipeline-jobs'
</script>

<JobRun
  :groups="jobRunNotify.groups"
  :effects="jobRunNotify.effects"
  :steps="jobRunNotify.steps"
/>

<!--
Démontre <JobRun> : 4 clics — notify-ok après un déploiement réussi, notify-ko si un need échoue (if: failure()) ; le panneau Discord montre les messages ✅/❌.
Panneaux complets : PR, GHCR, Render (ch4) et Discord (introduit dans ce chapitre).
-->

---
transition: slide-up | slide-down
objective: 2
---

# Succès ou échec, le bon message

<v-click>

**Succès** (`notify-ok`) : « excuses-as-a-service déployé : `APP_URL` (sha …) », avec le lien vers la prod et le sha pour vérifier.

</v-click>

<v-click>

**Échec** (`notify-ko`) : « Pipeline en échec (sha …) : `lien du run` », avec le sha du commit fautif et l'URL du run GitHub pour lire le log.

</v-click>

<v-click>

`${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}` reconstruit l'URL du run, cliquable directement depuis Discord.

</v-click>

<v-click>

Sur une PR, seul `notify-ko` peut tirer (un test rouge prévient l'équipe) ; `notify-ok` attend `deploy`, qui n'existe que sur `main`.

</v-click>

<!--
Deux jobs distincts plutôt qu'un if:always() + ifs imbriqués : plus lisible, pattern standard.
Le lien du run dans le message d'échec = l'équipe va droit au log fautif.
-->

---
transition: slide-up | slide-down
---

# Panorama : les éléments d'un workflow

import githubActions from '/references/github-actions'

<Panorama :items="githubActions" doc="https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax" at="s2-ch5" />

<!--
Récap de toutes les clés YAML rencontrées dans la séance, groupées par rôle.
Le doc pointe vers la syntaxe officielle : l'étudiant y retrouve chaque clé vue en contexte.
-->

---
transition: slide-up | slide-down
---

# À vous : le message d'échec

<Exercise
  title="Excuses-as-a-Service : notification d'échec"
  duration="7 min" level="guidé"
  :criteria="[
    'Secret DISCORD_WEBHOOK_URL créé (webhook du salon)',
    'Job notify-ko avec needs: [test, image, deploy] et if: failure()',
    'Message ❌ avec le sha et le lien du run',
    'Échec provoqué → message dans Discord ; succès → message ✅'
  ]"
  :hints="[
    'Discord → Paramètres du salon → Intégrations → Webhooks → New Webhook → copier l’URL',
    'Reprenez la structure du notify-ko de la slide : needs:, if: failure(), curl POST JSON',
    'Le lien du run : ${{ github.server_url }}/${{ github.repository }}/actions/runs/${{ github.run_id }}',
    'Pour l’échec : cassez une commande run: dans le workflow, poussez, regardez le message ❌ dans Discord, puis corrigez'
  ]">

**Où reprendre** : ouvrez `exercices/automation/02-pipeline/README.md`, section « A5 — Prévenir l'équipe ». Point de départ : les jobs `test`, `image` et `deploy` en place sur `main` ; en cas de blocage, tag `s2-ch4-cd` de la branche `reference`.

**Consigne** : créez le secret `DISCORD_WEBHOOK_URL` (webhook Discord du salon). Ajoutez le job `notify-ko` (`needs: [test, image, deploy]`, `if: failure()`) qui poste un message « ❌ Pipeline en échec » avec le sha et le lien du run. Vérifiez : un succès envoie ✅, un échec provoqué envoie ❌.

**Point de contrôle** : pipeline vert de bout en bout avec notification ; échec provoqué → message Discord. Palier de rattrapage : tag `reference` `s2-ch5-discord`.

</Exercise>

<!--
Renvoie à l'étape A5.1-A5.2. DIVERSITÉ : slide = notify-ok (succès), consigne = notify-ko (échec, if: failure()).
Le notify-ok est déjà en place si l'étudiant a suivi les tags : il ajoute notify-ko.
-->
