---
comments: true
---
# Installer et utiliser Ollama

Télécharger Ollama depuis [ollama.com](https://ollama.com/download) et suivre les instructions adaptées au système.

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

## API locale

```bash
curl http://localhost:11434/api/tags
```

Ne pas exposer cette API directement sur Internet. [Documentation officielle](https://docs.ollama.com/).
