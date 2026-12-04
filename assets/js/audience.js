/*
 * Mesure d'audience du musée — dispensée de consentement (conditions CNIL).
 * Envoie seulement le nom de la page vue au compteur du serveur, qui ajoute 1 pour ce jour.
 * Rien d'autre : pas de cookie, pas de stockage, pas d'identifiant, pas d'adresse IP enregistrée.
 * Ne fait rien sur GitHub Pages ni en local (pas de serveur PHP), ni dans la bulle du Vigile.
 */
(function () {
  'use strict';
  var hote = location.hostname;
  if (location.protocol === 'file:' || /github\.io$/.test(hote) || hote === 'localhost' || hote === '127.0.0.1') return;
  if (document.documentElement.classList.contains('fenetre')) return;

  // « / » pour l'accueil, sinon le premier élément du chemin sans « .html » : /vestibule, /escape, /musee-b…
  var premier = location.pathname.split('/')[1] || '';
  premier = premier.replace(/\.html$/, '');
  var page = (premier === '' || premier === 'index') ? '/' : '/' + premier;

  // Le compteur est à la racine du site : on la déduit de l'adresse de ce script.
  var script = document.currentScript;
  var racine = script ? script.src.replace(/assets\/js\/audience\.js.*$/, '') : '/';

  try {
    fetch(racine + 'api-musee/track-visit.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: page }),
      credentials: 'omit',
      keepalive: true
    }).catch(function () {});
  } catch (e) { /* jamais bloquant */ }
})();
