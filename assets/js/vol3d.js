/*
 * La scène du vaisseau en vraie 3D (three.js, hébergé dans assets/lib/three).
 *
 * Ce module remplace la scène 2D de vol.js quand le navigateur sait faire de la 3D.
 * Sinon (pas de WebGL, ou visiteur qui a demandé moins de mouvement), la 2D reste.
 * Il offre les mêmes commandes : Vol.partir, Vol.poser, Vol.attente.
 *
 * Modèles 3D : décrits dans assets/modeles/modeles.json. Sans modèle, des formes
 * provisoires sont utilisées (vaisseau en volumes simples, rochers fabriqués par le code).
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = document.getElementById('scene-vol');
const canvas = scene && scene.querySelector('canvas.vol-3d');
const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const avant = window.Vol;   // la scène 2D, déjà en place

const dejaArrive = document.documentElement.classList.contains('arrive');   // la scène est masquée : inutile de la lancer
if (dejaArrive) { /* rien */ }
else if (scene && canvas && !calme && !(avant && avant.etat && avant.etat().mode === 'saut')) demarrer();
else if (scene) scene.setAttribute('data-rendu', '2d');

function demarrer() {
  let rendu;
  try {
    rendu = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    scene.setAttribute('data-rendu', '2d');
    return;   // pas de 3D sur cet appareil : la scène 2D prend la place
  }

  // ---------- Réglages ----------
  const FOND = 0x050a1c;
  const V_CROISIERE = 16, V_SAUT = 560, V_ARRIVEE = 5;        // unités par seconde
  const DUREE_ACCEL = 2600, DUREE_ECLAIR = 350, DUREE_ARRIVEE = 1100, PAUSE_FIN = 800;   // millisecondes
  const LONGUEUR = 320;      // profondeur du champ de rochers
  const N_ROCHERS = 180;     // par forme (3 formes)
  const TERRE_LOIN = -250, TERRE_PRES = -105;

  const affAnnee = scene.querySelector('.vol-annee');
  const affEtat = scene.querySelector('.vol-etat');
  const boutonPasser = scene.querySelector('.vol-passer');
  const voile = scene.querySelector('.vol-eclair');
  const ecrireAnnee = (a) => { if (affAnnee && affAnnee.textContent !== String(a)) affAnnee.textContent = a; };
  const dire = (t) => { if (affEtat) affEtat.textContent = t; };
  const eclairer = (v) => { if (voile) voile.style.opacity = v; };

  // Hasard reproductible : la scène est la même à chaque visite.
  let graine = 20460;
  const alea = (a = 0, b = 1) => { graine = (graine * 1664525 + 1013904223) % 4294967296; return a + (graine / 4294967296) * (b - a); };

  // ---------- Monde ----------
  rendu.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  rendu.toneMapping = THREE.ACESFilmicToneMapping;
  const monde = new THREE.Scene();
  monde.background = new THREE.Color(FOND);
  monde.fog = new THREE.Fog(FOND, 70, 270);
  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 1200);

  monde.add(new THREE.HemisphereLight(0x9cc4ff, 0x0a1030, 1.1));
  const soleil = new THREE.DirectionalLight(0xfff1dc, 2.4);
  soleil.position.set(-7, 9, 6);
  monde.add(soleil);

  // Étoiles : un grand dôme de points, qui ne bouge pas.
  {
    const n = 2200, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const u = alea(-1, 1), a = alea(0, 6.2832), r = Math.sqrt(1 - u * u);
      pos[i * 3] = Math.cos(a) * r * 800; pos[i * 3 + 1] = u * 800; pos[i * 3 + 2] = Math.sin(a) * r * 800;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    monde.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xdfeaff, size: 1.7, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.9 })));
  }

  // La Terre : texture dessinée par le code (à remplacer par une vraie image si on en dépose une).
  const terre = new THREE.Group();
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(30, 64, 40),
    new THREE.MeshStandardMaterial({ map: textureTerre(), roughness: 0.85, metalness: 0, fog: false })
  );
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(32.5, 48, 32),
    new THREE.MeshBasicMaterial({ color: 0x5fa8ff, transparent: true, opacity: 0.22, side: THREE.BackSide, blending: THREE.AdditiveBlending, fog: false, depthWrite: false })
  );
  terre.add(globe, halo);
  // La vraie photo de la Terre remplace le dessin dès qu'elle est chargée (crédit dans assets/modeles/CREDITS.md).
  new THREE.TextureLoader().load('assets/modeles/terre.jpg', (photo) => {
    photo.colorSpace = THREE.SRGBColorSpace;
    globe.material.map = photo; globe.material.needsUpdate = true;
  });
  terre.position.set(0, 4, TERRE_LOIN);
  terre.rotation.z = 0.35;
  monde.add(terre);

  function textureTerre() {
    const c = document.createElement('canvas'); c.width = 1024; c.height = 512;
    const x = c.getContext('2d');
    const mer = x.createLinearGradient(0, 0, 0, 512);
    mer.addColorStop(0, '#0d3f8f'); mer.addColorStop(0.5, '#1b63c4'); mer.addColorStop(1, '#0d3f8f');
    x.fillStyle = mer; x.fillRect(0, 0, 1024, 512);
    // Continents : des amas de taches vertes et ocre.
    for (let k = 0; k < 9; k++) {
      const cx = alea(60, 964), cy = alea(110, 400), taille = alea(40, 105);
      for (let i = 0; i < 46; i++) {
        const a = alea(0, 6.2832), d = Math.pow(alea(), 0.6) * taille;
        x.fillStyle = alea() < 0.3 ? '#b99a5b' : (alea() < 0.5 ? '#3f9a5c' : '#2f7d4a');
        x.beginPath();
        x.ellipse(cx + Math.cos(a) * d * 1.5, cy + Math.sin(a) * d * 0.8, alea(8, 30), alea(6, 20), a, 0, 6.2832);
        x.fill();
      }
    }
    x.fillStyle = '#eef4ff'; x.fillRect(0, 0, 1024, 26); x.fillRect(0, 490, 1024, 22);   // glaces des pôles
    for (let i = 0; i < 70; i++) {                                                        // nuages
      x.fillStyle = 'rgba(255, 255, 255, ' + alea(0.12, 0.4) + ')';
      x.beginPath(); x.ellipse(alea(0, 1024), alea(40, 472), alea(30, 110), alea(5, 14), alea(-0.3, 0.3), 0, 6.2832); x.fill();
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  // Rochers : trois formes fabriquées par le code, répétées des centaines de fois.
  const rochers = [];
  const objet = new THREE.Object3D();
  for (let f = 0; f < 3; f++) {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
      // Le relief dépend de la position : les sommets partagés restent collés.
      const h = Math.sin(vx * 7.1 + f * 3) * Math.cos(vy * 5.3 + f) * Math.sin(vz * 6.7 - f * 2);
      const k = 1 + h * 0.34;
      p.setXYZ(i, vx * k * (1 + f * 0.12), vy * k, vz * k * (1 - f * 0.1));
    }
    g.computeVertexNormals();
    const maille = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, flatShading: true }), N_ROCHERS);
    const couleur = new THREE.Color();
    const liste = [];
    for (let i = 0; i < N_ROCHERS; i++) {
      const angle = alea(0, 6.2832), rayon = 5.5 + Math.pow(alea(), 0.75) * 62;
      liste.push({
        x: Math.cos(angle) * rayon * 1.7, y: Math.sin(angle) * rayon * 0.8, z: alea(-LONGUEUR, 20),
        t: 0.35 + Math.pow(alea(), 3) * 4.2, a: alea(0, 6.2832), b: alea(0, 6.2832), va: alea(-0.5, 0.5), vb: alea(-0.5, 0.5)
      });
      couleur.setHSL(alea(0.05, 0.12), alea(0.08, 0.25), alea(0.13, 0.3));
      maille.setColorAt(i, couleur);
    }
    maille.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    maille.frustumCulled = false;
    monde.add(maille);
    rochers.push({ maille, liste });
  }

  // Traits de vitesse, visibles seulement pendant le saut.
  const N_TRAITS = 280;
  const traits = [];
  const posTraits = new Float32Array(N_TRAITS * 6);
  for (let i = 0; i < N_TRAITS; i++) {
    const angle = alea(0, 6.2832), rayon = alea(3, 46);
    traits.push({ x: Math.cos(angle) * rayon * 1.6, y: Math.sin(angle) * rayon * 0.85, z: alea(-LONGUEUR, 20) });
  }
  const geoTraits = new THREE.BufferGeometry();
  geoTraits.setAttribute('position', new THREE.BufferAttribute(posTraits, 3));
  const matTraits = new THREE.LineBasicMaterial({ color: 0xbfe0ff, transparent: true, opacity: 0, fog: false, blending: THREE.AdditiveBlending, depthWrite: false });
  const lignes = new THREE.LineSegments(geoTraits, matTraits);
  lignes.frustumCulled = false;
  monde.add(lignes);

  // Le vaisseau. Formes provisoires, remplacées par un modèle .glb s'il y en a un.
  const vaisseau = new THREE.Group();
  const coque = new THREE.Group();
  vaisseau.add(coque);
  {
    const blanc = new THREE.MeshStandardMaterial({ color: 0xe9effc, roughness: 0.45, metalness: 0.35, flatShading: true });
    const gris = new THREE.MeshStandardMaterial({ color: 0x93a4c8, roughness: 0.6, metalness: 0.3, flatShading: true });
    const corps = new THREE.Mesh(new THREE.ConeGeometry(0.5, 2.6, 6), blanc);
    corps.rotation.x = -Math.PI / 2;
    const ailes = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 0.8), gris);
    ailes.position.set(0, -0.05, 0.75);
    const derive = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.6, 0.7), gris);
    derive.position.set(0, 0.3, 0.9);
    const verriere = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), new THREE.MeshStandardMaterial({ color: 0x2a5bd0, emissive: 0x16357f, roughness: 0.2 }));
    verriere.scale.set(1, 0.7, 1.8); verriere.position.set(0, 0.2, -0.15);
    coque.add(corps, ailes, derive, verriere);
  }
  const flamme = new THREE.Mesh(
    new THREE.ConeGeometry(0.3, 1.6, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x9fdcff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })
  );
  flamme.rotation.x = Math.PI / 2;
  const lueur = new THREE.PointLight(0x8fd0ff, 8, 14);
  lueur.position.set(0, 0, 1.6);
  vaisseau.add(flamme, lueur);
  monde.add(vaisseau);

  fetch('assets/modeles/modeles.json').then((r) => (r.ok ? r.json() : {})).then((liste) => {
    const m = liste && liste.vaisseau;
    if (!m || !m.fichier) return;
    new GLTFLoader().load('assets/modeles/' + m.fichier, (gltf) => {
      const modele = gltf.scene;
      modele.traverse((o) => { if (o.isMesh && o.material) { o.material.metalness = 0.05; o.material.roughness = 0.62; } });
      const boite = new THREE.Box3().setFromObject(modele);
      const dim = boite.getSize(new THREE.Vector3()), centre = boite.getCenter(new THREE.Vector3());
      const k = (m.taille || 3) / Math.max(dim.x, dim.y, dim.z);
      modele.position.sub(centre);
      const pivot = new THREE.Group();
      pivot.add(modele);
      pivot.scale.setScalar(k);
      pivot.rotation.y = THREE.MathUtils.degToRad(m.rotationY || 0);
      coque.clear();
      coque.add(pivot);
    });
  }).catch(() => { /* pas de liste de modèles : on garde les formes provisoires */ });

  // ---------- État ----------
  let mode = 'croisiere', annee = 2046, vitesse = V_CROISIERE, saut = null;
  let cibleX = 0, cibleY = 0, visX = 0, visY = 0, large = 0, temps = 0;

  function placerTerre(p) {   // p = 0 (au loin) à 1 (arrivée)
    terre.position.z = TERRE_LOIN + (TERRE_PRES - TERRE_LOIN) * p;
    terre.position.y = 4 - 6 * p;
  }

  function image(dt) {
    temps += dt;
    const avance = vitesse * dt;
    const poussee = Math.max(0, Math.min(1, (vitesse - V_CROISIERE) / (V_SAUT - V_CROISIERE)));

    for (const r of rochers) {
      for (let i = 0; i < r.liste.length; i++) {
        const o = r.liste[i];
        o.z += avance;
        if (o.z > 22) o.z -= LONGUEUR + 22;
        objet.position.set(o.x, o.y, o.z);
        objet.rotation.set(o.a + temps * o.va, o.b + temps * o.vb, 0);
        objet.scale.setScalar(o.t);
        objet.updateMatrix();
        r.maille.setMatrixAt(i, objet.matrix);
      }
      r.maille.instanceMatrix.needsUpdate = true;
    }

    matTraits.opacity = poussee * 0.85;
    if (poussee > 0.01) {
      const longueur = 4 + poussee * 42;
      for (let i = 0; i < N_TRAITS; i++) {
        const t = traits[i];
        t.z += avance * 1.3;
        if (t.z > 22) t.z -= LONGUEUR + 22;
        posTraits.set([t.x, t.y, t.z, t.x, t.y, t.z - longueur], i * 6);
      }
      geoTraits.attributes.position.needsUpdate = true;
    }

    globe.rotation.y += dt * 0.03;

    // Le vaisseau suit doucement le pointeur, se penche dans les virages et tremble à pleine vitesse.
    visX += (cibleX - visX) * Math.min(1, dt * 3.5);
    visY += (cibleY - visY) * Math.min(1, dt * 3.5);
    const tremble = poussee * 0.05;
    vaisseau.position.set(visX * 4.4 + alea(-tremble, tremble), -visY * 1.9 + Math.sin(temps * 1.3) * 0.12 + alea(-tremble, tremble), 0);
    vaisseau.rotation.set(-(cibleY - visY) * 0.35, -(cibleX - visX) * 0.25, -(cibleX - visX) * 0.9);
    flamme.scale.set(1 + poussee * 0.8, 0.55 + poussee * 3.2, 1 + poussee * 0.8);
    flamme.position.set(0, 0, 1.3 + (0.55 + poussee * 3.2) * 0.8);
    lueur.intensity = 8 + poussee * 40;

    // Sur écran large, la caméra se décale : le vaisseau passe à droite, le titre garde la gauche.
    camera.fov = 58 + poussee * 38;
    camera.position.set(-2.6 * large + vaisseau.position.x * 0.3, 2.5 + vaisseau.position.y * 0.2, 7.8);
    camera.lookAt(camera.position.x, -0.6, -40);
    camera.updateProjectionMatrix();

    rendu.render(monde, camera);
  }

  // ---------- Le saut dans le temps ----------
  const doux = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

  function avancer(maintenant) {
    if (!saut) return;
    const t = maintenant - saut.debut;
    if (t < DUREE_ACCEL) {
      const p = t / DUREE_ACCEL;
      vitesse = V_CROISIERE + (V_SAUT - V_CROISIERE) * p * p;
      ecrireAnnee(Math.round(saut.de + (saut.vers - saut.de) * doux(p)));
      eclairer(Math.max(0, (p - 0.82) / 0.18));
    } else if (t < DUREE_ACCEL + DUREE_ECLAIR) {
      vitesse = V_SAUT; eclairer(1); placerTerre(0.25); ecrireAnnee(saut.vers);
    } else if (t < DUREE_ACCEL + DUREE_ECLAIR + DUREE_ARRIVEE) {
      const q = (t - DUREE_ACCEL - DUREE_ECLAIR) / DUREE_ARRIVEE;
      vitesse = V_SAUT + (V_ARRIVEE - V_SAUT) * Math.min(1, q * 2.5);
      eclairer(1 - q); placerTerre(0.25 + 0.75 * doux(q));
    } else if (t >= DUREE_ACCEL + DUREE_ECLAIR + DUREE_ARRIVEE + PAUSE_FIN) {
      terminer();
    } else {
      vitesse = V_ARRIVEE; eclairer(0); placerTerre(1);
    }
  }

  function figer(nouveauMode, a) {
    mode = nouveauMode; annee = a;
    vitesse = mode === 'arrive' ? V_ARRIVEE : V_CROISIERE;
    placerTerre(mode === 'arrive' ? 1 : 0);
    eclairer(0); ecrireAnnee(a);
    if (boutonPasser) boutonPasser.hidden = true;
    scene.setAttribute('data-etat', mode);
    planifier();
  }

  function terminer() {
    if (!saut) return;
    const s = saut; saut = null;
    clearTimeout(s.minuteur);
    figer('arrive', s.vers);
    dire('Arrivée en ' + s.vers + '.');
    if (s.fin) s.fin();
  }

  // ---------- Boucle ----------
  let enAttente = 0, dernier = 0, visible = true;
  function boucle(t) {
    enAttente = 0;
    const dt = dernier ? Math.min(0.05, (t - dernier) / 1000) : 0.016;
    dernier = t;
    avancer(t);
    image(dt);
    planifier();
  }
  function planifier() {
    if (enAttente) return;
    if (document.hidden || (!visible && !saut)) { dernier = 0; return; }
    enAttente = requestAnimationFrame(boucle);
  }
  function taille() {
    const r = scene.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    rendu.setSize(w, h, false);
    camera.aspect = w / h;
    large = w / h > 1.35 ? 1 : 0;
    camera.updateProjectionMatrix();
    image(0);
  }

  window.addEventListener('resize', taille);
  document.addEventListener('visibilitychange', planifier);
  new IntersectionObserver((e) => { visible = e[0].isIntersecting; planifier(); }).observe(scene);
  scene.addEventListener('pointermove', (ev) => {
    const r = scene.getBoundingClientRect();
    cibleX = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width - 0.5) * 2));
    cibleY = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height - 0.5) * 2));
  });
  scene.addEventListener('pointerleave', () => { cibleX = 0; cibleY = 0; });
  if (boutonPasser) boutonPasser.addEventListener('click', terminer);

  // ---------- Prise de relais sur la scène 2D ----------
  const depart = avant && avant.etat ? avant.etat() : { mode: 'croisiere', annee: 2046 };
  if (avant && avant.arreter) avant.arreter();
  scene.setAttribute('data-rendu', '3d');

  window.Vol = {
    partir(de, vers, fin) {
      if (saut) return;
      mode = 'saut'; scene.setAttribute('data-etat', 'saut');
      dire('La machine accélère et remonte le temps.');
      if (boutonPasser) boutonPasser.hidden = false;
      saut = { debut: performance.now(), de, vers, fin, minuteur: 0 };
      // Filet de sécurité : si l'animation est mise en pause (onglet caché), on termine quand même.
      saut.minuteur = setTimeout(terminer, DUREE_ACCEL + DUREE_ECLAIR + DUREE_ARRIVEE + PAUSE_FIN + 500);
      planifier();
    },
    poser(a) { if (!saut) figer('arrive', a); },
    attente(a) { if (!saut) { figer('croisiere', a); dire(''); } },
    etat() { return { mode, annee }; }
  };

  taille();
  figer(depart.mode === 'arrive' ? 'arrive' : 'croisiere', depart.annee);
}
