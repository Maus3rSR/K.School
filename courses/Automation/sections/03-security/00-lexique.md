---
layout: two-cols-header
layoutClass: gap-x-6
---

# Lexique

::left::

<TermCard term="CVE" translation="(Common Vulnerabilities and Exposures)" definition="Identifiant public d'une vulnérabilité connue dans un composant" />

<TermCard term="False positive / false négatif" translation="(Faux positif / faux négatif)" definition="Un scanner qui signale une vulnérabilité inexistante / qui rate une vulnérabilité réelle" />

<TermCard term="Gitleaks" definition="Scanner de secrets : repère les jetons, clés et mots de passe commités dans un dépôt" />

<TermCard term="Pinning" translation="(Épinglage)" definition="Figer une dépendance sur une version exacte ou un commit précis au lieu d'un tag flottant" />

<TermCard term="Smoke test" translation="(Test de fumée)" definition="Vérification minimale qu'un déploiement « allume » et répond, avant de le considérer comme bon" />

<TermCard term="Trivy" definition="Scanner de vulnérabilités : inspecte une image, un système de fichiers ou un dépôt à la recherche de CVE" />

::right::

<TermCard term="Vulnérabilité" definition="Faille connue dans une bibliothèque ou un composant, référencée par une CVE" />

<TermCard term="Sévérité" translation="(CRITICAL / HIGH / …)" definition="Niveau de dangerosité d'une CVE, de INFO à CRITICAL" />

<TermCard term="Action épinglée" definition="Action GitHub référencée par SHA de commit complet plutôt que par tag mobile" />

<TermCard term="Patch" definition="Fichier texte qui décrit des différences entre deux versions d'un fichier, applicable avec git apply" />

<TermCard term="Rollback" translation="(Retour arrière)" definition="Redéployer une version précédente après une mise en ligne défectueuse" />

<TermCard term="Supply chain" translation="(Chaîne d'approvisionnement)" definition="L'ensemble des dépendances et outils dont dépend ton application" />

<!--
Le lexique couvre les notions des deux chapitres : scan (Trivy/gitleaks/CVE/sévérité), supply chain (pinning, action épinglée, patch), smoke test et incident (rollback, faux positif/négatif).
-->
