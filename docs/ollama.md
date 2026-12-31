---
comments: true
---
# Installer et utiliser Ollama

## Installation

Télécharger Ollama depuis [ollama.com](https://ollama.com/download) et suivre les instructions adaptées au système :

=== "Windows"

    Télécharger l’installateur [OllamaSetup.exe](https://ollama.com/download/OllamaSetup.exe), puis l’exécuter. L’installation peut aussi se faire dans PowerShell :

    ```powershell
    irm https://ollama.com/install.ps1 | iex
    ```

=== "macOS"

    Télécharger [Ollama.dmg](https://ollama.com/download/Ollama.dmg) ou installer depuis le terminal :

    ```bash
    curl -fsSL https://ollama.com/install.sh | sh
    ```

=== "Linux"

    Installer avec le script officiel :

    ```bash
    curl -fsSL https://ollama.com/install.sh | sh
    ```

## Premier modèle

```bash
ollama pull qwen3:8b
ollama run qwen3:8b
```

Ce modèle sert d’exemple, pas de recommandation universelle.

```bash
ollama list
ollama ps
ollama stop qwen3:8b
```

## Interface graphique

Sur les systèmes disposant de l’application graphique officielle, ouvrir Ollama, sélectionner le modèle local téléchargé dans le sélecteur, puis démarrer une conversation. Vérifier qu’il ne s’agit pas d’un modèle cloud. Les menus dépendent de la version et du système. Sur une installation sans GUI, utiliser le terminal ou Open WebUI.

## Utiliser Ollama depuis un autre appareil

Par défaut, Ollama n’accepte que les connexions locales. Pour l’utiliser depuis un autre ordinateur, un smartphone ou une tablette, configurer son écoute réseau et protéger l’accès :

- [Comprendre l’architecture client-serveur](acces-reseau/architecture.md)
- [Configurer Ollama sur le réseau local](acces-reseau/serveur-ollama.md)
- [Interfaces graphiques distantes](acces-reseau/interfaces-distantes.md)
- [Accès distant sécurisé](acces-reseau/acces-distant.md)

L’API locale n’a pas d’authentification : ne l’exposez jamais directement sur Internet.

Pour un accompagnement étape par étape, voir [Première IA locale](debuter.md). Pour les mises à jour et la gestion du disque, voir [Maintenance](maintenance.md).
