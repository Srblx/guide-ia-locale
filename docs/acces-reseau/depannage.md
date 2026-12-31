---
comments: true
description: "FAQ technique pour diagnostiquer les problèmes d’accès réseau à Ollama et Open WebUI : connexion refusée, pare-feu, Docker, VRAM, CORS, authentification et accès distant."
---
# Dépannage

Cette FAQ regroupe les problèmes les plus fréquents. Pour chaque cas : le symptôme, la méthode de diagnostic et la solution. Commencez toujours par vérifier **depuis le serveur** que le service fonctionne, puis **depuis le client** que le réseau le joint.

## Connection refused

**Symptôme** : `curl: (7) Failed to connect to 192.168.1.50 port 11434: Connection refused`.

**Diagnostic** :

1. Sur le serveur, vérifier qu’Ollama tourne :

    ```bash
    ollama list
    ```

2. Vérifier l’adresse d’écoute :

    ```bash
    # Linux
    ss -lntp | grep 11434

    # macOS
    lsof -nP -iTCP:11434 -sTCP:LISTEN
    ```

    ```powershell
    # Windows
    Get-NetTCPConnection -LocalPort 11434 -State Listen |
      Select-Object LocalAddress, LocalPort, OwningProcess
    ```

3. Si `LocalAddress` vaut `127.0.0.1` ou `::1`, Ollama n’écoute que sur la boucle locale.

