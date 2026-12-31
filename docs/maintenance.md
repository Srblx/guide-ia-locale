---
comments: true
---
# Entretenir son IA locale

**Niveau débutant à intermédiaire.** Gardez Ollama à jour, gérez les modèles installés et récupérez de l’espace disque.

## Faire l’inventaire

Dans un terminal, exécutez :

```bash
ollama --version
ollama list
ollama ps
```

La première commande indique la version d’Ollama, la deuxième liste les modèles téléchargés et leur taille, la troisième montre les modèles actuellement chargés en mémoire.

## Mettre à jour Ollama

- Windows et macOS : utiliser l’option de redémarrage pour appliquer les mises à jour lorsqu’elle est proposée, ou récupérer l’installateur sur le [site officiel](https://ollama.com/download).
- Linux : suivre la [procédure officielle de mise à jour](https://docs.ollama.com/faq#how-can-i-upgrade-ollama) adaptée à l’installation.
- Interface graphique : suivre sa propre procédure de mise à jour (Open WebUI, AnythingLLM, etc.).

Avant une mise à jour, noter la version actuelle et sauvegarder les réglages, conversations ou espaces documentaires importants selon l’outil utilisé. Après la mise à jour, vérifier `ollama --version` et lancer une courte conversation de test.

## Actualiser un modèle

```bash
ollama pull qwen3:1.7b
```

Cette commande récupère les données manquantes ou mises à jour pour ce tag. Un tag peut pointer vers une révision différente avec le temps. Si vous avez besoin de résultats reproductibles, notez l’identifiant affiché par `ollama list` avant l’actualisation, puis comparez les réponses sur quelques questions identiques.

## Libérer la mémoire ou le disque

| Commande | Effet |
|---|---|
| `ollama stop qwen3:1.7b` | Décharge le modèle de la mémoire, conserve ses fichiers. |
| `ollama rm qwen3:1.7b` | Supprime le modèle installé sous ce nom. |

!!! warning "Avant de supprimer un modèle"
    Vérifiez son nom exact avec `ollama list` et assurez-vous que vos interfaces ou automatisations ne l’utilisent plus. Il faudra le télécharger à nouveau pour le réutiliser. Sauvegardez les modèles personnalisés et leurs fichiers de configuration si nécessaire.

Exemple pour retirer un modèle inutilisé :

```bash
ollama list
ollama stop qwen3:1.7b
ollama rm qwen3:1.7b
ollama list
```

La commande `stop` est utile si le modèle est chargé. Les fichiers communs à plusieurs modèles peuvent rester sur le disque, donc la place récupérée peut être inférieure à la taille affichée par Ollama.

## Vérifier l’espace disponible

=== "Windows"

    Ouvrir l’Explorateur de fichiers, puis **Ce PC** pour consulter l’espace libre du lecteur concerné.

=== "macOS"

    Ouvrir les Réglages système, puis **Général > Stockage**.

=== "Linux"

    ```bash
    df -h
    ```

Évitez de supprimer manuellement les fichiers internes d’Ollama : utilisez ses commandes de gestion. Les historiques, documents RAG et caches des autres applications sont stockés séparément. Consultez les paramètres de chaque application pour les gérer et sauvegardez ce que vous souhaitez conserver.

## Routine simple

- Vérifier les mises à jour et l’espace disque de temps en temps.
- Supprimer les modèles devenus inutiles.
- Tester les réponses après un changement de modèle ou de version.
- Sauvegarder les données importantes, notamment les documents originaux et configurations personnalisées.

Référence : [commandes Ollama](https://docs.ollama.com/cli).
