/*
 * L'arrivée, partie simple : décide si la scène de départ s'affiche, gère ses boutons et sa fermeture.
 * Chargé dans <head> pour décider avant le premier affichage (pas de clignotement de la page).
 * L'image en 3D est dans arrivee.js, chargé seulement si la scène s'affiche. Sans 3D, tout marche quand même.
 *
 * Mémoire de session « intro-vue » (effacée à la fermeture de l'onglet, déclarée dans confidentialite.html) :
 *   « 1 » = intro passée, « vol » = voyage vers 2006 terminé (la porte 1 du voyage est alors déjà ouverte).
 */
(function () {
  'use strict';
  var CLE = 'intro-vue';
  var racine = document.documentElement;
  function lire() { try { return sessionStorage.getItem(CLE); } catch (e) { return null; } }
  function noter(v) { try { sessionStorage.setItem(CLE, v); } catch (e) { /* stockage refusé : l'intro reviendra */ } }

  var pont = window.Arrivee = { actif: !lire() && !location.hash, scene: null };
  if (pont.actif) racine.classList.add('intro');

  document.addEventListener('DOMContentLoaded', function () {
    var revoir = document.querySelector('[data-revoir-arrivee]');
    if (revoir) revoir.addEventListener('click', function () {
      try { sessionStorage.removeItem(CLE); } catch (e) { /* rien à effacer */ }
      location.href = location.pathname;
    });

    var boite = document.getElementById('arrivee');
    if (!boite) { racine.classList.remove('intro'); return; }
    if (!pont.actif) return;
    var etat = boite.querySelector('.arrivee-etat');

    pont.annoncer = function (texte) { if (etat) etat.textContent = texte; };
    pont.arrive = function () {
      noter('vol');
      boite.setAttribute('data-etat', 'arrive');
      pont.annoncer('Arrivée en 2006.');
      var titre = document.getElementById('t-arrivee-fin');
      if (titre) titre.focus({ preventScroll: true });
    };
    pont.fermer = function () {
      if (!lire()) noter('1');
      if (pont.scene) pont.scene.arreter();
      racine.classList.remove('intro');
      var cible = document.querySelector('main h1');
      if (cible) { cible.setAttribute('tabindex', '-1'); cible.focus({ preventScroll: true }); }
      window.scrollTo(0, 0);
    };

    boite.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-arrivee]');
      if (!b) return;
      var quoi = b.getAttribute('data-arrivee');
      if (quoi === 'partir') { if (pont.scene) pont.scene.partir(); else pont.arrive(); }
      else if (quoi === 'fermer') pont.fermer();
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && racine.classList.contains('intro')) pont.fermer();
    });

    // La 3D arrive ensuite. Si elle ne se charge pas, l'affiche fixe et ses boutons suffisent.
    import('./arrivee.js').catch(function () { boite.setAttribute('data-rendu', 'aucun'); });
  });
})();
