---
comments: true
---
# Première IA locale, pas à pas

**Niveau débutant.** Objectif : obtenir une première réponse en français sur votre ordinateur, sans compte cloud ni programmation.

## 1. Choisir un modèle adapté

Relevez la RAM (mémoire vive), la VRAM (mémoire graphique, si disponible) et l’espace libre sur votre disque. Consultez [Matériel et compatibilité](materiel.md) pour savoir où trouver ces informations.

Pour ce premier essai, nous utiliserons [Qwen3](https://ollama.com/library/qwen3), disponible en plusieurs tailles dans Ollama.

| Modèle | Quand l’essayer |
|---|---|
| `qwen3:1.7b` | Machine modeste ou sans GPU dédié, pour des tâches simples. |
| `qwen3:4b` | Compromis pour discuter, résumer et reformuler. |
| `qwen3:8b` | Machine disposant de davantage de mémoire, pour des tâches plus exigeantes. |

Commencez petit. Ces exemples ne garantissent pas la compatibilité : la mémoire disponible, la quantification et la longueur du contexte influencent les besoins. Sur un Mac Apple Silicon, le processeur et le GPU partagent la mémoire unifiée.

## 2. Installer Ollama

Suivez [l’installation pour Windows, macOS ou Linux](ollama.md#installation), puis lancez Ollama. Ouvrez PowerShell sous Windows ou le Terminal sous macOS/Linux.

Vérifiez que l’installation fonctionne :

```bash
ollama --version
```

Une version doit s’afficher. Si la commande est inconnue, fermez et rouvrez le terminal après l’installation.

## 3. Télécharger et lancer le modèle

```bash
ollama pull qwen3:1.7b
ollama run qwen3:1.7b
```

La première commande télécharge le modèle et nécessite Internet ainsi que de l’espace disque. La seconde ouvre une conversation dans le terminal. Une fois le téléchargement terminé, le modèle local peut fonctionner hors ligne.

## 4. Poser une première question

À l’invite de conversation, écrivez :

```text
Explique-moi la différence entre RAM et VRAM en trois phrases simples,
avec un exemple concret.
```

Essayez ensuite :

```text
Reformule ton explication pour quelqu’un qui débute en informatique.
```

Le modèle peut s’appuyer sur les messages précédents tant qu’ils restent dans sa [fenêtre de contexte](fiabilite.md#comprendre-la-fenetre-de-contexte).

Pour quitter la conversation, saisissez `/bye`. Pour retrouver les modèles installés, utilisez `ollama list` dans le terminal. Vous pouvez également utiliser [une interface graphique](interfaces.md).

## 5. Résoudre les premières erreurs

| Symptôme | Que faire ? |
|---|---|
| `ollama` introuvable | Vérifier l’installation et rouvrir le terminal. |
| Impossible de joindre Ollama | Vérifier que l’application ou le service Ollama est lancé. |
| Téléchargement interrompu | Vérifier Internet et l’espace libre, puis relancer `ollama pull qwen3:1.7b`. |
| Mémoire insuffisante | Fermer les applications gourmandes, choisir un modèle plus petit ou réduire le contexte. |
| Réponse très lente | Attendre le premier chargement, puis vérifier `ollama ps` et essayer un modèle plus léger. |
| Réponse incorrecte | Reformuler, fournir les informations nécessaires et vérifier les faits. |

Voir aussi le [dépannage réseau](acces-reseau/depannage.md) si Ollama tourne sur une autre machine.

## Vérifier son installation

Cochez les vérifications effectuées. Vos choix restent enregistrés dans ce navigateur.

<div class="gx-checklist">
  <label><input type="checkbox" data-gx-check="debuter-materiel"> Matériel et espace disque vérifiés.</label>
  <label><input type="checkbox" data-gx-check="debuter-ollama"> Ollama installé et version affichée.</label>
  <label><input type="checkbox" data-gx-check="debuter-modele"> Modèle téléchargé et lancé.</label>
  <label><input type="checkbox" data-gx-check="debuter-reponse"> Première réponse obtenue et vérifiée.</label>
</div>

## Et maintenant ?

- [Comprendre la fiabilité et les limites](fiabilite.md).
- [Discuter avec ses propres documents](rag.md).
- [Entretenir son installation](maintenance.md).

Référence : [commandes officielles Ollama](https://docs.ollama.com/cli).
