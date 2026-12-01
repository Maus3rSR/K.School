---
layout: chapter
transition: slide-left | slide-right
number: 02
duration: 13 min
---

# Le jeton CSRF

- Décrire l'attaque par requête intersite forgée
- Comprendre pourquoi Laravel refuse un formulaire sans jeton (erreur 419)
- Protéger chaque formulaire avec un jeton CSRF

<!--
Transition : le 419 n'est pas un bug, c'est une protection. Pour la comprendre, il faut voir l'attaque qu'elle bloque.
Découpage : ≈ 6 min de slides (≈ 6 slides), démo flash ≈ 2 min — moments : ajouter `@csrf`, le 419 disparaît, `_token` visible dans les DevTools ; micro-pratique ≈ 5 min (slide « À vous », étape A2 du README : ajouter `@csrf` au formulaire du chapitre 1).
Moment léger : « 419, c'est le code HTTP de l'oubli » — laisser un @csrf manquant volontairement dans un second formulaire, puis le retrouver ensemble.
Tag Campus Quest de fin de chapitre : s5-ch2-csrf.
-->

---
transition: slide-up | slide-down
---

# À votre avis ?

<Quiz
  question="Un site piégé contient un formulaire caché, auto-soumis, qui poste vers `campus-quest.test/quests` avec `title` = « Quête offerte ». Vous avez une session ouverte sur Campus Quest. Sans protection, que se passe-t-il ?"
  :options="[
    'Rien : le navigateur bloque les formulaires qui visent un autre site',
    'Rien : sans clic de votre part, aucun formulaire ne part',
    'La quête est créée : le navigateur joint vos cookies de session à la requête',
    'Rien : le site piégé ne connaît pas votre mot de passe'
  ]"
  :answer="2"
/>

<!--
Faites voter : chaque « Rien » repose sur une croyance répandue.
- Le navigateur bloque : non — il attache vos cookies à TOUTE requête vers campus-quest.test, d'où qu'elle vienne.
- Sans clic : un form.submit() en JavaScript suffit.
- Le mot de passe : inutile, le cookie de session prouve déjà qui vous êtes.
La slide suivante rejoue l'attaque pas à pas.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 1
---

# L'attaque, pas à pas

::left::

<v-switch>
<template #0>

```mermaid {scale: 0.8}
sequenceDiagram
    participant V as Vous (navigateur)
    participant P as site-piege.example
    participant C as Campus Quest
    V->>P: visite une page piégée
```

</template>
<template #1>

```mermaid {scale: 0.8}
sequenceDiagram
    participant V as Vous (navigateur)
    participant P as site-piege.example
    participant C as Campus Quest
    V->>P: visite une page piégée
    P->>V: formulaire caché, soumis par JavaScript
```

</template>
<template #2>

```mermaid {scale: 0.8}
sequenceDiagram
    participant V as Vous (navigateur)
    participant P as site-piege.example
    participant C as Campus Quest
    V->>P: visite une page piégée
    P->>V: formulaire caché, soumis par JavaScript
    V->>C: POST /quests + cookie de session
    C-->>V: requête « authentifiée » → quête créée
```

</template>
</v-switch>

::right::

<Definition term="CSRF" translation="(Cross-Site Request Forgery)">

Un site tiers fait émettre par **votre** navigateur une requête authentifiée que vous n'avez jamais voulue.

</Definition>

<div v-click="3">

<Analogy title="Comme un badge présenté automatiquement" icon="🪪">

À chaque visite, votre navigateur présente votre **badge** (le cookie de session) — y compris quand la demande part d'un formulaire caché d'un autre site. Le portier (le serveur) ne sait pas qui a demandé.

</Analogy>

</div>

<!--
Le cookie est envoyé par le navigateur pour TOUTE requête vers le domaine — c'est le principe même des cookies.
La parade : exiger une info que le site piégé ne peut PAS connaître — le jeton, slide suivante.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# Le jeton `_token`

::left::

```blade {all|2|3-4|all}
<form method="POST" action="{{ route('quests.store') }}">
    @csrf
    {{-- compilé en : --}}
    <input type="hidden" name="_token" value="aBc9X…">
    {{-- … vos champs --}}
</form>
```

::right::

<div v-click="1">

`@csrf` : **une ligne** à ajouter juste après la balise `<form>`.

</div>

<div v-click="2">

Blade la compile en champ caché `_token`, qui contient un **jeton aléatoire** propre à votre session.

</div>

<div v-click="3">

Le middleware `ValidateCsrfToken` **compare** le `_token` reçu au jeton de session : identiques → la requête passe. Absent ou faux → **419**. Le site piégé ne connaît pas votre jeton : impossible de forger une requête qui passe.

</div>

<!--
Démo : ajouter @csrf dans create.blade.php, recharger, renvoyer → la quête est créée, redirection vers la fiche,
bannière « Quête créée ! ». Ouvrir DevTools > Éléments : montrer l'input caché _token.
ValidateCsrfToken (Illuminate\Foundation\Http\Middleware\ValidateCsrfToken) est dans le groupe de middlewares
web, actif par défaut : aucune configuration à faire. Les GET ne sont pas vérifiés (lecture seule).
-->

---
transition: slide-up | slide-down
objective: 3
---

# `@csrf` partout, tout le temps

<Compare badLabel="❌ Sans @csrf" goodLabel="✅ Avec @csrf">
  <template #bad>

```blade
<form method="POST" action="/quests">
    {{-- champs… --}}
</form>
```

→ erreur **419 « Page Expired »** au premier envoi

  </template>
  <template #good>

```blade
<form method="POST" action="/quests">
    @csrf
    {{-- champs… --}}
</form>
```

→ le jeton accompagne la requête, le formulaire passe

  </template>
</Compare>

<v-click>

<KeyPoint variant="rule" title="Règle d'or" icon="📏">

Tout formulaire **POST** contient `@csrf` — un oubli = un 419 pour vous, une faille pour le site.

</KeyPoint>

</v-click>

<!--
Le 419 en dev est le signal d'un @csrf oublié — c'est même rassurant : la protection fonctionne.
Moment léger : « 419, c'est le code HTTP de l'oubli. Vous allez le croiser souvent, et c'est très bien. »
Périmètre : le CSRF protège les formulaires « session + cookie ». XSS, authentification et autorisation = séance 6.
-->

---
transition: slide-up | slide-down
---

# À vous : créer un jeu

<Exercise title="WishFlix — réparer le 419" duration="5 min" level="guidé"
  :criteria="[
    'L\'envoi crée le jeu puis redirige vers sa fiche /game/{id}',
    'Un message flash « Jeu créé » s\'affiche une seule fois',
    'Le champ caché _token est visible dans les DevTools'
  ]"
  :hints="[
    'Un 419 ? Il manque @csrf sous la balise form',
    'DevTools > Éléments : cherchez input type=hidden name=_token'
  ]">

**Exercice** `05-formulaires-validation` — étape **A2** du README.

Reprenez le formulaire WishFlix du chapitre 1 et corrigez le 419 que vous avez constaté.

</Exercise>

<!--
Pas encore de point de contrôle : il tombe après la validation (chapitre 03). Palier de rattrapage : tag Campus Quest s5-ch2-csrf (relire le diff, refaire sur WishFlix).
Le README liste chaque champ du formulaire (name + contrôle) pour éviter de taper du HTML — les cases plateformes/« à la une » suivent exactement la démo lieux/featured.
-->
