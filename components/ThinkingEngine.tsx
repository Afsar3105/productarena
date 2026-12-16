"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Line, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Core() {
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!coreRef.current) return;

    const time = clock.getElapsedTime();

    coreRef.current.rotation.y = time * 0.35;
    coreRef.current.scale.setScalar(1 + Math.sin(time * 1.8) * 0.04);
  });

  return (
    <group>
      <mesh ref={coreRef}>
        <icosahedronGeometry args={[1.05, 3]} />
        <meshStandardMaterial
          color="#5aa9ff"
          emissive="#173f6b"
          emissiveIntensity={1.4}
          roughness={0.25}
          metalness={0.45}
        />
      </mesh>

      <mesh scale={1.32}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial
          color="#8b7cff"
          transparent
          opacity={0.08}
          wireframe
        />
      </mesh>

      <pointLight color="#5aa9ff" intensity={25} distance={8} />
      <pointLight color="#8b7cff" intensity={12} distance={7} />
    </group>
  );
}

function Orbit({
  radius,
  rotation,
  speed,
  color,
}: {
  radius: number;
  rotation: [number, number, number];
  speed: number;
  color: string;
}) {
  const orbitRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!orbitRef.current) return;

    orbitRef.current.rotation.z =
      rotation[2] + clock.getElapsedTime() * speed;
  });

  const points = Array.from({ length: 65 }, (_, index) => {
    const angle = (index / 64) * Math.PI * 2;

    return new THREE.Vector3(
      Math.cos(angle) * radius,
      Math.sin(angle) * radius * 0.55,
      0
    );
  });

  return (
    <group ref={orbitRef} rotation={rotation}>
      <Line
        points={points}
        color={color}
        transparent
        opacity={0.42}
        lineWidth={1}
      />
    </group>
  );
}

function ThinkingNode({
  position,
  color,
  speed,
}: {
  position: [number, number, number];
  color: string;
  speed: number;
}) {
  const nodeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!nodeRef.current) return;

    const time = clock.getElapsedTime() * speed;
    nodeRef.current.position.y = position[1] + Math.sin(time) * 0.15;
    nodeRef.current.rotation.x = time * 0.4;
    nodeRef.current.rotation.y = time * 0.5;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.6}>
      <mesh ref={nodeRef} position={position}>
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={1.8}
          roughness={0.25}
        />
      </mesh>
    </Float>
  );
}

function Scene() {
  const sceneRef = useRef<THREE.Group>(null);

  useFrame(({ pointer }) => {
    if (!sceneRef.current) return;

    sceneRef.current.rotation.y = THREE.MathUtils.lerp(
      sceneRef.current.rotation.y,
      pointer.x * 0.22,
      0.04
    );

    sceneRef.current.rotation.x = THREE.MathUtils.lerp(
      sceneRef.current.rotation.x,
      -pointer.y * 0.12,
      0.04
    );
  });

  return (
    <group ref={sceneRef}>
      <Core />

      <Orbit
        radius={2.05}
        rotation={[0.45, 0.2, 0]}
        speed={0.08}
        color="#5aa9ff"
      />

      <Orbit
        radius={2.7}
        rotation={[-0.8, 0.25, 0.5]}
        speed={-0.045}
        color="#8b7cff"
      />

      <Orbit
        radius={3.25}
        rotation={[1.05, -0.25, -0.4]}
        speed={0.025}
        color="#3978b8"
      />

      <ThinkingNode
        position={[2.1, 0.7, 0.2]}
        color="#5aa9ff"
        speed={1.1}
      />

      <ThinkingNode
        position={[-2.3, 0.9, 0.4]}
        color="#8b7cff"
        speed={0.8}
      />

      <ThinkingNode
        position={[1.5, -1.55, 0.5]}
        color="#7fd8ff"
        speed={1.4}
      />

      <ThinkingNode
        position={[-1.7, -1.45, 0]}
        color="#8b7cff"
        speed={1}
      />

      <Sparkles
        count={45}
        scale={[7, 5, 3]}
        size={1.6}
        speed={0.25}
        opacity={0.45}
        color="#5aa9ff"
      />
    </group>
  );
}

export default function ThinkingEngine() {
  return (
    <div className="thinking-engine" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 8], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.7} />
        <Scene />
      </Canvas>
    </div>
  );
}