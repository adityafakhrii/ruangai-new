"use client";

import { useEffect, useRef } from "react";

interface Node3D {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  accent: "cerulean" | "sky" | "tangerine";
}

function createSeededNodes(count: number): Node3D[] {
  const nodes: Node3D[] = [];
  let seed = 4219;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < count; i++) {
    const pick = nextRand();
    nodes.push({
      x: (nextRand() - 0.5) * 2,
      y: (nextRand() - 0.5) * 2,
      z: 0.25 + nextRand() * 0.85,
      vx: (nextRand() - 0.5) * 0.00045,
      vy: (nextRand() - 0.5) * 0.00045,
      radius: 2 + nextRand() * 2.4,
      accent: pick > 0.84 ? "tangerine" : pick > 0.42 ? "sky" : "cerulean",
    });
  }
  return nodes;
}

export function HeroAmbientCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const nodes = createSeededNodes(26);
    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 },
    );
    observer.observe(canvas);

    function handlePointerMove(e: PointerEvent) {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      targetMouseX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMouseY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    }

    window.addEventListener("pointermove", handlePointerMove, { passive: true });

    function drawFrame() {
      if (!ctx) return;

      if (isVisible && width > 0 && height > 0) {
        ctx.clearRect(0, 0, width, height);

        mouseX += (targetMouseX - mouseX) * 0.045;
        mouseY += (targetMouseY - mouseY) * 0.045;

        const projected = nodes.map((node) => {
          if (!prefersReducedMotion) {
            node.x += node.vx;
            node.y += node.vy;
            if (node.x < -1.05 || node.x > 1.05) node.vx *= -1;
            if (node.y < -1.05 || node.y > 1.05) node.vy *= -1;
          }

          const depthFactor = 0.55 + node.z * 0.65;
          const px =
            width * 0.5 +
            node.x * (width * 0.48) +
            mouseX * 22 * depthFactor;
          const py =
            height * 0.5 +
            node.y * (height * 0.46) +
            mouseY * 16 * depthFactor;

          return {
            x: px,
            y: py,
            r: node.radius * (0.7 + node.z * 0.45),
            alpha: 0.16 + node.z * 0.28,
            accent: node.accent,
          };
        });

        // Draw subtle geometric connections between nearby 3D nodes
        const maxDist = Math.min(185, width * 0.16);
        for (let i = 0; i < projected.length; i++) {
          for (let j = i + 1; j < projected.length; j++) {
            const dx = projected[i].x - projected[j].x;
            const dy = projected[i].y - projected[j].y;
            const dist = Math.hypot(dx, dy);
            if (dist < maxDist) {
              const strength = (1 - dist / maxDist) * 0.14;
              ctx.beginPath();
              ctx.moveTo(projected[i].x, projected[i].y);
              ctx.lineTo(projected[j].x, projected[j].y);
              ctx.strokeStyle = `rgba(45, 110, 142, ${strength.toFixed(3)})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }

        // Draw nodes in RuangAI brand tones
        for (const p of projected) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          if (p.accent === "tangerine") {
            ctx.fillStyle = `rgba(249, 110, 43, ${(p.alpha * 0.85).toFixed(3)})`;
          } else if (p.accent === "sky") {
            ctx.fillStyle = `rgba(123, 190, 222, ${(p.alpha * 1.1).toFixed(3)})`;
          } else {
            ctx.fillStyle = `rgba(45, 110, 142, ${(p.alpha * 0.7).toFixed(3)})`;
          }
          ctx.fill();
        }
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
    />
  );
}
