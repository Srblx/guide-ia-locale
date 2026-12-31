---
comments: true
---
# Interfaces avancées

## Open WebUI

[Open WebUI](https://docs.openwebui.com/) fournit une interface web pour Ollama et d’autres moteurs. Suivre la procédure officielle adaptée à Docker ou à votre système. Configurer l’adresse du moteur Ollama ; dans un conteneur, localhost désigne le conteneur lui-même et non le PC hôte.

Pour l’installer sur un serveur et l’utiliser depuis d’autres appareils : [Interfaces graphiques distantes](acces-reseau/interfaces-distantes.md#solution-a-open-webui).

## AnythingLLM

[AnythingLLM](https://docs.anythingllm.com/) permet notamment de créer des espaces documentaires. Choisir Ollama comme fournisseur LLM, un moteur d’embedding local et une base vectorielle locale.

Pour l’utiliser depuis un ordinateur client avec un Ollama distant : [Interfaces graphiques distantes](acces-reseau/interfaces-distantes.md#solution-b-anythingllm).

## Choisir

Open WebUI convient à une interface de chat polyvalente ; AnythingLLM est intéressant pour la recherche dans ses documents. Pour un fonctionnement privé, désactiver les fournisseurs distants, la recherche web et les intégrations externes.

Pour un accès réseau et multi-utilisateur, voir [Accès réseau et serveur IA](acces-reseau/index.md) et [Sécurité et confidentialité](acces-reseau/securite.md).

Pour un exemple d’indexation locale avec AnythingLLM, suivre [Discuter avec ses documents (RAG)](rag.md).
