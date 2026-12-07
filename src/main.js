
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// SCENE
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050807);
const bgTexture = new THREE.TextureLoader().load('textures/bg.jpg');
// CAMERA
const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(1, 1, 3);

// RENDERER
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

// LIGHTING
const ambient = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambient);

const greenLight = new THREE.PointLight(0x00ff44, 30);
greenLight.position.set(2, 3, 4);
scene.add(greenLight);

// LOAD DOCTOR DOOM
const loader = new GLTFLoader();

loader.load(
  '/models/doom.glb',
  (gltf) => {
    const doom = gltf.scene;

    const box = new THREE.Box3().setFromObject(doom);
    const size = box.getSize(new THREE.Vector3());

    if (size.y > 0) {
      doom.scale.setScalar(5 / size.y);
    }

    const center = new THREE.Box3()
      .setFromObject(doom)
      .getCenter(new THREE.Vector3());

    doom.position.sub(center);

    scene.add(doom);

   
  },
  undefined,
  (error) => {
    console.error('Model loading error:', error);
  }
);



// ANIMATION
function animate() {
  
  requestAnimationFrame(animate);
  renderer.render(scene, camera);
}

animate();

// RESIZE
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
