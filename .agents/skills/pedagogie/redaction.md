# Rédaction en français — règles K.School

Le texte visible des slides, des exercices et des notes est écrit dans un français précis et naturel. Un apprenant qui relit seul doit comprendre **ce qu'on fait et pourquoi** sans l'oral du formateur.

Ces règles s'appliquent au texte des cours : slides, notes du présentateur, README d'exercice, `programme.md`. Elles ne s'appliquent pas au code, aux sorties de commande ni aux citations.

## R1 — Un verbe précis plutôt qu'un verbe passe-partout

Un verbe flou oblige le lecteur à deviner l'action. On nomme l'action réelle : est-ce stocké, déclaré, exécuté, configuré ?

| À éviter | Pourquoi | Remplacer par (selon le sens) |
|---|---|---|
| « X vit dans Y » | calque de l'anglais *lives in* | est **défini / déclaré / stocké / rangé / enregistré** dans, **se trouve** dans |
| « X vit sur une branche » | idem | est **enregistré** sur une branche |
| « gérer » (sans complément précis) | ne dit pas l'action | **créer, valider, stocker, afficher, supprimer**… |
| « faire tourner » (ambigu) | | **exécuter, lancer, démarrer** |
| « jouer » une commande | anglicisme (*play*) | **exécuter, relancer** |
| « supporter » une fonctionnalité | faux ami (*support*) | **prendre en charge, accepter** |
| « adresser » un problème | faux ami (*address*) | **traiter, résoudre** |
| « impacter » | | **toucher, modifier, avoir un effet sur** |
| « faire sens » | calque (*make sense*) | **avoir du sens, être logique** |

« Adresser un conteneur **par son nom** » (au sens réseau : désigner une adresse) reste correct.

## R2 — Le tiret cadratin n'est pas une ponctuation par défaut

Le tiret cadratin (« — ») est rare en français. Dans les textes générés, il remplace souvent une virgule, un deux-points ou un point, et alourdit la lecture.

- **Dans une phrase** : utiliser la ponctuation qui dit la relation. Explication ou conséquence → deux-points ; ajout → virgule ou parenthèses ; nouvelle idée → point.
- **Dans une liste « terme — explication »** : utiliser le deux-points (`-d` : détaché).
- **Toléré** : une incise unique et voulue dans une phrase longue, au plus une par slide.

❌ « Le runner est jetable — il naît pour le job, meurt après. »
✅ « Le runner est jetable : il naît pour le job et disparaît après. »

## R3 — Pas de formule creuse

Une phrase doit apporter une information. Supprimer ou réécrire :

- les formules d'emphase sans contenu : « C'est le cœur de… », « Tout est là », « Et c'est là que la magie opère » ;
- les slogans sans verbe qui remplacent une explication (« Vert ou rouge, tout de suite ») quand ils sont seuls ; un titre court est permis si la slide explique ;
- le « on » flou quand le sujet compte : préciser **qui** agit (le runner, GitHub, Docker, vous).

## R4 — Une phrase, une idée

- Une phrase de slide tient en **25 mots au plus**. Au-delà, couper en deux.
- Pas d'empilement de parenthèses et d'incises dans la même phrase.
- Le sujet et le verbe arrivent tôt ; la condition (« si… ») avant la conséquence.

## R5 — Typographie française

- Guillemets français « … » avec espaces intérieures dans la prose (les guillemets droits restent dans le code).
- Espace avant `:` `;` `?` `!` dans la prose.
- Majuscules accentuées (« À vous », « État »).
- Nombres et unités : « 3 min », « 45 s », « 96 Mo ».

## R6 — Termes techniques anglais

On garde le terme anglais quand c'est celui que l'apprenant tapera ou lira dans l'outil (*runner*, *workflow*, *pull request*, *job*). On le définit au premier usage (lexique ou `<Definition>`), puis on l'emploie toujours de la même façon (pas « runner » puis « exécuteur » puis « agent »).

## Contrôle rapide

```bash
grep -nE '\bvi(t|vent)\b|—|C.est le cœur|\b(supporte|adresse|impacte)' <fichiers>
```

Chaque occurrence est examinée : le contrôle trouve des candidats, il ne décide pas seul.
