# Fiche — Copilote Responsable

À remplir en 2 minutes. C'est ce qui permet d'intégrer ton travail au site final.

- **Qui** :
- **Ce qui marche déjà** :
- **Ce qui reste à faire** :
- **Comment le lancer ou le tester** :
- **Fichier d'entrée** (la page ou le script à ouvrir) :
- **Fournisseur d'IA et modèle utilisés** :
- **Ce qui est envoyé à l'IA** (texte du visiteur, fiches des œuvres…) :
- **Ce dont tu as besoin du site** :

## Déjà en place dans le site

- La fenêtre « Guide » de l'accueil (`index.html`, `assets/js/museum.js`, fonction `guide`). Elle répond sans IA, en cherchant dans le catalogue : c'est le **mode sans IA** exigé par le défi.
- `Musee.charger()` renvoie le contenu de `data/oeuvres.json`.

## Ce que le jury attend

- Un copilote **ciblé** (pas un chatbot généraliste), présenté sur la page d'accueil.
- Il signale ses incertitudes et ses limites.
- La clé d'IA n'est jamais dans le navigateur : il faut un petit serveur qui fait l'appel.
- Le site reste utilisable sans IA.
- Utilisable au clavier et avec un lecteur d'écran.
- Une page « Comment marche notre copilote ? » : modèle, données envoyées, nombre d'appels par usage, limites.
- Trois requêtes à tester par le jury, dont une requête piège.

Rappel : aucune clé dans ce dossier. Le dépôt est public.
