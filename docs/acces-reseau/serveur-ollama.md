---
comments: true
description: Configurer Ollama pour écouter sur le réseau local, identifier l’adresse IP du serveur, régler le pare-feu et tester la connexion depuis un deuxième ordinateur.
---
# Configurer Ollama sur le réseau local

Par défaut, Ollama n’accepte que les connexions provenant de la machine sur laquelle il tourne. Pour qu’un autre appareil puisse utiliser ses modèles, il faut lui indiquer sur quelle interface réseau écouter, puis autoriser le port dans le pare-feu.

!!! danger "À lire avant d’exposer Ollama"
    L’API locale d’Ollama n’a **aucune authentification**. La documentation officielle indique que l’API sur `http://localhost:11434` ne demande ni clé ni mot de passe. Exposer le port `11434` sur Internet reviendrait à laisser n’importe qui utiliser votre GPU et vos modèles.

    - Gardez l’accès limité au réseau local ou à un VPN.
    - Ne créez **aucune redirection de port** vers `11434` sur votre routeur.
    - Pour un accès distant, consultez [Accès distant sécurisé](acces-distant.md).

## Comprendre les adresses réseau

| Adresse | Signification | Utilisable depuis un autre appareil ? |
|---|---|---|
| `localhost` | Nom qui désigne la machine elle-même | Non |
| `127.0.0.1` | Adresse de boucle locale (« cette machine ») | Non |
| `0.0.0.0` | Adresse spéciale : « écouter sur toutes les interfaces » | Ce n’est pas une destination à saisir sur le client |
| Adresse IP privée | Adresse attribuée par le routeur sur le LAN, par exemple `192.168.1.50` | Oui, depuis le même LAN |
| Adresse IP publique | Adresse visible sur Internet, fournie par le FAI | Oui, mais **ne pas exposer Ollama ainsi** |
| Nom d’hôte | Nom résolu par le DNS ou le mDNS, par exemple `pc-serveur.local` | Oui, si la résolution fonctionne |

Dans la suite de ce guide, le serveur a l’adresse privée fictive **`192.168.1.50`**. Remplacez-la par votre adresse réelle.

`0.0.0.0` sert uniquement à **configurer l’écoute du serveur**. Depuis un autre ordinateur, on appelle `http://192.168.1.50:11434`, jamais `http://0.0.0.0:11434`.

## Configurer `OLLAMA_HOST`

La variable d’environnement `OLLAMA_HOST` contrôle l’adresse et le port sur lesquels Ollama écoute.

| Valeur | Effet |
|---|---|
| `127.0.0.1:11434` | Valeur par défaut : accès local uniquement |
| `0.0.0.0:11434` | Écoute sur toutes les interfaces, y compris le réseau local |
| `192.168.1.50:11434` | Écoute uniquement sur l’interface portant cette adresse |

La documentation officielle d’Ollama utilise `0.0.0.0:11434`. Pour limiter l’exposition quand le serveur possède une adresse stable, `192.168.1.50:11434` est préférable.

=== "Windows"

    La documentation officielle indique qu’Ollama hérite des variables d’environnement de l’utilisateur et du système.

    1. Quitter complètement Ollama depuis la zone de notification (icône dans la barre des tâches, clic droit → **Quitter**).
    2. Ouvrir **Paramètres** (Windows 11) ou **Panneau de configuration** (Windows 10) et rechercher **variables d’environnement**.
    3. Cliquer sur **Modifier les variables d’environnement pour votre compte**.
    4. Créer une variable utilisateur nommée `OLLAMA_HOST` avec la valeur `0.0.0.0:11434`.
    5. Valider, puis relancer Ollama depuis le menu Démarrer.

    La même variable peut être définie en PowerShell, puis il faut fermer et rouvrir Ollama ainsi que les terminaux :

    ```powershell
    setx OLLAMA_HOST "0.0.0.0:11434"
    ```

    Vérifier l’écoute après redémarrage :

    ```powershell
    Get-NetTCPConnection -LocalPort 11434 -State Listen |
      Select-Object LocalAddress, LocalPort, OwningProcess
    ```

    `LocalAddress` doit afficher `0.0.0.0` ou l’adresse réseau choisie, et non `127.0.0.1`.

