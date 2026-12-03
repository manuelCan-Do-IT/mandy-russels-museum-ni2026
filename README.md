# Musée des réussites de l'humanité · 2006 → 2046

Projet de l'équipe **Mandy Russell Lovers** pour la **Nuit de l'Info 2026** (CESI La Rochelle).

> De retour de 2046, nous avons ouvert le musée des réussites de l'humanité : salles thématiques,
> frise du temps, attractions… et une salle secrète.

## Ce qu'il y a dans le dépôt

```
index.html              Accueil du musée (démo)
assets/css/             Styles du musée
assets/js/              Scripts du musée
data/oeuvres.json       ⭐ LA source unique des salles et des œuvres (à remplir par l'équipe contenu)
escape/                 Défi « Cyber Escape Challenge » : la salle secrète
docs/                   Documentation des défis (rendus pour les jurys)
robots.txt              Fait partie de l'énigme 1 de l'escape game : ne pas le modifier !
```

## Les défis et où ils vivent

| Défi | Dossier | Statut |
|---|---|---|
| Sujet national : le musée | racine + `data/` | Démo en ligne |
| Cyber Escape Challenge | `escape/` | Jouable (3 énigmes) |
| Copilote Responsable | à venir | — |
| IA qu'à demander (MCP) | à venir | — |
| To IA or not to BE | à venir | — |

## Lancer le site sur son PC

Le site doit être ouvert **via un petit serveur web** (sinon le fichier des œuvres ne se charge pas).

- **VS Code** : installer l'extension *Live Server*, clic droit sur `index.html` → *Open with Live Server*.
- **Ou en ligne de commande**, dans le dossier du projet :

```
python -m http.server 8000
```

puis ouvrir http://localhost:8000

## Ajouter une œuvre

Ouvrir `data/oeuvres.json`, copier un bloc d'œuvre, changer l'`id` (unique, ex. `2019-trou-noir`) et remplir les champs.
`fiction: true` pour les inventions imaginées après 2026. Images : uniquement libres de droit (ex. Wikimedia Commons), avec le crédit dans `credit_image`.

## Règles d'équipe

1. Toujours faire `git pull` avant de commencer à travailler.
2. Chacun travaille dans **son dossier** (un dossier par défi) pour éviter les conflits.
3. Petits commits fréquents, avec un message clair.
4. **Jamais** de clé d'API, de mot de passe ou de fichier `.env` dans le dépôt.

## Licence

Code sous licence **MIT** (voir `LICENSE`). Textes et contenus sous **CC BY-SA 4.0**.
