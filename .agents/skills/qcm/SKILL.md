---
name: qcm
description: Création d'un QCM pour faire un examen d'un cours, au format d'import texte Evalmee (+ création via MCP evalmee quand disponible). A invoquer lorsque l'on demande de créer un QCM d'un cours.
---

## Livrable

Un fichier `qcm/<sujet>.md` versionné dans le dépôt = **source de vérité** du sujet, en syntaxe d'import texte Evalmee. Si le MCP `evalmee` est disponible, l'examen est aussi **créé directement dans Evalmee** (ce qui débloque les types de questions non importables et le tirage aléatoire).

## Options de l'examen (en-tête du fichier)

Un commentaire HTML en début de fichier déclare les options passées à `create_exam`. **Par défaut, tous les `random_*` sont à `true`** pour tout examen créé :

```markdown
<!-- evalmee
random_sections: true
random_questions: true
random_exercises: true
random_choices: true
grade_scale: 20
time_limit: null
grading_mode: global
-->

# Titre de l'examen
```

Retirer ou passer à `false` les options non souhaitées. `time_limit` est en secondes (multiple de 60), `null` = sans limite.

**Progression de difficulté imposée** (facile → difficile) : `random_questions: false` **et** `random_exercises: false` (via MCP, chaque question isolée est dans son propre exercice : mélanger les exercices mélange les questions), une seule section, `random_choices: true`. Ne pas créer de sections « Partie 1/2/3 » pour porter la difficulté : aucun titre neutre n'existe et un titre parlant (« Bases », « Diagnostic ») annonce le niveau.

**Ces options ne sont réglables qu'à la création** : le MCP n'a pas d'outil pour modifier un examen existant. Les fixer avant `create_exam`.

## Format d'import Evalmee

Le sujet s'importe dans **Evalmee › Créer › Sujet › Importer › Sujet › Evalmee**. Le texte doit respecter exactement cette syntaxe.

### Syntaxe de base

```markdown
# Titre de l'examen

1. Énoncé de la question à choix unique
- mauvaise réponse
+ bonne réponse
- mauvaise réponse
- mauvaise réponse

2. Énoncé de la question à choix multiples
+ bonne réponse 1
- mauvaise réponse
+ bonne réponse 2

3. Question ouverte
::open
```

### Règles strictes

- **Première ligne hors commentaire** : titre de l'examen précédé de `#` — **obligatoire**, sinon l'import échoue (« Unexpected string (1:0) »).
- **Numérotation** : chaque numéro se termine par un point : `1.`, `2.` ou `1.1.`, `1.2.` — `1.1` (sans point final) ou `1)` ne sont **pas** reconnus (erreur « Unknown token for Quiz »).
- **Exercices** : les numéros à deux niveaux (`1.1.`, `1.2.`…) regroupent les questions dans un même exercice affiché sur une page. Pour des questions sur des pages séparées, numéroter `1.`, `2.`, `3.`.
- **Titre d'exercice** : la ligne `1. Titre de l'exercice` précède les sous-questions `1.1.`, `1.2.`… Son énoncé s'écrit entre triples guillemets sur la ligne suivante : `"""Texte"""`.
- **Choix** : `+` = choix correct, `-` = choix incorrect, chacun sur sa propre ligne.
- **Sections** : `## Nom de la section` pour regrouper des parties de l'examen.
- **Complément d'énoncé** : entre trois signes pour cent : `%%% Texte %%%`.
- **Commentaire de correction** : ligne `====` sous les choix, suivie du texte.
- **Ordre de numérotation** : sans importance, les questions sont importées dans le sens de lecture.
- **Échappement** : tout tiret de liste à puces dans un énoncé ou un texte doit être échappé `\-` pour ne pas être lu comme un choix.
- Les choix numérotés par lettre (`A.`, `B.`) ou une ligne « Bonne réponse : B » ne sont **pas** reconnus. Garder les lettres dans le texte du choix si souhaité : `+ (B) Paris`.

### Options de question importables

Sur la ligne qui suit l'énoncé, précédée de `::` :

- `::single` : QCU (un seul choix correct)
- `::open` ou `::ouverte` : question ouverte
- `::vraifaux` : Vrai/Faux — bonne réponse `+ Vrai` ou `+ Faux` (Vrai par défaut si aucun choix)
- `::tableur` : question Tableur
- `::schema` : question Schéma
- `::coefficient(2)` : nombre de points de la question
- `::colonnes(2)` : choix affichés sur 2 colonnes

```markdown
3. L'élasticité-prix d'un bien de première nécessité est généralement faible.
::vraifaux
+ Vrai
```

### Types MCP-only (extensions K.School)

Ces types **ne s'importent pas** : ils sont écrits dans le markdown avec les pseudo-options ci-dessous, **ignorés lors de l'import texte** (laisser un commentaire `<!-- non importé : créé via MCP -->`), et créés via `create_node` à la position prévue.