=== "Linux (systemd)"

    L’installation officielle via le script installe le service `ollama.service`. La documentation recommande de modifier une unité de surcharge avec `systemctl edit` :

    ```bash
    sudo systemctl edit ollama.service
    ```

    Ajouter dans l’éditeur :

    ```ini
    [Service]
    Environment="OLLAMA_HOST=0.0.0.0:11434"
    ```

    Enregistrer, puis appliquer :

    ```bash
    sudo systemctl daemon-reload
    sudo systemctl restart ollama
    sudo systemctl status ollama
    ```

    Vérifier que le port écoute sur la bonne adresse :

    ```bash
    ss -lntp | grep 11434
    ```

    Pour un essai ponctuel sans modifier le service, lancer le serveur à la main dans un terminal (après avoir arrêté le service) :

    ```bash
    OLLAMA_HOST=0.0.0.0:11434 ollama serve
    ```

    Journal du service :

    ```bash
    journalctl -u ollama --no-pager --follow
    ```

=== "macOS"

    Pour l’application Ollama, la documentation officielle utilise `launchctl` :

    ```bash
    launchctl setenv OLLAMA_HOST "0.0.0.0:11434"
    ```

    Quitter l’application Ollama (icône dans la barre des menus → **Quit**), puis la relancer. Le dernier « Quit » seul ne suffit pas à recharger l’environnement : l’application doit être lancée à nouveau après la commande.

    Vérifier l’écoute :

    ```bash
    lsof -nP -iTCP:11434 -sTCP:LISTEN
    ```

    `launchctl setenv` s’applique à la session graphique de l’utilisateur et n’est pas conservé après un redémarrage du Mac. Il faut donc réexécuter la commande après chaque démarrage, ou créer un agent de lancement (`LaunchAgent`), ou lancer le serveur dans un terminal :

    ```bash
    OLLAMA_HOST=0.0.0.0:11434 ollama serve
    ```

    Journaux de l’application et du serveur :

    ```bash
    tail -f ~/.ollama/logs/server.log
    ```

!!! note "Écouter seulement sur une adresse précise"
    Remplacer `0.0.0.0:11434` par `192.168.1.50:11434` pour n’écouter que sur l’interface du réseau local. C’est utile si la machine possède aussi une interface VPN, Docker ou Wi-Fi invité. En contrepartie, si l’adresse IP change, Ollama ne pourra plus démarrer son écoute tant que la configuration n’est pas mise à jour : d’où l’intérêt d’une réservation DHCP.

## Trouver l’adresse IP du serveur

Utilisez l’adresse de l’interface connectée au réseau local, pas une adresse `127.0.0.1`, une adresse Docker (`172.17.x.x` sur Linux) ni une adresse auto-attribuée en `169.254.x.x`.

=== "Windows"

    ```powershell
    ipconfig
    ```

    Repérer la carte **Ethernet** ou **Wi-Fi** active et noter la ligne **Adresse IPv4**, par exemple `192.168.1.50`.

    Avec PowerShell :

    ```powershell
    Get-NetIPAddress -AddressFamily IPv4 |
      Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.254.*" } |
      Format-Table InterfaceAlias, IPAddress
    ```

    Adresse physique (MAC) utile pour la réservation DHCP :

    ```powershell
    getmac /v
    ```

=== "Linux"

    ```bash
    ip -4 addr show
    hostname -I
    ```

    L’adresse se trouve sous la ligne `inet` de l’interface active (`eth0`, `enp…` ou `wlan0`). La commande `hostname -I` affiche les adresses IPv4 non liées à la boucle locale, séparées par des espaces.

    Adresse MAC :

    ```bash
    ip link show
    ```

=== "macOS"

    Pour une connexion Wi-Fi ou Ethernet, la commande la plus simple est :

    ```bash
    ipconfig getifaddr en0
    ```

    Si `en0` n’affiche rien, essayer `en1`, ou lister les interfaces :

    ```bash
    ifconfig | grep "inet "
    ```

    Adresse MAC (ligne `ether`) :

    ```bash
    ifconfig en0 | grep ether
    ```

