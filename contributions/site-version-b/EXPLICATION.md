# MUSEUM 2046 — DOCUMENTATION TECHNIQUE

## 1. Présentation

MUSEUM 2046 est un musée numérique conçu dans le cadre de la Nuit de l'Info 2026.

Il propose une expérience immersive autour des innovations, des découvertes et des aventures humaines entre 2006 et 2046.

Le contenu distingue clairement :
- Les événements historiques vérifiables de 2006 à 2026.
- Les projections et scénarios fictifs de 2027 à 2046.

Cette version constitue une contribution au projet collectif.

## 2. Architecture du projet

Le projet comprend deux parties principales.

### A. Frontend : museum-2046/

Le frontend est développé avec React et Vite.

Organisation principale :

- `src/components/` : composants réutilisables, notamment la navigation.
- `src/pages/` : pages et fonctionnalités du musée.
- `src/styles/` : feuilles de style CSS.
- `src/data/` : données utilisées dans le moteur de recherche.
- `src/utils/` : fonctions utilitaires et moteur de recherche.
- `src/App.jsx` : configuration des routes et organisation de l'application.

Pages principales :
- Home.jsx
- Timeline.jsx
- Collections.jsx
- Inventors.jsx
- Exhibitions.jsx
- GuidedTour.jsx
- FutureChallenge.jsx
- MuseumSearch.jsx
- JuryAccess.jsx
- JuryStats.jsx

### B. Backend : museum-2046-api/

Le backend est développé en PHP et communique avec MySQL.

Organisation :

- `config/` : configuration de la connexion à la base de données et de l'accès jury.
- `api/track-visit.php` : enregistrement des consultations.
- `api/stats.php` : récupération des statistiques.
- `api/login.php` : authentification du jury.
- `api/session.php` : vérification de la session.
- `api/logout.php` : déconnexion.

Les fichiers de configuration contenant des informations sensibles sont volontairement exclus du dépôt public.

## 3. Installation et lancement

### Frontend

Prérequis :
- Node.js
- npm

Depuis le dossier `museum-2046/` :

```bash
npm install
npm run dev
```

L'application est généralement accessible sur :

http://localhost:5173/

### Backend

Prérequis :
- WAMP ou un environnement Apache/PHP équivalent.
- MySQL.
- Extension PDO MySQL activée.

Étapes :

1. Installer et démarrer WAMP.
2. Créer une base de données nommée `museum_2046`.
3. Créer la table `visits`.
4. Configurer `config/database.php` à partir du fichier exemple.
5. Configurer `config/jury.php` avec un hash généré par `password_hash()`.
6. Placer le backend dans un répertoire accessible par Apache.
7. Adapter l'adresse de l'API dans le frontend si nécessaire.

## 4. Structure de la base de données

La table `visits` permet de stocker les consultations agrégées.

Champs principaux :

- `id` : identifiant technique.
- `page_path` : chemin de la page consultée.
- `visit_date` : date de consultation.
- `visit_count` : nombre de consultations enregistrées.

Une contrainte d'unicité sur le couple `page_path` et `visit_date` permet d'agréger les consultations par page et par jour.

Cette mesure représente des pages vues et non des visiteurs uniques.

## 5. Fonctionnement de la mesure d'audience

Lorsqu'un utilisateur navigue vers une page suivie, le frontend transmet son chemin à l'API PHP.

Le fichier `track-visit.php` :
1. Vérifie la méthode HTTP.
2. Vérifie l'origine autorisée.
3. Vérifie que la page fait partie des pages suivies.
4. Enregistre ou incrémente le compteur dans MySQL.

Les données transmises sont limitées au chemin de la page.

La table `visits` ne stocke ni adresse IP ni identifiant individuel de visiteur.

Les journaux techniques du serveur Apache restent à examiner pour déterminer les éventuelles données personnelles conservées et leur durée de conservation.

## 6. Espace jury

L'espace jury repose sur une authentification côté serveur PHP.

Les fichiers concernés sont :
- `JuryAccess.jsx`
- `JuryStats.jsx`
- `jury-access.css`
- `jury-stats.css`
- `login.php`
- `session.php`
- `logout.php`
- `stats.php`

L'authentification utilise un hash de mot de passe et une session PHP.

Les requêtes frontend concernées doivent transmettre les cookies de session avec `credentials: 'include'`.

**À vérifier :** la route `/jury` doit être intégrée dans `App.jsx` et l'ensemble du parcours d'authentification doit être testé après cette intégration.

## 7. Services externes et dépendances

Technologies et outils utilisés :

- React
- Vite
- Bootstrap 5
- Bootstrap Icons
- PHP
- MySQL
- Apache
- WAMP
- Node.js
- npm

Aucun service externe d'analyse d'audience ni SDK de réseau social n'est identifié dans cette version.

Les éventuelles dépendances externes supplémentaires sont à vérifier dans `package.json` et dans le code complet.

## 8. Données envoyées et enregistrées

### Données transmises au backend

- Chemin de la page consultée.
- Mot de passe saisi lors de la connexion au jury, transmis au serveur pour vérification.
- Requêtes de consultation des statistiques.

### Données enregistrées dans MySQL

- Chemin de la page.
- Date de consultation.
- Nombre de consultations agrégées.

### Données de session

La session PHP permet de conserver l'état d'authentification du jury côté serveur.

### Configuration nécessaire

Les noms des paramètres utilisés sont :

- `$host`
- `$dbname`
- `$username`
- `$password`
- `password_hash`

Aucune valeur réelle de mot de passe, aucun hash et aucune clé secrète ne doivent être déposés dans le dépôt public.

## 9. Sécurité et conformité

Les mesures prévues dans cette version comprennent :

- Validation des chemins de pages acceptés par l'API.
- Utilisation de requêtes préparées PDO.
- Authentification du jury par hash de mot de passe.
- Sessions PHP avec cookie HttpOnly.
- Contrôle des origines autorisées.
- Agrégation des consultations par page et par date.
- Absence d'identifiant individuel dans la table de statistiques.

La conformité RGPD/CNIL complète reste à vérifier.

En particulier :
- Les journaux Apache doivent être examinés.
- Les durées de conservation doivent être définies.
- Les mentions légales et la politique de confidentialité doivent correspondre au fonctionnement réel.
- Les conditions d'exemption de consentement pour la mesure d'audience doivent être vérifiées.
- Les origines CORS et les cookies doivent être adaptés à la production HTTPS.

## 10. État de la contribution

### Fonctionnalités réalisées

- Interface React du musée.
- Navigation entre les pages.
- Chronologie.
- Collections.
- Inventeurs.
- Expositions.
- Visite guidée.
- Quiz prospectif.
- Recherche.
- Backend PHP.
- Base MySQL.
- Compteur de pages vues.
- Endpoints PHP d'authentification et de statistiques.
- Interfaces React de l'espace jury.

### Éléments à finaliser

- Intégration définitive de la route `/jury`.
- Vérification complète des sessions.
- Tests de sécurité.
- Déploiement public.
- Configuration de production.
- Audit RGPD/CNIL.
- Vérification des journaux techniques.
- Intégration des autres contributions de l'équipe.

## 11. Informations destinées à l'équipe d'intégration

Cette contribution est une version de travail autonome.

L'équipe d'intégration devra vérifier les dépendances, les chemins d'accès, les configurations et les routes avant l'intégration globale.

Les autres membres du groupe pourront compléter cette documentation et ajouter leurs propres contributions.