- `::code` → `question_code`
- `::matching` → `question_matching` — paires écrites `Terme => Définition`
- `::short_answer` → `question_short_answer` — réponse attendue après `==>`
- `::numeric` → `question_numeric` — valeur attendue après `==>`
- `::file_drop` → `question_file_drop`

```markdown
4. Associer chaque commande à son rôle.
::matching
- docker build => Construire une image
- docker ps => Lister les conteneurs actifs
- docker pull => Télécharger une image
<!-- non importé : créé via MCP -->

5. Quelle commande affiche les logs d'un conteneur ?
::short_answer
==> docker logs
<!-- non importé : créé via MCP -->

6. Écrire une fonction Python qui inverse une chaîne.
::code
<!-- non importé : créé via MCP -->
```

## Workflow

1. Lire les slides du cours concerné
2. Identifier les concepts clés à évaluer
3. Créer 20-30 questions (sauf nombre imposé) couvrant tous les sujets, selon « Conception », « Transposition » et « Mises en situation » ci-dessous, en variant les types (QCM, QCU, Vrai/Faux, Ouverte, + Code/Appariement/Réponse courte/Numérique si pertinent)
4. Écrire `qcm/<sujet>.md` : en-tête `<!-- evalmee ... -->` (random_* à true, sauf progression imposée), grille enseignant, `# titre`, syntaxe d'import, pseudo-options `::` pour les types MCP-only
5. Vérifier : numéros terminés par un point, tirets internes échappés `\-`, aucune ligne de code commençant par `-`, un vrai commentaire `====` par question (format ci-dessous, aucun ✓/✗ par option), 2-3 bonnes réponses par question multiple, répartition conforme à la grille, aucun nom du fil rouge (diagnostic « Transposition »)
6. Prévisualiser localement (rendu HTML du fichier) et faire valider par l'utilisateur **avant** toute création dans Evalmee
7. **Si le MCP evalmee est disponible** (après validation) :
   - `create_exam` avec les options de l'en-tête (random_* à true par défaut)
   - `create_node` pour les sections, exercices, questions et choix — y compris les types MCP-only à leur position
   - Pour un tirage aléatoire d'exercices : `exercise_pool` sans `parent_node_id`, exercices dedans, puis `random_exercise` dans une section avec `exercise_pool_id`
   - Une question isolée = un `exercise` sans `name` dans la section, puis la question dedans (position = ordre du fichier)
   - Vrai/Faux : `question_true_false` crée d'office `true` (correct) et `false` ; si la bonne réponse est Faux, passer les deux choix par `update_node`
   - Appariement : `matching_config` complet (`prompts`, `answers`, `pairs`)
   - Commentaire de correction : attribut `comment` de la question, en HTML (`<p>` par paragraphe, `<strong>`, `<code>`, `<pre><code>`). Pour corriger après coup : `update_node` avec `{comment}` seul, reste modifiable tant que `can_edit_grading` est vrai
   - Relire `get_exam_snapshot` et comparer au fichier (nombre, types, bonnes réponses, coefficients, commentaires)
   - **Créer la structure avant toute session** : dès qu'une session existe, l'état passe à `grading_and_tags` et la structure (créer, déplacer, supprimer des nœuds) est verrouillée. Une refonte impose alors de recréer l'examen
   - Donner l'URL de l'éditeur retournée
   - Sinon : le fichier reste importable par copier-coller (hors types MCP-only, à ajouter à la main)

## Conception (avant d'écrire)

