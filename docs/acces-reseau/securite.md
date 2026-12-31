---
comments: true
description: Où s’exécutent les modèles, où sont stockées les conversations et les documents, quels flux réseau circulent et comment protéger une IA locale accessible par le réseau.
---
# Sécurité et confidentialité

Une IA locale accessible par le réseau reste locale **tant que sa configuration le reste**. Trois questions permettent de vérifier une installation :

1. Où s’exécutent les modèles ?
2. Où sont stockées les conversations, les documents et les sauvegardes ?
3. Quels flux réseau et services externes interviennent ?

!!! warning "Local ne signifie pas automatiquement privé"
    Une communication sur le réseau local n’est pas nécessairement chiffrée. Un service ouvert sur le LAN sans authentification peut être utilisé par n’importe quel appareil du réseau. Un connecteur cloud activé dans une interface peut envoyer vos données à l’extérieur depuis un serveur pourtant « local ».

## Où s’exécutent les modèles ?

| Élément | Emplacement |
|---|---|
| Poids des modèles | Sur le disque du **serveur** (dans `~/.ollama/models` pour Ollama) |
| Calculs d’inférence | GPU du **serveur**, ou CPU/RAM si le modèle ne tient pas en VRAM |
| Interface et affichage | Sur le **client** (navigateur, application de bureau) ou sur le serveur pour Open WebUI |
| Requêtes et réponses | Envoyées sur le réseau entre le client et le serveur |

Les appareils clients n’exécutent pas le modèle et n’ont pas besoin de le télécharger. En revanche, chaque prompt, document joint ou image quitte le client pour rejoindre le serveur. Si le serveur est compromis ou partagé avec des personnes non autorisées, ces données peuvent être lues.

## Où sont stockées les conversations et les documents ?

| Solution | Conversations | Documents et base vectorielle |
|---|---|---|
| **Ollama seul (API / CLI)** | Aucun historique côté serveur. Le client ou votre application peut les enregistrer | Aucun stockage de documents |
| **Open WebUI (Docker)** | `webui.db` dans le volume monté sur `/app/backend/data` | `uploads/` et `vector_db/` dans le même volume |
| **Open WebUI (installation Python)** | Dossier défini par `DATA_DIR` | Même dossier `DATA_DIR` |
| **AnythingLLM (bureau)** | `anythingllm.db` dans le dossier `storage` du client | `documents/`, `direct-uploads/` et `lancedb/` dans le dossier `storage` |
| **Chatbox** | Dossier local de l’application sur l’appareil | Fichiers et pièces jointes locaux à l’application |
| **Tailscale / Headscale / WireGuard** | Ne stockent pas les conversations | Configuration, clés et journaux d’accès sur les appareils et le serveur |

Emplacements précis :

- **Open WebUI Docker** : volume nommé `open-webui`, monté sur `/app/backend/data`. `docker volume inspect open-webui` donne le chemin sur l’hôte.
- **AnythingLLM desktop** :
    - Windows : `C:\Users\<utilisateur>\AppData\Roaming\anythingllm-desktop\storage`
    - macOS : `~/Library/Application Support/anythingllm-desktop/storage`
    - Linux : `~/.config/anythingllm-desktop/storage/`
- **Chatbox** :
    - Windows : `%APPDATA%\chatbox\`
    - macOS : `~/Library/Application Support/chatbox/`
    - Linux : `~/.config/chatbox/`
- **Ollama** : modèles et configuration dans `~/.ollama` (macOS/Linux) ou `%HOMEPATH%\.ollama` (Windows). Journaux du serveur dans `~/.ollama/logs` (macOS) ou `%LOCALAPPDATA%\Ollama` (Windows).

## Quels flux réseau ?

| Service | Port et protocole | Écoute | Chiffrement |
|---|---|---|---|
| API Ollama | `11434` TCP | Serveur | Aucun (HTTP) |
| Open WebUI | `3000` TCP sur l’hôte, `8080` dans le conteneur | Serveur | Aucun en HTTP direct |
| SSH | `22` TCP (ou port personnalisé) | Serveur | Oui, tunnel SSH |
| WireGuard | `51820` UDP (port configurable) | Serveur | Oui |
| Tailscale | UDP direct et relais DERP (TCP 443) | Appareils du tailnet | Oui |
| Tailscale Serve | `443` TCP | Serveur, via tailnet | Oui (HTTPS) |
| Reverse proxy HTTPS | `443` TCP | Serveur | Oui (HTTPS) |

Flux typiques :

- **Open WebUI dans Docker avec Ollama sur l’hôte** : navigateur → serveur `3000` (HTTP ou HTTPS) → Open WebUI → `host.docker.internal:11434` (réseau Docker) → Ollama.
- **Open WebUI et Ollama dans le même réseau Docker** : navigateur → `3000` → Open WebUI → `ollama:11434` (réseau interne Docker). Le port `11434` n’est pas publié sur l’hôte.
- **AnythingLLM ou Chatbox sur le client** : application → `http://192.168.1.50:11434` (LAN) → Ollama. Les données stockées restent sur le client, mais les prompts transitent sur le réseau.
- **Accès distant VPN** : appareil → tunnel chiffré → serveur → Open WebUI → Ollama.

