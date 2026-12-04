/* Le décor 3D du vestibule : le cadran, la porte vitrée « 2006 », la galerie avec la vitrine 2007, Fernando.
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
  const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 80);

  /* ---------- matières ---------- */
  const mat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.92, metalness: 0, flatShading: true }, o));
  const M = {
    ivoire: mat(0xeedfc0), pierre: mat(0xe2d1b0), plafond: mat(0xd9c9a9), encre: mat(0x12293a), bleu: mat(0x24475a),
    laiton: mat(0xc39441, { metalness: 0.5, roughness: 0.45 }), creme: mat(0xf3e9d2), rouille: mat(0xb24f31),
    feutre: mat(0x25333b, { roughness: 1 }), sombre: mat(0x0c171e), trait: mat(0x5c3a30), huisserie: mat(0x1b2c35),
    verre: new THREE.MeshStandardMaterial({ color: 0xdfeef2, roughness: 0.08, transparent: true, opacity: 0.16, depthWrite: false })
  };
  function boite(parent, w, h, d, m, x, y, z, ombre) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    b.position.set(x, y, z); b.castShadow = ombre !== false; b.receiveShadow = true;
    parent.add(b); return b;
  }
  function plan(parent, w, h, m, x, y, z, rx) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z); p.rotation.x = rx || 0; p.receiveShadow = true;
    parent.add(p); return p;
  }
  /* Une étiquette peinte : chiffres dans des cases (compteur), sur fond plein ou transparent (gravure). */
  function etiquette(texte, w, h, fondCouleur, cases) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const ecrire = (s) => {
      const g = c.getContext('2d');
      g.clearRect(0, 0, w, h);
      if (fondCouleur) { g.fillStyle = fondCouleur; g.fillRect(0, 0, w, h); }
      const n = s.length, pas = w / n;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 ' + Math.round(h * 0.86) + 'px system-ui, "Segoe UI", sans-serif';
      for (let i = 0; i < n; i++) {
        if (i && cases) { g.fillStyle = 'rgba(11,26,37,.28)'; g.fillRect(i * pas - 2, 0, 4, h); }
        g.fillStyle = '#1c2a31'; g.fillText(s[i], (i + 0.5) * pas, h * 0.54);
      }
      if (cases) {
        const o = g.createLinearGradient(0, 0, 0, h);
        o.addColorStop(0, 'rgba(11,26,37,.32)'); o.addColorStop(0.22, 'rgba(11,26,37,0)'); o.addColorStop(0.8, 'rgba(11,26,37,0)'); o.addColorStop(1, 'rgba(11,26,37,.3)');
        g.fillStyle = o; g.fillRect(0, 0, w, h);
      }
      t.needsUpdate = true;
    };
    ecrire(texte);
    return { texture: t, ecrire };
  }

  /* ---------- la pièce ---------- */
  const piece = new THREE.Group(); scene.add(piece);
  /* sol dallé */
  { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#cdbb9c'; g.fillRect(0, 0, 128, 128); g.strokeStyle = 'rgba(88,70,48,.35)'; g.lineWidth = 2; g.strokeRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(9, 20); t.anisotropy = 8;
    plan(piece, 18, 40, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85 }), 1, 0, -4, -Math.PI / 2); }
  plan(piece, 18, 40, M.plafond, 1, 5.2, -4, Math.PI / 2);
  const MUR = -5, PX = 1.0;                                                /* le mur du fond et le centre de la porte */
  boite(piece, 4.6, 5.2, 0.3, M.encre, -2.9, 2.6, MUR, false);             /* mur sombre, à gauche de la porte */
  boite(piece, 5.4, 5.2, 0.3, M.encre, 5.3, 2.6, MUR, false);              /* à droite */
  boite(piece, 3.2, 1.8, 0.3, M.encre, PX, 4.3, MUR, false);               /* au-dessus */
  boite(piece, 0.3, 5.2, 36, M.ivoire, -5.35, 2.6, -2, false);             /* mur gauche, ivoire */
  boite(piece, 0.08, 0.3, 21, M.creme, -5.16, 0.15, 5.5, false);           /* plinthe */
  boite(piece, 0.3, 5.2, 24, M.encre, 8.0, 2.6, 7, false);                 /* mur droit */
  /* la fenêtre haute du mur gauche */
  { const f = new THREE.Group(); f.position.set(-5.19, 3.85, -1.2); f.rotation.y = Math.PI / 2; piece.add(f);
    plan(f, 3.6, 1.5, new THREE.MeshBasicMaterial({ color: 0xcfe6f5 }), 0, 0, 0);
    [-1.8, -0.6, 0.6, 1.8].forEach((x) => boite(f, 0.09, 1.6, 0.1, M.huisserie, x, 0, 0.02, false));
    [-0.78, 0.78].forEach((y) => boite(f, 3.7, 0.09, 0.1, M.huisserie, 0, y, 0.02, false)); }
  /* l'encadrement de pierre, l'année gravée */
  boite(piece, 0.5, 3.4, 0.6, M.pierre, PX - 1.85, 1.7, MUR);
  boite(piece, 0.5, 3.4, 0.6, M.pierre, PX + 1.85, 1.7, MUR);
  boite(piece, 0.64, 0.4, 0.74, M.pierre, PX - 1.85, 0.2, MUR);
  boite(piece, 0.64, 0.4, 0.74, M.pierre, PX + 1.85, 0.2, MUR);
  boite(piece, 4.2, 0.95, 0.6, M.pierre, PX, 3.875, MUR);
  const gravure = etiquette('2006', 512, 160);
  plan(piece, 1.7, 0.53, new THREE.MeshStandardMaterial({ map: gravure.texture, transparent: true, roughness: 0.9 }), PX, 3.88, MUR + 0.31);
  /* la porte vitrée : deux battants qui glissent dans le mur */
  function battant(sens) {
    const g = new THREE.Group(); g.position.set(PX + sens * 0.8, 0, MUR); g.userData.va = 'porte'; piece.add(g);
    boite(g, 1.5, 3.3, 0.03, M.verre, 0, 1.7, 0, false);
    boite(g, 1.6, 0.06, 0.07, M.huisserie, 0, 3.37, 0, false); boite(g, 1.6, 0.06, 0.07, M.huisserie, 0, 0.03, 0, false);
    boite(g, 0.05, 3.4, 0.07, M.huisserie, -0.775, 1.7, 0, false); boite(g, 0.05, 3.4, 0.07, M.huisserie, 0.775, 1.7, 0, false);
    boite(g, 0.05, 0.6, 0.06, M.laiton, -sens * 0.62, 1.55, 0.08, false);
    return g;
  }
  const battants = [battant(-1), battant(1)];
  /* la galerie derrière la porte */
  boite(piece, 0.3, 5.2, 13, M.encre, -1.6, 2.6, -11.6, false);
  boite(piece, 0.3, 5.2, 13, M.encre, 5.0, 2.6, -11.6, false);
  [-11.5, -14.5].forEach((z) => {                                           /* deux arches de pierre */
    boite(piece, 0.36, 3.3, 0.5, M.pierre, PX - 1.4, 1.65, z, false); boite(piece, 0.36, 3.3, 0.5, M.pierre, PX + 1.4, 1.65, z, false);
    boite(piece, 3.16, 0.36, 0.5, M.pierre, PX, 3.48, z, false);
    boite(piece, 1.02, 5.2, 0.3, M.encre, -0.94, 2.6, z, false); boite(piece, 2.42, 5.2, 0.3, M.encre, 3.79, 2.6, z, false);
    boite(piece, 2.8, 1.54, 0.3, M.encre, PX, 4.43, z, false);
  });
  boite(piece, 6.9, 5.2, 0.3, M.encre, 1.7, 2.6, -18, false);              /* le fond de la galerie et la porte suivante */
  const suivante = new THREE.Group(); suivante.position.set(PX, 0, -17.8); suivante.userData.va = 'porte'; piece.add(suivante);
  boite(suivante, 1.5, 2.9, 0.1, M.bleu, 0, 1.45, 0, false);
  boite(suivante, 1.9, 0.2, 0.2, M.pierre, 0, 3.0, 0, false);
  boite(suivante, 0.2, 3.0, 0.2, M.pierre, -0.85, 1.5, 0, false); boite(suivante, 0.2, 3.0, 0.2, M.pierre, 0.85, 1.5, 0, false);
  boite(suivante, 0.06, 0.34, 0.06, M.laiton, 0.52, 1.45, 0.08, false);

  /* le trait rouille au sol, de l'entrée à la porte suivante */
  [[[-7, 6.6], [-0.4, 2.3]], [[-0.4, 2.3], [0.4, 1.9]], [[0.4, 1.9], [PX, 0.4]], [[PX, 0.4], [PX, -17.7]]].forEach(([a, b]) => {
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
    const s = boite(piece, l + 0.1, 0.012, 0.1, M.trait, (a[0] + b[0]) / 2, 0.008, (a[1] + b[1]) / 2, false);
    s.rotation.y = -Math.atan2(dz, dx);
  });

  /* ---------- le cadran ---------- */
  const cadran = new THREE.Group(); cadran.position.set(-1.3, 0, 0.3); cadran.rotation.y = 0.5; cadran.userData.va = 'cadran'; scene.add(cadran);
  boite(cadran, 2.0, 0.16, 1.3, M.bleu, 0, 0.08, 0);
  boite(cadran, 1.7, 0.8, 1.0, M.bleu, 0, 0.56, 0);
  const pupitre = new THREE.Group(); pupitre.position.set(0, 0.9, -0.12); pupitre.rotation.x = 0.5; cadran.add(pupitre);
  boite(pupitre, 1.7, 0.5, 1.2, M.bleu, 0, 0.2, 0);
  boite(pupitre, 1.74, 0.06, 0.06, M.laiton, 0, 0.45, 0.6);
  boite(pupitre, 1.1, 0.06, 0.4, M.laiton, 0, 0.455, -0.3);
  const compteur = etiquette(String(etat.annee), 512, 150, '#efe5cd', true);
  plan(pupitre, 0.98, 0.29, new THREE.MeshStandardMaterial({ map: compteur.texture, roughness: 0.8 }), 0, 0.49, -0.3, -Math.PI / 2);
  boite(pupitre, 0.16, 0.05, 0.24, M.laiton, -0.67, 0.455, -0.3);
  boite(pupitre, 0.16, 0.05, 0.24, M.laiton, 0.67, 0.455, -0.3);
  const creux = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.02, 28), M.sombre); creux.position.set(0, 0.455, 0.22); pupitre.add(creux);
  const molette = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.38, 0.13, 26), M.creme); molette.position.set(0, 0.53, 0.22); molette.castShadow = true; pupitre.add(molette);
  const moyeu = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.11, 6), M.laiton); moyeu.position.y = 0.11; molette.add(moyeu);
  boite(molette, 0.05, 0.03, 0.18, M.laiton, 0, 0.075, -0.22, false);
  boite(pupitre, 0.08, 0.05, 0.15, M.rouille, 0, 0.47, -0.04);
  [[-0.76, 0.5], [0.76, 0.5]].forEach(([x, z]) => { const v = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 6), M.laiton); v.position.set(x, 0.46, z); pupitre.add(v); });

  /* ---------- la vitrine 2007, dans la galerie ---------- */
  const vitrine = new THREE.Group(); vitrine.position.set(2.9, 0, -8.6); vitrine.rotation.y = -0.4; vitrine.userData.va = 'vitrine'; scene.add(vitrine);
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
  /* la lampe de laiton, penchée au-dessus de la vitrine */
  boite(vitrine, 0.04, 0.95, 0.04, M.laiton, -0.7, 1.45, -0.42);
  boite(vitrine, 0.6, 0.04, 0.04, M.laiton, -0.42, 1.92, -0.42);
  const abat = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.14, 12, 1, true), M.laiton); abat.position.set(-0.14, 1.86, -0.42); vitrine.add(abat);
  const matAmpoule = new THREE.MeshStandardMaterial({ color: 0x3a3226, emissive: 0xffd9a0, emissiveIntensity: 0 });
  const ampoule = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), matAmpoule); ampoule.position.set(-0.14, 1.82, -0.42); vitrine.add(ampoule);
  const lampe = new THREE.SpotLight(0xffd9a0, 0, 0, 0.75, 0.5, 0);
  lampe.position.set(-0.14, 1.82, -0.42); lampe.target.position.set(0, 1.0, 0.05); vitrine.add(lampe, lampe.target);

  /* ---------- lumières ---------- */
  const ciel = new THREE.HemisphereLight(0x7fa3c2, 0x2b3b48, 0.9); scene.add(ciel);
  const soleil = new THREE.DirectionalLight(0x7da0c4, 0.4);
  soleil.position.set(6, 9, 10); soleil.target.position.set(0.5, 0, -3); soleil.castShadow = true;
  soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.03;
  Object.assign(soleil.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 38 });
  scene.add(soleil, soleil.target);
  const rayon = new THREE.SpotLight(0xffd29a, 0, 0, 0.42, 0.3, 0);         /* la tache de soleil qui tombe de la fenêtre */
  rayon.position.set(-5, 5, -1.2); rayon.target.position.set(1.2, 0, 2.4); scene.add(rayon, rayon.target);
  const galerie = new THREE.PointLight(0xffe2b0, 0.3, 11, 1); galerie.position.set(1.8, 3.8, -8.2); scene.add(galerie);
  const fondGalerie = new THREE.PointLight(0xffe2b0, 0.2, 9, 1); fondGalerie.position.set(PX, 3.6, -15.5); scene.add(fondGalerie);
  const FROID = { ciel: new THREE.Color(0x7fa3c2), terre: new THREE.Color(0x2b3b48), soleil: new THREE.Color(0x7da0c4), fond: new THREE.Color(0x07141f), trait: new THREE.Color(0x5c3a30) };
  const CHAUD = { ciel: new THREE.Color(0xfff0d8), terre: new THREE.Color(0xb7a180), soleil: new THREE.Color(0xffdcae), fond: new THREE.Color(0x2a2118), trait: new THREE.Color(0xb24f31) };

  /* ---------- Fernando ---------- */
  let melangeur = null;
  new GLTFLoader().load('assets/modeles/fernando.glb', (g) => {
    const o = g.scene;
    o.traverse((n) => { if (n.name === 'Pistol') n.visible = false; if (n.isMesh) { n.castShadow = true; n.frustumCulled = false; } });
    const b = new THREE.Box3().setFromObject(o), k = 1.3 / Math.max(0.01, b.max.y - b.min.y);
    o.scale.setScalar(k); o.position.set(4.2, -b.min.y * k, -1.6); o.rotation.y = -0.55; scene.add(o);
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
  scene.updateMatrixWorld(true);
  const VUES = {
    salle: { cam: v3([0.3, 1.75, 5.7]), vise: v3([0.9, 1.6, MUR]) },
    cadran: { cam: v3([0.5, 2.05, 3.5]), vise: v3([-0.7, 1.15, 0.0]) },
    vitrine: { cam: vitrine.localToWorld(v3([0.35, 2.05, 1.5])), vise: vitrine.localToWorld(v3([0.02, 1.0, -0.02])) },
    porte: { cam: v3([PX, 1.7, -11.2]), vise: v3([PX, 1.5, -18]) }
  };
  const ANCRES = { cadran: cadran.localToWorld(v3([-0.86, 0.72, 0.3])), vitrine: vitrine.localToWorld(v3([0.5, 1.25, 0])), porte: v3([PX - 0.2, 3.1, -17.7]) };
  const reperes = {};
  racine.querySelectorAll('.v-repere').forEach((b) => { reperes[b.dataset.va] = b; });
  const pos = VUES.salle.cam.clone(), vis = VUES.salle.vise.clone(), but = new THREE.Vector3(), visee = new THREE.Vector3(), tmp = new THREE.Vector3();
  let portrait = false, large = 1, haut = 1, premier = true;
  const souris = { x: 0, y: 0 };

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
  const cliquables = [cadran, vitrine, suivante].concat(battants);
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

  let chaleur = etat.entre ? 1 : 0, lueur = 0, tour = 0, ouvert = 0, avant = performance.now();
  const vers = (a, b, k) => a + (b - a) * k;

  function image(maintenant) {
    requestAnimationFrame(image);
    const dt = Math.min((maintenant - avant) / 1000, 1); avant = maintenant;
    if (document.hidden) return;
    const k = calme || premier ? 1 : 1 - Math.exp(-dt * 3.2), kl = calme || premier ? 1 : 1 - Math.exp(-dt * 2);

    /* caméra : on glisse vers le point de vue ; sur un écran haut, on recule */
    const vue = VUES[etat.vue] || VUES.salle;
    visee.copy(vue.vise); but.copy(vue.cam);
    if (portrait) but.sub(visee).multiplyScalar(etat.vue === 'salle' ? 1.25 : 1.2).add(visee);
    if (!calme) { but.x += souris.x * 0.22; but.y -= souris.y * 0.1; }
    pos.lerp(but, k); vis.lerp(visee, k);
    camera.position.copy(pos); camera.lookAt(vis);

    /* ambiance : pénombre bleue avant 2006, soleil chaud après */
    chaleur = vers(chaleur, etat.entre ? 1 : 0, kl);
    ciel.color.lerpColors(FROID.ciel, CHAUD.ciel, chaleur); ciel.groundColor.lerpColors(FROID.terre, CHAUD.terre, chaleur); ciel.intensity = vers(0.95, 1.3, chaleur);
    soleil.color.lerpColors(FROID.soleil, CHAUD.soleil, chaleur); soleil.intensity = vers(0.45, 2.0, chaleur);
    rayon.intensity = vers(0.25, 1.5, chaleur); galerie.intensity = vers(0.5, 5, chaleur); fondGalerie.intensity = vers(0.2, 3.5, chaleur);
    fond.lerpColors(FROID.fond, CHAUD.fond, chaleur); M.trait.color.lerpColors(FROID.trait, CHAUD.trait, chaleur);
    ouvert = vers(ouvert, etat.entre ? 1 : 0, kl);
    battants[0].position.x = PX - 0.8 - ouvert * 1.62; battants[1].position.x = PX + 0.8 + ouvert * 1.62;

    /* le cadran et la lampe */
    tour = vers(tour, (V.ANNEES.indexOf(etat.annee) - (V.ANNEES.length - 1)) * 0.9, k); molette.rotation.y = tour;
    lueur = vers(lueur, etat.lampe ? 1 : 0, kl);
    lampe.intensity = lueur * 2.4; matAmpoule.emissiveIntensity = lueur * 2.2; matEmpreinte.opacity = lueur * 0.92;

    if (melangeur) melangeur.update(Math.min(dt, 0.1));
    rendu.render(scene, camera);

    /* étiquettes HTML : la puce se pose sur l'objet, le nom part à gauche (ou à droite) */
    if (etat.vue === 'salle' && !portrait) {
      for (const nom in ANCRES) {
        const b = reperes[nom]; if (!b) continue;
        tmp.copy(ANCRES[nom]).project(camera);
        const x = Math.max(120, Math.min(large - 120, (tmp.x * 0.5 + 0.5) * large)), y = Math.max(110, Math.min(haut - 120, (-tmp.y * 0.5 + 0.5) * haut));
        b.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) translate(' + (b.classList.contains('droite') ? '-0.4rem' : 'calc(-100% + 0.4rem)') + ',-50%)';
      }
    }
    if (premier) { premier = false; racine.dataset.rendu = '3d'; }
  }
  toile.addEventListener('webglcontextlost', (e) => { e.preventDefault(); delete racine.dataset.rendu; });
  requestAnimationFrame(image);
}
