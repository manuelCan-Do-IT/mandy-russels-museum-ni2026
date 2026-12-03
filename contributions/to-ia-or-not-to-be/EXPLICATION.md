# Note d'intégration — To IA or not to BE

## 1. En une phrase : ce que fait ce travail, et pour quel défi.
Ce travail fournit un moteur de détection conversationnel en Python (FastAPI) et une page vitrine de test avec widget flottant pour le défi **To IA or not to BE** (Nuit de l'Info 2026), afin d'évaluer si un visiteur répond comme un humain ou comme une IA sur un interrogatoire en plusieurs tours.

## 2. Liste des fichiers : pour chacun, son rôle en une ligne.
* `chatbot.py` : serveur FastAPI gérant les sessions en mémoire, les questions, l'analyse des réponses, le score pondéré (dont une question piège) et le verdict final.
* `mini_site_de_test_to_ia_or_not_to_be.html` : page vitrine de démonstration intégrant le bouton flottant, la fenêtre de chat et les appels vers l'API FastAPI.
* `FICHE.md` : fiche synthétique de dépôt (5 lignes) décrivant le défi, le fonctionnement, le lancement et les points de vigilance.
* `EXPLICATION.md` : présente note d'intégration technique à destination de l'équipe.

## 3. Comment le lancer et le tester, étape par étape, avec les commandes exactes.
1. Installer les dépendances Python (`fastapi`, `uvicorn`, `pydantic`) si elles ne sont pas déjà installées (version exacte : à vérifier).
2. Lancer le serveur FastAPI dans un terminal :
   `python -m uvicorn chatbot:app --host 127.0.0.1 --port 8000 --reload`
3. Lancer le serveur HTTP statique dans un second terminal :
   `python -m http.server 5500`
4. Ouvrir `http://localhost:5500/mini_site_de_test_to_ia_or_not_to_be.html` dans un navigateur, cliquer sur le bouton flottant en bas à droite pour ouvrir le chatbot, répondre aux tours jusqu'au verdict ou cliquer sur « Quitter ».

## 4. Comment ça marche : le parcours d'une action de l'utilisateur, du clic jusqu'au résultat.
1. Au clic sur l'icône/bouton du chatbot, le front-end appelle `POST /session/start` sur `127.0.0.1:8000`, crée une session en mémoire (`SESSIONS`) avec un `session_id` (`uuid4`), démarre le chronomètre (`time.monotonic()`) et reçoit la première question ainsi que les libellés d'interface.
2. À chaque envoi de message, le front-end appelle `POST /session/message` avec `session_id` et `message`.
3. `chatbot.py` calcule le temps écoulé (`elapsed`), évalue les contraintes de style/forme/rapidité/limite de mots (ou, sur la question piège marquée `is_trap: True`, vérifie si la réponse contient `610` en moins de `10.0` secondes), calcule le score du tour, choisit une réaction non répétée dans la session (`used_reactions`) et prépare la question suivante.
4. Quand le nombre maximum de tours (`max_turns`, entre 5 et 8) est atteint ou que l'utilisateur clique sur « Quitter » (`action: "quit"`), `compute_weighted_score()` combine à 50 % la moyenne des tours pièges et à 50 % celle des autres tours, supprime la session de `SESSIONS` et renvoie `final_label` (`je tes arreter`, `fin de interrogatoire humain` ou `fin de interrogatoire incertain`) et `headline`.
5. À la fermeture (`POST /session/close`), la session est également retirée de la mémoire RAM.

## 5. Ce qui vient de l'extérieur : services d'IA (fournisseur, modèle), librairies, polices, images, avec leur adresse d'origine.
* **Services d'IA (fournisseur, modèle)** : aucun appel à un fournisseur ou modèle d'IA externe dans `chatbot.py` (détection locale par règles et expressions régulières).
* **Librairies Python** : `fastapi`, `uvicorn`, `pydantic` (et modules standard `re`, `time`, `uuid`, `typing`) — adresses d'origine / versions installées : à vérifier.
* **Librairies front-end, polices, images** : à vérifier dans `mini_site_de_test_to_ia_or_not_to_be.html` (la page vitrine utilise un bouton flottant avec icône SVG et communique avec `http://127.0.0.1:8000`).

## 6. Données : ce qui est enregistré chez le visiteur (cookie, stockage du navigateur) et ce qui est envoyé à un serveur ou à une IA.
* **Enregistré chez le visiteur (cookie, stockage du navigateur)** : à vérifier dans `mini_site_de_test_to_ia_or_not_to_be.html` (identifiant de session en mémoire JS / état d'affichage ; pas de cookie ou `localStorage` confirmé dans `chatbot.py`).
* **Envoyé au serveur** : `max_turns` au démarrage (`POST /session/start`), `session_id`, `message` et `action` à chaque tour (`POST /session/message`), et `session_id` à la fermeture (`POST /session/close`).
* **Stocké côté serveur** : uniquement en mémoire vive (`SESSIONS` en RAM), purgé automatiquement après `1800` secondes (`30` minutes) d'inactivité ou immédiatement à la fin / fermeture de session ; aucune base de données ni envoi vers une IA externe.

## 7. Clés et réglages nécessaires : leur NOM seulement et où les placer. N'écris jamais la valeur d'une clé.
* Aucune clé API ni secret n'est requis par `chatbot.py`.
* Réglages présents dans `chatbot.py` : `SESSION_TTL_SEC`, `TRAP_FAST_SEC`, `TRAP_EXPECTED_ANSWER`, `QUESTIONS`, `FORMAL_RE`, `DIPLOMATIC_RE`, `ORAL_MARKERS`, `VAGUE_REACTIONS`, `TRAP_CAUGHT_REACTIONS`, `TRAP_OTHER_REACTIONS`, `UI_TEXTS`, et l'adresse/port du serveur (`127.0.0.1:8000`) ainsi que la configuration `CORS` (`allow_origins`).

## 8. Ce dont ce travail a besoin du site principal (une page, un bouton, le fichier data/oeuvres.json…).
* D'après le code fourni, `chatbot.py` n'a pas besoin de `data/oeuvres.json` ni d'une page précise du site principal : il expose une API HTTP JSON (`POST /session/start`, `POST /session/message`, `POST /session/close`) avec `CORS` ouvert (`allow_origins=["*"]`) pouvant être intégrée dans la page ou le widget du site principal (à adapter selon l'architecture finale du site de l'équipe : à vérifier).

## 9. Ce qui marche, ce qui ne marche pas encore, et les bugs connus.
* **Ce qui marche** : démarrage/fermeture de session en RAM, purge TTL 30 minutes, enchaînement des tours, détection des contraintes et de la question piège (`610` en `< 10s`), pondération 50/50, réactions sans répétition par session, et renvoi des verdicts (`final_label` + `headline`).
* **Ce qui ne marche pas encore / limites / bugs connus** :
  * Stockage uniquement en RAM : un redémarrage du processus Python (y compris avec `--reload`) efface `SESSIONS`.
  * `allow_origins=["*"]` est permissif en développement local et pourra être restreint à l'origine du site en production.
  * État de l'intégration dans le site principal de l'équipe : à vérifier.

## 10. Les points fragiles à ne pas casser pendant l'intégration.
* Ne pas exposer de scores numériques dans l'affichage du verdict si l'on veut conserver le rendu attendu (`final_label` et `headline`).
* Ne pas réintroduire les règles ou limites dans les textes des questions (`QUESTIONS`) ou des réactions (`VAGUE_REACTIONS` / `TRAP_*_REACTIONS`) si l'effet de surprise doit être conservé.
* Conserver la mesure du temps (`last_at` mis à jour au moment où la question suivante est envoyée) pour que le chronomètre des réponses et du piège reste cohérent.
* Vérifier l'URL de l'API (`http://127.0.0.1:8000` en local vs URL hébergée) et les noms de champs JSON (`session_id`, `finished`, `question`, `reaction`, `meta_text`, `result.final_label`, `result.headline`) lors du branchement au front-end.