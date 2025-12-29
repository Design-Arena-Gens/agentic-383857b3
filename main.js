import * as THREE from "https://unpkg.com/three@0.160.1/build/three.module.js";
import { OrbitControls } from "https://unpkg.com/three@0.160.1/examples/jsm/controls/OrbitControls.js";

const canvas = document.querySelector("#scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
camera.position.set(4.5, 3.5, 7.5);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = 4;
controls.maxDistance = 15;
controls.maxPolarAngle = Math.PI * 0.9;

const bottleGroup = new THREE.Group();
scene.add(bottleGroup);

const ground = new THREE.Mesh(
  new THREE.CircleGeometry(6.5, 64),
  new THREE.MeshStandardMaterial({
    color: new THREE.Color("#0c1533"),
    roughness: 0.85,
    metalness: 0.1,
  }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

const createLabelTexture = () => {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size / 2;
  const ctx = canvas.getContext("2d");

  const gradient = ctx.createLinearGradient(0, 0, size, canvas.height);
  gradient.addColorStop(0, "#2ea7ff");
  gradient.addColorStop(0.5, "#73d1ff");
  gradient.addColorStop(1, "#2ea7ff");

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, canvas.height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
  for (let i = 0; i < 8; i += 1) {
    const x = (i / 8) * size;
    ctx.fillRect(x, 0, 6, canvas.height);
  }

  const smileyRadius = canvas.height * 0.35;
  const smileyX = canvas.width / 2;
  const smileyY = canvas.height / 2;

  ctx.fillStyle = "#ffe45c";
  ctx.beginPath();
  ctx.arc(smileyX, smileyY, smileyRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#161614";
  const eyeOffsetX = smileyRadius * 0.45;
  const eyeOffsetY = smileyRadius * -0.2;
  const eyeRadius = smileyRadius * 0.12;
  ctx.beginPath();
  ctx.arc(smileyX - eyeOffsetX, smileyY + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
  ctx.arc(smileyX + eyeOffsetX, smileyY + eyeOffsetY, eyeRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = smileyRadius * 0.12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(smileyX, smileyY + smileyRadius * 0.15, smileyRadius * 0.55, Math.PI * 0.1, Math.PI - Math.PI * 0.1);
  ctx.strokeStyle = "#161614";
  ctx.stroke();

  ctx.font = `${smileyRadius * 0.8}px "Nunito", "Inter", sans-serif`;
  ctx.fillStyle = "rgba(12, 21, 51, 0.9)";
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillText("SMILE WATER", smileyX, canvas.height * 0.05);

  ctx.textBaseline = "bottom";
  ctx.fillText("STAY HYDRATED", smileyX, canvas.height * 0.95);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = 1;
  return texture;
};

const bottleMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color("#d6f3ff"),
  ior: 1.33,
  transmission: 1,
  thickness: 0.4,
  roughness: 0.05,
  metalness: 0.02,
  clearcoat: 0.1,
  clearcoatRoughness: 0.15,
});

const labelMaterial = new THREE.MeshStandardMaterial({
  map: createLabelTexture(),
  roughness: 0.4,
  metalness: 0.1,
});

const bodyGeometry = new THREE.CylinderGeometry(1.1, 1.35, 5.5, 128, 1, true);
const body = new THREE.Mesh(bodyGeometry, bottleMaterial);
body.castShadow = true;
body.receiveShadow = true;
bottleGroup.add(body);

const labelGeometry = new THREE.CylinderGeometry(1.14, 1.14, 2.2, 128, 1, true);
const label = new THREE.Mesh(labelGeometry, labelMaterial);
label.position.y = -0.2;
label.castShadow = true;
bottleGroup.add(label);

const topGeometry = new THREE.CylinderGeometry(0.7, 1.05, 1, 96);
const topMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color("#e8f8ff"),
  roughness: 0.2,
  metalness: 0.05,
  clearcoat: 0.3,
  clearcoatRoughness: 0.2,
});
const top = new THREE.Mesh(topGeometry, topMaterial);
top.position.y = 3.25;
top.castShadow = true;
bottleGroup.add(top);

const capGeometry = new THREE.CylinderGeometry(0.8, 0.8, 0.6, 96);
const capMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color("#1f3fdd"),
  roughness: 0.35,
  metalness: 0.2,
});
const cap = new THREE.Mesh(capGeometry, capMaterial);
cap.position.y = 3.85;
cap.castShadow = true;
bottleGroup.add(cap);

