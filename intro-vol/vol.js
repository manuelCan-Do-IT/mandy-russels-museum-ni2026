import * as T from "three";
import { GLTFLoader } from "./vendor/loaders/GLTFLoader.js";
// Durée en secondes entre le premier geste et l’arrivée.
const DUREE_DU_VOL = 7;

async function monterVue() {
  const canvas = document.querySelector("canvas"),
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.setClearColor(0, 0);
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(42, 1, 0.1, 420);
  const loader = new GLTFLoader(),
    textureLoader = new T.TextureLoader();
  function asset(key) {
    const url = new URL("./assets/" + key + ".glb", import.meta.url);
    return loader.loadAsync(url.href).then((model) => model.scene);
  }
  function normalized(root, width) {
    const box = new T.Box3().setFromObject(root),
      size = box.getSize(new T.Vector3()),
      center = box.getCenter(new T.Vector3());
    const pivot = new T.Group();
    root.position.sub(center);
    pivot.add(root);
    pivot.scale.setScalar(width / size.x);
    return pivot;
  }
  const [sourceShip, r1, r2, earthMap] = await Promise.all([
    asset("ship"),
    asset("rock1"),
    asset("rock2"),
    textureLoader.loadAsync(
      new URL("./assets/earth.jpg", import.meta.url).href,
    ),
  ]);
  // Palette locale appliquée à la texture du modèle, avec sa géométrie d’origine.
  sourceShip.traverse((o) => {
    if (!o.isMesh) return;
    const mat = o.material.clone(),
      im = mat.map.image,
      cv = document.createElement("canvas");
    cv.width = im.width;
    cv.height = im.height;
    const g = cv.getContext("2d");
    g.drawImage(im, 0, 0);
    const pixels = g.getImageData(0, 0, cv.width, cv.height),
      a = pixels.data;
    const palette = {
      "180,96,155": [223, 215, 193],
      "129,64,112": [178, 79, 49],
      "63,63,63": [61, 81, 91],
      "116,116,116": [152, 168, 173],
      "35,35,35": [31, 45, 56],
    };
    for (let i = 0; i < a.length; i += 4) {
      const mapped = palette[[a[i], a[i + 1], a[i + 2]].join(",")];
      if (mapped) a.set(mapped, i);
    }
    g.putImageData(pixels, 0, 0);
    const t = new T.CanvasTexture(cv);
    t.flipY = false;
    t.colorSpace = T.SRGBColorSpace;
    t.magFilter = T.NearestFilter;
    mat.map = t;
    mat.metalness = 0.12;
    mat.roughness = 0.85;
    o.material = mat;
  });
  const ship = normalized(sourceShip, 2.95);
  ship.rotation.y = Math.PI;
  scene.add(ship);
  scene.add(new T.HemisphereLight(0xdbeeff, 0x596370, 1.5));
  const sun = new T.DirectionalLight(0xffe6bd, 2.4);
  sun.position.set(-5, 9, 6);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x9bd5ff, 1.0);
  rim.position.set(6, 3, -8);
  scene.add(rim);
  earthMap.colorSpace = T.SRGBColorSpace;
  earthMap.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  const planet = new T.Mesh(
    new T.SphereGeometry(12.6, 80, 56),
    new T.ShaderMaterial({
      uniforms: { day: { value: earthMap } },
      vertexShader:
        "varying vec2 vUv;varying vec3 n;varying vec3 v;void main(){vUv=uv;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;gl_Position=projectionMatrix*p;}",
      fragmentShader: `uniform sampler2D day;varying vec2 vUv;varying vec3 n;varying vec3 v;void main(){
vec3 nn=normalize(n);float sunlight=dot(nn,normalize(vec3(-.72,.52,.33)));float lit=smoothstep(-.19,.8,sunlight);
vec3 tex=texture2D(day,vUv).rgb;vec3 color=tex*(.012+1.24*lit)+vec3(.002,.006,.014)*(1.-lit);
float edge=pow(1.-clamp(dot(nn,normalize(v)),0.,1.),4.7);
color+=vec3(.065,.24,.46)*edge*(.09+.91*lit);gl_FragColor=vec4(color,1.);
#include <colorspace_fragment>
}`,
    }),
  );
  planet.rotation.set(0.16, -1.34, 0.12);
  scene.add(planet);
  const air = new T.Mesh(
    new T.SphereGeometry(12.7, 80, 56),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.BackSide,
      uniforms: {},
      vertexShader:
        "varying vec3 n; varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}",
      fragmentShader:
        "varying vec3 n;varying vec3 v;void main(){float a=pow(clamp(1.0-abs(dot(normalize(n),normalize(v))),0.,1.),7.)*(.09+.91*smoothstep(-.19,.8,dot(normalize(n),normalize(vec3(-.72,.52,.33)))));gl_FragColor=vec4(.30,.66,.97,a*.7);}",
    }),
  );
  scene.add(air);
  let seed = 17;
  function rand() {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const positions = [];
  for (let i = 0; i < 3200; i++)
    positions.push(
      (rand() - 0.5) * 410,
      (rand() - 0.5) * 220,
      -145 - rand() * 85,
    );
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  scene.add(
    new T.Points(
      geo,
      new T.PointsMaterial({
        color: 0xb8cdda,
        size: 0.1,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
      }),
    ),
  );
  for (const obj of [r1, r2])
    obj.traverse((mesh) => {
      if (mesh.isMesh)
        mesh.material = new T.MeshStandardMaterial({
          color: 0x8e8071,
          flatShading: true,
          roughness: 0.98,
        });
    });
  const stones = [];
  function rock(root, width, x, y, z, angle) {
    const piece = normalized(root.clone(), width);
    piece.rotation.set(angle, 0.43 + angle, -0.35 + angle);
    scene.add(piece);
    stones.push({ piece, x, y, z, angle });
  }
  rock(r1, 3.75, -8.2, 0.9, -8, 0.22);
  rock(r2, 1.5, 3.0, 0.4, -12, 1.22);
  rock(r1, 2.3, -1.65, 1.7, -24, 2.17);
  rock(r1, 3.6, 11.3, 1.8, -19, 0.75);
  rock(r2, 1.5, -7.3, 3.6, -28, 1.02);
  for (let i = 0; i < 22; i++) {
    let x = (rand() - 0.5) * 60;
    let y = (rand() - 0.3) * 15;
    if (Math.abs(x) < 4 && y < 3) y += 3;
    rock(
      i % 2 ? r1 : r2,
      0.18 + rand() * 0.65,
      x,
      y,
      -27 - rand() * 44,
      rand() * 6,
    );
  }
  const motion = matchMedia("(prefers-reduced-motion: reduce)"); // Le feu de propulsion est placé dans l'axe du vaisseau.
  const flame = document.createElement("canvas");
  flame.width = 128;
  flame.height = 64;
  const ctx = flame.getContext("2d");
  ctx.scale(1, 0.5);
  let glow = ctx.createRadialGradient(64, 64, 1, 64, 64, 61);
  glow.addColorStop(0, "rgba(255,244,198,1)");
  glow.addColorStop(0.14, "rgba(255,221,145,.95)");
  glow.addColorStop(0.34, "rgba(248,156,76,.47)");
  glow.addColorStop(1, "rgba(246,108,32,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  const lamp = new T.Sprite(
    new T.SpriteMaterial({
      map: new T.CanvasTexture(flame),
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  lamp.scale.set(0.74, 0.26, 1);
  scene.add(lamp);
  let goal = 0,
    lane = 0,
    roll = 0,
    travel = 0,
    started = false,
    last = 0;
  function steer(dir) {
    if (arrived || $("sources").open) return;
    goal = T.MathUtils.clamp(goal + dir, -1, 1);
    started = true;
    if (motion.matches) lane = goal;
  }
  for (const [id, d] of [
    ["gauche", -1],
    ["droite", 1],
  ]) {
    $(id).addEventListener("click", () => steer(d));
  }
  window.addEventListener("keydown", (e) => {
    if (arrived || $("sources").open) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      if (!e.repeat) steer(e.key === "ArrowLeft" ? -1 : 1);
    }
  });
  let touchX;
  canvas.addEventListener("pointerdown", (e) => {
    touchX = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointerup", (e) => {
    if (touchX !== undefined && Math.abs(e.clientX - touchX) > 14)
      steer(Math.sign(e.clientX - touchX));
    touchX = undefined;
  });
  function draw(time) {
    const elapsed = last ? (time - last) / 1000 : 0;
    const dt = Math.min(0.08, elapsed);
    last = time;
    if (started && !arrived && !$("sources").open) {
      travel += elapsed;
      if (travel >= DUREE_DU_VOL) arrive();
    }
    const reduced = motion.matches;
    const t = reduced ? 0 : Math.min(travel / DUREE_DU_VOL, 1) * 7;
    const width = innerWidth,
      height = innerHeight;
    const narrow = width / height < 1;
    if (
      canvas.clientWidth !== canvas.width / renderer.getPixelRatio() ||
      canvas.clientHeight !== canvas.height / renderer.getPixelRatio()
    )
      renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = narrow ? 61 : 42;
    camera.updateProjectionMatrix();
    camera.position.set(0, 2.65, narrow ? 10.3 : 8.5);
    camera.lookAt(0, 1.35, -14);
    const diff = goal - lane;
    lane += diff * (1 - Math.exp(-dt * 5));
    roll += (-diff * 0.24 - roll) * (1 - Math.exp(-dt * 9));
    ship.position.set(lane * (narrow ? 1.15 : 2.4), 0.91, 1.52);
    ship.rotation.z = reduced ? 0 : roll;
    ship.visible = !arrived;
    lamp.visible = ship.visible;
    lamp.position.set(
      ship.position.x,
      ship.position.y - 0.05,
      ship.position.z + 1.15,
    );
    planet.position.set(
      narrow ? 4.7 : 14.5,
      arrived ? 4 : 6.7,
      narrow ? -41 : -43,
    );
    air.position.copy(planet.position);
    stones.forEach(({ piece, x, y, z, angle }) => {
      piece.visible = !arrived;
      piece.position.set(
        x * (narrow ? 0.6 : 1),
        y,
        z + t * 1.35 + Math.max(0, t - 4.8) ** 2 * 2.7,
      );
      piece.rotation.y = 0.43 + angle + t * 0.045;
    });
    renderer.render(scene, camera);
    document.documentElement.dataset.rendered = "yes";
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}
monterVue().catch(() => {
  arrive();
  document.querySelector(".destination").textContent = "Musée des réussites";
});