- **Nombre de questions et barème** : ceux demandés priment sur la fourchette 20-30. Par défaut 1 point par question, même pour les difficiles (une question difficile est la moins fiable ; la surpondérer amplifie le bruit).
- **Difficulté** : environ 35 % facile (mémoriser/comprendre), 40 % moyen (appliquer : prédire le résultat d'une commande, choisir une configuration), 25 % difficile (analyser : diagnostiquer, combiner deux mécanismes). Socle facile + moyen ≈ 15/20.
- **Format** : alterner réponse unique et réponses multiples. Une question multiple a **2 ou 3 bonnes réponses**, jamais toutes justes, 4-5 choix. Limiter les Vrai/Faux (≈ 10 %, 50 % de hasard). Placer les réponses multiples surtout en moyen et difficile. Appariement : 1 à 3 au plus, réservés au vocabulaire (niveau mémoriser).
- **Travail à la maison** : si une part des questions doit porter sur les parties « Aller plus loin » / « Sous le capot » des exercices, la respecter exactement et la tracer dans la grille.
- **Grille enseignant** : un commentaire HTML `<!-- grille ... -->` en tête liste le périmètre, la répartition (difficulté, formats) et les questions issues du travail maison. Jamais visible des étudiants.

## Transposition (OBLIGATOIRE)

Le QCM vérifie que l'étudiant sait **transposer**, pas qu'il se souvient du TP (même règle que « Diversité des sujets pratiques » du skill `pedagogie`).

- **Interdit** dans les énoncés et les choix : le fil rouge du cours (nom de l'application, des conteneurs, réseaux, images, dépôts, comptes), les renvois « en séance 1 », « au chapitre 3 », « votre camarade du TP », et les noms d'hébergeurs ou services propres au TP quand le mécanisme est générique (préférer « un hébergeur qui tire une image » à un produit précis).
- **Conserver** les outils qui sont l'objet du cours (Docker, GitHub Actions, GHCR…) : on change le **décor** (domaine métier, noms, ports, base de données, langage), pas le **mécanisme** évalué.
- **Pousser le transfert** dans les questions moyennes et difficiles : autre langage ou autre service que ceux du cours (ex. cache des couches avec `requirements.txt` + `pip install` au lieu de `package*.json` + `npm ci` ; Redis ou MySQL au lieu de Postgres).
- **Diagnostic** : avant de finaliser, chercher dans le fichier les noms du fil rouge et les mots « séance », « chapitre », « TP », « camarade » ; seules les questions purement définitionnelles en sont naturellement exemptes.

## Mises en situation avec du code

- Préférer un extrait (commande, sortie, Dockerfile, YAML) qui **montre** la situation à une longue phrase qui la décrit, et demander l'action ou le diagnostic plutôt que la définition. Viser ~40 % de questions avec code, surtout en moyen/difficile (temps de lecture : ~1 min 30 par question).
- **Sorties réelles uniquement** : un message d'erreur approximatif est un piège injuste. Si la sortie exacte n'est pas connue, montrer la commande ou le YAML et décrire l'échec dans l'énoncé.
- **Aucune ligne d'un bloc de code ne doit commencer par `-`** (lue comme un choix) : listes YAML en ligne (`ports: ["5432:5432"]`), continuation de commande sans option en début de ligne, énumérations dans l'énoncé écrites « Équipe A : … » plutôt qu'en puces.
- **Choix clairs** : chaque choix est une affirmation autonome sur un cas concret (« L'équipe A fait de la livraison continue »), pas une hypothèse imbriquée (« Si l'on retire X et qu'un humain fait Y, alors… »).

## Style des questions

- Questions concrètes et contextualisées
- Éviter les négations complexes
- Favoriser les cas pratiques et extraits de code (LaTeX `$...$` pour les maths)
- Réponses incorrectes plausibles (erreurs communes)
- Commentaires de correction (`====`) : voir « Commentaires de correction » ci-dessous
- Varier les types : **Appariement** et **Réponse courte/numérique** sont auto-corrigés et cassent la monotonie des QCM

## Commentaires de correction (`====`)

L'étudiant lit le commentaire **après** l'examen pour comprendre son erreur. Il doit enseigner le mécanisme, pas redire la grille.

- **Interdit** : une ligne ✓/✗ par option qui répète si elle est juste ou fausse (« ✓ X : … », « ✗ Y : … »). Les choix étant mélangés dans Evalmee, ne jamais renvoyer à une position ou une lettre (« la réponse B »).
- **Structure**, en paragraphes de prose (pas de puces : une ligne commençant par `-`, `+`, `#` ou `1.` casse l'import) :
  - **À retenir.** La règle ou le mécanisme en 1-2 phrases, transposable hors du cas de l'énoncé.
  - **Explication.** Le mécanisme appliqué au cas concret : ce qui se passe réellement et pourquoi la ou les bonnes réponses en découlent (pour une question multiple, chaque affirmation juste est justifiée dans le raisonnement).
  - **Piège fréquent.** L'idée fausse derrière le ou les distracteurs les plus tentants, désignée par son contenu : pourquoi elle séduit, pourquoi elle est fausse.
  - **Pour vérifier.** (facultatif) Une commande ou une observation réelle qui permet de le constater soi-même (`docker ps -a`, `docker history`, journal du job…).
- **Longueur** : 60 à 130 mots, pour rester lisible en correction (repère éditorial, pas une contrainte d'Evalmee). Viser 90-110 mots dès la rédaction : dépasser impose une passe de raccourcissement supplémentaire (18 commentaires sur 40 à reprendre lors du QCM Automation). Aucun comportement inventé : même exigence d'exactitude que les énoncés.
- **Coût de l'envoi dans Evalmee** : aucun outil MCP ne modifie plusieurs nœuds d'un coup ni ne lit un fichier ; chaque `update_node` recopie le commentaire HTML entier. Relire et figer tous les commentaires dans `qcm/<sujet>.md` **avant** l'envoi, pour ne pousser qu'une seule fois.

```markdown
====
**À retenir.** Deux conteneurs d'un même réseau Docker se joignent par leur nom, sur le port du conteneur ; `-p` ne sert qu'à exposer un port sur l'hôte.

**Explication.** `api` et `redis` sont sur `meteo-net` : le DNS interne de Docker résout `redis`, et la connexion vers `redis:6379` aboutit sans aucune publication.

**Piège fréquent.** Penser qu'un port non publié est fermé : c'est vrai depuis l'hôte ou l'extérieur, pas entre conteneurs du même réseau.

**Pour vérifier.** `docker network inspect meteo-net` liste les conteneurs attachés, avec leur adresse sur ce réseau.
```
