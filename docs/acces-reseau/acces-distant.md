---
comments: true
description: Accéder à son serveur d’IA local depuis l’extérieur avec Tailscale, WireGuard, un tunnel SSH ou Headscale, sans ouvrir les ports Ollama ou Open WebUI sur Internet.
---
# Accès distant sécurisé

Quitter son domicile ne signifie pas ouvrir son serveur sur Internet. Ouvre-t-on le port `11434` d’Ollama ou le port `3000` d’Open WebUI sur la box ? **Non.** L’API Ollama n’a pas d’authentification et une interface web exposée publiquement devient une cible.

La bonne approche consiste à créer un **chemin privé et chiffré** entre l’appareil distant et le domicile, puis à utiliser l’interface à travers ce chemin :

- **Tailscale** : réseau privé virtuel maillé, simple à installer, avec un service de coordination externe.
- **WireGuard** : VPN personnel, rapide et entièrement sous votre contrôle, mais nécessite un point d’entrée joignable.
- **Tunnel SSH** : solution ponctuelle qui transporte un port précis à travers une connexion SSH chiffrée.
- **Headscale** : serveur de coordination compatible Tailscale, hébergé par vous-même.

!!! danger "À ne jamais faire"
    - Ne créez pas de redirection de port sur le routeur vers `11434` (Ollama) ou `3000` (Open WebUI).
    - N’utilisez pas un tunnel public (ngrok, Cloudflare Tunnel, Tailscale Funnel) pour exposer Ollama ou une interface sans authentification forte. Tailscale Funnel rend un service accessible depuis Internet public.
    - Ne désactivez pas le pare-feu pour « tester ».

## Choisir une méthode

| Besoin | Méthode conseillée |
|---|---|
| Accès simple depuis un téléphone ou un ordinateur portable, sans ouvrir de port | **Tailscale** |
| VPN entièrement maîtrisé, avec un serveur ou routeur joignable | **WireGuard** |
| Accès ponctuel en ligne de commande, déjà un accès SSH | **Tunnel SSH** |
| Compatibilité Tailscale mais coordination auto-hébergée | **Headscale** |

```mermaid
flowchart LR
    CLIENT["Appareil distant<br/>Tailscale / WireGuard / SSH"] -->|"Tunnel chiffré"| SERVEUR["Serveur à domicile"]
    SERVEUR --> OWUI["Open WebUI<br/>authentification"]
    OWUI --> OLLAMA["Ollama<br/>API interne"]
    INTERNET(("Internet")) -.->|"Aucun port 11434 ou 3000 ouvert"| SERVEUR
```

## Tailscale

### Fonctionnement

Tailscale construit un réseau privé virtuel (un **tailnet**) entre vos appareils. Chaque appareil reçoit une adresse stable dans la plage `100.x.y.z`. Le trafic est chiffré et circule directement entre les appareils lorsque c’est possible (traversée NAT), sinon par relais DERP.

Un service de coordination externe (les serveurs de Tailscale) gère l’authentification et la distribution des clés et des règles. Il ne voit pas le contenu du trafic, mais il fait partie de votre chaîne de confiance.

### Installation

=== "Linux"

    ```bash
    curl -fsSL https://tailscale.com/install.sh | sh
    sudo tailscale up
    ```

    La commande `tailscale up` affiche une URL pour authentifier l’appareil dans votre tailnet.

