# Design du musée — repères pour toute l'équipe

Tenu par la session principale (intro et parcours). Dernière mise à jour : 4 décembre 2026, 05h45 (ajout du brief « Le musée après le vol », section 6).
Tout le style est dans `assets/css/museum.css`. **Ne pas le modifier sans prévenir Emmanuel** : écrire ses styles dans un fichier à part, en réutilisant les variables ci-dessous.

## 1. Les trois ambiances

Le site change d'ambiance selon le moment du voyage. Une page n'en utilise qu'une.

| Ambiance | Où | Comment l'activer |
|---|---|---|
| **Espace** (nuit bleu-vert, crème, ambre) | L'intro, et tout écran « dans l'espace » | Reprendre les valeurs ci-dessous (bloc `html.intro .arrivee` de museum.css) |
| **Papier** (crème chaud, encre, bleu de catalogue) | Le passé prouvé, 2006 → 2026. C'est le thème par défaut | Rien à faire |
| **Futur** (bleu nuit étoilé) | Le futur rapporté, 2026 → 2046 | `data-theme="futur"` sur `<body>` ou sur un bloc |

La salle secrète a aussi son thème : `data-theme="archives"`.

### Variables CSS (les mêmes noms dans les trois ambiances)

| Variable | Espace | Papier | Futur |
|---|---|---|---|
| `--bg` | `#06121e` + dégradé | `#f6f2e8` | `#0d1838` |
| `--panel` | `#0b1a25` | `#fffcf5` | `#152352` |
| `--text` | `#fcf4e3` | `#202522` | `#eef3ff` |
| `--muted` | `#b9c5c8` | `#525a54` | `#b6c3e6` |
| `--line` | `#879597` | `#767d73` | `#7f93c9` |
| `--accent` | `#ffdc92` (ambre) | `#22458a` | `#8fc2ff` |
| `--on-accent` | `#0b1a25` | `#fffcf5` | `#0d1838` |
| `--alert` | `#f86e3c` | `#9e3628` | `#ffb0a0` |

Fond de l'espace : `#06121e radial-gradient(ellipse at 78% 48%, #133b53 0%, #091e2e 42%, #040c16 91%)`.
Couleurs du vaisseau, utiles en rappel : crème `#dfd7c1`, rouille `#b24f31`, gris-bleu `#3d515b`.
Toujours écrire `var(--text)`, `var(--accent)`… jamais une couleur en dur : la page suit alors l'ambiance toute seule.

### Polices et tailles

- Titres et années : `var(--display)` = « Barlow Condensed » (fichier dans `assets/fonts/`), graisse 600, interligne 1.05.
- Texte : `var(--body)` = police du système. Étiquettes : `var(--mono)`, majuscules, espacées.
- Grand titre : `var(--title)` = `clamp(2.75rem, 7vw, 6rem)`. Année géante : `var(--year)` = `clamp(3.5rem, 10vw, 8rem)`, classe `.millesime`.
- Largeur de lecture : `var(--measure)` = 65 caractères. Espaces : `--s1` (0,25rem) à `--s6` (2rem).
- Aucune police ni image chargée depuis un autre site (défi Conforme).

## 2. Effets

