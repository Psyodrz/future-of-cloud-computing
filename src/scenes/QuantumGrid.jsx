import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function QuantumGrid({ scrollY, theme }) {
  const points = useRef();
  const lines = useRef();
  
  // Create a grid of points
  const { positions, colors } = useMemo(() => {
    const count = 20; // 20x20 grid
    const positions = new Float32Array(count * count * 3);
    const colors = new Float32Array(count * count * 3);
    const color = new THREE.Color();
    const isDark = theme === 'dark';
    
    for (let i = 0; i < count; i++) {
      for (let j = 0; j < count; j++) {
        const x = (i - count / 2) * 2;
        const z = (j - count / 2) * 2;
        const y = 0;
        
        const index = (i * count + j) * 3;
        positions[index] = x;
        positions[index + 1] = y;
        positions[index + 2] = z;
        
        // Darker colors for light mode
        color.setHSL(Math.random(), 0.7, isDark ? 0.5 : 0.4);
        colors[index] = color.r;
        colors[index + 1] = color.g;
        colors[index + 2] = color.b;
      }
    }
    return { positions, colors };
  }, [theme]);

  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const context = canvas.getContext('2d');
    
    // Create a soft glow effect
    const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 32, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    return texture;
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const currentScroll = scrollY.current || 0;
    const scrollProgress = currentScroll / window.innerHeight;
    
    // Only visible around the Quantum section
    const visibility = Math.max(0, 1 - Math.abs(scrollProgress - 3.8) * 1.5);
    
    if (points.current) {
      points.current.material.opacity = visibility;
      points.current.rotation.y = time * 0.1;
      
      const positions = points.current.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const z = positions[i + 2];
        // Wave effect
        positions[i + 1] = Math.sin(x * 0.5 + time) * Math.cos(z * 0.5 + time) * 2;
      }
      points.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const isDark = theme === 'dark';

  return (
    <points ref={points} position={[0, -10, 0]}>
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
        size={0.4} // Increased size for glow
        map={particleTexture}
        alphaMap={particleTexture}
        vertexColors
        transparent
        opacity={0}
        sizeAttenuation={true}
        blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
        depthWrite={false}
      />
    </points>
  );
}
