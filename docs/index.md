---
comments: true
template: home.html
hide:
  - navigation
  - toc
description: Le guide francophone pour comprendre, choisir, installer et exploiter les modèles d’intelligence artificielle en local, en toute autonomie.
---

## Quel est votre objectif ?

<div class="gx-objectives" markdown>

- [:material-console: **Installer ma première IA**](debuter.md) Choisir un modèle, l’installer et lancer une conversation.
- [:material-laptop: **Choisir un modèle pour mon PC**](materiel.md) Vérifier la mémoire disponible et la compatibilité.
- [:material-file-document-outline: **Discuter avec mes documents**](rag.md) Interroger des notes et PDF en local.
- [:material-gauge: **Optimiser mes performances**](performances.md) Mesurer la vitesse et ajuster les réglages.
- [:material-server-network: **Créer un serveur IA**](acces-reseau/index.md) Utiliser ses modèles depuis plusieurs appareils.
- [:material-wrench-outline: **Résoudre un problème**](debuter.md#5-resoudre-les-premieres-erreurs) Diagnostic initial, [dépannage réseau](acces-reseau/depannage.md) et [maintenance](maintenance.md).

</div>

## Parcours conseillé

Pour découvrir l’ensemble des notions dans un ordre progressif :

<div class="gx-steps" markdown>

1. **Préparer son ordinateur** — [Matériel et compatibilité](materiel.md) · [Comprendre les modèles](modeles.md) · [Comparer les modèles](benchmarks.md).
2. **Lancer sa première conversation** — [Parcours débutant](debuter.md) · [Ollama](ollama.md) · [Interfaces graphiques](interfaces.md).
3. **Vérifier et protéger** — [Fiabilité et contexte](fiabilite.md) · [Confidentialité](confidentialite.md).
4. **Approfondir les usages** — [RAG](rag.md) · [Performances](performances.md) · [Maintenance](maintenance.md).
5. **Servir plusieurs appareils** — [Accès réseau et serveur IA](acces-reseau/index.md).

</div>

## Explorer le guide

<div class="gx-objectives" markdown>

- [Les bases](bases/index.md) Matériel, vocabulaire, choix des modèles et fiabilité.
- [Installation](installation/index.md) Ollama, Hugging Face, alternatives et interfaces.
- [Exploitation](exploitation/index.md) Performances, confidentialité, usages et maintenance.
- [Accès réseau et serveur IA](acces-reseau/index.md) Configuration, protection et dépannage.
- [Ressources et outils](ressources.md) Formations, comparatifs et logiciels utiles.
- [Questions et communauté](questions.md) Trouver de l’aide et contribuer.

</div>

## Pourquoi l’IA locale ?

<div class="grid cards gx-benefits" markdown>

-   :material-shield-lock-outline:{ .lg .middle } __Confidentialité des données__

    ---

    Vos conversations et documents restent sur votre machine au lieu de transiter par le cloud.

-   :material-wifi-off:{ .lg .middle } __Fonctionnement hors ligne__

    ---

    Continuez à utiliser vos modèles sans connexion Internet une fois qu’ils sont téléchargés.

-   :material-cloud-off-outline:{ .lg .middle } __Indépendance vis-à-vis du cloud__

    ---

    Pas d’abonnement ni d’API imposée : vous n’êtes pas dépendant d’un fournisseur distant.

-   :material-cube-outline:{ .lg .middle } __Liberté de choisir ses modèles__

    ---

    Testez et changez de modèle, de quantification ou de moteur selon vos besoins.

-   :material-memory:{ .lg .middle } __Contrôle des ressources matérielles__

    ---

    Choisissez les modèles en fonction de votre GPU, de votre RAM et de votre espace disque.

-   :material-tune-variant:{ .lg .middle } __Personnalisation des usages__

    ---

    Adaptez les interfaces, les outils et les automatisations à vos propres besoins.

</div>

## Les trois briques

<div class="grid cards gx-concepts" markdown>

-   :material-cube-outline:{ .lg .middle } __Le modèle__

    ---

    Contient les poids appris — c’est le fichier que l’on télécharge.

-   :material-cog:{ .lg .middle } __Le moteur__

    ---

    Exécute ces poids sur votre machine, comme Ollama ou llama.cpp.

-   :material-chat-outline:{ .lg .middle } __L’interface__

    ---

    Permet de dialoguer avec le moteur : terminal, Open WebUI ou application de bureau.

</div>

Ces trois éléments peuvent fonctionner sur la même machine.

```mermaid
flowchart LR
    M["Modèle — poids et quantification"] --> E["Moteur — Ollama, llama.cpp"]
    E --> I["Interface — terminal, Open WebUI"]
    I --> U["Vous"]
```

!!! info "Périmètre"
    Le guide privilégie les modèles de langage et multimodaux exécutés localement. Les services cloud sont facultatifs et doivent rester désactivés pour les usages confidentiels.

## Rejoindre la communauté

<div class="gx-community" markdown>

<div class="gx-community__text" markdown>

Une question, une configuration matérielle à partager, une amélioration à proposer ou une erreur à signaler ? Échangez avec les autres lecteurs et le mainteneur sur GitHub.

- **Poser vos questions** et lire les réponses publiques.
- **Partager vos configurations matérielles** et vos retours d’expérience.
- **Proposer des améliorations** pour le guide.
- **Signaler des erreurs** ou des liens obsolètes.
- **Participer aux discussions GitHub**, ouvertes à tous.

</div>

<div class="gx-community__actions" markdown>

[Poser une question :material-forum:](https://github.com/Srblx/guide-ia-locale/discussions){ .md-button .md-button--primary target=_blank rel=noopener }

[Signaler une erreur :material-bug-outline:](https://github.com/Srblx/guide-ia-locale/issues){ .md-button target=_blank rel=noopener }

[Voir le repository :material-github:](https://github.com/Srblx/guide-ia-locale){ .md-button target=_blank rel=noopener }

</div>

</div>

## Autres projets ASRBL

- [:material-code-tags: **ASRBL Dev**](https://dev.aserbelloni.fr) — Projets de développement.
- [:material-briefcase-outline: **Portfolio**](https://portfolio.aserbelloni.fr) — Découvrez mon parcours et mes réalisations.
