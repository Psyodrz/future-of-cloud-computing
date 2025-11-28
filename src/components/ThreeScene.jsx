
import React from 'react';
import { Canvas } from '@react-three/fiber';
import FuturisticScene from '../scenes/FuturisticScene';

export default function ThreeScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 30], fov: 75 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 1.5]} // Limit pixel ratio for performance
      eventSource={document.body}
      style={{ 
        width: '100%', 
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: -1 
      }}
    >
      <FuturisticScene />
    </Canvas>
  );
}
