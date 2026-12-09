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
3. Créer 20-30 questions couvrant tous les sujets, en variant les types (QCM, QCU, Vrai/Faux, Ouverte, + Code/Appariement/Réponse courte/Numérique si pertinent)
4. Écrire `qcm/<sujet>.md` : en-tête `<!-- evalmee ... -->` (random_* à true), `# titre`, syntaxe d'import, pseudo-options `::` pour les types MCP-only
5. Vérifier : numéros terminés par un point, tirets internes échappés `\-`, commentaires `====`
6. **Si le MCP evalmee est disponible** :
   - `create_exam` avec les options de l'en-tête (random_* à true par défaut)
   - `create_node` pour les sections, exercices, questions et choix — y compris les types MCP-only à leur position
   - Pour un tirage aléatoire d'exercices : `exercise_pool` sans `parent_node_id`, exercices dedans, puis `random_exercise` dans une section avec `exercise_pool_id`
   - Donner l'URL de l'éditeur retournée
   - Sinon : le fichier reste importable par copier-coller (hors types MCP-only, à ajouter à la main)

## Style des questions

- Questions concrètes et contextualisées
- Éviter les négations complexes
- Favoriser les cas pratiques et extraits de code (LaTeX `$...$` pour les maths)
- Réponses incorrectes plausibles (erreurs communes)
- Commentaires de correction (`====`) explicatifs et éducatifs
- Varier les types : **Appariement** et **Réponse courte/numérique** sont auto-corrigés et cassent la monotonie des QCM
