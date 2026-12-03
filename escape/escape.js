/*
 * Cyber Escape Challenge — « Opération Chronos »
 * Musée des réussites de l'humanité 2006-2046 · Nuit de l'Info 2026
 *
 * Les réponses ne sont PAS écrites en clair dans ce fichier : on stocke
 * seulement leur empreinte SHA-256 (avec le préfixe "chronos:").
 * Pour changer une réponse : calculer sha256("chronos:" + REPONSE_NORMALISEE).
 * Normalisation : majuscules, sans accents, sans espaces.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'chronos-progression-v1';
  var FLAG = 'NDI{CHR0N0S_M3M01R3_R3ST4UR33}';

  var STEPS = [
    {
      titre: 'Énigme 1 — La porte des archives',
      categorie: 'Web Security',
      recit:
        '<p>La porte blindée des archives du musée affiche : <em>« Code de secours requis »</em>. ' +
        'ROLLBACK a changé tous les codes… mais les techniciens du musée ont une mauvaise habitude : ' +
        'ils laissent des notes <strong>là où les visiteurs ne regardent jamais</strong>.</p>',
      artefact:
        '<div class="door" aria-hidden="true"><div class="door-panel"><span class="door-led"></span>' +
        '<span class="door-text">ARCHIVES · NIVEAU −1</span><span class="door-wheel"></span></div></div>',
      label: 'Code de secours de la porte',
      placeholder: 'Ex. : CODE',
      hash: '509b4ea4a249fa0122abfbc1810896e8c42fc58e53f81ed359a3251410fa67c0',
      indices: [
        'Les visiteurs regardent la page. Les hackers regardent son <strong>code source</strong> (clic droit → « Afficher le code source », ou Ctrl+U).',
        'La note du technicien parle d\'un fichier que les <strong>robots des moteurs de recherche</strong> lisent en premier, à la racine du site.',
        'Ouvrez le fichier <a href="../robots.txt" target="_blank" rel="noopener">robots.txt</a> du musée.'
      ],
      succes: 'Clac ! La porte s\'ouvre dans un nuage de poussière numérique.'
    },
    {
      titre: 'Énigme 2 — La plaque vandalisée',
      categorie: 'Cryptographie',
      recit:
        '<p>Dans les archives, la plaque de l\'œuvre volée a été recouverte d\'un message illisible. ' +
        'ROLLBACK a utilisé le plus vieux chiffrement du monde, celui d\'un empereur romain. ' +
        'Et il signe toujours ses messages avec <strong>le dernier chiffre de l\'année</strong> de l\'œuvre qu\'il vandalise.</p>',
      artefact:
        '<figure class="plaque">' +
        '<figcaption><span class="plaque-num">Œuvre n° 2007</span>Le smartphone tactile grand public — <strong>2007</strong></figcaption>' +
        '<p class="cipher" lang="zxx">SL JVKL KB JVMMYL KLZ HYJOPCLZ LZA SBTPLYL</p>' +
        '<p class="sign">— R.</p></figure>',
      label: 'Mot caché dans le message déchiffré',
      placeholder: 'Le dernier mot du message',
      hash: '4613ea5631735c410827c9a8ba733504fe4bc1932ec6878786efb840e567520c',
      indices: [
        'L\'empereur, c\'est Jules César. Le <strong>chiffre de César</strong> décale chaque lettre d\'un nombre fixe de positions dans l\'alphabet.',
        'L\'œuvre date de 2007 : le décalage est <strong>7</strong>. Pour déchiffrer, reculez chaque lettre de 7 (H → A, S → L, Z → S…).',
        'Le message commence par « LE CODE DU COFFRE DES ARCHIVES EST… ». La réponse est le dernier mot.'
      ],
      succes: 'Le coffre des archives s\'ouvre. Il contient… le journal des connexions du musée.'
    },
    {
      titre: 'Énigme 3 — Le journal des connexions',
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
      succes: 'Adresse confirmée. Traçage en cours…'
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
    var items = document.querySelectorAll('#locks li');
    items.forEach(function (li, i) {
      li.classList.toggle('done', i < state.step);
      li.classList.toggle('current', i === state.step);
      li.querySelector('.lock-ico').textContent = i < state.step ? '🔓' : '🔒';
    });
    $('#hints-count').textContent = totalHints();
  }

  function renderStep() {
    renderLocks();
    if (state.step >= STEPS.length) { renderVictory(); return; }
    $('#victory').hidden = true;

    var s = STEPS[state.step];
    var n = state.step;
    var shownHints = s.indices.slice(0, state.hints[n]).map(function (h, i) {
      return '<li><strong>Indice ' + (i + 1) + ' :</strong> ' + h + '</li>';
    }).join('');

    stage.innerHTML =
      '<article class="step" aria-labelledby="step-title">' +
      '<p class="cat">' + s.categorie + ' · Étape ' + (n + 1) + '/' + STEPS.length + '</p>' +
      '<h2 id="step-title" tabindex="-1">' + s.titre + '</h2>' +
      '<div class="recit">' + s.recit + '</div>' +
      '<div class="artefact">' + s.artefact + '</div>' +
      '<form class="answer" id="answer-form" autocomplete="off">' +
      '<label for="answer">' + s.label + '</label>' +
      '<div class="row"><input id="answer" name="answer" type="text" required placeholder="' + s.placeholder + '" spellcheck="false">' +
      '<button class="btn" type="submit">Valider</button></div>' +
      '<p class="feedback" id="feedback" role="status" aria-live="polite"></p>' +
      '</form>' +
      '<div class="hints">' +
      '<ul class="hint-list">' + shownHints + '</ul>' +
      (state.hints[n] < s.indices.length
        ? '<button class="btn ghost small" type="button" id="hint-btn">Demander un indice (' + (state.hints[n] + 1) + '/' + s.indices.length + ')</button>'
        : '<p class="small">Plus d\'indice disponible pour cette énigme.</p>') +
      '</div></article>';

    if (n === 2) loadLog();

    $('#answer-form').addEventListener('submit', onSubmit);
    var hb = $('#hint-btn');
    if (hb) hb.addEventListener('click', onHint);
  }

  function loadLog() {
    var pre = $('#log');
    fetch('acces-musee.log')
      .then(function (r) { if (!r.ok) throw new Error(); return r.text(); })
      .then(function (txt) {
        pre.textContent = txt;
      })
      .catch(function () {
        pre.textContent = 'Impossible d\'afficher le journal ici (ouvrez le site via un serveur web). ' +
          'Utilisez le lien « Télécharger le fichier ».';
      });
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
      state.step++;
      if (state.step >= STEPS.length) state.end = Date.now();
      save();
      setTimeout(function () {
        renderStep();
        var t = state.step >= STEPS.length ? $('#victory') : $('#step-title');
        if (t) t.focus();
      }, 1400);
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
    renderStep();
    if (val) $('#answer').value = val;
    var last = stage.querySelector('.hint-list li:last-child');
    if (last) { last.setAttribute('tabindex', '-1'); last.focus(); }
  }

  function renderVictory() {
    stage.innerHTML = '';
    var v = $('#victory');
    v.hidden = false;
    $('#flag').textContent = FLAG;
    var duree = (state.end || Date.now()) - state.start;
    var h = totalHints();
    $('#score').textContent = 'Mission accomplie en ' + fmtTime(duree) + ' avec ' + h + ' indice' + (h > 1 ? 's' : '') + '.' +
      (h === 0 ? ' Sans aucun indice : niveau hacker éthique confirmé !' : '');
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
