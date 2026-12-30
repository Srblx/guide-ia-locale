---
comments: true
---
# Télécharger depuis Hugging Face

[Hugging Face](https://huggingface.co/models) permet de rechercher des modèles par tâche, format et licence. [Ollama Library](https://ollama.com/library) propose des modèles préparés pour Ollama.

## Exemple GGUF

```bash
ollama run hf.co/unsloth/gpt-oss-20b-GGUF:Q4_K_M
```

Vérifier sur la fiche du dépôt que le tag existe, que l’architecture est prise en charge et que la mémoire suffit. Le format GGUF seul ne garantit pas la compatibilité. Pour un fichier GGUF compatible déjà téléchargé, Ollama permet aussi l’import via un Modelfile.

[Guide officiel Hugging Face pour Ollama](https://huggingface.co/docs/hub/fr/ollama).
