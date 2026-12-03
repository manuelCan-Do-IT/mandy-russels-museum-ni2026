/*
 * Cyber Escape Challenge — « Dossier Chronos »
 * Musée des réussites de l'Humanité 2006-2046 · Nuit de l'Info 2026
 *
 * Les réponses ne sont PAS écrites en clair dans ce fichier : on stocke
 * seulement leur empreinte SHA-256 (avec le préfixe "chronos:").
 * Pour changer une réponse : calculer sha256("chronos:" + REPONSE_NORMALISEE).
 * Normalisation : majuscules, sans accents, sans espaces.
 *
 * La progression est enregistrée dans le navigateur sous la clé STORAGE_KEY.
 * L'accueil du musée (assets/js/museum.js) lit cette même clé pour savoir
 * si la vitrine de 2007 doit être vide ou pleine : ne pas la renommer.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'chronos-progression-v1';
  var FLAG = 'NDI{CHR0N0S_M3M01R3_R3ST4UR33}';

  var STEPS = [
    {
      nom: 'porte',
      titre: 'Épreuve 1 — La porte des archives',
      categorie: 'Web Security',
      recit:
        '<p>La porte blindée des réserves affiche : <em>« Code de secours requis »</em>. ' +
        'ROLLBACK a changé tous les codes… mais les techniciens du musée ont une mauvaise habitude : ' +
        'ils laissent des notes <strong>là où les visiteurs ne regardent jamais</strong>.</p>',
      artefact:
        '<div class="door" aria-hidden="true"><div class="door-frame"><span class="door-inside">ARCHIVES</span>' +
        '<div class="door-panel"><span class="door-led"></span><span class="door-text">RÉSERVES · NIVEAU −1</span>' +
        '<span class="door-wheel"></span></div></div></div>' +
        '<p class="outil"><button type="button" class="btn ghost small" id="voir-source">Consulter le code source de cette page</button></p>' +
        '<pre class="source" id="source" hidden tabindex="0" aria-label="Code source de la page"></pre>',
      label: 'Code de secours de la porte',
      placeholder: 'Ex. : CODE',
      hash: '509b4ea4a249fa0122abfbc1810896e8c42fc58e53f81ed359a3251410fa67c0',
      indices: [
        'Les visiteurs regardent la page. Les hackers regardent son <strong>code source</strong> (clic droit → « Afficher le code source », Ctrl+U, ou le bouton sous la porte).',
        'La note du technicien parle d\'un fichier que les <strong>robots des moteurs de recherche</strong> lisent en premier, à la racine du site.',
        'Ouvrez le fichier <a href="../robots.txt" target="_blank" rel="noopener">robots.txt</a> du musée.'
      ],
      succes: 'Clac. La porte pivote sur ses gonds.',
      delai: 1700
    },
    {
      nom: 'plaque',
      titre: 'Épreuve 2 — La plaque vandalisée',
      categorie: 'Cryptographie',
      recit:
        '<p>Dans les réserves, le cartel de l\'œuvre volée a été recouvert d\'un message illisible. ' +
        'ROLLBACK a utilisé le plus vieux chiffrement du monde, celui d\'un empereur romain. ' +
        'Et il signe toujours ses messages avec <strong>le dernier chiffre de l\'année</strong> de l\'œuvre qu\'il vandalise.</p>',
      artefact:
        '<figure class="plaque">' +
        '<figcaption><span class="plaque-num">Œuvre n° 2007</span>Le smartphone tactile grand public — <strong>2007</strong></figcaption>' +
        '<p class="cipher" id="cipher">SL JVKL KB JVMMYL KLZ HYJOPCLZ LZA SBTPLYL</p>' +
        '<p class="sign">— R.</p></figure>',
      label: 'Mot caché à la fin du message déchiffré',
      placeholder: 'Le dernier mot du message',
      hash: '4613ea5631735c410827c9a8ba733504fe4bc1932ec6878786efb840e567520c',
      indices: [
        'L\'empereur, c\'est Jules César. Le <strong>chiffre de César</strong> décale chaque lettre d\'un nombre fixe de positions dans l\'alphabet.',
        'L\'œuvre date de 2007 : le décalage est <strong>7</strong>. Pour déchiffrer, reculez chaque lettre de 7 (H → A, S → L, Z → S…).',
        'Le message commence par « LE CODE DU COFFRE DES ARCHIVES EST… ». La réponse est le dernier mot.'
      ],
      succes: 'La plaque redevient lisible. Le coffre contient le journal des connexions du musée.',
      delai: 2400
    },
    {
      nom: 'journal',
      titre: 'Épreuve 3 — Le journal des connexions',
      categorie: 'Digital Forensics · Network',
      recit:
        '<p>Le coffre contenait le <strong>journal des connexions</strong> du serveur du musée pendant la nuit du vol. ' +
        'Chaque ligne est une action sur le site : qui (adresse IP), quand, quoi. ' +
        'Une seule adresse a <strong>supprimé l\'œuvre</strong>. Trouvez-la pour remonter jusqu\'à ROLLBACK.</p>',
      artefact: '<div class="log-wrap"><div class="log-head"><span>acces-musee.log</span>' +
        '<a href="acces-musee.log" download>Télécharger le fichier</a></div>' +
        '<pre class="log" id="log" tabindex="0" aria-label="Journal des connexions du musée">Chargement du journal…</pre></div>',
      label: 'Adresse IP du pirate',
      placeholder: 'Ex. : 192.0.2.1',
      hash: 'addb3e0f64fa21453a05b6f5dbd0fb621bb7adccf45f92886151795c485aab46',
      indices: [
        'Un vol laisse des traces. Cherchez une action qui <strong>supprime</strong> : la méthode <code>DELETE</code>.',
        'Il y a deux suppressions cette nuit-là. Une seule concerne une <strong>œuvre</strong> (<code>/admin/oeuvres/…</code>). Remarquez aussi les 6 tentatives de connexion ratées en 3 secondes : ce n\'est pas un humain.',
        'Regardez qui a fait <code>DELETE /admin/oeuvres/2007-smartphone</code> à 03:14:59. Attention aux adresses qui se ressemblent !'
      ],
      succes: 'Adresse confirmée. Toutes ses traces s\'allument dans le journal.',
      delai: 2200
    }
  ];

  var TAUNTS = [
    'ROLLBACK : « Raté. Même mon grille-pain de 2046 aurait trouvé. »',
    'ROLLBACK : « Non. Continue comme ça, j\'ai tout mon temps. »',
    'ROLLBACK : « Accès refusé. C\'est mignon d\'essayer. »',
    'ROLLBACK : « Toujours pas. Tu veux un indice ? Ah non, c\'est vrai, je suis le méchant. »'
  ];

  // ---------- État ----------
  function freshState() {
    return { step: 0, hints: [0, 0, 0], start: Date.now(), end: null, tries: 0 };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (s && typeof s.step === 'number') return s;
    } catch (e) { /* stockage indisponible */ }
    return freshState();
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }
  var state = load();

  // ---------- Outils ----------
  function normalize(txt) {
    return String(txt)
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toUpperCase()
      .replace(/\s+/g, '');
  }
  function check(answer, hash) {
    var h = sha256('chronos:' + normalize(answer));
    return h !== null && h === hash;
  }
  function fmtTime(ms) {
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60);
    return String(m).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  }
  function totalHints() {
    return state.hints.reduce(function (a, b) { return a + b; }, 0);
  }
  function $(sel) { return document.querySelector(sel); }

  // ---------- Affichage ----------
  var stage = $('#stage');

  function renderLocks() {
    document.querySelectorAll('#locks li').forEach(function (li, i) {
      var done = i < state.step, current = i === state.step;
      li.classList.toggle('done', done);
      li.classList.toggle('current', current);
      li.querySelector('.etat').textContent = done ? '— OK' : (current ? '— en cours' : '— à venir');
    });
    $('#hints-count').textContent = totalHints();
    var fini = state.step >= STEPS.length;
    var etat = $('#etat-oeuvre');
    etat.textContent = fini ? 'Restaurée' : 'Disparue';
    etat.classList.toggle('alerte', !fini);
  }

  function renderStep() {
    renderLocks();
    if (state.step >= STEPS.length) { renderVictory(false); return; }
    $('#victory').hidden = true;

    var s = STEPS[state.step];
    var n = state.step;
    var shownHints = s.indices.slice(0, state.hints[n]).map(function (h, i) {
      return '<li><strong>Indice ' + (i + 1) + ' :</strong> ' + h + '</li>';
    }).join('');

    stage.innerHTML =
      '<article class="step" data-epreuve="' + s.nom + '" aria-labelledby="step-title">' +
      '<p class="eyebrow">' + s.categorie + ' · Épreuve ' + (n + 1) + ' sur ' + STEPS.length + '</p>' +
      '<h2 id="step-title" tabindex="-1">' + s.titre + '</h2>' +
      '<div class="recit">' + s.recit + '</div>' +
      '<div class="artefact">' + s.artefact + '</div>' +
      '<form class="answer" id="answer-form" autocomplete="off">' +
      '<label for="answer">' + s.label + '</label>' +
      '<div class="row"><input class="champ" id="answer" name="answer" type="text" required placeholder="' + s.placeholder + '" spellcheck="false" autocapitalize="characters">' +
      '<button class="btn" type="submit">Valider</button></div>' +
      '<p class="feedback" id="feedback" role="status"></p>' +
      '</form>' +
      '<div class="hints">' +
      '<ul class="hint-list">' + shownHints + '</ul>' +
      (state.hints[n] < s.indices.length
        ? '<button class="btn ghost small" type="button" id="hint-btn">Demander un indice (' + (state.hints[n] + 1) + '/' + s.indices.length + ')</button>'
        : '<p class="petit">Plus d\'indice disponible pour cette épreuve.</p>') +
      '</div></article>';

    if (s.nom === 'journal') loadLog();
    if (s.nom === 'porte') $('#voir-source').addEventListener('click', showSource);

    $('#answer-form').addEventListener('submit', onSubmit);
    var hb = $('#hint-btn');
    if (hb) hb.addEventListener('click', onHint);
  }

  /* Sur téléphone, « Afficher le code source » n'existe pas : ce bouton le remplace.
     On relit le vrai fichier de la page, la note du technicien n'est pas recopiée ici. */
  function showSource() {
    var pre = $('#source');
    pre.hidden = false;
    pre.textContent = 'Lecture du code source…';
    fetch(location.pathname.replace(/[^/]*$/, '') + 'index.html')
      .then(function (r) { if (!r.ok) throw new Error(); return r.text(); })
      .then(function (txt) { pre.textContent = txt; pre.focus(); })
      .catch(function () { pre.textContent = 'Lecture impossible ici. Utilisez Ctrl+U ou « Afficher le code source » dans le menu du navigateur.'; });
  }

  function loadLog() {
    var pre = $('#log');
    fetch('acces-musee.log')
      .then(function (r) { if (!r.ok) throw new Error(); return r.text(); })
      .then(function (txt) {
        pre.textContent = '';
        txt.split('\n').forEach(function (ligne) {
          if (!ligne) return;
          var span = document.createElement('span');
          span.className = 'ligne';
          span.textContent = ligne + '\n';
          pre.appendChild(span);
        });
      })
      .catch(function () {
        pre.textContent = 'Impossible d\'afficher le journal ici (ouvrez le site via un serveur web). ' +
          'Utilisez le lien « Télécharger le fichier ».';
      });
  }

  /* Effets de réussite. Ils sont calculés à partir de la réponse du joueur :
     rien dans ce fichier ne révèle la solution. */
  function relirePlaque(reponse) {
    var el = $('#cipher');
    if (!el) return;
    var dernier = el.textContent.trim().split(' ').pop();
    var decalage = (dernier.charCodeAt(0) - normalize(reponse).charCodeAt(0) + 26) % 26;
    el.textContent = el.textContent.replace(/[A-Z]/g, function (c) {
      return String.fromCharCode((c.charCodeAt(0) - 65 - decalage + 26) % 26 + 65);
    });
    el.classList.add('relue');
  }
  function tracer(reponse) {
    var ip = normalize(reponse) + ' ';
    var premiere = null;
    document.querySelectorAll('#log .ligne').forEach(function (l) {
      if (l.textContent.indexOf(ip) === 0) { l.classList.add('trace'); premiere = premiere || l; }
    });
    if (premiere) $('#log').scrollTop = Math.max(0, premiere.offsetTop - $('#log').offsetTop - 40);
  }

  function onSubmit(ev) {
    ev.preventDefault();
    var input = $('#answer');
    var fb = $('#feedback');
    var s = STEPS[state.step];
    state.tries++;
    if (check(input.value, s.hash)) {
      fb.className = 'feedback ok';
      fb.textContent = '✔ ' + s.succes;
      stage.querySelector('.step').classList.add('solved');
      if (s.nom === 'plaque') relirePlaque(input.value);
      if (s.nom === 'journal') tracer(input.value);
      input.disabled = true;
      stage.querySelector('button[type="submit"]').disabled = true;
      state.step++;
      var gagne = state.step >= STEPS.length;
      if (gagne) state.end = Date.now();
      save();
      setTimeout(function () {
        if (gagne) { renderLocks(); renderVictory(true); }
        else { renderStep(); $('#step-title').focus(); }
      }, s.delai);
    } else {
      fb.className = 'feedback ko';
      fb.textContent = '✘ ' + TAUNTS[state.tries % TAUNTS.length];
      input.classList.remove('shake');
      void input.offsetWidth; // relance l'animation
      input.classList.add('shake');
      input.select();
      save();
    }
  }

  function onHint() {
    var n = state.step;
    if (state.hints[n] < STEPS[n].indices.length) state.hints[n]++;
    save();
    var val = $('#answer') ? $('#answer').value : '';
    var sourceOuverte = $('#source') && !$('#source').hidden;
    renderStep();
    if (val) $('#answer').value = val;
    if (sourceOuverte) showSource();
    var last = stage.querySelector('.hint-list li:last-child');
    if (last) { last.setAttribute('tabindex', '-1'); last.focus(); }
  }

  /* vientDeGagner = vrai seulement à l'instant de la victoire : l'animation de
     restitution ne se rejoue pas quand on recharge la page. */
  function renderVictory(vientDeGagner) {
    stage.innerHTML = '';
    var v = $('#victory');
    v.hidden = false;
    $('#vitrine-victoire').classList.toggle('vient-de-revenir', !!vientDeGagner);
    $('#flag').textContent = FLAG;
    var duree = (state.end || Date.now()) - state.start;
    var h = totalHints();
    $('#score').textContent = 'Enquête bouclée en ' + fmtTime(duree) + ' avec ' + h + ' indice' + (h > 1 ? 's' : '') + '.' +
      (h === 0 ? ' Sans aucun indice : niveau hacker éthique confirmé.' : '');
    if (vientDeGagner) v.focus();
  }

  function tick() {
    var end = state.end || Date.now();
    $('#timer').textContent = fmtTime(end - state.start);
  }

  $('#restart').addEventListener('click', function () {
    state = freshState();
    save();
    renderStep();
    $('#step-title').focus();
  });

  renderStep();
  tick();
  setInterval(tick, 1000);
})();
