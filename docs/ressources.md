---
comments: true
---
# Ressources et outils

Retrouvez les sites, formations et logiciels utiles pour découvrir l’IA locale, choisir votre matériel et progresser à votre rythme.

## Apprendre et comprendre

| Ressource | Ce qu’elle apporte |
|---|--- |
| [Elements of AI](https://www.elementsofai.fr/) | Cours gratuit en français sur les principes et limites de l’IA. |
| [Hugging Face — Qu’est-ce qu’un LLM ?](https://huggingface.co/learn/agents-course/fr/unit1/what-are-llms) | Introduction en français aux modèles de langage et aux tokens. |
| [Transformer Explainer](https://poloclub.github.io/transformer-explainer/) | Démonstration interactive en anglais pour visualiser la génération de texte et l’effet des réglages. |
| [Hugging Face — Cours LLM](https://huggingface.co/learn/llm-course/fr/chapter1/1) | Approfondir les Transformers, les tokenizers et l’utilisation des modèles avec Python. |

Dans le guide : [Comprendre les modèles](modeles.md) · [Fiabilité et contexte](fiabilite.md).

## Vérifier son matériel

| Ressource | Ce qu’elle apporte |
|---|--- |
| [GPU-Z](https://www.techpowerup.com/gpuz/) | Identifier sa carte graphique, sa VRAM et son activité sous Windows. |
| [Can I Run AI](https://canirun.ai/) | Estimer quels modèles sont compatibles avec son ordinateur. |
| [Hugging Face Memory Calculator](https://huggingface.co/spaces/hf-accelerate/model-memory-usage) | Estimer la mémoire nécessaire aux poids d’un modèle selon sa précision. |
| [LLMFit](https://github.com/tylrcc/llmfit) | Évaluer en local la mémoire nécessaire aux modèles et mesurer leurs performances depuis le terminal. |

Les estimations de mémoire ne remplacent pas un essai réel : le contexte, les autres applications et le moteur influencent la consommation. Voir [Matériel et compatibilité](materiel.md).

## Trouver et comparer des modèles

| Ressource | Ce qu’elle apporte |
|---|--- |
| [Ollama Library](https://ollama.com/library) | Trouver les modèles prêts à être téléchargés avec Ollama. |
| [Hugging Face Hub](https://huggingface.co/models) | Rechercher des modèles par format, tâche, langue et licence. |
| [Arena](https://lmarena.ai/) | Comparer les modèles à partir de préférences humaines. |
| [Artificial Analysis](https://artificialanalysis.ai/) | Consulter des comparatifs de capacités et performances. |
| [LiveBench](https://livebench.ai/) | Consulter des évaluations standardisées de raisonnement, code et autres capacités. |

Les scores publics ne prédisent pas nécessairement les performances d’une version quantifiée sur votre machine. Voir [Choisir et comparer](benchmarks.md).

## Installer et utiliser son IA

| Ressource | Ce qu’elle apporte |
|---|--- |
| [Ollama](https://ollama.com/download) | Installer un moteur et lancer ses modèles locaux. |
| [LM Studio](https://lmstudio.ai/) | Télécharger et utiliser des modèles depuis une interface graphique. |
| [Jan](https://jan.ai/) | Discuter avec des modèles locaux dans une application de bureau. |
| [AnythingLLM](https://docs.anythingllm.com/installation-desktop/overview) | Créer des espaces de travail et interroger ses documents (RAG). |
| [Open WebUI](https://docs.openwebui.com/) | Installer une interface web de conversation compatible avec Ollama. |
| [llama.cpp](https://github.com/ggml-org/llama.cpp) | Exécuter des modèles GGUF et ajuster finement les paramètres d’inférence. |

Pour débuter : [Première IA locale](debuter.md) · [Discuter avec ses documents](rag.md) · [Interfaces graphiques](interfaces.md).

## Tester ses performances

| Ressource | Ce qu’elle apporte |
|---|--- |
| [Commandes Ollama](https://docs.ollama.com/cli) | Vérifier les modèles installés, chargés et leurs réglages. |
| [llama-bench](https://github.com/ggml-org/llama.cpp/tree/master/tools/llama-bench) | Mesurer le débit de traitement et de génération de modèles GGUF. |
| [Promptfoo avec Ollama](https://www.promptfoo.dev/docs/providers/ollama/) | Automatiser des essais et comparer les réponses à des questions identiques. |

Commencez par les mesures simples du chapitre [Performances et optimisation](performances.md). Utilisez des exemples fictifs sur les sites externes et vérifiez les fournisseurs configurés dans les outils d’évaluation avant d’y soumettre des données privées.

## Trouver de l’aide

| Ressource | Ce qu’elle apporte |
|---|--- |
| [FAQ Ollama](https://docs.ollama.com/faq) | Réponses aux questions courantes sur la configuration et les mises à jour. |
| [Dépannage Ollama](https://docs.ollama.com/troubleshooting) | Consulter les pistes de diagnostic officielles. |
| [Hugging Face Forums](https://discuss.huggingface.co/) | Questions techniques et échanges sur les modèles et les outils. |
| [GitHub Discussions du guide](https://github.com/Srblx/guide-ia-locale/discussions) | Poser une question, partager sa configuration ou proposer une amélioration. |

Pour un problème local, consultez aussi [Maintenance](maintenance.md), [Dépannage réseau](acces-reseau/depannage.md) et [Questions et communauté](questions.md).

!!! tip "Par où commencer ?"
    Si vous découvrez l’IA locale, commencez par le cours Elements of AI, vérifiez votre matériel avec Can I Run AI, puis suivez le [parcours débutant](debuter.md). Les outils plus techniques pourront vous accompagner par la suite.