### Réseau local et chiffrement

Une communication sur le réseau local **n’est pas nécessairement chiffrée** :

- Une requête HTTP vers `http://192.168.1.50:3000` circule en clair. Un mot de passe Open WebUI envoyé en HTTP est lisible par une personne capable d’observer le réseau.
- Le Wi-Fi WPA chiffre la liaison radio entre l’appareil et la borne, mais pas nécessairement le trafic au-delà de la borne ou une fois le réseau quitté.
- Un réseau filaire Ethernet n’est pas chiffré par défaut.
- Un appareil compromis sur le même LAN peut tenter d’analyser le trafic, d’utiliser le port ouvert ou de lancer des requêtes à votre place.
- Un VPN (Tailscale, WireGuard, tunnel SSH) chiffre le transport entre l’appareil et le serveur, mais ne protège pas une API sans authentification si le VPN est partagé ou mal filtré.
- HTTPS chiffre la navigation jusqu’au serveur, mais uniquement si l’interface est configurée ainsi.

## Risques d’une API sans authentification

L’API Ollama locale n’a ni clé ni mot de passe. Sur un port joignable par le réseau, cela signifie que **toute personne qui atteint l’adresse peut** :

- exécuter des générations illimitées et monopoliser le GPU ;
- lancer des requêtes longues ou volumineuses pour saturer la VRAM, la file d’attente ou le disque ;
- lister les modèles, en télécharger d’autres, ou supprimer des modèles via l’API ;
- lire les réponses aux prompts qu’elle envoie, mais aussi consommer l’électricité et la mémoire de la machine ;
- faire bloquer le service pour les utilisateurs légitimes.

Il n’existe **aucune séparation par utilisateur** dans Ollama : l’API ne sait pas qui envoie une requête. Pour plusieurs personnes, utilisez Open WebUI comme point d’entrée avec des comptes, et gardez Ollama inaccessible ou filtré par le pare-feu.

## Comptes utilisateurs et authentification

Avec Open WebUI :

- Le premier compte créé doit être administrateur : **créez-le immédiatement** après l’installation et protégez-le par un mot de passe solide.
- Désactivez les inscriptions publiques (`ENABLE_SIGNUP=false` ou réglage dans **Paramètres → Authentification**) une fois les comptes créés.
- Laissez `DEFAULT_USER_ROLE=pending` pour que les nouveaux comptes soient approuvés par un administrateur.
- Attribuez les rôles **User** ou **Admin** avec parcimonie ; un administrateur peut modifier les connexions, les clés et les réglages de l’instance.
- Activez l’authentification à deux facteurs (`ENABLE_MFA`) si elle est disponible dans votre version.
- En cas de doute, utilisez **Sign out all devices** pour déconnecter les sessions d’un utilisateur.
- Utilisez `WEBUI_SECRET_KEY` stable et conservez-le secret ; sans lui, les sessions peuvent être invalidées après redémarrage.
- Pour un accès externe, ne laissez pas l’interface accessible sans HTTPS ni VPN.

## Connecteurs cloud et services externes

Une interface locale peut envoyer des données à l’extérieur dès qu’un connecteur est activé. Exemples documentés :

| Produit | Services externes possibles | À vérifier |
|---|---|---|
| **Ollama** | Téléchargement de modèles depuis un registre, modèles cloud si connexion | Rester sur des modèles locaux ; voir ci-dessous |
| **Open WebUI** | Recherche web, Google Drive / OneDrive, extraction externe (Tika, Docling), fournisseurs OpenAI et autres API | Désactiver les recherches et connecteurs non voulus ; vérifier les modèles d’embedding |
| **AnythingLLM** | Fournisseurs LLM cloud, embedders cloud, transcription cloud, connecteurs MCP | Choisir Ollama pour le LLM et les embeddings ; ne pas ajouter de fournisseur cloud |
| **Chatbox** | Service Chatbox AI, modèles cloud facultatifs | Utiliser uniquement le fournisseur Ollama et désactiver les services cloud |
| **Tailscale** | Serveur de coordination Tailscale, relais DERP, Funnel si activé | Comprendre la dépendance ; ne pas activer Funnel |
| **Headscale** | Votre VPS, votre domaine, Let’s Encrypt, DNS | Sécuriser le VPS et le nom de domaine |
| **Docker** | Téléchargement des images depuis un registre | Mettre à jour sciemment ; épingler une version si nécessaire |

Pour Ollama, la documentation permet de désactiver les fonctionnalités cloud :

```bash
OLLAMA_NO_CLOUD=1
```

ou via `~/.ollama/server.json` :

```json
{"disable_ollama_cloud": true}
```

Redémarrez ensuite Ollama. Voir aussi [Confidentialité et sécurité](../confidentialite.md).

### Vérifier ce qui sort réellement

