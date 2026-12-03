# Fiche — To IA or not to BE (le Vigile de 2046)

À remplir en 2 minutes. C'est ce qui permet d'intégrer ton travail au site final.

- **Qui** :
- **Ce qui marche déjà** :
- **Ce qui reste à faire** :
- **Comment le lancer ou le tester** :
- **Fichier d'entrée** (la page ou le script à ouvrir) :
- **Moteur utilisé** (fournisseur d'IA et modèle, ou règles maison) :
- **Ce qui est envoyé à l'IA** :
- **Ce dont tu as besoin du site** :

## Déjà en place dans le site

- Un emplacement « Le Vigile de 2046 » dans les attractions de l'accueil.
- Le style de fenêtre de discussion : classes `fenetre`, `journal`, `bulle`, `saisie` dans `assets/css/museum.css` (voir la fenêtre « Guide » de `index.html`).

## Ce que le jury attend

- Un chatbot détective qui cherche à savoir si le visiteur est un humain ou une IA.
- Une partie de 5 à 8 réponses du visiteur, puis un verdict argumenté automatique.
- Un ton soupçonneux, taquin et drôle, mais respectueux. Le visiteur peut quitter à tout moment.
- Rendu : l'adresse du site et où trouver le chatbot, une courte présentation de la stratégie de détection et de ses limites, deux conversations de test complètes (une humaine, une faite par une IA) avec les verdicts, une vidéo de 2 minutes maximum.

Rappel : aucune clé dans ce dossier. Le dépôt est public.

+++ new desc




Défi : To IA or not to BE (Nuit de l'Info 2026) — moteur FastAPI (`chatbot.py`) et page vitrine de test (`mini_site_de_test_to_ia_or_not_to_be.html`).
Évalue les réponses d'un visiteur via des règles de style/cadence et une question piège chronométrée (50 % du score pondéré) pour renvoyer un verdict.
Sessions stockées en mémoire RAM avec expiration automatique (30 min) et fermeture explicite, sans base de données ni appel à une API d'IA externe.
Lancement local : `python -m uvicorn chatbot:app --host 127.0.0.1 --port 8000 --reload` et `python -m http.server 5500`.
Points à surveiller à l'intégration : URL de l'API, persistance en RAM en cas de redémarrage, et absence de clé/secret dans le dépôt.