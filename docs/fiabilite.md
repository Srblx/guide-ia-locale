---
comments: true
---
# Fiabilité, hallucinations et fenêtre de contexte

**Niveau débutant à intermédiaire.** Apprenez à repérer les erreurs d’un modèle et à gérer ce qu’il peut lire pendant une conversation.

## Pourquoi un modèle peut se tromper

Un modèle de langage produit du texte à partir des informations qu’il reçoit et de ce qu’il a appris. Une réponse peut sembler convaincante tout en contenant une erreur. On parle d’**hallucination** lorsque le modèle invente une information, une citation ou une source.

| Situation | Risque |
|---|---|
| Question sur une actualité récente | Information dépassée ou inventée. |
| Demande de référence précise | Article, auteur ou lien fictif. |
| Calcul complexe | Résultat faux malgré une explication plausible. |
| Question ambiguë | Interprétation différente de votre intention. |

Un modèle plus grand peut être meilleur sur certaines tâches, mais aucune taille ne garantit une réponse exacte. Le fonctionnement hors ligne limite aussi l’accès aux informations récentes.

## Vérifier une réponse

1. Préciser le besoin, le contexte et le format attendu.
2. Demander au modèle de signaler les informations manquantes.
3. Vérifier les chiffres, citations et références dans les sources originales.
4. Tester les calculs avec une calculatrice et les commandes dans un environnement adapté.
5. Faire valider les décisions importantes par une personne compétente.

Exemple de prompt :

```text
Résume ce texte en cinq points. Appuie chaque affirmation sur un passage
fourni. Signale les éléments incertains ou absents du texte.
```

Cette consigne réduit certains risques sans garantir l’exactitude. Avec le [RAG](rag.md), vérifiez aussi que la source citée soutient réellement la réponse.

## Comprendre la fenêtre de contexte

La fenêtre de contexte représente la quantité de texte que le modèle peut traiter à un instant donné. Elle se mesure en **tokens** (mots, fragments de mots, signes de ponctuation). Un token ne correspond pas systématiquement à un mot.

Le contexte peut contenir les instructions du système, l’historique de conversation, votre question, les extraits de documents et la réponse générée.

Exemple simplifié avec une fenêtre de 4 096 tokens :

<div class="gx-context-bar" role="img" aria-label="Sur 4 096 tokens : 256 instructions, 1 200 historique, 1 800 document ou question, 840 disponibles pour la réponse">
  <span style="flex:256" title="Instructions : 256"></span>
  <span style="flex:1200" title="Historique : 1 200"></span>
  <span style="flex:1800" title="Document ou question : 1 800"></span>
  <span style="flex:840" title="Réponse : 840"></span>
</div>
<p class="gx-context-key">Instructions · Historique · Document ou question · Réponse disponible (dans l’ordre)</p>

| Contenu | Tokens |
|---|---:|
| Instructions | 256 |
| Historique | 1 200 |
| Document ou question | 1 800 |
| Place restante pour la réponse | 840 |
| Total | 4 096 |

Les compteurs réels peuvent inclure des éléments techniques supplémentaires. Si la limite est atteinte, le moteur ou l’interface peut raccourcir l’historique, tronquer une entrée, interrompre la réponse ou refuser la requête. Le comportement dépend de l’outil.

Un historique enregistré sur disque reste consultable dans l’interface, mais le modèle ne reçoit pas forcément tous les anciens messages. Un grand contexte ne garantit pas non plus que le modèle exploite correctement chaque détail.

## Régler le contexte dans Ollama

??? info "Réglages techniques du contexte dans Ollama"

    La capacité maximale annoncée par le modèle et la taille effectivement configurée dans Ollama peuvent différer. Une fenêtre plus grande augmente généralement la consommation de RAM ou VRAM, notamment à cause du cache KV, qui conserve des informations intermédiaires nécessaires au traitement des tokens.

    Dans une conversation lancée avec `ollama run qwen3:1.7b`, saisissez par exemple :

    ```text
    /set parameter num_ctx 4096
    ```

    Puis posez une question. Pour observer le modèle chargé, ouvrez un second terminal :

    ```bash
    ollama ps
    ```

    Sur les versions récentes, la colonne `CONTEXT` affiche la taille allouée. Augmentez progressivement le contexte si le modèle et la mémoire disponible le permettent. Si les performances se dégradent, revenez à une valeur plus petite. Les interfaces graphiques peuvent appliquer leurs propres réglages.

Pour les longues conversations, résumez les échanges importants et démarrez une nouvelle conversation avec ce résumé. Pour un gros document, utilisez le [RAG](rag.md) ou découpez le texte par sujet.

Références : [contexte dans Ollama](https://docs.ollama.com/context-length), [FAQ locale](https://docs.ollama.com/faq) et [performances](performances.md).
