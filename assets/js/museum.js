/* Page d'accueil du musée : lit data/oeuvres.json et affiche salles + frise. */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function render(data) {
    var grid = document.getElementById('salles-grid');
    grid.innerHTML = data.salles.map(function (s) {
      var count = data.oeuvres.filter(function (o) { return o.salle === s.id; }).length;
      return '<article class="card salle">' +
        '<span class="ico" aria-hidden="true">' + esc(s.icone) + '</span>' +
        '<h3>' + esc(s.nom) + '</h3>' +
        '<p>' + esc(s.description) + '</p>' +
        '<span class="tag">' + count + ' œuvre' + (count > 1 ? 's' : '') + '</span>' +
        '</article>';
    }).join('');

    var tl = document.getElementById('timeline');
    var sorted = data.oeuvres.slice().sort(function (a, b) { return a.annee - b.annee; });
    tl.innerHTML = sorted.map(function (o) {
      return '<li class="' + (o.fiction ? 'fiction' : '') + '">' +
        '<span class="year">' + esc(o.annee) + '</span>' +
        '<div class="item"><h3>' + esc(o.titre) + '</h3>' +
        '<p>' + esc(o.resume) + '</p>' +
        (o.fiction ? '<span class="tag soon">Rapporté de 2046</span>' : '') +
        '</div></li>';
    }).join('');
  }

  fetch('data/oeuvres.json')
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(render)
    .catch(function () {
      document.getElementById('salles-grid').innerHTML =
        '<p class="muted">Impossible de charger les œuvres. Ouvrez le site avec un serveur web (voir README).</p>';
    });
})();
