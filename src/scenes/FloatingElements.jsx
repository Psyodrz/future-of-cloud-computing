import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';

function FloatingShape({ geometry, position, rotationSpeed, floatSpeed, scale = 1, theme, isMobile }) {
  const meshRef = useRef();
  const floatOffset = useMemo(() => Math.random() * Math.PI * 2, []);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.x += rotationSpeed[0];
      meshRef.current.rotation.y += rotationSpeed[1];
      meshRef.current.rotation.z += rotationSpeed[2];
      
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * floatSpeed + floatOffset) * 0.3;
      
      const mouseX = state.mouse.x * 0.5;
      const mouseY = state.mouse.y * 0.5;
      meshRef.current.position.x = position[0] + mouseX * 0.3;
      meshRef.current.position.z = position[2] + mouseY * 0.3;
    }
  });

  const isDark = theme === 'dark';
  const color = isDark ? "#4a7fe8" : "#a5c9ff";
  const emissive = isDark ? "#2a5fc8" : "#ffffff";
  
  return (
    <mesh ref={meshRef} position={position} scale={scale}>
      {geometry}
      {isMobile ? (
        <meshPhysicalMaterial 
          transparent
          opacity={0.6}
          roughness={0.2}
          metalness={0.1}
          color={color}
          emissive={emissive}
          emissiveIntensity={0.2}
          transmission={0.5}
          thickness={0.5}
        />
      ) : (
        <MeshTransmissionMaterial
          backside
          backsideThickness={0.5}
          thickness={0.5}
          chromaticAberration={0.2}
          anisotropy={0.2}
          distortion={0.1}
          distortionScale={0.3}
          temporalDistortion={0.1}
          transmission={0.95}
          roughness={0.2}
          metalness={0.1}
          color={color} 
          emissive={emissive} 
          emissiveIntensity={isDark ? 0.2 : 0.5}
          resolution={256}
          samples={2}
        />
      )}
    </mesh>
  );
}

export default function FloatingElements({ theme, scrollY, isMobile }) {
  const group = useRef();
  const sphereMesh = useRef();
  const isDark = theme === 'dark';
  
  const shapes = useMemo(() => {
    const items = [];
    const geometries = [
      <octahedronGeometry args={[0.8, 0]} />,
      <icosahedronGeometry args={[0.6, 0]} />,
      <torusGeometry args={[0.5, 0.2, 16, 32]} />, // Replaced box with torus
      <tetrahedronGeometry args={[0.7, 0]} />,
      <dodecahedronGeometry args={[0.5, 0]} />
    ];

    const count = isMobile ? 3 : 6;

    for (let i = 0; i < count; i++) {
      items.push({
        geometry: geometries[Math.floor(Math.random() * geometries.length)],
        position: [
          (Math.random() - 0.5) * (isMobile ? 8 : 15), 
          -30 - Math.random() * 50, 
          (Math.random() - 0.5) * 10
        ],
        rotationSpeed: [
          Math.random() * 0.02, 
          Math.random() * 0.02, 
          Math.random() * 0.02
        ],
        floatSpeed: 0.5 + Math.random() * 0.5,
        scale: (0.5 + Math.random() * 1) * (isMobile ? 0.7 : 1) 
      });
    }
    return items;
  }, [isMobile]);

  const scaleFactor = 2;

  useFrame(() => {
    const currentScroll = scrollY.current || 0;
    const scrollProgress = currentScroll / window.innerHeight; 

    if (group.current) {
      group.current.position.y = -(scrollProgress * 2);
    }

    if (sphereMesh.current) {
      sphereMesh.current.position.y = -(scrollProgress * 5);
      sphereMesh.current.rotation.y -= 0.002;
      sphereMesh.current.rotation.x -= 0.001;

      const baseScale = isMobile ? 0.8 : 1;
      const scale = baseScale + scrollProgress * 2;
      sphereMesh.current.scale.set(scale, scale, scale);
      
      const baseOpacity = isDark ? 0.15 : 0.15; 
      const opacity = Math.max(baseOpacity - (scrollProgress * 0.1), 0);
      
      sphereMesh.current.material.opacity = opacity;
      sphereMesh.current.material.color.setHex(isDark ? 0x44ccff : 0x0055aa);
    }
  });

  return (
    <>
      <mesh ref={sphereMesh}>
        <icosahedronGeometry args={[14, 2]} />
        <meshBasicMaterial
          color={0x44ccff}
          wireframe
          transparent
          opacity={0.15}
        />
      </mesh>
      
      <group ref={group}>
        {shapes.map((shape, i) => (
          <FloatingShape 
            key={i} 
            {...shape} 
            position={[
              shape.position[0] * scaleFactor, 
              shape.position[1], 
              shape.position[2] * scaleFactor
            ]}
            scale={shape.scale}
            theme={theme}
            isMobile={isMobile}
          />
        ))}
      </group>
    </>
  );
}
