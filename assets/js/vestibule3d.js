/* Le décor 3D du vestibule : une pièce, le cadran, la vitrine 2007, la porte, Fernando.
   Décoratif : l'état et les actions vivent dans vestibule.js (window.Vestibule). Formes simples, faites ici même. */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const V = window.Vestibule;
if (V) lancer();

function lancer() {
  const racine = V.racine, etat = V.etat;
  const toile = racine.querySelector('canvas');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rendu;
  try { rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: true }); } catch (e) { return; }
  rendu.outputColorSpace = THREE.SRGBColorSpace;
  rendu.shadowMap.enabled = true;
  rendu.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fond = new THREE.Color(0x07141f);
  scene.background = fond;
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 70);

  /* ---------- matières ---------- */
  const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0, flatShading: true }, o));
  const M = {
    ivoire: mat(0xeedfc0), sol: mat(0xcbb898), plafond: mat(0xd9c9a9), encre: mat(0x12293a), bleu: mat(0x24475a),
    laiton: mat(0xc39441, { metalness: 0.5, roughness: 0.45 }), creme: mat(0xf3e9d2), rouille: mat(0xb24f31),
    feutre: mat(0x25333b, { roughness: 1 }), sombre: mat(0x0c171e), trait: mat(0x5c3a30)
  };
  function boite(parent, w, h, d, m, x, y, z, ombre) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z); b.castShadow = ombre !== false; b.receiveShadow = true;
    parent.add(b); return b;
  }
  function plan(parent, w, h, m, x, y, z, rx) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z); p.rotation.x = rx; p.receiveShadow = true;
    parent.add(p); return p;
  }
  function etiquette(texte, w, h, fondCouleur, cases) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const ecrire = (s) => {
      const g = c.getContext('2d');
      g.fillStyle = fondCouleur; g.fillRect(0, 0, w, h);
      const n = s.length, pas = w / n;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 ' + Math.round(h * 0.86) + 'px "Barlow Condensed", system-ui, sans-serif';
      for (let i = 0; i < n; i++) {
        if (i && cases) { g.fillStyle = "rgba(11,26,37,.28)"; g.fillRect(i * pas - 2, 0, 4, h); }
        g.fillStyle = '#17242c'; g.fillText(s[i], (i + 0.5) * pas, h * 0.54);
      }
      const o = g.createLinearGradient(0, 0, 0, h);
      o.addColorStop(0, 'rgba(11,26,37,.32)'); o.addColorStop(0.22, 'rgba(11,26,37,0)'); o.addColorStop(0.8, 'rgba(11,26,37,0)'); o.addColorStop(1, 'rgba(11,26,37,.3)');
      g.fillStyle = o; g.fillRect(0, 0, w, h);
      t.needsUpdate = true;
    };
    ecrire(texte);
    return { texture: t, ecrire };
  }

  /* ---------- la pièce ---------- */
  const piece = new THREE.Group(); scene.add(piece);
  plan(piece, 16, 26, M.sol, 0, 0, 0, -Math.PI / 2);
  plan(piece, 16, 26, M.plafond, 0, 5, 0, Math.PI / 2);
  boite(piece, 9.2, 5, 0.3, M.ivoire, -2.4, 2.5, -6.15, false);            /* mur du fond, ivoire */
  boite(piece, 9.2, 0.26, 0.1, M.creme, -2.4, 0.13, -5.96, false);         /* plinthe */
  boite(piece, 1.4, 5, 0.3, M.encre, 2.9, 2.5, -6.15, false);              /* mur sombre, de part et d'autre de la porte */
  boite(piece, 1.4, 5, 0.3, M.encre, 6.3, 2.5, -6.15, false);
  boite(piece, 2, 1.7, 0.3, M.encre, 4.6, 4.15, -6.15, false);
  boite(piece, 0.3, 5, 26, M.ivoire, -7.15, 2.5, 0, false);                /* mur gauche */
  boite(piece, 0.3, 5, 19.3, M.encre, 7.15, 2.5, 3.35, false);             /* mur droit */
  boite(piece, 0.24, 3.42, 0.5, M.creme, 3.48, 1.71, -6.12);               /* encadrement de la porte */
  boite(piece, 0.24, 3.42, 0.5, M.creme, 5.72, 1.71, -6.12);
  boite(piece, 2.48, 0.24, 0.5, M.creme, 4.6, 3.42, -6.12);
  /* le couloir derrière la porte */
  boite(piece, 0.2, 5, 5, M.ivoire, 3.3, 2.5, -8.8, false);
  boite(piece, 0.2, 5, 5, M.ivoire, 5.9, 2.5, -8.8, false);
  boite(piece, 2.8, 5, 0.2, M.ivoire, 4.6, 2.5, -11.2, false);
  boite(piece, 1.3, 2.9, 0.1, M.encre, 4.6, 1.45, -11.08, false);
  boite(piece, 1.6, 0.16, 0.14, M.creme, 4.6, 2.98, -11.06, false);
  boite(piece, 0.16, 3, 0.14, M.creme, 3.88, 1.5, -11.06, false);
  boite(piece, 0.16, 3, 0.14, M.creme, 5.32, 1.5, -11.06, false);

  /* le battant : fermé tant que le cadran n'est pas sur 2006 */
  const gond = new THREE.Group(); gond.position.set(3.6, 0, -6.1); piece.add(gond);
  boite(gond, 2, 3.3, 0.1, M.bleu, 1, 1.65, 0);
  boite(gond, 1.5, 0.05, 0.03, M.laiton, 1, 2.6, 0.06);
  boite(gond, 0.07, 0.34, 0.07, M.laiton, 1.74, 1.5, 0.09);
  gond.userData.va = 'porte';

  /* le trait rouille au sol, du cadran à la porte */
  [[[-1.6, 1.5], [1.6, 0.9]], [[1.6, 0.9], [4.6, -2.6]], [[4.6, -2.6], [4.6, -11]]].forEach(([a, b]) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    const s = boite(piece, l + 0.09, 0.012, 0.09, M.trait, (a[0] + b[0]) / 2, 0.008, (a[1] + b[1]) / 2, false);
    s.rotation.y = -Math.atan2(dz, dx);
  });

  /* ---------- le cadran ---------- */
  const cadran = new THREE.Group(); cadran.position.set(-2.4, 0, 0.6); cadran.rotation.y = 0.6; cadran.userData.va = 'cadran'; scene.add(cadran);
  boite(cadran, 1.7, 0.92, 1.0, M.bleu, 0, 0.46, 0);
  const pupitre = new THREE.Group(); pupitre.position.set(0, 0.86, -0.12); pupitre.rotation.x = 0.5; cadran.add(pupitre);
  boite(pupitre, 1.7, 0.5, 1.2, M.bleu, 0, 0.2, 0);
  boite(pupitre, 1.74, 0.06, 0.06, M.laiton, 0, 0.45, 0.6);
  boite(pupitre, 1.1, 0.06, 0.4, M.laiton, 0, 0.455, -0.3);
  const compteur = etiquette(String(etat.annee), 512, 150, "#efe5cd", true);
  plan(pupitre, 0.98, 0.29, new THREE.MeshStandardMaterial({ map: compteur.texture, roughness: 0.8 }), 0, 0.49, -0.3, -Math.PI / 2);
  boite(pupitre, 0.16, 0.05, 0.24, M.laiton, -0.67, 0.455, -0.3);
  boite(pupitre, 0.16, 0.05, 0.24, M.laiton, 0.67, 0.455, -0.3);
  const creux = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.02, 28), M.sombre); creux.position.set(0, 0.455, 0.22); pupitre.add(creux);
  const molette = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.38, 0.13, 26), M.creme); molette.position.set(0, 0.53, 0.22); molette.castShadow = true; pupitre.add(molette);
  const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.11, 6), M.laiton); moyeu.position.y = 0.11; molette.add(moyeu);
  const cran = boite(molette, 0.05, 0.03, 0.18, M.laiton, 0, 0.075, -0.22, false);
  boite(pupitre, 0.08, 0.05, 0.15, M.rouille, 0, 0.47, -0.04);
  [[-0.76, 0.5], [0.76, 0.5]].forEach(([x, z]) => { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 6), M.laiton); v.position.set(x, 0.46, z); pupitre.add(v); });
  void cran;

  /* ---------- la vitrine 2007 ---------- */
  const vitrine = new THREE.Group(); vitrine.position.set(-0.8, 0, -4.4); vitrine.userData.va = 'vitrine'; scene.add(vitrine);
  boite(vitrine, 1.56, 0.12, 0.94, M.bleu, 0, 0.94, 0);
  boite(vitrine, 1.4, 0.2, 0.8, M.bleu, 0, 0.8, 0);
  [[-0.66, -0.36], [0.66, -0.36], [-0.66, 0.36], [0.66, 0.36]].forEach(([x, z]) => boite(vitrine, 0.1, 0.9, 0.1, M.bleu, x, 0.45, z));
  boite(vitrine, 1.42, 0.05, 0.05, M.laiton, 0, 1.025, 0.385);
  boite(vitrine, 1.42, 0.05, 0.05, M.laiton, 0, 1.025, -0.385);
  boite(vitrine, 0.05, 0.05, 0.82, M.laiton, 0.71, 1.025, 0);
  boite(vitrine, 0.05, 0.05, 0.82, M.laiton, -0.71, 1.025, 0);
  plan(vitrine, 1.37, 0.72, M.feutre, 0, 1.006, 0, -Math.PI / 2);
  const forme = new THREE.Shape();
  { const w = 0.11, h = 0.22, r = 0.035;
    forme.moveTo(-w + r, -h); forme.lineTo(w - r, -h); forme.quadraticCurveTo(w, -h, w, -h + r); forme.lineTo(w, h - r);
    forme.quadraticCurveTo(w, h, w - r, h); forme.lineTo(-w + r, h); forme.quadraticCurveTo(-w, h, -w, h - r); forme.lineTo(-w, -h + r); forme.quadraticCurveTo(-w, -h, -w + r, -h); }
  const matEmpreinte = new THREE.MeshStandardMaterial({ color: 0x61727c, roughness: 1, transparent: true, opacity: 0 });
  const empreinte = new THREE.Mesh(new THREE.ShapeGeometry(forme), matEmpreinte);
  empreinte.rotation.set(-Math.PI / 2, 0, 0.28); empreinte.position.set(-0.08, 1.012, 0); empreinte.receiveShadow = true; vitrine.add(empreinte);
  boite(vitrine, 0.05, 0.035, 0.02, M.laiton, -0.1, 1.025, 0.25, false);
  boite(vitrine, 0.05, 0.035, 0.02, M.laiton, 0.1, 1.025, 0.2, false);
  boite(vitrine, 0.28, 0.02, 0.14, M.creme, 0.43, 1.018, 0.2, false);
  const plaque = etiquette('2007', 256, 128, '#f3e9d2');
  plan(vitrine, 0.26, 0.12, new THREE.MeshStandardMaterial({ map: plaque.texture, roughness: 0.9 }), 0.43, 1.03, 0.2, -Math.PI / 2);
  const cloche = new THREE.BoxGeometry(1.36, 0.2, 0.73);
  const verre = new THREE.Mesh(cloche, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.1, transparent: true, opacity: 0.1, depthWrite: false }));
  verre.position.set(0, 1.12, 0); vitrine.add(verre);
  const aretes = new THREE.LineSegments(new THREE.EdgesGeometry(cloche), new THREE.LineBasicMaterial({ color: 0xfff6e0, transparent: true, opacity: 0.55 }));
  aretes.position.copy(verre.position); vitrine.add(aretes);
  boite(vitrine, 0.1, 0.17, 0.02, M.rouille, 0, 0.9, 0.48, false);
  /* la lampe, fixée au mur à gauche de la vitrine */
  boite(vitrine, 0.06, 0.4, 0.06, M.laiton, -1.25, 1.75, -1.5);
  boite(vitrine, 0.05, 0.05, 0.62, M.laiton, -1.25, 1.92, -1.22);
  const abat = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.22, 4, 1, true), M.laiton); abat.position.set(-1.25, 1.8, -0.92); abat.rotation.y = Math.PI / 4; vitrine.add(abat);
  const matAmpoule = new THREE.MeshStandardMaterial({ color: 0x3a3226, emissive: 0xffd9a0, emissiveIntensity: 0 });
  const ampoule = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), matAmpoule); ampoule.position.set(-1.25, 1.74, -0.92); vitrine.add(ampoule);
  const lampe = new THREE.SpotLight(0xffd9a0, 0, 0, 0.5, 0.5, 0);
  lampe.position.set(-1.25, 1.74, -0.92); lampe.target.position.set(0.1, 1.0, 0.05); vitrine.add(lampe, lampe.target);

  /* ---------- lumières ---------- */
  const ciel = new THREE.HemisphereLight(0x7fa3c2, 0x2b3b48, 0.9); scene.add(ciel);
  const soleil = new THREE.DirectionalLight(0x7da0c4, 0.4);
  soleil.position.set(5, 9, 10); soleil.target.position.set(0.5, 0, -3.5); soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.03;
  Object.assign(soleil.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 34 });
  scene.add(soleil, soleil.target);
  const rayon = new THREE.SpotLight(0xffd29a, 0, 0, 0.3, 0.35, 0);
  rayon.position.set(-5, 6.5, 7); rayon.target.position.set(-1.2, 2.3, -6); scene.add(rayon, rayon.target);
  const couloir = new THREE.PointLight(0xffe2b0, 0.3, 8, 1); couloir.position.set(4.6, 3.4, -8.6); scene.add(couloir);
  const FROID = { ciel: new THREE.Color(0x7fa3c2), terre: new THREE.Color(0x2b3b48), soleil: new THREE.Color(0x7da0c4), fond: new THREE.Color(0x07141f), trait: new THREE.Color(0x5c3a30) };
  const CHAUD = { ciel: new THREE.Color(0xfff0d8), terre: new THREE.Color(0xb7a180), soleil: new THREE.Color(0xffdcae), fond: new THREE.Color(0x2a2118), trait: new THREE.Color(0xb24f31) };

  /* ---------- Fernando ---------- */
  let melangeur = null;
  new GLTFLoader().load('assets/modeles/fernando.glb', (g) => {
    const o = g.scene;
    o.traverse((n) => { if (n.name === 'Pistol') n.visible = false; if (n.isMesh) { n.castShadow = true; n.frustumCulled = false; } });
    const b = new THREE.Box3().setFromObject(o), k = 1.25 / Math.max(0.01, b.max.y - b.min.y);
    o.scale.setScalar(k); o.position.set(2.9, -b.min.y * k, 0.9); o.rotation.y = -0.45; scene.add(o);
    melangeur = new THREE.AnimationMixer(o);
    const clip = (nom) => g.animations.find((a) => a.name.endsWith('|' + nom));
    const repos = clip('Idle'), salut = clip('Wave');
    if (calme) { if (repos) melangeur.clipAction(repos).play(); melangeur.update(0.01); melangeur = null; return; }
    if (salut) {
      const s = melangeur.clipAction(salut); s.setLoop(THREE.LoopRepeat, 2); s.clampWhenFinished = true; s.play();
      melangeur.addEventListener('finished', () => { if (repos) { const r = melangeur.clipAction(repos); r.reset().play(); s.crossFadeTo(r, 0.4, false); } });
    } else if (repos) melangeur.clipAction(repos).play();
  }, undefined, () => { /* sans Fernando, la bulle suffit */ });

  /* ---------- points de vue ---------- */
  const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  const VUES = {
    salle: { cam: v3([0.5, 1.75, 6.2]), vise: v3([0.3, 1.25, -3]) },
    cadran: { cam: v3([-1.42, 2.0, 2.02]), vise: v3([-2.4, 1.25, 0.66]) },
    vitrine: { cam: v3([-0.3, 2.05, -3.0]), vise: v3([-0.75, 1.0, -4.42]) },
    porte: { cam: v3([3.8, 1.7, -1.4]), vise: v3([4.7, 1.55, -8]) }
  };
  const ANCRES = { cadran: v3([-2.4, 1.85, 0.6]), vitrine: v3([-0.8, 1.7, -4.4]), porte: v3([4.6, 2.3, -6]) };
  const reperes = {};
  racine.querySelectorAll('.v-repere').forEach((b) => { reperes[b.dataset.va] = b; });
  const pos = VUES.salle.cam.clone(), vis = VUES.salle.vise.clone(), but = new THREE.Vector3(), visee = new THREE.Vector3(), tmp = new THREE.Vector3();
  let portrait = false, large = 1, haut = 1, souris = { x: 0, y: 0 }, premier = true;

  function taille() {
    large = racine.clientWidth || 1; haut = racine.clientHeight || 1;
    rendu.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    rendu.setSize(large, haut, false);
    portrait = large / haut < 0.95;
    camera.aspect = large / haut; camera.fov = portrait ? 80 : 52; camera.updateProjectionMatrix();
  }
  addEventListener('resize', taille); taille();

  /* ---------- souris et doigt ---------- */
  const rayonSouris = new THREE.Raycaster(), pointe = new THREE.Vector2();
  const cliquables = [cadran, vitrine, gond];
  function objetSous(e) {
    const r = toile.getBoundingClientRect();
    pointe.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    rayonSouris.setFromCamera(pointe, camera);
    const t = rayonSouris.intersectObjects(cliquables, true)[0];
    let o = t && t.object;
    while (o && !o.userData.va) o = o.parent;
    return o ? o.userData.va : null;
  }
  toile.addEventListener('pointermove', (e) => {
    souris.x = (e.clientX / large) * 2 - 1; souris.y = (e.clientY / haut) * 2 - 1;
    toile.style.cursor = etat.vue === 'salle' && objetSous(e) ? 'pointer' : '';
  });
  toile.addEventListener('click', (e) => { if (etat.vue !== 'salle') return; const va = objetSous(e); if (va) V.aller(va); });

  /* ---------- suivre l'état ---------- */
  let anneeVue = etat.annee;
  V.surChangement(() => { if (etat.annee !== anneeVue) { anneeVue = etat.annee; compteur.ecrire(String(anneeVue)); } });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { compteur.ecrire(String(etat.annee)); plaque.ecrire('2007'); });

  let chaleur = etat.entre ? 1 : 0, lueur = 0, tour = 0, avant = performance.now();
  const vers = (a, b, k) => a + (b - a) * k;

  function image(maintenant) {
    requestAnimationFrame(image);
    const dt = Math.min((maintenant - avant) / 1000, 1); avant = maintenant;
    if (document.hidden) return;
    const k = calme || premier ? 1 : 1 - Math.exp(-dt * 3.2), kl = calme || premier ? 1 : 1 - Math.exp(-dt * 2);

    /* caméra : on glisse vers le point de vue ; sur un écran haut, on recule */
    const vue = VUES[etat.vue] || VUES.salle;
    visee.copy(vue.vise); but.copy(vue.cam);
    if (portrait) but.sub(visee).multiplyScalar(etat.vue === "salle" ? 1.3 : 1.2).add(visee);
    if (!calme) { but.x += souris.x * 0.22; but.y -= souris.y * 0.1; }
    pos.lerp(but, k); vis.lerp(visee, k);
    camera.position.copy(pos); camera.lookAt(vis);

    /* ambiance : pénombre bleue avant 2006, soleil chaud après */
    chaleur = vers(chaleur, etat.entre ? 1 : 0, kl);
    ciel.color.lerpColors(FROID.ciel, CHAUD.ciel, chaleur); ciel.groundColor.lerpColors(FROID.terre, CHAUD.terre, chaleur); ciel.intensity = vers(0.95, 1.3, chaleur);
    soleil.color.lerpColors(FROID.soleil, CHAUD.soleil, chaleur); soleil.intensity = vers(0.45, 2.0, chaleur);
    rayon.intensity = vers(0, 0.9, chaleur); couloir.intensity = vers(0.3, 4, chaleur);
    fond.lerpColors(FROID.fond, CHAUD.fond, chaleur); M.trait.color.lerpColors(FROID.trait, CHAUD.trait, chaleur);
    gond.rotation.y = vers(gond.rotation.y, etat.entre ? 1.45 : 0, kl);

    /* le cadran et la lampe */
    tour = vers(tour, (V.ANNEES.indexOf(etat.annee) - (V.ANNEES.length - 1)) * 0.9, k); molette.rotation.y = tour;
    lueur = vers(lueur, etat.lampe ? 1 : 0, kl);
    lampe.intensity = lueur * 1.6; matAmpoule.emissiveIntensity = lueur * 2.2; matEmpreinte.opacity = lueur * 0.92;

    if (melangeur) melangeur.update(Math.min(dt, 0.1));
    rendu.render(scene, camera);

    /* repères HTML posés sur les objets */
    if (etat.vue === "salle" && !portrait) {
      for (const nom in ANCRES) {
        const b = reperes[nom]; if (!b) continue;
        tmp.copy(ANCRES[nom]).project(camera);
        const x = Math.max(80, Math.min(large - 80, (tmp.x * 0.5 + 0.5) * large)), y = Math.max(96, Math.min(haut - 170, (-tmp.y * 0.5 + 0.5) * haut));
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(-50%,-50%)';
      }
    }
    if (premier) { premier = false; racine.dataset.rendu = '3d'; }
  }
  toile.addEventListener('webglcontextlost', (e) => { e.preventDefault(); delete racine.dataset.rendu; });
  requestAnimationFrame(image);
}
