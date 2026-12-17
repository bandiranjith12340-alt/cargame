/* =========================================================
   APEX OUTLAW — Realistic 3D Muscle Car Highway Game
   Built with Three.js r128 + Web Audio V8 Engine Synth
   ========================================================= */

// ---------- 1. Renderer, Scene & Lighting ----------
const container = document.getElementById("canvas-container");
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputEncoding = THREE.sRGBEncoding;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xd8c3a5, 0.0046);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.2, 420);

// Procedural glossy sky reflection map for realistic car clearcoat paint
function createSkyEnvMap() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 256);
  skyGrad.addColorStop(0.0, "#0b3d91");
  skyGrad.addColorStop(0.38, "#3898ff");
  skyGrad.addColorStop(0.50, "#f9e3c6");
  skyGrad.addColorStop(0.54, "#c68b59");
  skyGrad.addColorStop(1.0, "#242429");
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 512, 256);

  // Bright sun disc reflection highlight
  const sun = ctx.createRadialGradient(340, 88, 2, 340, 88, 52);
  sun.addColorStop(0, "rgba(255,255,245,1)");
  sun.addColorStop(0.35, "rgba(255,235,190,0.65)");
  sun.addColorStop(1, "rgba(255,235,190,0)");
  ctx.fillStyle = sun;
  ctx.fillRect(280, 30, 120, 120);

  // Overhead light streaks for crisp hood reflections
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.fillRect(60, 42, 140, 8);
  ctx.fillRect(230, 28, 100, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.encoding = THREE.sRGBEncoding;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(tex);
  pmrem.dispose();
  return { envMap: envRT.texture, bgTex: tex };
}

const { envMap, bgTex } = createSkyEnvMap();
scene.environment = envMap;
scene.background = bgTex;

// Sun & Sky Lights
const hemiLight = new THREE.HemisphereLight(0x9bd0ff, 0x9c6c46, 0.9);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff4df, 1.85);
sunLight.position.set(35, 55, 25);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.near = 10;
sunLight.shadow.camera.far = 170;
sunLight.shadow.camera.left = -35;
sunLight.shadow.camera.right = 35;
sunLight.shadow.camera.top = 45;
sunLight.shadow.camera.bottom = -45;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);
scene.add(sunLight.target);