const capRidgesGeometry = new THREE.TorusGeometry(0.8, 0.06, 16, 64);
const capRidges = new THREE.Mesh(capRidgesGeometry, capMaterial);
capRidges.rotation.x = Math.PI / 2;
capRidges.position.y = 3.7;
capRidges.castShadow = true;
bottleGroup.add(capRidges);

const waterGeometry = new THREE.CylinderGeometry(1.08, 1.32, 5.1, 128);
const waterMaterial = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color("#8fd7ff"),
  transparent: true,
  opacity: 0.6,
  transmission: 0.95,
  thickness: 1.1,
  roughness: 0.08,
});
const water = new THREE.Mesh(waterGeometry, waterMaterial);
water.position.y = -0.1;
water.castShadow = true;
water.receiveShadow = true;
bottleGroup.add(water);

const rimGeometry = new THREE.TorusGeometry(1.05, 0.05, 16, 96);
const rimMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color("#dbe9ff"),
  roughness: 0.2,
});
const rim = new THREE.Mesh(rimGeometry, rimMaterial);
rim.position.y = 2.4;
rim.rotation.x = Math.PI / 2;
rim.castShadow = true;
bottleGroup.add(rim);

const baseGeometry = new THREE.CylinderGeometry(1.05, 1.2, 0.3, 128);
const baseMaterial = new THREE.MeshStandardMaterial({
  color: new THREE.Color("#e3f1ff"),
  roughness: 0.15,
  metalness: 0.05,
});
const base = new THREE.Mesh(baseGeometry, baseMaterial);
base.position.y = -2.9;
base.castShadow = true;
base.receiveShadow = true;
bottleGroup.add(base);

const glowGeometry = new THREE.CylinderGeometry(1.4, 1.6, 5.8, 96, 1, true);
const glowMaterial = new THREE.MeshBasicMaterial({
  color: new THREE.Color("#58b8ff"),
  transparent: true,
  opacity: 0.12,
  side: THREE.DoubleSide,
});
const glow = new THREE.Mesh(glowGeometry, glowMaterial);
glow.position.y = 0;
bottleGroup.add(glow);

const light = new THREE.DirectionalLight("#dff5ff", 1.1);
light.position.set(5, 8, 6);
light.castShadow = true;
light.shadow.mapSize.width = 2048;
light.shadow.mapSize.height = 2048;
scene.add(light);

const rimLight = new THREE.DirectionalLight("#7ec8ff", 0.5);
rimLight.position.set(-6, 4, -5);
scene.add(rimLight);

const fillLight = new THREE.PointLight("#3d7aff", 1.2, 15);
fillLight.position.set(0, 4, 5);
scene.add(fillLight);

scene.add(new THREE.AmbientLight("#adc8ff", 0.35));

const moon = new THREE.Mesh(
  new THREE.SphereGeometry(0.8, 32, 32),
  new THREE.MeshStandardMaterial({
    color: "#ffffff",
    emissive: "#cdd5ff",
    emissiveIntensity: 1.8,
  }),
);
moon.position.set(-3.2, 5.5, -2.5);
moon.castShadow = false;
scene.add(moon);

const starsGeometry = new THREE.BufferGeometry();
const starsCount = 512;
const positions = new Float32Array(starsCount * 3);
for (let i = 0; i < starsCount; i += 1) {
  positions[i * 3] = (Math.random() - 0.5) * 40;
  positions[i * 3 + 1] = Math.random() * 18 + 2;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 40;
}
starsGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
const starsMaterial = new THREE.PointsMaterial({
  color: "#89b7ff",
  size: 0.12,
  sizeAttenuation: true,
});
const stars = new THREE.Points(starsGeometry, starsMaterial);
scene.add(stars);

const resize = () => {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
};

const tick = () => {
  requestAnimationFrame(tick);
  controls.update();
  bottleGroup.rotation.y += 0.0015;
  glow.material.opacity = 0.08 + Math.sin(performance.now() * 0.001) * 0.02;
  renderer.render(scene, camera);
};

window.addEventListener("resize", resize);
resize();
tick();
