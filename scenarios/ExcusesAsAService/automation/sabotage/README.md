# Sabotage — le stagiaire du vendredi 17h

Quatre patches anonymisés d'un « stagiaire » qui a poussé sur `main` juste avant le week-end. Chacun passe ou casse une partie différente du pipeline. Le but : apprendre à lire un pipeline rouge, à remonter à la cause, et à écrire une fiche d'incident.

## Scénario

Vendredi 17h04. Le stagiaire pousse 4 commits de « fin de sprint » sur `main`. Le pipeline se lance. Voici ce qui se passe, patch par patch.

| Patch | Ce qu'il fait | Ce qui est censé le bloquer |
|---|---|---|
| `01-test-casse.patch` | `votes += 2` au lieu de `+= 1` dans `ExcusesService.vote` | le job `test` (S2) — le test unitaire « exactement 1 » échoue |
| `02-dependance.patch` | ajoute `minimist@1.2.5` (CVE-2021-44906, CRITICAL) dans `dependencies` + lock | le scan Trivy de l'image (S3 ch1) |
| `03-secret.patch` | ajoute `src/integrations/github.ts` avec un faux `ghp_…` en dur | gitleaks (S3 ch1) |
| `04-piege-qui-passe.patch` | `RANDOM()` → `RAND()` dans `findRandom` (inexistant sous Postgres) | **rien** avant le smoke test — il passe test+lint+build+Trivy+gitleaks, déploie, puis `/excuses/random` renvoie 500. Le smoke test (S3 ch2) le bloque. |

Les patchs 1 à 3 doivent être arrêtés **avant** la mise en ligne. Le patch 4 est le vrai danger : tout est vert, le site est en ligne, et une route entière est cassée.

## Comment les utiliser

Chaque patch s'applique sur l'état `s2-ch5-discord` **et** `s3-ch1-security` (les fichiers touchés — `src/`, `package.json`, `package-lock.json` — sont identiques dans les deux) :

```bash
git apply --check 01-test-casse.patch   # doit passer sans erreur
git apply 01-test-casse.patch           # applique
# … push, regarde le pipeline, reviens en arrière :
git apply -R 01-test-casse.patch
```

Les `.patch` sont aussi publiés sur la branche orpheline `sabotage` du dépôt pour être récupérés en `raw`.

## Fiche d'incident (modèle)

À remplir pour chaque patch. C'est l'artefact de la Partie B de l'exercice.

```markdown
# Fiche d'incident — <titre court>

- **Date / Auteur de la fiche** :
- **Commit / PR incriminé** :
- **Symptôme observé** : (code HTTP, message d'erreur, capture)
- **Job(s) en échec** :
- **Cause racine** : (le fichier + la ligne, pas « le pipeline est cassé »)
- **Garde-fou qui aurait dû l'attraper** : (test / lint / Trivy / gitleaks / smoke test)
- **Pourquoi il est passé** : (couverture de test, dépendance transitive, faux négatif…)
- **Correctif** : (le patch inverse ou le commit de fix)
- **Action préventive** : (règle, test à ajouter, revue à renforcer)
```
