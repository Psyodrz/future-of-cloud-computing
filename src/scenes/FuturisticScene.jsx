import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

import ParticleSystem from './ParticleSystem';
import FloatingElements from './FloatingElements';
import QuantumGrid from './QuantumGrid';
import TechGrid from './TechGrid';
import DataStream from './DataStream';

// Hook to detect theme
function useTheme() {
  const [theme, setTheme] = useState('light');

  useEffect(() => {
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.attributeName === 'data-theme') {
          setTheme(document.documentElement.getAttribute('data-theme') || 'light');
        }
      });
    });

    observer.observe(document.documentElement, { attributes: true });
    setTheme(document.documentElement.getAttribute('data-theme') || 'light');
    return () => observer.disconnect();
  }, []);

  return theme;
}

function useMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return isMobile;
}

export default function FuturisticScene() {
  const scrollY = useRef(0);
  const { camera } = useThree();
  const theme = useTheme();
  const isMobile = useMobile();
  const isDark = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => {
      scrollY.current = window.scrollY;
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useFrame((state) => {
    const currentScroll = scrollY.current || 0;
    const scrollProgress = currentScroll / window.innerHeight;
    
    // Camera movement logic
    const targetZ = (isMobile ? 40 : 30) - (scrollProgress * 10); 
    const targetY = -(scrollProgress * 5);
    
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
  });

  return (
    <>
      <ambientLight intensity={isDark ? 0.3 : 0.8} />
      <directionalLight position={[5, 5, 5]} intensity={1} />
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#4a7fe8" />
      <pointLight position={[5, -5, 5]} intensity={0.5} color="#8ab4f8" />
      
      <ParticleSystem scrollY={scrollY} theme={theme} isMobile={isMobile} />
      <FloatingElements scrollY={scrollY} theme={theme} isMobile={isMobile} />
      <DataStream scrollY={scrollY} theme={theme} />
      <QuantumGrid scrollY={scrollY} theme={theme} />
      <TechGrid scrollY={scrollY} theme={theme} />

      <Environment preset="city" />
      {!isMobile && (
        <EffectComposer>
          <Bloom
            intensity={0.5}
            luminanceThreshold={0.2}
            luminanceSmoothing={0.9}
            radius={0.8}
          />
        </EffectComposer>
      )}
    </>
  );
}
