/*
 * Espace statistiques du jury : se connecte à l'API PHP du serveur (api-musee/),
 * puis affiche les compteurs agrégés. Aucun stockage dans le navigateur :
 * la connexion tient dans un cookie de session technique posé par le serveur (HttpOnly).
 */
(function () {
  'use strict';
  var API = '../api-musee/';
  var $ = function (s) { return document.querySelector(s); };
  var NOMS = { '/': 'Accueil (intro)', '/vestibule': 'Vestibule', '/voyage': 'Voyage', '/salle': 'Salles', '/oeuvre': 'Œuvres',
    '/escape': 'Salle secrète (Chronos)', '/vigile': 'Vigile de 2046', '/musee-b': 'Museum 2046', '/mentions-legales': 'Mentions légales',
    '/confidentialite': 'Confidentialité' };

  function dire(t) { $('#message').textContent = t; }

  function ligne(a, b) {
    var tr = document.createElement('tr');
    [a, b].forEach(function (v) { var td = document.createElement('td'); td.textContent = v; tr.appendChild(td); });
    return tr;
  }

  function dateFr(iso) {
    if (!iso) return '—';
    var p = String(iso).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : iso;
  }

  function afficher(s) {
    $('#total').textContent = s.total_visits;
    $('#nb-pages').textContent = s.total_pages;
    $('#derniere').textContent = dateFr(s.last_visit);
    var tp = $('#pages'); tp.innerHTML = '';
    (s.popular_pages || []).forEach(function (p) { tp.appendChild(ligne(NOMS[p.page_path] || p.page_path, p.total)); });
    var tj = $('#jours'); tj.innerHTML = '';
    (s.daily_visits || []).slice().reverse().forEach(function (d) { tj.appendChild(ligne(dateFr(d.visit_date), d.total)); });
    $('#connexion').hidden = true;
    $('#tableau').hidden = false;
  }

  function charger() {
    dire('Chargement…');
    return fetch(API + 'stats.php', { credentials: 'same-origin', cache: 'no-store' })
      .then(function (r) {
        if (r.status === 401) { dire(''); $('#tableau').hidden = true; $('#connexion').hidden = false; $('#mdp').focus(); return; }
        if (!r.ok) throw new Error();
        return r.json().then(function (j) {
          if (!j.success) throw new Error();
          afficher(j.statistics);
          dire('Mis à jour à ' + new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + '.');
        });
      })
      .catch(function () {
        dire(/github\.io$/.test(location.hostname) || location.hostname === 'localhost'
          ? 'Les statistiques ne sont disponibles que sur le serveur du musée (pas sur cette copie du site).'
          : 'Le serveur des statistiques ne répond pas. Réessayez dans un instant.');
      });
  }

  $('#connexion').addEventListener('submit', function (ev) {
    ev.preventDefault();
    dire('Connexion…');
    fetch(API + 'login.php', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password: $('#mdp').value })
    }).then(function (r) {
      $('#mdp').value = '';
      if (r.ok) return charger();
      dire(r.status === 401 ? 'Mot de passe incorrect.' : 'Connexion impossible pour le moment.');
      $('#mdp').focus();
    }).catch(function () { dire('Le serveur des statistiques ne répond pas.'); });
  });

  $('#actualiser').addEventListener('click', charger);
  $('#deconnexion').addEventListener('click', function () {
    fetch(API + 'logout.php', { method: 'POST', credentials: 'same-origin' })
      .finally(function () { $('#tableau').hidden = true; $('#connexion').hidden = false; dire('Vous êtes déconnecté.'); });
  });

  charger();
})();
