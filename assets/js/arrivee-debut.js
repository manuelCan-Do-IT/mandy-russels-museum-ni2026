/*
 * L'arrivée, partie simple : décide si la scène de départ s'affiche, gère ses boutons et sa sortie.
 * Chargé dans <head> de l'accueil pour décider avant le premier affichage (pas de clignotement).
 * L'image et le son sont dans arrivee.js, chargé seulement si la scène s'affiche. Sans 3D, tout marche quand même.
 *
 * Mémoire de session « intro-vue » (effacée à la fermeture de l'onglet, déclarée dans confidentialite.html) :
 *   « eclair » = on sort de l'intro à l'instant (la page suivante s'ouvre dans un fondu blanc), puis « vol » = intro faite.
 * Rejouer : index.html?rejouer (le nom du musée, en haut de chaque page, pointe dessus).
 * Un lien vers une partie précise de l'accueil (index.html#salles…) n'ouvre jamais l'intro.
 */
(function () {
  'use strict';
  var CLE = 'intro-vue';
  var racine = document.documentElement;
  function lire() { try { return sessionStorage.getItem(CLE); } catch (e) { return null; } }
  function noter(v) { try { sessionStorage.setItem(CLE, v); } catch (e) { /* stockage refusé : l'intro reviendra */ } }

  var rejouer = /[?&]rejouer\b/.test(location.search);
  if (rejouer) {
    try { sessionStorage.removeItem(CLE); history.replaceState(null, '', location.pathname); } catch (e) { /* rien à effacer */ }
  }
  var pont = window.Arrivee = { actif: (rejouer || !lire()) && !location.hash, scene: null };
  if (pont.actif) racine.classList.add('intro');

  document.addEventListener('DOMContentLoaded', function () {
    var boite = document.getElementById('arrivee');
    if (!boite) { racine.classList.remove('intro'); return; }
    if (!pont.actif) return;
    var etat = boite.querySelector('.arrivee-etat');
    var entree = boite.getAttribute('data-entree') || 'voyage.html';
    var parti = false;

    function sortir(marque) {   // on quitte l'intro pour entrer dans le musée
      if (parti) return;
      parti = true;
      noter(marque);
      location.assign(entree);
    }
    pont.annoncer = function (texte) { if (etat) etat.textContent = texte; };
    pont.arrive = function () { sortir('eclair'); };

    boite.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-arrivee]');
      if (!b) return;
      var quoi = b.getAttribute('data-arrivee');
      if (quoi === 'partir') { if (pont.scene) pont.scene.partir(); else sortir('vol'); }
      else if (quoi === 'passer') sortir('vol');
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') sortir('vol'); });

    // La 3D arrive ensuite. Si elle ne se charge pas, l'affiche fixe et ses boutons suffisent.
    import('./arrivee.js').catch(function () { boite.setAttribute('data-rendu', 'aucun'); });
  });

  // Retour par le bouton « précédent » du navigateur : on repart d'une intro neuve.
  window.addEventListener('pageshow', function (ev) { if (ev.persisted) location.reload(); });
})();
