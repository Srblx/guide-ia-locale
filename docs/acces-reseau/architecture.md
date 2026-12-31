---
comments: true
description: Comprendre la différence entre serveur, client, moteur d’inférence, API, interface graphique, réseau local et accès distant.
---
# Comprendre l’architecture client-serveur

Utiliser une IA locale depuis plusieurs appareils repose sur une idée simple : **un ordinateur fait le travail, les autres se contentent de lui parler**. Cet ordinateur s’appelle le serveur ; les autres sont les clients.

## Les rôles

| Élément | Rôle | Exemple |
|---|---|---|
| **PC serveur** | Héberge les modèles et exécute les calculs sur son GPU | Un PC fixe avec un GPU de 24 Go de VRAM |
| **PC client** | Envoie les requêtes et affiche les réponses | Un ordinateur portable, un téléphone, une tablette |
| **Moteur d’inférence** | Charge les poids du modèle et calcule les tokens | Ollama, llama.cpp, vLLM |
| **API** | Point d’entrée réseau qui reçoit les requêtes et renvoie les réponses | API Ollama sur le port `11434` |
| **Interface graphique** | Écran de discussion lisible par un humain | Open WebUI, AnythingLLM, Chatbox |
| **Réseau local (LAN)** | Relie les appareils de la maison sans passer par Internet | Wi-Fi ou Ethernet de la box |
| **Accès distant** | Permet de joindre le serveur depuis l’extérieur | VPN Tailscale, WireGuard, tunnel SSH |

Deux confusions fréquentes :

- **Le moteur n’est pas l’interface.** Ollama exécute les modèles et expose une API ; il ne fournit pas à lui seul une interface web multi-utilisateurs.
- **L’interface n’exécute pas le modèle.** Open WebUI, AnythingLLM ou Chatbox affichent et organisent les échanges, mais le calcul reste sur le serveur qui héberge Ollama.

## Schéma d’ensemble

Dans l’exemple ci-dessous, un PC équipé d’un GPU exécute Ollama. Un PC Windows, un MacBook, un PC Linux, un smartphone et une tablette utilisent ses modèles par le réseau local.

```mermaid
flowchart LR
    subgraph SERVEUR["PC serveur — GPU"]
        MODELE["Modèles téléchargés<br/>une seule fois"]
        OLLAMA["Ollama<br/>moteur + API port 11434"]
        MODELE --> OLLAMA
    end

    subgraph LAN["Réseau local — LAN"]
        ROUTEUR["Routeur / box"]
    end

    subgraph CLIENTS["Appareils clients"]
        WINDOWS["PC Windows"]
        MAC["MacBook"]
        LINUX["PC Linux"]
        PHONE["Smartphone"]
        TABLETTE["Tablette"]
    end

    WINDOWS -->|"Requête HTTP"| ROUTEUR
    MAC --> ROUTEUR
    LINUX --> ROUTEUR
    PHONE --> ROUTEUR
    TABLETTE --> ROUTEUR
    ROUTEUR -->|"http://192.168.1.50:11434"| OLLAMA
```

## Où sont effectués les calculs ?

**Tous les calculs sont effectués sur le serveur.** Le client envoie un prompt, éventuellement des documents ou des images, puis reçoit du texte. Il n’a pas besoin de GPU puissant ni de VRAM.

Conséquences pratiques :

- **Les modèles ne doivent pas être téléchargés sur chaque appareil.** Seul le serveur possède la copie des poids. Un téléphone n’a donc pas à stocker plusieurs gigaoctets de fichiers.
- **Le client peut être modeste.** Un navigateur suffit pour Open WebUI ; un simple terminal suffit pour l’API ou le client Ollama.
- **Le trafic réseau peut être volumineux.** Une question courte produit une réponse courte, mais joindre un PDF ou une image envoie tout de même son contenu sur le réseau.
- **La vitesse dépend du serveur.** Deux clients qui interrogent le même modèle partagent la même VRAM et la même puissance de calcul. Voir [Utilisation multi-utilisateur](multi-utilisateur.md).
- **Le serveur doit rester allumé.** S’il se met en veille, les clients ne reçoivent plus de réponse.

## Interface, API et réseau : trois couches différentes

| Couche | Question à laquelle elle répond | Exemples |
|---|---|---|
| **Interface** | Comment j’écris et je lis mes échanges ? | Open WebUI, AnythingLLM, Chatbox, terminal |
| **API** | Comment un programme parle-t-il au moteur ? | API native Ollama, API compatible OpenAI |
| **Réseau** | Comment un appareil distant atteint-il le serveur ? | LAN, Tailscale, WireGuard, tunnel SSH |

Un VPN ne fournit **ni interface ni modèle** : il transporte seulement le trafic. De même, Open WebUI ne remplace pas un VPN pour sortir de chez soi.

