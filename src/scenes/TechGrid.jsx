import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function TechGrid({ scrollY, theme }) {
  const points = useRef();
  
  const { positions, colors } = useMemo(() => {
    const countX = 30;
    const countZ = 15;
    const positions = new Float32Array(countX * countZ * 3);
    const colors = new Float32Array(countX * countZ * 3);
    const color = new THREE.Color();
    const isDark = theme === 'dark';
    
    for (let i = 0; i < countX; i++) {
      for (let j = 0; j < countZ; j++) {
        const x = (i - countX / 2) * 1.5;
        const z = (j - countZ / 2) * 1.5;
        const y = -10; // Floor level
        
        const index = (i * countZ + j) * 3;
        positions[index] = x;
        positions[index + 1] = y;
        positions[index + 2] = z;
        
        // Tech colors: Cyan and Green
        if (Math.random() > 0.5) {
            // Darker blue for light mode
            color.setHex(isDark ? 0x00B4FF : 0x0077cc); 
        } else {
            // Darker green for light mode
            color.setHex(isDark ? 0x10b981 : 0x008055); 
        }
        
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
    
    const gradient = context.createRadialGradient(16, 16, 0, 16, 16, 16);
    gradient.addColorStop(0, 'rgba(255,255,255,1)');
    gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    gradient.addColorStop(0.5, 'rgba(255,255,255,0.2)');
    gradient.addColorStop(1, 'rgba(255,255,255,0)');
    
    context.fillStyle = gradient;
    context.fillRect(0, 0, 32, 32);
    
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const currentScroll = scrollY.current || 0;
    const scrollProgress = currentScroll / window.innerHeight;
    
    // Visible around Tech section (approx page 5)
    const visibility = Math.max(0, 1 - Math.abs(scrollProgress - 5.0) * 1.2);
    
    if (points.current) {
      points.current.material.opacity = visibility;
      
      const positions = points.current.geometry.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        const x = positions[i];
        const z = positions[i + 2];
        // Digital ripple effect
        const dist = Math.sqrt(x*x + z*z);
        positions[i + 1] = -10 + Math.sin(dist * 0.5 - time * 2) * 0.5 * visibility;
      }
      points.current.geometry.attributes.position.needsUpdate = true;
    }
  });

  const isDark = theme === 'dark';

  return (
    <points ref={points}>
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
        size={0.3}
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
