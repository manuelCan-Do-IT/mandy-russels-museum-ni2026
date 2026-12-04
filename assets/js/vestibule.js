/* Le vestibule : état de la visite, étiquettes, cartes, plan, journal, guide, notice.
   Fonctionne seul. Le décor 3D (vestibule3d.js) lit window.Vestibule et suit les changements.
   Rien n'est enregistré chez le visiteur : tout repart de zéro au rechargement. */
(function () {
  'use strict';
  var racine = document.getElementById('vestibule');
  if (!racine) return;

  var ANNEES = [2006, 2016, 2026, 2036, 2046];
  var NOMS = { salle: 'Vestibule', cadran: 'Le cadran', vitrine: 'Vitrine 2007', porte: 'La porte suivante' };
  var etat = { vue: 'salle', annee: 2046, entre: false, lampe: false, empreinte: false, notice: false };
  var notes = [];
  var ecouteurs = [];

  function un(s, o) { return (o || racine).querySelector(s); }
  function tous(s, o) { return Array.prototype.slice.call((o || racine).querySelectorAll(s)); }
  function viser(e) { if (e) e.focus({ preventScroll: true }); }

  var parole = un('.v-guide-texte');
  function dire(texte) { parole.textContent = texte; }
  function noter(texte) { if (notes.indexOf(texte) < 0) notes.push(texte); }
  function prevenir() { ecouteurs.forEach(function (f) { f(etat); }); }

  function rendre() {
    var aile = etat.entre ? 'Aile du passé prouvé' : 'Entrée du musée';
    racine.dataset.vue = etat.vue;
    racine.dataset.entre = etat.entre ? 'oui' : 'non';
    racine.dataset.lampe = etat.lampe ? 'oui' : 'non';
    un('.v-aile').textContent = aile;
    tous('.v-carte-lieu').forEach(function (p) { p.textContent = aile; });
    un('.v-piece').textContent = NOMS[etat.vue];
    un('.v-annee').textContent = etat.entre ? '2006' : '2046';
    tous('.v-carte').forEach(function (c) { c.hidden = c.dataset.pour !== etat.vue; });
    tous('.v-repere').forEach(function (b) { b.hidden = etat.vue !== 'salle'; });
    un('.v-annee-choisie').textContent = etat.annee;
    tous('[data-action="passer"]').forEach(function (b) { b.hidden = etat.entre; });
    un('[data-action="lampe"]').textContent = etat.lampe ? 'Éteindre la lampe' : 'Allumer la lampe';
    un('.v-vitrine-texte').textContent = etat.lampe ? 'Sur le feutre, une empreinte : un objet plat, de la taille d\'une main, a tenu ici.'
      : (etat.empreinte ? 'Lampe éteinte, le feutre redevient uni.' : 'Le feutre a l\'air vide. Un peu de lumière ?');
    un('[data-action="notice"]').hidden = !etat.empreinte;
    un('[data-suite]').hidden = !etat.notice;
    un('[data-retour]').textContent = etat.empreinte ? 'Continuer la visite' : 'Revenir dans la salle';
    var liste = document.getElementById('v-notes');
    if (notes.length) liste.innerHTML = notes.map(function (n) { return '<li>' + n + '</li>'; }).join('');
    prevenir();
  }

  /* Se déplacer. Revenir dans la salle rend la main sur l'objet qu'on vient de quitter. */
  function aller(vue) {
    if (!NOMS[vue]) return;
    if (vue !== 'salle' && vue !== 'cadran' && !etat.entre) {
      dire('La porte vitrée est fermée. C\'est le cadran qui l\'ouvre : choisissez 2006.');
      return;
    }
    var avant = etat.vue;
    etat.vue = vue;
    rendre();
    if (vue === 'cadran') dire(etat.entre ? 'Le cadran est sur 2006 : la porte est ouverte.' : 'Deux flèches, une année. La visite commence en 2006.');
    if (vue === 'vitrine') dire(etat.empreinte ? 'L\'empreinte est toujours là. Lisez la notice, ou menez l\'enquête.' : 'Rien sous la vitre ? Essayez la lampe.');
    if (vue === 'porte') dire('Par ici la suite : les cinq salles du passé prouvé.');
    if (vue === 'salle' && avant !== 'salle') {
      dire(!etat.entre ? 'Le cadran attend toujours : choisissez 2006.'
        : (etat.empreinte ? 'La galerie continue : la porte suivante est au fond.' : 'La vitrine de la galerie attend toujours sa lumière.'));
    }
    viser(vue === 'salle' ? un('.v-repere[data-va="' + (avant === 'salle' ? 'cadran' : avant) + '"]')
      : un('.v-carte[data-pour="' + vue + '"] .v-fleche, .v-carte[data-pour="' + vue + '"] .v-btn:not([hidden])'));
  }

  function regler(pas) {
    var i = Math.max(0, Math.min(ANNEES.length - 1, ANNEES.indexOf(etat.annee) + pas));
    etat.annee = ANNEES[i];
    rendre();
  }

  function ouvrir(commentaire) {
    etat.annee = 2006; etat.entre = true; noter(commentaire);
    aller('salle');
    viser(un('.v-repere[data-va="vitrine"]'));
  }

  var actions = {
    entrer: function () {
      if (etat.annee !== 2006) { dire('En ' + etat.annee + ', la porte ne bouge pas. La visite commence en 2006 : tournez encore le cadran.'); return; }
      if (etat.entre) { aller('salle'); return; }
      ouvrir('Cadran réglé sur 2006 : la porte s\'ouvre sur l\'aile du passé prouvé.');
      dire('2006 ! La lumière revient et la porte s\'ouvre. Dans la galerie, une vitrine : il y manque quelque chose.');
    },
    passer: function () {
      var fiche = document.querySelector('dialog[open]'); if (fiche) fiche.close();
      ouvrir('Cadran passé : le musée est ouvert à tous.');
      dire('Pas de souci, le musée est ouvert à tous. La porte s\'ouvre : regardez la vitrine dans la galerie.');
    },
    lampe: function () {
      etat.lampe = !etat.lampe;
      if (etat.lampe && !etat.empreinte) { etat.empreinte = true; noter('Vitrine 2007 : la lampe révèle l\'empreinte d\'un objet absent.'); }
      rendre();
      dire(etat.lampe ? 'Une empreinte sur le feutre ! Un objet plat, de la taille d\'une main. Lequel ?' : 'Lampe éteinte : le feutre redevient uni.');
    },
    notice: function () {
      etat.notice = true; noter('Notice lue : le smartphone tactile de 2007.');
      rendre();
      dire('2007 : le téléphone qui a tout changé. Menez l\'enquête, ou continuez la visite.');
      document.getElementById('v-notice').showModal();
    },
    franchir: function () { location.assign('voyage.html'); }
  };

  racine.addEventListener('click', function (e) {
    var b = e.target.closest('button, a');
    if (!b) return;
    var fiche = b.closest('dialog');
    if (b.hasAttribute('data-ferme')) { fiche.close(); return; }
    if (b.dataset.ouvre) {
      if (b.dataset.ouvre === 'guide') document.getElementById('v-guide-conseil').textContent = parole.textContent;
      document.getElementById('v-' + b.dataset.ouvre).showModal(); return;
    }
    if (b.dataset.va) { if (fiche) fiche.close(); aller(b.dataset.va); return; }
    if (b.dataset.annee) { regler(Number(b.dataset.annee)); return; }
    if (b.dataset.action && actions[b.dataset.action]) actions[b.dataset.action]();
  });
  /* Un clic sur le fond sombre ferme la fiche. */
  tous('dialog').forEach(function (d) { d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); });

  var infos = un('.v-infos-bouton');
  infos.addEventListener('click', function () {
    var ouvert = infos.getAttribute('aria-expanded') !== 'true';
    infos.setAttribute('aria-expanded', ouvert);
    racine.classList.toggle('infos-ouvertes', ouvert);
  });

  /* Clavier : flèches pour choisir un objet, avancer, revenir, tourner le cadran. */
  document.addEventListener('keydown', function (e) {
    if (document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if (k !== 'ArrowLeft' && k !== 'ArrowRight' && k !== 'ArrowUp' && k !== 'ArrowDown' && k !== 'Escape') return;
    if (etat.vue === 'salle') {
      var r = tous('.v-repere'), i = r.indexOf(document.activeElement);
      if (k === 'ArrowLeft' || k === 'ArrowRight') { viser(r[(i + (k === 'ArrowRight' ? 1 : r.length - 1) + (i < 0 && k === 'ArrowLeft' ? 1 : 0)) % r.length]); e.preventDefault(); }
      else if (k === 'ArrowUp') { (i < 0 ? r[0] : r[i]).click(); e.preventDefault(); }
      return;
    }
    if (etat.vue === 'cadran' && (k === 'ArrowLeft' || k === 'ArrowRight')) { regler(k === 'ArrowLeft' ? -1 : 1); e.preventDefault(); return; }
    if (k === 'ArrowDown' || k === 'Escape') { aller('salle'); e.preventDefault(); }
  });

  /* Les huit salles et la notice viennent du fichier commun des œuvres. */
  fetch('data/oeuvres.json').then(function (r) { return r.json(); }).then(function (d) {
    var ailes = { passe: 'passé prouvé', futur: 'futur rapporté' };
    document.getElementById('v-salles').innerHTML = d.salles.map(function (s) {
      return '<li><a href="salle.html?id=' + encodeURIComponent(s.id) + '"></a> <span>(' + (ailes[s.aile] || '') + ')</span></li>';
    }).join('');
    tous('#v-salles a').forEach(function (a, i) { a.textContent = d.salles[i].nom; });
    var o = d.oeuvres.filter(function (x) { return x.id === '2007-smartphone'; })[0];
    if (o) { document.getElementById('v-notice-titre').textContent = o.titre; document.getElementById('v-notice-texte').textContent = o.description; }
  }).catch(function () { /* la liste de secours du HTML reste en place */ });

  window.Vestibule = { racine: racine, etat: etat, ANNEES: ANNEES, aller: aller, surChangement: function (f) { ecouteurs.push(f); } };
  rendre();
})();
