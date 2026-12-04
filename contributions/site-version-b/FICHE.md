# FICHE DE CONTRIBUTION â€” MUSEUM 2046

## Informations gÃ©nÃ©rales

**Nom du projet :** MUSEUM 2046
**Ã‰vÃ©nement :** Nuit de l'Info 2026
**DÃ©pÃ´t :** mandy-russels-museum-ni2026
**Branche :** main
**Dossier :** contributions/site-version-b/

## Ã‰quipe

**Projet rÃ©alisÃ© en Ã©quipe.**

Cette contribution prÃ©sente une version du site numÃ©rique MUSEUM 2046 dÃ©veloppÃ©e dans le cadre du travail collectif.

**Contributeur de cette version :** MOUVI Blaise Kokou.

Les autres membres de l'Ã©quipe interviennent sur les diffÃ©rentes dimensions du projet et pourront complÃ©ter cette contribution.

## PrÃ©sentation du projet

MUSEUM 2046 est un musÃ©e numÃ©rique immersif qui propose un voyage Ã  travers quarante annÃ©es d'innovations, de dÃ©couvertes scientifiques et de futurs possibles.

Le musÃ©e s'articule autour de deux grandes pÃ©riodes :

- **2006â€“2026 :** les innovations et dÃ©couvertes historiques documentÃ©es.
- **2027â€“2046 :** les innovations prospectives et les scÃ©narios imaginÃ©s.

L'objectif est de valoriser les aventures humaines, scientifiques et technologiques qui ont marquÃ© ou pourraient transformer notre sociÃ©tÃ©.

## Technologies utilisÃ©es

### Frontend
- React
- JavaScript
- Vite
- Bootstrap 5
- Bootstrap Icons
- CSS personnalisÃ©

### Backend
- PHP
- MySQL
- PDO
- API REST

### Environnement de dÃ©veloppement
- Node.js
- npm
- WAMP
- Apache
- phpMyAdmin
- Git et GitHub

## FonctionnalitÃ©s dÃ©veloppÃ©es dans cette version

- Page d'accueil immersive.
- Chronologie des innovations de 2006 Ã  2046.
- Collections thÃ©matiques.
- PrÃ©sentation des inventeurs et scientifiques.
- Expositions permanentes et prospectives.
- Visite guidÃ©e interactive.
- DÃ©fi du futur sous forme de quiz.
- Moteur de recherche du musÃ©e.
- API PHP de mesure des consultations.
- Stockage des statistiques dans MySQL.
- Interface d'accÃ¨s aux statistiques destinÃ©e au jury.

## Ã‰tat d'avancement

**Fonctionnel en environnement local :**
- Navigation entre les pages.
- Affichage des diffÃ©rentes rubriques.
- Recherche dans le catalogue.
- Quiz interactif.
- Visite guidÃ©e.
- Enregistrement des consultations dans MySQL.

**Ã€ finaliser ou Ã  vÃ©rifier :**
- IntÃ©gration dÃ©finitive de la route de l'espace jury.
- Tests complets de l'authentification et des sessions.
- DÃ©ploiement public.
- Configuration de production.
- VÃ©rification finale de la conformitÃ© RGPD/CNIL.
- IntÃ©gration des contributions complÃ©mentaires de l'Ã©quipe.

## Installation

### Frontend

```bash
npm install
npm run dev
```

### Backend

Le backend nÃ©cessite :
- Un serveur Apache avec PHP.
- Une base de donnÃ©es MySQL.
- La configuration locale de la connexion PDO.
- La crÃ©ation de la table `visits`.

Les informations sensibles ne sont pas incluses dans cette contribution publique.

## Services et dÃ©pendances

- React et Vite pour l'interface.
- Bootstrap pour certains composants et icÃ´nes.
- PHP pour les API.
- MySQL pour le stockage des statistiques.
- Apache/WAMP pour l'environnement local.

Aucun service externe de mesure d'audience n'est identifiÃ© dans cette version.

## Remarque

Cette contribution constitue une version de travail du site MUSEUM 2046. Elle est destinÃ©e Ã  Ãªtre examinÃ©e, testÃ©e et intÃ©grÃ©e avec les autres contributions de l'Ã©quipe.