=== "Windows"

    Télécharger l’installateur `.exe` depuis [tailscale.com/download](https://tailscale.com/download/windows), l’exécuter, puis cliquer sur l’icône Tailscale dans la zone de notification et choisir **Log in**. L’authentification se fait dans le navigateur.

=== "macOS"

    Installer la version autonome depuis [tailscale.com/download](https://tailscale.com/download/mac) (ou l’application Mac App Store), puis se connecter avec le même compte que le serveur. La version actuelle demande macOS Ventura 13.0 ou ultérieur.

=== "Mobile"

    Installer l’application Tailscale depuis l’App Store ou Google Play, puis se connecter avec le même compte. Le téléphone rejoint le tailnet comme n’importe quel appareil.

### Installer sur le serveur et vérifier

Sur le serveur :

```bash
sudo tailscale up
tailscale status
tailscale ip -4
```

`tailscale ip -4` renvoie par exemple `100.101.102.103`. Depuis un appareil du tailnet, l’interface Open WebUI est alors joignable à :

```text
http://100.101.102.103:3000
```

Si MagicDNS est activé, le nom de la machine peut remplacer l’adresse :

```text
http://nom-du-serveur.tailXXXX.ts.net:3000
```

### HTTPS avec Tailscale Serve

Pour chiffrer la connexion jusqu’au navigateur et obtenir un contexte sécurisé (micro, presse-papiers), utilisez `tailscale serve`. Il expose un service local **uniquement aux appareils de votre tailnet**, avec un certificat HTTPS valide.

1. Dans la console d’administration Tailscale, activer **MagicDNS** et **HTTPS Certificates** dans la page DNS.
2. Sur le serveur, si Open WebUI est publié sur le port `3000` de l’hôte :

    ```bash
    sudo tailscale serve --bg 3000
    ```

3. Vérifier :

    ```bash
    tailscale serve status
    ```

4. Depuis un appareil du tailnet, ouvrir :

    ```text
    https://nom-du-serveur.tailXXXX.ts.net
    ```

Pour arrêter l’exposition :

```bash
sudo tailscale serve --https=443 off
```

La documentation Open WebUI recommande cette méthode pour un accès privé à domicile, car rien n’est exposé publiquement. **N’utilisez pas `tailscale funnel`** pour Ollama ou Open WebUI : Funnel rend le service accessible depuis Internet public.

### Contrôler les appareils autorisés

- La console d’administration Tailscale liste les appareils du tailnet. Retirez ceux que vous n’utilisez plus et révoquez leurs clés.
- Activez l’authentification à deux facteurs ou le fournisseur d’identité (SSO) proposé lors de la connexion.
- Un tailnet neuf applique par défaut une politique **allow-all** : tous les appareils peuvent joindre tous les ports des autres. Restreignez-le avec des ACL.

Exemple de politique (à adapter, testée dans la console avant activation) :

```json
{
  "tagOwners": {
    "tag:ai-server": ["autogroup:admin"],
    "tag:ai-clients": ["autogroup:admin"]
  },
  "acls": [
    {
      "action": "accept",
      "src": ["tag:ai-clients"],
      "dst": ["tag:ai-server:3000"]
    }
  ]
}
```

Avec cette règle, les appareils clients ne peuvent joindre que le port `3000` du serveur, et pas `11434`, `22` ni d’autres ports. Les ACL Tailscale sont **deny-by-default** : une fois une politique définie, seules les autorisations explicites passent. Pour étiqueter le serveur, utilisez la console ou `sudo tailscale up --advertise-tags=tag:ai-server`.

### Avantages et limites

| Avantages | Limites |
|---|---|
| Installation simple, pas de port à ouvrir | Dépend d’un service de coordination externe (Tailscale) |
| Traversée NAT automatique | Le service de coordination et le relais DERP ne sont pas auto-hébergés |
| HTTPS et certificats avec `tailscale serve` | Offre gratuite soumise à conditions, susceptibles d’évoluer |
| ACL, SSO, gestion centralisée des appareils | Le client est open source (BSD-3), pas le serveur de coordination |
| Applications mobiles officielles | Ne remplace pas l’authentification d’Open WebUI |

## WireGuard

### Fonctionnement

[WireGuard](https://www.wireguard.com/) est un VPN moderne qui encapsule des paquets IP dans UDP. Chaque pair possède une clé privée et une clé publique ; les clés publiques autorisent des adresses IP précises via `AllowedIPs`. Il n’y a pas de serveur de coordination : chaque pair doit connaître l’adresse publique de l’autre.

Pour joindre un domicile depuis l’extérieur, il faut un point d’entrée joignable sur Internet :

- une adresse IP publique (ou un nom DDNS) et une redirection du port **UDP 51820** vers le serveur ;
- ou un VPS intermédiaire si la box est derrière un NAT opérateur (CGNAT) qui rend la redirection impossible.

### Installation

=== "Linux"

    ```bash
    sudo apt install wireguard
    ```

    Sous Fedora/RHEL : `sudo dnf install wireguard-tools`. Le module noyau WireGuard est généralement inclus dans le noyau récent.

=== "macOS / Windows"

    Installer l’application officielle WireGuard depuis [wireguard.com/install](https://www.wireguard.com/install/) (Windows, macOS, iOS, Android). Elle permet d’importer un fichier de configuration et de gérer les tunnels.

### Générer les clés

Sur le serveur, avec `umask 077` pour protéger les fichiers :

```bash
umask 077
wg genkey | tee server-private.key | wg pubkey > server-public.key
```

Sur le client :

```bash
umask 077
wg genkey | tee client-private.key | wg pubkey > client-public.key
```

### Configuration du serveur

Créer `/etc/wireguard/wg0.conf` :

```ini
[Interface]
Address = 10.8.0.1/24
ListenPort = 51820
PrivateKey = <contenu de server-private.key>

[Peer]
# Client 1
PublicKey = <contenu de client-public.key>
AllowedIPs = 10.8.0.2/32
```

Activer le pare-feu pour UDP 51820 (uniquement nécessaire depuis Internet) et lancer :

```bash
sudo wg-quick up wg0
sudo systemctl enable wg-quick@wg0
sudo wg show
```

### Configuration du client

Créer un fichier `wg0.conf` et l’importer dans l’application :

```ini
[Interface]
Address = 10.8.0.2/24
PrivateKey = <contenu de client-private.key>

[Peer]
PublicKey = <contenu de server-public.key>
Endpoint = <ip-publique-ou-ddns>:51820
AllowedIPs = 10.8.0.0/24
PersistentKeepalive = 25
```

Explications :

- `AllowedIPs = 10.8.0.0/24` route uniquement le trafic du VPN vers le serveur. Le reste de la connexion Internet du client n’est pas affecté (tunnel partagé).
- Pour un tunnel complet, utiliser `AllowedIPs = 0.0.0.0/0` et configurer éventuellement un serveur DNS.
- `PersistentKeepalive = 25` maintient la correspondance NAT ouverte si le client est derrière un routeur.
- Pour joindre en plus votre réseau local (`192.168.1.0/24`) à travers le serveur, il faut activer le routage IP et le NAT sur le serveur. Pour accéder seulement à Open WebUI, ce n’est pas nécessaire : utilisez l’adresse VPN du serveur.

Depuis le client connecté, Open WebUI est joignable sur :

```text
http://10.8.0.1:3000
```

à condition que le service écoute sur les interfaces réseau (par exemple `-p 3000:8080` pour Docker) et que le pare-feu du serveur autorise le port `3000` depuis l’interface `wg0`.

### Avantages et inconvénients

| Avantages | Inconvénients |
|---|---|
| Très léger et rapide, intégré au noyau Linux | Nécessite une IP publique ou un VPS et l’ouverture d’un port UDP |
| Aucun service de coordination externe | Gestion manuelle des clés et des pairs |
| Chiffrement moderne (Noise, Curve25519, ChaCha20) | Pas d’ACL ni de gestion d’appareils centralisée |
| Contrôle total de l’infrastructure | NAT opérateur (CGNAT) bloque souvent l’entrée directe |
| Clients Windows, macOS, Linux, mobile | Pas d’authentification utilisateur intégrée : la clé est l’identité |

### Différences avec Tailscale

| Critère | WireGuard | Tailscale |
|---|---|---|
| Coordination | Aucune, configuration manuelle | Service de coordination Tailscale |
| Ouverture de port | UDP 51820 à ouvrir (ou VPS) | Aucun port à ouvrir |
| Traversée NAT | Nécessite un point d’entrée joignable | Automatique, relais DERP en secours |
| Identité et ACL | Clés et `AllowedIPs` | Comptes, SSO, ACL, tags |
| Auto-hébergement complet | Oui | Non (sauf avec Headscale) |

Tailscale s’appuie lui-même sur WireGuard pour le transport chiffré ; la différence porte sur la couche de coordination, d’identité et de traversée NAT.

## Tunnel SSH

### Fonctionnement

SSH peut transférer un port local vers un port distant à travers une connexion chiffrée. C’est pratique pour un accès ponctuel sans installer de VPN.

Sur le client, pour accéder à l’API Ollama du serveur :

```bash
ssh -N -L 11434:127.0.0.1:11434 utilisateur@serveur
```

- `-N` n’exécute aucune commande à distance ; SSH ne sert qu’au transfert.
- `-L 11434:127.0.0.1:11434` écoute sur `127.0.0.1:11434` du **client** et transfère tout vers `127.0.0.1:11434` vu depuis le **serveur**.
- `-o ExitOnForwardFailure=yes` fait échouer immédiatement la commande si le port local est déjà pris.

Pendant que la commande tourne, `http://127.0.0.1:11434` sur le client joint l’API du serveur. Pour Open WebUI :

```bash
ssh -N -L 3000:127.0.0.1:3000 utilisateur@serveur
```

puis ouvrir `http://127.0.0.1:3000` sur le client.

### Conditions et limites

- Le serveur doit avoir un serveur SSH joignable (directement via une IP publique et une redirection de port, ou via une autre machine passerelle).
- Utilisez l’authentification par clé SSH et désactivez l’authentification par mot de passe si possible.
- Le tunnel ne transporte que les ports explicitement transférés : ce n’est pas un VPN et il ne donne pas accès au reste du réseau local.
- Il faut relancer la commande à chaque utilisation ou créer un service/script.
- Le port Ollama n’est pas ouvert sur le réseau : seul votre client SSH y accède.

## Headscale

### Fonctionnement

[Headscale](https://headscale.net/) est une implémentation **open source et auto-hébergée** du serveur de coordination Tailscale. Les appareils continuent d’utiliser les clients Tailscale officiels, mais se connectent à votre serveur Headscale au lieu de celui de Tailscale.

C’est la réponse à la question : « comment garder la simplicité de Tailscale sans dépendre du service de coordination externe ? »

### Prérequis

Headscale doit être hébergé sur une machine joignable publiquement, généralement un VPS :

- une adresse IP publique (IPv4 et idéalement IPv6) ;
- un nom de domaine pointant vers ce serveur ;
- HTTPS sur le port **TCP 443** ;
- si le serveur DERP intégré est activé : **TCP 443** et **UDP 3478** (STUN) ;
- TCP 80 uniquement si vous utilisez le client Let’s Encrypt intégré pour vérifier le domaine ;
- un système Linux ou BSD récent, avec un compte dédié.

La documentation Headscale recommande l’installation par binaire ou paquet DEB ; les images Docker existent mais ne sont pas officiellement supportées.

### Mise en place simplifiée

1. Installer Headscale sur le VPS selon la [documentation officielle](https://headscale.net/stable/).
2. Configurer le domaine et le certificat HTTPS (Let’s Encrypt ou reverse proxy).
3. Créer un utilisateur Headscale et générer une clé de pré-authentification.
4. Sur le serveur et chaque appareil, pointer le client Tailscale vers Headscale :

    ```bash
    sudo tailscale up --login-server https://headscale.example.com
    ```

    La commande affiche une URL d’enregistrement à valider côté Headscale.

5. Vérifier les appareils et les routes depuis l’outil en ligne de commande Headscale.

Depuis là, l’architecture est la même que Tailscale : Open WebUI est joignable sur le port `3000` via l’adresse du tailnet ou un reverse proxy. Les fonctionnalités de base (MagicDNS, ACL, sous-réseaux, nœuds de sortie, DERP intégré) sont prises en charge. La page officielle des fonctionnalités indique que **Serve** et **Funnel** ne sont pas encore complets : n’en dépendez pas pour publier Open WebUI en HTTPS. Un reverse proxy (Caddy, Nginx) sur le serveur ou une configuration équivalente reste nécessaire si vous voulez HTTPS.

### Auto-hébergé ou service externe ?

| Aspect | Tailscale | Headscale | WireGuard | Tunnel SSH |
|---|---|---|---|---|
| Coordination | Service Tailscale | Votre serveur Headscale | Aucune | Aucune |
| Traversée NAT | Automatique + DERP | DERP que vous hébergez | Nécessite un port ouvert ou un VPS | Nécessite un accès SSH |
| Identité / ACL | Oui, console Tailscale | Oui, configuration Headscale | Clés uniquement | Clés SSH |
| Dépendance externe | Tailscale Inc. | Hébergeur, domaine, DNS | Aucune (hors FAI) | Aucune (hors hébergement SSH) |
| Entièrement auto-hébergé | Non | Oui | Oui | Oui |

« Auto-hébergé » ne veut pas dire « sans dépendance » : Headscale dépend d’un VPS, d’un nom de domaine et d’un DNS. WireGuard dépend d’un point d’entrée joignable. Un tunnel SSH dépend d’un serveur SSH joignable.

## Bonnes pratiques de sécurité

- **Ne publiez jamais Ollama (`11434`) sur Internet.** Même avec un VPN par erreur mal configuré, l’API resterait sans mot de passe.
- **Exposez Open WebUI plutôt que l’API Ollama.** Activez les comptes, l’approbation des inscriptions et des mots de passe solides.
- **Utilisez HTTPS** pour l’interface : `tailscale serve`, un reverse proxy Caddy/Nginx avec certificat, ou un VPN. Voir [Sécurité et confidentialité](securite.md).
- **Limitez les appareils.** Révoquez les appareils perdus (Tailscale/Headscale), supprimez les clés WireGuard inutilisées, retirez les clés SSH autorisées.
- **Désactivez les inscriptions publiques** une fois les comptes créés, ou passez le rôle par défaut à `pending`.
- **Sauvegardez** la configuration VPN, les clés, et le volume Open WebUI dans un endroit chiffré.
- **Mettez à jour** Ollama, Open WebUI, Docker et les clients VPN.

## Sources

- [Tailscale — installation](https://tailscale.com/kb/1017/install)
- [Tailscale — Linux](https://tailscale.com/kb/1031/install-linux)
- [Tailscale — Windows](https://tailscale.com/kb/1022/install-windows)
- [Tailscale — macOS](https://tailscale.com/kb/1016/install-mac)
- [Tailscale — ACL](https://tailscale.com/kb/1018/acls)
- [Open WebUI — HTTPS et Tailscale](https://docs.openwebui.com/getting-started/advanced-topics/https/tailscale)
- [WireGuard — présentation](https://www.wireguard.com/)
- [WireGuard — démarrage rapide](https://www.wireguard.com/quickstart/)
- [OpenSSH — manuel ssh, option -L](https://man.openbsd.org/ssh)
- [Headscale — documentation](https://headscale.net/stable/)
- [Headscale — prérequis](https://headscale.net/stable/setup/requirements/)
- [Headscale — fonctionnalités](https://headscale.net/stable/about/features/)
- [Headscale — FAQ](https://headscale.net/stable/about/faq/)
