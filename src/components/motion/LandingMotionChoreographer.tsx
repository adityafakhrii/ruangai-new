"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export function LandingMotionChoreographer({
  children,
}: {
  children: React.ReactNode;
}) {
  const scopeRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 1. Hero Entrance Choreography (Staging + Follow-Through & Overlap)
        const heroTl = gsap.timeline({
          defaults: { ease: "power3.out" },
        });

        heroTl
          .from("[data-hero-line]", {
            y: 28,
            opacity: 0,
            duration: 0.72,
            stagger: 0.09,
            clearProps: "transform",
          })
          .from(
            "[data-hero-copy]",
            {
              y: 20,
              opacity: 0,
              duration: 0.62,
              clearProps: "transform",
            },
            "-=0.42",
          )
          .from(
            "[data-hero-cta]",
            {
              y: 18,
              opacity: 0,
              duration: 0.55,
              stagger: 0.07,
              clearProps: "transform",
            },
            "-=0.38",
          )
          .from(
            "[data-hero-meta]",
            {
              y: 14,
              opacity: 0,
              duration: 0.5,
              clearProps: "transform",
            },
            "-=0.35",
          )
          .from(
            "[data-hero-board]",
            {
              y: 34,
              scale: 0.96,
              opacity: 0,
              duration: 0.85,
              ease: "power3.out",
              clearProps: "scale",
            },
            "-=0.68",
          )
          .from(
            "[data-hero-pill]",
            {
              y: 18,
              scale: 0.94,
              opacity: 0,
              duration: 0.58,
              stagger: 0.14,
              ease: "power2.out",
            },
            "-=0.42",
          )
          .fromTo(
            "[data-hero-progress]",
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.95, ease: "power2.out" },
            "-=0.45",
          );

        // 2. Continuous Subtle Ambient Motion (Orbit + Out-of-Phase Levitation)
        gsap.to("[data-hero-orbit]", {
          rotation: 360,
          duration: 54,
          repeat: -1,
          ease: "none",
        });

        const pills = gsap.utils.toArray<HTMLElement>("[data-hero-pill]");
        pills.forEach((pill, index) => {
          gsap.to(pill, {
            y: index % 2 === 0 ? -7 : 7,
            duration: index % 2 === 0 ? 3.2 : 3.8,
            repeat: -1,
            yoyo: true,
            ease: "sine.inOut",
            delay: index * 0.45,
          });
        });

        // 3. Interactive Pointer Parallax on Hero Visual Stage (Desktop)
        const stage = scopeRef.current?.querySelector<HTMLElement>(
          "[data-hero-stage]",
        );
        const board = scopeRef.current?.querySelector<HTMLElement>(
          "[data-hero-board]",
        );
        if (stage && board && window.matchMedia("(pointer: fine)").matches) {
          const moveX = gsap.quickTo(board, "x", {
            duration: 0.6,
            ease: "power3.out",
          });
          const moveY = gsap.quickTo(board, "y", {
            duration: 0.6,
            ease: "power3.out",
          });
          const rotY = gsap.quickTo(board, "rotateY", {
            duration: 0.65,
            ease: "power3.out",
          });
          const rotX = gsap.quickTo(board, "rotateX", {
            duration: 0.65,
            ease: "power3.out",
          });

          const onPointerMove = (e: PointerEvent) => {
            const rect = stage.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width - 0.5;
            const relY = (e.clientY - rect.top) / rect.height - 0.5;
            moveX(relX * 14);
            moveY(relY * 10);
            rotY(relX * 5.5);
            rotX(-relY * 4.5);
          };

          const onPointerLeave = () => {
            moveX(0);
            moveY(0);
            rotY(0);
            rotX(0);
          };

          stage.addEventListener("pointermove", onPointerMove);
          stage.addEventListener("pointerleave", onPointerLeave);

          return () => {
            stage.removeEventListener("pointermove", onPointerMove);
            stage.removeEventListener("pointerleave", onPointerLeave);
          };
        }

        return undefined;
      });

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // 4. Scroll-Triggered Section Heading Reveals
        const headings = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="heading"]',
        );
        headings.forEach((heading) => {
          gsap.from(heading, {
            y: 26,
            opacity: 0,
            duration: 0.72,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: heading,
              start: "top 86%",
              once: true,
            },
          });
        });

        // 5. Staggered Card & List Groups
        const groups = gsap.utils.toArray<HTMLElement>("[data-stagger-group]");
        groups.forEach((group) => {
          const items = group.querySelectorAll<HTMLElement>(
            "[data-stagger-item]",
          );
          if (items.length === 0) return;

          gsap.from(items, {
            y: 28,
            opacity: 0,
            duration: 0.68,
            stagger: 0.085,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: group,
              start: "top 84%",
              once: true,
            },
          });
        });

        // 6. Banner & Spotlight Soft Scale Reveals
        const banners = gsap.utils.toArray<HTMLElement>(
          '[data-reveal="banner"]',
        );
        banners.forEach((banner) => {
          gsap.from(banner, {
            y: 24,
            scale: 0.985,
            opacity: 0,
            duration: 0.75,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: banner,
              start: "top 86%",
              once: true,
            },
          });
        });

        // 7. Animated Community Counters (35.000+ & 100+)
        const counters = gsap.utils.toArray<HTMLElement>("[data-count-to]");
        counters.forEach((el) => {
          const target = Number(el.dataset.countTo ?? "0");
          const suffix = el.dataset.countSuffix ?? "";
          if (!Number.isFinite(target) || target <= 0) return;

          const state = { val: 0 };
          ScrollTrigger.create({
            trigger: el,
            start: "top 88%",
            once: true,
            onEnter: () => {
              gsap.to(state, {
                val: target,
                duration: 1.35,
                ease: "power2.out",
                onUpdate: () => {
                  el.textContent = `${Math.round(state.val).toLocaleString("id-ID")}${suffix}`;
                },
              });
            },
          });
        });
      });

      return () => mm.revert();
    },
    { scope: scopeRef },
  );

  return <div ref={scopeRef}>{children}</div>;
}
