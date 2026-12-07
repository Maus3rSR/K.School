---
layout: two-cols-header
layoutClass: gap-x-6
---

# Lexique

::left::

<TermCard term="Build argument" translation="(Argument de build)" definition="Variable passée au build pour configurer l'image, via --build-arg" />

<TermCard term="Container image" translation="(Image de conteneur)" definition="Modèle en lecture seule décrivant tout ce qu'il faut pour exécuter un programme" />

<TermCard term="Container registry" translation="(Registre d'images)" definition="Service qui stocke et distribue des images, comme GHCR" />

<TermCard term="Dockerfile" definition="Fichier de recette qui décrit comment construire une image" />

::right::

<TermCard term="Image layer" translation="(Couche d'image)" definition="Étape figée d'une image ; les identiques sont partagées et mises en cache" />

<TermCard term="Multi-stage build" translation="(Build multi-étapes)" definition="Dockerfile à plusieurs étapes pour ne garder que le résultat final" />

<TermCard term="Port publishing" translation="(Publication de port)" definition="Exposition d'un port du conteneur sur un port de la machine hôte" />

<TermCard term="Running container" translation="(Conteneur en cours)" definition="Instance en cours d'exécution d'une image, isolée de l'hôte" />

<!--
Termes centraux : conteneur (l'instance) ou image (le moule). Cette distinction organise tout le chapitre 2.
« Container image » et « Running container » sont le vocabulaire officiel Docker.
-->