## Fixer l’adresse avec une réservation DHCP

Par défaut, la box attribue une adresse IP libre et peut la changer après un redémarrage. Pour que le client garde toujours la même URL :

1. Relever l’adresse MAC du serveur.
2. Ouvrir l’interface d’administration du routeur (souvent `192.168.1.1`).
3. Chercher la section **Baux DHCP**, **DHCP statique** ou **Réservation d’adresse**.
4. Associer l’adresse MAC du serveur à l’adresse souhaitée, par exemple `192.168.1.50`.
5. Enregistrer, puis redémarrer le serveur ou renouveler son bail.

Le nom des menus varie selon le fabricant du routeur. Une adresse réservée dans le DHCP reste une adresse privée normale : elle n’est pas exposée sur Internet.

## Configurer le pare-feu

Le pare-feu du serveur (et, si nécessaire, celui du routeur) doit autoriser le port **TCP 11434** uniquement depuis le réseau local ou les appareils autorisés. Ne désactivez pas le pare-feu en entier.

=== "Windows"

    Dans PowerShell **en administrateur**, autoriser le port uniquement depuis le sous-réseau local :

    ```powershell
    New-NetFirewallRule -DisplayName "Ollama - réseau local" `
      -Direction Inbound -Action Allow -Protocol TCP `
      -LocalPort 11434 -RemoteAddress 192.168.1.0/24 -Profile Private
    ```

    Pour n’autoriser qu’un seul appareil :

    ```powershell
    New-NetFirewallRule -DisplayName "Ollama - PC autorisé" `
      -Direction Inbound -Action Allow -Protocol TCP `
      -LocalPort 11434 -RemoteAddress 192.168.1.20 -Profile Private
    ```

    Vérifier la règle ou la supprimer :

    ```powershell
    Get-NetFirewallRule -DisplayName "Ollama - réseau local"
    Remove-NetFirewallRule -DisplayName "Ollama - réseau local"
    ```

    Vérifier que le profil réseau actif est **Privé** (réseau de confiance) et non **Public**. La règle ci-dessus ne s’applique qu’au profil `Private`.

=== "Linux"

    **ufw** (Ubuntu, Debian, Linux Mint…) :

    ```bash
    sudo ufw allow from 192.168.1.0/24 to any port 11434 proto tcp
    sudo ufw status numbered
    ```

    Pour un appareil unique :

    ```bash
    sudo ufw allow from 192.168.1.20 to any port 11434 proto tcp
    ```

    **firewalld** (Fedora, RHEL, Rocky…) :

    ```bash
    sudo firewall-cmd --permanent \
      --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="11434" protocol="tcp" accept'
    sudo firewall-cmd --reload
    sudo firewall-cmd --list-all
    ```

    Selon la distribution, le pare-feu peut être `ufw`, `firewalld`, `nftables` ou absent. N’ajoutez pas de règle globale `allow 11434` depuis n’importe quelle source.

=== "macOS"

    Ouvrir **Réglages Système → Réseau → Pare-feu**, activer le pare-feu, puis **Options…** et autoriser les connexions entrantes pour `Ollama`.

    Le pare-feu de macOS filtre principalement par application : il ne propose pas de règle simple « port 11434 depuis cette adresse IP uniquement » dans l’interface graphique. Pour restreindre par adresse :

    - liez Ollama à l’adresse réseau choisie avec `OLLAMA_HOST=192.168.1.50:11434` ;
    - filtrez éventuellement au niveau du routeur ;
    - ou utilisez `pf` (`pfctl`) si vous maîtrisez ce pare-feu.
    - Ne désactivez pas le pare-feu système.

!!! tip "Vérifier depuis le routeur"
    Certains routeurs proposent une **isolation des clients Wi-Fi** ou un réseau invité séparé qui empêche les appareils de communiquer entre eux. Un client qui ne joint aucun autre appareil du LAN n’a pas forcément un problème de pare-feu.

## Tester la connexion depuis un deuxième ordinateur

Depuis l’appareil **client**, utilisez l’adresse IP du serveur. `localhost` désignerait le client lui-même et ne fonctionnerait pas.

### Premier test : lister les modèles

