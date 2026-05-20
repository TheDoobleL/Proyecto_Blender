import './style.css'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// --- Particles Background (lightweight) ---
function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;

    const particles = [];
    const count = Math.max(18, Math.round((w * h) / 90000));

    function rand(min, max) { return Math.random() * (max - min) + min }

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * w,
            y: Math.random() * h,
            vx: rand(-0.3, 0.3),
            vy: rand(-0.05, 0.05),
            r: rand(0.6, 3.5),
            hue: Math.random() > 0.5 ? 190 : 320,
            alpha: rand(0.05, 0.25)
        });
    }

    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);

    function draw() {
        ctx.clearRect(0, 0, w, h);
        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -50) p.x = w + 50;
            if (p.x > w + 50) p.x = -50;
            if (p.y < -50) p.y = h + 50;
            if (p.y > h + 50) p.y = -50;

            const grd = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 8);
            grd.addColorStop(0, `hsla(${p.hue},100%,65%,${p.alpha})`);
            grd.addColorStop(0.4, `hsla(${p.hue},100%,60%,${p.alpha * 0.45})`);
            grd.addColorStop(1, 'rgba(0,0,0,0)');

            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = grd;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r * 6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
}

// Initialize particles after DOM is ready
window.addEventListener('load', () => {
    initParticles();
});

// --- 1. SPA Navigation Logic ---
const navLinks = document.querySelectorAll('.nav-links a');
const navLinksContainer = document.querySelector('.nav-links');
const sectionScreens = document.querySelectorAll('.section-screen');
const buttonsWithNavigate = document.querySelectorAll('[data-navigate]');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');

// Alternar menú móvil
if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener('click', () => {
        navLinksContainer.classList.toggle('mobile-active');
    });
}

function navigateTo(targetId) {
    // Cerrar el menú móvil automáticamente al hacer clic en un enlace
    if (navLinksContainer.classList.contains('mobile-active')) {
        navLinksContainer.classList.remove('mobile-active');
    }
    // Hide all sections
    sectionScreens.forEach(section => {
        section.classList.remove('active-screen');
    });
    
    // Deactivate all links
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
        targetSection.classList.add('active-screen');
        
        // Forzar actualización de tamaño de los canvas (Three.js) ahora que el contenedor es visible
        setTimeout(() => {
            window.dispatchEvent(new Event('resize'));
        }, 50);
    }
    
    // Activate target link
    const targetLink = document.querySelector(`.nav-links a[data-target="${targetId}"]`);
    if (targetLink) {
        targetLink.classList.add('active');
    }
}

// Add event listeners to nav links
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('data-target');
        navigateTo(targetId);
        // Smooth scroll to the section after activation
        setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
    });
});

// Add event listeners to navigation buttons (e.g., ACCESS_PROJECTS)
buttonsWithNavigate.forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = btn.getAttribute('data-navigate');
        navigateTo(targetId);
        // Smooth scroll to the section after activation (small delay to allow layout update)
        setTimeout(() => {
            const el = document.getElementById(targetId);
            if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
    });
});

// --- 2. Interactive Neon Toggle Logic ---
const neonToggleBtn = document.getElementById('neon-toggle');
const rootElement = document.documentElement;

// State: 0 = Cyan main, 1 = Magenta main
let neonState = 0; 

function updateNeonUI() {
    if (neonState === 0) {
        rootElement.style.setProperty('--accent-color', 'var(--neon-cyan)');
        rootElement.style.setProperty('--border-color', 'rgba(0, 243, 255, 0.3)');
        neonToggleBtn.style.color = 'var(--neon-magenta)';
        neonToggleBtn.style.borderColor = 'var(--neon-magenta)';
    } else {
        rootElement.style.setProperty('--accent-color', 'var(--neon-magenta)');
        rootElement.style.setProperty('--border-color', 'rgba(255, 0, 255, 0.3)');
        neonToggleBtn.style.color = 'var(--neon-cyan)';
        neonToggleBtn.style.borderColor = 'var(--neon-cyan)';
    }
}

// Function to update the 3D scene lights based on neon toggle
function updateSceneLights() {
    if (!scene) return;
    
    // Swap colors between monitor glow and directional light
    const colorA = 0x00f3ff; // Cyan
    const colorB = 0xff00ff; // Magenta
    
    if (neonState === 0) {
        monitorGlow.color.setHex(colorA);
        directionalLight.color.setHex(colorB);
    } else {
        monitorGlow.color.setHex(colorB);
        directionalLight.color.setHex(colorA);
    }
}

neonToggleBtn.addEventListener('click', () => {
    neonState = neonState === 0 ? 1 : 0;
    updateNeonUI();
    updateSceneLights();
});

// --- 2.5 Global Theme Toggle (Dark/Light Mode) ---
const themeToggleBtn = document.getElementById('global-theme-toggle');
const iconSun = document.getElementById('theme-icon-sun');
const iconMoon = document.getElementById('theme-icon-moon');

