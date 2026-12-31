"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { LuxuryTheme, TimeHorizon } from "@/types/vision";

interface ThreeLuxuryBackdropProps {
  theme: LuxuryTheme;
  horizon: TimeHorizon;
}

export default function ThreeLuxuryBackdrop({
  theme,
  horizon,
}: ThreeLuxuryBackdropProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const horizonRef = useRef<TimeHorizon>(horizon);
  const themeRef = useRef<LuxuryTheme>(theme);

  useEffect(() => {
    horizonRef.current = horizon;
  }, [horizon]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let animationFrameId = 0;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        48,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 8.5);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      // Lighting
      const ambientLight = new THREE.AmbientLight(0xfff4d8, 0.9);
      scene.add(ambientLight);

      const goldLight = new THREE.PointLight(0xd4af37, 24, 30);
      goldLight.position.set(4, 3.5, 5);
      scene.add(goldLight);

      const sageLight = new THREE.PointLight(0x8fa893, 14, 28);
      sageLight.position.set(-5, -3, 4);
      scene.add(sageLight);

      // Hero 3D Sculpture Group (offset gently to top-right on wide screens)
      const sculptureGroup = new THREE.Group();
      sculptureGroup.position.set(2.4, 0.35, -1.2);
      scene.add(sculptureGroup);

      // Faceted glassmorphic core
      const coreGeo = new THREE.IcosahedronGeometry(1.55, 1);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: 0x1c1814,
        metalness: 0.35,
        roughness: 0.22,
        transmission: 0.45,
        transparent: true,
        opacity: 0.72,
        clearcoat: 1.0,
        clearcoatRoughness: 0.15,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      sculptureGroup.add(coreMesh);

      // Champagne gold wireframe cage
      const wireGeo = new THREE.IcosahedronGeometry(1.68, 1);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0xd4af37,
        wireframe: true,
        transparent: true,
        opacity: 0.32,
      });
      const wireMesh = new THREE.Mesh(wireGeo, wireMat);
      sculptureGroup.add(wireMesh);

      // Dual orbital champagne rings
      const ringGeo1 = new THREE.TorusGeometry(2.35, 0.014, 16, 120);
      const ringMat1 = new THREE.MeshStandardMaterial({
        color: 0xe6c875,
        metalness: 0.9,
        roughness: 0.2,
        transparent: true,
        opacity: 0.65,
      });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI * 0.36;
      ring1.rotation.y = Math.PI * 0.15;
      sculptureGroup.add(ring1);

      const ringGeo2 = new THREE.TorusGeometry(2.85, 0.009, 12, 120);
      const ringMat2 = new THREE.MeshStandardMaterial({
        color: 0x8fa893,
        metalness: 0.85,
        roughness: 0.25,
        transparent: true,
        opacity: 0.45,
      });
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = -Math.PI * 0.28;
      ring2.rotation.z = Math.PI * 0.22;
      sculptureGroup.add(ring2);

      // Floating luxury stardust particles
      const particleCount = 420;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
      }
      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particleMat = new THREE.PointsMaterial({
        color: 0xe8c97a,
        size: 0.032,
        transparent: true,
        opacity: 0.55,
      });
      const particles = new THREE.Points(particleGeo, particleMat);
      scene.add(particles);

      const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
      const handlePointerMove = (e: PointerEvent) => {
        pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
        pointer.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", handlePointerMove, { passive: true });

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", handleResize);

      const clock = new THREE.Clock();
      const speedMap: Record<TimeHorizon, number> = {
        day: 0.22,
        week: 0.3,
        month: 0.16,
        year: 0.12,
      };

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const elapsed = clock.getElapsedTime();
        const speed = speedMap[horizonRef.current];
        const isIvory = themeRef.current === "ivory-champagne";

        // Smooth pointer parallax
        pointer.x += (pointer.targetX - pointer.x) * 0.04;
        pointer.y += (pointer.targetY - pointer.y) * 0.04;

        camera.position.x = pointer.x * 0.55;
        camera.position.y = pointer.y * 0.35;
        camera.lookAt(0, 0, 0);

        // Adjust material tones gently for Obsidian vs Warm Ivory
        coreMat.color.setHex(isIvory ? 0xf2e7d5 : 0x1c1814);
        coreMat.opacity = isIvory ? 0.55 : 0.72;
        wireMat.color.setHex(isIvory ? 0xa67c1e : 0xd4af37);
        wireMat.opacity = isIvory ? 0.28 : 0.34;
        particleMat.color.setHex(isIvory ? 0xa67c1e : 0xe8c97a);
        particleMat.opacity = isIvory ? 0.38 : 0.58;

        sculptureGroup.position.x = window.innerWidth < 768 ? 0.4 : 2.5;
        sculptureGroup.position.y = Math.sin(elapsed * 0.6) * 0.18 + 0.2;

        coreMesh.rotation.y = elapsed * speed;
        coreMesh.rotation.x = Math.sin(elapsed * 0.25) * 0.3;

        wireMesh.rotation.y = -elapsed * (speed * 0.75);
        wireMesh.rotation.z = elapsed * 0.08;

        ring1.rotation.z = elapsed * 0.15;
        ring2.rotation.y = -elapsed * 0.12;

        particles.rotation.y = elapsed * 0.025;
        particles.rotation.x = pointer.y * 0.08;

        renderer?.render(scene, camera);
      };

      animate();

      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("resize", handleResize);
        coreGeo.dispose();
        coreMat.dispose();
        wireGeo.dispose();
        wireMat.dispose();
        ringGeo1.dispose();
        ringMat1.dispose();
        ringGeo2.dispose();
        ringMat2.dispose();
        particleGeo.dispose();
        particleMat.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      // Fallback safely if WebGL context is unavailable
      return undefined;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    />
  );
}