- **Mouvement** : `var(--ease)` = `cubic-bezier(.2, .75, .25, 1)`, rapide `var(--fast)` = 160 ms, apparition `var(--reveal)` = 420 ms.
- **Toute animation** est sous `@media (prefers-reduced-motion: no-preference)`. Sans mouvement, le contenu reste complet.
- **3D** : three.js r169, livré dans `intro-vol/vendor/` (rien d'externe). Modèles et Terre dans `intro-vol/assets/`, Fernando dans `assets/modeles/fernando.glb`. Lumières de la scène : ciel `0xdbeeff`, soleil chaud `0xffe6bd`, liseré bleu `0x9bd5ff`.
- **Changement d'époque** : un éclair crème plein écran (`#fdf6e6`), puis la page suivante s'ouvre en fondu (classe `eclair` sur `<html>`, voir `voyage.html`).
- **Sons** : fabriqués par le code (WebAudio), aucun fichier. Ils ne démarrent qu'après un clic du visiteur, et un bouton « Son : oui / non » est toujours visible.
- **Mascotte** : Fernando, le flamant astronaute (Quaternius, CC0). Il parle dans une bulle crème. Son pistolet d'origine est masqué.

## 3. À NE PAS FAIRE (reproches d'Emmanuel, un par ligne)

- Pas de page qui défile pour une expérience : **tout se passe dans l'écran**, une étape = un écran.
- Pas de barre de menu envahissante en haut pendant une expérience immersive.
- Pas de formes 3D fabriquées en blocs par le code : prendre de **vrais modèles libres** (CC0 ou CC BY, crédités).
- Pas de site vitrine : il veut du **jeu** (piloter, esquiver, score, énigmes), un effet « waouh ».
- Pas de look « fait par IA » : pas de boîtes carrées aux angles pointus, pas de bordure colorée sur un seul côté d'un bloc, pas de pastels fades, pas de bleu clair par défaut.
- Pas de fin brutale ni de changement de page sec : une transition (accélération, lumière, fondu).
- Pas d'écran intermédiaire inutile (« Embarquer », « Commencer »…) : on entre directement.
- Pas d'expérience qu'on ne peut vivre qu'une fois : il faut pouvoir **la rejouer** (ici : clic sur le nom du musée).
- Pas de blocage : une énigme ou un jeu raté ne ferme jamais la suite. Toujours un bouton « Passer ».
- Pas d'ancien affichage qui clignote au chargement : décider dans `<head>` avant le premier affichage.
- Pas de remplacement en bloc du travail existant par un travail reçu : comparer, garder le meilleur des deux.
- Pas d'arme ni de contenu agressif sur la mascotte.
- Pas de mur de texte : phrases courtes, un message à la fois.

## 4. Composants réutilisables (tous dans `assets/css/museum.css`)

| Besoin | Classes | Exemple |
|---|---|---|
| Boutons | `.btn`, `.btn.ghost` (secondaire), `.btn.small` | partout |
| Mise en page | `.wrap` (largeur max), `.bloc` (section), `.actions` (rangée de boutons) | `index.html` |
| Petits textes | `.eyebrow` (étiquette), `.petit`, `.mention` (pastille), `.sr-only` (lecteurs d'écran) | `index.html` |
| Fenêtre de discussion | `.fenetre`, `.fenetre-tete`, `.fenetre-note`, `.journal`, `.bulle.guide`, `.bulle.visiteur`, `.saisie`, `.champ` | le guide, dans `index.html` |
| Étape, porte, quiz | `.etape`, `.porte`, `.porte-message`, `.quiz` | `assets/js/voyage.js` |
| Mascotte qui parle | `.compagnon`, `.parole` (pages) ; `.arrivee-bulle` (intro) | `voyage.js`, `index.html` |
| Affichage de jeu | `.arrivee-cap` (année), `.arrivee-score`, `.jauge` + `.jauge-niveau`, `.arrivee-consigne` | l'intro, dans `index.html` |
| Passeport | `.tampons`, `.tampon`, `.bilan` | `voyage.js` |

En-tête et pied de page : ajoutés tout seuls par `assets/js/museum.js`. Il suffit de charger ce script et de mettre `data-page="…"` sur `<body>`.
Outils JavaScript : `window.Musee` (`charger()` pour lire `data/oeuvres.json`, `esc()` pour afficher un texte sans risque, `voyage.tamponner(idSalle)`).

## 5. Accessibilité (obligatoire)

- Tout est faisable au clavier, et le focus est visible (`:focus-visible`, couleur `var(--focus)`).
- Contraste du texte : niveau AA au minimum.
- Un changement d'état important est aussi dit en texte : `role="status"`.
- Tout stockage dans le navigateur est déclaré dans `confidentialite.html`.

## 6. Le musée après le vol (brief reçu d'Emmanuel le 4 décembre, 05h40)

C'est la **cible** du parcours. Rien de cette section n'est encore construit, sauf le vol et son éclair.

### Le lieu

- Après l'éclair, le visiteur arrive dans un **vestibule en 3D**. Depuis son point d'arrivée, il voit **le cadran, une vitrine et la porte suivante**.
- Le premier prototype tient dans **cette seule pièce**.
- **Se déplacer** : on va vers un objet au clic, au toucher ou avec les touches de direction. La caméra s'arrête à une distance lisible. « Revenir dans la salle » rend la main au même endroit.
- Un **plan** donne aussi un accès direct aux objets.
- Les commandes et les notices sont en HTML. Le cadran et la vitrine sont des objets 3D que la caméra peut approcher.
- La salle occupe **toute la fenêtre**. Seules les fiches longues ont leur propre défilement, avec un bouton de fermeture et un retour du focus sur l'objet inspecté.
- Trois images d'intention (cadrage, lumière) accompagnent le brief : **pas encore reçues** par la session principale.

### Le parcours, en quatre moments

| Moment | Ce que le visiteur comprend | Ce qu'il fait |
|---|---|---|
| **2006**, entrée du musée | « Je suis arrivé. Je peux régler l'année de départ. » | Il tourne le cadran (ou deux flèches). « Entrer en 2006 » ouvre l'aile du passé prouvé. Le libellé « Porte 1 » devient **« Entrée du musée »**. |
| **2007**, dans la première aile | Une lumière rasante révèle l'empreinte d'un objet absent sur le feutre. | « Allumer la lampe ». « Lire la notice » donne le fait historique de la fiche existante. « Enquêter » lance Chronos (la salle secrète). « Continuer la visite » rend la main. Après la victoire, la même vitrine montre l'objet restauré. |
| **2026**, après les cinq salles du passé | Le Vigile contrôle l'entrée de la seconde aile. L'ivoire et le bleu se voient ensemble depuis le seuil. | Après ses trois questions, « Franchir la porte » ouvre les trois salles du futur. L'interrogatoire « humain ou IA ? » reste **facultatif**. |
| **2046**, dernière vitrine | Cette place vide est réservée à une réussite que le visiteur imagine. | « Écrire ma réussite » complète son journal de voyage. |

**Premier essai à valider** : le visiteur entre, repère la vitrine, allume la lampe, découvre l'empreinte et retrouve son chemin. On valide la navigation et la charte sur ce trajet avant de décliner les huit salles.

### Charte proposée par le brief

- **Couleurs reprises du vol** : encre `#0B1A25`, ivoire `#FCF4E3`, accent du vaisseau `#B24F31` (rouille). Aile du futur : bleu proposé `#214D79`.
- L'accent souligne les pièces **manipulables** et dessine le trait au sol. Une couleur n'est jamais seule : un libellé ou une forme l'accompagne.
- **Typographie** : `system-ui, sans-serif`. Repères du vol : « Terre en vue » en 16 px / 600, commandes en 15 px / 500. Notices à partir de 16 px.
- **Boutons** : action principale fond encre, texte ivoire, bordure fine, rayon 4 px, hauteur minimale 44 px. Action secondaire en lien souligné. Même composant pour « Entrer en 2006 » et « Franchir la porte ».
- **Repères à l'écran** : aile, lieu et année en haut à gauche. « Plan » et « Journal » en haut à droite. Le plan montre « Vous êtes ici », les huit salles et la prochaine porte. Le journal garde les œuvres consultées, les tampons et la réussite écrite en 2046.
- Le guide est accessible dès l'accueil. Le menu garde « Salle secrète ».
- **Pied d'écran discret** : mentions légales, confidentialité, crédits, partage. Sur petit écran, tout derrière « Infos du musée ».
- Clavier, tactile, et **vue fixe** si le visiteur a demandé moins de mouvement. Tout fait historique et toute action restent accessibles en texte.

### Ce qu'on retient des références

| Référence | Ce qu'on en garde |
|---|---|
| Instanced Mesh Showcase | Le vol parmi les rochers (fait). |
| Wayfinder | La règle de la visite : se déplacer librement, remarquer un détail, s'approcher, provoquer une découverte. |
| Discography | Le geste en deux temps : choisir une vitrine, puis l'ouvrir pour lire sa notice. |
| Franco 3D Cards | Faire pivoter une œuvre 3D au doigt ou à la souris, avec deux commandes de rotation au clavier. |
| The Goonies | Grandes dates et œuvres de tailles différentes sur les murs. Le déplacement dans la galerie remplace le défilement. |
| Flights Tracker | La Terre comme repère de l'arrivée (faite). |
| Cinematic 3D Scroll | Un mouvement de caméra à travers un seuil, pour 2026. Le tunnel infini est écarté. |
| Character Sample Project | La lisibilité d'un déplacement. Le personnage pilotable reste une piste pour plus tard. |
| Valorant (lisibilité seulement) | Depuis l'entrée, la lumière et les lignes de vue montrent la sortie et un point d'intérêt. Formes et décors restent les nôtres. |

### Écarts avec l'existant — à trancher par Emmanuel

| Sujet | Le brief dit | Aujourd'hui / ce qu'Emmanuel a demandé |
|---|---|---|
| Rayon des boutons | 4 px | Emmanuel reproche les « bordures pointues ». L'intro utilise 12 px. |
| Police | `system-ui` partout | Les titres sont en Barlow Condensed (section 1). |
| Couleur d'accent | Rouille `#B24F31` | L'intro utilise l'ambre `#ffdc92` ; la rouille est illisible en petit texte sur fond encre. |
| Bleu du futur | `#214D79` | Thème futur actuel : fond `#0d1838`, accent `#8fc2ff` (qu'Emmanuel trouve trop pastel). |
| Le Vigile | Trois questions à la porte de 2026 | Aujourd'hui la porte 2 est un quiz de dates dans `voyage.js` ; le détective de Kylian n'est pas encore branché. |
| Fernando | Pas mentionné | Il accueille le visiteur dans l'intro : à garder comme guide dans le vestibule. |

Tant que ce n'est pas tranché : les sections 1 à 5 font foi pour ce qui existe, la section 6 pour ce qui est à construire.

### Premier essai construit : `vestibule.html` (4 décembre, 06h00)

La fin de l'intro (`index.html`, attribut `data-entree`) ouvre maintenant `vestibule.html`. `voyage.html` reste la suite, derrière « Franchir la porte ».

| Fichier | Rôle |
|---|---|
| `vestibule.html` | La page. Tout tient dans l'écran, aucun défilement. |
| `assets/css/vestibule.css` | Son style, autonome (ne charge pas `museum.css`). Préfixe des classes : `v-`. |
| `assets/js/vestibule.js` | État et actions en HTML : marche sans 3D. Expose `window.Vestibule`. Rien n'est enregistré chez le visiteur. |
| `assets/js/vestibule3d.js` | Le décor (three r169 de `intro-vol/vendor`). Formes simples faites dans le code, plus Fernando. |

- **Déroulé** : pénombre bleue à l'arrivée → on s'approche du cadran → on le règle sur 2006 → la lumière chaude revient, le trait rouille s'allume, la porte s'ouvre → vitrine 2007 → « Allumer la lampe » révèle l'empreinte → « Lire la notice » (texte de `data/oeuvres.json`) → « Enquêter » (Chronos, `escape/`) ou « Continuer la visite » → « Franchir la porte ».
- **Se déplacer** : clic ou toucher sur un objet, ou repères posés dessus (vrais boutons). Clavier : flèches gauche/droite pour choisir, haut pour avancer, bas ou Échap pour revenir ; sur le cadran, gauche/droite changent l'année. « Revenir dans la salle » rend la main sur l'objet quitté.
- **Repères** : aile, lieu et année en haut à gauche ; « Plan » et « Journal » en haut à droite (fiches `<dialog>` avec leur propre défilement). Sur petit écran, les repères se rangent en bas et les liens passent derrière « Infos du musée ».
- **Couleurs du décor** : mur ivoire `#eedfc0`, sol `#cbb898`, mur sombre `#12293a`, mobilier `#24475a`, laiton `#c39441`, crème `#f3e9d2`, rouille `#b24f31`, feutre `#25333b`.
- **Interface** : encre `#0b1a25`, ivoire `#fcf4e3`, ambre `#ffdc92` pour le texte d'accent, rouille pour les puces. Boutons 44 px, rayon 12 px (choix provisoire, voir les écarts). Titres en Barlow Condensed.
- **Jamais bloqué** : tant que le cadran n'est pas sur 2006, un bouton « Passer le cadran » reste affiché en bas. Il ouvre le musée comme si l'énigme était réussie.
- **Mouvement réduit** : la caméra saute d'un point de vue à l'autre, sans glissement ni balancement.
- **Pas encore fait** : sons, mémoire entre deux visites, objet « restauré » dans la vitrine après la victoire de Chronos, les autres salles en 3D.

### Deuxième version du vestibule, d'après la maquette d'Emmanuel (4 décembre, 06h30)

Emmanuel a envoyé une maquette (« intègre ça comme ça »). Elle remplace la disposition du premier essai.

- **Décor** : la porte est le centre de l'image. Encadrement de pierre, « 2006 » gravé au-dessus, deux battants vitrés à poignées de laiton qui glissent dans le mur. Derrière : une galerie à arches, la vitrine 2007 avec sa lampe de laiton, et la porte suivante au fond. Le cadran est devant à gauche. Mur du fond sombre, mur de gauche ivoire avec une fenêtre haute, sol dallé, trait rouille de l'entrée jusqu'à la porte suivante.
- **Interface claire, posée sur le décor** (plus de bandeaux sombres) :
  - en haut à gauche, l'enseigne « Musée des réussites » (rejoue l'intro) et, dessous, une ligne discrète aile · lieu · année ;
  - en haut à droite, les onglets « Visite », « Plan », « Journal », « Guide » dans une barre ivoire, l'onglet actif en encre ;
  - sur les objets, une étiquette ivoire reliée par un fil à une puce rouille carrée ;
  - à droite, la carte de l'objet regardé : lieu, croix de fermeture, titre en serif (Georgia), une phrase, les commandes, un bouton encre avec flèche ;
  - en bas à gauche, la bulle de Fernando et « Passer le cadran » ; en bas à droite, « Infos du musée » puis l'icône du Vigile.
- **Libellés** : « Ouvrir la porte » remplace « Entrer en 2006 ».
- **Rayons** : 6 px pour les cartes, les boutons et les étiquettes (la maquette est à angles vifs ; Emmanuel n'aime pas les angles pointus : compromis à valider).
- **Sur téléphone** : onglets sur toute la largeur, bulle de Fernando dessous, étiquettes rangées en bas, carte en tiroir bas.

### Le Vigile en chatbot (4 décembre, 06h30)

- `assets/js/vigile-bulle.js` + `assets/css/vigile-bulle.css` : une icône ronde de discussion, fixe en bas à droite, ouvre une fenêtre de 26 rem × 40 rem. Elle charge `vigile/index.html?fenetre` (mode compact tenu par la session des défis) dans un cadre du même site.
- Incluse dans `vestibule.html`, `index.html`, `voyage.html`, `salle.html`, `oeuvre.html`. Pour l'ajouter ailleurs : une seule balise `<script>`, le script trouve ses chemins.
- Couleurs : encre `#0b1a25`, bord et pictogramme ivoire `#fbf3e2`, focus ambre `#ffdc92`. Aucun stockage, aucun envoi.

## En chantier (peut changer)

- Le vestibule 3D est fait (premier essai). Reste à décliner : les salles du passé, la porte de 2026, la vitrine de 2046, pour remplacer `voyage.html` à défilement.
- Les angles carrés et les bordures latérales des pages papier vont être adoucis.
- Le petit robot dessiné de `voyage.js` sera remplacé par Fernando.