// Verificamos estado inicial
let isLightMode = false;

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        isLightMode = !isLightMode;
        
        if (isLightMode) {
            // Cambiar a Light Mode
            document.documentElement.setAttribute('data-theme', 'light');
            iconSun.style.display = 'none';
            iconMoon.style.display = 'block';
            
            // Actualizar fondos 3D para combinar con Light Mode
            if (scene) scene.background.set('#f0f4f8');
            if (scene.fog) scene.fog.color.set('#f0f4f8');
            if (projectScene) projectScene.background.set('#f0f4f8');
        } else {
            // Cambiar a Dark Mode
            document.documentElement.setAttribute('data-theme', 'dark');
            iconSun.style.display = 'block';
            iconMoon.style.display = 'none';
            
            // Restaurar fondos 3D originales
            if (scene) scene.background.set('#050608');
            if (scene.fog) scene.fog.color.set('#050608');
            if (projectScene) projectScene.background.set('#050608');
        }
    });
}

// --- 3. Three.js Scene Setup (Cyberpunk) ---
const container = document.getElementById('canvas-container');
const loadingIndicator = document.getElementById('loading-indicator');

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color('#050608'); // Deep dark
// Dark fog for cyberpunk depth
scene.fog = new THREE.FogExp2('#050608', 0.04);

// Camera
const camera = new THREE.PerspectiveCamera(
    45, 
    container.clientWidth / container.clientHeight, 
    0.1, 
    100
);
camera.position.set(6, 4, 8);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

// Controls (Orbit)
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.3;
controls.enablePan = false;
controls.minDistance = 3;
controls.maxDistance = 20;
controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't go below ground

// Lights - Cyberpunk Setup
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); // Low ambient
scene.add(ambientLight);

// Magenta directional light
const directionalLight = new THREE.DirectionalLight(0xff00ff, 2.0);
directionalLight.position.set(5, 8, -5);
directionalLight.castShadow = true;
directionalLight.shadow.mapSize.width = 2048;
directionalLight.shadow.mapSize.height = 2048;
directionalLight.shadow.bias = -0.001;
scene.add(directionalLight);

// Cyan monitor glow / point light
const monitorGlow = new THREE.PointLight(0x00f3ff, 3.0, 10);
monitorGlow.position.set(0, 1.5, 0); 
scene.add(monitorGlow);

// Additional subtle rim light
const rimLight = new THREE.SpotLight(0xffffff, 1.0);
rimLight.position.set(-5, 5, -5);
rimLight.lookAt(0, 0, 0);
scene.add(rimLight);

// --- 4. Model Loader Setup ---
const gltfLoader = new GLTFLoader();

function createPlaceholder() {
    // Create a generic tech box
    const geometry = new THREE.BoxGeometry(2, 2, 2);
    const material = new THREE.MeshStandardMaterial({ 
        color: 0x111111,
        roughness: 0.2,
        metalness: 0.8
    });
    const cube = new THREE.Mesh(geometry, material);
    cube.position.y = 1;
    cube.castShadow = true;
    cube.receiveShadow = true;
    scene.add(cube);
    
    // Add wireframe box for tech feel
    const wireframeGeo = new THREE.BoxGeometry(2.1, 2.1, 2.1);
    const wireframeMat = new THREE.MeshBasicMaterial({
        color: 0x00f3ff,
        wireframe: true,
        transparent: true,
        opacity: 0.3
    });
    const wireframe = new THREE.Mesh(wireframeGeo, wireframeMat);
    wireframe.position.y = 1;
    scene.add(wireframe);
    
    // Add a dark reflective grid plane
    const planeGeo = new THREE.PlaneGeometry(20, 20);
    const planeMat = new THREE.MeshStandardMaterial({ 
        color: 0x0a0a0a,
        roughness: 0.1,
        metalness: 0.5
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.receiveShadow = true;
    scene.add(plane);
    
    // Grid helper
    const gridHelper = new THREE.GridHelper(20, 40, 0x00f3ff, 0x222222);
    gridHelper.position.y = 0.01;
    gridHelper.material.opacity = 0.2;
    gridHelper.material.transparent = true;
    scene.add(gridHelper);
}

// Devolvemos el fondo original al contenedor principal
const MODEL_URL = ''; 
if (MODEL_URL) {
    gltfLoader.load(
        MODEL_URL,
        (gltf) => {
            const model = gltf.scene;
            model.position.set(0, 0, 0);
            
            model.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });
            
            scene.add(model);
            if (loadingIndicator) loadingIndicator.style.opacity = '0';
        },
        (progress) => {
            if (loadingIndicator) {
                const percent = Math.round((progress.loaded / progress.total) * 100);
                loadingIndicator.innerText = `LOADING_DATA: ${percent}%`;
            }
        },
        (error) => {
            console.error('Error loading the GLB model:', error);
            createPlaceholder();
            if (loadingIndicator) loadingIndicator.innerText = 'SYSTEM_ERROR: MODEL_NOT_FOUND';
            setTimeout(() => { if (loadingIndicator) loadingIndicator.style.opacity = '0'; }, 2000);
        }
    );
} else {
    createPlaceholder();
    setTimeout(() => {
        if (loadingIndicator) {
            loadingIndicator.style.opacity = '0';
            setTimeout(() => loadingIndicator.style.display = 'none', 500);
        }
    }, 1000);
}