```bash
curl http://192.168.1.50:11434/api/tags
```

Réponse attendue : un objet JSON contenant `"models"`. Vérifiez que le modèle voulu apparaît dans la liste.

Si le serveur répond `Ollama is running` sur une requête simple :

```bash
curl http://192.168.1.50:11434
```

cela confirme que l’API est joignable, mais pas qu’un modèle est installé.

### Exemple de génération

```bash
curl http://192.168.1.50:11434/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "model": "qwen3:8b",
    "prompt": "Explique-moi le fonctionnement d’une intelligence artificielle locale.",
    "stream": false
  }'
```

Le modèle utilisé dans l’exemple doit être **installé sur le serveur**, pas sur le client. Sur le serveur :

```bash
ollama pull qwen3:8b
ollama list
```

`stream: false` demande une réponse JSON unique. Sans cette option, `stream` vaut `true` par défaut et la réponse arrive sous forme de lignes JSON successives.

### Version PowerShell

Sous Windows, `curl` est un alias de `Invoke-WebRequest` dans Windows PowerShell 5.1. Utilisez soit `curl.exe`, soit les cmdlets natives :

```powershell
curl.exe http://192.168.1.50:11434/api/tags
```

```powershell
$body = @{
    model  = "qwen3:8b"
    prompt = "Explique-moi le fonctionnement d’une intelligence artificielle locale."
    stream = $false
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://192.168.1.50:11434/api/generate" `
  -Method Post `
  -ContentType "application/json; charset=utf-8" `
  -Body $body
```

### Interpréter la réponse

La réponse de `/api/generate` contient notamment :

| Champ | Signification |
|---|---|
| `response` | Texte généré |
| `done` | `true` si la génération est terminée |
| `done_reason` | Raison de l’arrêt, par exemple `stop` |
| `eval_count` | Nombre de tokens générés |
| `eval_duration` | Durée de génération en nanosecondes |
| `load_duration` | Temps de chargement du modèle si nécessaire |

Débit approximatif de génération : `eval_count / (eval_duration / 1 000 000 000)` tokens par seconde.

### Diagnostiquer rapidement

| Symptôme | Cause probable | Vérification |
|---|---|---|
| `Connection refused` | Ollama n’écoute pas sur l’adresse réseau, ou n’est pas lancé | Sur le serveur : `OLLAMA_HOST`, `ss`/`lsof`/`Get-NetTCPConnection`, logs |
| `Connection timed out` | Adresse IP incorrecte, appareil hors réseau, pare-feu ou isolation Wi-Fi | `ping 192.168.1.50`, vérifier le sous-réseau et le pare-feu |
| Réponse HTML ou erreur du routeur | Le port est joignable sur un autre service ou une redirection existe | Vérifier l’URL et le port |
| `{"error":"model ... not found"}` | Modèle absent du serveur | `ollama list` sur le serveur, puis `ollama pull` |
| `503 Service Unavailable` | File d’attente saturée ou serveur surchargé | Voir [Multi-utilisateur](multi-utilisateur.md) et [Dépannage](depannage.md) |
| Réponse très lente | Modèle trop gros pour la VRAM, CPU utilisé, requêtes simultanées | `ollama ps`, `nvidia-smi`, [Performances](../performances.md) |

## Sources

- [FAQ Ollama — OLLAMA_HOST et variables](https://docs.ollama.com/faq)
- [Installation Ollama sur Linux](https://docs.ollama.com/linux)
- [Installation Ollama sur Windows](https://docs.ollama.com/windows)
- [Installation Ollama sur macOS](https://docs.ollama.com/macos)
- [API Ollama — /api/tags](https://docs.ollama.com/api/tags)
- [API Ollama — /api/generate](https://docs.ollama.com/api/generate)
- [Authentification de l’API Ollama](https://docs.ollama.com/api/authentication)
- [Erreurs de l’API Ollama](https://docs.ollama.com/api/errors)
- [New-NetFirewallRule — Microsoft Learn](https://learn.microsoft.com/fr-fr/powershell/module/netsecurity/new-netfirewallrule)
- [Configuration du pare-feu macOS — Apple](https://support.apple.com/guide/mac-help/mh11740/mac)
