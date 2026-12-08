import * as THREE from 'three';

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPosition;
  varying float vHeight;
  varying vec2 vUv;

  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise2(p);
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  float heightAt(vec2 p) {
    float broad = (fbm(p * 0.065 + vec2(uTime * 0.012, 0.0)) - 0.47) * 6.5;
    float ridge = sin(p.x * 0.12 + fbm(p * 0.025) * 2.0) * 0.52;
    float drift = cos(p.y * 0.10) * 0.34;
    float basin = -exp(-dot(p - vec2(1.0, -2.0), p - vec2(1.0, -2.0)) * 0.0018) * 1.2;
    return broad + ridge + drift + basin;
  }

  void main() {
    vec2 plane = position.xy;
    float elevation = heightAt(plane);
    vec3 displaced = vec3(plane.x, elevation, -plane.y);
    vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
    vWorldPosition = worldPosition.xyz;
    vHeight = elevation;
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const fragmentShader = /* glsl */ `
  float hash21(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  varying vec3 vWorldPosition;
  varying float vHeight;
  varying vec2 vUv;

  void main() {
    vec3 normal = normalize(cross(dFdx(vWorldPosition), dFdy(vWorldPosition)));
    if (normal.y < 0.0) normal = -normal;

    float altitude = smoothstep(-2.3, 2.8, vHeight);
    vec3 deep = vec3(0.055, 0.105, 0.091);
    vec3 moss = vec3(0.16, 0.245, 0.185);
    vec3 earth = vec3(0.34, 0.295, 0.205);
    vec3 chalk = vec3(0.57, 0.47, 0.335);
    vec3 color = mix(deep, moss, smoothstep(-2.5, -0.2, vHeight));
    color = mix(color, earth, smoothstep(0.0, 1.8, vHeight) * 0.78);
    color = mix(color, chalk, smoothstep(2.0, 3.6, vHeight) * 0.54);

    float contourPhase = abs(fract((vHeight + 3.2) * 1.55) - 0.5);
    float contour = 1.0 - smoothstep(0.475, 0.495, contourPhase);
    float majorPhase = abs(fract((vHeight + 3.2) * 0.31) - 0.5);
    float majorContour = 1.0 - smoothstep(0.485, 0.498, majorPhase);
    color = mix(color, vec3(0.69, 0.49, 0.32), contour * 0.21 + majorContour * 0.12);

    vec3 lightDirection = normalize(vec3(-0.38, 0.82, 0.42));
    float diffuse = max(dot(normal, lightDirection), 0.0);
    float ambient = 0.52 + diffuse * 0.58;
    float edgeLight = pow(1.0 - clamp(normal.y, 0.0, 1.0), 2.0) * 0.16;
    float distanceFade = 1.0 - smoothstep(34.0, 57.0, length(vWorldPosition.xz));
    color *= ambient;
    color += edgeLight * vec3(0.55, 0.34, 0.19);
    color = mix(vec3(0.035, 0.055, 0.047), color, 0.54 + distanceFade * 0.46);

    float fineGrain = noise2(vWorldPosition.xz * 1.8) * 0.025;
    color += fineGrain;
    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function hash21(x, y) {
  const value = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return value - Math.floor(value);
}

function noise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  let fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx);
  fy = fy * fy * (3 - 2 * fy);
  const a = hash21(ix, iy), b = hash21(ix + 1, iy);
  const c = hash21(ix, iy + 1), d = hash21(ix + 1, iy + 1);
  const ab = a + (b - a) * fx;
  const cd = c + (d - c) * fx;
  return ab + (cd - ab) * fy;
}

function fbm(x, y) {
  let value = 0, amplitude = 0.5;
  for (let i = 0; i < 5; i++) {
    value += amplitude * noise2(x, y);
    x *= 2.03; y *= 2.03; amplitude *= 0.5;
  }
  return value;
}

export function terrainHeight(x, z, time = 0) {
  const px = x, py = -z;
  const broad = (fbm(px * 0.065 + time * 0.012, py * 0.065) - 0.47) * 6.5;
  const ridge = Math.sin(px * 0.12 + fbm(px * 0.025, py * 0.025) * 2.0) * 0.52;
  const drift = Math.cos(py * 0.10) * 0.34;
  const dx = px - 1.0, dy = py + 2.0;
  const basin = -Math.exp(-(dx * dx + dy * dy) * 0.0018) * 1.2;
  return broad + ridge + drift + basin;
}

function makeStationGeometry(shape) {
  if (shape === 'orbit') return new THREE.TorusKnotGeometry(0.48, 0.105, 96, 12, 2, 3);
  if (shape === 'poly') return new THREE.IcosahedronGeometry(0.62, 1);
  if (shape === 'frame') return new THREE.OctahedronGeometry(0.7, 0);
  return new THREE.TorusGeometry(0.52, 0.11, 10, 42);
}

function makeStation(station) {
  const group = new THREE.Group();
  group.position.set(station.x, terrainHeight(station.x, station.z), station.z);

  const copper = new THREE.MeshStandardMaterial({ color: 0xd59a70, emissive: 0x5b3020, emissiveIntensity: 0.9, metalness: 0.72, roughness: 0.28 });
  const pale = new THREE.MeshStandardMaterial({ color: 0xd6c6a1, emissive: 0x4b4a35, emissiveIntensity: 0.48, metalness: 0.5, roughness: 0.36 });
  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0xc18b62, transparent: true, opacity: 0.52 });
  const base = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.026, 6, 72), ringMaterial);
  base.rotation.x = Math.PI / 2;
  base.position.y = 0.12;
  group.add(base);

  const inner = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.012, 5, 64), new THREE.MeshBasicMaterial({ color: 0x9ca78a, transparent: true, opacity: 0.38 }));
  inner.rotation.x = Math.PI / 2;
  inner.position.y = 0.16;
  group.add(inner);

  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 2.05, 8), new THREE.MeshBasicMaterial({ color: 0xd7a17a, transparent: true, opacity: 0.62 }));
  beam.position.y = 1.12;
  group.add(beam);

  const core = new THREE.Mesh(makeStationGeometry(station.shape), copper);
  core.position.y = 2.18;
  if (station.shape === 'orbit') core.rotation.set(0.7, 0.25, 0.4);
  if (station.shape === 'frame') core.rotation.set(0.25, 0.55, 0.15);
  group.add(core);

  const orbit = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.018, 5, 64), pale);
  orbit.position.y = 2.18;
  orbit.rotation.set(0.9, 0.3, 0.15);
  group.add(orbit);

  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.18, 16, 12), new THREE.MeshBasicMaterial({ color: 0xd9a77f, transparent: true, opacity: 0, depthWrite: false }));
  halo.position.y = 2.15;
  group.add(halo);

  const hit = new THREE.Mesh(new THREE.SphereGeometry(1.35, 12, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  hit.position.y = 2.12;
  hit.userData.stationId = station.id;
  group.add(hit);

  group.userData = { stationId: station.id, core, orbit, base, halo, hit, phase: Math.random() * Math.PI * 2 };
  return group;
}

function createPath(points) {
  const curve = new THREE.CatmullRomCurve3(points);
  const geometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(180));
  const material = new THREE.LineDashedMaterial({ color: 0xb38b65, transparent: true, opacity: 0.31, dashSize: 0.52, gapSize: 0.44, scale: 1 });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

export function createWorld({ canvas, stations, onSelect, onHover }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('WebGL 2 is not available in this browser.');

  const renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.65));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.22;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x101510);
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 180);

  scene.add(new THREE.HemisphereLight(0xb6bba0, 0x17231b, 1.25));
  const keyLight = new THREE.DirectionalLight(0xe7c19a, 2.0);
  keyLight.position.set(-18, 28, 20);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x8a9a73, 38, 75, 2);
  fillLight.position.set(18, 16, -20);
  scene.add(fillLight);

  const terrainSegments = window.innerWidth < 700 ? 150 : 220;
  const terrainGeometry = new THREE.PlaneGeometry(92, 92, terrainSegments, terrainSegments);
  const terrainMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
  });
  const terrain = new THREE.Mesh(terrainGeometry, terrainMaterial);
  terrain.frustumCulled = false;
  scene.add(terrain);

  const stationGroups = new Map();
  const hitTargets = [];
  for (const station of stations) {
    const group = makeStation(station);
    scene.add(group);
    stationGroups.set(station.id, group);
    hitTargets.push(group.userData.hit);
  }

  const routePoints = stations.map((station) => new THREE.Vector3(station.x, terrainHeight(station.x, station.z) + 0.38, station.z));
  routePoints.push(routePoints[0].clone());
  scene.add(createPath(routePoints));

  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, terrainHeight(0, 0), 0);
  const coreRingA = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.018, 5, 120), new THREE.MeshBasicMaterial({ color: 0x9d9a75, transparent: true, opacity: 0.34 }));
  coreRingA.rotation.x = Math.PI / 2;
  coreRingA.position.y = 0.24;
  coreGroup.add(coreRingA);
  const coreRingB = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.014, 5, 100), new THREE.MeshBasicMaterial({ color: 0xc08b62, transparent: true, opacity: 0.4 }));
  coreRingB.rotation.set(Math.PI / 2 + 0.2, 0.15, 0.1);
  coreRingB.position.y = 0.35;
  coreGroup.add(coreRingB);
  const coreOrb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38, 2), new THREE.MeshStandardMaterial({ color: 0xe1b38c, emissive: 0x85502f, emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.24 }));
  coreOrb.position.y = 1.25;
  coreGroup.add(coreOrb);
  const coreHit = new THREE.Mesh(new THREE.SphereGeometry(1.2, 12, 10), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  coreHit.position.y = 1.15;
  coreHit.userData.stationId = 'core';
  coreGroup.add(coreHit);
  scene.add(coreGroup);
  hitTargets.push(coreHit);

  const particleCount = window.innerWidth < 700 ? 300 : 680;
  const particlePositions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 92;
    particlePositions[i * 3 + 1] = 2 + Math.random() * 20;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 92;
  }
  const particleGeometry = new THREE.BufferGeometry();
  particleGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particles = new THREE.Points(particleGeometry, new THREE.PointsMaterial({ color: 0xc8b99b, size: 0.075, transparent: true, opacity: 0.56, sizeAttenuation: true, depthWrite: false }));
  scene.add(particles);

  let theta = 0.67;
  let phi = 0.92;
  let radius = window.innerWidth < 700 ? 83 : 69;
  let targetRadius = radius;
  const target = new THREE.Vector3(0, 0.1, 0);
  const desiredTarget = target.clone();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(2, 2);
  let hoveredId = null;
  let dragging = null;
  let foundCore = false;
  let quality = 'HIGH';
  let lastTime = 0;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const labelAnchors = new Map();

  for (const station of stations) {
    const group = stationGroups.get(station.id);
    labelAnchors.set(station.id, new THREE.Vector3(0, 3.35, 0).add(group.position));
  }

  function updateCamera() {
    target.lerp(desiredTarget, 0.055);
    radius += (targetRadius - radius) * 0.08;
    const offset = new THREE.Vector3(
      radius * Math.sin(phi) * Math.sin(theta),
      radius * Math.cos(phi),
      radius * Math.sin(phi) * Math.cos(theta),
    );
    camera.position.copy(target).add(offset);
    camera.lookAt(target);
  }

  function pick(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const intersections = raycaster.intersectObjects(hitTargets, false);
    if (!intersections.length) return null;
    return intersections[0].object.userData.stationId || null;
  }

  function setHover(id) {
    if (hoveredId === id) return;
    hoveredId = id;
    for (const [stationId, group] of stationGroups) {
      group.userData.halo.material.opacity = stationId === id ? 0.12 : 0;
    }
    if (onHover) onHover(id);
    canvas.style.cursor = id ? 'pointer' : (dragging ? 'grabbing' : 'grab');
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    dragging = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastY: event.clientY, moved: false };
    canvas.setPointerCapture?.(event.pointerId);
    canvas.style.cursor = 'grabbing';
  });

  canvas.addEventListener('pointermove', (event) => {
    if (dragging) {
      const dx = event.clientX - dragging.lastX;
      const dy = event.clientY - dragging.lastY;
      if (Math.abs(event.clientX - dragging.x) + Math.abs(event.clientY - dragging.y) > 5) dragging.moved = true;
      if (dragging.moved) {
        theta -= dx * 0.0052;
        phi = THREE.MathUtils.clamp(phi + dy * 0.0048, 0.34, 1.38);
      }
      dragging.lastX = event.clientX;
      dragging.lastY = event.clientY;
    } else {
      setHover(pick(event.clientX, event.clientY));
    }
  });

  canvas.addEventListener('pointerup', (event) => {
    if (!dragging) return;
    const wasClick = !dragging.moved;
    dragging = null;
    if (wasClick) {
      const id = pick(event.clientX, event.clientY);
      if (id === 'core' && !foundCore) {
        if (onSelect) onSelect('locked-core');
      } else if (id && onSelect) {
        onSelect(id);
      }
    }
    canvas.style.cursor = hoveredId ? 'pointer' : 'grab';
  });

  canvas.addEventListener('pointercancel', () => { dragging = null; canvas.style.cursor = 'grab'; });
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    targetRadius = THREE.MathUtils.clamp(targetRadius + event.deltaY * 0.035, 39, 105);
  }, { passive: false });

  function onKeyDown(event) {
    if (event.target && /^(INPUT|TEXTAREA|BUTTON|A|SELECT)$/.test(event.target.tagName)) return;
    const key = event.key.toLowerCase();
    if (key === 'a' || key === 'arrowleft') theta += 0.045;
    if (key === 'd' || key === 'arrowright') theta -= 0.045;
    if (key === 'w' || key === 'arrowup') phi = THREE.MathUtils.clamp(phi - 0.035, 0.34, 1.38);
    if (key === 's' || key === 'arrowdown') phi = THREE.MathUtils.clamp(phi + 0.035, 0.34, 1.38);
    if (key === 'r') resetView();
  }
  window.addEventListener('keydown', onKeyDown);

  function focusOnStation(id) {
    if (id === 'core') {
      desiredTarget.set(0, terrainHeight(0, 0) + 0.5, 0);
      targetRadius = window.innerWidth < 700 ? 64 : 52;
      return;
    }
    const station = stations.find((item) => item.id === id);
    if (!station) return;
    desiredTarget.set(station.x, terrainHeight(station.x, station.z) + 0.8, station.z);
    targetRadius = window.innerWidth < 700 ? 66 : 53;
  }

  function pulseStation(id) {
    const group = stationGroups.get(id);
    if (!group) return;
    group.userData.halo.material.opacity = 0.28;
    group.userData.halo.scale.setScalar(1.05);
    group.userData.core.material.emissiveIntensity = 1.8;
  }

  function unlockCore() {
    foundCore = true;
    coreOrb.material.emissiveIntensity = 2.4;
    coreRingA.material.opacity = 0.7;
    coreRingB.material.opacity = 0.72;
  }

  function resetView() {
    theta = 0.67;
    phi = 0.92;
    targetRadius = window.innerWidth < 700 ? 83 : 69;
    desiredTarget.set(0, 0.1, 0);
  }

  function setQuality(next) {
    quality = next;
    const pixelRatio = next === 'HIGH' ? Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.25 : 1.65) : Math.min(window.devicePixelRatio || 1, 1);
    renderer.setPixelRatio(pixelRatio);
    particles.visible = next === 'HIGH';
    return quality;
  }

  function getLabelPositions() {
    const result = {};
    for (const [id, anchor] of labelAnchors) {
      const group = stationGroups.get(id);
      anchor.y = terrainHeight(group.position.x, group.position.z) + 3.35;
      const projected = anchor.clone().project(camera);
      result[id] = {
        x: (projected.x * 0.5 + 0.5) * window.innerWidth,
        y: (-projected.y * 0.5 + 0.5) * window.innerHeight,
        visible: projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 1.15 && Math.abs(projected.y) < 1.15,
      };
    }
    return result;
  }

  function resize() {
    const width = window.innerWidth, height = window.innerHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(quality === 'HIGH' ? Math.min(window.devicePixelRatio || 1, width < 700 ? 1.25 : 1.65) : Math.min(window.devicePixelRatio || 1, 1));
    renderer.setSize(width, height, false);
    if (width < 700 && radius < 70) targetRadius = 83;
  }
  window.addEventListener('resize', resize);

  function animate(time) {
    const elapsed = time * 0.001;
    const delta = Math.min((time - lastTime) * 0.001 || 0.016, 0.05);
    lastTime = time;
    terrainMaterial.uniforms.uTime.value = reducedMotion ? 0 : elapsed;
    updateCamera();

    for (const group of stationGroups.values()) {
      const data = group.userData;
      group.position.y = terrainHeight(group.position.x, group.position.z, reducedMotion ? 0 : elapsed);
      data.core.rotation.y += delta * 0.23;
      data.core.rotation.x += delta * 0.07;
      data.orbit.rotation.z += delta * 0.11;
      data.base.rotation.z += delta * 0.025;
      data.halo.scale.setScalar(1 + Math.sin(elapsed * 1.7 + data.phase) * 0.05);
      if (hoveredId === data.stationId) data.halo.material.opacity = 0.12;
      else data.halo.material.opacity *= 0.985;
      data.core.material.emissiveIntensity += (0.9 - data.core.material.emissiveIntensity) * 0.025;
    }
    coreGroup.position.y = terrainHeight(0, 0, reducedMotion ? 0 : elapsed);
    coreRingA.rotation.z += delta * 0.04;
    coreRingB.rotation.y += delta * 0.08;
    coreOrb.rotation.y += delta * 0.16;
    coreOrb.position.y = 1.25 + Math.sin(elapsed * 0.8) * 0.12;
    particles.rotation.y += delta * 0.006;
    if (!reducedMotion) particles.position.y = Math.sin(elapsed * 0.18) * 0.25;

    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(animate);

  return {
    focusOnStation,
    pulseStation,
    unlockCore,
    resetView,
    setQuality,
    getLabelPositions,
    getQuality: () => quality,
    dispose() {
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      renderer.dispose();
    },
  };
}
