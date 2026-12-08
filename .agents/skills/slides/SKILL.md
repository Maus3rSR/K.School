---
name: slides
description: Règles de mise en oeuvre technique des slides K.School avec Slidev — structure, layouts, code, animations, anti-patterns, slide lexique et slide ressources. Invoquer quand on travaille sur des fichiers markdown de slides dans courses/.
---

# Règles de Mise en Œuvre Technique pour les Présentations K.School

## Structure du Cours

### Organisation en Fichiers Externes

**Principe de base** : Les chapitres sont **toujours découpés** en fichiers séparés dans `sections/`.

**Un chapitre = un seul concept (OBLIGATOIRE)** : le titre du chapitre ne doit jamais fusionner deux concepts. Si un titre contient « et » entre deux concepts, **scinder en deux chapitres**. Un chapitre court est acceptable (**≥ 3 slides, 5-10 min**).

❌ `Blade et layouts` · `Vite et pages d'erreur` · `Contrôleurs, requêtes et réponses`
✅ `Blade : la vue` + `Blade : les layouts`

**Sous-découper un chapitre en sous-sections** si **≥ 2 critères** sur 4 (un chapitre reste une seule entrée, même découpé en plusieurs fichiers) :

| Critère                    | Seuil             |
| -------------------------- | ----------------- |
| Nombre de slides           | ≥ 12 slides       |
| Sous-concepts distincts    | ≥ 3 sous-concepts |
| Sections `layout: section` | ≥ 3 sections      |
| Exercices pratiques        | ≥ 2 exercices     |

**Structure avec sous-découpage** :

```
sections/
├── 02-chapitre-nom/
│   ├── index.md              # Imports des sous-sections
│   ├── 01-concept-1.md
│   ├── 02-concept-2.md
│   └── 03-exercice.md
```

**Structure sans sous-découpage** :

```
sections/
├── 02-chapitre-nom.md        # Chapitre complet dans un seul fichier
```

**Nommage** : `[numéro]-[concept-principal].md` (ex: `01-jsx-intro.md`)

**Numérotation des chapitres** : Les chapitres **doivent commencer à 01**, jamais à 00. Un fichier `00-` est réservé aux éléments hors chapitre (lexique, ressources). La numérotation est **relative au deck** (séance / cours) : le préfixe de fichier et le `number:` du frontmatter repartent à `01` pour chaque deck (ex. S1 : `01`–`04`, S2 : `01`–`xx`, pas `05`–`08`). Le footer « Chapitre NN » reflète donc le rang du chapitre **dans le deck**, pas dans le cours.

**Ne PAS sous-découper un chapitre** : < 10 slides, un seul concept, durée < 30 min

### Positionnement des Slides Spéciales (OBLIGATOIRE)

1. Slide de couverture
2. **Slide "Ressources pour ce cours"** (immédiatement après la couverture)
3. **Slide "Lexique"** (immédiatement après les ressources)
4. Premier chapitre (01-)

---

## Composants Pédagogiques

> Référence technique Slidev : invoquer le skill `slidev` pour la syntaxe, les options et les APIs détaillées.

**Natifs Slidev** : `<VClick>`, `<Transform>`, `<mark>`, `<Toc>`, `<Arrow>`, `<AutoFitText>`, `magic-move`, `v-mark`, `v-motion`, Mermaid (`flowchart`, `sequenceDiagram`, `gitGraph`, `stateDiagram`, `classDiagram`), icônes `<carbon-* />` (collection fournie avec Slidev, rien à installer).

**Addon `@k.school/slidev-addon-ui`** — API détaillée, exemples et règles d'usage : `references/composants.md`. Cours de démonstration de TOUS les composants : `courses/Pilote`.