## Les trois architectures recommandées

### 1. Architecture simple

Un PC serveur exécute Ollama. Un deuxième ordinateur, situé sur le même réseau local de confiance, appelle directement son API. C’est la configuration la plus rapide à mettre en place, adaptée aux tests et à un usage personnel sur un réseau maîtrisé.

```mermaid
flowchart LR
    CLIENT["Deuxième PC<br/>client API, CLI ou script"] -->|"LAN de confiance<br/>HTTP port 11434"| SERVEUR["PC serveur<br/>GPU + Ollama<br/>OLLAMA_HOST=192.168.1.50:11434"]
```

Limites : l’API n’a pas d’authentification, chaque client doit connaître l’adresse IP du serveur, et il n’y a pas d’historique centralisé.

### 2. Architecture domestique recommandée

Le PC serveur exécute Ollama et Open WebUI. Les appareils du domicile ouvrent un navigateur sur `http://192.168.1.50:3000`. L’API Ollama reste sur une interface interne ou le réseau Docker et n’est pas directement exposée aux clients.

```mermaid
flowchart TB
    subgraph APPAREILS["Appareils du domicile"]
        PCWIN["PC Windows"]
        MACBOOK["MacBook"]
        PCLINUX["PC Linux"]
        TELEPHONE["Smartphone"]
        TABLETTE["Tablette"]
    end

    subgraph SERVEUR["PC serveur — 192.168.1.50"]
        OWUI["Open WebUI<br/>port 3000 — comptes utilisateurs"]
        OLLAMA["Ollama<br/>11434 — accès interne uniquement"]
        STOCK[("Stockage persistant<br/>webui.db, uploads, vector_db")]
        OWUI -->|"Réseau Docker / interne"| OLLAMA
        OWUI --> STOCK
    end

    PCWIN -->|"Navigateur — port 3000"| OWUI
    MACBOOK --> OWUI
    PCLINUX --> OWUI
    TELEPHONE --> OWUI
    TABLETTE --> OWUI
```

Avantages : comptes séparés, conversations et documents centralisés, une seule adresse à retenir, API Ollama protégée. Voir [Interfaces graphiques distantes](interfaces-distantes.md).

### 3. Architecture avancée

Pour plusieurs utilisateurs et un usage depuis le domicile **et** l’extérieur : un VPN relie les appareils autorisés au domicile, un reverse proxy ou Tailscale Serve fournit HTTPS, Open WebUI gère l’authentification et les rôles, et Ollama reste interne. Aucun port d’inférence n’est ouvert sur Internet.

```mermaid
flowchart TB
    subgraph EXTERIEUR["Utilisateurs à distance"]
        PORTABLE["Ordinateur portable"]
        MOBILE["Smartphone"]
    end

    subgraph DOMICILE["Domicile — 192.168.1.50"]
        VPN["Passerelle VPN<br/>Tailscale, WireGuard ou Headscale"]
        PROXY["Reverse proxy HTTPS<br/>Tailscale Serve, Caddy ou Nginx"]
        OWUI["Open WebUI<br/>authentification, rôles, permissions"]
        OLLAMA["Ollama<br/>API interne uniquement"]
        STOCK[("Stockage persistant<br/>et sauvegardes chiffrées")]
        VPN --> PROXY
        PROXY --> OWUI
        OWUI --> OLLAMA
        OWUI --> STOCK
    end

    INTERNET(("Internet"))
    PORTABLE -->|"Tunnel chiffré"| VPN
    MOBILE -->|"Tunnel chiffré"| VPN
    INTERNET -.->|"Aucun port 11434 ou 3000 ouvert"| VPN
```

Cette architecture est détaillée dans [Accès distant sécurisé](acces-distant.md) et [Sécurité et confidentialité](securite.md).

## Ce qu’il faut retenir

1. Les modèles et les calculs restent sur le serveur.
2. Les clients n’ont besoin que d’une interface ou d’un accès API.
3. L’API Ollama n’est pas authentifiée : ne l’exposez pas sur Internet.
4. Ouvrir un port sur la box n’est pas une solution de VPN.
5. Pour plusieurs appareils, Open WebUI derrière le réseau local ou un VPN est le point de départ le plus simple.

## Sources

- [Documentation officielle Ollama](https://docs.ollama.com/)
- [FAQ Ollama — configuration du serveur](https://docs.ollama.com/faq)
- [Authentification de l’API Ollama](https://docs.ollama.com/api/authentication)
- [Documentation Open WebUI — démarrage rapide](https://docs.openwebui.com/getting-started/quick-start/)
- [Documentation Tailscale](https://tailscale.com/kb/)
- [Documentation WireGuard](https://www.wireguard.com/)
