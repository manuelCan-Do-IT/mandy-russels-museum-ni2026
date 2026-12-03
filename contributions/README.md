# Contributions de l'équipe

Chaque groupe dépose ici son travail, **même s'il n'est pas fini**. L'intégration dans le site final se fait ensuite, à partir de ces dossiers.

| Dossier | Défi |
|---|---|
| `copilote-responsable/` | Copilote Responsable (guide IA du musée) |
| `ia-qu-a-demander-mcp/` | IA qu'à demander (serveur MCP) |
| `to-ia-or-not-to-be/` | To IA or not to BE (le Vigile de 2046) |
| `conforme-by-design/` | Conforme by design (RGPD, mentions légales, mesure d'audience) |
| `cyber-escape/` | Cyber Escape Challenge (déjà intégré dans `/escape/`) |
| `site-version-b/` | L'autre version du site, pour comparer |
| `ressources/` | Images, documents, textes à intégrer |

## Les 4 règles

1. **Tu ne touches qu'à ton dossier.** Rien en dehors de `contributions/ton-dossier/`.
2. **Aucune clé d'IA, aucun mot de passe, aucun fichier `.env`.** Ce dépôt est public : tout ce qui est déposé est visible par tout le monde.
3. **Tu remplis la fiche `FICHE.md` de ton dossier.** Cinq lignes suffisent.
4. **Tu redéposes quand tu veux.** Une nouvelle version remplace l'ancienne.

## Déposer sans ligne de commande

1. Ouvre ton dossier sur GitHub.
2. Clique sur **Add file → Upload files**.
3. Glisse tes fichiers, puis clique sur **Commit changes**.

## Déposer avec Git

```
git pull
git add contributions/ton-dossier
git commit -m "Dépôt ton-dossier"
git push
```

## La note d'explication (à faire écrire par ton IA)

Copie le texte ci-dessous dans l'IA avec laquelle tu as travaillé (ChatGPT, Claude, Copilot…), dans la même conversation que ton code.
Enregistre sa réponse dans ton dossier sous le nom `EXPLICATION.md`, ou envoie-la à Emmanuel.

```text
Je dois transmettre mon travail à la personne qui va l'intégrer dans le site final de notre équipe (Nuit de l'Info 2026, musée des réussites de l'Humanité 2006-2046). Elle n'a pas suivi notre conversation.

Écris une note d'intégration en français, courte et précise, en Markdown, avec exactement ces rubriques :

1. En une phrase : ce que fait ce travail, et pour quel défi.
2. Liste des fichiers : pour chacun, son rôle en une ligne.
3. Comment le lancer et le tester, étape par étape, avec les commandes exactes.
4. Comment ça marche : le parcours d'une action de l'utilisateur, du clic jusqu'au résultat.
5. Ce qui vient de l'extérieur : services d'IA (fournisseur, modèle), librairies, polices, images, avec leur adresse d'origine.
6. Données : ce qui est enregistré chez le visiteur (cookie, stockage du navigateur) et ce qui est envoyé à un serveur ou à une IA.
7. Clés et réglages nécessaires : leur NOM seulement et où les placer. N'écris jamais la valeur d'une clé.
8. Ce dont ce travail a besoin du site principal (une page, un bouton, le fichier data/oeuvres.json…).
9. Ce qui marche, ce qui ne marche pas encore, et les bugs connus.
10. Les points fragiles à ne pas casser pendant l'intégration.

Appuie-toi uniquement sur le code réel que nous avons écrit ensemble. Si tu n'es pas sûr d'un point, écris « à vérifier » au lieu de deviner.
```

## Comment l'intégration se passera

1. Lecture de la fiche et test du travail déposé.
2. Adaptation à la charte du site (`assets/css/museum.css`) et au squelette de page commun.
3. Vérification des règles communes : aucune ressource chargée depuis un autre site, données déclarées dans la politique de confidentialité.
4. Déplacement à sa place définitive dans le site, puis test du parcours complet.
