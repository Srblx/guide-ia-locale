---
comments: true
---
# Mesurer les performances locales

```bash
ollama run qwen3:8b --verbose
ollama ps
```

Comparer le débit de génération, le temps de chargement, la VRAM et la qualité. Avec NVIDIA, surveiller `nvidia-smi`. Pour des tests plus techniques, consulter [llama-bench](https://github.com/ggml-org/llama.cpp/tree/master/tools/llama-bench).

| Critère | Modèle A | Modèle B |
|---|---|---|
| Version / quantification | | |
| Contexte | | |
| Tokens/s | | |
| VRAM | | |
| Qualité en français | | |
| Code / raisonnement | | |

Utiliser les mêmes prompts, paramètres et conditions matérielles. Répéter les mesures ; distinguer chargement à froid et génération après chargement.