| Besoin                                            | Composant                                                 |
| ------------------------------------------------- | --------------------------------------------------------- |
| Processus / étapes / cycle de vie                 | `<Steps>` (remplace la liste 1-2-3)                       |
| Avantages vs inconvénients                        | `<ProsCons>`                                              |
| Bon vs mauvais code / ❌ ✅                       | `<Compare>`                                               |
| Règle, « à retenir », avertissement               | `<KeyPoint>` (court) / `<Alert>` (1 ligne)                |
| Introduire un concept                             | `<Definition>` + `<Analogy>`                              |
| Annoter un mot (de quelle techno il vient)        | `<Tag label="TypeScript">mot</Tag>`                       |
| Mot-clé du lexique / susceptible de tomber en QCM | `<KeyTerm>mot</KeyTerm>`                                  |
| Commandes shell + sortie                          | `<Terminal>` (jamais `{monaco}` pour une sortie statique) |
| Lignes de BDD, enregistrements, relations entre tables | `<TableLinks>` (jamais Mermaid ni cartes)            |
| Arborescence de fichiers                          | `<FileTree>` (jamais d'ASCII art)                         |
| Capture / rendu d'app                             | `<Browser>`                                               |
| Structure d'une requête HTTP                      | `<HttpRequest>`                                           |
| Grille de logos / captures                        | `<ImageGrid>`                                             |
| Chiffre marquant                                  | `<Stat>` (dans `layout: fact`)                            |
| Consignes d'exercice                              | `<Exercise>`                                              |
| Faire deviner un concept AVANT de l'expliquer     | `<Quiz>` (pré-test, voir `references/composants.md`) ; `<Flashcard>` pour réviser |
| Image pas encore disponible                       | `<Placeholder>`                                           |
| Raccourci clavier                                 | `<Shortcut>`                                              |
| Lexique                                           | `<TermCard>`                                              |
| Aide-mémoire d'un concept (éléments les plus utilisés + doc) | `<Panorama>`                                |
| Schéma animé « modèle → instances » (étapes par clic, état pur de `$clicks`) | `<ModelInstances>` (+ `<StatusBadge>`/`<ModelCard>`/`<InstanceCard>`) |
| Ligne de commande seule hors terminal | `<CommandLine>` (`variant="muted"` pour une légende) |
| Ligne de commande déroulée argument par argument (terminal + navigateur + conteneur) | `<CommandBreakdown>` |
| Deux nœuds qui se parlent sur un réseau (paquet animé, ok/ko) | `<NetworkMap>` |
| Deux ordres de build comparés couche par couche (cache, chrono) | `<LayerStacks>` |
| Étagère d'images avec étiquettes mobiles (`latest`, `prod`) | `<TagShelf>` |
| Jobs `needs:`/`if:` qui tournent ou sont sautés + effets | `<JobRun>` |
| Légende d'une animation à clics (message + commande + puces) | `<StepCaption>` / `<EventChip>` |

**Backticks vs `<KeyTerm>`** : le code inline (backticks) = uniquement du code qu'on tape (méthode, classe, commande, valeur, nom de fichier). Un concept dans la prose ne prend JAMAIS de backticks : `<KeyTerm>` s'il est au lexique / en QCM, sinon texte normal ou gras.

**Règle anti-monotonie** : une slide « texte seul » (titre + bullets) ne doit jamais être suivie de plus de **2 autres slides texte seul**. Casser la série avec un composant ci-dessus, un diagramme Mermaid, une image ou un layout `statement` / `fact` / `quote`.

### Images et placeholders (OBLIGATOIRE quand l'image n'existe pas encore)

Ne jamais laisser une slide sans visuel « en attendant l'image » : utiliser `<Placeholder>` ou une URL `https://placeholdit.com/{w}x{h}/{bg}/{fg}?text=Mot+Cle` (hex sans `#`, espaces → `+`). Presets à utiliser tels quels :

| Preset       | Dimensions | Usage                                | URL                                                                |
| ------------ | ---------- | ------------------------------------ | ------------------------------------------------------------------ |
| `screenshot` | 800×500    | capture d'écran, dans `<Browser>`    | `https://placeholdit.com/800x500/1e293b/94a3b8?text=Capture`       |
| `logo`       | 200×200    | logo d'outil, dans `<ImageGrid>`     | `https://placeholdit.com/200x200/1e293b/94a3b8?text=Logo`          |
| `diagram`    | 600×400    | schéma à dessiner plus tard          | `https://placeholdit.com/600x400/1e293b/94a3b8?text=Schema`        |
| `analogy`    | 400×400    | illustration dans `<Analogy image>`  | `https://placeholdit.com/400x400/a855f7/f1f5f9?text=Analogie`      |
| `side`       | 800×1200   | `layout: image-left` / `image-right` | `https://placeholdit.com/800x1200/1e293b/94a3b8?text=Illustration` |
| `hero`       | 1920×1080  | `layout: image` ou `background:`     | `https://placeholdit.com/1920x1080/0f172a/94a3b8?text=Cours`       |

Le `text` doit décrire l'image attendue (ex. `?text=Dashboard+Docker`) pour que le remplacement soit évident. Couleurs de fond autorisées pour différencier des éléments d'une grille : `00b5ff`, `00a96e`, `ffbe00`, `a855f7`, `ff5861`, `94a3b8` (texte `f1f5f9`).

### Tableaux

Le style des tableaux est **global**, fourni par l'addon (`packages/ui/styles/index.css`) : en-tête sur fond gris léger, lignes zébrées (une ligne sur deux), séparateurs fins, coins arrondis. Il fonctionne en thème clair et sombre.

- Écrire des tableaux Markdown **sans couleur inline** (pas de `<span class="text-red-500">` dans les cellules) : la lisibilité vient du style global
- Mettre en **gras** la première colonne quand elle sert de libellé de ligne (`| **Langage** | ... |`)
- 3 à 6 lignes, 2 à 4 colonnes ; au-delà → diviser ou changer de composant (`<Compare>`, `<ProsCons>`)
- Dès qu'on représente des lignes de base de données, des enregistrements ou des relations entre tables → `<TableLinks>` / un tableau, **jamais Mermaid ni des cartes**
- Ne pas redéfinir le style des tableaux dans un `<style>` de slide ; modifier l'addon si besoin

---

## Layout des Slides

- Syntaxe abrégée : `.agents/skills/slidev/references/layout-slots.md`
- Deux colonnes : `two-cols-header`
- **Contenu trop long** : Changer de layout ou diviser en plusieurs slides
- Référence : `.agents/skills/slidev/references/core-layouts.md`

### Schéma + texte : le texte est prioritaire (OBLIGATOIRE)

- Le texte doit **toujours** s'afficher en entier : jamais de colonne de texte coupée en bas de slide ni compressée par un schéma trop large.
- Schéma + explications côte à côte (`two-cols-*`) seulement si le schéma est **étroit** (flowchart `TD`, 3-4 nœuds). Un `sequenceDiagram` à 3 participants ou plus, ou un flowchart `LR`, prend **toute la largeur** : layout `default`, explications **sous** le schéma (grille `grid grid-cols-3 text-sm` synchronisée par `v-click`, ou `::bottom::` de `two-cols-bottom`). Si le texte ne tient toujours pas, scinder en deux slides.
- **Largeur constante** dans un `<v-switch>` qui fait grandir un schéma : chaque étape déclare **tous** les participants / nœuds dès la première (on n'ajoute que les messages, ou on met en évidence avec `classDef` + `class`), sinon le schéma change d'échelle d'une étape à l'autre.
- **Progression par couches / empilement** (middlewares, pipeline, étapes qui s'ajoutent) : préférer une UI HTML (cartes `flex` UnoCSS, une carte par couche, `v-click` sur chaque nouvelle couche) à un Mermaid. Un élément `v-click` masqué garde sa place : la largeur reste constante et chaque couche apparaît à sa position finale.
- `sequenceDiagram` : ajouter `%%{init: {'sequence': {'mirrorActors': false}}}%%` en première ligne pour supprimer la rangée d'acteurs du bas (gain de hauteur).

### Varier les layouts (OBLIGATOIRE)

`two-cols-header` représente aujourd'hui 60 % des slides : l'utiliser pour code + explication, pas par défaut. Palette à exploiter :

| Layout                       | Quand                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `chapter` (addon)            | Ouverture de chapitre : `number` (rang dans le deck, repart à `01`), `duration`, H1 + objectifs. Remplace `layout: cover` + `cover.sli.dev` |
| `two-cols-header`            | Code à gauche, explications synchronisées à droite                                                                                          |
| `two-cols-bottom` (addon)    | Idem + slot `::bottom::` pleine largeur (filet) pour la conclusion commune à toute la slide (« Retenez… », synthèse)                        |
| `default`                    | Un seul composant pleine largeur (`<Steps>`, `<Compare>`, Mermaid)                                                                          |
| `center`                     | Schéma, `<Arrow>`, flux à 2-3 cartes                                                                                                        |
| `statement`                  | Une phrase d'impact à mémoriser                                                                                                             |
| `fact`                       | 1 à 3 `<Stat>`                                                                                                                              |
| `quote`                      | Témoignage, citation (2-3 lignes + attribution)                                                                                             |
| `image-left` / `image-right` | Illustration pleine hauteur + 3-4 points                                                                                                    |
| `iframe-right`               | Doc officielle ou démo live à côté du texte                                                                                                 |
| `section`                    | Séparateur de sous-partie (sobre, sans question)                                                                                            |
| `end`                        | Dernière slide                                                                                                                              |

```md
---
layout: chapter
number: 3
duration: 30 min
---

# Titre du chapitre

- Objectif 1
- Objectif 2
```

- **Objectifs = « Quoi », pas « Comment »** : ce que l'apprenant saura comprendre ou faire, sans identifiant technique en code, sans étape de TP ni méthode pédagogique ; pas de sous-titre sur la slide `chapter`. Règle détaillée : `references/composants.md` (layout `chapter`). Une slide de contenu peut lier sa puce via `objective: N` dans son frontmatter (fil d'ariane dans le pied de page — voir `composants.md`).
- Le footer « Chapitre 03 / Titre » (fil d'ariane, séparateurs « / » accentués) est injecté par l'addon (`global-bottom.vue`) sur toutes les slides suivantes jusqu'au prochain chapitre ; il est masqué sur `cover`, `chapter`, `section`, `end`. Avec `objective: N`, il affiche « Chapitre 03 / Titre / <texte de la puce> ». **Le H1 d'une slide de contenu = le concept**, jamais le titre du chapitre.
- Headmatter : `monaco: true` — Monaco est actif en développement et dans le build statique. Attention : le build peut alors dépasser le heap Node par défaut (~2 Go) à cause des workers TypeScript. En cas d'OOM, relancer avec `NODE_OPTIONS=--max-old-space-size=6144`.
- Si vous n'avez pas besoin de Monaco dans l'export statique, `monaco: dev` exclut les workers du build (plus rapide, plus léger) tout en le gardant en serveur de dev.

#### Cohérence de `duration` et densité (OBLIGATOIRE)

- `duration` est un **repère** qui couvre tout le cycle du chapitre : slides + livecoding + micro-pratique « à vous ».
- Somme des `duration` des chapitres + pratique en séance + pauses ≤ durée de la séance **− 10 %** (marge). Les durées de séance sont déclarées dans le `programme.md` du cours.
- Une slide d'exercice et le README correspondant annoncent la **même** charge.
- Chaque slide « À vous » indique **où reprendre** : le fichier d'exercice à ouvrir (chemin du README, ex. `exercices/<cours>/<NN-slug>/README.md`), la partie à traiter (A1, A2…) et le point de départ du code (dossier, branche ou tag `reference` à récupérer). Un apprenant doit savoir quoi ouvrir sans demander.
- Densité : un chapitre introduit **une notion** (règle « un chapitre = un concept ») et reste sous ≈ 12 slides de contenu ; au-delà, scinder ou passer une partie en démo / bonus.

#### Alignement avec le livecoding (OBLIGATOIRE)

- Quand le cours a un livecoding (`LIVECODING.md`), ses étapes suivent **l'ordre des slides** et indiquent le chapitre de chacune. Une étape qui revient sur un chapitre déjà clos est un défaut.
- Un concept spatial ou de flux (requête, relation, cycle de vie) exige un **schéma animé** : Mermaid avec révélation, `v-click`, `magic-move`.

### Convention de transitions (horizontal vs vertical)

Slidev a une navigation **linéaire** : les slides défilent toujours l'une après l'autre. « Vertical / horizontal » n'est que la **direction visuelle** de la transition.

| Type de slide                                       | Transition conseillée                   | Lecture pédagogique                                                        |
| --------------------------------------------------- | --------------------------------------- | -------------------------------------------------------------------------- |
| Cover, Ressources, Lexique, Section, End, `chapter` | `transition: slide-left \| slide-right` | Séparateurs de haut niveau, navigation horizontale                         |
| Slides de contenu d'un chapitre                     | `transition: slide-up \| slide-down`    | On descend dans le contenu du chapitre, on remonte en revenant au chapitre |

Deck headmatter : `transition: slide-left` (défaut). Seules les **slides de contenu** ajoutent explicitement `transition: slide-up \| slide-down`.

```md
---
layout: chapter
number: 1
duration: 20 min
---

# Découvrir Nimbus

---

## transition: slide-up | slide-down

# Le cycle de vie d'une requête

<Steps ... />
```

### Longueur de Texte par Layout

**Layout normal (default)** :

- **Titre** : 1 ligne courte (max 60 caractères)
- **Contenu principal** : 3-6 points de liste OU 2-3 paragraphes courts (max 4-5 lignes chacun)
- **Texte total** : ~150-300 mots maximum
- **Règle d'or** : Si plus de 6 points ou 300 mots → diviser en plusieurs slides

**Layout `two-cols-header`** :

- **Header** : Titre + sous-titre optionnel (1-2 lignes)
- **Chaque colonne** : 3-4 points de liste OU 1-2 paragraphes courts (max 3-4 lignes)
- **Texte par colonne** : ~80-150 mots maximum
- **Règle d'or** : Équilibrer les colonnes, éviter qu'une colonne soit 2× plus longue que l'autre

**Layout `two-cols` (sans header)** :

- **Chaque colonne** : 4-5 points de liste OU 2-3 paragraphes courts
- **Texte par colonne** : ~100-180 mots maximum
- **Règle d'or** : Utiliser pour comparaisons (avant/après, avantages/inconvénients)

**Layout `two-cols-bottom`** (addon) :

- Identique à `two-cols-header`, avec en plus un slot `::bottom::` pleine largeur sous les colonnes, séparé par un filet
- **Règle d'or** : un texte ou une conclusion qui vaut pour toute la slide (« Retenez… », synthèse) va dans `::bottom::` — jamais empilé en fin de colonne droite, qui ne contient que les explications synchronisées avec le code (v-click ↔ highlighting)

**Layouts spéciaux** :

- **`center`** : Texte minimal, 1-3 lignes centrées, impact visuel
- **`image-right/left`** : Texte réduit (3-4 points), laisser l'image respirer
- **`quote`** : Citation courte (max 2-3 lignes) + attribution

**Indicateurs de contenu trop long** :

- Besoin de scroll sur la slide
- Texte qui déborde visuellement
- Police < 16px pour tout faire rentrer
- Plus de 8 points de liste sur une slide
- Paragraphes de plus de 6 lignes

---

## Anti-patterns à Éviter

### Slides de récapitulatif verbatim (INTERDIT)

**INTERDIT** : Créer une slide « Récapitulatif » qui recopie mot pour mot les bullets des slides précédentes.

> ❌ Mauvais : une slide finale de chapitre qui liste à nouveau les 4 points déjà présentés un par un.

**Alternative** : terminer le chapitre directement, sans slide de transition ni question ouverte. Les éléments de synthèse ou de transition vont dans les notes du présentateur (`<!-- -->`) de la dernière slide.

**Exception** : Une synthèse est acceptable **uniquement** si elle croise ou reformule des points de chapitres **différents** (ex : synthèse finale de cours).

### Slide de question de transition entre chapitres (INTERDIT)

**INTERDIT** : Ajouter une slide `layout: center` avec une question `> 💬` en fin de chapitre pour faire la transition avec le chapitre suivant.

---

### Slide de contexte métier isolée (INTERDIT)

**INTERDIT** : Créer une slide dédiée uniquement à poser le contexte métier d'un exercice, suivie immédiatement d'une slide avec le code.

**À faire à la place** : Intégrer le contexte dans la **colonne droite** du layout `two-cols-header` de la slide qui affiche le code, avec les `v-click` pour les analyses symptomatiques.

````md
---
layout: two-cols-header
layoutClass: gap-x-4
---

# Titre

Contexte résumé en sous-titre (5-8 mots max)

::left::

```ts
// code ici
```
````

::right::

**Le contexte métier**

- Concept A : **terme clé**
- Concept B : **terme clé**

<div v-click="1">

**Analyse**

- ...

</div>
```

---

## Animations — Règles d'utilisation de `v-click` / `v-clicks`

### Listes à puces informatives

**Règle : nombre de blocs sur la slide**

| Situation                             | Comportement attendu                                                          |
| ------------------------------------- | ----------------------------------------------------------------------------- |
| **1 seul bloc** de liste à puces      | **Pas de `v-click`** — le contenu apparaît directement                        |
| **2 blocs ou plus** sur la même slide | **`v-click` par bloc** — chaque bloc apparaît d'un coup (pas ligne par ligne) |

**Bloc = unité sémantique** : une liste à puces, un paragraphe, une citation, un élément complémentaire (lien, note).

```md
❌ INTERDIT — 1 seul bloc avec v-clicks
<v-clicks>

- Point A
- Point B
- Point C
  </v-clicks>

✅ CORRECT — 1 seul bloc, pas de v-click

- Point A
- Point B
- Point C

✅ CORRECT — 2 blocs, chaque bloc révèle d'un coup

- Point A
- Point B

<v-click>

## Section complémentaire

- Point C
- Point D

</v-click>
```

### Exception : listes ordonnées séquentielles

Une **liste numérotée décrivant un processus étape par étape** (ex : pipeline, cycle de vie) peut utiliser `v-clicks` pour révéler chaque étape progressivement, **même si c'est le seul bloc**, car la progression est pédagogiquement intentionnelle.

```md
✅ CORRECT — processus séquentiel, révélation étape par étape
<v-clicks>

1. Étape A
2. Étape B
3. Étape C

</v-clicks>
```

---

## Code

### Shiki Magic Move

Évolution progressive du code. Syntaxe : 4 backticks `````md magic-move`.

**Bonnes pratiques** :

- Une étape = un concept clairement identifié
- Line highlighting `{5-8}` pour mettre en évidence les changements
- Commentaires guidants dans le code
- **OBLIGATOIRE — synchronisation** : la **première étape est visible au click 0** (sans clic). Un Magic Move à N étapes consomme donc **N-1 clicks**. L'explication de l'étape 1 n'a **pas** de `v-click` ; l'étape 2 → `v-click="1"` ; l'étape k → `v-click="k-1"`.

```md
::right::

**Étape 1** — visible immédiatement, sans v-click

<div v-click="1">

**Étape 2** — …

</div>

<div v-click="2">

**Étape 3** — …

</div>
```

❌ INTERDIT : `v-click="1"` sur l'explication de l'étape 1 → le texte est en retard d'une étape sur le code.

### Line Highlighting

Décortiquer un code ligne par ligne. Syntaxe : `{état_initial|lignes|lignes|all}` avec `|` pour séparer les clicks.

#### États initiaux (click 0 — sans clic utilisateur)

`all` et `none` placés en **premier segment** sont des **états initiaux** : ils s'affichent dès l'arrivée sur la slide, sans consommer de click utilisateur.

| Premier segment                   | Affichage initial            | Usage pédagogique                                        |
| --------------------------------- | ---------------------------- | -------------------------------------------------------- |
| `all`                             | Tout le code highlighté      | Montrer le bloc complet avant de le décortiquer          |
| `none`                            | Code visible sans highlight  | Laisser le code "neutre" avant la découverte progressive |
| `{1-3\|...}` (aucun état initial) | Lignes 1-3 déjà highlightées | À éviter — crée un décalage avec les v-click             |

**RÈGLE** : Toujours commencer par `all` ou `none` pour avoir un état initial propre.

#### Synchronisation avec v-click

Les `v-click` **doivent être numérotés explicitement** (`v-click="N"`) pour garantir la synchronisation.

- État initial (`all` ou `none`) = click 0 → **aucun v-click**
- Premier segment après l'état initial = click 1 → `v-click="1"`
- Deuxième segment = click 2 → `v-click="2"`, etc.

**Exemple correct** (`all` initial + décorticage) :

````md
::left::

```ts {all|1|3|4|5}
import { assertEquals } from "jsr:@std/assert";

Deno.test("nom", () => {
  const result = fn(1);
  assertEquals(result, "1");
});
```
````

::right::

<div v-click="1">

`import { assertEquals }` — l'assertion

</div>

<div v-click="2">

`Deno.test(...)` — déclarer un test nommé

</div>
```

**Exemple correct** (`none` initial + découverte progressive) :

````md
```ts {none|1-3|5-6|8-9|all}

```
````

→ click 1 = lignes 1-3 + `v-click="1"`, click 2 = lignes 5-6 + `v-click="2"`, etc.

#### Pattern all final (OBLIGATOIRE avant slide suivante)

Quand la dernière étape est un **texte de synthèse ou une règle**, ajouter `all` en dernier segment pour récapituler visuellement le code entier.

````md
```ts {none|1-3|5-6|8-9|all}

```
````

→ Le `all` final se synchronise avec le v-click de la règle/synthèse.

#### RÈGLE CRITIQUE : Synchronisation obligatoire

- Chaque segment de highlighting (sauf l'état initial) = **un `v-click="N"` exactement**
- Le contenu du v-click doit expliquer **exactement** les lignes surlignées
- **INTERDIT** : `v-click` sans numéro explicite quand du line highlighting est présent
- **INTERDIT** : Avoir un v-click qui parle de lignes non surlignées à cette étape

##### Numérotation des lignes de code — règle absolue

Les numéros de lignes dans `{all|8|...}` se comptent **à partir de 1 dans le bloc de code**, en incluant toutes les lignes vides. Ils ne correspondent PAS aux numéros de lignes du fichier `.md`.

Avant de valider un line highlighting :

1. Numéroter **chaque ligne du bloc de code** à la main, de 1 à N
2. Vérifier que chaque segment `{...}` pointe bien sur la ligne souhaitée
3. Ne jamais estimer "à l'œil" — une ligne vide oubliée décale toute la numérotation

Exemple d'erreur systématique à éviter :

````md
<!-- Ligne 12 du fichier, mais ligne 1 du bloc de code -->

```tsx {all|8|...}
import ...

function Foo() {
  const x = useX()   // <- ligne 4 du bloc, pas 8
}
```
````

`````

##### Processus de vérification obligatoire

Avant de valider une slide avec du code, compter les segments après l'état initial et s'assurer qu'il existe exactement le même nombre de `v-click="N"` numérotés de 1 à N.

Exemple de vérification :

````md
```tsx {all|8|10-12|all}
// code
`````

```

```

→ 3 segments après `all` initial → il faut exactement `v-click="1"`, `v-click="2"` et `v-click="3"`.

Exemple d'erreur fréquente à éviter :

````md
```tsx {all|1,4|7|8|10-12|14|all}

```
````

→ 6 segments après l'état initial, mais seulement 3 `v-click` à droite. Le résultat : le texte parle d'une ligne qui n'est plus surlignée, ou inversement. La solution : réduire le nombre d'étapes de highlighting ou ajouter des explications intermédiaires.

**Astuce** : générer d'abord le contenu pédagogique (ce qu'on veut dire à chaque étape), puis écrire le highlighting en fonction des blocs de parole, pas l'inverse.

### Quand utiliser quoi ?

| Situation                                        | Outil                                       | Pattern                                                  |
| ------------------------------------------------ | ------------------------------------------- | -------------------------------------------------------- |
| Montrer l'évolution du code (ajout, refactoring) | **Magic Move**                              | 1 `v-click="N"` par étape                                |
| Expliquer un code existant ligne par ligne       | **Line Highlighting**                       | `{all\|lignes\|...\|all}` ou `{none\|lignes\|...\|all}`  |
| Combiner les deux                                | Magic Move + highlighting dans chaque étape | `v-click` pour Magic Move + `{lignes}` dans chaque étape |

---

## Slide Ressources — Format et Qualité

### Format Obligatoire

```md
---
layout: two-cols-header
---

# Ressources pour ce cours

::left::

## [Titre de la colonne gauche]

[emoji] [Titre du lien](URL) - [Description de ce qu'on y trouve réellement]

::right::

## [Titre de la colonne droite]

[emoji] [Titre du lien](URL) - [Description de ce qu'on y trouve réellement]

<!--
Notes pour le présentateur sur comment utiliser ces ressources en cours.
-->
```

**Pas de `v-click`** — toutes les ressources visibles immédiatement.
**Positionnement** : immédiatement après la slide de couverture, avant le lexique.

### Règles de Pertinence

**Le titre doit refléter la source, pas la catégorie** :

| ❌ INTERDIT                    | ✅ CORRECT                               |
| ------------------------------ | ---------------------------------------- |
| `[Documentation](https://...)` | `[MDN Web Docs](https://...)`            |
| `[Tutoriel](https://...)`      | `[React Tutorial officiel](https://...)` |

**La description doit correspondre exactement au contenu de la page** :

| ❌ INTERDIT                | ✅ CORRECT                                              |
| -------------------------- | ------------------------------------------------------- |
| `- Guide Atlassian`        | `- Comment écrire et prioriser des User Stories`        |
| `- Documentation complète` | `- Référence officielle des commandes et configuration` |

**Équilibre** : 2-4 ressources par colonne (max 8 au total). Colonne gauche = références directes, droite = complémentaires.

### Checklist Ressources

- [ ] Layout `two-cols-header` utilisé
- [ ] Chaque titre de lien identifie clairement la source
- [ ] Chaque description correspond au contenu réel de la page liée
- [ ] Aucune ressource hors-sujet ou trop avancée pour un débutant
- [ ] 2 à 4 ressources par colonne (max 8 au total)
- [ ] Notes présentateur présentes si besoin

---

## Slide Lexique — Format et Qualité

### Format Obligatoire

```md
---
layout: two-cols-header
layoutClass: gap-x-6
---

# Lexique

::left::

<TermCard term="TermeA" translation="(Traduction)" definition="Définition concise en une ligne" />

<TermCard term="TermeB" definition="Définition concise en une ligne" />

::right::

<TermCard term="TermeC" translation="(Traduction)" definition="Définition concise en une ligne" />

<!--
Notes présentateur : termes centraux à souligner, ordre de présentation recommandé.
-->
```

**Positionnement** : immédiatement après la slide de ressources, avant le premier chapitre.
**Pas de `v-click`** : tous les termes doivent être visibles dès l'ouverture.

### Règles sur les Termes

**Ordre alphabétique strict** (par terme anglais) — chaque colonne triée indépendamment, ensemble global alphabétique.

**Terme en anglais, traduction uniquement si pertinente** :

- `term` = toujours le terme **anglais**
- `translation` = uniquement si la traduction française apporte de la clarté et est différente du terme anglais

```md
✅ <TermCard term="Inheritance" translation="(Héritage)" definition="..." />
✅ <TermCard term="Abstraction" definition="..." /> ← même mot, pas de traduction
❌ <TermCard term="Module" translation="(Module)" definition="..." /> ← identique, inutile
```

**Définition : une ligne, 10-15 mots maximum** — répondre à "Qu'est-ce que c'est dans le contexte de ce cours ?"

**Équilibre des colonnes** : ±1 terme d'écart. Si > 14 termes, utiliser un scroll :

```md
<div class="h-[420px] overflow-y-auto pr-2">
  <TermCard ... />
</div>
```

Nombre idéal : **6 à 12 termes** au total (3-6 par colonne).

### Checklist Lexique

- [ ] Termes triés alphabétiquement (par terme anglais)
- [ ] `translation` présente uniquement si elle apporte de la clarté
- [ ] Chaque définition tient en une ligne (max 15 mots)
- [ ] Tous les termes sont utilisés dans le cours
- [ ] Aucun terme trop basique ou hors-sujet
- [ ] Colonnes équilibrées (±1 terme)
- [ ] Scroll activé si plus de 14 termes au total
- [ ] Notes présentateur indiquant les termes centraux à souligner

---

## Slide Panorama — Format et Qualité

### Rôle

Le Panorama est un **aide-mémoire**, pas du contenu enseigné : il liste les éléments les plus utilisés d'un concept (directives, méthodes, commandes…) avec un seul lien vers la documentation officielle. Il ne remplace ni n'annonce une explication : il sert de référence pendant et après la séance.

### Format Obligatoire

```md
---
transition: slide-up | slide-down
---

# Panorama : les routes

<script setup>
import routes from '/references/routes'
</script>

<Panorama :items="routes" doc="https://laravel.com/docs/12.x/routing" at="s2-ch1" />

<!--
Survol de 30 s, pas d'explication détaillée : montrer ce qui a été vu (badges « vu ») et où trouver le reste.
Pendant le « À vous », les apprenants peuvent revenir sur cette slide comme aide-mémoire.
-->
```

- H1 : `Panorama : <concept>` (ex. « Panorama : les routes », « Panorama : Blade »)
- `doc` : un **seul** lien, vers la documentation officielle du concept
- `at` : position courante au format `sN-chM` (même convention que les tags Campus Quest) — détermine les badges « vu »
- **Pas de `v-click`** : tout est visible immédiatement
- Note présentateur : survol de ~30 s, pas d'explication détaillée

### Données

Les éléments sont définis dans `courses/<Cours>/references/<concept>.ts` (`export default [ ... ]`), un objet par élément :

```ts
{ name: 'Route::get()', desc: 'Répondre à une lecture (GET)', group: 'Déclarer', seen: 's2-ch1' }
```

- `name` : la syntaxe exacte (affichée en monospace)
- `desc` : **≤ 8 mots**
- `group` : regroupement thématique optionnel (titre en petites capitales)
- `seen: 'sN-chM'` : chapitre où l'élément est **utilisé en livecoding / démo ou en Partie A de l'atelier** (livecoding, code ou Terminal montré sur une slide, critère « À vous ») — pas seulement cité, et **bonus, parties B et C de l'exercice exclus**. Absent = pas encore vu.

**Quand une nouvelle séance utilise un élément, mettre à jour son `seen`** dans le fichier de données. Ne jamais reculer un `seen` existant vers une valeur plus tardive.

### Règles de Placement et de Sélection

- **Placement** : dernière slide de contenu du chapitre, **juste avant la slide « À vous »**.
- Concept réparti sur plusieurs chapitres d'un deck (ex. Blade sur ch2 + ch4) → le Panorama se place après le **dernier** de ces chapitres.
- **Une seule Panorama par concept et par deck** ; un même Panorama peut être repris dans les decks suivants avec `at` mis à jour.
- Un deck peut placer **deux Panoramas dans le même chapitre** quand ce chapitre clôt deux concepts (ex. routes + contrôleur avec `Route::resource`, ou seeders + Artisan) : deux slides consécutives avant « À vous ».
- **Max 24 éléments** (le composant avertit au-delà). Pas de scroll ni de conteneur à débordement : la slide doit tenir entièrement à l'écran et à l'export PDF. Au-delà, scinder en deux Panoramas thématiques. Pas de minimum.
- Sélection = les éléments **les plus utilisés en projet réel**, pas une liste exhaustive de la doc.
- Ne compte **ni** dans les ≈12 slides de densité du chapitre **ni** comme « aperçu » (skill `pedagogie`).

### Checklist Panorama

- [ ] H1 au format `Panorama : <concept>`
- [ ] Placée juste avant la slide « À vous » (ou après le dernier chapitre du concept)
- [ ] Une seule Panorama par concept dans le deck
- [ ] ≤ 24 éléments, descriptions ≤ 8 mots, aucun scroll
- [ ] Un seul lien, vers la documentation officielle
- [ ] `at` correspond au chapitre courant ; `seen` renseigné uniquement pour les éléments utilisés en livecoding/démo ou en Partie A (bonus, parties B et C exclus)
- [ ] Pas de `v-click` ; note présentateur « survol 30 s » présente

---

## Checklist finale — à passer sur chaque slide modifiée

- [ ] **Théorie avant exemple** : la théorie (et son schéma pour un flux) précède la première slide d'exemple de la notion ; une slide « config ↔ effet » quand le code a plusieurs parties aux effets distincts (skill `pedagogie`, « Théorie, schéma, exemple », tableau « Quand l'appliquer »)
- [ ] **Rédaction** : verbes précis, pas de tiret cadratin comme ponctuation par défaut, pas de formule creuse (skill `pedagogie`, `redaction.md`)
- [ ] **Backticks ≠ `<KeyTerm>`** : le code inline (backticks) est réservé au code qu'on tape — vérifier qu'**aucun concept n'est en backticks** et qu'**aucun code tapé n'est en gras ou dans `<KeyTerm>`** (deux visuels = deux rôles)
- [ ] **Schéma + texte** : texte entièrement visible ; schéma large en pleine largeur avec texte dessous ; largeur constante entre les étapes d'un `<v-switch>`
- [ ] **Conclusion d'une slide deux colonnes** : « Retenez… », synthèse ou règle valant pour toute la slide → slot `::bottom::` du layout `two-cols-bottom`, jamais empilée dans la colonne droite
- [ ] **Synchronisation clicks** : autant de `v-click="N"` numérotés que de segments après l'état initial du line highlighting, et `all` en dernier segment si la dernière étape est une synthèse
