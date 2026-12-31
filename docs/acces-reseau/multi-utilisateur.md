---
comments: true
description: "Faire fonctionner un même serveur Ollama pour plusieurs personnes : requêtes simultanées, files d’attente, VRAM, contexte, modèles chargés et réglages OLLAMA_NUM_PARALLEL, OLLAMA_MAX_LOADED_MODELS, OLLAMA_MAX_QUEUE et OLLAMA_KEEP_ALIVE."
---
# Utilisation simultanée par plusieurs personnes

Plusieurs utilisateurs peuvent interroger le même serveur d’IA. Il faut distinguer deux couches :

- **Ollama** est un moteur partagé. Il ne connaît pas les utilisateurs, ne sépare pas les historiques et exécute les requêtes avec la puissance disponible.
- **Open WebUI** apporte les comptes, les rôles et des historiques séparés par utilisateur. Les requêtes de tous les utilisateurs passent ensuite par le même Ollama.

Le serveur ne crée pas une nouvelle copie du modèle par utilisateur : le même modèle chargé en VRAM sert toutes les requêtes, selon les réglages de concurrence.

## Que se passe-t-il quand deux personnes demandent en même temps ?

1. La première requête est envoyée à Ollama.
2. Si une place parallèle est disponible, la deuxième requête est traitée en même temps. Sinon, elle attend dans la file.
3. Si le modèle demandé n’est pas chargé et que la VRAM manque, Ollama peut décharger un autre modèle, attendre ou mettre la requête en file selon la configuration.
4. Si la file est pleine, Ollama renvoie une erreur `503 Service Unavailable`.

Conséquences :

- **La vitesse par utilisateur baisse** quand plusieurs générations se partagent le GPU.
- **La VRAM est la limite principale** : poids du modèle, cache KV du contexte et requêtes parallèles.
- **Les réponses peuvent attendre** avant de commencer si la file est occupée.
- **`OLLAMA_KEEP_ALIVE`** garde le modèle en mémoire entre deux requêtes, ce qui évite un rechargement mais occupe la VRAM.

## Paramètres Ollama

| Variable | Rôle | Valeur par défaut documentée |
|---|---|---|
| `OLLAMA_HOST` | Adresse et port d’écoute | `127.0.0.1:11434` |
| `OLLAMA_NUM_PARALLEL` | Nombre de requêtes traitées en parallèle par modèle | `1` sur les backends autres que MLX lorsque non défini ou `0` ; MLX sur Metal choisit une valeur prudente selon la mémoire |
| `OLLAMA_MAX_LOADED_MODELS` | Nombre maximal de modèles chargés simultanément | `3 × nombre de GPU`, ou `3` en inférence CPU ; `1` sur Windows avec GPU Radeon |
| `OLLAMA_MAX_QUEUE` | Taille maximale de la file d’attente avant rejet | `512` |
| `OLLAMA_KEEP_ALIVE` | Durée de maintien du modèle en mémoire | `5m` |
| `OLLAMA_CONTEXT_LENGTH` | Longueur de contexte à charger | `4k` sous 24 Gio de VRAM, `32k` entre 24 et 48 Gio, `256k` au-delà de 48 Gio |

### `OLLAMA_NUM_PARALLEL`

Contrôle le nombre de requêtes qu’un même modèle traite en même temps. La documentation officielle précise que :

- un backend autre que MLX utilise `1` par défaut ;
- MLX sur Metal choisit une valeur prudente selon la mémoire disponible ;
- augmenter cette valeur augmente la mémoire nécessaire ;
- le contexte est multiplié par le nombre de requêtes parallèles : « un contexte de 2K avec 4 requêtes parallèles donne un contexte de 8K ».

Autrement dit, passer à `4` ne multiplie pas seulement les réponses simultanées : cela multiplie aussi le cache KV à réserver.

### `OLLAMA_MAX_LOADED_MODELS`

Contrôle le nombre de modèles différents chargés en mémoire. La documentation précise :

- la valeur par défaut est `3 × nombre de GPU`, ou `3` en CPU ;
- les modèles sont chargés simultanément seulement s’ils tiennent dans la mémoire disponible ;
- si la mémoire est insuffisante, les nouvelles requêtes sont mises en file jusqu’à ce qu’un modèle puisse être chargé ;
- en inférence GPU, un nouveau modèle doit pouvoir tenir entièrement dans la VRAM pour être chargé en parallèle d’un autre.

Pour un serveur avec une seule carte graphique et un seul modèle principal, `OLLAMA_MAX_LOADED_MODELS=1` est souvent plus prévisible : il évite de mélanger deux modèles qui se disputent la VRAM.

### `OLLAMA_MAX_QUEUE`

Quand trop de requêtes arrivent, Ollama met les suivantes en attente. Une fois la file pleine, il répond par une erreur `503` de surcharge. La valeur par défaut documentée est `512`. Sur un petit serveur, une file plus courte permet de signaler la contention plus tôt plutôt que de laisser les utilisateurs attendre longtemps.

### `OLLAMA_KEEP_ALIVE`

Par défaut, un modèle reste chargé **5 minutes** après la dernière requête. Formats acceptés :

- une durée : `10m`, `24h` ;
- un nombre en secondes : `3600` ;
- une valeur négative : garde le modèle chargé indéfiniment (par exemple `-1`) ;
- `0` : décharge le modèle immédiatement après la réponse.

