---
comments: true
description: Faire tourner ses modèles sur un PC serveur dédié et les utiliser depuis d’autres ordinateurs, smartphones ou tablettes, sur le réseau local ou à distance.
---
# Accès réseau et serveur IA

Cette section explique comment centraliser les modèles et la puissance de calcul sur un ordinateur dédié — le **serveur** — puis utiliser cette IA depuis vos autres appareils : ordinateur portable, second PC, smartphone ou tablette. Les modèles ne sont téléchargés qu’une fois, sur le serveur ; les appareils clients affichent simplement les réponses.

!!! warning "L’API Ollama locale n’a pas d’authentification"
    La documentation officielle d’Ollama le précise : l’API locale sur le port `11434` ne demande aucune clé ni mot de passe. Toute personne qui peut joindre cette adresse peut utiliser vos modèles et consommer vos ressources.

    - N’exposez **jamais** le port `11434` directement sur Internet (aucune redirection de port sur le routeur).
    - Limitez l’accès au réseau local de confiance ou à un VPN.
    - Pour une utilisation à plusieurs ou à distance, passez par une interface qui gère les comptes, comme Open WebUI, puis par un accès distant sécurisé (Tailscale, WireGuard ou tunnel SSH).

## Parcours de la section

<div class="grid cards" markdown>

-   :material-sitemap:{ .lg .middle } __Comprendre l’architecture client-serveur__

    ---

    Serveur, client, moteur, API, interface et réseau : qui fait quoi.

    [:octicons-arrow-right-24: Architecture client-serveur](architecture.md)

-   :material-server-network:{ .lg .middle } __Configurer Ollama sur le réseau local__

    ---

    Écoute réseau, adresse IP, pare-feu et premiers tests depuis un autre PC.

    [:octicons-arrow-right-24: Configurer Ollama](serveur-ollama.md)

-   :material-monitor-dashboard:{ .lg .middle } __Interfaces graphiques distantes__

    ---

    Open WebUI, AnythingLLM, Chatbox, API directe et client Ollama distant.

    [:octicons-arrow-right-24: Interfaces distantes](interfaces-distantes.md)

-   :material-shield-lock-outline:{ .lg .middle } __Accès distant sécurisé__

    ---

    Tailscale, WireGuard, tunnel SSH et Headscale pour sortir de son domicile.

    [:octicons-arrow-right-24: Accès distant sécurisé](acces-distant.md)

-   :material-lock-outline:{ .lg .middle } __Sécurité et confidentialité__

    ---

    Où circulent et sont stockées vos données ; risques et bonnes pratiques.

    [:octicons-arrow-right-24: Sécurité et confidentialité](securite.md)

-   :material-account-group-outline:{ .lg .middle } __Utilisation multi-utilisateur__

    ---

    Requêtes simultanées, VRAM, contexte et réglages d’Ollama.

    [:octicons-arrow-right-24: Multi-utilisateur](multi-utilisateur.md)

-   :material-lifebuoy:{ .lg .middle } __Dépannage__

    ---

    Connexion refusée, pare-feu, Docker, VRAM, CORS et accès externe.

    [:octicons-arrow-right-24: Dépannage](depannage.md)

</div>

## En résumé

| Élément | Valeur ou principe |
|---|---|
| Serveur | PC équipé du GPU qui exécute Ollama |
| Port de l’API Ollama | `11434` (HTTP, sans authentification) |
| Écoute par défaut | `127.0.0.1:11434` — accessible uniquement en local |
| Écoute sur le réseau | `OLLAMA_HOST=0.0.0.0:11434` (à protéger par le pare-feu) |
| Adresse d’exemple dans ce guide | `192.168.1.50` (adresse privée fictive) |
| Interface recommandée | Open WebUI sur le serveur, port `3000` |
| Accès à distance | VPN (Tailscale, WireGuard, Headscale) ou tunnel SSH |

## Liens avec les autres chapitres

- Installer Ollama et télécharger un premier modèle : [Installer et utiliser Ollama](../ollama.md).
- Choisir une interface locale : [Interfaces avancées](../interfaces.md).
- Garder le contrôle de ses données : [Confidentialité et sécurité](../confidentialite.md).
- Mesurer les performances : [Mesurer les performances locales](../performances.md).
- Intégrer l’IA à d’autres outils : [Usages avancés](../usages.md).

## Sources

- [Documentation officielle Ollama](https://docs.ollama.com/)
- [FAQ Ollama](https://docs.ollama.com/faq)
- [Authentification de l’API Ollama](https://docs.ollama.com/api/authentication)
- [Documentation Open WebUI](https://docs.openwebui.com/)
- [Documentation Tailscale](https://tailscale.com/kb/)
- [Documentation WireGuard](https://www.wireguard.com/)
- [Documentation Headscale](https://headscale.net/)