- Lisez les réglages d’administration d’Open WebUI et d’AnythingLLM avant toute utilisation sensible.
- Testez hors ligne : déconnectez temporairement la box ou bloquez les sorties Internet du serveur, puis vérifiez que la fonction essentielle (chat) continue de fonctionner.
- Surveillez les journaux du serveur et, si nécessaire, les connexions sortantes.
- Ne publiez jamais de secrets dans les commentaires du site : ce sont des commentaires publics GitHub (Giscus).

## HTTPS, reverse proxy et VPN

| Solution | Ce qu’elle protège | Ce qu’elle ne remplace pas |
|---|---|---|
| **HTTPS direct** (reverse proxy Caddy/Nginx) | Chiffre le navigateur ↔ serveur | L’authentification et la restriction réseau |
| **Tailscale Serve** | HTTPS vers les appareils du tailnet | Les comptes Open WebUI si plusieurs personnes |
| **VPN** (WireGuard, Tailscale, Headscale) | Chiffre et restreint l’accès au serveur | L’authentification applicative d’Open WebUI |
| **Tunnel SSH** | Chiffre un port précis | L’accès à d’autres services ou le reste du LAN |

Pour Open WebUI derrière un reverse proxy :

- le proxy doit transmettre WebSocket, désactiver le buffering et autoriser les longues requêtes et les gros téléversements ;
- définissez `WEBUI_URL` avec l’URL publique/HTTPS utilisée ;
- limitez `CORS_ALLOW_ORIGIN` à l’origine réellement utilisée au lieu de `*` en production ;
- un certificat Let’s Encrypt nécessite un nom de domaine public ; un certificat interne (par exemple `tls internal` avec Caddy) nécessite d’installer l’autorité locale sur les clients.

Le plus simple pour un accès privé à domicile reste **Tailscale Serve** : HTTPS, aucun port ouvert sur la box, accessible uniquement aux appareils du tailnet.

## Protéger les sauvegardes

Les sauvegardes contiennent souvent tout : conversations, documents, comptes, clés et parfois des clés API en clair.

- **Sauvegardez** le volume Open WebUI (`/app/backend/data`), les dossiers de AnythingLLM ou Chatbox si vous voulez conserver leurs historiques, et la configuration VPN/SSH.
- **Chiffrez** les archives avant de les déposer sur un disque externe ou un service cloud.
- **Restreignez l’accès** aux sauvegardes : un fichier `webui.db` non chiffré est lisible par quiconque y accède.
- **Ne synchronisez pas** en clair un dossier de données d’IA vers un espace cloud partagé.
- **Testez la restauration** au moins une fois : une sauvegarde jamais restaurée n’est pas une sauvegarde vérifiée.
- Les modèles Ollama peuvent être retéléchargés ; leur sauvegarde est souvent facultative, sauf pour un usage hors ligne ou des modèles supprimés du registre.

## Checklist de sécurité

- [ ] Ollama n’écoute pas sur Internet et le port `11434` n’est pas redirigé.
- [ ] Le pare-feu du serveur autorise `11434` uniquement depuis le LAN ou le réseau Docker/VPN nécessaire.
- [ ] Open WebUI est le seul service exposé aux clients.
- [ ] Un compte administrateur solide existe ; les inscriptions publiques sont fermées ou en attente d’approbation.
- [ ] HTTPS est utilisé pour l’accès distant (Tailscale Serve ou reverse proxy).
- [ ] Les connecteurs cloud, la recherche web et les embeddings distants sont désactivés si les données sont confidentielles.
- [ ] Les sauvegardes sont chiffrées, restreintes et testées.
- [ ] Les appareils VPN/SSH inutilisés sont révoqués.
- [ ] Les logiciels (Ollama, Open WebUI, Docker, clients VPN) sont à jour.
- [ ] Vous pouvez expliquer où sont hébergés les modèles, les historiques et les documents.

## Sources

- [Authentification de l’API Ollama](https://docs.ollama.com/api/authentication)
- [FAQ Ollama — configuration et OLLAMA_ORIGINS](https://docs.ollama.com/faq)
- [Ollama — journaux et dépannage](https://docs.ollama.com/troubleshooting)
- [Open WebUI — variables d’environnement](https://docs.openwebui.com/reference/env-configuration)
- [Open WebUI — utilisateurs et accès](https://docs.openwebui.com/features/authentication-access/)
- [Open WebUI — RBAC](https://docs.openwebui.com/features/authentication-access/rbac/)
- [Open WebUI — HTTPS](https://docs.openwebui.com/getting-started/advanced-topics/https)
- [Open WebUI — sauvegardes](https://docs.openwebui.com/tutorials/maintenance/backups)
- [Open WebUI — knowledge et documents](https://docs.openwebui.com/features/knowledge)
- [AnythingLLM — stockage](https://docs.anythingllm.com/installation-desktop/storage)
- [AnythingLLM — accès distant Docker](https://docs.anythingllm.com/installation-docker/remote-access)
- [Chatbox — stockage des données](https://chatboxai.app/en/guide/faq/data-storage)
- [Tailscale — ACL](https://tailscale.com/kb/1018/acls)
- [WireGuard — présentation](https://www.wireguard.com/)
- [Headscale — prérequis](https://headscale.net/stable/setup/requirements/)
