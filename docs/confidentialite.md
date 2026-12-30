---
comments: true
---
# Confidentialité et sécurité

!!! warning "Local ne signifie pas automatiquement privé"
    Les conversations peuvent rester sur le disque. Les connecteurs, modèles cloud, embeddings distants et recherches web peuvent transmettre des données.

## Checklist

- Utiliser uniquement des modèles locaux.
- Désactiver les services cloud et la télémétrie facultative.
- Garder les embeddings et bases vectorielles en local.
- Éviter la synchronisation cloud des historiques.
- Restreindre les API au réseau nécessaire ; protéger les accès.
- Tester hors ligne et contrôler les connexions sortantes si nécessaire.

## Ollama

Configurer la variable d’environnement `OLLAMA_NO_CLOUD=1` ou le fichier `~/.ollama/server.json` :

```json
{"disable_ollama_cloud": true}
```

Redémarrer Ollama et consulter la [FAQ officielle](https://docs.ollama.com/faq).

Autres références : [LM Studio](https://lmstudio.ai/app-privacy), [Jan](https://jan.ai/), [Open WebUI](https://docs.openwebui.com/), [AnythingLLM](https://docs.anythingllm.com/).

Les commentaires de ce site sont distincts des conversations IA : lorsqu’ils sont activés, ils sont publics et hébergés par GitHub. Ne jamais y publier de secrets.
