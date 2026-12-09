---
name: qcm
description: Création d'un QCM pour faire un examen d'un cours, au format d'import texte Evalmee. A invoquer lorsque l'on demande de créer un QCM d'un cours.
---

## Format d'import Evalmee (format de sortie)

Le sujet s'importe dans **Evalmee › Créer › Sujet › Importer › Sujet › Evalmee**. Le texte produit doit respecter exactement cette syntaxe.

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

- **Première ligne** : titre de l'examen précédé de `#` — **obligatoire**, sinon l'import échoue (« Unexpected string (1:0) »).
- **Numérotation** : chaque numéro se termine par un point : `1.`, `2.` ou `1.1.`, `1.2.` — `1.1` (sans point final) ou `1)` ne sont **pas** reconnus (erreur « Unknown token for Quiz »).
- **Exercices** : les numéros à deux niveaux (`1.1.`, `1.2.`…) regroupent les questions dans un même exercice affiché sur une page. Pour des questions sur des pages séparées, numéroter `1.`, `2.`, `3.`.
- **Titre d'exercice** : la ligne `1. Titre de l'exercice` précède les sous-questions `1.1.`, `1.2.`… Son énoncé s'écrit entre triples guillemets sur la ligne suivante : `"""Texte"""`.
- **Choix** : `+` = choix correct, `-` = choix incorrect, chacun sur sa propre ligne.
- **Sections** : `## Nom de la section` pour regrouper des parties de l'examen.
- **Complément d'énoncé** : entre trois signes pour cent : `%%% Texte %%%`.
- **Commentaire de correction** : ligne `====` (ou `==== Texte`) sous les choix, suivie du texte.
- **Ordre de numérotation** : sans importance, les questions sont importées dans le sens de lecture.
- **Échappement** : tout tiret de liste à puces dans un énoncé ou un texte doit être échappé `\-` pour ne pas être lu comme un choix.

### Options de question

Ajouter une option sur la ligne qui suit l'énoncé, précédée de `::` :

- `::single` : QCU (un seul choix correct)
- `::open` ou `::ouverte` : question ouverte
- `::vraifaux` : Vrai/Faux — indiquer la bonne réponse avec `+ Vrai` ou `+ Faux` (Vrai par défaut si aucun choix)
- `::tableur` : question Tableur
- `::schema` : question Schéma
- `::coefficient(2)` : nombre de points de la question
- `::colonnes(2)` : choix affichés sur 2 colonnes

Sans option, une question suivie de choix `+`/`-` est un QCM.

```markdown
3. L'élasticité-prix d'un bien de première nécessité est généralement faible.
::vraifaux
+ Vrai

4. Calculez l'élasticité à partir du tableau fourni.
::tableur
::coefficient(2)
```

### Limites

Les questions **Code**, **Dépôt de fichier**, **Appariement**, **Réponse courte**, **Réponse numérique** et **Orale** ne s'importent pas au format texte : les signaler à l'utilisateur pour ajout manuel dans l'éditeur, ou via l'import Excel.

Les choix numérotés par lettre (`A.`, `B.`) ou une ligne « Bonne réponse : B » ne sont **pas** reconnus. Garder les lettres dans le texte du choix si souhaité : `+ (B) Paris`.

### Exemple complet

```markdown
# Examen Pluridisciplinaire

## Tests de langue

1. English Test
1.1. ________ interested in viewing an apartment should contact the property manager.
::coefficient(0.5)
- (A) These
+ (B) Those
- (C) This
- (D) That

1.2. A growing ________ in the cosmetics industry is the use of natural ingredients.
::coefficient(0.5)
- (A) product
- (B) scent
- (C) sale
+ (D) trend

## Étude de cas

2. Analyser le modèle stratégique de l'entreprise.
::open
::coefficient(4)

3. Maths | Calculer $A+B$ : $A=\begin{pmatrix}2 & -1 \\ -1 & 2\end{pmatrix}$
::single
- a) $\begin{pmatrix}3 & 2 \\ 0 & -1\end{pmatrix}$
+ b) $\begin{pmatrix}4 & 0 \\ 0 & 2\end{pmatrix}$
- c) Aucune de ces valeurs
====
$A+B = \begin{pmatrix}4 & 0 \\ 0 & 2\end{pmatrix}$
```

## Style des questions

- Questions concrètes et contextualisées
- Éviter les négations complexes
- Favoriser les cas pratiques et extraits de code (LaTeX avec `$...$` pour les maths)
- Réponses incorrectes plausibles (erreurs communes)
- Commentaires de correction (`====`) explicatifs et éducatifs

## Workflow

1. Lire les slides du cours concerné
2. Identifier les concepts clés à évaluer
3. Créer 20-30 questions couvrant tous les sujets
4. Produire le sujet au format d'import Evalmee : `# titre` en première ligne, `+`/`-` pour les choix, options `::` si nécessaire
5. Vérifier : numéros terminés par un point, tirets internes échappés `\-`, mélange de QCM simples/multiples et questions ouvertes
