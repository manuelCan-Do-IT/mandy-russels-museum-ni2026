/* Le Vigile en chatbot : une icône flottante en bas à droite ouvre une fenêtre de discussion.
   La discussion elle-même est la page vigile/index.html (même site), chargée dans un cadre au premier clic.
   Rien n'est enregistré ni envoyé. Ce script trouve seul ses chemins : il suffit de l'inclure dans une page. */
(function () {
  'use strict';
  if (window.top !== window.self || document.querySelector('.vb-bouton')) return;   /* pas de bulle dans la bulle */
  var soi = document.currentScript;
  var base = soi && soi.src ? new URL('../../', soi.src).href : '';
  if (/\/vigile\//.test(location.pathname)) return;                                 /* la page du Vigile n'a pas besoin de l'icône */

  var style = document.createElement('link');
  style.rel = 'stylesheet'; style.href = base + 'assets/css/vigile-bulle.css';
  document.head.appendChild(style);

  var bouton = document.createElement('button');
  bouton.type = 'button'; bouton.className = 'vb-bouton';
  bouton.setAttribute('aria-haspopup', 'dialog'); bouton.setAttribute('aria-expanded', 'false');
  bouton.innerHTML = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true" focusable="false">' +
    '<path d="M5 6h22a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H15l-7 5v-5H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z" fill="currentColor"/>' +
    '<circle cx="11" cy="14.5" r="1.9" class="vb-point"/><circle cx="16" cy="14.5" r="1.9" class="vb-point"/><circle cx="21" cy="14.5" r="1.9" class="vb-point"/></svg>' +
    '<span class="vb-nom">Le Vigile</span><span class="vb-cache"> : discuter avec le chatbot, humain ou IA ?</span>';

  var fenetre = document.createElement('section');
  fenetre.className = 'vb-fenetre'; fenetre.hidden = true;
  fenetre.setAttribute('role', 'dialog'); fenetre.setAttribute('aria-label', 'Discussion avec le Vigile de 2046');
  fenetre.innerHTML = '<header class="vb-tete"><p><strong>Le Vigile de 2046</strong><span>Chatbot détective · humain ou IA ?</span></p>' +
    '<button type="button" class="vb-fermer" aria-label="Fermer la discussion">✕</button></header>' +
    '<iframe class="vb-cadre" title="Conversation avec le Vigile" loading="lazy"></iframe>';
  var cadre = fenetre.querySelector('iframe');

  function ouvrir() {
    if (!cadre.getAttribute('src')) cadre.src = base + 'vigile/index.html?fenetre';
    fenetre.hidden = false; bouton.setAttribute('aria-expanded', 'true');
    document.documentElement.classList.add('vb-ouvert');
    fenetre.querySelector('.vb-fermer').focus({ preventScroll: true });
  }
  function fermer() {
    fenetre.hidden = true; bouton.setAttribute('aria-expanded', 'false');
    document.documentElement.classList.remove('vb-ouvert');
    bouton.focus({ preventScroll: true });
  }
  bouton.addEventListener('click', function () { if (fenetre.hidden) ouvrir(); else fermer(); });
  fenetre.querySelector('.vb-fermer').addEventListener('click', fermer);
  fenetre.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); fermer(); } });
  /* Dans la fenêtre, les flèches servent à écrire : elles ne pilotent pas la page derrière. */
  fenetre.addEventListener('keydown', function (e) { if (e.key.indexOf('Arrow') === 0) e.stopPropagation(); });

  function poser() { document.body.appendChild(bouton); document.body.appendChild(fenetre); }
  if (document.body) poser(); else document.addEventListener('DOMContentLoaded', poser);
})();
