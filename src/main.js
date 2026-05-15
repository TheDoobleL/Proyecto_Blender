import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// --- 1. Theme Toggler Logic ---
const themeToggleBtn = document.getElementById('theme-toggle');
const sunIcon = document.getElementById('sun-icon');
const moonIcon = document.getElementById('moon-icon');
const htmlElement = document.documentElement;

// Function to update the 3D scene background based on theme
function updateSceneTheme(isDark) {
    if (!scene) return;
    
    // Smooth transition colors
    const darkColor = new THREE.Color('#0f172a');
    const lightColor = new THREE.Color('#f8fafc');
    
    scene.background = isDark ? darkColor : lightColor;
    
    // Optionally, adjust light intensity based on theme
    if (ambientLight) {
        ambientLight.intensity = isDark ? 0.5 : 0.8;
    }
    if (directionalLight) {
        directionalLight.intensity = isDark ? 1.0 : 1.5;
    }
}

themeToggleBtn.addEventListener('click', () => {
    const isDark = htmlElement.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';
    
    htmlElement.setAttribute('data-theme', newTheme);
    
    if (newTheme === 'dark') {
        sunIcon.classList.add('hidden');
        moonIcon.classList.remove('hidden');
    } else {
        sunIcon.classList.remove('hidden');
        moonIcon.classList.add('hidden');
    }
    
    updateSceneTheme(newTheme === 'dark');
});

// --- 2. Three.js Scene Setup ---
const container = document.getElementById('canvas-container');
const loadingIndicator = document.getElementById('loading-indicator');

// Scene
const scene = new THREE.Scene();
// Set initial background based on HTML theme attribute
const initialIsDark = htmlElement.getAttribute('data-theme') === 'dark';
scene.background = new THREE.Color(initialIsDark ? '#0f172a' : '#f8fafc');
// Optional: add some fog to blend the horizon
scene.fog = new THREE.FogExp2(initialIsDark ? '#0f172a' : '#f8fafc', 0.05);

// Camera
const camera = new THREE.PerspectiveCamera(
    45, 
    container.clientWidth / container.clientHeight, 
    0.1, 
    100
);
// Position camera to look at the setup
camera.position.set(5, 3, 5);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
// Inject canvas into the container
container.appendChild(renderer.domElement);

// Controls (Orbit)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; // Smooth rotation
controls.dampingFactor = 0.05;
controls.autoRotate = true; // Slowly rotate to show off the scene
controls.autoRotateSpeed = 0.5;
controls.enablePan = false; // Disable panning to keep focus on setup
controls.minDistance = 2; // Min zoom
controls.maxDistance = 15; // Max zoom
controls.maxPolarAngle = Math.PI / 2 + 0.1; // Limit rotation to not go below ground

// Lights
const ambientLight = new THREE.AmbientLight(0xffffff, initialIsDark ? 0.5 : 0.8);
scene.add(ambientLight);

const directionalLight = new THREE.DirectionalLight(0xffffff, initialIsDark ? 1.0 : 1.5);
directionalLight.position.set(5, 10, 7);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 1024;
directionalLight.shadow.mapSize.height = 1024;
directionalLight.shadow.bias = -0.001;
scene.add(directionalLight);

// Add a subtle point light to represent a monitor screen glow
const monitorGlow = new THREE.PointLight(0x3b82f6, 1.5, 5);
monitorGlow.position.set(0, 1, 0); // Will adjust when model is loaded
scene.add(monitorGlow);

// --- 3. Model Loader Setup ---
const gltfLoader = new GLTFLoader();

// Helper to create a placeholder geometry while the real model isn't there
function createPlaceholder() {
    const geometry = new THREE.BoxGeometry(2, 1, 1);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x3b82f6,
        wireframe: true 
    });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.y = 0.5;
    cube.castShadow = true;
    scene.add(cube);
    
    // Add a desk plane
    const planeGeo = new THREE.PlaneGeometry(10, 10);
    const planeMat = new THREE.MeshStandardMaterial({ 
        color: initialIsDark ? 0x1e293b : 0xe2e8f0,
        roughness: 0.8
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
}

// TODO: REEMPLAZA ESTA RUTA POR LA DE TU ARCHIVO .GLB CUANDO LO TENGAS LISTO
const MODEL_URL = ''; // e.g., '/models/developer_setup.glb'

if (MODEL_URL) {
    gltfLoader.load(
        MODEL_URL,
        (gltf) => {
            const model = gltf.scene;
            
            // Center and scale the model as needed
            model.position.set(0, 0, 0);
            
            // Enable shadows for all meshes in the model
            model.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            scene.add(model);
            
            // Hide loading indicator
            if (loadingIndicator) loadingIndicator.style.opacity = '0';
        },
        (progress) => {
            // Optional: Update loading text percentage
            if (loadingIndicator) {
                const percent = Math.round((progress.loaded / progress.total) * 100);
                loadingIndicator.innerText = `Cargando 3D... ${percent}%`;
            }
        },
        (error) => {
            console.error('Error loading the GLB model:', error);
            createPlaceholder();
            if (loadingIndicator) loadingIndicator.innerText = 'Error cargando modelo';
        }
    );
} else {
    // If no URL is provided yet, show the placeholder
    createPlaceholder();
    if (loadingIndicator) loadingIndicator.style.opacity = '0';
}

// --- 4. Animation Loop & Resize Handler ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    
    // Required if controls.enableDamping or controls.autoRotate are set
    controls.update();
    
    // Animate monitor glow slightly for effect
    const elapsedTime = clock.getElapsedTime();
    monitorGlow.intensity = 1.5 + Math.sin(elapsedTime * 2) * 0.2;

    renderer.render(scene, camera);
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
});

// Start loop
animate();
