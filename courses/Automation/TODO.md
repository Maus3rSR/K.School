# TODO — vérifications avant les séances

Dépôt public publié : `main` + `reference` (tags `s1-*`). Rien de S2/S3 n'est publié ; aucun run GitHub réel n'a été fait.

## Avant la S1 (dépôt de test créé via « Use this template »)

- [ ] Le modèle ne contient ni Dockerfile ni workflow
- [ ] Paquet GHCR passé en public après un premier push ; Render le tire sans identifiant
- [ ] Compte Render de test : carte bancaire demandée ? e-mail de confirmation rapide ?
- [ ] Compte Neon de test : connexion GitHub, `DATABASE_URL` avec `sslmode=require`
- [ ] Poste IUT : Docker fonctionnel, droits suffisants, accès à `ghcr.io`, `render.com`, `neon.tech`, `discord.com`

## S2 — pipeline

- [ ] Run réel de `ci.yml` : PR, protection de branche (dispo sur dépôt public ?), merge sur `main`
- [ ] `pull_request:` à valeur nulle dans le `on:` mixte accepté
- [ ] Push GHCR avec `GITHUB_TOKEN`
- [ ] Deploy hook Render avec `imgURL` : code de retour, redéploiement effectif
- [ ] Retour arrière vers un ancien `sha-…`
- [ ] Durées mesurées : réveil de Render, run complet
- [ ] Canal Discord `#deploiements` + webhook : format JSON, messages succès et échec
- [ ] Emplacements d'interface cités (Render « Deploy Hook », GitHub Secrets et Variables)

## S3 — sécurité et Sabotage

- [ ] Publier `sabotage` le jour J : `./publish.sh sabotage` après publication des tags S2 et S3 (`MAX_SEANCE` pour limiter `reference`)
- [ ] URL `raw.githubusercontent.com/IUT-Metz-Kevin/Excuses-as-a-Service/sabotage/…` accessibles
- [ ] SHA épinglés de `docker/login-action` et `docker/build-push-action` ; pull de Trivy et gitleaks sur le runner ; durée du test de fumée
- [ ] Les 4 pièges rejoués : 1-3 bloqués, 4 passe `s3-ch1-security` et est bloqué par `s3-ch2-smoke-test`
- [ ] Valider le `docker push` manuel après le scan (écart au « build-push-action remplace build + push »)
- [ ] Budget 135 min sur 140 (marge 5 min)

## Transverse

- [ ] Rendu visuel des 3 decks (Terminal, Quiz, Steps)
- [ ] QCM (différé)