Le paramètre `keep_alive` envoyé par l’API (`/api/generate` ou `/api/chat`) remplace le réglage `OLLAMA_KEEP_ALIVE`. Pour décharger immédiatement un modèle : `ollama stop qwen3:8b`.

### `OLLAMA_CONTEXT_LENGTH`

Le contexte par défaut dépend de la VRAM : environ 4k sous 24 Gio, 32k entre 24 et 48 Gio, 256k au-delà de 48 Gio. Un contexte plus long consomme plus de mémoire. Pour les outils d’agents ou de recherche web, la documentation Ollama recommande au moins 64 000 tokens lorsque la mémoire le permet :

```bash
OLLAMA_CONTEXT_LENGTH=64000 ollama serve
```

## Exemple de configuration pour un petit serveur partagé

Sur Linux avec systemd :

```bash
sudo systemctl edit ollama.service
```

```ini
[Service]
Environment="OLLAMA_HOST=0.0.0.0:11434"
Environment="OLLAMA_NUM_PARALLEL=2"
Environment="OLLAMA_MAX_LOADED_MODELS=1"
Environment="OLLAMA_MAX_QUEUE=64"
Environment="OLLAMA_KEEP_ALIVE=10m"
Environment="OLLAMA_CONTEXT_LENGTH=8192"
```

```bash
sudo systemctl daemon-reload
sudo systemctl restart ollama
```

Ces valeurs sont un **point de départ à adapter**, pas un réglage universel. Sous Windows et macOS, définissez les mêmes variables avec la méthode décrite dans [Configurer Ollama](serveur-ollama.md#configurer-ollama_host).

Méthode de réglage :

1. Commencer avec `OLLAMA_NUM_PARALLEL=1` et `OLLAMA_MAX_LOADED_MODELS=1`.
2. Mesurer avec `ollama ps` et `nvidia-smi` pendant une requête.
3. Augmenter `OLLAMA_NUM_PARALLEL` d’une unité, puis vérifier la VRAM et la vitesse par requête.
4. Revenir en arrière dès que le modèle déborde en RAM (colonne `PROCESSOR` de `ollama ps` indiquant une part CPU) ou que les réponses ralentissent trop.
5. Limiter le nombre de modèles différents utilisés en même temps.

## Plusieurs modèles et répartition des ressources

- **Un modèle lourd** : la VRAM est monopolisée ; les autres utilisateurs attendent ou obtenez une réponse plus lente.
- **Plusieurs modèles légers** : `OLLAMA_MAX_LOADED_MODELS` permet de les garder chargés, mais chacun consomme de la VRAM. Si la mémoire ne suffit pas, Ollama met les requêtes en file.
- **Modèle qui déborde en RAM** : la colonne `PROCESSOR` de `ollama ps` montre le pourcentage CPU/GPU. Un modèle partiellement sur CPU est beaucoup plus lent.
- **Contexte très long** : un seul utilisateur avec un document volumineux peut consommer plus de VRAM que plusieurs utilisateurs avec des prompts courts.

Commandes de diagnostic :

```bash
ollama ps
nvidia-smi
```

`ollama ps` indique les modèles chargés, la taille, le processeur et le contexte. `nvidia-smi` montre la VRAM utilisée et les processus GPU.

## Séparer les historiques utilisateurs

| Solution | Séparation des utilisateurs |
|---|---|
| **Open WebUI** | Comptes séparés, historiques et fichiers par utilisateur, rôles Admin/User/Pending, groupes et permissions |
| **Ollama seul** | Aucune : l’API ne sait pas qui parle |
| **AnythingLLM desktop** | Chaque installation cliente possède sa propre base ; l’application serveur Docker propose protection par mot de passe et mode multi-utilisateur |
| **Chatbox** | Chaque appareil possède son propre historique local |

Avec Open WebUI :

- créez un compte par personne ;
- laissez `DEFAULT_USER_ROLE=pending` et approuvez les comptes ;
- désactivez les inscriptions publiques après création ;
- utilisez les groupes et permissions pour limiter l’accès aux modèles ou aux bases de connaissances ;
- ne partagez pas un compte administrateur ;
- gardez en tête que l’administrateur de l’instance et toute personne ayant accès au serveur ou aux sauvegardes peuvent techniquement lire les données stockées.

## Limites matérielles et bonnes pratiques

- Une seule carte graphique de 8 Go ne peut pas servir confortablement plusieurs modèles lourds en parallèle.
- Privilégiez un modèle principal et une quantification adaptée à la VRAM.
- Utilisez `OLLAMA_KEEP_ALIVE=5m` ou une durée raisonnable plutôt que `-1` en permanence, sauf si le serveur est dédié.
- Surveillez l’apparition de `503` : cela indique une saturation de la file.
- Pour un serveur multi-utilisateur à pleine charge, envisagez un moteur conçu pour le service à grande échelle (par exemple vLLM) ; Ollama reste adapté à un usage domestique et à quelques utilisateurs simultanés.

## Sources

- [FAQ Ollama — concurrence, file, modèles chargés, keep-alive](https://docs.ollama.com/faq)
- [Ollama — longueur de contexte](https://docs.ollama.com/context-length)
- [Ollama — erreurs API](https://docs.ollama.com/api/errors)
- [Open WebUI — utilisateurs et accès](https://docs.openwebui.com/features/authentication-access/)
- [Open WebUI — RBAC](https://docs.openwebui.com/features/authentication-access/rbac/)
- [Open WebUI — variables d’environnement](https://docs.openwebui.com/reference/env-configuration)
