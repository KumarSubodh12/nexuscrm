// ══════════════════════════════════════════════════════
//  NexusCRM — 3D Giant Ferris Wheel  (Three.js r128)
//  Scroll-linked rotation + floating particles
// ══════════════════════════════════════════════════════

(function () {
  const canvas = document.getElementById('wheel-canvas');
  if (!canvas) return;

  // ── Renderer ──
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  // ── Scene & Camera ──
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 1000);
  camera.position.set(0, 2, 28);
  camera.lookAt(0, 0, 0);

  function resize() {
    const w = canvas.parentElement.offsetWidth || window.innerWidth;
    const h = canvas.parentElement.offsetHeight || window.innerHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // ── Colors ──
  const C_INDIGO  = 0x6366F1;
  const C_EMERALD = 0x10B981;
  const C_WHITE   = 0xF1F5F9;
  const C_AMBER   = 0xF59E0B;
  const C_DARK    = 0x0D1117;

  // ── Lights ──
  scene.add(new THREE.AmbientLight(0x1a1f3c, 3));

  const indigoLight = new THREE.PointLight(C_INDIGO, 6, 60);
  indigoLight.position.set(-8, 8, 10);
  scene.add(indigoLight);

  const emeraldLight = new THREE.PointLight(C_EMERALD, 4, 50);
  emeraldLight.position.set(8, -4, 8);
  scene.add(emeraldLight);

  const topLight = new THREE.DirectionalLight(0xffffff, 1.2);
  topLight.position.set(5, 20, 10);
  scene.add(topLight);

  // ── Materials ──
  const rimMat = new THREE.MeshPhongMaterial({
    color: C_INDIGO, emissive: C_INDIGO, emissiveIntensity: 0.4,
    specular: 0xffffff, shininess: 80,
  });
  const spokeMat = new THREE.MeshPhongMaterial({
    color: 0x334155, specular: 0x6366F1, shininess: 40,
  });
  const hubMat = new THREE.MeshPhongMaterial({
    color: C_INDIGO, emissive: C_INDIGO, emissiveIntensity: 0.6,
    specular: 0xffffff, shininess: 120,
  });
  const gondolaMats = [
    new THREE.MeshPhongMaterial({ color: C_INDIGO,  emissive: C_INDIGO,  emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }),
    new THREE.MeshPhongMaterial({ color: C_EMERALD, emissive: C_EMERALD, emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }),
    new THREE.MeshPhongMaterial({ color: C_AMBER,   emissive: C_AMBER,   emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }),
    new THREE.MeshPhongMaterial({ color: 0xEC4899,  emissive: 0xEC4899,  emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }),
  ];

  // ══════════════════════════════════════════
  //  BUILD THE FERRIS WHEEL
  // ══════════════════════════════════════════
  const wheel = new THREE.Group();
  scene.add(wheel);

  const RADIUS     = 8;
  const RIM_TUBE   = 0.18;
  const SPOKE_CNT  = 12;
  const GONDOLA_CNT = 12;

  // ── Outer rim ──
  const rimGeo = new THREE.TorusGeometry(RADIUS, RIM_TUBE, 16, 120);
  const rim = new THREE.Mesh(rimGeo, rimMat);
  wheel.add(rim);

  // ── Inner decorative rim ──
  const innerRim = new THREE.Mesh(
    new THREE.TorusGeometry(RADIUS * 0.6, RIM_TUBE * 0.6, 12, 80),
    new THREE.MeshPhongMaterial({ color: C_EMERALD, emissive: C_EMERALD, emissiveIntensity: 0.3 })
  );
  wheel.add(innerRim);

  // ── Spokes ──
  for (let i = 0; i < SPOKE_CNT; i++) {
    const angle = (i / SPOKE_CNT) * Math.PI * 2;

    // Outer spoke (hub → rim)
    const spokeLen = RADIUS - 0.3;
    const spokeGeo = new THREE.CylinderGeometry(0.055, 0.055, spokeLen, 6);
    const spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.position.set(
      Math.cos(angle) * (RADIUS / 2),
      Math.sin(angle) * (RADIUS / 2),
      0
    );
    spoke.rotation.z = angle + Math.PI / 2;
    wheel.add(spoke);

    // Inner spoke (hub → inner rim)
    const innerLen = RADIUS * 0.6 - 0.2;
    const iSpokeGeo = new THREE.CylinderGeometry(0.04, 0.04, innerLen, 6);
    const iSpoke = new THREE.Mesh(iSpokeGeo, spokeMat);
    iSpoke.position.set(
      Math.cos(angle) * (RADIUS * 0.3),
      Math.sin(angle) * (RADIUS * 0.3),
      0
    );
    iSpoke.rotation.z = angle + Math.PI / 2;
    wheel.add(iSpoke);
  }

  // ── Central hub ──
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.5, 32), hubMat);
  hub.rotation.x = Math.PI / 2;
  wheel.add(hub);

  // Hub glow sphere
  const hubGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: C_INDIGO, transparent: true, opacity: 0.6 })
  );
  wheel.add(hubGlow);

  // ── Gondolas ──
  const gondolas = [];
  for (let i = 0; i < GONDOLA_CNT; i++) {
    const angle = (i / GONDOLA_CNT) * Math.PI * 2;
    const mat = gondolaMats[i % gondolaMats.length];

    const gondolaGroup = new THREE.Group();

    // Main cabin box
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 0.55), mat);
    gondolaGroup.add(cabin);

    // Cabin roof
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.12, 0.65),
      new THREE.MeshPhongMaterial({ color: 0x1E2535 })
    );
    roof.position.y = 0.38;
    gondolaGroup.add(roof);

    // Window glow
    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(0.5, 0.3),
      new THREE.MeshBasicMaterial({ color: mat.color, transparent: true, opacity: 0.8 })
    );
    win.position.z = 0.28;
    gondolaGroup.add(win);

    // Gondola pivot arm
    const arm = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.04, 0.55, 6),
      spokeMat
    );
    arm.position.y = 0.55;
    gondolaGroup.add(arm);

    // Position on rim
    gondolaGroup.position.set(
      Math.cos(angle) * RADIUS,
      Math.sin(angle) * RADIUS,
      0
    );

    // Gondola always hangs down (counter-rotate)
    gondolaGroup.rotation.z = -angle;

    wheel.add(gondolaGroup);
    gondolas.push({ group: gondolaGroup, angle });
  }

  // ── LED dots on rim ──
  const ledPositions = [];
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 6, 6),
      new THREE.MeshBasicMaterial({
        color: i % 3 === 0 ? C_INDIGO : i % 3 === 1 ? C_EMERALD : C_AMBER,
        transparent: true,
        opacity: 0.9
      })
    );
    led.position.set(Math.cos(a) * RADIUS, Math.sin(a) * RADIUS, 0);
    wheel.add(led);
    ledPositions.push({ mesh: led, baseOpacity: 0.9, phase: Math.random() * Math.PI * 2 });
  }

  // ── Support Structure (A-frame legs) ──
  const legMat = new THREE.MeshPhongMaterial({ color: 0x1E2535, specular: 0x334155 });

  function makeLeg(x1, y1, z1, x2, y2, z2) {
    const dir = new THREE.Vector3(x2 - x1, y2 - y1, z2 - z1);
    const len = dir.length();
    const mid = new THREE.Vector3((x1+x2)/2, (y1+y2)/2, (z1+z2)/2);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, len, 8), legMat);
    leg.position.copy(mid);
    leg.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), dir.normalize());
    scene.add(leg);
  }

  makeLeg(-2, -RADIUS, 1.5, -5, -RADIUS-3.5, 0);
  makeLeg( 2, -RADIUS, 1.5,  5, -RADIUS-3.5, 0);
  makeLeg(-2, -RADIUS, -1.5,-5, -RADIUS-3.5, 0);
  makeLeg( 2, -RADIUS, -1.5, 5, -RADIUS-3.5, 0);

  // Cross brace
  makeLeg(-5, -RADIUS-3.5, 0, 5, -RADIUS-3.5, 0);

  // Axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 4, 16), hubMat);
  axle.rotation.x = Math.PI / 2;
  scene.add(axle);

  // ── Ground base ──
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(12, 0.4, 3),
    new THREE.MeshPhongMaterial({ color: 0x0D1117, specular: 0x334155 })
  );
  base.position.set(0, -RADIUS - 3.6, 0);
  scene.add(base);

  // ── Floating Particles ──
  const pCount = 800;
  const pGeo = new THREE.BufferGeometry();
  const pPos = new Float32Array(pCount * 3);
  const pCol = new Float32Array(pCount * 3);

  const pColors = [
    [0.388, 0.4, 0.945],   // indigo
    [0.063, 0.725, 0.506],  // emerald
    [0.961, 0.62, 0.043],   // amber
    [0.949, 0.282, 0.600],  // pink
  ];

  for (let i = 0; i < pCount; i++) {
    pPos[i*3]   = (Math.random() - 0.5) * 50;
    pPos[i*3+1] = (Math.random() - 0.5) * 35;
    pPos[i*3+2] = (Math.random() - 0.5) * 20 - 5;
    const c = pColors[Math.floor(Math.random() * pColors.length)];
    pCol[i*3]   = c[0];
    pCol[i*3+1] = c[1];
    pCol[i*3+2] = c[2];
  }
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({
    size: 0.12, vertexColors: true, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
  }));
  scene.add(particles);

  // ── Scroll tracking ──
  let scrollY = 0;
  let scrollVel = 0;
  let lastScroll = 0;
  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    scrollVel = scrollY - lastScroll;
    lastScroll = scrollY;
  });

  // ── Mouse parallax ──
  let mx = 0, my = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth  - 0.5) * 2;
    my = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  // ── Animation ──
  const clock = new THREE.Clock();
  let baseRotation = 0;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Scroll-driven rotation — faster scroll = faster spin
    const scrollFactor = 0.003;
    const baseSpeed = 0.003;
    baseRotation += baseSpeed + Math.abs(scrollVel) * scrollFactor;
    scrollVel *= 0.88; // dampen

    wheel.rotation.z = baseRotation;

    // Keep gondolas always hanging down (gravity simulation)
    gondolas.forEach(({ group, angle }) => {
      group.rotation.z = -wheel.rotation.z - angle;
    });

    // LED pulse
    ledPositions.forEach((led, i) => {
      led.mesh.material.opacity = 0.5 + 0.5 * Math.sin(t * 2 + led.phase);
    });

    // Hub glow pulse
    hubGlow.material.opacity = 0.4 + 0.3 * Math.sin(t * 1.5);

    // Camera gentle parallax
    camera.position.x += (mx * 2 - camera.position.x) * 0.04;
    camera.position.y += (-my * 1.5 + 2 - camera.position.y) * 0.04;

    // Scroll — camera slowly pulls back as user scrolls
    const maxScroll = document.body.scrollHeight - window.innerHeight;
    const scrollPct = maxScroll > 0 ? scrollY / maxScroll : 0;
    camera.position.z = 28 + scrollPct * 12;
    camera.lookAt(0, 0, 0);

    // Particles drift
    particles.rotation.y = t * 0.008;
    particles.rotation.x = t * 0.004;

    // Light pulse
    indigoLight.intensity  = 5 + Math.sin(t * 0.9) * 1.5;
    emeraldLight.intensity = 3.5 + Math.sin(t * 1.2 + 1) * 1;

    renderer.render(scene, camera);
  }

  animate();

  // Expose for external control
  window.wheelScene = { scene, camera, wheel, renderer };
})();