// ---------- 2. Procedural Textures (Asphalt, Desert Dirt, Glow) ----------
function createAsphaltTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#26282e";
  ctx.fillRect(0, 0, 512, 512);

  // Fine asphalt grain
  for (let i = 0; i < 16000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 26 + Math.floor(Math.random() * 28);
    ctx.fillStyle = `rgb(${v},${v},${v + 2})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle dusty edges like desert highway
  const leftDust = ctx.createLinearGradient(0, 0, 72, 0);
  leftDust.addColorStop(0, "rgba(181, 118, 66, 0.65)");
  leftDust.addColorStop(1, "rgba(181, 118, 66, 0)");
  ctx.fillStyle = leftDust;
  ctx.fillRect(0, 0, 72, 512);

  const rightDust = ctx.createLinearGradient(512, 0, 440, 0);
  rightDust.addColorStop(0, "rgba(181, 118, 66, 0.65)");
  rightDust.addColorStop(1, "rgba(181, 118, 66, 0)");
  ctx.fillStyle = rightDust;
  ctx.fillRect(440, 0, 72, 512);

  // Solid edge lines
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.fillRect(16, 0, 7, 512);
  ctx.fillRect(489, 0, 7, 512);

  // Double yellow center line
  ctx.fillStyle = "rgba(245, 185, 45, 0.85)";
  ctx.fillRect(250, 0, 4, 512);
  ctx.fillRect(258, 0, 4, 512);

  // Dashed lane dividers (4 lanes total)
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  for (let y = 20; y < 512; y += 128) {
    ctx.fillRect(133, y, 5, 64);
    ctx.fillRect(374, y, 5, 64);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 28);
  tex.anisotropy = 8;
  return tex;
}

function createDirtTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#b57d4c";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 7000; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const shade = Math.random() > 0.5 ? "#c9925f" : "#966136";
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, 3, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 40);
  return tex;
}

function createGlowSpriteTexture(innerColor, outerColor) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.35, outerColor);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

const blueGlowTex = createGlowSpriteTexture("rgba(220,250,255,1)", "rgba(0,180,255,0.55)");
const redGlowTex = createGlowSpriteTexture("rgba(255,210,210,1)", "rgba(255,30,30,0.5)");

// ---------- 3. Detailed Wheel Builder ----------
function buildWheel(radius = 0.38, width = 0.29) {
  const pivot = new THREE.Group();
  const spinGroup = new THREE.Group();
  pivot.add(spinGroup);

  const tireMat = new THREE.MeshStandardMaterial({ color: 0x16171a, roughness: 0.85, metalness: 0.08 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xd9e1ec, roughness: 0.16, metalness: 0.95 });
  const spokeMat = new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.28, metalness: 0.85 });
  const caliperMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.35, metalness: 0.4 });

  // Rubber tire
  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  spinGroup.add(tire);

  // Deep chrome outer lip
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, width + 0.015, 22), rimMat);
  rim.rotation.z = Math.PI / 2;
  spinGroup.add(rim);

  // Dark inner barrel
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.02, 18), spokeMat);
  barrel.rotation.z = Math.PI / 2;
  spinGroup.add(barrel);

  // 5-Spoke alloy wheel design
  for (let i = 0; i < 5; i++) {
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(width + 0.03, radius * 1.16, 0.055), rimMat);
    spoke.rotation.x = (i * Math.PI) / 5;
    spinGroup.add(spoke);
  }

  // Center lug hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, width + 0.045, 14), spokeMat);
  hub.rotation.z = Math.PI / 2;
  spinGroup.add(hub);

  // Static red brake caliper (attached to pivot so it does not spin)
  const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.19, 0.12), caliperMat);
  caliper.position.set(0, 0.06, -0.14);
  pivot.add(caliper);

  return { pivot, spinGroup };
}

// ---------- 4. Realistic Golden-Yellow Muscle Car Builder ----------
function buildPlayerMuscleCar() {
  const car = new THREE.Group();

  // Metallic golden-yellow clearcoat paint (matches reference image)
  const paintMat = new THREE.MeshPhysicalMaterial({
    color: 0xffae00,
    metalness: 0.62,
    roughness: 0.16,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08
  });

  const blackStripeMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.42, metalness: 0.25 });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x1b1e26, roughness: 0.32, metalness: 0.55 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe5edf5, roughness: 0.1, metalness: 0.98 });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b1524,
    metalness: 0.15,
    roughness: 0.05,
    clearcoat: 1.0,
    opacity: 0.92,
    transparent: true
  });

  // Sculpted side-profile body extruded across width
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.30, 0.34);
  bodyShape.lineTo(2.26, 0.30);
  bodyShape.lineTo(2.38, 0.56);
  bodyShape.lineTo(2.34, 0.87);
  bodyShape.lineTo(2.06, 0.96);
  bodyShape.lineTo(0.72, 1.02);
  bodyShape.lineTo(0.14, 1.35);
  bodyShape.lineTo(-0.92, 1.34);
  bodyShape.lineTo(-1.80, 1.04);
  bodyShape.lineTo(-2.32, 0.98);
  bodyShape.lineTo(-2.36, 0.62);
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.84,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 4
  });
  bodyGeo.translate(0, 0, -0.92);
  bodyGeo.rotateY(Math.PI / 2); // Maps +X (front) to -Z (forward)

  const bodyMesh = new THREE.Mesh(bodyGeo, paintMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  car.add(bodyMesh);

  // Dark tinted cabin glass shell
  const glassShape = new THREE.Shape();
  glassShape.moveTo(-1.74, 1.02);
  glassShape.lineTo(0.68, 1.01);
  glassShape.lineTo(0.12, 1.33);
  glassShape.lineTo(-0.90, 1.32);
  glassShape.closePath();

  const glassGeo = new THREE.ExtrudeGeometry(glassShape, {
    depth: 1.76,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.02,
    bevelSegments: 2
  });
  glassGeo.translate(0, 0, -0.88);
  glassGeo.rotateY(Math.PI / 2);
  const glassMesh = new THREE.Mesh(glassGeo, glassMat);
  glassMesh.position.y = 0.015;
  car.add(glassMesh);

  // Twin black racing stripes (hood, roof, trunk)
  [-0.17, 0.17].forEach((sx) => {
    const hoodStripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 1.34), blackStripeMat);
    hoodStripe.position.set(sx, 1.055, -1.40);
    hoodStripe.rotation.x = 0.048;
    car.add(hoodStripe);

    const roofStripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 1.02), blackStripeMat);
    roofStripe.position.set(sx, 1.412, 0.38);
    car.add(roofStripe);

    const trunkStripe = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.015, 0.56), blackStripeMat);
    trunkStripe.position.set(sx, 1.072, 2.02);
    trunkStripe.rotation.x = -0.09;
    car.add(trunkStripe);
  });

  // Dual recessed black hood air scoops + chrome hood pins
  [-0.56, 0.56].forEach((hx) => {
    const scoop = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.46), blackStripeMat);
    scoop.position.set(hx, 1.045, -1.42);
    scoop.rotation.x = 0.05;
    car.add(scoop);

    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 10), chromeMat);
    pin.position.set(hx * 0.92, 1.015, -1.98);
    car.add(pin);
  });

  // Wide Carbon-Fiber Front Race Splitter + Support Rods (matches image)
  const splitterPlate = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.04, 0.72), carbonMat);
  splitterPlate.position.set(0, 0.25, -2.26);
  splitterPlate.castShadow = true;
  car.add(splitterPlate);

  const splitterLip = new THREE.Mesh(new THREE.CylinderGeometry(1.07, 1.07, 0.04, 24, 1, false, 0, Math.PI), carbonMat);
  splitterLip.scale.set(1, 1, 0.42);
  splitterLip.rotation.y = Math.PI / 2;
  splitterLip.position.set(0, 0.25, -2.42);
  car.add(splitterLip);

  [-0.45, 0.45].forEach((rx) => {
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 8), chromeMat);
    strut.position.set(rx, 0.37, -2.46);
    strut.rotation.x = -0.35;
    car.add(strut);
  });

  // Front Recessed Grille + Lower Intakes
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 0.08), blackStripeMat);
  grille.position.set(0, 0.73, -2.38);
  car.add(grille);

  const badgeBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.03), new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.6 }));
  badgeBar.position.set(0.32, 0.74, -2.42);
  car.add(badgeBar);

  const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 0.08), blackStripeMat);
  lowerIntake.position.set(0, 0.44, -2.37);
  car.add(lowerIntake);

  // Quad Glowing Ice-Blue Halo Headlights
  const blueLampMat = new THREE.MeshBasicMaterial({ color: 0x6be8ff });
  [-0.78, -0.56, 0.56, 0.78].forEach((lx) => {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16), blueLampMat);
    lamp.rotation.x = Math.PI / 2;
    lamp.position.set(lx, 0.73, -2.41);
    car.add(lamp);

    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: blueGlowTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    }));
    glow.scale.set(0.75, 0.75, 1);
    glow.position.set(lx, 0.73, -2.46);
    car.add(glow);
  });

  // Real Headlight SpotLight casting onto highway
  const headSpot = new THREE.SpotLight(0x7dd3fc, 2.2, 42, Math.PI / 5, 0.55, 1.2);
  headSpot.position.set(0, 0.8, -2.4);
  headSpot.target.position.set(0, 0.1, -24);
  car.add(headSpot);
  car.add(headSpot.target);

  // Side Mirrors
  [-1.08, 1.08].forEach((mx) => {
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.10, 0.14), paintMat);
    mirror.position.set(mx, 1.06, -0.56);
    car.add(mirror);
  });

  // Rear Ducktail Spoiler & Full-Width LED Taillight Bar
  const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.12, 0.24), blackStripeMat);
  spoiler.position.set(0, 1.08, 2.26);
  spoiler.rotation.x = 0.25;
  car.add(spoiler);

  const rearPanel = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.24, 0.08), blackStripeMat);
  rearPanel.position.set(0, 0.78, 2.38);
  car.add(rearPanel);

  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff2222 });
  const tailLights = [];
  [-0.58, 0.58].forEach((tx) => {
    const tMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.11, 0.04), tailMat);
    tMesh.position.set(tx, 0.79, 2.42);
    car.add(tMesh);
    tailLights.push(tMesh);

    const tGlow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: redGlowTex,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false
    }));
    tGlow.scale.set(0.85, 0.45, 1);
    tGlow.position.set(tx, 0.79, 2.46);
    car.add(tGlow);
  });

  // Dual Chrome Exhausts + Animated Nitro Flames
  const nitroFlames = [];
  [-0.62, 0.62].forEach((ex) => {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.24, 12), chromeMat);
    pipe.rotation.x = Math.PI / 2;
    pipe.position.set(ex, 0.34, 2.40);
    car.add(pipe);

    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.11, 1.1, 10),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
    );
    flame.rotation.x = Math.PI / 2;
    flame.position.set(ex, 0.34, 3.0);
    flame.visible = false;
    car.add(flame);
    nitroFlames.push(flame);
  });

  // 4 Detailed Wheels (Front steer, all 4 spin)
  const wheelDefs = [
    { x: -0.98, z: -1.46, front: true },
    { x: 0.98, z: -1.46, front: true },
    { x: -1.00, z: 1.42, front: false },
    { x: 1.00, z: 1.42, front: false }
  ];
  const wheels = [];
  wheelDefs.forEach((d) => {
    const w = buildWheel(0.38, 0.30);
    w.pivot.position.set(d.x, 0.38, d.z);
    car.add(w.pivot);
    wheels.push({ ...w, front: d.front });
  });

  // Subtle dark underbody shadow plate
  const shadowGeo = new THREE.PlaneGeometry(2.35, 5.1);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.5 });
  const underShadow = new THREE.Mesh(shadowGeo, shadowMat);
  underShadow.rotation.x = -Math.PI / 2;
  underShadow.position.y = 0.03;
  car.add(underShadow);

  return { group: car, wheels, tailMat, nitroFlames };
}

// ---------- 5. Rival Cars Builder (Red Chasing SUV/Truck + Muscle Traffic) ----------
function buildRivalVehicle(type = "redSUV", customColor = null) {
  const g = new THREE.Group();
  const isSUV = type === "redSUV";

  const colorHex = customColor || (isSUV ? 0xd91818 : [0x1f2937, 0x94a3b8, 0x2563eb, 0x7c2d12][Math.floor(Math.random() * 4)]);
  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: colorHex,
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 0.9
  });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x151821, roughness: 0.5 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.12 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: 0.08, clearcoat: 1.0 });

  if (isSUV) {
    // Aggressive Red Pickup / SUV (matches the chasing red truck in the image)
    const lower = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.78, 4.95), bodyMat);
    lower.position.y = 0.78;
    lower.castShadow = true;
    g.add(lower);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.74, 2.35), bodyMat);
    cabin.position.set(0, 1.50, 0.15);
    cabin.castShadow = true;
    g.add(cabin);

    const windshield = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.58, 2.40), glassMat);
    windshield.position.set(0, 1.48, 0.15);
    g.add(windshield);

    // Wide Chrome Slatted Grille
    const grille = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.34, 0.08), chromeMat);
    grille.position.set(0, 0.86, -2.49);
    g.add(grille);

    for (let i = -1; i <= 1; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.04, 0.10), darkMat);
      slat.position.set(0, 0.86 + i * 0.09, -2.50);
      g.add(slat);
    }

    // Front headlights + white bumper DRL bars
    const headMat = new THREE.MeshBasicMaterial({ color: 0xfff8e1 });
    [-0.84, 0.84].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.20, 0.08), headMat);
      hl.position.set(hx, 0.88, -2.49);
      g.add(hl);

      const drl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.06, 0.08), headMat);
      drl.position.set(hx, 0.54, -2.49);
      g.add(drl);
    });
  } else {
    // Sleek Rival Muscle Sedan
    const lower = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.62, 4.65), bodyMat);
    lower.position.y = 0.62;
    lower.castShadow = true;
    g.add(lower);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.52, 2.15), bodyMat);
    cabin.position.set(0, 1.15, 0.18);
    cabin.castShadow = true;
    g.add(cabin);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.42, 2.22), glassMat);
    glass.position.set(0, 1.15, 0.18);
    g.add(glass);

    const headMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
    [-0.72, 0.72].forEach((hx) => {
      const hl = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.08), headMat);
      hl.position.set(hx, 0.68, -2.33);
      g.add(hl);
    });
  }

  // Rear Red Taillights
  const rearZ = isSUV ? 2.49 : 2.34;
  const tailMat = new THREE.MeshBasicMaterial({ color: 0xff1e1e });
  [-0.76, 0.76].forEach((tx) => {
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.06), tailMat);
    tl.position.set(tx, isSUV ? 0.86 : 0.70, rearZ);
    g.add(tl);
  });

  // Wheels
  const wheelR = isSUV ? 0.44 : 0.36;
  const wz = isSUV ? 1.56 : 1.42;
  const wx = isSUV ? 1.04 : 0.96;
  const wheels = [];
  [
    [-wx, -wz], [wx, -wz],
    [-wx, wz], [wx, wz]
  ].forEach(([x, z]) => {
    const w = buildWheel(wheelR, 0.28);
    w.pivot.position.set(x, wheelR, z);
    g.add(w.pivot);
    wheels.push(w);
  });

  return { group: g, wheels, halfW: isSUV ? 1.08 : 1.0, halfL: isSUV ? 2.5 : 2.35 };
}

// ---------- 6. Highway Environment, Overpasses & Scenery ----------
const ROAD_WIDTH = 17.5;
const LANE_X = [-6.2, -2.1, 2.1, 6.2];

const asphaltTex = createAsphaltTexture();
const roadMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(ROAD_WIDTH, 520),
  new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.78, metalness: 0.12 })
);
roadMesh.rotation.x = -Math.PI / 2;
roadMesh.receiveShadow = true;
scene.add(roadMesh);

const dirtTex = createDirtTexture();
const terrainMesh = new THREE.Mesh(
  new THREE.PlaneGeometry(360, 520),
  new THREE.MeshStandardMaterial({ map: dirtTex, roughness: 0.96 })
);
terrainMesh.rotation.x = -Math.PI / 2;
terrainMesh.position.y = -0.05;
terrainMesh.receiveShadow = true;
scene.add(terrainMesh);

// Concrete Side Barriers
const barrierMat = new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.85 });
[-ROAD_WIDTH / 2 - 0.55, ROAD_WIDTH / 2 + 0.55].forEach((bx) => {
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.95, 520), barrierMat);
  b.position.set(bx, 0.45, 0);
  b.receiveShadow = true;
  scene.add(b);
});

// Scrolling Highway Props (Overpass Bridges, Streetlights, Desert Rocks)
const propsGroup = new THREE.Group();
scene.add(propsGroup);
const scrollingProps = [];

function createOverpassBridge(zPos) {
  const bridge = new THREE.Group();
  const concrete = new THREE.MeshStandardMaterial({ color: 0x8b939e, roughness: 0.88 });
  const beam = new THREE.Mesh(new THREE.BoxGeometry(36, 1.8, 4.2), concrete);
  beam.position.set(0, 9.2, 0);
  beam.castShadow = true;
  bridge.add(beam);

  [-12.5, 12.5].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 9.2, 2.6), concrete);
    pillar.position.set(px, 4.6, 0);
    pillar.castShadow = true;
    bridge.add(pillar);
  });

  // Overhead highway gantry sign
  const sign = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 1.8, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45 })
  );
  sign.position.set(0, 9.2, 2.2);
  bridge.add(sign);

  bridge.position.z = zPos;
  propsGroup.add(bridge);
  scrollingProps.push(bridge);
}

function createLightPole(zPos) {
  const pair = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.4 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });

  [-ROAD_WIDTH / 2 - 1.1, ROAD_WIDTH / 2 + 1.1].forEach((x) => {
    const dir = x < 0 ? 1 : -1;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.6, 8), poleMat);
    pole.position.set(x, 3.8, 0);
    pair.add(pole);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 0.12), poleMat);
    arm.position.set(x + dir * 1.0, 7.5, 0);
    pair.add(arm);

    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.1, 0.26), bulbMat);
    lamp.position.set(x + dir * 1.9, 7.42, 0);
    pair.add(lamp);
  });

  // Add roadside desert boulders
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x8f603a, roughness: 0.95 });
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.4 + Math.random() * 1.8, 0), rockMat);
  rock.position.set((Math.random() > 0.5 ? 1 : -1) * (15 + Math.random() * 22), 0.7, 0);
  rock.scale.set(1.4, 0.7, 1.1);
  pair.add(rock);

  pair.position.z = zPos;
  propsGroup.add(pair);
  scrollingProps.push(pair);
}

for (let z = 40; z > -340; z -= 36) createLightPole(z);
for (let z = -40; z > -340; z -= 140) createOverpassBridge(z);

// ---------- 7. Tire Dust & Sparks Particle System ----------
const dustParticles = [];
const dustGeo = new THREE.SphereGeometry(0.28, 6, 6);
const dustMatBase = new THREE.MeshBasicMaterial({ color: 0xd4a373, transparent: true, opacity: 0.42 });

function spawnDust(x, y, z, scale = 1, isSpark = false) {
  const mat = isSpark
    ? new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.95 })
    : dustMatBase.clone();
  const p = new THREE.Mesh(dustGeo, mat);
  p.position.set(x + (Math.random() - 0.5) * 0.35, y, z);
  p.scale.setScalar(isSpark ? 0.35 : scale);
  scene.add(p);
  dustParticles.push({
    mesh: p,
    vx: (Math.random() - 0.5) * (isSpark ? 8 : 2.2),
    vy: isSpark ? 3 + Math.random() * 4 : 0.8 + Math.random() * 1.4,
    vz: isSpark ? 4 + Math.random() * 6 : 6 + Math.random() * 6,
    life: isSpark ? 0.35 : 0.65,
    maxLife: isSpark ? 0.35 : 0.65,
    isSpark
  });
}

// ---------- 8. Web Audio V8 Engine & Nitro Synthesizer ----------
class EngineAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.ready = false;
  }

  init() {
    if (this.ready) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.master = this.ctx.createGain();
    this.master.gain.value = 0.22;
    this.master.connect(this.ctx.destination);

    // Dual sawtooth oscillators for deep V8 rumble
    this.osc1 = this.ctx.createOscillator();
    this.osc2 = this.ctx.createOscillator();
    this.osc1.type = "sawtooth";
    this.osc2.type = "triangle";

    this.filter = this.ctx.createBiquadFilter();
    this.filter.type = "lowpass";
    this.filter.frequency.value = 320;

    this.engGain = this.ctx.createGain();
    this.engGain.gain.value = 0.35;

    this.osc1.connect(this.filter);
    this.osc2.connect(this.filter);
    this.filter.connect(this.engGain);
    this.engGain.connect(this.master);

    this.osc1.start();
    this.osc2.start();
    this.ready = true;
  }

  update(rpmRatio, nitroActive, running) {
    if (!this.ready) return;
    if (this.muted || !running) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      return;
    }
    this.master.gain.setTargetAtTime(0.22, this.ctx.currentTime, 0.08);
    const baseFreq = 46 + rpmRatio * 115 + (nitroActive ? 35 : 0);
    this.osc1.frequency.setTargetAtTime(baseFreq, this.ctx.currentTime, 0.05);
    this.osc2.frequency.setTargetAtTime(baseFreq * 1.505, this.ctx.currentTime, 0.05);
    this.filter.frequency.setTargetAtTime(240 + rpmRatio * 950 + (nitroActive ? 600 : 0), this.ctx.currentTime, 0.06);
  }

  playCrash() {
    if (!this.ready || this.muted) return;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(120, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(28, this.ctx.currentTime + 0.28);
    g.gain.setValueAtTime(0.5, this.ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);
    osc.connect(g);
    g.connect(this.master);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }
}

const audio = new EngineAudio();

// ---------- 9. Game Entities & State ----------
const player = buildPlayerMuscleCar();
scene.add(player.group);

const rivals = [];
const keys = {};

const state = {
  running: false,
  speed: 0,           // m/s (1 m/s = 3.6 km/h)
  maxSpeed: 74,       // ~266 km/h base, ~340 km/h with nitro
  x: 0,
  vx: 0,
  steerAngle: 0,
  nitro: 100,
  health: 100,
  score: 0,
  best: Number(localStorage.getItem("apex_outlaw_best") || 0),
  distance: 0,
  nearMisses: 0,
  cameraMode: 0,      // 0: Chase, 1: Action Tilt, 2: Hood
  shake: 0,
  spawnTimer: 0,
  invulnTimer: 0
};

// HUD DOM
const elStart = document.getElementById("start-screen");
const elHud = document.getElementById("hud");
const elOver = document.getElementById("gameover-screen");
const elSpeed = document.getElementById("speed-val");
const elGear = document.getElementById("gear-val");
const elRpm = document.getElementById("rpm-fill");
const elNitro = document.getElementById("nitro-fill");
const elNitroPct = document.getElementById("nitro-pct");
const elHealth = document.getElementById("health-fill");
const elHealthPct = document.getElementById("health-pct");
const elScore = document.getElementById("score-val");
const elBest = document.getElementById("best-val");
const elDist = document.getElementById("dist-val");
const elCombo = document.getElementById("combo-popup");
const elCamLabel = document.getElementById("cam-label");
const elMuteBtn = document.getElementById("btn-mute");

elBest.textContent = state.best;

let comboTimeout = null;
function showCombo(text) {
  elCombo.textContent = text;
  elCombo.classList.remove("hidden");
  clearTimeout(comboTimeout);
  comboTimeout = setTimeout(() => elCombo.classList.add("hidden"), 1150);
}

function spawnRival(zStart = -210, forceRedSUV = false) {
  const lane = LANE_X[Math.floor(Math.random() * LANE_X.length)];
  // Avoid spawning right on top of another rival
  if (rivals.some((r) => Math.abs(r.group.position.z - zStart) < 26 && Math.abs(r.group.position.x - lane) < 2.5)) {
    return;
  }
  const type = forceRedSUV || Math.random() < 0.45 ? "redSUV" : "coupe";
  const car = buildRivalVehicle(type);
  car.group.position.set(lane, 0, zStart);
  scene.add(car.group);

  rivals.push({
    ...car,
    speed: 22 + Math.random() * 18,
    nearMissed: false,
    hit: false
  });
}

function resetGame() {
  rivals.forEach((r) => scene.remove(r.group));
  rivals.length = 0;

  state.running = true;
  state.speed = 24;
  state.x = 0;
  state.vx = 0;
  state.steerAngle = 0;
  state.nitro = 100;
  state.health = 100;
  state.score = 0;
  state.distance = 0;
  state.nearMisses = 0;
  state.shake = 0;
  state.invulnTimer = 0;
  player.group.position.set(0, 0, 0);
  player.group.rotation.set(0, 0, 0);

  // Pre-populate highway including signature Red SUV ahead
  spawnRival(-65, true);
  spawnRival(-125, false);
  spawnRival(-185, true);

  elStart.classList.add("hidden");
  elOver.classList.add("hidden");
  elHud.classList.remove("hidden");
}

function triggerGameOver() {
  state.running = false;
  if (Math.floor(state.score) > state.best) {
    state.best = Math.floor(state.score);
    localStorage.setItem("apex_outlaw_best", state.best);
    elBest.textContent = state.best;
  }
  document.getElementById("final-score").textContent = Math.floor(state.score);
  document.getElementById("final-dist").textContent = `${(state.distance / 1000).toFixed(2)} km`;
  document.getElementById("final-nearmiss").textContent = state.nearMisses;
  elHud.classList.add("hidden");
  elOver.classList.remove("hidden");
}

// ---------- 10. Input Handling ----------
window.addEventListener("keydown", (e) => {
  keys[e.code] = true;
  if (e.code === "KeyC" && state.running) {
    state.cameraMode = (state.cameraMode + 1) % 3;
    const names = ["CHASE", "ACTION TILT", "HOOD CAM"];
    elCamLabel.textContent = `CAM: ${names[state.cameraMode]}`;
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.code] = false;
});

document.getElementById("btn-start").onclick = () => {
  audio.init();
  resetGame();
};
document.getElementById("btn-restart").onclick = () => resetGame();

elMuteBtn.onclick = () => {
  audio.muted = !audio.muted;
  elMuteBtn.textContent = audio.muted ? "🔇 MUTED" : "🔊 SOUND ON";
};

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- 11. Main Physics & Render Loop ----------
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  if (!state.running) {
    // Cinematic slow showcase orbit on Start / Game Over menu
    const t = clock.elapsedTime * 0.45;
    camera.position.set(Math.sin(t) * 6.8, 1.9, Math.cos(t) * 6.8);
    camera.lookAt(0, 0.75, 0);
    audio.update(0.1, false, false);
    renderer.render(scene, camera);
    return;
  }

  // Controls
  const throttle = keys["KeyW"] || keys["ArrowUp"];
  const brake = keys["KeyS"] || keys["ArrowDown"];
  const left = keys["KeyA"] || keys["ArrowLeft"];
  const right = keys["KeyD"] || keys["ArrowRight"];
  const drift = keys["Space"];
  const wantNitro = (keys["ShiftLeft"] || keys["ShiftRight"]) && state.nitro > 1 && state.speed > 12;

  // Longitudinal Acceleration & Nitro
  const topSpeed = wantNitro ? 96 : state.maxSpeed;
  if (wantNitro) {
    state.speed += 36 * dt;
    state.nitro = Math.max(0, state.nitro - 26 * dt);
  } else {
    state.nitro = Math.min(100, state.nitro + 6.5 * dt);
    if (throttle) {
      state.speed += (24 - state.speed * 0.16) * dt;
    } else if (brake) {
      state.speed -= 42 * dt;
    } else {
      state.speed -= 7.5 * dt;
    }
  }
  state.speed = THREE.MathUtils.clamp(state.speed, 10, topSpeed);

  // Lateral Steering & Drift Feel
  const steerInput = (left ? -1 : 0) + (right ? 1 : 0);
  const lateralAccel = drift ? 44 : 34;
  const grip = drift ? 4.2 : 8.5;
  const speedSteerFactor = THREE.MathUtils.clamp(state.speed / 28, 0.55, 1.25);

  state.vx += steerInput * lateralAccel * speedSteerFactor * dt;
  state.vx -= state.vx * grip * dt;
  state.x += state.vx * dt;

  // Guardrail Bounce
  const maxRoadX = ROAD_WIDTH / 2 - 1.35;
  if (Math.abs(state.x) > maxRoadX) {
    state.x = Math.sign(state.x) * maxRoadX;
    state.vx *= -0.35;
    state.speed *= 0.94;
    state.shake = Math.max(state.shake, 0.18);
    spawnDust(state.x + Math.sign(state.x) * 0.9, 0.5, 0, 1, true);
  }

  // Player Car Pose (Realistic body roll, pitch & drift yaw)
  player.group.position.x = state.x;
  const targetYaw = -state.vx * (drift ? 0.032 : 0.017);
  const targetRoll = -state.vx * 0.012;
  const targetPitch = wantNitro ? 0.032 : brake ? -0.025 : 0;

  player.group.rotation.y = THREE.MathUtils.lerp(player.group.rotation.y, targetYaw, 10 * dt);
  player.group.rotation.z = THREE.MathUtils.lerp(player.group.rotation.z, targetRoll, 10 * dt);
  player.group.rotation.x = THREE.MathUtils.lerp(player.group.rotation.x, targetPitch, 8 * dt);

  // Spin & Steer Wheels
  state.steerAngle = THREE.MathUtils.lerp(state.steerAngle, -steerInput * 0.42, 12 * dt);
  player.wheels.forEach((w) => {
    w.spinGroup.rotation.x -= (state.speed * dt) / 0.38;
    if (w.front) w.pivot.rotation.y = state.steerAngle;
  });

  // Brake Lights & Nitro Flames
  player.tailMat.color.setHex(brake ? 0xff6666 : 0xc81010);
  player.nitroFlames.forEach((f) => {
    f.visible = wantNitro;
    if (wantNitro) f.scale.set(1, 0.8 + Math.random() * 0.6, 1);
  });

  // Kick up dust on drift or high-speed shoulder driving
  if ((drift && Math.abs(state.vx) > 3) || Math.abs(state.x) > ROAD_WIDTH / 2 - 2.6 || wantNitro) {
    if (Math.random() < 0.65) {
      spawnDust(state.x - 0.95, 0.22, 1.55, wantNitro ? 0.85 : 1.1);
      spawnDust(state.x + 0.95, 0.22, 1.55, wantNitro ? 0.85 : 1.1);
    }
  }

  // Scroll Road, Terrain & Highway Props
  const dz = state.speed * dt;
  asphaltTex.offset.y -= dz * 0.054;
  dirtTex.offset.y -= dz * 0.078;

  scrollingProps.forEach((prop) => {
    prop.position.z += dz;
    if (prop.position.z > 42) prop.position.z -= 380;
  });

  // Spawn & Update Rival Traffic
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && rivals.length < 9) {
    spawnRival(-220 - Math.random() * 45);
    state.spawnTimer = THREE.MathUtils.clamp(1.35 - state.speed * 0.008, 0.52, 1.25);
  }

  if (state.invulnTimer > 0) state.invulnTimer -= dt;

  for (let i = rivals.length - 1; i >= 0; i--) {
    const r = rivals[i];
    const relSpeed = state.speed - r.speed;
    r.group.position.z += relSpeed * dt;
    r.wheels.forEach((w) => (w.spinGroup.rotation.x -= (r.speed * dt) / 0.4));

    const dx = Math.abs(r.group.position.x - state.x);
    const dzCar = Math.abs(r.group.position.z);

    // Collision Check
    if (dx < r.halfW + 0.92 && dzCar < r.halfL + 2.15) {
      if (state.invulnTimer <= 0) {
        const damage = Math.max(12, Math.floor(Math.abs(relSpeed) * 0.55));
        state.health = Math.max(0, state.health - damage);
        state.speed = Math.max(14, state.speed * 0.55);
        state.vx = Math.sign(state.x - r.group.position.x || 1) * 12;
        state.shake = 0.55;
        state.invulnTimer = 0.85;
        audio.playCrash();

        for (let s = 0; s < 10; s++) spawnDust((state.x + r.group.position.x) * 0.5, 0.7, -1.5, 1, true);
        if (state.health <= 0) {
          triggerGameOver();
          return;
        }
      }
      r.group.position.z -= 4;
      r.hit = true;
    } else if (!r.nearMissed && !r.hit && r.group.position.z > 2.5 && dx < r.halfW + 2.35 && state.speed > 32) {
      // Near-Miss Bonus!
      r.nearMissed = true;
      state.nearMisses++;
      state.score += 250;
      state.nitro = Math.min(100, state.nitro + 18);
      showCombo(`NEAR MISS +250! (${state.nearMisses}x)`);
    }

    if (r.group.position.z > 45) {
      scene.remove(r.group);
      rivals.splice(i, 1);
    }
  }

  // Update Dust & Sparks
  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.life -= dt;
    p.mesh.position.x += p.vx * dt;
    p.mesh.position.y += p.vy * dt;
    p.mesh.position.z += p.vz * dt;
    if (!p.isSpark) p.mesh.scale.addScalar(dt * 2.2);
    p.mesh.material.opacity = Math.max(0, (p.life / p.maxLife) * (p.isSpark ? 0.95 : 0.4));
    if (p.life <= 0) {
      scene.remove(p.mesh);
      dustParticles.splice(i, 1);
    }
  }

  // Dynamic Camera (Chase / Action Tilt / Hood)
  const targetFov = 62 + (state.speed / 96) * 18 + (wantNitro ? 10 : 0);
  camera.fov = THREE.MathUtils.lerp(camera.fov, targetFov, 6 * dt);
  camera.updateProjectionMatrix();

  state.shake = Math.max(0, state.shake - dt * 1.4);
  const shakeX = (Math.random() - 0.5) * state.shake;
  const shakeY = (Math.random() - 0.5) * state.shake;

  if (state.cameraMode === 0) {
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, state.x * 0.82, 7 * dt) + shakeX;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 2.35, 6 * dt) + shakeY;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 6.4 + (wantNitro ? 0.65 : 0), 6 * dt);
    camera.lookAt(state.x * 0.95, 1.0, -14);
  } else if (state.cameraMode === 1) {
    // Low aggressive cinematic angle with slight Dutch tilt on corners
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, state.x + state.vx * 0.08, 7 * dt) + shakeX;
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 1.45, 6 * dt) + shakeY;
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 5.2, 6 * dt);
    camera.lookAt(state.x, 0.95, -18);
    camera.rotation.z += -state.vx * 0.008;
  } else {
    // Hood Cam
    camera.position.set(state.x + shakeX * 0.3, 1.48 + shakeY * 0.3, -0.35);
    camera.lookAt(state.x + state.vx * 0.15, 1.05, -24);
  }

  // Score, Distance, Gears & Engine Sound
  state.distance += dz;
  state.score += dz * (wantNitro ? 1.8 : 1.0);

  const kmh = Math.round(state.speed * 3.6);
  const gear = Math.min(6, Math.max(1, Math.floor(kmh / 52) + 1));
  const rpmRatio = THREE.MathUtils.clamp(((kmh % 52) / 52) * 0.75 + 0.25, 0.2, 1.0);

  audio.update(rpmRatio, wantNitro, true);

  elSpeed.textContent = kmh;
  elGear.textContent = gear;
  elRpm.style.width = `${Math.round(rpmRatio * 100)}%`;
  elNitro.style.width = `${state.nitro}%`;
  elNitroPct.textContent = `${Math.round(state.nitro)}%`;
  elHealth.style.width = `${state.health}%`;
  elHealthPct.textContent = `${Math.round(state.health)}%`;
  elHealth.style.background =
    state.health < 35 ? "linear-gradient(90deg,#dc2626,#f87171)" : "linear-gradient(90deg,#16a34a,#4ade80)";
  elScore.textContent = Math.floor(state.score);
  elDist.textContent = `${(state.distance / 1000).toFixed(2)} km`;

  renderer.render(scene, camera);
}

animate();s