"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  z: number;
  color: string;
}

export default function ParticleField({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;

    const COUNT = 120;
    const FOCAL = 460;
    const LINK_DIST = 110;

    const particles: Particle[] = Array.from({ length: COUNT }, () => ({
      x: (Math.random() - 0.5) * 760,
      y: (Math.random() - 0.5) * 480,
      z: (Math.random() - 0.5) * 760,
      color: Math.random() < 0.8 ? "61,143,217" : "224,88,88",
    }));

    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let angle = 0;

    const frame = () => {
      angle += 0.0016;
      ctx.clearRect(0, 0, w, h);

      const cos = Math.cos(angle);
      const sin = Math.sin(angle);
      const wobble = Math.sin(angle * 0.7) * 0.12;

      // Rotate around Y (with a slight X wobble) and project to 2D
      const proj = particles.map((p) => {
        const x = p.x * cos - p.z * sin;
        const z = p.x * sin + p.z * cos;
        const y = p.y + x * wobble * 0.2;
        const scale = FOCAL / (FOCAL + z + 420);
        return {
          sx: w / 2 + x * scale,
          sy: h / 2 + y * scale,
          scale,
          color: p.color,
        };
      });

      // Connecting lines between near neighbours
      for (let i = 0; i < COUNT; i++) {
        for (let j = i + 1; j < COUNT; j++) {
          const dx = proj[i].sx - proj[j].sx;
          const dy = proj[i].sy - proj[j].sy;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK_DIST * LINK_DIST) {
            const alpha = 0.12 * (1 - Math.sqrt(d2) / LINK_DIST);
            ctx.strokeStyle = `rgba(61,143,217,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(proj[i].sx, proj[i].sy);
            ctx.lineTo(proj[j].sx, proj[j].sy);
            ctx.stroke();
          }
        }
      }

      // Nodes — nearer points are bigger and brighter
      for (const p of proj) {
        const r = 1.6 * p.scale + 0.4;
        ctx.fillStyle = `rgba(${p.color},${0.25 + p.scale * 0.5})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) raf = requestAnimationFrame(frame);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none ${className}`}
    />
  );
}
