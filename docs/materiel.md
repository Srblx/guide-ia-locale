---
comments: true
---
# Matériel et compatibilité

## Identifier sa configuration

Relever le GPU, sa VRAM, la RAM, le CPU, le stockage et le système d’exploitation. Sous Windows, utiliser le Gestionnaire des tâches ; avec NVIDIA, `nvidia-smi` permet de consulter la mémoire GPU.

## Où se trouvent les modèles ?

```mermaid
flowchart TD
    D[Disque : fichiers du modèle] --> M[Mémoire vive : RAM]
    M --> G[GPU : VRAM si disponible]
```

Schéma simplifié : les poids sont stockés sur disque, puis chargés en mémoire pour être utilisés. Selon le moteur et le matériel, le calcul peut exploiter le GPU, le CPU ou les deux. Sur les appareils à mémoire unifiée, le CPU et le GPU partagent cette mémoire.

## Estimer la compatibilité

- [Can I Run AI](https://canirun.ai/) : estimation selon le matériel.
- [Hugging Face Memory Calculator](https://huggingface.co/spaces/hf-accelerate/model-memory-usage) : estimation de la mémoire des poids.

| VRAM | Taille indicative en Q4 |
|---|---|
| 8 Go | 7–8B |
| 12 Go | 7–14B selon le contexte |
| 24 Go | 14–32B |
| 48 Go | Jusqu’à environ 70B selon le modèle |

Ces chiffres ne garantissent pas le chargement intégral. Le cache KV, les buffers, les autres applications et la longueur du contexte consomment aussi de la mémoire. Un modèle déporté vers la RAM peut être beaucoup plus lent.
