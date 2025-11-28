import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ParticleSystem({ count = 400, scrollY, theme, isMobile }) {
  const mesh = useRef();
  const particleCount = isMobile ? 150 : count;
  
  const { positions, colors, randoms } = useMemo(() => {
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const randoms = new Float32Array(particleCount * 3);
    
    const isDark = theme === 'dark';
    const color1 = new THREE.Color(isDark ? 0x00B4FF : 0x4dabf7); 
    const color2 = new THREE.Color(isDark ? 0x7B2CBF : 0x9c36b5); 

    for (let i = 0; i < particleCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = 15 + Math.random() * 10;

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta);
      const z = radius * Math.cos(phi);

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const mixedColor = color1.clone().lerp(color2, Math.random());
      colors[i * 3] = mixedColor.r;
      colors[i * 3 + 1] = mixedColor.g;
      colors[i * 3 + 2] = mixedColor.b;

      randoms[i] = Math.random();
      randoms[i+1] = Math.random();
      randoms[i+2] = Math.random();
    }
    return { positions, colors, randoms };
  }, [particleCount, theme]);

  const originalPositions = useMemo(() => positions.slice(), [positions]);

  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const context = canvas.getContext('2d');
    const gradient = context.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.4, 'rgba(255,255,255,0.5)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 16, 16);
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const { mouse } = state;
    
    const currentScroll = scrollY.current || 0;
    const scrollProgress = currentScroll / (window.innerHeight * 4); 
    
    if (mesh.current) {
      mesh.current.position.y = -(currentScroll / window.innerHeight) * 5;

      mesh.current.rotation.y += 0.002 + (scrollProgress * 0.005);
      mesh.current.rotation.x += 0.001;

      const targetX = mouse.x * 0.5;
      const targetY = mouse.y * 0.5;

      mesh.current.rotation.y += 0.05 * (targetX - mesh.current.rotation.y);
      mesh.current.rotation.x += 0.05 * (targetY - mesh.current.rotation.x);

      const positionAttribute = mesh.current.geometry.attributes.position;
      
      for (let i = 0; i < particleCount; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const iz = i * 3 + 2;

        const ox = originalPositions[ix];
        const oy = originalPositions[iy];
        const oz = originalPositions[iz];

        const expansion = 1 + (scrollProgress * 5 * randoms[i]); 
        const wave = Math.sin(time * 0.5 + ox * 0.1) * 0.5;

        positionAttribute.array[ix] = ox * expansion + wave;
        positionAttribute.array[iy] = oy * expansion + wave;
        positionAttribute.array[iz] = oz * expansion;
      }
      positionAttribute.needsUpdate = true;
    }
  });

  const isDark = theme === 'dark';

  return (
    <points ref={mesh} key={particleCount}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={colors.length / 3}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={isDark ? 0.3 : 0.4} 
        map={particleTexture}
        alphaMap={particleTexture}
        vertexColors
        transparent
        opacity={isDark ? 0.9 : 0.6} 
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </points>
  );
}
