import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const scene = new THREE.Scene();

const releaseDate = new Date('December 18, 2026 00:00:00').getTime(); // countdown setFromObject

const bgTexture = new THREE.TextureLoader().load('/textures/bg.jpg');
bgTexture.colorSpace = THREE.SRGBColorSpace;
scene.background = bgTexture;

const camera = new THREE.PerspectiveCamera(
  45,
  window.innerWidth / window.innerHeight,
  0.5,
  100
);
camera.position.set(1, -1.35, 9.45);
camera.lookAt(0, 0, 2);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);


scene.add(new THREE.AmbientLight(0xffffff, 1.4));

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(4, 6, 5);
scene.add(sun);

const greenLight = new THREE.PointLight(0x36ff79, 40);
greenLight.position.set(-3, 2, -2);
scene.add(greenLight);

const doomGroup = new THREE.Group();
scene.add(doomGroup);



const timer = setInterval(() => {
  const now = new Date().getTime();
  const distance = releaseDate - now;

  if (distance <= 0) {
    clearInterval(timer);
    document.getElementById('doom-countdown').innerHTML = '<h3>DOOMSDAY IS HERE</h3>';
    return;
  }



  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((distance % (1000 * 60)) / 1000);

  document.getElementById("days").innerText = String(days).padStart(2, "0");


  document.getElementById("hours").innerText = String(hours).padStart(2, "0");
  document.getElementById("minutes").innerText = String(minutes).padStart(2, "0");
  document.getElementById("seconds").innerText = String(seconds).padStart(2, "0");
}, 1000);

const ringRadius = 4.1045;

const ring = new THREE.Mesh(
  new THREE.TorusGeometry(ringRadius, 0.02, 8, 120),
  new THREE.MeshBasicMaterial({ color: 0x36ff79 })
);
ring.rotation.x = Math.PI / 2;
doomGroup.add(ring);


const orbGeometry = new THREE.SphereGeometry(0.07, 12, 12);
const orbMaterial = new THREE.MeshBasicMaterial({ color: 0xbaffd0 });
const orbs = [];

for (let i = 0; i < 7; i += 1) {
  const orb = new THREE.Mesh(orbGeometry, orbMaterial);
  doomGroup.add(orb);
  orbs.push(orb);
}

const loading = document.getElementById('loading');
const loadBar = document.getElementById('load-bar');

new GLTFLoader().load(
  '/models/doom.glb',

  (gltf) => {
    const doom = gltf.scene;

    const size = new THREE.Box3().setFromObject(doom).getSize(new THREE.Vector3());
    doom.scale.setScalar(6 / size.y);

    const center = new THREE.Box3().setFromObject(doom).getCenter(new THREE.Vector3());
    doom.position.sub(center);

    doomGroup.add(doom);
    loading.classList.add('hidden');
  },


  (event) => {
    if (event.total > 0) {
      loadBar.style.width = `${(event.loaded / event.total) * 100}%`;
    }
  },

  (error) => {
    console.error('There is an issue to load the model:', error);
    loading.querySelector('p').textContent = 'There is an issue to load the model.';
  }
);
///audio
const audio = document.getElementById('bgaudio');
let audioStarted = false;

function startAudio() {
  if (audioStarted) return;

  audio.play().then(() => {
    audioStarted = true;
    document.removeEventListener('pointerdown', startAudio);
    document.removeEventListener('touchstart', startAudio);
    document.removeEventListener('click', startAudio);
    document.removeEventListener('keydown', startAudio);
  }).catch(() => {});
}

document.addEventListener('pointerdown', startAudio);
document.addEventListener('touchstart', startAudio, { passive: true });
document.addEventListener('click', startAudio);
document.addEventListener('keydown', startAudio);


function resize() {
  const mobile = window.innerWidth < 900;

  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  doomGroup.position.x = mobile ? 0 : 1.8;
  doomGroup.scale.setScalar(mobile ? 0.8 : 1);
  camera.position.z = mobile ? 10.5 : 8.5;
}

window.addEventListener('resize', resize);
resize();


const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const time = clock.getElapsedTime();

  doomGroup.rotation.y = time * 0.2;

  orbs.forEach((orb, index) => {
    const angle = time * 0.4 + (index / orbs.length) * Math.PI * 2;
    orb.position.x = Math.cos(angle) * ringRadius;
    orb.position.z = Math.sin(angle) * ringRadius;
  });

  renderer.render(scene, camera);
}

animate();
