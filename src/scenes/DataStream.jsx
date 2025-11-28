import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function DataStream({ scrollY, theme }) {
  const points = useRef();
  
  const { positions, colors, speeds } = useMemo(() => {
    const count = 100;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const color = new THREE.Color();
    const isDark = theme === 'dark';
    
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 30; // Spread X
      positions[i * 3 + 1] = (Math.random() - 0.5) * 40; // Spread Y
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10; // Spread Z
      
      speeds[i] = 0.1 + Math.random() * 0.3;
      
      // Data colors: Purple and Blue
      if (Math.random() > 0.5) {
          // Darker purple for light mode, brighter for dark mode
          color.setHex(isDark ? 0x7B2CBF : 0x6a0dad); 
      } else {
          // Darker blue for light mode
          color.setHex(isDark ? 0x4dabf7 : 0x0066cc); 
      }
      
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    return { positions, colors, speeds };
  }, [theme]);

  const particleTexture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext('2d');
    
    // Soft outer glow
    const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, 'rgba(255,255,255,0.4)');
    glow.addColorStop(1, 'rgba(255,255,255,0)');
    context.fillStyle = glow;
    context.fillRect(0, 0, 64, 64);

    // Hexagon Shape
    context.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i;
      const r = 16;
      const x = 32 + r * Math.cos(angle);
      const y = 32 + r * Math.sin(angle);
      if (i === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.closePath();
    
    // Solid fill
    context.fillStyle = 'rgba(255,255,255,0.95)';
    context.fill();
    
    // Border for definition
    context.strokeStyle = 'rgba(255,255,255,0.5)';
    context.lineWidth = 2;
    context.stroke();
    
    return new THREE.CanvasTexture(canvas);
  }, []);

  useFrame((state) => {
    const currentScroll = scrollY.current || 0;
    const scrollProgress = currentScroll / window.innerHeight;
    
    // Visible around Simulator section (approx page 2)
    const visibility = Math.max(0, 1 - Math.abs(scrollProgress - 2.0) * 1.2);
    
    if (points.current) {
      points.current.material.opacity = visibility * 0.8;
      
      const positions = points.current.geometry.attributes.position.array;
      for (let i = 0; i < 100; i++) {
        // Move upwards
        positions[i * 3 + 1] += speeds[i];
        
        // Reset if too high
        if (positions[i * 3 + 1] > 20) {
            positions[i * 3 + 1] = -20;
        }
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
        size={0.8}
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
