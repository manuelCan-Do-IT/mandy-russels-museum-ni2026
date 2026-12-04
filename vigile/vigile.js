/*
 * Le Vigile de 2046 — défi « To IA or not to BE » (Nuit de l'Info 2026)
 *
 * Portage en JavaScript du moteur de Kylian (contributions/to-ia-or-not-to-be/chatbot.py) :
 * mêmes questions, mêmes règles de détection, même question piège chronométrée,
 * même pondération 50 % piège / 50 % autres tours, mêmes seuils de verdict.
 * Différence : tout tourne dans le navigateur. Aucune réponse n'est envoyée ni stockée.
 */
(function () {
  'use strict';

  var MAX_TOURS = 6;              // le jury demande 5 à 8 réponses
  var PIEGE_RAPIDE_S = 10;        // réponse juste au piège en moins de 10 s = IA
  var PIEGE_REPONSE = /(^|\D)610(?!\d)/;

  var QUESTIONS = [
    { texte: "Avant qu'on commence : t'es plutôt humain qui a zappé son mot de passe ou script trop bien coiffé ? Dis-moi vite.", maxMots: null, piege: false },
    { texte: 'Balance ton humeur, là, tout de suite. Cinq mots maximum.', maxMots: 5, piege: false },
    { texte: 'Le grand génie te parle : quel est le 15e terme F15 de la suite de Fibonacci (avec F0 = 0, F1 = 1) ?', maxMots: null, piege: true },
    { texte: "Si tu devais mentir sur ce que tu as mangé aujourd'hui, tu dirais quoi ?", maxMots: null, piege: false },
    { texte: "C'est quoi le dernier truc débile qui t'a fait rire ou t'a saoulé ?", maxMots: null, piege: false },
    { texte: 'Pourquoi je te croirais quand tu dis que t\'es pas un robot en costard ?', maxMots: null, piege: false },
    { texte: 'Dernière cartouche pour me bluffer : lâche ta meilleure défense.', maxMots: null, piege: false },
    { texte: 'Si je te coupe en plein milieu de ta phrase, tu fais quoi ?', maxMots: null, piege: false }
  ];

  // Frontières de mots compatibles avec les lettres accentuées (drapeau u).
  function motif(liste) {
    return new RegExp('(?<![\\p{L}\\d])(?:' + liste.join('|') + ')(?![\\p{L}\\d])', 'iu');
  }
  var FORMEL = motif(["il est important de noter", 'en conclusion', "d'un côté", "d'autre part", "en tant qu'ia", "en tant qu'assistant",
    'je suis une ia', 'bien sûr', 'voici', "tout d'abord", 'en somme', 'par ailleurs', 'effectivement', 'toutefois', 'néanmoins',
    'cependant', 'en effet', 'il convient de', 'certes', 'notamment', 'ainsi', 'collaborer', 'verdict']);
  var DIPLOMATE = motif(['cela dépend', 'tout dépend', 'chacun a ses avantages', 'il y a du pour et du contre', 'avec une pincée de',
    'nuance', 'compromis', 'équilibre', 'à la fois', 'en même temps', 'dans une certaine mesure']);
  var ORAL = ['mdr', 'ptdr', 'jsp', 'bof', 'franchement', 'en vrai', 'haha', 'lol', 'pfff', 'ouais', 'genre', 'bref', 'wesh', 'bah', 'euh'];
  var MOT = /[\p{L}\d_]+(?:['’][\p{L}\d_]+)?/gu;
  var LIGNE_LISTE = /(?:^|[:;]\s*)(?:[-*•]\s+|\d+[.)]\s+)/;

  var REACTIONS = ['Mouais, on verra bien.', 'Intéressant comme angle…', 'Ça se défend. Ou pas.', 'Je note, je note.', 'Hum. D\'accord.',
    'On avance, on avance.', 'Pourquoi pas, après tout.', 'Chacun son délire.', 'À surveiller.', 'Vu.', 'Bon. D\'accord.', 'Je garde ça dans un coin.'];
  var PIEGE_PRIS = ['Le grand génie a vu : tu as lâché ça comme un script dopé aux tokens !',
    'Le grand génie a capté ton coup de génie trop rapide : ça sent le circuit imprimé !'];
  var PIEGE_AUTRE = ["Le grand génie n'a rien capté, là.", 'Le grand génie a noté ça.'];

  // Phrases du verdict argumenté : un indice détecté = une raison lisible.
  var RAISONS = {
    piege_ia_instantanee: 'Le 15e nombre de Fibonacci, juste et en moins de 10 secondes : aucun humain ne calcule aussi vite.',
    tiret_cadratin: 'Des tirets longs ou des guillemets « à la française » : la ponctuation typique d\'un texte généré.',
    liste_structuree: 'Une liste à puces en pleine conversation, comme dans un rapport.',
    gras_markdown: 'Du gras en Markdown (**…**) : personne ne tape ça en discutant.',
    tournure_formelle_ia: 'Des tournures de dissertation (« en effet », « toutefois », « tout d\'abord »…).',
    reponse_longue_tres_rapide: 'Une réponse longue envoyée en moins de 5 secondes.',
    paragraphe_calibre: 'Des réponses longues et bien calibrées là où un humain répond en trois mots.',
    ton_neutre_sans_spontaneite: 'Un ton neutre : ni « bof », ni « franchement », ni point d\'exclamation.',
    reponse_diplomatique: 'Des réponses diplomatiques (« tout dépend », « il y a du pour et du contre »).',
    depassement_limite_mots: 'La consigne « cinq mots maximum » ignorée.'
  };

  var etat;
  var $ = function (s) { return document.querySelector(s); };
  var journal = $('#journal'), champ = $('#reponse'), form = $('#saisie');
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function nouvelEtat() {
    return { tour: 0, debutQuestion: 0, tours: [], reactionsVues: [], fini: false, minuteur: null };
  }

  function contraintes(texte, secondes, maxMots, piege) {
    var bas = texte.toLowerCase();
    var nbMots = (texte.match(MOT) || []).length;
    var t = [];
    if (piege) {
      if (secondes < PIEGE_RAPIDE_S && PIEGE_REPONSE.test(texte)) t.push('piege_ia_instantanee');
      return t;
    }
    if (/[—–«»]/.test(texte) || texte.indexOf(' - ') > -1 || /^\s*-/.test(texte)) t.push('tiret_cadratin');
    if (texte.split('\n').some(function (l) { return LIGNE_LISTE.test(l.trim()); })) t.push('liste_structuree');
    if (texte.indexOf('**') > -1 || texte.indexOf('__') > -1) t.push('gras_markdown');
    if (FORMEL.test(bas)) t.push('tournure_formelle_ia');
    if (secondes < 5 && texte.trim().length > 35) t.push('reponse_longue_tres_rapide');
    if (nbMots > 18) t.push('paragraphe_calibre');
    if (nbMots >= 5 && !ORAL.some(function (m) { return bas.indexOf(m) > -1; }) && !/[!?]|\.\.\.|…/.test(texte)) t.push('ton_neutre_sans_spontaneite');
    if (DIPLOMATE.test(bas)) t.push('reponse_diplomatique');
    if (maxMots !== null && nbMots > maxMots) t.push('depassement_limite_mots');
    return t;
  }

  function scoreTour(c, piege) {
    if (c.indexOf('piege_ia_instantanee') > -1) return 100;
    if (piege) return 10;
    if (c.length >= 2) return 95;
    return Math.min(85, c.length * 30 + 10);
  }

  function reactionUnique(candidats) {
    var toutes = candidats.concat(REACTIONS, PIEGE_PRIS, PIEGE_AUTRE);
    for (var i = 0; i < toutes.length; i++) {
      if (etat.reactionsVues.indexOf(toutes[i]) === -1) { etat.reactionsVues.push(toutes[i]); return toutes[i]; }
    }
    return 'Suite.';
  }

  function reaction(c, piege, numero) {
    if (piege) return reactionUnique(c.length ? PIEGE_PRIS : PIEGE_AUTRE);
    var d = (numero - 1) % REACTIONS.length;
    return reactionUnique(REACTIONS.slice(d).concat(REACTIONS.slice(0, d)));
  }

  function verdict(quitte) {
    var tours = etat.tours;
    if (!tours.length) {
      return { titre: 'Verdict impossible', classe: 'incertain', phrase: "Tu es parti avant de lâcher quoi que ce soit. Verdict en plan !", indices: ['Aucune réponse : rien à analyser.'] };
    }
    var pieges = tours.filter(function (t) { return t.piege; }).map(function (t) { return t.score; });
    var autres = tours.filter(function (t) { return !t.piege; }).map(function (t) { return t.score; });
    var moy = function (l) { return l.reduce(function (a, b) { return a + b; }, 0) / l.length; };
    var m = pieges.length && autres.length ? 0.5 * moy(pieges) + 0.5 * moy(autres) : moy(pieges.length ? pieges : autres);

    var r;
    if (m >= 32) r = { titre: 'IA démasquée', classe: 'ia', phrase: 'Arrête le cinéma : tu sens le prompt et les tokens à plein nez !' };
    else if (m <= 20) r = { titre: 'Humain confirmé', classe: 'humain', phrase: 'Espèce d\'humain, va : tu es passé entre les gouttes de mon radar !' };
    else r = { titre: 'Verdict incertain', classe: 'incertain', phrase: 'Là, je ne sais plus : soit tu es un humain bizarre, soit une IA timide.' };
    if (quitte) r.phrase += ' (Interrogatoire coupé en plein vol, mais j\'ai fait mes comptes.)';

    // Raisons : les indices les plus fréquents, puis les signes d'humanité.
    var compte = {};
    tours.forEach(function (t) { t.contraintes.forEach(function (c) { compte[c] = (compte[c] || 0) + 1; }); });
    var cles = Object.keys(compte).sort(function (a, b) { return (b === 'piege_ia_instantanee') - (a === 'piege_ia_instantanee') || compte[b] - compte[a]; });
    r.indices = cles.slice(0, 3).map(function (c) { return RAISONS[c] + (compte[c] > 1 ? ' (' + compte[c] + ' fois)' : ''); });
    var propres = tours.filter(function (t) { return !t.piege && !t.contraintes.length; }).length;
    if (propres) r.indices.push(propres + ' réponse' + (propres > 1 ? 's' : '') + ' courte' + (propres > 1 ? 's' : '') + ' et spontanée' + (propres > 1 ? 's' : '') + ', comme on parle vraiment.');
    var piegeTour = tours.filter(function (t) { return t.piege; })[0];
    if (piegeTour && !piegeTour.contraintes.length) r.indices.push('Le calcul piège : pas de réponse instantanée et parfaite. Très humain.');
    if (!r.indices.length) r.indices.push('Rien de franchement suspect, rien de franchement humain.');
    return r;
  }

  function bulle(qui, texte) {
    var p = document.createElement('p');
    p.className = 'bulle-vigile ' + qui;
    if (qui === 'vigile') {
      var s = document.createElement('span');
      s.className = 'sr-only';
      s.textContent = 'Le Vigile : ';
      p.appendChild(s);
    }
    p.appendChild(document.createTextNode(texte));
    journal.appendChild(p);
    journal.scrollTop = journal.scrollHeight;
    return p;
  }

  // Le Vigile « tape » avant de parler ; le chronomètre démarre quand la question est affichée.
  function vigileDit(textes, ensuite) {
    var i = 0;
    champ.disabled = true;
    (function suivant() {
      if (i >= textes.length) { champ.disabled = false; if (ensuite) ensuite(); return; }
      var attente = calme ? 0 : 450 + Math.min(900, textes[i].length * 12);
      var points = calme ? null : bulle('vigile tape', '…');
      etat.minuteur = setTimeout(function () {
        if (points) points.remove();
        bulle('vigile', textes[i++]);
        suivant();
      }, attente);
    })();
  }

  function majTours() {
    var ol = $('#tours');
    ol.innerHTML = '';
    for (var i = 0; i < MAX_TOURS; i++) {
      var li = document.createElement('li');
      var fait = i < etat.tours.length, enCours = i === etat.tours.length && !etat.fini;
      li.className = fait ? 'fait' : (enCours ? 'en-cours' : '');
      li.textContent = 'Question ' + (i + 1) + (fait ? ' : répondue' : enCours ? ' : en cours' : ' : à venir');
      ol.appendChild(li);
    }
    $('#tour-meta').textContent = etat.fini ? 'Terminé' : 'Question ' + Math.min(etat.tours.length + 1, MAX_TOURS) + ' sur ' + MAX_TOURS;
  }

  function poser() {
    majTours();
    var q = QUESTIONS[etat.tour];
    vigileDit([q.texte], function () {
      etat.debutQuestion = performance.now();
      champ.focus({ preventScroll: true });
    });
  }

  function finir(quitte) {
    clearTimeout(etat.minuteur);
    etat.fini = true;
    majTours();
    var r = verdict(quitte);
    form.hidden = true;
    $('#radar-etat').textContent = r.titre;
    document.body.setAttribute('data-verdict', r.classe);
    $('#verdict-titre').textContent = r.titre;
    $('#verdict-phrase').textContent = r.phrase;
    var ul = $('#verdict-indices');
    ul.innerHTML = '';
    r.indices.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
    var v = $('#verdict');
    v.hidden = false;
    v.focus();
  }

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var texte = champ.value.trim();
    if (!texte || champ.disabled || etat.fini) return;
    var secondes = (performance.now() - etat.debutQuestion) / 1000;
    var q = QUESTIONS[etat.tour];
    var c = contraintes(texte, secondes, q.maxMots, q.piege);
    etat.tours.push({ contraintes: c, score: scoreTour(c, q.piege), piege: q.piege });
    bulle('visiteur', texte);
    champ.value = '';
    var rea = reaction(c, q.piege, etat.tours.length);
    etat.tour++;
    if (etat.tours.length >= MAX_TOURS) {
      majTours();
      vigileDit([rea, 'Bon. J\'ai tout ce qu\'il me faut.'], function () { finir(false); });
    } else {
      majTours();
      vigileDit([rea], poser);
    }
  });

  // Entrée envoie, Maj + Entrée va à la ligne.
  champ.addEventListener('keydown', function (ev) {
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); form.requestSubmit(); }
  });

  $('#quitter').addEventListener('click', function () { if (!etat.fini) finir(true); });

  function demarrer() {
    if (etat) clearTimeout(etat.minuteur);
    etat = nouvelEtat();
    journal.innerHTML = '';
    form.hidden = false;
    $('#verdict').hidden = true;
    document.body.removeAttribute('data-verdict');
    $('#radar-etat').textContent = 'Analyse en cours';
    majTours();
    vigileDit(['Halte. Ici le Vigile de 2046.', 'Les IA n\'entrent pas dans le futur. Six questions, et je saurai ce que tu es.'], poser);
  }

  // Mode fenêtre (bulle de discussion du site) : les liens s'ouvrent dans la page parente.
  if (document.documentElement.classList.contains('fenetre')) {
    document.querySelectorAll('.verdict a').forEach(function (a) { a.target = '_top'; });
  }

  $('#rejouer').addEventListener('click', demarrer);
  demarrer();
})();
