---
comments: true
---
# Confidentialité et sécurité

!!! warning "Local ne signifie pas automatiquement privé"
    Les conversations peuvent rester sur le disque. Les connecteurs, modèles cloud, embeddings distants et recherches web peuvent transmettre des données.

## Checklist

Cochez les vérifications effectuées. Vos choix restent enregistrés dans ce navigateur.

<div class="gx-checklist">
  <label><input type="checkbox" data-gx-check="confidentialite-modeles"> Utiliser uniquement des modèles locaux.</label>
  <label><input type="checkbox" data-gx-check="confidentialite-cloud"> Désactiver les services cloud et la télémétrie facultative.</label>
  <label><input type="checkbox" data-gx-check="confidentialite-embeddings"> Garder les embeddings et bases vectorielles en local.</label>
  <label><input type="checkbox" data-gx-check="confidentialite-historique"> Éviter la synchronisation cloud des historiques.</label>
  <label><input type="checkbox" data-gx-check="confidentialite-api"> Restreindre les API au réseau nécessaire ; protéger les accès.</label>
  <label><input type="checkbox" data-gx-check="confidentialite-hors-ligne"> Tester hors ligne et contrôler les connexions sortantes si nécessaire.</label>
</div>

## Ollama

Configurer la variable d’environnement `OLLAMA_NO_CLOUD=1` ou le fichier `~/.ollama/server.json` :

```json
{"disable_ollama_cloud": true}
```

Redémarrer Ollama et consulter la [FAQ officielle](https://docs.ollama.com/faq).

Autres références : [LM Studio](https://lmstudio.ai/app-privacy), [Jan](https://jan.ai/), [Open WebUI](https://docs.openwebui.com/), [AnythingLLM](https://docs.anythingllm.com/).

Les commentaires de ce site sont distincts des conversations IA : lorsqu’ils sont activés, ils sont publics et hébergés par GitHub. Ne jamais y publier de secrets.

## Accès réseau et serveur

Lorsqu’Ollama est utilisé depuis d’autres appareils, l’API locale reste sans authentification et le réseau local n’est pas nécessairement chiffré. Voir :

- [Sécurité et confidentialité — accès réseau](acces-reseau/securite.md)
- [Accès distant sécurisé](acces-reseau/acces-distant.md)
- [Utilisation simultanée par plusieurs personnes](acces-reseau/multi-utilisateur.md)
