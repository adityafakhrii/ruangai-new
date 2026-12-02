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

      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 768px)", () => {
        // 1. Hero Entrance Choreography (Desktop & Tablet only; mobile renders visible immediately without blank fold gap)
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
            "[data-hero-bento]",
            {
              y: 28,
              scale: 0.96,
              opacity: 0,
              duration: 0.75,
              stagger: 0.1,
              ease: "power3.out",
              clearProps: "transform",
            },
            "-=0.65",
          );

        // 2. Subtle Pointer Parallax on Hero Bento Stage (Desktop)
        const stage = scopeRef.current?.querySelector<HTMLElement>(
          "[data-hero-stage]",
        );
        const bentoGrid = scopeRef.current?.querySelector<HTMLElement>(
          "[data-hero-bento-grid]",
        );
        if (stage && bentoGrid && window.matchMedia("(pointer: fine)").matches) {
          const moveX = gsap.quickTo(bentoGrid, "x", {
            duration: 0.65,
            ease: "power3.out",
          });
          const moveY = gsap.quickTo(bentoGrid, "y", {
            duration: 0.65,
            ease: "power3.out",
          });

          const onPointerMove = (e: PointerEvent) => {
            const rect = stage.getBoundingClientRect();
            const relX = (e.clientX - rect.left) / rect.width - 0.5;
            const relY = (e.clientY - rect.top) / rect.height - 0.5;
            moveX(relX * 10);
            moveY(relY * 8);
          };

          const onPointerLeave = () => {
            moveX(0);
            moveY(0);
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
        // 3. Scroll-Triggered Section Heading Reveals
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
              start: "top 95%",
              once: true,
            },
          });
        });

        // 4. Staggered Card & List Groups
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
              start: "top 94%",
              once: true,
            },
          });
        });

        // 5. Banner & Spotlight Soft Scale Reveals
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
              start: "top 95%",
              once: true,
            },
          });
        });

        // 6. Animated Community Counters (35.319 & 11.231 & 100+)
        const counters = gsap.utils.toArray<HTMLElement>("[data-count-to]");
        counters.forEach((el) => {
          const target = Number(el.dataset.countTo ?? "0");
          const suffix = el.dataset.countSuffix ?? "";
          if (!Number.isFinite(target) || target <= 0) return;

          const state = { val: 0 };
          ScrollTrigger.create({
            trigger: el,
            start: "top 92%",
            once: true,
            onEnter: () => {
              gsap.to(state, {
                val: target,
                duration: 1.4,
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
