/*
 * Le voyage guidé (voyage.html) : trois portes, deux ailes, un passeport.
 *
 * Ce fichier ne contient que la logique. L'apparence est dans assets/css/museum.css :
 * on peut changer tout le visuel sans toucher à ce script.
 *
 * Le passeport est enregistré dans le navigateur du visiteur (voir Musee.voyage dans
 * museum.js), seulement après le clic sur « Prendre mon passeport ». Rien n'est envoyé.
 */
(function () {
  'use strict';

  var M = window.Musee;
  var racine = document.getElementById('voyage');
  if (!M || !racine) return;

  var esc = M.esc;
  var ANNEE_DEPART = 2006;
  var ANNEE_RETOUR = 2046;     // l'année d'où revient le vaisseau
  var enVol = false;           // vrai pendant l'animation du saut dans le temps
  var data = null;
  var etat = M.voyage.lire();
  var quiz = null;             // les trois questions en cours à la porte 2
  var basculeAJouer = false;   // vrai juste après l'ouverture de la porte 2
  var effacementDemande = false;

  // Mascotte provisoire, dessinée en code. À remplacer par la mascotte définitive.
  var MASCOTTE =
    '<svg class="mascotte" viewBox="0 0 64 80" aria-hidden="true" focusable="false">' +
    '<path d="M32 4v6" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="32" cy="3" r="3" fill="currentColor"/>' +
    '<path d="M32 9c14 0 22 10 22 23 0 14-10 24-22 24S10 46 10 32C10 19 18 9 32 9z" fill="currentColor"/>' +
    '<ellipse class="oeil" cx="23" cy="32" rx="6" ry="9"/><ellipse class="oeil" cx="41" cy="32" rx="6" ry="9"/>' +
    '<path d="M25 58h14l5 20H20z" fill="currentColor"/></svg>';

  function compagnon(texte) {
    return '<div class="compagnon">' + MASCOTTE +
      '<p class="parole"><span class="sr-only">Le visiteur venu d\'ailleurs dit : </span>' + esc(texte) + '</p></div>';
  }
  function sauver() { M.voyage.ecrire(etat); }
  function melanger(t) {
    var a = t.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var x = a[i]; a[i] = a[j]; a[j] = x;
    }
    return a;
  }
  function deux(n) { return String(n).padStart(2, '0'); }
  function nbTampons() {
    return data.salles.filter(function (s) { return etat.tampons[s.id]; }).length;
  }
  function etatPorte(p) {
    return '<p class="porte-etat">' + (etat.portes[p] === 'ouverte' ? 'Porte ouverte' : 'Porte passée sans répondre') + '</p>';
  }
  function passer(p) {
    return '<button type="button" class="lien-bouton" data-action="passer" data-porte="' + p + '">Passer cette porte</button>';
  }

  // ---------- Porte 2 : trois questions tirées des œuvres réelles ----------
  function nouveauQuiz() {
    var reelles = data.oeuvres.filter(function (o) { return !o.fiction; });
    var annees = reelles.map(function (o) { return o.annee; })
      .filter(function (a, i, t) { return t.indexOf(a) === i; });
    return melanger(reelles).slice(0, 3).map(function (o) {
      var autres = melanger(annees.filter(function (a) { return a !== o.annee; })).slice(0, 2);
      return { titre: o.titre, annee: o.annee, choix: autres.concat(o.annee).sort() };
    });
  }

  // ---------- Les étapes ----------
  function arrivee() {
    return '<section class="etape wrap" aria-labelledby="t-arrivee">' +
      '<p class="eyebrow">Avant de partir</p>' +
      '<h2 id="t-arrivee" tabindex="-1">Embarquement</h2>' +
      '<p class="promesse">Accompagnez notre visiteur à travers quarante ans. Votre passeport sera tamponné dans chaque salle.</p>' +
      compagnon('On m\'a dit que votre espèce avait réussi des choses étonnantes. Montrez-moi.') +
      (etat.actif
        ? '<p><span class="mention">Passeport en main</span></p>'
        : '<div class="actions"><button type="button" class="btn" data-action="passeport">Prendre mon passeport</button>' +
          '<a class="btn ghost" href="index.html#salles">Visiter sans passeport</a></div>' +
          '<p class="petit note">Le passeport garde vos tampons dans votre navigateur. Rien n\'est envoyé. ' +
          '<a href="confidentialite.html">En savoir plus</a></p>') +
      '</section>';
  }

  function porte1() {
    var corps = etat.portes.p1
      ? etatPorte('p1') + '<p>Cadran réglé sur ' + ANNEE_DEPART + '. La machine vous dépose au début de l\'histoire.</p>'
      : '<p>Le musée couvre quarante ans et s\'arrête en 2046. Sur quelle année faut-il régler la machine pour commencer la visite ?</p>' +
        '<form data-form="p1" class="cadran" novalidate>' +
        '<label for="cadran">Année de départ</label>' +
        '<output class="millesime" id="cadran-valeur" for="cadran">2026</output>' +
        '<div class="cadran-ligne">' +
        '<button type="button" class="btn ghost small" data-pas="-1" aria-label="Une année plus tôt">−</button>' +
        '<input type="range" id="cadran" min="1986" max="2066" step="1" value="2026">' +
        '<button type="button" class="btn ghost small" data-pas="1" aria-label="Une année plus tard">+</button>' +
        '</div>' +
        '<div class="actions"><button class="btn" type="submit">Lancer la machine</button>' + passer('p1') + '</div>' +
        '<p class="porte-message" id="msg-p1" role="status"></p></form>';
    return '<section class="etape wrap" aria-labelledby="t-p1"><div class="porte">' +
      '<p class="eyebrow">Porte 1</p><h2 id="t-p1" tabindex="-1">Régler la machine</h2>' + corps + '</div></section>';
  }

  function ailePasse() {
    var resolu = M.chronosResolu();
    return '<section class="etape wrap" aria-labelledby="t-passe">' +
      '<p class="eyebrow">2006 — 2026 · archives documentées</p>' +
      '<h2 id="t-passe" tabindex="-1">L\'aile du passé prouvé</h2>' +
      '<p class="intro">Ici, tout est arrivé. Entrez dans une salle pour obtenir son tampon, puis revenez.</p>' +
      compagnon('Vous avez mis un ordinateur dans votre poche, et vous l\'appelez un téléphone ?') +
      M.listeSallesHTML(data, M.sallesAile(data, 'passe'), etat) +
      '<div class="quete"><h3>Quête annexe : la vitrine de 2007</h3><p>' +
      (resolu
        ? 'Vous avez mené l\'enquête : l\'œuvre de 2007 a retrouvé sa vitrine.'
        : 'Dans la salle des révolutions numériques, une vitrine est vide. L\'enquête Chronos permet de retrouver l\'œuvre. Elle est facultative.') +
      '</p><a href="escape/index.html">' + (resolu ? 'Rouvrir le dossier Chronos' : 'Ouvrir le dossier Chronos') + '</a></div>' +
      '</section>';
  }

  function porte2() {
    var corps;
    if (etat.portes.p2) {
      corps = etatPorte('p2') + (etat.portes.p2 === 'ouverte'
        ? '<p>Le Vigile s\'écarte : ' + esc(etat.portes.score2) + ' bonnes réponses sur 3.</p>'
        : '<p>Le Vigile soupire, mais le musée est ouvert à tous.</p>');
    } else {
      if (!quiz) quiz = nouveauQuiz();
      corps = '<p>Le Vigile de 2046 garde le passage vers le futur. « Trois questions sur ce que vous venez de voir. Les réponses sont dans les salles. »</p>' +
        '<form data-form="p2" class="quiz" novalidate>' +
        quiz.map(function (q, i) {
          return '<fieldset><legend>' + (i + 1) + '. En quelle année : ' + esc(q.titre) + ' ?</legend>' +
            q.choix.map(function (a) {
              return '<label><input type="radio" name="q' + i + '" value="' + a + '"> ' + a + '</label>';
            }).join('') + '</fieldset>';
        }).join('') +
        '<div class="actions"><button class="btn" type="submit">Répondre au Vigile</button>' +
        '<button type="button" class="lien-bouton" data-action="requiz">Changer de questions</button>' + passer('p2') + '</div>' +
        '<p class="porte-message" id="msg-p2" role="status"></p></form>';
    }
    return '<section class="etape wrap" aria-labelledby="t-p2"><div class="porte">' +
      '<p class="eyebrow">Porte 2 · 2026</p><h2 id="t-p2" tabindex="-1">Le contrôle de 2026</h2>' + corps +
      '<p class="porte-option">En option : <a href="vigile/index.html">passer l’interrogatoire « humain ou IA ? » du Vigile</a>. Il ne bloque pas la visite.</p>' +
      '</div></section>';
  }

  function aileFutur() {
    return '<section class="etape" aria-labelledby="t-futur">' +
      '<p class="eyebrow">2026 — 2046 · ce que nous avons vu là-bas</p>' +
      '<h2 id="t-futur" tabindex="-1">L\'aile du futur rapporté</h2>' +
      '<p class="intro">Ici, rien n\'est encore arrivé. Ce sont les réussites que nous avons vues pendant notre voyage. Chacune est signalée comme une fiction.</p>' +
      compagnon('Chez nous, on appelle ça des promesses. Vous, vous les exposez déjà.') +
      M.listeSallesHTML(data, M.sallesAile(data, 'futur'), etat) +
      '</section>';
  }

  function derniereVitrine() {
    var t = etat.reussite;
    return '<figure class="vitrine derniere" data-etat="' + (t ? 'remplie' : 'vide') + '"><div class="carte">' +
      (t ? '<p class="reussite">' + esc(t) + '</p>' : '<p class="petit">Vitrine vide</p>') +
      '</div><figcaption>2046 · ' + (t ? 'Votre réussite' : 'Votre réussite, à écrire') + '</figcaption></figure>';
  }

  function porte3() {
    var corps = etat.portes.p3
      ? etatPorte('p3') + derniereVitrine() +
        '<p><button type="button" class="lien-bouton" data-action="changer-reussite">' +
        (etat.reussite ? 'Changer ma réussite' : 'Écrire ma réussite') + '</button></p>'
      : '<p>Au bout du couloir, la dernière vitrine du musée est vide. Le futur ne se rapporte pas : il se fabrique.</p>' +
        compagnon('Et vous ? Quelle sera votre réussite ?') +
        derniereVitrine() +
        '<form data-form="p3" class="saisie-reussite" novalidate>' +
        '<label for="reussite">Votre réussite d\'ici 2046 (80 caractères au plus)</label>' +
        '<input class="champ" id="reussite" type="text" maxlength="80" autocomplete="off">' +
        '<div class="actions"><button class="btn" type="submit">Déposer dans la vitrine</button>' +
        '<button type="button" class="lien-bouton" data-action="passer" data-porte="p3">Laisser la vitrine vide</button></div>' +
        '<p class="petit note">Ce texte reste dans votre navigateur. Il n\'est envoyé à personne.</p>' +
        '<p class="porte-message" id="msg-p3" role="status"></p></form>';
    return '<section class="etape" aria-labelledby="t-p3"><div class="porte">' +
      '<p class="eyebrow">Porte 3 · 2046</p><h2 id="t-p3" tabindex="-1">La dernière vitrine</h2>' + corps + '</div></section>';
  }

  function depart() {
    var n = nbTampons(), total = data.salles.length;
    var portes = ['p1', 'p2', 'p3'].filter(function (p) { return etat.portes[p] === 'ouverte'; }).length;
    return '<section class="etape" aria-labelledby="t-depart">' +
      '<p class="eyebrow">Le départ</p>' +
      '<h2 id="t-depart" tabindex="-1">Votre journal de voyage</h2>' +
      compagnon('Je repars avec votre histoire. Elle est plus belle que prévu.') +
      '<ul class="tampons" aria-label="Tampons du passeport">' +
      data.salles.map(function (s, i) {
        var pose = !!etat.tampons[s.id];
        return '<li class="tampon" data-etat="' + (pose ? 'pose' : 'vide') + '">' +
          '<span class="num" aria-hidden="true">' + deux(i + 1) + '</span><span>' + esc(s.nom) + '</span>' +
          '<span class="sr-only">' + (pose ? ' : tampon obtenu' : ' : tampon à obtenir') + '</span></li>';
      }).join('') + '</ul>' +
      '<ul class="bilan">' +
      '<li><strong>' + n + ' sur ' + total + '</strong> tampons' + (n === total ? ' : passeport complet.' : '') + '</li>' +
      '<li><strong>' + portes + ' sur 3</strong> portes ouvertes</li>' +
      '<li>Enquête Chronos : <strong>' + (M.chronosResolu() ? 'résolue' : 'à mener') + '</strong></li>' +
      (etat.reussite ? '<li>Votre réussite pour 2046 : <strong>' + esc(etat.reussite) + '</strong></li>' : '') +
      '</ul>' +
      '<div class="actions"><button type="button" class="btn" data-action="copier">Copier mon journal de voyage</button>' +
      '<a class="btn ghost" href="index.html#salles">Revoir les salles</a></div>' +
      '<p class="porte-message" id="msg-depart" role="status"></p>' +
      '<p><button type="button" class="lien-bouton" data-action="effacer">' +
      (effacementDemande ? 'Confirmer : effacer mon passeport' : 'Recommencer le voyage') + '</button></p>' +
      '</section>';
  }

  function suite() {
    var p = etat.portes, reste = [];
    if (!etat.actif && !arriveeFaite()) reste.push('Porte 1 : régler la machine');
    if (!p.p1) reste.push('L\'aile du passé prouvé, 2006 — 2026', 'Porte 2 : le contrôle de 2026');
    if (!p.p2) reste.push('L\'aile du futur rapporté, 2026 — 2046', 'Porte 3 : la dernière vitrine');
    if (!p.p3) reste.push('Le départ, passeport en main');
    if (!reste.length) return '';
    return '<div class="suite-voyage"><h2>La suite du voyage</h2><ol>' +
      reste.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ol></div>';
  }

  // ---------- Affichage ----------
  function rendre(idFocus) {
    var p = etat.portes;
    var html = arrivee();
    if (etat.actif) {
      html += porte1();
      if (p.p1) html += ailePasse() + porte2();
    }
    if (etat.actif && p.p1 && p.p2) {
      html += '<div class="zone-futur' + (basculeAJouer ? ' vient-de-s-ouvrir' : '') + '" data-theme="futur"><div class="wrap">' +
        aileFutur() + porte3() + (p.p3 ? depart() : '') + suite() + '</div></div>';
    } else {
      html += '<div class="wrap">' + suite() + '</div>';
    }
    basculeAJouer = false;
    racine.innerHTML = html;
    if (idFocus) {
      var cible = document.getElementById(idFocus);
      if (cible) { cible.focus({ preventScroll: true }); cible.scrollIntoView({ block: 'start' }); }
    }
  }
  function dire(id, texte) { var m = document.getElementById(id); if (m) m.textContent = texte; }

  /** Joue le saut dans le temps dans la scène du vaisseau, puis appelle fin(). Sans scène : fin() tout de suite. */
  function decoller(fin) {
    var scene = document.getElementById('scene-vol');
    if (!window.Vol || !scene) { fin(); return; }
    enVol = true;
    scene.scrollIntoView({ block: 'start' });
    window.Vol.partir(ANNEE_RETOUR, ANNEE_DEPART, function () { enVol = false; fin(); });
  }

  // ---------- Actions ----------
  racine.addEventListener('input', function (ev) {
    if (ev.target.id === 'cadran') document.getElementById('cadran-valeur').textContent = ev.target.value;
  });

  racine.addEventListener('click', function (ev) {
    var b = ev.target.closest('button');
    if (!b || enVol) return;
    var pas = b.getAttribute('data-pas');
    if (pas) {
      var c = document.getElementById('cadran');
      c.value = Math.min(+c.max, Math.max(+c.min, +c.value + (+pas)));
      document.getElementById('cadran-valeur').textContent = c.value;
      return;
    }
    var action = b.getAttribute('data-action');
    if (action !== 'effacer') effacementDemande = false;

    if (action === 'passeport') {
      etat.actif = true;
      // Le visiteur a déjà fait le voyage vers 2006 sur la page de départ : la porte 1 est franchie.
      if (arriveeFaite() && !etat.portes.p1) { etat.portes.p1 = 'ouverte'; sauver(); rendre('t-passe'); }
      else { sauver(); rendre('t-p1'); }
    } else if (action === 'passer') {
      var p = b.getAttribute('data-porte');
      etat.portes[p] = 'passee'; sauver();
      if (p === 'p1' && window.Vol) window.Vol.poser(ANNEE_DEPART);
      if (p === 'p2') basculeAJouer = true;
      rendre({ p1: 't-passe', p2: 't-futur', p3: 't-depart' }[p]);
    } else if (action === 'requiz') {
      quiz = nouveauQuiz(); rendre('t-p2');
    } else if (action === 'changer-reussite') {
      delete etat.portes.p3; sauver(); rendre('t-p3');
    } else if (action === 'copier') {
      var texte = 'Mon voyage au Musée des réussites de l\'Humanité (2006 — 2046)\n' +
        'Tampons : ' + nbTampons() + ' sur ' + data.salles.length + '\n' +
        'Enquête Chronos : ' + (M.chronosResolu() ? 'résolue' : 'à mener') + '\n' +
        (etat.reussite ? 'Ma réussite pour 2046 : ' + etat.reussite + '\n' : '') +
        new URL('index.html', location.href).href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texte).then(
          function () { dire('msg-depart', 'Journal copié. Collez-le où vous voulez.'); },
          function () { dire('msg-depart', texte); }
        );
      } else {
        dire('msg-depart', texte);
      }
    } else if (action === 'effacer') {
      if (!effacementDemande) { effacementDemande = true; rendre(); b = racine.querySelector('[data-action="effacer"]'); if (b) b.focus(); return; }
      effacementDemande = false; quiz = null;
      M.voyage.effacer(); etat = M.voyage.lire();
      if (window.Vol) window.Vol.attente(ANNEE_RETOUR);
      rendre('t-arrivee');
    }
  });

  racine.addEventListener('submit', function (ev) {
    var f = ev.target.getAttribute('data-form');
    if (!f) return;
    ev.preventDefault();
    if (enVol) return;

    if (f === 'p1') {
      var v = +document.getElementById('cadran').value;
      if (v === ANNEE_DEPART) {
        etat.portes.p1 = 'ouverte'; sauver();
        dire('msg-p1', 'Cap sur ' + ANNEE_DEPART + '. La machine décolle.');
        decoller(function () { rendre('t-passe'); });
      }
      else dire('msg-p1', v > ANNEE_DEPART
        ? 'Trop tard : en ' + v + ', l\'histoire a déjà commencé. Remontez encore.'
        : 'Trop tôt : en ' + v + ', le musée n\'a encore rien à exposer. Avancez un peu.');
    } else if (f === 'p2') {
      var score = 0, manque = false;
      quiz.forEach(function (q, i) {
        var c = ev.target.querySelector('input[name="q' + i + '"]:checked');
        if (!c) manque = true; else if (+c.value === q.annee) score++;
      });
      if (manque) { dire('msg-p2', 'Le Vigile attend une réponse à chacune des trois questions.'); return; }
      if (score >= 2) {
        etat.portes.p2 = 'ouverte'; etat.portes.score2 = score; sauver();
        quiz = null; basculeAJouer = true; rendre('t-futur');
      } else {
        dire('msg-p2', score + ' bonne réponse sur 3. Le Vigile ne bouge pas. Retournez voir les salles, changez de questions, ou passez la porte.');
      }
    } else if (f === 'p3') {
      var t = document.getElementById('reussite').value.trim().slice(0, 80);
      if (!t) { dire('msg-p3', 'Écrivez quelques mots, ou laissez la vitrine vide.'); return; }
      etat.reussite = t; etat.portes.p3 = 'ouverte'; sauver(); rendre('t-depart');
    }
  });

  // Vrai si le visiteur a piloté le vaisseau jusqu'en 2006 sur la page de départ (voir arrivee-debut.js).
  function arriveeFaite() { try { return sessionStorage.getItem('intro-vue') === 'vol'; } catch (e) { return false; } }

  // ---------- Démarrage ----------
  M.charger().then(function (d) {
    data = d;
    if (etat.actif && !etat.portes.p1 && arriveeFaite()) { etat.portes.p1 = 'ouverte'; sauver(); }
    if ((etat.portes.p1 || arriveeFaite()) && window.Vol) window.Vol.poser(ANNEE_DEPART);
    rendre();
    // Retour d'une salle par le bouton « précédent » : on relit les tampons.
    window.addEventListener('pageshow', function (ev) {
      if (!ev.persisted) return;
      var lu = M.voyage.lire();
      if (lu.actif || !etat.actif) etat = lu;
      rendre();
    });
  }).catch(function () {
    racine.innerHTML = '<div class="wrap"><div class="avis"><h2>Oups</h2><p>Impossible de charger le catalogue du musée.</p>' +
      '<p><a href="index.html">Retour à l\'accueil du musée</a></p></div></div>';
  });
})();
