---
comments: true
---
# Discuter avec ses documents (RAG)

**Niveau débutant à intermédiaire.** Interrogez vos PDF, notes ou manuels depuis une interface reliée à votre IA locale.

## Comprendre le RAG

Le RAG (*Retrieval-Augmented Generation*, ou génération augmentée par récupération) permet au modèle de consulter des extraits de vos documents pour répondre à une question. Les poids du modèle restent inchangés.

```mermaid
flowchart TD
    D[Documents] --> I[Découpage et indexation]
    Q[Votre question] --> R[Recherche des passages pertinents]
    I --> R
    R --> M[Modèle local]
    M --> A[Réponse avec sources si disponibles]
```

Un modèle d’**embedding** transforme les passages et la question en représentations numériques. Une **base vectorielle** conserve ces représentations pour retrouver des passages proches de la question. Le modèle de conversation reçoit ensuite les extraits sélectionnés.

## Premier essai avec AnythingLLM

### Préparer les outils

1. Installer Ollama et un modèle de conversation en suivant le [parcours débutant](debuter.md).
2. Installer [AnythingLLM Desktop](https://docs.anythingllm.com/installation-desktop/overview) sur le même ordinateur.
3. Dans les paramètres d’AnythingLLM, choisir Ollama comme fournisseur de modèle de langage, avec l’adresse `http://127.0.0.1:11434`, puis sélectionner le modèle téléchargé.
4. Choisir le moteur d’embedding intégré local et la base vectorielle locale (LanceDB). Les noms de menus peuvent varier selon la version. Le premier chargement peut nécessiter Internet.

### Créer un document de test

Enregistrez le texte fictif suivant dans un fichier nommé `club.txt` :

```text
Club Horizon
La bibliothèque est ouverte le mardi de 14 h à 18 h.
L’adhésion annuelle coûte 35 euros.
Les livres peuvent être empruntés pendant 21 jours.
```

Créez un espace de travail dans AnythingLLM. Importez le fichier et choisissez l’option d’indexation (Embed) pour l’ajouter aux documents de cet espace. Attendez la fin de l’indexation.

Posez ensuite cette question dans l’espace :

```text
D’après les documents de cet espace, quel est le prix de l’adhésion
et combien de temps peut-on emprunter un livre ? Cite les passages utilisés.
Si l’information est absente, indique-le.
```

Réponse attendue : 35 euros et 21 jours. Vérifiez les passages cités dans le fichier original.

Posez également une question sans réponse dans le document, par exemple « Quel est le numéro de téléphone du club ? ». Le modèle devrait indiquer que cette information manque. Il peut néanmoins inventer une réponse : c’est un test utile.

## Vérifier son premier essai

Cochez les vérifications effectuées. Vos choix restent enregistrés dans ce navigateur.

<div class="gx-checklist">
  <label><input type="checkbox" data-gx-check="rag-local"> Modèle, embeddings et stockage configurés en local.</label>
  <label><input type="checkbox" data-gx-check="rag-index"> Document importé et indexé.</label>
  <label><input type="checkbox" data-gx-check="rag-source"> Réponse comparée au document original.</label>
  <label><input type="checkbox" data-gx-check="rag-absent"> Question sans réponse dans le document testée.</label>
</div>

## Aller plus loin

??? tip "Dépanner et améliorer la recherche documentaire"

    | Problème | Piste d’amélioration |
    |---|---|
    | PDF scanné sans texte exploitable | Utiliser un outil local de reconnaissance de caractères (OCR). |
    | Réponse incomplète | Poser une question plus précise, vérifier les extraits retrouvés. |
    | Documents volumineux | Indexer par thème et ajuster la taille des passages si nécessaire. |
    | Information devenue obsolète | Actualiser le document et son index. |
    | Changement de modèle d’embedding | Reconstruire l’index avec le nouveau modèle. |

Les extraits retrouvés occupent une partie de la [fenêtre de contexte](fiabilite.md#comprendre-la-fenetre-de-contexte). Une recherche imparfaite peut ignorer le bon passage, même si le document est indexé.

!!! warning "Confidentialité"
    Vérifiez que le modèle de conversation, les embeddings et le stockage sont locaux. Désactivez les connecteurs cloud inutiles. Commencez avec des fichiers fictifs et testez hors ligne une fois les composants téléchargés. Les documents indexés et leurs extraits peuvent rester sur le disque.

Voir aussi [Confidentialité et sécurité](confidentialite.md), [Fiabilité des réponses](fiabilite.md) et la [documentation AnythingLLM sur les documents](https://docs.anythingllm.com/chatting-with-documents/introduction).
