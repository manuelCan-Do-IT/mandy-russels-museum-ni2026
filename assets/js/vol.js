/*
 * La scène du vaisseau : l'arrivée par l'espace et le saut dans le temps.
 *
 * Dessinée dans un <canvas> en JavaScript simple : aucune librairie, aucune image,
 * aucune ressource externe. Le vaisseau est provisoire (voir dessinerVaisseau).
 *
 * Dans la page :
 *   <div class="scene-vol" id="scene-vol" data-theme="futur">
 *     <canvas aria-hidden="true"></canvas> ... (voir voyage.html)
 *   </div>
 *
 * Pour les autres scripts :
 *   Vol.partir(2046, 2006, fin)  joue le saut dans le temps, puis appelle fin()
 *   Vol.poser(2006)              affiche directement l'arrivée (sans animation)
 *   Vol.attente(2046)            revient au vol de croisière
 *
 * Si le visiteur a demandé moins de mouvement, rien ne bouge : image fixe, et
 * Vol.partir appelle fin() tout de suite.
 */
(function () {
  'use strict';

  var scene = document.getElementById('scene-vol');
  if (!scene) return;
  var canvas = scene.querySelector('canvas.vol-2d') || scene.querySelector('canvas');
  var ctx = canvas && canvas.getContext ? canvas.getContext('2d') : null;
  var affAnnee = scene.querySelector('.vol-annee');
  var affEtat = scene.querySelector('.vol-etat');
  var boutonPasser = scene.querySelector('.vol-passer');
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  var anneeAffichee = 2046;
  var arrete = false;           // vrai quand la scène 3D (vol3d.js) a pris le relais
  function ecrireAnnee(a) { anneeAffichee = a; if (affAnnee && affAnnee.textContent !== String(a)) affAnnee.textContent = a; }
  function dire(t) { if (affEtat) affEtat.textContent = t; }

  if (!ctx) {
    window.Vol = {
      partir: function (de, vers, fin) { ecrireAnnee(vers); if (fin) fin(); },
      poser: ecrireAnnee, attente: ecrireAnnee
    };
    return;
  }

  // ---------- Réglages ----------
  var N_ETOILES = 320, N_ROCHERS = 34;
  var V_CROISIERE = 0.09, V_SAUT = 3.4, V_ARRIVEE = 0.035;   // vitesse d'avance, en profondeur par seconde
  var DUREE_ACCEL = 2600, DUREE_ECLAIR = 350, DUREE_ARRIVEE = 900, PAUSE_FIN = 700;   // millisecondes
  var FOND = '#070d22';
  var TEINTES = ['#56648a', '#6a7699', '#49567a'];

  // ---------- État ----------
  var W = 0, H = 0, dpr = 1;
  var mode = 'croisiere';        // croisiere | saut | arrive
  var vitesse = V_CROISIERE;
  var terre = 0.14;              // taille de la Terre, de 0 (invisible) à 1 (arrivée)
  var eclair = 0;                // voile blanc, de 0 à 1
  var visX = 0, visY = 0, cibleX = 0, cibleY = 0;   // position du vaisseau, de -1 à 1
  var saut = null;               // { debut, de, vers, fin, minuteur }
  var etoiles = [], rochers = [];

  function alea(a, b) { return a + Math.random() * (b - a); }
  function nouvelleEtoile(e, auLoin) {
    e.x = alea(-1.7, 1.7); e.y = alea(-1.3, 1.3);
    e.z = auLoin ? 1 : alea(0.05, 1); e.pz = e.z;
    return e;
  }
  function nouveauRocher(r, auLoin) {
    // On laisse le centre libre : c'est la place de la Terre et du vaisseau.
    do { r.x = alea(-1.9, 1.9); r.y = alea(-1.2, 1.2); } while (Math.abs(r.x) < 0.38 && Math.abs(r.y) < 0.32);
    r.z = auLoin ? 1 : alea(0.15, 1);
    r.taille = alea(0.6, 1.5); r.rot = alea(0, 6.28); r.vrot = alea(-0.5, 0.5);
    r.teinte = TEINTES[Math.floor(alea(0, TEINTES.length))];
    r.bords = [];
    for (var i = 0; i < 9; i++) r.bords.push(alea(0.66, 1.12));
    return r;
  }
  for (var i = 0; i < N_ETOILES; i++) etoiles.push(nouvelleEtoile({}, false));
  for (var j = 0; j < N_ROCHERS; j++) rochers.push(nouveauRocher({}, false));

  // ---------- Dessin ----------
  function dessinerTerre(cx, cy, base) {
    if (terre <= 0.01) return;
    var r = base * (0.05 + 0.27 * terre);
    var g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
    g.addColorStop(0, '#6fb6ff'); g.addColorStop(0.55, '#2b68c9'); g.addColorStop(1, '#0b2a66');
    ctx.save();
    ctx.shadowColor = 'rgba(143, 194, 255, 0.75)'; ctx.shadowBlur = r * 0.5;
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.fill();
    ctx.restore();
    if (r > 14) {   // quelques terres émergées, seulement quand la planète est assez grosse
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832); ctx.clip();
      ctx.fillStyle = 'rgba(96, 190, 140, 0.85)';
      [[-0.35, -0.25, 0.34, 0.22, 0.5], [0.3, 0.05, 0.26, 0.36, -0.4], [-0.1, 0.5, 0.3, 0.16, 0.2]].forEach(function (c) {
        ctx.beginPath(); ctx.ellipse(cx + c[0] * r, cy + c[1] * r, c[2] * r, c[3] * r, c[4], 0, 6.2832); ctx.fill();
      });
      var ombre = ctx.createRadialGradient(cx - r * 0.4, cy - r * 0.4, r * 0.4, cx, cy, r * 1.05);
      ombre.addColorStop(0, 'rgba(7, 13, 34, 0)'); ombre.addColorStop(1, 'rgba(7, 13, 34, 0.75)');
      ctx.fillStyle = ombre; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      ctx.restore();
    }
  }

  // Vaisseau provisoire, vu de l'arrière. À remplacer par le dessin définitif.
  function dessinerVaisseau(x, y, echelle, penche, poussee) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(penche); ctx.scale(echelle, echelle);
    var rayon = 22 + poussee * 34;
    var feu = ctx.createRadialGradient(0, 14, 0, 0, 14, rayon);
    feu.addColorStop(0, 'rgba(190, 230, 255, 0.95)'); feu.addColorStop(0.4, 'rgba(120, 180, 255, 0.5)'); feu.addColorStop(1, 'rgba(120, 180, 255, 0)');
    ctx.fillStyle = feu; ctx.beginPath(); ctx.arc(0, 14, rayon, 0, 6.2832); ctx.fill();
    ctx.fillStyle = '#b9c8ea';
    ctx.beginPath(); ctx.moveTo(-48, 12); ctx.lineTo(-8, -3); ctx.lineTo(-8, 13); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(48, 12); ctx.lineTo(8, -3); ctx.lineTo(8, 13); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#eef3ff';
    ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(12, -4); ctx.lineTo(10, 15); ctx.lineTo(-10, 15); ctx.lineTo(-12, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#22458a';
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(6, -4); ctx.lineTo(-6, -4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8fc2ff'; ctx.fillRect(-8, 13, 6, 4); ctx.fillRect(2, 13, 6, 4);
    ctx.restore();
  }

  function image(dt) {
    var avance = vitesse * dt;
    var rapide = vitesse > 0.6;
    var cx = W / 2, cy = H * 0.44, base = Math.min(W, H), f = base * 0.6;
    var k, x, y;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = rapide ? 'rgba(7, 13, 34, 0.42)' : FOND;   // à grande vitesse, on garde une traînée
    ctx.fillRect(0, 0, W, H);

    // Étoiles : les proches passent vite, les lointaines lentement.
    ctx.strokeStyle = 'rgba(200, 225, 255, 0.9)'; ctx.fillStyle = '#ffffff';
    for (k = 0; k < etoiles.length; k++) {
      var e = etoiles[k];
      e.pz = e.z; e.z -= avance * 0.55;
      if (e.z <= 0.02) { nouvelleEtoile(e, true); continue; }
      x = cx + e.x / e.z * f; y = cy + e.y / e.z * f;
      if (x < 0 || x > W || y < 0 || y > H) { nouvelleEtoile(e, true); continue; }
      ctx.globalAlpha = Math.min(1, (1 - e.z) * 1.5);
      if (rapide) {
        ctx.lineWidth = 0.6 + (1 - e.z) * 1.6;
        ctx.beginPath(); ctx.moveTo(cx + e.x / e.pz * f, cy + e.y / e.pz * f); ctx.lineTo(x, y); ctx.stroke();
      } else {
        var t = 0.5 + (1 - e.z) * 1.7;
        ctx.fillRect(x, y, t, t);
      }
    }
    ctx.globalAlpha = 1;

    dessinerTerre(cx, cy, base);

    // Rochers, du plus lointain au plus proche.
    rochers.sort(function (a, b) { return b.z - a.z; });
    for (k = 0; k < rochers.length; k++) {
      var r = rochers[k];
      r.z -= avance;
      if (r.z <= 0.06) { nouveauRocher(r, true); continue; }
      var R = r.taille / r.z * base * 0.02;
      x = cx + r.x / r.z * f; y = cy + r.y / r.z * f;
      if (x < -R * 2 || x > W + R * 2 || y < -R * 2 || y > H + R * 2) { nouveauRocher(r, true); continue; }
      r.rot += r.vrot * dt;
      ctx.globalAlpha = Math.min(1, (1 - r.z) * 2.6) * (mode === 'arrive' ? 0.55 : 1);
      ctx.beginPath();
      for (var b = 0; b < r.bords.length; b++) {
        var ang = r.rot + b / r.bords.length * 6.2832;
        var px = x + Math.cos(ang) * R * r.bords[b], py = y + Math.sin(ang) * R * r.bords[b];
        if (b) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = r.teinte; ctx.fill();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(170, 190, 230, 0.55)'; ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Le vaisseau suit doucement le pointeur.
    visX += (cibleX - visX) * Math.min(1, dt * 4);
    visY += (cibleY - visY) * Math.min(1, dt * 4);
    var poussee = Math.max(0, Math.min(1, (vitesse - V_CROISIERE) / (V_SAUT - V_CROISIERE)));
    var tremble = poussee * 2.2;
    dessinerVaisseau(
      cx + visX * W * 0.2 + alea(-tremble, tremble),
      H * 0.76 + visY * H * 0.07 + alea(-tremble, tremble),
      Math.max(0.55, base / 420),
      (cibleX - visX) * 0.5,
      poussee
    );

    if (eclair > 0.01) { ctx.fillStyle = 'rgba(235, 244, 255, ' + eclair + ')'; ctx.fillRect(0, 0, W, H); }
  }

  // ---------- Le saut dans le temps ----------
  function doux(p) { return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; }

  function avancer(maintenant) {
    if (!saut) return;
    var t = maintenant - saut.debut;
    if (t < DUREE_ACCEL) {
      var p = t / DUREE_ACCEL;
      vitesse = V_CROISIERE + (V_SAUT - V_CROISIERE) * p * p;
      ecrireAnnee(Math.round(saut.de + (saut.vers - saut.de) * doux(p)));
      eclair = Math.max(0, (p - 0.8) / 0.2) * 0.9;
    } else if (t < DUREE_ACCEL + DUREE_ECLAIR) {
      vitesse = V_SAUT; eclair = 1; terre = 0.3; ecrireAnnee(saut.vers);
    } else if (t < DUREE_ACCEL + DUREE_ECLAIR + DUREE_ARRIVEE) {
      var q = (t - DUREE_ACCEL - DUREE_ECLAIR) / DUREE_ARRIVEE;
      mode = 'arrive';
      vitesse = V_SAUT + (V_ARRIVEE - V_SAUT) * Math.min(1, q * 3);
      eclair = 1 - q; terre = 0.3 + 0.7 * doux(q);
    } else if (t >= DUREE_ACCEL + DUREE_ECLAIR + DUREE_ARRIVEE + PAUSE_FIN) {
      terminer();
    } else {
      vitesse = V_ARRIVEE; eclair = 0; terre = 1;
    }
  }

  function terminer() {
    if (!saut) return;
    var s = saut; saut = null;
    clearTimeout(s.minuteur);
    figer('arrive', s.vers);
    dire('Arrivée en ' + s.vers + '.');
    if (s.fin) s.fin();
  }

  function figer(nouveauMode, annee) {
    mode = nouveauMode; eclair = 0;
    vitesse = nouveauMode === 'arrive' ? V_ARRIVEE : V_CROISIERE;
    terre = nouveauMode === 'arrive' ? 1 : 0.14;
    ecrireAnnee(annee);
    if (boutonPasser) boutonPasser.hidden = true;
    scene.setAttribute('data-etat', nouveauMode);
    image(0);
    planifier();
  }

  // ---------- Boucle ----------
  var enAttente = 0, dernier = 0, visible = true;
  function boucle(t) {
    enAttente = 0;
    var dt = dernier ? Math.min(0.05, (t - dernier) / 1000) : 0.016;
    dernier = t;
    avancer(t);
    image(dt);
    planifier();
  }
  function planifier() {
    if (enAttente || arrete || calme || document.hidden || (!visible && !saut)) { if (!enAttente) dernier = 0; return; }
    enAttente = requestAnimationFrame(boucle);
  }

  function taille() {
    var r = scene.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    image(0);
  }

  window.addEventListener('resize', taille);
  document.addEventListener('visibilitychange', planifier);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entrees) {
      visible = entrees[0].isIntersecting; planifier();
    }).observe(scene);
  }
  scene.addEventListener('pointermove', function (ev) {
    var r = scene.getBoundingClientRect();
    cibleX = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width - 0.5) * 2));
    cibleY = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height - 0.5) * 2));
  });
  scene.addEventListener('pointerleave', function () { cibleX = 0; cibleY = 0; });
  if (boutonPasser) boutonPasser.addEventListener('click', terminer);

  // ---------- Ce que les autres scripts peuvent appeler ----------
  window.Vol = {
    partir: function (de, vers, fin) {
      if (saut) return;
      if (calme) { figer('arrive', vers); dire('Arrivée en ' + vers + '.'); if (fin) fin(); return; }
      mode = 'saut'; scene.setAttribute('data-etat', 'saut');
      dire('La machine accélère et remonte le temps.');
      if (boutonPasser) boutonPasser.hidden = false;
      saut = { debut: performance.now(), de: de, vers: vers, fin: fin, minuteur: 0 };
      // Filet de sécurité : si l'animation est mise en pause (onglet caché), on termine quand même.
      saut.minuteur = setTimeout(terminer, DUREE_ACCEL + DUREE_ECLAIR + DUREE_ARRIVEE + PAUSE_FIN + 400);
      planifier();
    },
    poser: function (annee) { if (!saut) figer('arrive', annee); },
    attente: function (annee) { if (!saut) { figer('croisiere', annee); dire(''); } },
    etat: function () { return { mode: mode, annee: anneeAffichee }; },
    arreter: function () { arrete = true; if (enAttente) { cancelAnimationFrame(enAttente); enAttente = 0; } }
  };

  // Cette version 2D est un secours : elle reste cachée tant que la 3D (vol3d.js) peut encore démarrer.
  function montrer2d() { if (!scene.getAttribute('data-rendu')) scene.setAttribute('data-rendu', '2d'); }
  if (calme) montrer2d(); else setTimeout(montrer2d, 2500);

  taille();
  planifier();
})();
