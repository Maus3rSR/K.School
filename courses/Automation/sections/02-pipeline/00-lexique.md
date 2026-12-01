---
layout: two-cols-header
layoutClass: gap-x-6
---

# Lexique

::left::

<TermCard term="Branch protection" translation="(Protection de branche)" definition="Règle qui impose des conditions (checks verts) avant de fusionner sur une branche" />

<TermCard term="CI" translation="(Intégration continue)" definition="Tests automatiques à chaque proposition de changement" />

<TermCard term="Deploy hook" translation="(Crochet de déploiement)" definition="URL secrète qui déclenche un déploiement Render par un simple appel HTTP" />

<TermCard term="GitHub Actions" definition="Service qui exécute des workflows YAML hébergés par GitHub" />

<TermCard term="Job" definition="Bloc de travail dans un workflow : un runner, des étapes" />

<TermCard term="Pull request" translation="(PR, demande de fusion)" definition="Proposition de changement relue et testée avant de rejoindre la branche principale" />

<TermCard term="Runner" translation="(Exécuteur)" definition="Machine virtuelle louée par GitHub pour exécuter un job" />

::right::

<TermCard term="Secret" translation="(Secret GitHub)" definition="Valeur chiffrée dans le dépôt, injectée dans les workflows sans être affichée" />

<TermCard term="Service container" translation="(Conteneur de service)" definition="Conteneur auxiliaire (ex. Postgres) fourni au job, joint par localhost" />

<TermCard term="Step" translation="(Étape)" definition="Une commande ou une action dans un job" />

<TermCard term="Variable" translation="(Variable GitHub)" definition="Valeur non secrète du dépôt, injectée dans les workflows" />

<TermCard term="Webhook" definition="URL qui reçoit un appel HTTP pour déclencher une action (ex. message Discord)" />

<TermCard term="Workflow" translation="(Flux de travail)" definition="Fichier YAML décrivant des jobs déclenchés par un événement" />

<!--
Termes centraux : workflow/job/step/runner structurent tout le chapitre 1 ;
secret vs variable est la distinction du chapitre 4 ; pull request est introduite au chapitre 2.
-->
