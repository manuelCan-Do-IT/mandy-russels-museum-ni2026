# Musée des réussites de l'Humanité · 2006 — 2046

Projet de l'équipe **Mandy Russell Lovers** pour la **Nuit de l'Info 2026** (CESI La Rochelle).

> De retour de 2046, nous exposons quarante ans de réussites : celles que l'histoire a documentées,
> et celles que nous avons vues là-bas.

Site en ligne : https://manuelcan-do-it.github.io/mandy-russels-museum-ni2026/

## Ce qu'il y a dans le dépôt

```
index.html               Accueil : frise 2006 — 2026 ┆ 2046, vitrine 2007, salles, guide
voyage.html              La visite guidée : 3 portes, 2 ailes, passeport à tamponner
salle.html               Page de salle (une seule page : salle.html?id=numerique…)
oeuvre.html              Fiche d'œuvre (une seule page : oeuvre.html?id=2021-james-webb…)
mentions-legales.html    Mentions légales (brouillon à compléter)
confidentialite.html     Politique de confidentialité (brouillon à compléter)
assets/css/museum.css    ⭐ La charte commune : couleurs, polices, composants
assets/js/museum.js      ⭐ Le script commun : menu, pied de page, partage, salles, œuvres, guide, passeport
assets/js/voyage.js      La logique du voyage guidé (l'apparence est dans museum.css)
assets/js/arrivee.js     La scène de départ en 3D plein écran (accueil) : Fernando accueille, pilotage entre les rochers, score, sons, saut vers 2006
assets/js/arrivee-debut.js  Décide si la scène s'affiche, gère ses boutons et la sortie vers voyage.html. Rejouer : index.html?rejouer
intro-vol/               Le visuel de la scène : vaisseau, rochers, Terre, librairie three.js r169, crédits et licences (et la maquette d'origine, intro-vol/index.html)
assets/js/vol3d.js       La scène 3D du vaisseau de voyage.html (three.js) ; assets/js/vol.js est la version 2D de secours
assets/lib/three/        La librairie 3D three.js (licence MIT), hébergée chez nous
assets/modeles/          Modèles 3D .glb et image de la Terre : chaque fichier doit avoir sa ligne dans CREDITS.md
assets/fonts/            Police Barlow Condensed (licence libre OFL), hébergée chez nous
data/oeuvres.json        ⭐ LA source unique des salles et des œuvres
escape/                  Défi « Cyber Escape Challenge » : la salle secrète
contributions/           ⭐ Un dossier par défi : chaque groupe y dépose son travail (voir contributions/README.md)
docs/                    Documentation des défis (rendus pour les jurys)
robots.txt               Fait partie de l'épreuve 1 de l'escape game : ne pas le modifier !
```

## Créer une nouvelle page (copilote, vigile…)

Copier ce squelette. Le menu, le pied de page et les liens de partage s'ajoutent tout seuls.

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Ma page · Musée des réussites de l'Humanité</title>
  <link rel="stylesheet" href="assets/css/museum.css">
</head>
<body data-page="texte">
  <main id="contenu" class="wrap">
    <h1>Ma page</h1>
  </main>
  <script src="assets/js/museum.js"></script>
</body>
</html>
```

Dans un sous-dossier : `href="../assets/css/museum.css"` et
`<script src="../assets/js/museum.js" data-root="../"></script>`.

Dans vos scripts, `Musee.charger()` renvoie le contenu de `data/oeuvres.json`.
Les couleurs et les polices sont des variables CSS (`var(--accent)`, `var(--panel)`, `var(--display)`…) : utilisez-les, n'inventez pas de nouvelles couleurs.

## Les défis et où ils vivent

| Défi | Où | Statut |
|---|---|---|
| Sujet national : le musée | racine + `data/` | Accueil, voyage guidé, 8 salles en 2 ailes (passé prouvé, futur rapporté), fiches d'œuvre |
| Cyber Escape Challenge | `escape/` | Jouable (3 épreuves), relié à la vitrine de l'accueil |
| Conforme by design | `mentions-legales.html`, `confidentialite.html` | Brouillons à compléter, mesure d'audience à faire |
| Copilote Responsable | `index.html` (fenêtre « Guide ») | Guide sans IA en place (= mode dégradé), IA à brancher |
| To IA or not to BE | à venir | Emplacement prévu sur l'accueil |
| IA qu'à demander (MCP) | à venir | — |

## Règles communes (défi Conforme by design)

1. **Aucune ressource chargée depuis un autre site** : pas de Google Fonts, pas de CDN, pas de YouTube, pas d'iframe.
2. Tout ce qui est enregistré chez le visiteur ou envoyé à un service doit être écrit dans `confidentialite.html`.
3. Images libres de droit uniquement, avec le crédit dans `credit_image`.
4. **Jamais** de clé d'API ni de fichier `.env` dans le dépôt : il est public.

## Lancer le site sur son PC

Le site doit être ouvert **via un petit serveur web** (sinon le catalogue ne se charge pas).

- **VS Code** : extension *Live Server*, clic droit sur `index.html` → *Open with Live Server*.
- **Ou en ligne de commande**, dans le dossier du projet :

```
python -m http.server 8000
```

puis ouvrir http://localhost:8000

## Ajouter une œuvre

Ouvrir `data/oeuvres.json`, copier un bloc d'œuvre, changer l'`id` (unique, ex. `2019-trou-noir`) et remplir les champs.
`fiction: true` pour les inventions imaginées après 2026 : elles vont dans une salle dont l'aile est `futur`. Ne pas supprimer ni renommer `2007-smartphone` : l'escape game en dépend.

## Travailler à plusieurs

1. Toujours faire `git pull` avant de commencer.
2. Chacun travaille dans **ses fichiers** pour éviter les conflits. Prévenir avant de toucher à `museum.css`, `museum.js` ou à la structure de `oeuvres.json`.
3. Petits commits fréquents, avec un message clair.

## Licence

Code sous licence **MIT** (voir `LICENSE`). Textes et contenus sous **CC BY-SA 4.0**. Police Barlow Condensed sous **SIL OFL 1.1** (voir `assets/fonts/OFL.txt`). Librairie three.js sous licence **MIT** (voir `assets/lib/three/LICENSE`). Modèles 3D de Quaternius (**CC0**) et image de la Terre de Solar System Scope (**CC BY 4.0**) : voir `assets/modeles/CREDITS.md`.
