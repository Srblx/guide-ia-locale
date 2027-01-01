# Guide de l’IA locale

Site Markdown avec MkDocs Material, GitHub Pages et intégration Giscus facultative.

Autres projets ASRBL — [Dev](https://dev.aserbelloni.fr) · [Portfolio](https://portfolio.aserbelloni.fr).

## Publication
1. Créer un dépôt GitHub public vide nommé `guide-ia-locale`.
2. Décompresser cette archive. Envoyer **tout le contenu**, y compris `.github` et `.gitignore`, à la racine du dépôt. Le plus fiable est Git :
   ```bash
   git init -b main
   git add .
   git commit -m "Publication initiale du guide"
   git remote add origin https://github.com/VOTRE-PSEUDO/guide-ia-locale.git
   git push -u origin main
   ```
3. Dans Settings > Pages, choisir GitHub Actions comme source. Dans Actions, lancer « Publier la documentation » si nécessaire.
4. Récupérer l’URL dans Settings > Pages. Renseigner `site_url` dans `mkdocs.yml` avec cette URL complète, puis publier la modification.

## Questions et commentaires
1. Settings > General > Features : activer Discussions.
2. Installer l’application https://github.com/apps/giscus sur ce dépôt uniquement.
3. Sur https://giscus.app/fr, saisir `PSEUDO/guide-ia-locale`, sélectionner une catégorie (par exemple Announcements pour les commentaires par page) et le mapping pathname.
4. Copier les quatre valeurs générées dans `mkdocs.yml`, à la racine du YAML :
   ```yaml
   extra:
     giscus:
       repo: PSEUDO/guide-ia-locale
       repo_id: IDENTIFIANT_GENERE
       category: Announcements
       category_id: IDENTIFIANT_GENERE
   ```
5. Créer aussi une catégorie Questions/Réponses dans Discussions. Ajouter son lien réel dans `docs/questions.md`. S’abonner aux discussions via Watch > Custom > Discussions.
6. Publier, puis tester un commentaire connecté à GitHub. Les commentaires sont publics et hébergés par GitHub. Sans configuration Giscus, le guide reste utilisable sans commentaires intégrés.

## Prévisualisation locale
```bash
python -m venv .venv
# Windows PowerShell : .venv\Scripts\Activate.ps1
# Linux/macOS : source .venv/bin/activate
pip install -r requirements.txt
mkdocs serve
```
Ouvrir http://127.0.0.1:8000. Modifier les fichiers de `docs/`, puis commit/push pour publier.

Le contenu constitue une première édition à relire et tester sur les systèmes ciblés. Les liens et versions des outils évoluent. Aucun dépôt distant n’est créé par cette archive.
