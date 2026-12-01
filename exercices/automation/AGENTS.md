# Exercices Automation — règles pour les agents

À lire avec `courses/Automation/programme.md` (« Format de séance »), `courses/Automation/AGENTS.md` et le skill `exercices`.

## Structure d'un README d'exercice

1. **Charge** : socle (en séance) / sous le capot (à la maison ≈ 45 min) / pour aller plus loin (facultatif), estimations indicatives (rythme rapide ; un étudiant lent met 2 à 3 fois plus)
2. **Étape 0** : contrôle d'environnement (dépôt créé depuis le modèle, `docker version` répond…)
3. **Partie A — Socle (en séance)** : micro-étapes dans l'ordre des chapitres, chacune avec « Chapitre N » ; chaque point de contrôle commence par un **« Prédisez avant de lancer »** et cite son palier de rattrapage (tag `reference` du dépôt public, ou « état du modèle » pour les chapitres sans tag)
4. **Partie B — Sous le capot (à la maison, ≈ 45 min)** : questions qui font expliquer ce qui a été construit, réponses dans `REPONSES.md` à la racine du dépôt de l'étudiant. **Ne jamais la supprimer**
5. **Pour aller plus loin** : défis facultatifs (docker compose, lint, autres actions…)

Budget à la maison : ≈ 45 min (Partie B seule).

## Règles

- **Domaine unique** : Excuses-as-a-Service pour tout — slides, démo et exercices. La diversité porte sur **les étapes** (exemple des slides ≠ consigne), jamais le domaine. Voir la table de `programme.md` (« Résumé des séances »).
- **Jamais de recopie** : une consigne donne un objectif, un lien vers la doc officielle, des fragments à trous et le résultat attendu — jamais le fichier complet montré dans les slides.
- **Compatibilité** : les étudiants ne modifient jamais `src/`, `test/` ni `package.json` (hors Sabotage) ; les noms stables (`Dockerfile`, `.dockerignore`, `.github/workflows/ci.yml`, routes `/health`, `/version`, `/excuses/random`, `REPONSES.md`) ne changent pas d'une séance à l'autre.
- **Rattrapage** : renvoyer vers le tag `reference` (`sX-chY-slug`) du dépôt public `IUT-Metz-Kevin/Excuses-as-a-Service` — jamais vers un tag de K.School ni une solution toute faite.
- **Comptes en séance** : Neon, Render (connexion GitHub), PAT GitHub (`write:packages`) se créent pendant la séance au chapitre concerné ; décrire les gestes au niveau de la doc officielle et marquer « à vérifier au test à blanc » ce qui n'est pas vérifiable.
- **Pas de première installation lourde en séance** : les images Docker (`node`, `postgres`) sont pré-tirées par le formateur ou en tout début de séance.
- **Secrets** : un PAT ou un webhook ne se committe jamais ; les secrets vivent dans GitHub/Render, pas dans le dépôt.
