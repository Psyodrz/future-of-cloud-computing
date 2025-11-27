import * as THREE from 'three';

export function initThreeJS(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  // Scene setup
  const scene = new THREE.Scene();
  
  // Camera
  const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.z = 30;

  // Renderer
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);

  // Particles (The "Cloud")
  const geometry = new THREE.BufferGeometry();
  const count = 2000;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const color1 = new THREE.Color(0x00B4FF); // Electric Blue
  const color2 = new THREE.Color(0x7B2CBF); // Purple

  for (let i = 0; i < count; i++) {
    // Spherical distribution
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    const radius = 15 + Math.random() * 10;

    const x = radius * Math.sin(phi) * Math.cos(theta);
    const y = radius * Math.sin(phi) * Math.sin(theta);
    const z = radius * Math.cos(phi);

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    // Mix colors
    const mixedColor = color1.clone().lerp(color2, Math.random());
    colors[i * 3] = mixedColor.r;
    colors[i * 3 + 1] = mixedColor.g;
    colors[i * 3 + 2] = mixedColor.b;
  }

  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const material = new THREE.PointsMaterial({
    size: 0.15,
    vertexColors: true,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
  });

  const particles = new THREE.Points(geometry, material);
  scene.add(particles);

  // Connecting Lines (The "Network")
  // We'll create a separate object for lines to keep it performant
  // Only connect close particles (simplified visual)
  const lineMaterial = new THREE.LineBasicMaterial({
    color: 0x00B4FF,
    transparent: true,
    opacity: 0.15
  });
  
  // Create a smaller subset for lines to avoid performance hit
  const lineCount = 100;
  const lineGeo = new THREE.BufferGeometry();
  const linePos = new Float32Array(lineCount * lineCount * 3); // Max possible lines
  // We will update this in animation loop or just static? 
  // Let's make a static wireframe sphere inside instead
  const wireframeGeo = new THREE.IcosahedronGeometry(14, 2);
  const wireframeMat = new THREE.MeshBasicMaterial({ 
    color: 0x00B4FF, 
    wireframe: true, 
    transparent: true, 
    opacity: 0.05 
  });
  const wireframeSphere = new THREE.Mesh(wireframeGeo, wireframeMat);
  scene.add(wireframeSphere);


  // Animation
  let mouseX = 0;
  let mouseY = 0;
  let targetX = 0;
  let targetY = 0;

  const windowHalfX = window.innerWidth / 2;
  const windowHalfY = window.innerHeight / 2;

  document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
  });

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsedTime = clock.getElapsedTime();

    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;

    // Rotate entire cloud
    particles.rotation.y += 0.002;
    particles.rotation.x += 0.001;
    
    wireframeSphere.rotation.y -= 0.002;
    wireframeSphere.rotation.x -= 0.001;

    // Gentle wave effect on particles
    // (Optional: requires updating buffer attribute, skipping for perf)

    // Mouse interaction
    particles.rotation.y += 0.05 * (targetX - particles.rotation.y);
    particles.rotation.x += 0.05 * (targetY - particles.rotation.x);

    renderer.render(scene, camera);
  }

  animate();

  // Resize handler
  window.addEventListener('resize', () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}
