/* Le vestibule : état de la visite, boutons, plan, journal, notice.
   Fonctionne seul. Le décor 3D (vestibule3d.js) lit window.Vestibule et suit les changements.
   Rien n'est enregistré chez le visiteur : tout repart de zéro au rechargement. */
(function () {
  'use strict';
  var racine = document.getElementById('vestibule');
  if (!racine) return;

  var ANNEES = [2006, 2016, 2026, 2036, 2046];
  var NOMS = { salle: 'Vestibule', cadran: 'Le cadran', vitrine: 'Vitrine 2007', porte: 'La porte' };
  var etat = { vue: 'salle', annee: 2046, entre: false, lampe: false, empreinte: false, notice: false };
  var notes = [];
  var ecouteurs = [];

  function un(s, o) { return (o || racine).querySelector(s); }
  function tous(s, o) { return Array.prototype.slice.call((o || racine).querySelectorAll(s)); }

  var parole = un('.v-guide-texte');
  function dire(texte) { parole.textContent = texte; }
  function noter(texte) { if (notes.indexOf(texte) < 0) notes.push(texte); }
  function prevenir() { ecouteurs.forEach(function (f) { f(etat); }); }

  function rendre() {
    racine.dataset.vue = etat.vue;
    racine.dataset.entre = etat.entre ? 'oui' : 'non';
    racine.dataset.lampe = etat.lampe ? 'oui' : 'non';
    un('.v-aile').textContent = etat.entre ? 'Aile du passé prouvé' : 'Entrée du musée';
    un('.v-piece').textContent = NOMS[etat.vue];
    un('.v-annee').textContent = etat.entre ? '2006' : '2046';
    tous('[data-pour]').forEach(function (g) { g.hidden = g.dataset.pour !== etat.vue; });
    tous('.v-repere').forEach(function (b) { b.hidden = etat.vue !== 'salle'; });
    un('.v-annee-choisie').textContent = etat.annee;
    un('[data-action="entrer"]').textContent = 'Entrer en ' + etat.annee;
    un('[data-action="passer"]').hidden = etat.entre;
    un('[data-action="lampe"]').textContent = etat.lampe ? 'Éteindre la lampe' : 'Allumer la lampe';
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
      dire(vue === 'porte' ? 'La porte reste fermée tant que le cadran n\'est pas réglé sur 2006.' : 'La salle est encore dans la pénombre. Réglez d\'abord le cadran sur 2006.');
      return;
    }
    var avant = etat.vue;
    etat.vue = vue;
    rendre();
    if (vue === 'cadran') dire(etat.entre ? 'Le cadran est sur 2006 : le musée est ouvert.' : 'Deux flèches, une année. La visite commence en 2006.');
    if (vue === 'vitrine') dire(etat.empreinte ? 'L\'empreinte est toujours là. Lisez la notice, ou menez l\'enquête.' : 'Rien sous la vitre ? Essayez la lampe.');
    if (vue === 'porte') dire('Par ici la suite : les cinq salles du passé prouvé.');
    if (vue === 'salle' && avant !== 'salle' && !etat.entre) dire('Le cadran attend toujours : réglez-le sur 2006.');
    if (vue === 'salle' && avant !== 'salle' && etat.entre) dire(etat.empreinte ? 'La porte est ouverte : la visite continue par là.' : 'La vitrine du fond attend toujours sa lumière.');
    var cible = vue === 'salle' ? un('.v-repere[data-va="' + (avant === 'salle' ? 'cadran' : avant) + '"]') : un('.v-actions[data-pour="' + vue + '"] button:not([hidden])');
    if (cible) cible.focus({ preventScroll: true });
  }

  function regler(pas) {
    var i = Math.max(0, Math.min(ANNEES.length - 1, ANNEES.indexOf(etat.annee) + pas));
    etat.annee = ANNEES[i];
    rendre();
  }

  var actions = {
    entrer: function () {
      if (etat.annee !== 2006) { dire('En ' + etat.annee + ', la porte ne bouge pas. La visite commence en 2006 : tournez encore le cadran.'); return; }
      if (!etat.entre) { etat.entre = true; noter('Cadran réglé sur 2006 : le musée s\'ouvre sur l\'aile du passé prouvé.'); }
      aller('salle');
      dire('2006 ! La lumière revient et la porte s\'ouvre. Regardez la vitrine du fond : il y manque quelque chose.');
      var v = un('.v-repere[data-va="vitrine"]'); if (v) v.focus({ preventScroll: true });
    },
    passer: function () {
      etat.annee = 2006; etat.entre = true; noter('Cadran passé : le musée est ouvert à tous.');
      aller('salle');
      dire('Pas de souci, le musée est ouvert à tous. La lumière revient : regardez la vitrine du fond.');
      var v = un('.v-repere[data-va="vitrine"]'); if (v) v.focus({ preventScroll: true });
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
    if (b.dataset.ouvre) { document.getElementById('v-' + b.dataset.ouvre).showModal(); return; }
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
      if (k === 'ArrowLeft' || k === 'ArrowRight') { r[(i + (k === 'ArrowRight' ? 1 : r.length - 1) + (i < 0 && k === 'ArrowLeft' ? 1 : 0)) % r.length].focus({ preventScroll: true }); e.preventDefault(); }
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
