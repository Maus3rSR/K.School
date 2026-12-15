# Sabotage — le stagiaire du vendredi 17h

Vendredi 17h04. Un stagiaire pousse 4 commits de « fin de sprint » sur `main`, puis part en week-end. Ton travail : rejouer ses commits dans **ton** dépôt, lire ce que le pipeline en dit, remonter à la cause et écrire une fiche d'incident.

Chaque commit est livré sous forme de **patch** : un fichier texte qui décrit des différences entre deux versions de fichiers. `git apply` l'applique sur ton dépôt, `git apply -R` l'annule.

## Les 4 patchs

| Patch | Message de commit du stagiaire | Lien |
|---|---|---|
| `01-test-casse.patch` | « fix: compteur de votes » | [télécharger](https://raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/01-test-casse.patch) |
| `02-dependance.patch` | « chore: outil de debug » | [télécharger](https://raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/02-dependance.patch) |
| `03-secret.patch` | « feat: client GitHub » | [télécharger](https://raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/03-secret.patch) |
| `04-piege-qui-passe.patch` | « refactor: tirage aléatoire » | [télécharger](https://raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/04-piege-qui-passe.patch) |

À toi de découvrir, pour chacun, quel garde-fou du pipeline l'arrête… ou pas. **Ne lis pas le contenu d'un patch avant de l'avoir poussé** : c'est le pipeline qui doit te dire ce qui ne va pas.

## 1. Télécharger les patchs dans ton projet

À la racine de ton dépôt (Git Bash sous Windows) :

```bash
mkdir -p patches
for p in 01-test-casse 02-dependance 03-secret 04-piege-qui-passe; do
  curl -fsSL -o "patches/$p.patch" \
    "https://raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/$p.patch"
done
ls patches
```

Puis exclus le dossier de Git, **sans toucher au `.gitignore`** :

```bash
echo "patches/" >> .git/info/exclude
git status   # patches/ ne doit pas apparaître
```

Pourquoi ? Les patchs ne doivent jamais être commités : `03-secret.patch` contient un faux jeton que gitleaks détecterait, et le dépôt doit rester identique à celui du stagiaire. `.git/info/exclude` fonctionne comme un `.gitignore`, mais reste sur ta machine.

## 2. Vérifier que les patchs s'appliquent

Pars d'un **working directory propre** : aucune modification en cours, rien à committer.

```bash
git status   # doit afficher « nothing to commit, working tree clean »
```

Si ce n'est pas le cas, committe ou annule tes modifications avant d'aller plus loin : un patch appliqué par-dessus du travail en cours se mélange avec lui.

```bash
for p in patches/*.patch; do git apply --check "$p" && echo "OK $p"; done
```

`--check` ne modifie rien : il dit seulement si le patch s'appliquerait. Les patchs ne touchent que `src/`, `package.json` et `package-lock.json` : ils s'appliquent que ton pipeline soit à l'état de la S2 (`s2-ch5-discord`) ou de la S3 (`s3-ch1-security`).

## 3. Rejouer un patch (1 à 3)

**Avant chaque patch, prédis** dans `REPONSES.md` : quel job va échouer (ou « aucun »), et pourquoi ?

```bash
git status                                # working directory propre
git switch -c sabotage-01                 # une branche par patch
git apply patches/01-test-casse.patch     # applique
git status                                # seuls src/ et package*.json sont modifiés
git add -A
git commit -m "fix: compteur de votes"    # le message du stagiaire
git push -u origin sabotage-01
```

Ensuite :

1. Ouvre une **pull request** vers `main` sur GitHub.
2. Onglet **Actions** : trouve le job rouge, déplie l'étape en échec, repère **la ligne du log** qui explique l'échec.
3. Onglet **Files changed** de la PR : remonte au fichier et à la ligne fautive.
4. Note ton **constat** dans `REPONSES.md` (job, ligne de log, cause) et compare-le à ta prédiction.
5. Ferme la PR **sans la merger**, puis reviens sur `main` :

```bash
git switch main
git branch -D sabotage-01
```

Recommence avec `02-dependance.patch` (branche `sabotage-02`) et `03-secret.patch` (branche `sabotage-03`).

## 4. Le patch 4

Même démarche avec `04-piege-qui-passe.patch` (branche `sabotage-04`), avec deux différences :

1. Si le pipeline de la PR est vert, **merge-la** sur `main` et attends la fin de la mise en ligne.
2. Appelle les routes du site en ligne :

   ```bash
   curl -i https://<APP_URL>/health
   curl -i https://<APP_URL>/excuses
   curl -i https://<APP_URL>/excuses/random
   ```

   Note la route cassée, son code HTTP et le message d'erreur du log Render (onglet **Logs** du service).
3. Fais un **retour arrière** (S2) : redéclenche le deploy hook avec l'`imgURL` du `sha-…` précédent, puis vérifie que le site refonctionne.

**Laisse le patch sur `main`** : il sert à vérifier le smoke test (étape A2.3 de l'exercice). Une fois le smoke test en place et rouge, annule le patch :

```bash
git status   # working directory propre
git apply -R patches/04-piege-qui-passe.patch
git add -A
git commit -m "revert: tirage aléatoire"
git push
```

Le pipeline doit redevenir vert.

## Dépannage

- **`error: patch failed` / `patch does not apply`** : tu n'es pas sur le bon état. Vérifie `git status` (rien en cours), `git log -1` (tu es bien sur `main`), et qu'un patch précédent n'est pas resté appliqué (`git apply -R --check patches/0X-….patch` réussit s'il l'est encore).
- **Sous Windows, tous les patchs échouent** : fins de ligne converties en CRLF. Essaie `git apply --ignore-whitespace patches/0X-….patch`.
- **`patches/` apparaît dans `git status`** : la ligne `patches/` manque dans `.git/info/exclude`.
- **`curl: (22) … 404`** : vérifie l'orthographe du nom du patch dans l'URL.

## Fiche d'incident (modèle)

À remplir dans `REPONSES.md` pour le patch 4 (étape A2.4 de l'exercice), et pour les autres si tu as le temps.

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
