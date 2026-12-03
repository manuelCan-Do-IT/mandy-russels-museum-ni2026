# Cyber Escape Challenge — « Dossier Chronos »

**Équipe :** Mandy Russell Lovers · Nuit de l'Info 2026
**Défi :** Cyber Escape Challenge (AMAN Technologies / SupNum)
**Accès au jeu :** page d'accueil du musée → vitrine 2007 → « Ouvrir le dossier Chronos », ou menu « Salle secrète » (chemin : `/escape/`)

---

## 1. Le projet

Notre application principale est le **Musée des réussites de l'humanité (2006 → 2046)**, réponse au sujet national 2026.
Le mini-jeu est la **salle secrète** de ce musée : il en reprend les œuvres, l'histoire et les données.

### Scénario

Un pirate venu de 2046, **ROLLBACK**, veut effacer les réussites de l'humanité de la mémoire collective.
Il a déjà volé une œuvre du musée : *« Le smartphone tactile grand public — 2007 »*.
Le joueur doit rouvrir les archives, déchiffrer le message du pirate et identifier son adresse IP pour restaurer l'œuvre.

### Lien avec l'application principale

- Le jeu est une **section du site du musée** (dossier `/escape/`), accessible depuis l'accueil et le menu. Il partage la charte, le menu et le pied de page du musée.
- **Le jeu modifie le musée.** Sur l'accueil, une vitrine datée 2007 est vide : on y voit la découpe de l'objet volé. Dans la salle « Les révolutions numériques », l'œuvre est marquée « Œuvre manquante ». Quand le joueur résout les trois épreuves, l'œuvre revient : la vitrine de l'accueil est pleine, et la fiche de l'œuvre redevient consultable normalement.
- L'œuvre volée est une vraie œuvre de la collection (`data/oeuvres.json`, id `2007-smartphone`).
- L'énigme 1 utilise le vrai fichier `robots.txt` du site du musée.
- Le journal de l'énigme 3 décrit les pages réelles du musée (`/salles/exploration`, `/oeuvres/…`).

## 2. Fonctionnement

| Élément | Détail |
|---|---|
| Technologies | HTML, CSS, JavaScript (aucune dépendance externe) |
| Vérification des réponses | Les réponses ne sont **jamais écrites en clair** dans le code. Le site stocke seulement leur empreinte **SHA-256** (préfixe `chronos:`). La réponse saisie est normalisée (majuscules, sans accents, sans espaces), hachée, puis comparée. |
| Indices | 3 indices progressifs par énigme. Le nombre d'indices utilisés est affiché et compté dans le score. |
| Progression | Sauvegardée dans le navigateur (`localStorage`) : on peut fermer la page et reprendre. |
| Score | Temps total + nombre d'indices. Un drapeau de mission (`NDI{...}`) est affiché à la fin. |
| Accessibilité | Navigation au clavier, lien d'évitement, messages lus par les lecteurs d'écran (`aria-live`), animations coupées si l'utilisateur le demande (`prefers-reduced-motion`). |
| Graphismes | Éléments 2D/3D en CSS, déclenchés par les réussites du joueur : la porte blindée pivote en 3D quand le code est bon, le message de la plaque se déchiffre sous les yeux du joueur, les lignes du pirate s'allument dans le journal, et le téléphone redescend dans sa vitrine à la victoire. |
| Sur téléphone | Un bouton « Consulter le code source de cette page » remplace le clic droit, qui n'existe pas sur mobile. |

## 3. Solutions détaillées

> ⚠️ Section réservée au jury.

### Énigme 1 — La porte des archives (Web Security)

- **Objectif :** trouver le code de secours de la porte.
- **Démarche :**
  1. Afficher le code source de la page (`Ctrl+U`). Un commentaire HTML laissé par un « technicien » indique que le code est rangé dans *le fichier que les robots des moteurs de recherche lisent en premier, à la racine du site*.
  2. Ce fichier est `robots.txt`. En l'ouvrant (`/robots.txt`), on trouve une ligne de commentaire contenant le code.
- **Réponse :** `MNEMOSYNE`
- **Notion de sécurité :** *fuite d'information*. Les commentaires HTML et le fichier `robots.txt` sont publics : on ne doit jamais y mettre d'information sensible. `robots.txt` liste même les dossiers « cachés » (`/archives-chronos/`), ce qui guide les attaquants.

### Énigme 2 — La plaque vandalisée (Cryptographie)

- **Objectif :** déchiffrer le message laissé sur la plaque.
- **Message chiffré :** `SL JVKL KB JVMMYL KLZ HYJOPCLZ LZA SBTPLYL`
- **Démarche :**
  1. « L'empereur romain » → **chiffre de César** (décalage fixe des lettres).
  2. ROLLBACK signe avec le dernier chiffre de l'année de l'œuvre : 2007 → **décalage 7**.
  3. On recule chaque lettre de 7 positions : S→L, L→E, J→C, V→O…
- **Message clair :** `LE CODE DU COFFRE DES ARCHIVES EST LUMIERE`
- **Réponse :** `LUMIERE` (accents acceptés : `LUMIÈRE`)
- **Notion de sécurité :** un chiffrement par décalage n'a que 25 clés possibles : on le casse en quelques secondes par force brute. Il ne protège rien.

### Énigme 3 — Le journal des connexions (Digital Forensics / Network)

- **Objectif :** identifier l'adresse IP qui a supprimé l'œuvre.
- **Fichier :** `escape/acces-musee.log` (format de journal Apache).
- **Démarche :**
  1. Chercher les suppressions (méthode `DELETE`) : il y en a **deux**.
  2. `192.0.2.77` supprime un événement d'agenda (`/admin/agenda/visite-nocturne-12`) à 23h20 : c'est le conservateur, action légitime (il s'était juste trompé une fois de code avant).
  3. `203.0.113.46` fait **6 tentatives de connexion ratées en 3 secondes** (attaque par force brute, outil automatique `python-requests`), réussit à 03:13:07, liste les œuvres puis exécute `DELETE /admin/oeuvres/2007-smartphone` à 03:14:59.
  4. Pièges : `203.0.113.64` (adresse presque identique) est un visiteur du matin qui tombe sur une page 404 *parce que* l'œuvre a été supprimée ; `198.51.100.89` est le robot Googlebot qui lit `robots.txt`.
- **Réponse :** `203.0.113.46`
- **Notion de sécurité :** lecture de journaux, détection de force brute (nombreux échecs rapprochés + agent automatisé), corrélation d'événements.

### Drapeau final

`NDI{CHR0N0S_M3M01R3_R3ST4UR33}`

## 4. Note sur les adresses IP

Toutes les adresses IP utilisées appartiennent aux plages réservées à la documentation (RFC 5737 : `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`). Elles ne désignent aucune machine réelle.

## 5. Licence

Code sous licence MIT. Textes sous licence CC BY-SA 4.0.
