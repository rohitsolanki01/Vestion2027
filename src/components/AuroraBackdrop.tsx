"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function AuroraBackdrop() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let rafId = 0;
    let renderer: THREE.WebGLRenderer | null = null;

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        100
      );
      camera.position.set(0, 0, 5);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      // Custom GLSL Aurora Borealis Shader Plane
      const uniforms = {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      };

      const auroraGeo = new THREE.PlaneGeometry(18, 10, 1, 1);
      const auroraMat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        depthWrite: false,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec2 uMouse;
          varying vec2 vUv;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p *= 2.02;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec2 uv = vUv;
            float t = uTime * 0.14;
            vec2 shifted = vec2(uv.x * 2.4 + uMouse.x * 0.12, uv.y * 1.4);

            float wave1 = fbm(vec2(shifted.x + t, shifted.y * 0.9 - t * 0.4));
            float wave2 = fbm(vec2(shifted.x * 1.5 - t * 0.7, shifted.y * 1.2 + wave1));

            // Vertical aurora curtains sweeping from mid-horizon upwards
            float ribbon = smoothstep(0.24, 0.88, uv.y + (wave2 - 0.5) * 0.35);
            float curtain = pow(max(0.0, 1.0 - abs(uv.y - (0.56 + (wave1 - 0.5) * 0.28)) * 2.3), 2.1);
            float streaks = smoothstep(0.32, 0.85, wave2) * curtain;

            vec3 emerald = vec3(0.08, 0.94, 0.55);
            vec3 mint = vec3(0.20, 0.86, 0.68);
            vec3 teal = vec3(0.05, 0.48, 0.58);
            vec3 indigo = vec3(0.07, 0.14, 0.26);

            vec3 col = mix(indigo, teal, ribbon * 0.65);
            col += emerald * streaks * 0.95;
            col += mint * pow(wave1, 2.2) * curtain * 0.55;

            float alpha = clamp(streaks * 0.78 + ribbon * 0.18, 0.0, 0.88);
            // Fade smoothly near bottom mountain line
            alpha *= smoothstep(0.08, 0.45, uv.y);

            gl_FragColor = vec4(col, alpha);
          }
        `,
      });
      const auroraMesh = new THREE.Mesh(auroraGeo, auroraMat);
      auroraMesh.position.set(0, 0.7, -1);
      scene.add(auroraMesh);

      // Night Sky Starfield
      const starCount = 520;
      const starPositions = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPositions[i * 3] = (Math.random() - 0.5) * 18;
        starPositions[i * 3 + 1] = Math.random() * 7.5 - 1.5;
        starPositions[i * 3 + 2] = -2 - Math.random() * 4;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0xd9fff0,
        size: 0.028,
        transparent: true,
        opacity: 0.65,
      });
      const stars = new THREE.Points(starGeo, starMat);
      scene.add(stars);

      const handleMouse = (e: PointerEvent) => {
        uniforms.uMouse.value.x = (e.clientX / window.innerWidth - 0.5) * 2;
        uniforms.uMouse.value.y = -(e.clientY / window.innerHeight - 0.5) * 2;
      };
      window.addEventListener("pointermove", handleMouse, { passive: true });

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", handleResize);

      const clock = new THREE.Clock();
      const animate = () => {
        rafId = requestAnimationFrame(animate);
        const t = clock.getElapsedTime();
        uniforms.uTime.value = t;
        stars.rotation.y = Math.sin(t * 0.04) * 0.03;
        renderer?.render(scene, camera);
      };
      animate();

      return () => {
        cancelAnimationFrame(rafId);
        window.removeEventListener("pointermove", handleMouse);
        window.removeEventListener("resize", handleResize);
        auroraGeo.dispose();
        auroraMat.dispose();
        starGeo.dispose();
        starMat.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#030708]"
    >
      {/* Subtle radial night sky base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_60%_20%,rgba(16,185,129,0.22),rgba(4,12,16,0.92)_62%,#020506_100%)]" />

      {/* Three.js Aurora & Starfield Canvas */}
      <div ref={mountRef} className="absolute inset-0" />

      {/* Craggy Mountain Silhouette Horizon (matching the Reel backdrop) */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute bottom-0 left-0 h-[44vh] w-full opacity-95"
      >
        <defs>
          <linearGradient id="ridgeBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a1f1b" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#030708" stopOpacity="0.98" />
          </linearGradient>
          <linearGradient id="ridgeFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#061111" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#020405" stopOpacity="1" />
          </linearGradient>
        </defs>
        <path
          d="M0,290 L140,220 L250,255 L390,150 L510,235 L640,115 L770,210 L930,130 L1080,225 L1220,160 L1340,230 L1440,190 L1440,420 L0,420 Z"
          fill="url(#ridgeBack)"
        />
        <path
          d="M0,335 L190,265 L320,305 L470,225 L620,285 L790,195 L960,295 L1120,235 L1290,300 L1440,260 L1440,420 L0,420 Z"
          fill="url(#ridgeFront)"
        />
      </svg>
    </div>
  );
}
