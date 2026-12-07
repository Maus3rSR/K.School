---
name: pedagogie
description: Guide d'ingénierie pédagogique K.School pour créer des cours et exercices destinés à un public débutant sur le sujet (reconversion professionnelle, étudiants BUT…). Invoquer quand on travaille sur les dossiers courses/ ou exercices/.
---

# Ingénierie Pédagogique - Public Débutant sur le Sujet

## Public Cible

Débutants **sur le sujet du cours** : adultes en reconversion, étudiants de BUT, etc. Le niveau, les prérequis et le format de séance sont **déclarés par chaque cours** dans son `programme.md` (section « Format de séance »).

**Avant de créer ou modifier du contenu** : lire le `programme.md` du cours (et son `AGENTS.md` s'il existe). Les règles de ce skill sont communes à tous les cours ; les durées et les spécificités sont définies dans le cours.

Le format d'un cours (modèle de séance, démo, fil rouge, budget, rattrapage) est déclaré dans son « Profil pédagogique » (voir skill `sequencing-audit`). Quand ce profil déclare un autre modèle que les cycles (atelier, magistral + TP…), le profil prime sur les règles de rythme ci-dessous ; les principes d'ordre (aucune dépendance vers une notion future, la douleur vécue avant la solution, la théorie avant l'exemple) restent valables.

## Séquencement et Rythme (OBLIGATOIRE)

- **Une notion se traite complète**, en un cycle : accroche (un point de départ concret) → théorie (et son schéma) → démo → pratique « à vous ». La séance est une suite de ces cycles, pas un bloc théorie suivi d'un bloc pratique. Le détail de la partie slides est dans « Théorie, schéma, exemple » ci-dessous.
- **Un seul ordre** : ordre des slides = ordre de construction du livecoding = ordre des étapes du TP. Aucune slide ni étape de TP ne dépend d'une notion qui arrive plus tard.
- **La douleur vécue avant la solution** : une abstraction (raccourci, couche, outil) arrive **après** que les apprenants ont **vécu** le problème qu'elle résout, de préférence dans la pratique précédente (ex. écrire 7 routes à la main avant `Route::resource`, provoquer l'erreur avant d'introduire la protection, taper les 8 commandes à la main avant le pipeline). Chaque pratique produit ainsi la question qui ouvre la notion suivante.
- **Ne jamais inventer une douleur** que les apprenants n'ont pas vécue (« imaginez que… ») : une notion de fondation (ce qui n'est pas le remède à un problème) part d'un objectif concret, pas d'un problème mis en scène.
- **Budget de densité** : peu de notions nouvelles par séance (3-4), et **un seul « aperçu »** (notion montrée sans être pratiquée) au maximum.
  - Une slide `<Panorama>` est une référence : elle ne compte ni comme « aperçu » ni comme nouvelle notion (voir skill `slides`).
- **Schéma animé obligatoire** pour tout concept de flux ou de relation (requête, cycle de vie, clé étrangère, table pivot…) : Mermaid, `v-click`, `magic-move`, ou un composant à étapes (`useClickSteps`, skill `integrate-animated-schema`). Il se place dans la slide de théorie de la notion.
- **Un moment léger par chapitre** dans les notes du présentateur : erreur volontaire, running gag du fil rouge, anecdote.
- **Pas de durée fixe dans les skills** : le rythme se décrit en cycles. Les durées sont définies dans le cours (`duration` des chapitres, `programme.md`).

### Théorie, schéma, exemple (OBLIGATOIRE)

Dans le cycle d'une notion, la partie slides suit cet ordre :

0. **L'accroche** : un point de départ **concret**, le plus court possible. Par ordre de préférence :
   1. **la limite vécue à l'étape précédente** (« vous venez de taper 8 commandes… ») : souvent une phrase de transition suffit, sans slide dédiée ;
   2. **un objectif concret**, pour une notion de fondation (« on veut que l'appli tourne sur n'importe quelle machine ») ;
   3. **une question ou une prédiction** (`<Quiz>`) quand il n'y a ni limite vécue ni objectif évident.

   Le concret vient d'abord, puis sa représentation (le schéma), puis la notation (le code) : c'est l'ordre qui aide un débutant à généraliser.
1. **La théorie** : ce que c'est et à quoi ça sert, de façon générale, sans le code du fil rouge. Pour un flux, une relation ou un changement d'état, elle porte le **schéma** (animé) qui répond à « que se passe-t-il quand… ? ».
2. **La config et son effet**, si pertinent (voir ci-dessous) : le code ou le fichier à gauche, ce qu'il déclenche à droite. Chaque clic surligne une partie du code **et** allume l'effet correspondant (ex. `on:` ↔ l'événement, `runs-on:` ↔ la machine, `run:` ↔ la ligne de log).
3. **L'exemple** : la notion appliquée au sujet des slides. Ensuite viennent la démo et la pratique, dont le sujet suit la règle de diversité du cours (« Diversité des sujets pratiques », ou la règle « Fil rouge » du profil pédagogique quand le cours en déclare une).

#### Quand l'appliquer

La règle porte sur **l'ordre**, pas sur le nombre de slides : chaque temps n'existe que s'il apporte quelque chose.

| Temps | Obligatoire quand… | Pas nécessaire quand… |
|---|---|---|
| Théorie (slide dédiée) | la notion est nouvelle et ne s'explique pas en une phrase | la notion tient en une phrase : un `<Definition>` ou une ligne sur la slide d'exemple suffit (ex. une option de commande comme `-d`) |
| Schéma | la notion est un flux, une relation ou un changement d'état | la notion est une valeur, une option, un nom (rien ne circule ni ne change) |
| Config ↔ effet | le code ou la config a **plusieurs parties qui déclenchent des effets distincts** et le lien n'est pas évident | une seule ligne, ou un effet unique et évident (un `echo`, une commande isolée) |
| Avant / après | un geste manuel déjà pratiqué est remplacé par un outil | la notion est entièrement nouvelle (aucun « avant » vécu) |

En cas de doute, appliquer le **test de relecture** : en lisant seulement les titres et les schémas d'un chapitre, on comprend ce qu'on fait et pourquoi. Si c'est le cas, il ne manque rien.

#### Règles

- Une slide d'exemple n'apparaît **jamais avant** la théorie de sa notion (slide dédiée ou ligne de définition).
- Deux notions qui reposent sur le même mécanisme (ex. deploy hook Render et webhook Discord : une URL secrète qu'un appel HTTP déclenche) partagent **le même schéma** ; la seconde y renvoie au lieu d'en redessiner un.
- Le temps n'augmente pas forcément : un schéma animé **remplace** souvent plusieurs slides de texte. Une slide de théorie ajoutée se compte dans la `duration` du chapitre et le budget de la séance.

### Marge

- Le contenu planifié **ne remplit jamais toute la séance** : garder **au moins 10 %** de marge (démarrage en retard, libération anticipée, souci technique, explication plus longue).
- Les aléas de pratique se gèrent par des **paliers de rattrapage** (état de référence à récupérer à chaque point de contrôle), pas par du temps supplémentaire.
- Les apprenants vont **2 à 3 fois moins vite** que la démo : dimensionner la pratique en séance sur cette hypothèse.

## Règles Essentielles pour les Slides

### Terminologie — Qui parle dans les slides ?

Les slides sont lus à la fois par le formateur (support de présentation) ET par les apprenants (support de cours).

**Règle stricte :**

- **Dans le contenu visible des slides** → s'adresser directement aux apprenants à la 2e personne : "vous", "observez", "demandez de l'aide"
- **Dans les notes du présentateur** (`<!-- -->`) → "formateur" et "apprenants" sont autorisés
- **Dans les documents internes** (planning, programme.md…) → pas de restriction

❌ Références au formateur ou aux apprenants en tant que tiers dans le contenu visible
✅ Texte qui a du sens lu seul, sans savoir qui est en train de présenter

### Organisation par Chapitres (OBLIGATOIRE)

Chaque chapitre s'ouvre par une slide `layout: chapter` (addon `@k.school/slidev-addon-ui`). Le rappel « Chapitre XX · Titre » est ensuite **affiché automatiquement en pied de page** de toutes les slides du chapitre : le H1 de chaque slide est donc **directement le concept**, sans répéter le titre du chapitre.

```markdown
---
layout: chapter
number: 3
duration: 30 min
transition: slide-up
---

# Titre du chapitre

- Objectif 1
- Objectif 2

---

# Concept spécifique
```

**Objectifs du chapitre = le « Quoi »** (ce qu'on saura comprendre ou faire), pas le « Comment » (commandes, API, étapes du TP, méthode d'enseignement). Pas de sous-titre sur la slide `chapter`. Règle détaillée : skill `slides` (`references/composants.md`, layout `chapter`).

❌ Ancienne convention (ne plus l'utiliser) : H1 = titre du chapitre + sous-titre = concept.

### Rédaction (OBLIGATOIRE)

Règles complètes : [`redaction.md`](redaction.md). En bref : verbes précis (jamais « X vit dans Y »), pas de tiret cadratin comme ponctuation par défaut, pas de formule creuse, une idée par phrase, typographie française.

### Principes Clés

- **Une idée par slide** (max 3-5 points)
- **Vocabulaire accessible** : Définir chaque terme technique
- **Analogies concrètes** : Relier au quotidien
- **Pas de sauts conceptuels** : Éviter "évidemment", "simplement"
- **Pas de question de transition** entre chapitres : la transition se fait à l'oral (notes du présentateur), pas via une slide dédiée
- **Quiz = pré-test** : un `<Quiz>` s'utilise pour faire réfléchir à un concept **avant** de l'introduire (prédiction, intuition), pas pour vérifier ce qui vient d'être vu en fin de chapitre. Règles détaillées : skill `slides` (`references/composants.md`)
- **Animations pédagogiques** : Révélation progressive (v-click)
- **Notes du présentateur** : Anecdotes, pièges, questions probables
- **Adresse directe** : Le contenu visible s'adresse au lecteur — pas de méta-référence au formateur ou aux apprenants (réservé aux notes `<!-- -->`)

### Architecture Type

1. Accroche (point de départ concret) → 2. Théorie (et schéma) → 3. Config ↔ effet si pertinent → 4. Exemple → 5. Synthèse → 6. Transition (à l'oral, notes du présentateur)

### Slide de Lexique Technique (OBLIGATOIRE)

Chaque support de cours doit inclure une slide "Lexique" positionnée **immédiatement après la slide "Ressources pour ce cours"**, au début du cours.

> Règles complètes de format, sélection des termes et qualité du contenu : skill `slides`

## Règles Essentielles pour les Exercices

### Taxonomie de Bloom

Progresser du simple au complexe : Mémorisation → Compréhension → Application → Analyse → Évaluation → Création

### Zone Proximale de Développement

- **Ni trop facile, ni trop difficile**
- **Aide graduée** : 3 niveaux d'indices
- **Validation progressive** : Checkpoints

### Diversité des Sujets Pratiques (OBLIGATOIRE)

**Interdit** : Réutiliser à l'identique (même domaine métier, mêmes noms de variables/entités, même endpoint) le sujet d'un exemple déjà démontré dans les slides précédentes pour un exercice (guidé ou autonome).

> ❌ Mauvais : les slides démontrent le pattern complet sur `PostList` / `/posts`, puis l'exercice guidé qui suit fait recopier EXACTEMENT le même code sur le même sujet `PostList` / `/posts` — l'apprenant recopie sans réappliquer le raisonnement.

**Raison** : Un exercice doit vérifier que l'apprenant sait **transposer** un pattern à une situation nouvelle (Application dans la taxonomie de Bloom), pas simplement le recopier. Réutiliser le même sujet transforme l'exercice en copie passive.

**Règle** : Chaque exercice (guidé ou autonome) d'un même chapitre doit porter sur une **entité/un domaine différent** de ceux déjà utilisés dans les slides de démonstration et dans les exercices précédents du même chapitre (ex : si les slides démontrent avec `posts`, l'exercice guidé peut utiliser `todos`, l'exercice autonome `users` — jamais deux fois le même).

**Diagnostic** : Avant de finaliser un exercice, vérifier que son sujet (nom d'entité, endpoint, domaine métier) n'apparaît dans aucune slide de démonstration ni exercice précédent du même chapitre. Le **pattern technique** peut être identique (structure du code), mais le **sujet** doit changer.

### Feedback

- Tests automatisés avec messages pédagogiques
- Célébration des réussites
- Expliquer le "pourquoi" des erreurs

## Checklist de Validation

Cette checklist ne remplace pas l'audit : en fin de tâche, lancer le skill `sequencing-audit` sur les séances touchées.

### Slides

- [ ] Termes techniques définis
- [ ] Progression logique
- [ ] Ordre slides = ordre du livecoding = ordre du TP, aucune dépendance vers une notion future
- [ ] Chaque abstraction suit le problème qu'elle résout
- [ ] Schéma animé pour chaque flux ou relation, un moment léger par chapitre (notes)
- [ ] Objectifs de chapitre = « Quoi » (pas de code, d'étape de TP ni de méthode), pas de sous-titre
- [ ] Marge ≥ 10 % sur la séance
- [ ] Exemples concrets variés
- [ ] Notes présentateur complètes
- [ ] Accroche → théorie (et schéma) → exemple pour chaque notion, chaque temps seulement s'il est pertinent ; test de relecture titres + schémas réussi
- [ ] Rédaction conforme à `redaction.md` (verbes précis, tirets, formules creuses, typographie)
- [ ] Typographie cohérente : backticks = code tapé uniquement, `<KeyTerm>`/gras = notions ; conclusion commune d'une slide deux colonnes en `::bottom::` (skill `slides`, « Checklist finale »)

### Exercices

- [ ] Objectif clair
- [ ] Instructions étape par étape
- [ ] Indices à 3 niveaux
- [ ] Critères de réussite mesurables
- [ ] Charge indiquée (socle / attendu / bonus), socle faisable par un apprenant lent
- [ ] Sujet différent des slides de démonstration et des exercices précédents du même chapitre

## Langage Bienveillant

✅ "Essayons ensemble", "C'est normal", "Vous progressez"
❌ "C'est évident", "Tout le monde sait", "C'est simple"

## Application

**Objectif** : Donner confiance et compétence à des personnes qui débutent sur le sujet.
**Principe** : Privilégier TOUJOURS la simplicité et la clarté sur la sophistication technique.
