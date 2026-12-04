/*
 * Musée des réussites de l'Humanité — script commun à toutes les pages.
 *
 * Usage dans une page :
 *   <body data-page="accueil | salle | oeuvre | texte | escape">
 *   ...
 *   <script src="assets/js/museum.js"></script>            (page à la racine)
 *   <script src="../assets/js/museum.js" data-root="../"></script>   (page dans un sous-dossier)
 *
 * Ce script ajoute l'en-tête et le pied de page communs, puis remplit la page
 * à partir de data/oeuvres.json. Aucune requête vers un autre site.
 */
(function () {
  'use strict';

  var script = document.currentScript;
  var ROOT = (script && script.getAttribute('data-root')) || '';
  var PAGE = document.body.getAttribute('data-page') || '';
  var CHRONOS_KEY = 'chronos-progression-v1';   // même clé que escape/escape.js
  var OEUVRE_VOLEE = '2007-smartphone';
  var NB_ENIGMES = 3;
  var VOYAGE_KEY = 'voyage-v1';                 // passeport du voyage guidé (voyage.html)

  // ---------- Outils ----------
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function param(name) { return new URLSearchParams(location.search).get(name); }
  function pluriel(n, mot) { return n + ' ' + mot + (n > 1 ? 's' : ''); }
  function sansAccent(s) {
    return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  }

  /** Vrai si le visiteur a résolu l'enquête Chronos (progression lue dans le navigateur). */
  function chronosResolu() {
    try {
      var s = JSON.parse(localStorage.getItem(CHRONOS_KEY));
      return !!(s && s.step >= NB_ENIGMES);
    } catch (e) { return false; }
  }

  // ---------- Passeport du voyage ----------
  // Enregistré dans le navigateur, et seulement si le visiteur a pris son passeport (voyage.html).
  function lireVoyage() {
    try {
      var v = JSON.parse(localStorage.getItem(VOYAGE_KEY));
      if (v && typeof v === 'object') {
        return {
          actif: !!v.actif,
          tampons: (v.tampons && typeof v.tampons === 'object') ? v.tampons : {},
          portes: (v.portes && typeof v.portes === 'object') ? v.portes : {},
          reussite: typeof v.reussite === 'string' ? v.reussite.slice(0, 80) : ''
        };
      }
    } catch (e) { /* stockage indisponible : on repart d'un passeport vide */ }
    return { actif: false, tampons: {}, portes: {}, reussite: '' };
  }
  function ecrireVoyage(v) {
    try { localStorage.setItem(VOYAGE_KEY, JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function effacerVoyage() { try { localStorage.removeItem(VOYAGE_KEY); } catch (e) { /* rien à effacer */ } }
  /** Pose le tampon d'une salle. Sans passeport, ne fait rien. Renvoie true si le tampon est nouveau. */
  function tamponner(idSalle) {
    var v = lireVoyage();
    if (!v.actif || v.tampons[idSalle]) return false;
    v.tampons[idSalle] = true;
    return ecrireVoyage(v);
  }

  var donnees;
  function charger() {
    if (!donnees) {
      donnees = fetch(ROOT + 'data/oeuvres.json').then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      });
    }
    return donnees;
  }
  function salleDe(data, id) { return data.salles.filter(function (s) { return s.id === id; })[0]; }
  function oeuvresDe(data, idSalle) {
    return data.oeuvres.filter(function (o) { return o.salle === idSalle; })
      .sort(function (a, b) { return a.annee - b.annee; });
  }
  function lienOeuvre(o) { return ROOT + 'oeuvre.html?id=' + encodeURIComponent(o.id); }
  function lienSalle(s) { return ROOT + 'salle.html?id=' + encodeURIComponent(s.id); }
  /** Les salles d'une aile : 'passe' (2006-2026, réel) ou 'futur' (2026-2046, rapporté). */
  function sallesAile(data, aile) {
    return data.salles.filter(function (s) { return (s.aile || 'passe') === aile; });
  }
  function numeroSalle(data, s) { return String(data.salles.indexOf(s) + 1).padStart(2, '0'); }
  /** Sommaire de salles. Avec un passeport actif, affiche l'état du tampon à la place du nombre d'œuvres. */
  function listeSallesHTML(data, salles, voyage) {
    return '<ol class="index-salles">' + salles.map(function (s) {
      var n = oeuvresDe(data, s.id).length;
      var pose = voyage && voyage.actif && voyage.tampons[s.id];
      var etat = voyage && voyage.actif
        ? '<span class="compte tampon-etat' + (pose ? ' pose' : '') + '">' + (pose ? 'Tampon obtenu' : 'Tampon à obtenir') + '</span>'
        : '<span class="compte">' + pluriel(n, 'œuvre') + '</span>';
      return '<li data-room="' + esc(s.id) + '"><a href="' + lienSalle(s) + '">' +
        '<span class="num" aria-hidden="true">' + numeroSalle(data, s) + '</span>' +
        '<span><span class="nom">' + esc(s.nom) + '</span><span class="desc">' + esc(s.description) + '</span></span>' +
        etat + '</a></li>';
    }).join('') + '</ol>';
  }

  function mention(o) {
    if (o.id === OEUVRE_VOLEE && !chronosResolu()) return '<span class="mention manquante">Œuvre manquante</span>';
    return o.fiction
      ? '<span class="mention fiction">Fiction prospective</span>'
      : '<span class="mention">Archive documentée</span>';
  }

  function vitrineHTML(resolu, nomSalle, vientDeRevenir) {
    return '<figure class="vitrine' + (vientDeRevenir ? ' vient-de-revenir' : '') + '" data-etat="' + (resolu ? 'restauree' : 'absente') + '">' +
      '<div class="empreinte" aria-hidden="true"></div>' +
      '<figcaption>2007 · ' + esc(nomSalle) + ' · ' + (resolu ? 'Œuvre restaurée' : 'Œuvre manquante') + '</figcaption></figure>';
  }

  function entreeChrono(o, data, avecSalle) {
    var s = salleDe(data, o.salle);
    return '<li class="entree' + (o.fiction ? ' fiction' : '') + '" data-room="' + esc(o.salle) + '">' +
      '<span class="an">' + esc(o.annee) + '</span>' +
      '<div><h3><a href="' + lienOeuvre(o) + '">' + esc(o.titre) + '</a></h3>' +
      '<p>' + esc(o.resume) + '</p>' +
      '<p class="meta">' + (avecSalle && s ? esc(s.nom) + ' · ' : '') + mention(o) + '</p></div></li>';
  }

  function erreur(cible, message) {
    cible.innerHTML = '<div class="avis"><h2>Oups</h2><p>' + esc(message) + '</p>' +
      '<p><a href="' + ROOT + 'index.html">Retour à l\'accueil du musée</a></p></div>';
  }

  // ---------- En-tête et pied de page communs ----------
  function miseEnPage() {
    var courant = PAGE === 'escape' ? ' aria-current="page"' : '';
    var courantVoyage = PAGE === 'voyage' ? ' aria-current="page"' : '';
    var entete =
      '<a class="skip-link" href="#contenu">Aller au contenu</a>' +
      '<header class="site-header"><div class="wrap">' +
      '<a class="marque" href="' + ROOT + 'index.html?rejouer">Musée des réussites de l\'Humanité <span>2006 — 2046</span></a>' +
      '<nav class="site-nav" aria-label="Navigation principale"><ul>' +
      '<li><a href="' + ROOT + 'voyage.html"' + courantVoyage + '>Voyage</a></li>' +
      '<li><a href="' + ROOT + 'index.html#salles">Salles</a></li>' +
      '<li><a href="' + ROOT + 'index.html#frise">Frise</a></li>' +
      '<li><a href="' + ROOT + 'index.html#guide">Guide</a></li>' +
      '<li><a href="' + ROOT + 'escape/index.html"' + courant + '>Salle secrète</a></li>' +
      '</ul></nav></div></header>';
    document.body.insertAdjacentHTML('afterbegin', entete);

    // Partage : de simples liens, aucun script des réseaux sociaux.
    var url = location.origin + location.pathname + location.search;
    var texte = document.title + ' ' + url;
    var pied =
      '<footer class="site-footer"><div class="wrap">' +
      '<p><strong>Équipe Mandy Russell Lovers</strong> · Nuit de l\'Info 2026 · CESI La Rochelle</p>' +
      '<ul>' +
      '<li><a href="' + ROOT + 'mentions-legales.html">Mentions légales</a></li>' +
      '<li><a href="' + ROOT + 'confidentialite.html">Confidentialité</a></li>' +
      '</ul>' +
      '<ul aria-label="Partager cette page">' +
      '<li>Partager cette page :</li>' +
      '<li><a href="https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url) + '" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>' +
      '<li><a href="https://wa.me/?text=' + encodeURIComponent(texte) + '" target="_blank" rel="noopener noreferrer">WhatsApp</a></li>' +
      '<li><button type="button" class="lien-bouton" id="copier-lien">Copier le lien</button> <span id="copie-etat" role="status" class="petit"></span></li>' +
      '</ul>' +
      '<p class="petit">Code sous licence MIT · Textes sous licence CC BY-SA 4.0 · Police Barlow Condensed (SIL OFL 1.1), hébergée sur ce site.</p>' +
      '</div></footer>';
    document.body.insertAdjacentHTML('beforeend', pied);

    $('#copier-lien').addEventListener('click', function () {
      var etat = $('#copie-etat');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(
          function () { etat.textContent = 'Lien copié.'; },
          function () { etat.textContent = url; }
        );
      } else {
        etat.textContent = url;
      }
    });
  }

  // ---------- Accueil ----------
  function vitrineAccueil(data) {
    var bloc = $('#vitrine-bloc');
    if (!bloc) return;
    var resolu = chronosResolu();
    var s = salleDe(data, 'numerique');
    var nom = s ? s.nom : 'Les révolutions numériques';
    var texte = resolu
      ? '<p class="eyebrow">Vitrine 2007</p>' +
        '<h2>L\'œuvre a retrouvé sa vitrine</h2>' +
        '<p>Grâce à votre enquête, le smartphone de 2007 est revenu dans nos collections. Vous venez de changer le musée.</p>' +
        '<div class="actions"><a class="btn" href="oeuvre.html?id=' + OEUVRE_VOLEE + '">Revoir l\'œuvre</a>' +
        '<a class="btn ghost" href="escape/index.html">Rouvrir le dossier Chronos</a></div>'
      : '<p class="eyebrow">Vitrine 2007</p>' +
        '<h2>Une œuvre manque à l\'appel</h2>' +
        '<p>Le socle porte encore la découpe d\'un objet que tout le monde reconnaît. Quelqu\'un l\'a effacé de nos collections.</p>' +
        '<div class="actions"><a class="btn" href="escape/index.html">Ouvrir le dossier Chronos</a></div>';
    bloc.innerHTML = vitrineHTML(resolu, nom, false) + '<div class="vitrine-texte">' + texte + '</div>';
  }

  function sallesAccueil(data) {
    var v = lireVoyage();
    $('#index-salles').innerHTML =
      '<h3 class="aile-titre">Aile du passé prouvé <span>2006 — 2026 · archives documentées</span></h3>' +
      listeSallesHTML(data, sallesAile(data, 'passe'), v) +
      '<h3 class="aile-titre">Aile du futur rapporté <span>2026 — 2046 · ce que nous avons vu là-bas</span></h3>' +
      listeSallesHTML(data, sallesAile(data, 'futur'), v);
  }

  function accueil(data) {
    vitrineAccueil(data);
    sallesAccueil(data);

    var tri = data.oeuvres.slice().sort(function (a, b) { return a.annee - b.annee; });
    var pliPose = false;
    $('#chrono').innerHTML = tri.map(function (o) {
      var avant = '';
      if (o.fiction && !pliPose) {
        pliPose = true;
        avant = '<li class="pli"><strong>2026 — le pli</strong>' +
          'Avant cette ligne : des archives documentées. Après : ce que nous avons vu pendant notre voyage en 2046.</li>';
      }
      return avant + entreeChrono(o, data, true);
    }).join('');

    guide(data);
  }

  // ---------- Guide interactif (sans IA : recherche dans le catalogue) ----------
  function guide(data) {
    var dlg = $('#guide');
    if (!dlg || !dlg.showModal) return;
    var log = $('#guide-log');
    var form = $('#guide-form');
    var champ = $('#guide-q');
    var amorce = false;

    function bulle(qui, html) {
      var d = document.createElement('div');
      d.className = 'bulle ' + qui;
      d.innerHTML = html;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      return d;
    }

    function chercher(q) {
      var mots = sansAccent(q).split(/[^a-z0-9]+/).filter(function (m) { return m.length >= 3; });
      if (!mots.length) return [];
      return data.oeuvres.map(function (o) {
        var s = salleDe(data, o.salle);
        var fort = sansAccent([o.titre, (o.tags || []).join(' '), s ? s.nom : '', o.annee].join(' '));
        var faible = sansAccent([o.resume, o.description].join(' '));
        var score = 0;
        mots.forEach(function (m) {
          if (fort.indexOf(m) !== -1) score += 3;
          else if (faible.indexOf(m) !== -1) score += 1;
        });
        return { o: o, score: score };
      }).filter(function (r) { return r.score > 0; })
        .sort(function (a, b) { return b.score - a.score || a.o.annee - b.o.annee; })
        .slice(0, 5).map(function (r) { return r.o; });
    }

    function repondre(q) {
      bulle('visiteur', '<p>' + esc(q) + '</p>');
      var res = chercher(q);
      if (!res.length) {
        bulle('guide', '<p>Je n\'ai rien trouvé dans le catalogue pour « ' + esc(q) + ' ». ' +
          'Je ne connais que les œuvres exposées ici. Essayez un thème (espace, santé, climat), une année ou un mot d\'un titre.</p>');
        return;
      }
      bulle('guide', '<p>Voici ' + (res.length > 1 ? 'les ' + res.length + ' œuvres' : 'l\'œuvre') + ' que je vous conseille, dans l\'ordre :</p><ul>' +
        res.map(function (o) {
          return '<li><a href="' + lienOeuvre(o) + '">' + esc(o.titre) + '</a> (' + esc(o.annee) + ')' + (o.fiction ? ' — fiction prospective' : '') + '</li>';
        }).join('') + '</ul>');
    }

    function ouvrir() {
      if (!dlg.open) dlg.showModal();
      if (!amorce) {
        amorce = true;
        var deux = [data.salles[3], data.salles[4]].filter(Boolean);
        var b = bulle('guide', '<p>Bonjour ! Quelle salle vous tente ?</p><div class="choix">' +
          deux.map(function (s) { return '<button type="button" class="btn ghost small" data-q="' + esc(s.nom) + '">' + esc(s.nom) + '</button>'; }).join('') +
          '</div><p class="petit">Ou écrivez ce que vous aimez : un thème, une année, un mot.</p>');
        b.addEventListener('click', function (ev) {
          var q = ev.target.getAttribute && ev.target.getAttribute('data-q');
          if (q) repondre(q);
        });
      }
      champ.focus();
    }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var q = champ.value.trim();
      if (!q) return;
      champ.value = '';
      repondre(q);
    });
    $('#guide-fermer').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('close', function () {
      if (location.hash === '#guide') history.replaceState(null, '', location.pathname + location.search);
    });
    document.querySelectorAll('[data-ouvrir-guide]').forEach(function (b) { b.addEventListener('click', ouvrir); });
    window.addEventListener('hashchange', function () { if (location.hash === '#guide') ouvrir(); });
    if (location.hash === '#guide') ouvrir();
  }

  // ---------- Page de salle ----------
  function pageSalle(data) {
    var cible = $('#contenu');
    var s = salleDe(data, param('id'));
    if (!s) { erreur(cible, 'Cette salle n\'existe pas dans le musée.'); return; }
    var futur = s.aile === 'futur';
    var aile = sallesAile(data, futur ? 'futur' : 'passe');
    var suivante = aile[(aile.indexOf(s) + 1) % aile.length];
    var num = numeroSalle(data, s);
    var liste = oeuvresDe(data, s.id);
    // L'aile du futur a sa propre ambiance.
    if (futur) document.body.setAttribute('data-theme', 'futur'); else document.body.removeAttribute('data-theme');
    var nouveauTampon = tamponner(s.id);
    var voyage = lireVoyage();
    document.title = s.nom + ' · Musée des réussites de l\'Humanité';
    cible.setAttribute('data-room', s.id);
    cible.innerHTML =
      '<nav class="ariane wrap" aria-label="Fil d\'Ariane"><ol><li><a href="index.html">Accueil</a></li>' +
      '<li><a href="index.html#salles">Salles</a></li><li aria-current="page">' + esc(s.nom) + '</li></ol></nav>' +
      '<div class="wrap">' +
      '<header class="bandeau"><div><p class="eyebrow">' + (futur ? 'Aile du futur rapporté' : 'Aile du passé prouvé') + ' · Salle ' + num + ' · ' + pluriel(liste.length, 'œuvre') + '</p>' +
      '<h1>' + esc(s.nom) + '</h1><p class="intro">' + esc(s.description) + '</p></div>' +
      '<div class="motif" aria-hidden="true"><span class="millesime">' + num + '</span></div></header>' +
      (nouveauTampon ? '<p class="tampon-avis" role="status">Tampon ajouté à votre passeport : ' + esc(s.nom) + '. <a href="voyage.html">Voir mon passeport</a></p>' : '') +
      (liste.length
        ? '<ol class="chrono">' + liste.map(function (o) { return entreeChrono(o, data, false); }).join('') + '</ol>'
        : '<p class="intro" style="padding-top:var(--s6)">Cette salle est en cours d\'accrochage. Revenez bientôt.</p>') +
      '<p class="suite"><a href="index.html#salles">← Toutes les salles</a>' +
      '<a href="voyage.html">' + (voyage.actif ? 'Reprendre le voyage' : 'Faire le voyage guidé') + '</a>' +
      (suivante !== s ? '<a href="' + lienSalle(suivante) + '">Salle suivante : ' + esc(suivante.nom) + ' →</a>' : '') + '</p>' +
      '</div>';
  }

  // ---------- Fiche d'œuvre ----------
  function pageOeuvre(data) {
    var cible = $('#contenu');
    var o = data.oeuvres.filter(function (x) { return x.id === param('id'); })[0];
    if (!o) { erreur(cible, 'Cette œuvre n\'existe pas dans le catalogue.'); return; }
    var s = salleDe(data, o.salle);
    var freres = oeuvresDe(data, o.salle);
    var suivante = freres[freres.indexOf(o) + 1];
    var manquante = o.id === OEUVRE_VOLEE && !chronosResolu();
    document.title = o.titre + ' (' + o.annee + ') · Musée des réussites de l\'Humanité';
    cible.setAttribute('data-room', o.salle);
    if (s && s.aile === 'futur') document.body.setAttribute('data-theme', 'futur'); else document.body.removeAttribute('data-theme');

    var corps =
      (o.image
        ? '<figure><img src="' + esc(o.image) + '" alt="' + esc(o.alt_image || o.titre) + '"><figcaption>' + esc(o.credit_image || '') + '</figcaption></figure>'
        : '') +
      '<div class="fiche-corps"><p>' + esc(o.description) + '</p>' +
      ((o.tags || []).length ? '<ul class="tags" aria-label="Mots-clés">' + o.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>';

    var contenu = manquante
      ? '<div class="avis"><h2>Cette œuvre a disparu de nos collections</h2>' +
        '<p>Sa vitrine est vide. Les archives du musée gardent peut-être une trace de ce qui s\'est passé.</p>' +
        '<div class="actions"><a class="btn" href="escape/index.html">Ouvrir le dossier Chronos</a></div></div>' +
        '<details class="archive"><summary>Lire quand même la notice d\'archive, sans mener l\'enquête</summary>' + corps + '</details>'
      : corps;

    cible.innerHTML =
      '<nav class="ariane wrap" aria-label="Fil d\'Ariane"><ol><li><a href="index.html">Accueil</a></li>' +
      (s ? '<li><a href="' + lienSalle(s) + '">' + esc(s.nom) + '</a></li>' : '') +
      '<li aria-current="page">' + esc(o.titre) + '</li></ol></nav>' +
      '<article class="fiche wrap">' +
      '<header class="fiche-tete"><div><p class="eyebrow">' + (s ? esc(s.nom) : '') + '</p>' +
      '<h1>' + esc(o.titre) + '</h1><p>' + mention(o) + '</p></div>' +
      (o.id === OEUVRE_VOLEE
        ? vitrineHTML(!manquante, s ? s.nom : '', false)
        : '<div class="motif" aria-hidden="true"><span class="millesime">' + esc(o.annee) + '</span></div>') +
      '</header>' + contenu +
      '<p class="suite">' + (s ? '<a href="' + lienSalle(s) + '">← Retour à la salle</a>' : '') +
      (suivante ? '<a href="' + lienOeuvre(suivante) + '">Œuvre suivante : ' + esc(suivante.titre) + ' →</a>' : '') + '</p>' +
      '</article>';
  }

  // ---------- Démarrage ----------
  miseEnPage();

  var rendus = { accueil: accueil, salle: pageSalle, oeuvre: pageOeuvre };
  if (rendus[PAGE]) {
    charger().then(function (data) {
      rendus[PAGE](data);
      // Retour arrière du navigateur : on relit la progression de l'enquête.
      window.addEventListener('pageshow', function (ev) {
        if (!ev.persisted) return;
        if (PAGE === 'accueil') { vitrineAccueil(data); sallesAccueil(data); } else rendus[PAGE](data);
      });
    }).catch(function () {
      var c = $('#contenu');
      if (c && PAGE !== 'accueil') erreur(c, 'Impossible de charger le catalogue du musée.');
      var i = $('#index-salles');
      if (i) i.innerHTML = '<p class="petit">Impossible de charger le catalogue. Ouvrez le site avec un serveur web (voir README).</p>';
    });
  }

  // Outils réutilisables par les autres scripts (escape, copilote, vigile…)
  window.Musee = {
    ROOT: ROOT, esc: esc, charger: charger, chronosResolu: chronosResolu, vitrineHTML: vitrineHTML,
    salleDe: salleDe, oeuvresDe: oeuvresDe, sallesAile: sallesAile, listeSallesHTML: listeSallesHTML,
    voyage: { lire: lireVoyage, ecrire: ecrireVoyage, effacer: effacerVoyage, tamponner: tamponner }
  };

  // Petit mot pour les curieux qui ouvrent la console.
  if (window.console && console.info) {
    console.info('%cBienvenue, voyageur. Le musée a des secrets : tous ne sont pas dans les vitrines.', 'font: 600 14px system-ui; color: #22458a');
  }
})();
