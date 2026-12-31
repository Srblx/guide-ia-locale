---
comments: true
description: Utiliser les modèles hébergés sur le serveur depuis Open WebUI, AnythingLLM, Chatbox, l’API Ollama, l’API compatible OpenAI ou le client Ollama en ligne de commande, avec un comparatif des solutions.
---
# Interfaces graphiques distantes

Le serveur exécute les modèles ; il reste à choisir comment les utiliser depuis les autres appareils. Plusieurs familles de solutions existent :

- une **interface web** installée sur le serveur (Open WebUI) ;
- une **application de bureau** installée sur le client (AnythingLLM, Chatbox) ;
- une **intégration API** dans des scripts ou des outils (Python, JavaScript, n8n, Continue) ;
- le **client Ollama en ligne de commande** pointé vers le serveur.

Le choix de l’interface ne change pas l’endroit où les calculs sont effectués : ils restent sur le serveur Ollama.

## Solution A : Open WebUI

[Open WebUI](https://docs.openwebui.com/) est une interface web complète pour Ollama et d’autres fournisseurs. Installée sur le serveur, elle permet à plusieurs appareils d’utiliser les modèles par simple navigateur, avec des comptes, des historiques et des documents. C’est la solution recommandée pour une utilisation depuis plusieurs appareils.

### Installation avec Docker

Installer Docker sur le PC serveur, puis récupérer une clé de session :

```bash
openssl rand -hex 32
```

Lancer Open WebUI avec la commande de démarrage rapide officielle, en remplaçant la clé par la valeur générée :

```bash
docker run -d \
  -p 3000:8080 \
  --add-host=host.docker.internal:host-gateway \
  -v open-webui:/app/backend/data \
  -e WEBUI_SECRET_KEY=remplacez-par-la-cle-generee \
  --name open-webui \
  --restart always \
  ghcr.io/open-webui/open-webui:main
```

Points importants :

- `-p 3000:8080` expose l’interface sur le port **3000** de l’hôte ; le conteneur écoute sur `8080`. Ne pas écrire `-p 3000:3000`.
- `-v open-webui:/app/backend/data` conserve les conversations, les comptes, les réglages et les documents. Sans ce volume, tout est perdu à la mise à jour ou à la recréation du conteneur.
- `WEBUI_SECRET_KEY` signe les sessions. Conservez cette valeur précieusement.
- `--add-host=host.docker.internal:host-gateway` permet au conteneur de joindre Ollama installé sur la machine hôte.

### Connecter Open WebUI à Ollama

Open WebUI tente automatiquement de joindre Ollama. Par défaut, dans l’image Docker, il utilise `http://host.docker.internal:11434`.

- **Ollama installé sur le serveur, hors Docker** : Ollama doit écouter sur une interface joignable par le conteneur. La documentation Open WebUI précise que, lorsque Open WebUI tourne dans Docker, Ollama doit écouter sur `0.0.0.0` (voir [Configurer Ollama](serveur-ollama.md)). Dans l’administration d’Open WebUI : **Paramètres → Connexions**, ajouter une connexion Ollama avec l’URL `http://host.docker.internal:11434`.
- **Ollama dans un autre conteneur** : utiliser le nom du conteneur sur le même réseau, par exemple `http://ollama:11434`.
- **Autre machine** : renseigner `http://192.168.1.50:11434`.

La variable `OLLAMA_BASE_URL` permet aussi de définir l’adresse au démarrage :

```bash
docker run -d \
  -p 3000:8080 \
  --add-host=host.docker.internal:host-gateway \
  -v open-webui:/app/backend/data \
  -e WEBUI_SECRET_KEY=remplacez-par-la-cle-generee \
  -e OLLAMA_BASE_URL=http://host.docker.internal:11434 \
  --name open-webui \
  --restart always \
  ghcr.io/open-webui/open-webui:main
```

!!! note "Réseau Docker selon le système"
    - **Docker Desktop sous Windows et macOS** fournit le nom `host.docker.internal` pour joindre la machine hôte. L’option `--add-host=host.docker.internal:host-gateway` reste acceptée.
    - **Docker sous Linux** n’a pas ce nom par défaut : l’option `--add-host=host.docker.internal:host-gateway` l’ajoute. L’alternative `--network host` fonctionne sur Linux mais pas de la même manière sous Docker Desktop.
    - **macOS** : Docker ne donne pas accès au GPU Metal aux conteneurs Linux. Pour les performances, installez Ollama nativement sur le Mac et Open WebUI dans Docker, ou installez aussi Open WebUI nativement.

### Architecture recommandée : Ollama non exposé

Pour que seul Open WebUI soit accessible aux clients, le plus propre est de lancer Ollama et Open WebUI dans le même fichier Docker Compose, sur un réseau interne, et de ne publier que le port de l’interface.

```yaml
services:
  ollama:
    image: ollama/ollama:latest
    container_name: ollama
    volumes:
      - ollama:/root/.ollama
    restart: unless-stopped
    # Décommenter pour un GPU NVIDIA sous Linux avec nvidia-container-toolkit :
    # deploy:
    #   resources:
    #     reservations:
    #       devices:
    #         - driver: nvidia
    #           count: all
    #           capabilities: [gpu]

  open-webui:
    image: ghcr.io/open-webui/open-webui:main
    container_name: open-webui
    ports:
      - "3000:8080"
    environment:
      - OLLAMA_BASE_URL=http://ollama:11434
      - WEBUI_SECRET_KEY=${WEBUI_SECRET_KEY}
    volumes:
      - open-webui:/app/backend/data
    depends_on:
      - ollama
    restart: unless-stopped

volumes:
  ollama:
  open-webui:
```

Avec cette configuration, aucun port `11434` n’est publié sur l’hôte : les clients n’atteignent que `http://192.168.1.50:3000`. Le service `ollama` n’est joignable que depuis le réseau Docker interne. Définissez `WEBUI_SECRET_KEY` dans un fichier `.env` à côté du fichier Compose, puis démarrez :

```bash
docker compose up -d
```

Sous Linux, pour que le conteneur Ollama utilise le GPU NVIDIA, le pilote et le NVIDIA Container Toolkit doivent être installés sur l’hôte. Les GPU AMD nécessitent l’image `ollama/ollama:rocm` et le passage des périphériques `/dev/kfd` et `/dev/dri` (voir la [documentation Docker d’Ollama](https://docs.ollama.com/docker)).

### Stockage persistant et sauvegarde

Le volume `open-webui` est monté sur `/app/backend/data`. Il contient notamment :

| Élément | Contenu |
|---|---|
| `webui.db` | Base SQLite : utilisateurs, réglages, conversations |
| `uploads/` | Fichiers envoyés par les utilisateurs |
| `vector_db/` | Base vectorielle pour la recherche dans les documents |
| `cache/` | Données temporaires |

Pour sauvegarder, arrêtez le conteneur ou utilisez une sauvegarde cohérente de SQLite, puis copiez le volume. `docker volume inspect open-webui` indique son emplacement sur l’hôte. Ne sauvegardez pas `cache/` sans nécessité. Consultez aussi [Sécurité et confidentialité](securite.md).

### Premier compte administrateur et gestion des utilisateurs

1. Depuis le serveur ou un autre appareil, ouvrir `http://192.168.1.50:3000`.
2. Au premier lancement, l’écran **Get started with Open WebUI** propose **Create Admin Account**. Le premier compte créé devient administrateur.
3. Une fois l’administrateur créé, les inscriptions publiques se désactivent. L’administrateur peut les réactiver dans **Paramètres → Authentification** (`New Sign Ups`) et choisir le rôle par défaut.
4. Par défaut, `DEFAULT_USER_ROLE` vaut `pending` : les nouveaux comptes attendent l’approbation d’un administrateur. Les rôles principaux sont **Admin**, **User** et **Pending**.
5. Dans **Paramètres → Utilisateurs**, l’administrateur approuve, crée ou désactive les comptes et attribue les rôles.
6. Les autorisations sont additives : un utilisateur cumule les droits de son rôle et de ses groupes. Les ressources (modèles, bases de connaissances) sont privées par défaut et peuvent être partagées avec des utilisateurs ou des groupes.
7. Pour une utilisation multi-utilisateur, ne laissez pas les inscriptions ouvertes sans approbation et exigez des mots de passe solides. Voir [Multi-utilisateur](multi-utilisateur.md).

### Utiliser Open WebUI depuis un autre ordinateur

Depuis un PC Windows, un Mac, un PC Linux, un smartphone ou une tablette connecté au même réseau :

```text
http://192.168.1.50:3000
```

- Autorisez le port TCP `3000` dans le pare-feu du serveur uniquement depuis le réseau local.
- N’ouvrez pas le port `3000` sur Internet : utilisez un VPN ou un accès distant sécurisé.
- Sélectionnez un modèle **installé sur le serveur** dans le sélecteur de modèle. S’il n’apparaît pas, vérifiez la connexion Ollama dans **Paramètres → Connexions** et la liste `ollama list` sur le serveur.
- Les conversations sont enregistrées par utilisateur dans `webui.db`. Les documents peuvent être joints à un message ou placés dans une base de connaissances pour être réutilisés.
- La recherche dans les documents (RAG) utilise un modèle d’embedding configuré par l’administrateur dans les réglages des documents. Pour rester privé, choisissez un modèle d’embedding local et désactivez la recherche web et les connecteurs cloud.

!!! warning "Licence Open WebUI"
    Depuis la version 0.6.6, Open WebUI utilise une licence propre qui impose de conserver la marque « Open WebUI » (avec une exception pour les déploiements de 50 utilisateurs ou moins sur 30 jours). Le code reste gratuit et utilisable en interne. Vérifiez la [page Licence](https://docs.openwebui.com/license/) pour votre cas.

## Solution B : AnythingLLM

[AnythingLLM](https://docs.anythingllm.com/) est une application de bureau (Windows, macOS, Linux) orientée documents et RAG. Elle peut s’installer sur un **ordinateur client** et utiliser l’Ollama distant comme fournisseur de modèles.

### Configuration côté client

1. Installer AnythingLLM sur le PC client.
2. Ouvrir les réglages du fournisseur LLM et choisir **Ollama**.
3. Renseigner l’URL du serveur Ollama :

    ```text
    http://192.168.1.50:11434
    ```

4. Choisir un modèle présent sur le serveur et enregistrer.
5. Pour les embeddings, choisir un fournisseur local (Ollama distant, embeddings intégrés) plutôt qu’un fournisseur cloud.
6. Créer un espace de travail, importer des documents, puis discuter avec eux.

La documentation AnythingLLM précise que la détection automatique ne fonctionne que pour les adresses locales (`127.0.0.1`, `host.docker.internal`, passerelle Docker) : pour un serveur distant, l’URL doit être saisie manuellement.

### Où sont stockées les données ?

Avec AnythingLLM installé sur le client, les conversations, les documents et la base vectorielle restent **sur le client** ; seuls les prompts et le contexte nécessaire sont envoyés au serveur Ollama pour l’inférence.

Emplacements par défaut de l’application de bureau :

| Élément | Emplacement |
|---|---|
| Base de données et historiques | `C:\Users\<utilisateur>\AppData\Roaming\anythingllm-desktop\storage\anythingllm.db` sous Windows |
| Documents et fichiers | dossier `documents` et `direct-uploads` du même dossier `storage` |
| Base vectorielle | dossier `lancedb` |
| Embeddings en cache | dossier `vector-cache` |
| Modèles locaux | dossier `models` |

Sous macOS, le dossier est `~/Library/Application Support/anythingllm-desktop/storage` ; sous Linux, `~/.config/anythingllm-desktop/storage/`.

Si AnythingLLM est installé sur le serveur via Docker, l’accès réseau passe par le port `3001`. Activez la protection par mot de passe ou le mode multi-utilisateur avant de l’ouvrir au réseau. Dans les deux cas, le serveur Ollama doit être joignable depuis AnythingLLM.

### RAG et confidentialité

AnythingLLM découpe les documents en morceaux, calcule des embeddings et interroge la base vectorielle pour fournir les passages pertinents au modèle. Pour un fonctionnement privé :

- utilisez un modèle d’embedding local (Ollama ou intégré) ;
- gardez la base vectorielle locale (`LanceDB`, `Chroma`, `Milvus`) ;
- n’ajoutez pas de fournisseur cloud ni de transcription cloud ;
- vérifiez la licence MIT du projet et les conditions de l’application de bureau.

!!! note "AnythingLLM distant sans VPN"
    Dans cette architecture, le client appelle directement `http://192.168.1.50:11434`. L’API Ollama n’étant pas authentifiée, réservez cela à un réseau local de confiance ou à un VPN. Pour un accès à distance, préférez Open WebUI derrière un VPN.

## Solution C : Chatbox

[Chatbox](https://chatboxai.app/) est une application de chat légère disponible sur Windows, macOS, Linux, iOS, Android et dans le navigateur. Elle peut se connecter à une instance Ollama distante.

### Configurer Ollama dans Chatbox

1. Ouvrir Chatbox.
2. Cliquer sur **Settings** (ou l’icône de menu ☰ sur mobile), puis sur **AI Provider** / **Model Settings**.
3. Cliquer sur **Add Provider** et sélectionner **Ollama**.
4. Renseigner le champ **API Host** avec l’adresse du serveur :

    ```text
    http://192.168.1.50:11434
    ```

5. Enregistrer (**Save settings**).
6. Sélectionner un modèle téléchargé sur le serveur, ou saisir son nom exact (par exemple `qwen3:8b`), puis démarrer la conversation.

Chatbox ne demande pas de clé API pour Ollama, car l’API locale n’en utilise pas.

### Stockage et confidentialité

Chatbox stocke les conversations et réglages sur l’appareil :

| Système | Dossier |
|---|---|
| Windows | `%APPDATA%\chatbox\` |
| macOS | `~/Library/Application Support/chatbox/` |
| Linux | `~/.config/chatbox/` |
| iOS / Android | stockage privé de l’application |

La synchronisation multi-appareils automatique n’est pas prise en charge dans la version documentée : chaque appareil possède son propre historique. Chatbox AI est un service cloud facultatif ; pour un usage strictement local, configurez uniquement le fournisseur Ollama et n’utilisez pas les modèles cloud. Le code de l’application est publié sous licence GPLv3.

## Solution D : utilisation directe de l’API

L’API native d’Ollama et son API compatible OpenAI ne jouent pas le même rôle :

| API | Base URL | Usage |
|---|---|---|
| **API native Ollama** | `http://192.168.1.50:11434/api` | Accès complet aux fonctionnalités Ollama (`/api/generate`, `/api/chat`, `/api/tags`, `/api/embeddings`, gestion des modèles) |
| **API compatible OpenAI** | `http://192.168.1.50:11434/v1` | Utiliser des bibliothèques et outils écrits pour OpenAI avec un serveur Ollama |

### Python — client officiel Ollama

```bash
pip install ollama
```

```python
from ollama import Client

client = Client(host="http://192.168.1.50:11434")

response = client.chat(
    model="qwen3:8b",
    messages=[{"role": "user", "content": "Bonjour, que peux-tu faire ?"}],
)
print(response.message.content)
```

### JavaScript — client officiel Ollama

```bash
npm install ollama
```

```javascript
import { Ollama } from "ollama";

const ollama = new Ollama({ host: "http://192.168.1.50:11434" });

const response = await ollama.chat({
  model: "qwen3:8b",
  messages: [{ role: "user", content: "Bonjour, que peux-tu faire ?" }],
});
console.log(response.message.content);
```

### API compatible OpenAI

L’URL de base est :

```text
http://192.168.1.50:11434/v1
```

La documentation Ollama précise qu’une clé API est requise par les clients OpenAI mais **ignorée** par un serveur local : n’importe quelle valeur factice convient.

```python
from openai import OpenAI

client = OpenAI(
    base_url="http://192.168.1.50:11434/v1",
    api_key="ollama",
)

response = client.chat.completions.create(
    model="qwen3:8b",
    messages=[{"role": "user", "content": "Explique le RAG en deux phrases."}],
)
print(response.choices[0].message.content)
```

Fonctionnalités documentées comme prises en charge :

- `/v1/chat/completions` : streaming, mode JSON, sorties structurées, vision (images en base64 uniquement), outils, raisonnement, `max_tokens`, `temperature`, `seed`, `stop`.
- `/v1/completions`, `/v1/models`, `/v1/embeddings`, `/v1/responses`.
- Endpoints audio : `/v1/audio/speech`, `/v1/audio/transcriptions`, `/v1/audio/translations` selon les versions.

Limites documentées : pas de `tool_choice`, `logit_bias`, `n`, `user` ni de logprobs ; les URL d’images ne sont pas acceptées (utiliser base64) ; `/v1/responses` ne gère pas les requêtes avec état (`previous_response_id`). La taille de contexte ne se règle pas par l’API compatible OpenAI : créez un modèle Ollama avec un Modelfile (`PARAMETER num_ctx`) ou utilisez l’API native.

### n8n

Dans les identifiants Ollama de n8n, le champ **Base URL** vaut par défaut `http://localhost:11434`. Indiquez l’adresse du serveur :

```text
http://192.168.1.50:11434
```

Si n8n et Ollama tournent dans deux conteneurs du même réseau Docker, utilisez plutôt `http://ollama:11434`. Le champ **API Key** est facultatif et ne sert que pour un proxy authentifié.

### Continue dans VS Code

Continue accepte un fournisseur `ollama` et le champ `apiBase` pointant vers une machine distante :

```yaml
models:
  - name: Qwen3 8B
    provider: ollama
    model: qwen3:8b
    apiBase: http://192.168.1.50:11434
    roles:
      - chat
      - edit
```

Le nom du modèle doit correspondre exactement à ce que renvoie `ollama list` sur le serveur. Si Continue affiche `404 model not found`, le tag n’est pas installé sur le serveur.

### Applications compatibles OpenAI

Toute application permettant de personnaliser une URL de base OpenAI peut en principe utiliser `http://192.168.1.50:11434/v1`. Vérifiez que les fonctionnalités dont elle a besoin (outils, vision, JSON structuré, embeddings) figurent dans la liste prise en charge ci-dessus.

!!! warning "Pas d’authentification"
    Les API native et compatible OpenAI sont accessibles sans clé sur le port `11434`. Ne les exposez ni sur Internet ni sur un réseau non maîtrisé.

## Solution E : client Ollama en ligne de commande

Le client Ollama installé sur un deuxième ordinateur peut utiliser les modèles du serveur. Il suffit de lui indiquer l’adresse distante avec `OLLAMA_HOST`. Le modèle n’est alors **pas téléchargé sur le client** : les requêtes sont exécutées par le serveur.

=== "Linux / macOS"

    ```bash
    OLLAMA_HOST=http://192.168.1.50:11434 ollama list

    OLLAMA_HOST=http://192.168.1.50:11434 ollama run qwen3:8b
    ```

    Pour conserver le réglage dans le terminal courant :

    ```bash
    export OLLAMA_HOST="http://192.168.1.50:11434"
    ollama list
    ollama run qwen3:8b
    ```

    Pour revenir au serveur local, supprimez la variable (`unset OLLAMA_HOST`) ou ouvrez un nouveau terminal.

=== "Windows (PowerShell)"

    ```powershell
    $env:OLLAMA_HOST = "http://192.168.1.50:11434"
    ollama list
    ollama run qwen3:8b
    ```

    Définir la variable de façon persistante pour l’utilisateur :

    ```powershell
    setx OLLAMA_HOST "http://192.168.1.50:11434"
    ```

    Fermez puis rouvrez le terminal après `setx`.

=== "Windows (cmd)"

    ```bat
    set OLLAMA_HOST=http://192.168.1.50:11434
    ollama list
    ollama run qwen3:8b
    ```

`ollama list`, `ollama run` et `ollama pull` s’adressent alors au serveur distant. Pour vérifier que le modèle est bien disponible sur le serveur :

```bash
OLLAMA_HOST=http://192.168.1.50:11434 ollama list
```

!!! note "Application graphique officielle Ollama"
    La documentation officielle d’Ollama décrit `OLLAMA_HOST` pour le serveur et son usage dans les commandes CLI (`OLLAMA_HOST=my-server:11434 ollama run …`). Elle ne documente pas de réglage équivalent permettant à l’application graphique officielle de se connecter à un serveur distant. Ne supposez donc pas que l’interface graphique possède les mêmes possibilités que le client en ligne de commande ; vérifiez les réglages de votre version ou utilisez le CLI, Open WebUI ou Chatbox pour l’accès distant.

## Comparatif des solutions

Les solutions n’ont pas toutes la même fonction. Ce tableau compare à la fois des **interfaces**, des **API** et des **solutions réseau**. Un VPN (Tailscale, WireGuard, Headscale, SSH) ne remplace pas une interface ; une interface ne fournit pas à elle seule l’accès depuis Internet.

| Solution | Installation | Interface graphique | Navigateur | Win / Linux / macOS | Mobile | Authentification | Confidentialité | Stockage conversations | LAN | Accès distant | Dépendances externes | Coût / licence |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Ollama CLI** | Simple | Non (terminal) | Non | Oui | Non | Non | Élevée | Aucun (client) | Oui | Via VPN / SSH | Aucune | Gratuit, MIT |
| **Open WebUI** | Moyenne (Docker) | Oui | Oui | Oui (serveur) | Oui (navigateur) | Oui (comptes, rôles) | Élevée si tout reste local | Serveur (volume) | Oui | Via VPN / HTTPS | Aucune si hors ligne | Gratuit, licence Open WebUI |
| **AnythingLLM** | Simple (bureau) | Oui | Partiel (Docker) | Oui | Application mobile séparée | Selon déploiement | Élevée si modèles locaux | Client (bureau) | Oui | Via VPN | Aucune si local | Gratuit, MIT |
| **Chatbox** | Simple | Oui | Oui | Oui | Oui (iOS, Android) | Non | Élevée si Ollama local | Client | Oui | Via VPN | Service Chatbox AI facultatif | Gratuit, GPLv3 |
| **API Ollama** | Technique | Non | Non | Oui | Non | Non | Élevée | Aucun | Oui | Via VPN / SSH | Aucune | Gratuit, MIT |
| **API compatible OpenAI** | Technique | Non | Non | Oui | Non | Non (clé ignorée) | Élevée | Aucun | Oui | Via VPN / SSH | Aucune | Gratuit, MIT |
| **Tailscale** | Simple | Non (réseau) | Non | Oui | Oui | Oui (identité, ACL) | Élevée, coordination externe | Inchangé | Oui | Oui (VPN maillé) | Serveur de coordination Tailscale | Client BSD-3, offre gratuite selon conditions |
| **WireGuard** | Moyenne | Non (réseau) | Non | Oui | Oui | Oui (clés) | Élevée (auto-hébergé) | Inchangé | Oui | Oui (VPN) | Aucune, port UDP à ouvrir | Gratuit, GPLv2 / MIT selon composant |
| **Headscale** | Avancée | Non (réseau) | Non | Oui (clients Tailscale) | Oui | Oui (clés, ACL) | Élevée si auto-hébergé | Inchangé | Oui | Oui (VPN) | Serveur public et domaine à héberger | Gratuit, BSD-3 |
| **Tunnel SSH** | Technique | Non (réseau) | Non | Oui | Oui | Oui (clé SSH) | Élevée | Inchangé | Oui | Oui (ponctuel) | Serveur SSH joignable | Gratuit, OpenSSH |

### Lire ce tableau

- **Interface** : Open WebUI, AnythingLLM et Chatbox servent à dialoguer. Elles affichent les réponses et gèrent éventuellement les historiques.
- **API** : l’API Ollama et l’API compatible OpenAI servent aux scripts et aux intégrations. Elles ne fournissent pas d’écran.
- **Réseau** : Tailscale, WireGuard, Headscale et le tunnel SSH transportent le trafic. Ils ne fournissent ni modèle ni interface.

Pour une utilisation domestique multi-appareils, la combinaison la plus simple est **Open WebUI sur le serveur + pare-feu limité au LAN**. Pour sortir du domicile, ajoutez **Tailscale** (ou WireGuard) et gardez l’API Ollama interne. Voir [Accès distant sécurisé](acces-distant.md).

## Sources

- [Documentation Open WebUI — démarrage rapide](https://docs.openwebui.com/getting-started/quick-start/)
- [Open WebUI — connexion à Ollama](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/starting-with-ollama)
- [Open WebUI — variables d’environnement](https://docs.openwebui.com/reference/env-configuration)
- [Open WebUI — sauvegardes](https://docs.openwebui.com/tutorials/maintenance/backups)
- [Open WebUI — licence](https://docs.openwebui.com/license/)
- [Open WebUI — utilisateurs et accès](https://docs.openwebui.com/features/authentication-access/)
- [AnythingLLM — documentation](https://docs.anythingllm.com/)
- [AnythingLLM — stockage](https://docs.anythingllm.com/installation-desktop/storage)
- [AnythingLLM — connexion Ollama](https://docs.anythingllm.com/ollama-connection-troubleshooting)
- [Chatbox — guide Ollama](https://chatboxai.app/en/guide/byok/ollama)
- [Chatbox — stockage des données](https://chatboxai.app/en/guide/faq/data-storage)
- [Ollama — API native](https://docs.ollama.com/api)
- [Ollama — compatibilité OpenAI](https://docs.ollama.com/api/openai-compatibility)
- [Ollama — client Python](https://github.com/ollama/ollama-python)
- [Ollama — client JavaScript](https://github.com/ollama/ollama-js)
- [n8n — identifiants Ollama](https://docs.n8n.io/integrations/builtin/credentials/ollama/)
- [Continue — guide Ollama](https://docs.continue.dev/guides/ollama-guide)
- [Ollama — documentation Docker](https://docs.ollama.com/docker)
