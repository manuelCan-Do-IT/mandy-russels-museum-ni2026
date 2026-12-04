/*
 * L'arrivée : la scène de départ du musée, en 3D plein écran (three.js, hébergé dans assets/lib/three).
 *
 * Déroulé : une affiche (la Terre, le vaisseau, Fernando), puis le visiteur pilote le vaisseau
 * entre les rochers pendant que le saut se charge, puis le saut dans le temps, puis l'arrivée en 2006.
 * Rien n'est bloquant : les chocs ralentissent seulement la charge, et « Passer l'intro » reste affiché.
 *
 * Ce module ne gère que l'image. Les boutons, la fermeture et le mode sans 3D sont dans
 * arrivee-debut.js, qui fonctionne même si ce fichier ne se charge pas.
 * Modèles : assets/modeles (crédits dans assets/modeles/CREDITS.md).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const racine = document.getElementById('arrivee');
const pont = window.Arrivee;
if (racine && pont && pont.actif) lancer();

function lancer() {
  const canvas = racine.querySelector('canvas');
  const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let rendu;
  try {
    rendu = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return;   // pas de 3D sur cet appareil : l'affiche reste en version fixe
  }

  // ---------- Réglages ----------
  const DOSSIER = 'assets/modeles/';
  const ANNEE_DEPART = 2046, ANNEE_ARRIVEE = 2006;
  const DUREE_CHARGE = 10;                 // secondes de pilotage sans choc
  const PERTE_CHOC = 0.06;                 // part de charge perdue à chaque choc
  const V_AFFICHE = 5, V_PILOTE = 34, V_PLEIN = 64, V_SAUT = 620, V_ARRIVEE = 4;
  const DUREE_ACCEL = 2400, DUREE_ECLAIR = 420, DUREE_RETOUR = 1500;   // millisecondes
  const LONGUEUR = 340;                    // profondeur du champ de rochers
  const N_DECOR = 120;                     // rochers de décor, par forme
  const N_OBSTACLES = 16;
  const BRUME = 0x060b1f;

  const affAnnee = racine.querySelector('.arrivee-annee');
  const jauge = racine.querySelector('.jauge');
  const niveau = racine.querySelector('.jauge-niveau');
  const consigne = racine.querySelector('.arrivee-consigne');
  const voile = racine.querySelector('.arrivee-eclair');
  const rouge = racine.querySelector('.arrivee-choc');
  const CONSIGNE = consigne ? consigne.textContent : '';

  let graine = 20460;
  const alea = (a = 0, b = 1) => { graine = (graine * 1664525 + 1013904223) % 4294967296; return a + (graine / 4294967296) * (b - a); };
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));
  const doux = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const V3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);

  // Cadrages : où sont la caméra, le vaisseau et la Terre à chaque moment. « haut » = écran de téléphone.
  const PLANS = {
    large: {
      affiche:  { cam: V3([0, 1, 12]),    vise: V3([4, 0, -40]),   fov: 50, nef: V3([7.2, 3.6, -5]),  terre: V3([31, -10, -92]) },
      pilotage: { cam: V3([0, 2.6, 9.5]), vise: V3([0, -6, -40]),  fov: 62, nef: V3([0, 0, 0]),       terre: V3([0, 16, -200]) },
      arrive:   { cam: V3([-2, 1.5, 11]), vise: V3([3, -1, -40]),  fov: 52, nef: V3([5.2, 2.8, -4]),  terre: V3([27, -23, -74]) }
    },
    haut: {
      affiche:  { cam: V3([0, 0, 14]),    vise: V3([0, -3, -40]),  fov: 66, nef: V3([1.8, -1.6, -3]), terre: V3([5, -40, -92]) },
      pilotage: { cam: V3([0, 3, 12]),    vise: V3([0, 0.4, -40]), fov: 74, nef: V3([0, 0, 0]),       terre: V3([0, 20, -200]) },
      arrive:   { cam: V3([0, 0, 14]),    vise: V3([0, -3, -40]),  fov: 66, nef: V3([1.4, -2, -3]),   terre: V3([3, -44, -80]) }
    }
  };

  // ---------- Monde ----------
  rendu.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  rendu.setClearColor(0x000000, 0);
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  const monde = new THREE.Scene();
  monde.fog = new THREE.Fog(BRUME, 90, 300);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1500);
  monde.add(camera);

  monde.add(new THREE.HemisphereLight(0xa9c8ff, 0x10163a, 1.0));
  const soleil = new THREE.DirectionalLight(0xfff3df, 3.1);
  soleil.position.set(-9, 6, 10);
  monde.add(soleil);

  // Étoiles : un dôme lointain, en deux tailles.
  for (const [n, taille, opacite] of [[2400, 1.5, 0.85], [170, 2.8, 1]]) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = alea(-1, 1), a = alea(0, 6.2832), r = Math.sqrt(1 - u * u);
      pos[i * 3] = Math.cos(a) * r * 900; pos[i * 3 + 1] = u * 900; pos[i * 3 + 2] = Math.sin(a) * r * 900;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    monde.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xe4edff, size: taille, sizeAttenuation: false, fog: false, transparent: true, opacity: opacite })));
  }

  // La Terre : une sphère, la photo de la NASA dessus, et un halo bleu pour l'atmosphère.
  const terre = new THREE.Group();
  const matGlobe = new THREE.MeshStandardMaterial({ color: 0x2a5fc0, roughness: 0.9, metalness: 0, fog: false });
  const globe = new THREE.Mesh(new THREE.SphereGeometry(30, 96, 64), matGlobe);
  globe.rotation.y = -1.9;
  const ombrageHalo = {
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec3 vN; uniform float force; void main(){ float i = pow(clamp(0.62 - dot(vN, vec3(0.0, 0.0, 1.0)), 0.0, 1.0), 2.4); gl_FragColor = vec4(0.32, 0.62, 1.0, 1.0) * i * force; }'
  };
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(30, 64, 48),
    new THREE.ShaderMaterial({ ...ombrageHalo, uniforms: { force: { value: 1.5 } }, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })
  );
  halo.scale.setScalar(1.16);
  const lisere = new THREE.Mesh(
    new THREE.SphereGeometry(30, 64, 48),
    new THREE.ShaderMaterial({
      vertexShader: ombrageHalo.vertexShader,
      fragmentShader: 'varying vec3 vN; void main(){ float i = pow(1.0 - abs(vN.z), 3.2); gl_FragColor = vec4(0.38, 0.66, 1.0, 1.0) * i * 0.9; }',
      blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
    })
  );
  lisere.scale.setScalar(1.006);
  terre.add(globe, lisere, halo);
  terre.rotation.z = 0.32;
  monde.add(terre);

  // Rochers de décor et obstacles : au départ des formes simples, remplacées par les vrais modèles.
  const objet = new THREE.Object3D();
  const couleur = new THREE.Color();
  const formeSimple = new THREE.IcosahedronGeometry(1, 1);
  const matRoche = () => new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true });
  const decors = [];
  for (let f = 0; f < 2; f++) {
    const maille = new THREE.InstancedMesh(formeSimple, matRoche(), N_DECOR);
    const liste = [];
    for (let i = 0; i < N_DECOR; i++) {
      const angle = alea(0, 6.2832), rayon = 11 + Math.pow(alea(), 0.8) * 70;
      liste.push({
        x: Math.cos(angle) * rayon * 1.6, y: Math.sin(angle) * rayon * 0.75, z: alea(-LONGUEUR, 24),
        t: 0.5 + Math.pow(alea(), 3) * 5, a: alea(0, 6.2832), b: alea(0, 6.2832), va: alea(-0.4, 0.4), vb: alea(-0.4, 0.4)
      });
      const l = alea(0.45, 0.95);
      maille.setColorAt(i, couleur.setRGB(l, l * alea(0.9, 1), l * alea(0.82, 1)));
    }
    maille.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    maille.frustumCulled = false;
    maille.visible = false;
    monde.add(maille);
    decors.push({ maille, liste });
  }
  const obstacles = new THREE.InstancedMesh(formeSimple, matRoche(), N_OBSTACLES);
  const listeObstacles = [];
  for (let i = 0; i < N_OBSTACLES; i++) {
    listeObstacles.push({ x: 0, y: 0, z: 400, t: 0, a: alea(0, 6.2832), b: alea(0, 6.2832), va: alea(-0.9, 0.9), vb: alea(-0.9, 0.9), touche: false });
    obstacles.setColorAt(i, couleur.setRGB(1, alea(0.78, 0.9), alea(0.62, 0.78)));
  }
  obstacles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  obstacles.frustumCulled = false;
  obstacles.visible = false;
  monde.add(obstacles);

  // Traits de vitesse : discrets pendant le pilotage, très longs pendant le saut.
  const N_TRAITS = 300;
  const traits = [];
  const posTraits = new Float32Array(N_TRAITS * 6);
  for (let i = 0; i < N_TRAITS; i++) {
    const angle = alea(0, 6.2832), rayon = alea(4, 50);
    traits.push({ x: Math.cos(angle) * rayon * 1.6, y: Math.sin(angle) * rayon * 0.85, z: alea(-LONGUEUR, 20) });
  }
  const geoTraits = new THREE.BufferGeometry();
  geoTraits.setAttribute('position', new THREE.BufferAttribute(posTraits, 3));
  const matTraits = new THREE.LineBasicMaterial({ color: 0xc4e2ff, transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
  const lignes = new THREE.LineSegments(geoTraits, matTraits);
  lignes.frustumCulled = false;
  monde.add(lignes);

  // Le vaisseau : « nef » se déplace et s'oriente, « coque » se penche dans les virages.
  const nef = new THREE.Group();
  const coque = new THREE.Group();
  nef.add(coque);
  function pastille(c1, c2) {   // un disque lumineux aux bords doux
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, c1); g.addColorStop(0.35, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }
  const feu = new THREE.Sprite(new THREE.SpriteMaterial({ map: pastille('rgba(255,255,255,1)', 'rgba(120,200,255,0.55)'), blending: THREE.AdditiveBlending, depthWrite: false, fog: false, transparent: true }));
  const flamme = new THREE.Mesh(
    new THREE.ConeGeometry(0.2, 1, 14, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })
  );
  flamme.rotation.x = -Math.PI / 2;   // la pointe vers l'arrière
  const lueur = new THREE.PointLight(0x8fd0ff, 6, 16);
  nef.add(feu, flamme, lueur);
  monde.add(nef);

  // Fernando : attaché à la caméra, au premier plan en bas à droite.
  // Il est dessiné à part, par-dessus la scène, pour qu'aucun rocher ne passe devant lui.
  const coin = new THREE.Group();
  const premierPlan = new THREE.Scene();
  const cameraCoin = new THREE.PerspectiveCamera(40, 1, 0.1, 40);
  const lumiereCoin = new THREE.DirectionalLight(0xfff3df, 2.7);
  lumiereCoin.position.set(-4, 5, 6);
  const refletTerre = new THREE.DirectionalLight(0x6fb1ff, 2.2);
  refletTerre.position.set(-6, 1, -5);
  premierPlan.add(new THREE.HemisphereLight(0xbcd4ff, 0x1a2350, 1.2), lumiereCoin, refletTerre, coin);
  rendu.autoClear = false;
  let melangeur = null, salut = null, repos = null;

  // ---------- Chargement des modèles ----------
  const chargeur = new GLTFLoader();
  const modele = (f) => new Promise((ok) => chargeur.load(DOSSIER + f, ok, undefined, () => ok(null)));
  const photo = new Promise((ok) => new THREE.TextureLoader().load(DOSSIER + 'terre.jpg', ok, undefined, () => ok(null)));

  function adoucir(o) {   // sans décor à refléter, un métal paraît noir : on le rend mat
    o.traverse((m) => { if (m.isMesh && m.material) { m.material.metalness = 0.05; m.material.roughness = 0.62; } });
  }
  function formeDe(gltf) {   // la forme d'un rocher, ramenée à un rayon de 1
    let m = null;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => { if (o.isMesh && !m) m = o; });
    if (!m) return null;
    const g = m.geometry.clone().applyMatrix4(m.matrixWorld);
    g.center(); g.computeBoundingSphere();
    const k = 1 / g.boundingSphere.radius;
    g.scale(k, k, k);
    m.material.metalness = 0; m.material.roughness = 1;
    return { g, mat: m.material };
  }

  let pret = false, departDemande = false;
  Promise.all([modele('vaisseau.glb'), modele('fernando.glb'), modele('rocher-1.glb'), modele('rocher-4.glb'), photo]).then(([v, f, r1, r4, image]) => {
    if (image) {
      image.colorSpace = THREE.SRGBColorSpace;
      image.anisotropy = Math.min(8, rendu.capabilities.getMaxAnisotropy());
      matGlobe.map = image; matGlobe.color.set(0xffffff); matGlobe.needsUpdate = true;
    }
    if (v) {
      adoucir(v.scene);
      const boite = new THREE.Box3().setFromObject(v.scene);
      const dim = boite.getSize(new THREE.Vector3());
      v.scene.position.sub(boite.getCenter(new THREE.Vector3()));
      const pivot = new THREE.Group();
      pivot.add(v.scene);
      pivot.scale.setScalar(4.2 / Math.max(dim.x, dim.y, dim.z));
      coque.add(pivot);
    } else {
      const secours = new THREE.Mesh(new THREE.ConeGeometry(0.6, 2.8, 6), new THREE.MeshStandardMaterial({ color: 0xe9effc, roughness: 0.5, flatShading: true }));
      secours.rotation.x = Math.PI / 2;
      coque.add(secours);
    }
    const formes = [r1 && formeDe(r1), r4 && formeDe(r4)];
    decors.forEach((d, i) => {
      const forme = formes[i] || formes[0] || formes[1];
      if (forme) { d.maille.geometry = forme.g; d.maille.material = forme.mat; }
      d.maille.visible = true;
    });
    const dure = formes[0] || formes[1];
    if (dure) { obstacles.geometry = dure.g; obstacles.material = dure.mat.clone(); }
    obstacles.visible = true;
    if (f) {
      adoucir(f.scene);
      const arme = f.scene.getObjectByName('Pistol');   // un musée n'a pas besoin d'arme
      if (arme) arme.visible = false;
      const boite = new THREE.Box3().setFromObject(f.scene);
      const dim = boite.getSize(new THREE.Vector3()), centre = boite.getCenter(new THREE.Vector3());
      f.scene.position.set(-centre.x, -boite.min.y, -centre.z);
      const pivot = new THREE.Group();
      pivot.add(f.scene);
      pivot.scale.setScalar(1 / dim.y);   // hauteur 1, les pieds à l'origine
      coin.add(pivot);
      melangeur = new THREE.AnimationMixer(f.scene);
      const clip = (nom) => f.animations.find((a) => a.name.endsWith('|' + nom));
      if (clip('Wave')) { salut = melangeur.clipAction(clip('Wave')); salut.setLoop(THREE.LoopRepeat, 2); salut.clampWhenFinished = true; }
      if (clip('Idle')) repos = melangeur.clipAction(clip('Idle'));
      melangeur.addEventListener('finished', () => { if (repos && salut) { repos.reset().play(); salut.crossFadeTo(repos, 0.5, false); } });
      saluer();
    }
    demarrer();
  });
  setTimeout(demarrer, 6000);   // si un fichier traîne, on montre quand même la scène

  function saluer() {
    if (!melangeur) return;
    if (calme) { if (salut) { salut.play(); melangeur.setTime(0.6); } return; }
    if (repos) repos.stop();
    if (salut) salut.reset().play(); else if (repos) repos.play();
  }

  // ---------- État ----------
  let mode = 'affiche', vitesse = V_AFFICHE, charge = 0, choc = 0, temps = 0, saut = null, haut = false;
  let cibleX = 0, cibleY = 0, visX = 0, visY = 0, message = 0;
  const touches = {};
  const cur = { cam: new THREE.Vector3(), vise: new THREE.Vector3(), nef: new THREE.Vector3(), terre: new THREE.Vector3(), fov: 50, coinY: 0 };
  const dir = new THREE.Vector3(), aide = new THREE.Object3D(), tmp = new THREE.Vector3();

  const plan = () => PLANS[haut ? 'haut' : 'large'][mode === 'saut' ? 'pilotage' : mode];
  function caler() {   // place tout d'un coup, sans transition
    const p = plan();
    cur.cam.copy(p.cam); cur.vise.copy(p.vise); cur.nef.copy(p.nef); cur.terre.copy(p.terre); cur.fov = p.fov;
    cur.coinY = (mode === 'affiche' || mode === 'arrive') ? 0 : 1;
    nef.position.copy(cur.nef); terre.position.copy(cur.terre);
    orienter(1);
  }
  function orienter(k) {
    if (mode === 'pilotage' || mode === 'saut') dir.set(0, 0, -1);
    else dir.copy(terre.position).sub(nef.position).normalize();
    aide.position.copy(nef.position);
    aide.lookAt(tmp.copy(nef.position).add(dir));
    nef.quaternion.slerp(aide.quaternion, k);
  }
  const ecrireAnnee = (a) => { if (affAnnee && affAnnee.textContent !== String(a)) affAnnee.textContent = a; };
  function ecrireCharge() {
    if (niveau) niveau.style.transform = 'scaleX(' + charge.toFixed(3) + ')';
    const pc = String(Math.round(charge * 10) * 10);
    if (jauge && jauge.getAttribute('aria-valuenow') !== pc) jauge.setAttribute('aria-valuenow', pc);
  }
  function dire(t, duree) {
    if (!consigne || consigne.textContent === t) return;
    consigne.textContent = t; message = duree || 0;
  }

  function semer(o, loin) {   // replace un obstacle devant le vaisseau
    const vise = alea() < 0.5;
    const lx = haut ? 3.2 : 7.2, ly = haut ? 4.2 : 3.4;
    o.x = vise ? borne(nef.position.x + alea(-1.6, 1.6), -lx, lx) : alea(-lx, lx);
    o.y = vise ? borne(nef.position.y + alea(-1.2, 1.2), -ly, ly) : alea(-ly, ly);
    o.z = loin;
    o.t = alea(1.1, 2.3);
    o.touche = false; o.eclat = 0;
  }

  function image(dt) {
    temps += dt;
    const p = plan();
    const pilote = mode === 'pilotage';
    const k = 1 - Math.exp(-dt * 2.6);

    // Vitesse et charge du saut.
    if (mode !== 'saut') {
      const voulue = pilote ? V_PILOTE + (V_PLEIN - V_PILOTE) * charge : (mode === 'arrive' ? V_ARRIVEE : V_AFFICHE);
      vitesse += (voulue - vitesse) * k;
    }
    const poussee = borne((vitesse - V_PLEIN) / (V_SAUT - V_PLEIN), 0, 1);
    const avance = vitesse * dt;
    if (pilote) {
      charge = Math.min(1, charge + dt / DUREE_CHARGE);
      ecrireCharge();
      if (message > 0) { message -= dt; if (message <= 0) dire(CONSIGNE); }
      else if (charge > 0.82) dire('Saut imminent');
      if (charge >= 1) sauter();
    }

    // Cadrage : tout glisse doucement vers sa place.
    cur.cam.lerp(p.cam, k); cur.vise.lerp(p.vise, k); cur.nef.lerp(p.nef, k);
    cur.fov += (p.fov - cur.fov) * k;
    tmp.copy(p.terre);
    if (pilote || mode === 'saut') tmp.z += charge * 60 + (saut ? saut.elan * 105 : 0);   // la Terre grossit : on fonce dessus
    cur.terre.lerp(tmp, saut ? Math.min(1, k * 3) : k * 0.7);
    terre.position.copy(cur.terre);
    globe.rotation.y += dt * 0.02;

    // Pilotage : la souris ou le doigt donnent la cible, le clavier la déplace.
    if (pilote) {
      const pas = dt * 1.9;
      if (touches.gauche) cibleX -= pas; if (touches.droite) cibleX += pas;
      if (touches.haut) cibleY -= pas; if (touches.bas) cibleY += pas;
      cibleX = borne(cibleX, -1, 1); cibleY = borne(cibleY, -1, 1);
    }
    const recul = cur.cam.z - cur.nef.z;
    const demiH = Math.tan(THREE.MathUtils.degToRad(p.fov / 2)) * recul, demiL = demiH * camera.aspect;
    const ampX = pilote ? Math.min(7.4, demiL * 0.8) : (mode === 'saut' ? 0 : 0.45);
    const ampY = pilote ? Math.min(3.6, demiH * 0.6) : (mode === 'saut' ? 0 : 0.3);
    const vx = cibleX * ampX, vy = -cibleY * ampY;
    const suivi = 1 - Math.exp(-dt * 6);
    const ecartX = vx - visX, ecartY = vy - visY;
    visX += ecartX * suivi; visY += ecartY * suivi;
    const tremble = poussee * 0.07 + choc * 0.25;
    nef.position.set(
      cur.nef.x + visX + alea(-tremble, tremble),
      cur.nef.y + visY + Math.sin(temps * 1.3) * 0.14 + alea(-tremble, tremble),
      cur.nef.z
    );
    orienter(k);
    coque.rotation.set(-ecartY * 0.09, 0, borne(ecartX * 0.13, -0.9, 0.9) + Math.sin(temps * 0.9) * 0.04);
    const jet = pilote ? 0.7 + charge * 0.8 : (mode === 'saut' ? 1.6 + poussee * 5 : 0.45);
    flamme.scale.set(1 + poussee, jet, 1 + poussee);
    flamme.position.set(0, 0, -1.6 - jet / 2);
    feu.position.set(0, 0, -1.75);
    feu.scale.setScalar(0.6 + jet * 0.45 + Math.sin(temps * 31) * 0.05);
    lueur.position.set(0, 0, -2);
    lueur.intensity = 5 + jet * 6;

    // Rochers de décor.
    for (const d of decors) {
      for (let i = 0; i < d.liste.length; i++) {
        const o = d.liste[i];
        o.z += avance;
        if (o.z > 26) o.z -= LONGUEUR + 26;
        objet.position.set(o.x, o.y, o.z);
        objet.rotation.set(o.a + temps * o.va, o.b + temps * o.vb, 0);
        objet.scale.setScalar(o.t);
        objet.updateMatrix();
        d.maille.setMatrixAt(i, objet.matrix);
      }
      d.maille.instanceMatrix.needsUpdate = true;
    }

    // Obstacles : ils traversent le couloir du vaisseau. Un choc ralentit la charge, rien de plus.
    for (let i = 0; i < N_OBSTACLES; i++) {
      const o = listeObstacles[i];
      if (o.z < 300) {
        o.z += avance;
        if (pilote && !o.touche && Math.abs(o.z - nef.position.z) < o.t * 0.75 + 0.9) {
          const dx = o.x - nef.position.x, dy = o.y - nef.position.y, r = o.t * 0.78 + 1.05;
          if (dx * dx + dy * dy < r * r) {
            o.touche = true; o.eclat = 1; choc = 1;
            charge = Math.max(0, charge - PERTE_CHOC);
            dire('Touché : la charge ralentit', 1.3);
          }
        }
        if (o.eclat > 0) o.eclat = Math.max(0, o.eclat - dt * 5);   // un rocher touché se brise aussitôt
        if (o.z > 7) { if (pilote) semer(o, -alea(230, 300)); else { o.z = 400; o.t = 0; } }
      }
      objet.position.set(o.x, o.y, o.z);
      objet.rotation.set(o.a + temps * o.va, o.b + temps * o.vb, 0);
      // Une fois le vaisseau dépassé, le rocher s'efface avant d'arriver sur la caméra.
      objet.scale.setScalar(o.t * (o.touche ? o.eclat : 1) * borne((7 - o.z) / 4.5, 0, 1));
      objet.updateMatrix();
      obstacles.setMatrixAt(i, objet.matrix);
    }
    obstacles.instanceMatrix.needsUpdate = true;
    choc = Math.max(0, choc - dt * 2.4);
    if (rouge) rouge.style.opacity = (choc * 0.9).toFixed(2);

    // Traits de vitesse.
    matTraits.opacity = (pilote ? 0.16 + charge * 0.14 : 0) + poussee * 0.8;
    if (matTraits.opacity > 0.01) {
      const longueur = 1.2 + vitesse * 0.075;
      for (let i = 0; i < N_TRAITS; i++) {
        const t = traits[i];
        t.z += avance * 1.25;
        if (t.z > 22) t.z -= LONGUEUR + 22;
        posTraits.set([t.x, t.y, t.z, t.x, t.y, t.z - longueur], i * 6);
      }
      geoTraits.attributes.position.needsUpdate = true;
    }

    // Caméra.
    camera.fov = cur.fov + poussee * 42;
    camera.position.set(cur.cam.x + nef.position.x * (pilote ? 0.22 : 0) + alea(-choc, choc) * 0.3, cur.cam.y + (pilote ? visY * 0.15 : 0) + alea(-choc, choc) * 0.3, cur.cam.z);
    camera.lookAt(tmp.copy(cur.vise).setX(cur.vise.x + (pilote ? visX * 0.22 : 0)));
    camera.updateProjectionMatrix();

    // Fernando, calé dans le coin en bas à droite, quelle que soit la taille de l'écran.
    const montre = mode === 'affiche' || mode === 'arrive';
    cur.coinY += ((montre ? 0 : 1) - cur.coinY) * Math.min(1, k * 2.5);
    const prof = 5, cH = Math.tan(THREE.MathUtils.degToRad(cameraCoin.fov / 2)) * prof, cL = cH * cameraCoin.aspect;
    const tailleF = haut ? cH * 0.5 : cH * 0.86;
    coin.visible = cur.coinY < 0.98;
    coin.position.set(cL - tailleF * (haut ? 0.42 : 0.62), -cH * 1.03 - cur.coinY * tailleF * 1.4, -prof);
    coin.scale.setScalar(tailleF);
    coin.rotation.y = -0.55;
    if (melangeur && !calme) melangeur.update(dt);

    rendu.clear();
    rendu.render(monde, camera);
    if (coin.visible) { rendu.clearDepth(); rendu.render(premierPlan, cameraCoin); }
  }

  // ---------- Le saut dans le temps ----------
  function sauter() {
    if (saut) return;
    mode = 'saut'; charge = 1; ecrireCharge();
    racine.setAttribute('data-etat', 'saut');
    pont.annoncer('Le vaisseau accélère et remonte le temps.');
    dire('Saut dans le temps');
    saut = { debut: performance.now(), bascule: false, minuteur: 0, elan: 0 };
    saut.minuteur = setTimeout(terminer, DUREE_ACCEL + DUREE_ECLAIR + DUREE_RETOUR + 700);
  }
  function avancer(maintenant) {
    if (!saut) return;
    const t = maintenant - saut.debut;
    if (t < DUREE_ACCEL) {
      const q = t / DUREE_ACCEL;
      vitesse = V_PLEIN + (V_SAUT - V_PLEIN) * q * q;
      saut.elan = q * q;
      ecrireAnnee(Math.round(ANNEE_DEPART + (ANNEE_ARRIVEE - ANNEE_DEPART) * doux(q)));
      voile.style.opacity = Math.max(0, (q - 0.8) / 0.2).toFixed(2);
    } else if (t < DUREE_ACCEL + DUREE_ECLAIR) {
      voile.style.opacity = 1; ecrireAnnee(ANNEE_ARRIVEE);
      if (!saut.bascule) { saut.bascule = true; poser(); }
    } else if (t < DUREE_ACCEL + DUREE_ECLAIR + DUREE_RETOUR) {
      const q = (t - DUREE_ACCEL - DUREE_ECLAIR) / DUREE_RETOUR;
      voile.style.opacity = (1 - doux(q)).toFixed(2);
    } else terminer();
  }
  function poser() {   // sous l'éclair blanc, on change de décor : la Terre de 2006 est là
    mode = 'arrive'; vitesse = V_ARRIVEE; choc = 0;
    cibleX = 0; cibleY = 0; visX = 0; visY = 0;
    for (const o of listeObstacles) { o.z = 400; o.t = 0; }
    caler();
    ecrireAnnee(ANNEE_ARRIVEE);
  }
  function terminer() {
    if (!saut) return;
    clearTimeout(saut.minuteur);
    if (!saut.bascule) poser();
    saut = null;
    voile.style.opacity = 0;
    saluer();
    pont.arrive();
    if (calme) image(0);
  }

  // ---------- Boucle ----------
  let enAttente = 0, dernier = 0, arrete = false;
  function boucle(t) {
    enAttente = 0;
    const dt = dernier ? Math.min(0.1, (t - dernier) / 1000) : 0.016;
    dernier = t;
    avancer(t);
    image(dt);
    planifier();
  }
  function planifier() {
    if (enAttente || arrete || calme || !pret) return;
    if (document.hidden) { dernier = 0; return; }
    enAttente = requestAnimationFrame(boucle);
  }
  function taille() {
    const w = Math.max(1, racine.clientWidth), h = Math.max(1, racine.clientHeight);
    rendu.setSize(w, h, false);
    camera.aspect = w / h;
    cameraCoin.aspect = w / h; cameraCoin.updateProjectionMatrix();
    const avant = haut;
    haut = w / h < 0.95;
    if (avant !== haut) caler();
    camera.updateProjectionMatrix();
    if (pret && (calme || !enAttente)) image(0);
  }
  function demarrer() {
    if (pret || arrete) return;
    pret = true;
    taille(); caler(); image(0);
    racine.setAttribute('data-rendu', '3d');
    planifier();
    if (departDemande) partir();
  }

  function partir() {
    if (!pret) { departDemande = true; return; }
    if (mode !== 'affiche') return;
    if (calme) {   // moins de mouvement demandé : pas de pilotage, on arrive directement
      mode = 'arrive'; caler(); ecrireAnnee(ANNEE_ARRIVEE); saluer(); pont.arrive(); image(0);
      return;
    }
    mode = 'pilotage'; charge = 0; cibleX = 0; cibleY = 0;
    racine.setAttribute('data-etat', 'pilotage');
    pont.annoncer('Pilotez le vaisseau avec la souris, le doigt ou les flèches du clavier. Le saut se déclenche tout seul.');
    listeObstacles.forEach((o, i) => semer(o, -110 - i * 15));
    racine.focus({ preventScroll: true });
  }

  // ---------- Commandes ----------
  const CLAVIER = { ArrowLeft: 'gauche', ArrowRight: 'droite', ArrowUp: 'haut', ArrowDown: 'bas', q: 'gauche', a: 'gauche', d: 'droite', z: 'haut', w: 'haut', s: 'bas' };
  function touche(ev, appui) {
    const sens = CLAVIER[ev.key] || CLAVIER[String(ev.key).toLowerCase()];
    if (!sens || mode !== 'pilotage') return;
    touches[sens] = appui;
    if (ev.key.startsWith('Arrow')) ev.preventDefault();
  }
  const surAppui = (ev) => touche(ev, true), surRelache = (ev) => touche(ev, false);
  function pointeur(ev) {
    cibleX = borne((ev.clientX / racine.clientWidth - 0.5) * 2.2, -1, 1);
    cibleY = borne((ev.clientY / racine.clientHeight - 0.5) * 2.2, -1, 1);
  }
  window.addEventListener('keydown', surAppui);
  window.addEventListener('keyup', surRelache);
  window.addEventListener('resize', taille);
  racine.addEventListener('pointermove', pointeur);
  racine.addEventListener('pointerdown', pointeur);
  document.addEventListener('visibilitychange', planifier);

  pont.scene = {
    partir,
    arreter() {
      arrete = true;
      if (enAttente) cancelAnimationFrame(enAttente);
      if (saut) clearTimeout(saut.minuteur);
      window.removeEventListener('keydown', surAppui);
      window.removeEventListener('keyup', surRelache);
      window.removeEventListener('resize', taille);
      rendu.dispose();
    }
  };
  taille();
}
