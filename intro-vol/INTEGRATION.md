# Installer le vol d’arrivée

1. Place le dossier `intro-vol/` dans le site statique. La page d’entrée est `intro-vol/index.html`. Depuis le point d’entrée actuel du projet, affiche cette scène dès l’ouverture pour éviter le flash de l’ancien accueil.
2. Dans `intro-vol/index.html`, renseigne l’attribut `data-entree` du `<body>` avec le vrai chemin de la première salle de 2006, relatif à la page d’intro. La fin du vol, « Passer l’intro » et le repli sans WebGL utilisent tous cette destination. Si le champ est vide, le prototype affiche son écran « Première salle · 2006 ».
3. Vérifie le parcours au clavier et au toucher depuis l’adresse de déploiement, y compris si le musée est publié dans un sous-dossier. Pour un essai local, lance le serveur statique du projet, ou `python -m http.server 8000` à la racine du site, puis ouvre `http://localhost:8000/intro-vol/`.

Le vol commence au premier geste. Le délai actuel est de 7 secondes. Pour une prochaine itération, il se règle avec `DUREE_DU_VOL` en haut de `vol.js`. Le modèle, la caméra, l’éclairage et la palette reprennent le prototype validé.

Les trois GLB, la texture de la Terre et les modules Three.js sont livrés localement. Le lien « Crédits » ouvre les attributions. Garde ce lien et le dossier `licences/` dans la version publiée.