// --- 5. Project 3D Scene Setup ---
const projectContainer = document.getElementById('project-3d-container');
const projectLoading = document.getElementById('project-3d-loading');
let projectRenderer, projectScene, projectCamera, projectControls;

if (projectContainer) {
    projectScene = new THREE.Scene();
    projectScene.background = new THREE.Color('#050608');
    
    projectCamera = new THREE.PerspectiveCamera(45, projectContainer.clientWidth / projectContainer.clientHeight, 0.1, 100);
    projectCamera.position.set(4, 3, 6);
    
    projectRenderer = new THREE.WebGLRenderer({ antialias: true });
    projectRenderer.setSize(projectContainer.clientWidth, projectContainer.clientHeight);
    projectRenderer.setPixelRatio(window.devicePixelRatio);
    projectContainer.appendChild(projectRenderer.domElement);
    
    projectControls = new OrbitControls(projectCamera, projectRenderer.domElement);
    projectControls.enableDamping = true;
    projectControls.dampingFactor = 0.05;
    projectControls.autoRotate = true;
    projectControls.autoRotateSpeed = 1.0;
    
    const pAmbientLight = new THREE.AmbientLight(0xffffff, 0.5);
    projectScene.add(pAmbientLight);
    
    const pDirLight = new THREE.DirectionalLight(0xff00ff, 1.5);
    pDirLight.position.set(5, 5, 5);
    projectScene.add(pDirLight);
    
    const pPointLight = new THREE.PointLight(0x00f3ff, 2.0, 10);
    pPointLight.position.set(-2, 2, -2);
    projectScene.add(pPointLight);
    
    gltfLoader.load(
        '/Setup_Gamer.glb',
        (gltf) => {
            const model = gltf.scene;
            // Adjust model for smaller container
            model.scale.set(0.8, 0.8, 0.8);
            model.position.set(0, -0.5, 0);
            projectScene.add(model);
            if (projectLoading) projectLoading.style.display = 'none';
        },
        (progress) => {
            if (projectLoading) {
                const percent = Math.round((progress.loaded / progress.total) * 100);
                projectLoading.innerText = `> CARGANDO_MODELO: ${percent}%`;
            }
        },
        (error) => {
            console.error('Error loading project model', error);
            if (projectLoading) projectLoading.innerText = '> ERROR_DE_CARGA';
        }
    );

    // --- 5.1 Project UI Controls (Color & Light) ---
    const colorButtons = document.querySelectorAll('.color-btn');
    const lightSlider = document.getElementById('light-intensity-slider');

    // Cambiar el color de las luces del setup para teñir el ambiente
    colorButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Actualizar estado visual del botón
            colorButtons.forEach(b => b.classList.remove('active-color'));
            e.target.classList.add('active-color');
            
            // Obtener el color seleccionado
            const hexColor = e.target.getAttribute('data-color');
            
            // Teñir las luces que apuntan al modelo
            pDirLight.color.set(hexColor);
            pPointLight.color.set(hexColor);
            
            // Opcional: También teñir la luz de rim si existiera, o dar un toque neón extra
        });
    });

    // Cambiar la intensidad de las luces mediante el slider
    if (lightSlider) {
        // Guardamos las intensidades base originales para escalarlas
        const baseAmbient = 0.5;
        const baseDir = 1.5;
        const basePoint = 2.0;

        lightSlider.addEventListener('input', (e) => {
            const factor = parseFloat(e.target.value); // Va de 0 a 5
            
            // Multiplicamos las luces por el factor del slider
            pAmbientLight.intensity = baseAmbient * (factor / 2.0);
            pDirLight.intensity = baseDir * (factor / 2.0);
            pPointLight.intensity = basePoint * (factor / 2.0);
        });
    }
}

// --- 6. Animation Loop & Resize Handler ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    
    controls.update();
    
    // Flicker monitor glow slightly for main scene
    const elapsedTime = clock.getElapsedTime();
    const flicker = Math.random() * 0.2;
    monitorGlow.intensity = 3.0 + Math.sin(elapsedTime * 4) * 0.5 + flicker;

    renderer.render(scene, camera);
    
    // Render project scene if active
    if (projectRenderer && projectScene && projectCamera) {
        projectControls.update();
        projectRenderer.render(projectScene, projectCamera);
    }
}

// Handle window resize
window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    
    if (projectContainer && projectRenderer) {
        projectCamera.aspect = projectContainer.clientWidth / projectContainer.clientHeight;
        projectCamera.updateProjectionMatrix();
        projectRenderer.setSize(projectContainer.clientWidth, projectContainer.clientHeight);
    }
});

// Start loop
animate();