**Solution** : configurer `OLLAMA_HOST=0.0.0.0:11434` (ou l’adresse IP du serveur) puis redémarrer Ollama. Voir [Configurer Ollama](serveur-ollama.md#configurer-ollama_host). Vérifier aussi que le client utilise bien l’adresse du **serveur** et non `localhost`.

## Connection timeout

**Symptôme** : la commande reste bloquée puis affiche `Connection timed out` ou `Operation timed out`.

**Diagnostic** :

1. Depuis le client, tester la joignabilité de base :

    ```bash
    ping 192.168.1.50
    ```

2. Vérifier que le client et le serveur sont sur le même réseau et le même sous-réseau (par exemple `192.168.1.x`).
3. Vérifier l’adresse IP actuelle du serveur (`ipconfig`, `ip addr`, `ipconfig getifaddr en0`).
4. Vérifier le pare-feu du serveur et l’isolation des clients Wi-Fi sur le routeur.

**Solution** : corriger l’adresse IP, autoriser le port dans le pare-feu uniquement depuis le sous-réseau local (voir [Pare-feu](serveur-ollama.md#configurer-le-pare-feu)), désactiver l’isolation des clients ou déplacer les appareils sur le même réseau de confiance. Un timeout vient rarement d’Ollama lui-même : c’est un problème de réseau ou de filtrage.

## Adresse IP incorrecte

**Symptôme** : `Connection refused` ou `timeout` alors qu’Ollama fonctionne.

**Diagnostic** :

- Comparer l’adresse utilisée par le client avec l’adresse actuelle du serveur.
- Attention aux interfaces multiples : VPN, Docker (`172.17.x.x`), Wi-Fi invité, interface virtuelle.
- Vérifier que l’adresse n’est pas une adresse publique ni `0.0.0.0`.

**Solution** : utiliser l’adresse de l’interface active du serveur sur le LAN, puis créer une réservation DHCP dans le routeur pour qu’elle ne change plus. Voir [Trouver l’adresse IP](serveur-ollama.md#trouver-ladresse-ip-du-serveur).

## Port bloqué par le pare-feu

**Symptôme** : `ping` fonctionne mais le port `11434` ou `3000` ne répond pas ; `Connection refused` ou timeout.

**Diagnostic** :

- Windows : `Get-NetFirewallRule` et profil réseau actif (Privé/Public).
- Linux : `sudo ufw status`, `sudo firewall-cmd --list-all`.
- macOS : Réglages Système → Réseau → Pare-feu → Options.
- Depuis le client : `curl -v http://192.168.1.50:11434/api/tags`.

**Solution** : autoriser le port TCP `11434` (ou `3000`) uniquement depuis le sous-réseau local ou l’appareil autorisé. Ne jamais désactiver le pare-feu entier ni ouvrir le port à toutes les sources sans nécessité. Voir [Configurer le pare-feu](serveur-ollama.md#configurer-le-pare-feu).

## Ollama accessible uniquement depuis localhost

**Symptôme** : `curl http://localhost:11434/api/tags` fonctionne sur le serveur, mais `http://192.168.1.50:11434/api/tags` échoue depuis le client.

**Diagnostic** : la commande d’écoute (`ss`, `lsof`, `Get-NetTCPConnection`) montre `127.0.0.1:11434` ou `[::1]:11434`.

**Solution** : définir `OLLAMA_HOST=0.0.0.0:11434` ou `OLLAMA_HOST=192.168.1.50:11434`, puis **redémarrer entièrement Ollama** (service systemd, application tray ou `launchctl`). Vérifier ensuite que l’adresse d’écoute a changé avant de retester depuis le client.

## Modèle absent du serveur

**Symptôme** : la requête renvoie `404` avec un message du type `model "qwen3:8b" not found`, ou le modèle n’apparaît pas dans le sélecteur.

**Diagnostic** : sur le serveur, lister les modèles et comparer le tag exact :

```bash
ollama list
```

**Solution** : installer le modèle sur le serveur :

```bash
ollama pull qwen3:8b
```

Vérifier que le client ne pointe pas vers une autre instance Ollama (par exemple un Ollama local sans modèles) et que le nom est exact, majuscules et tag compris. Pour un client CLI, `OLLAMA_HOST=http://192.168.1.50:11434 ollama list` doit montrer les modèles du serveur.

## Open WebUI ne détecte pas Ollama

**Symptôme** : Open WebUI affiche une erreur de connexion ou aucun modèle n’apparaît.

**Diagnostic** :

1. Dans Open WebUI, ouvrir **Paramètres → Connexions** (administration) et vérifier l’URL Ollama.
2. Si Open WebUI est dans Docker et Ollama sur l’hôte, l’URL doit être :

    ```text
    http://host.docker.internal:11434
    ```

3. Si Ollama est dans un autre conteneur du même réseau Docker :

    ```text
    http://ollama:11434
    ```

4. Vérifier les journaux :

    ```bash
    docker logs open-webui
    docker logs ollama
    ```

5. Vérifier qu’Ollama écoute bien sur une adresse joignable depuis le conteneur.

**Solution** :

- Sur Linux, ajouter `--add-host=host.docker.internal:host-gateway` au conteneur Open WebUI.
- Pour Ollama installé sur l’hôte, configurer `OLLAMA_HOST=0.0.0.0:11434` et autoriser le port `11434` depuis le réseau Docker dans le pare-feu.
- Préférer un fichier Docker Compose avec un réseau commun et `OLLAMA_BASE_URL=http://ollama:11434` pour éviter ces problèmes. Voir [Interfaces distantes](interfaces-distantes.md#architecture-recommandee-ollama-non-expose).

## Problèmes réseau Docker

**Symptômes** : Open WebUI ne joint pas Ollama, la page ne charge pas, les conversations ne persistent pas.

**Diagnostic et solutions** :

| Problème | Cause | Solution |
|---|---|---|
| `localhost:11434` ne répond pas depuis le conteneur | `localhost` désigne le conteneur lui-même | Utiliser `host.docker.internal` (Docker Desktop, ou Linux avec `--add-host`) ou le nom du service Compose |
| Page inaccessible sur `3000` | Mauvais mappage de port | Utiliser `-p 3000:8080`, pas `-p 3000:3000` |
| Données perdues après mise à jour | Volume absent | Toujours monter `-v open-webui:/app/backend/data` |
| Ollama dans Docker n’utilise pas le GPU | Pas de passage GPU | Linux : `--gpus=all` + NVIDIA Container Toolkit ; AMD : image `rocm` et `/dev/kfd`, `/dev/dri` |
| Conteneur sans accès à l’hôte sous Linux | `host.docker.internal` absent | `--add-host=host.docker.internal:host-gateway` ou `extra_hosts` en Compose |
| Ollama sur macOS en Docker est lent | Pas d’accès GPU Metal dans Docker | Installer Ollama nativement sur macOS |

## Changement d’adresse IP après redémarrage

**Symptôme** : l’accès fonctionnait, puis ne fonctionne plus après un redémarrage ou une reconnexion.

**Diagnostic** : comparer l’adresse actuelle du serveur avec celle configurée dans les clients. Si `OLLAMA_HOST` contient une adresse IP précise qui n’existe plus, Ollama peut échouer à démarrer ou écouter sur une mauvaise interface.

**Solution** :

1. Créer une réservation DHCP dans le routeur pour le serveur.
2. En attendant, mettre à jour `OLLAMA_HOST` et les URL des clients.
3. Pour un serveur avec interface variable, utiliser `0.0.0.0:11434` et limiter l’accès par le pare-feu plutôt que de lier une adresse précise.

## Réponses lentes

**Symptômes** : première réponse lente, puis rapide ; ou toutes les réponses lentes ; ou ralentissement quand plusieurs personnes utilisent l’IA.

**Diagnostic** :

```bash
ollama ps
nvidia-smi
```

- Première requête lente : chargement du modèle en VRAM normal.
- Colonne `PROCESSOR` avec une part CPU importante : le modèle ne tient pas entièrement en VRAM.
- Plusieurs requêtes simultanées : le GPU se partage entre elles.
- Long contexte ou gros document : plus de tokens à traiter.
- Modèle trop gros ou quantification trop élevée.

**Solution** : choisir un modèle plus petit ou une quantification plus basse, réduire le contexte, limiter `OLLAMA_NUM_PARALLEL`, garder un seul modèle chargé, fermer les autres applications GPU. Voir [Performances](../performances.md) et [Multi-utilisateur](multi-utilisateur.md).

## Saturation de la VRAM

**Symptômes** : lenteur extrême, déchargement/rechargement de modèles, messages d’erreur GPU ou mémoire insuffisante dans les journaux.

**Diagnostic** :

```bash
ollama ps
nvidia-smi
```

Vérifier la colonne `PROCESSOR` et la VRAM utilisée. Les journaux du serveur donnent plus de détails (`journalctl -u ollama`, `~/.ollama/logs/server.log`, `%LOCALAPPDATA%\Ollama`).

**Solution** :

- Ne charger qu’un seul modèle : `OLLAMA_MAX_LOADED_MODELS=1`.
- Réduire `OLLAMA_NUM_PARALLEL` à `1`.
- Réduire `OLLAMA_CONTEXT_LENGTH` ou la longueur de contexte du modèle.
- Utiliser une quantification Q4 ou un modèle plus petit.
- Décharger immédiatement un modèle : `ollama stop qwen3:8b` ; un `keep_alive: 0` dans la requête API.
- Éviter `OLLAMA_KEEP_ALIVE=-1` sur un serveur partagé.

## Problèmes d’authentification

**Symptômes** : impossible de se connecter à Open WebUI, session qui se déconnecte, `401` derrière un proxy, ou accès API refusé.

**Diagnostic** :

- **Ollama** : l’API locale n’utilise **aucune** authentification. Une erreur `401` vient d’un proxy, d’un reverse proxy ou d’un autre service, pas d’Ollama.
- **Open WebUI** : vérifier que le compte existe, qu’il n’est pas en attente d’approbation (`Pending`), et que le rôle est correct.
- Vérifier les journaux : `docker logs open-webui`.
- Vérifier que `WEBUI_SECRET_KEY` n’a pas changé entre deux démarrages, sinon les sessions sont invalidées.
- Vérifier l’URL utilisée : si l’interface est servie en HTTPS, le navigateur doit utiliser `https://`, pas `http://`.
- Vérifier `WEBUI_URL` et `CORS_ALLOW_ORIGIN` (voir plus bas).
- Si vous avez activé un fournisseur OAuth/SSO, vérifier l’URL de rappel configurée.

**Solution** : approuver le compte dans **Paramètres → Utilisateurs**, désactiver les inscriptions publiques après création des comptes, utiliser un mot de passe solide, conserver une `WEBUI_SECRET_KEY` stable, et se reconnecter après un changement de configuration d’authentification.

## Erreurs CORS

**Symptôme** : dans la console du navigateur, `blocked by CORS policy` ou `... is not an accepted origin`.

**Diagnostic** :

- Le navigateur appelle-t-il **directement** `http://192.168.1.50:11434` depuis une page servie par une autre origine (par exemple `http://192.168.1.50:3000`) ?
- Ou s’agit-il d’une erreur signalée par Open WebUI lui-même (`is not an accepted origin`) ?

**Solution** :

1. **Open WebUI** : les requêtes vers Ollama sont normalement faites par le backend d’Open WebUI, pas par le navigateur. Si le navigateur appelle directement Ollama, faites passer l’appel par le backend ou un reverse proxy.
2. **Appel navigateur direct à Ollama** : Ollama autorise par défaut les origines `127.0.0.1` et `0.0.0.0`. Pour autoriser précisément une origine, définir sur le serveur :

    ```bash
    OLLAMA_ORIGINS=http://192.168.1.50:3000
    ```

    puis redémarrer Ollama. Pour plusieurs origines, les séparer par des virgules. N’utilisez pas `OLLAMA_ORIGINS=*` de façon permanente : cela autorise n’importe quelle page web à appeler votre API sans authentification.
3. **Open WebUI derrière un reverse proxy HTTPS** : `CORS_ALLOW_ORIGIN` vaut `*` par défaut, ce que la documentation déconseille en production. Renseignez la liste exacte des origines (séparées par `;`), par exemple :

    ```bash
    CORS_ALLOW_ORIGIN=https://ia.example.org
    ```

    et définissez `WEBUI_URL=https://ia.example.org`. Le proxy doit aussi transmettre les WebSockets.

## Accès impossible depuis un smartphone

**Symptômes** : l’interface ne se charge pas ou la connexion échoue depuis un téléphone.

**Diagnostic** :

1. Le téléphone est-il sur le **même réseau Wi-Fi** (pas en 4G/5G, pas sur le réseau invité) ?
2. Le réseau Wi-Fi autorise-t-il la communication entre appareils (pas d’isolation des clients) ?
3. L’URL utilisée est-elle `http://192.168.1.50:3000` (ou `http://192.168.1.50:11434` selon le client) ?
4. Le pare-feu autorise-t-il le port depuis l’adresse du téléphone ?
5. Sur iOS, l’application de navigateur peut demander l’accès au réseau local ; l’autoriser.
6. Certaines applications mobiles refusent le HTTP non chiffré ou les certificats auto-signés.

**Solution** : utiliser le même réseau Wi-Fi que le serveur, autoriser le port dans le pare-feu, désactiver l’isolation des clients ou créer un réseau Wi-Fi invité correctement configuré. Pour un accès propre et chiffré, utiliser **Open WebUI** dans le navigateur mobile et **Tailscale** sur le téléphone : l’URL devient `https://nom-du-serveur.tailXXXX.ts.net` via `tailscale serve`. Pour Chatbox mobile, vérifier que l’application accepte l’URL HTTP du serveur et que le réseau l’autorise.

## Accès impossible depuis l’extérieur du domicile

**Symptômes** : fonctionne à la maison, impossible en 4G ou depuis un autre lieu.

**Diagnostic** :

- Avez-vous réellement activé un VPN ou un tunnel ? Les adresses `192.168.x.x` ne sont pas routables sur Internet.
- **Tailscale** : `tailscale status` doit montrer l’appareil et le serveur connectés. Vérifier que `tailscale serve` est actif (`tailscale serve status`) et que les ACL autorisent le port `3000`.
- **WireGuard** : `sudo wg show` doit afficher un handshake récent. Vérifier que le port UDP `51820` est redirigé vers le serveur et que l’endpoint public est correct. Un CGNAT opérateur peut empêcher la redirection.
- **Tunnel SSH** : vérifier que la commande `ssh -N -L ...` tourne toujours et que le serveur SSH est joignable depuis l’extérieur.
- **Headscale** : vérifier que le serveur Headscale est joignable en HTTPS sur le port `443` et que l’appareil est enregistré.

**Solution** : mettre en place l’une des méthodes de [Accès distant sécurisé](acces-distant.md). Ne jamais résoudre ce problème en redirigeant les ports `11434` ou `3000` depuis la box vers Internet.

## Obtenir plus d’informations

- Journaux Ollama :
    - Linux systemd : `journalctl -u ollama --no-pager --follow`
    - macOS : `~/.ollama/logs/server.log`
    - Windows : `%LOCALAPPDATA%\Ollama\server.log`
- Journaux Open WebUI : `docker logs open-webui`
- Test détaillé côté client : `curl -v http://192.168.1.50:11434/api/tags`
- Posez une question dans les commentaires de la page concernée en indiquant système, version d’Ollama, version d’Open WebUI ou de Docker, extrait anonymisé du message d’erreur. Ne publiez ni secrets, ni documents privés, ni clés.

## Sources

- [FAQ Ollama](https://docs.ollama.com/faq)
- [Dépannage Ollama](https://docs.ollama.com/troubleshooting)
- [Erreurs API Ollama](https://docs.ollama.com/api/errors)
- [Open WebUI — variables d’environnement et CORS](https://docs.openwebui.com/reference/env-configuration)
- [Open WebUI — connexion à Ollama](https://docs.openwebui.com/getting-started/quick-start/connect-a-provider/starting-with-ollama)
- [Open WebUI — HTTPS](https://docs.openwebui.com/getting-started/advanced-topics/https)
- [Open WebUI — Tailscale](https://docs.openwebui.com/getting-started/advanced-topics/https/tailscale)
- [AnythingLLM — dépannage Ollama](https://docs.anythingllm.com/ollama-connection-troubleshooting)
- [Docker — réseau Docker Desktop](https://docs.docker.com/desktop/features/networking/)
- [Tailscale — ACL](https://tailscale.com/kb/1018/acls)
