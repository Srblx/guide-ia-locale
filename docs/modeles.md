---
comments: true
---
# Comprendre les modèles

## Vocabulaire

| Terme | Définition |
|---|---|
| RAM | Mémoire vive utilisée par les programmes |
| VRAM | Mémoire graphique dédiée, si disponible |
| GPU | Processeur graphique |
| CPU | Processeur central |
| LLM | Grand modèle de langage |
| API | Interface de communication entre logiciels |
| RAG | Recherche de passages documentaires pour enrichir une requête |
| 8B | 8 milliards de paramètres |
| GGUF | Format courant pour llama.cpp et Ollama |
| Safetensors | Format de stockage de tenseurs |
| Q4 / Q8 | Quantification approximative sur 4 / 8 bits |
| Instruct | Modèle adapté au suivi des instructions |
| MoE | Architecture à plusieurs experts |
| Contexte | Tokens accessibles pendant une requête |
| Vision | Analyse d’images |
| Embedding | Représentation vectorielle |

## Comment une réponse est produite

```mermaid
flowchart TD
    A[Votre question] --> B[Découpage en tokens]
    B --> C[Modèle de langage]
    C --> D[Prédiction du prochain token]
    D -->|Suite de la génération| C
    D -->|Fin de génération| E[Réponse affichée]
```

Le modèle produit progressivement les tokens de la réponse en s’appuyant sur le contexte disponible. Pour les limites de cette mémoire, voir [Fiabilité et fenêtre de contexte](fiabilite.md#comprendre-la-fenetre-de-contexte).

## Quantification

Pour un modèle dense de 32B, les poids seuls représentent théoriquement 16 Go à 4 bits, 32 Go à 8 bits et 64 Go à 16 bits. Les tailles réelles diffèrent. Q4_K_M est un point de départ courant pour les modèles GGUF compatibles.

Consulter la fiche du modèle, sa licence, ses langues, ses capacités et ses limites. Les modèles à poids ouverts ne sont pas nécessairement open source au sens strict.

Pour comprendre la taille du contexte et ses effets sur la conversation, voir [Fiabilité et fenêtre de contexte](fiabilite.md#comprendre-la-fenetre-de-contexte).
