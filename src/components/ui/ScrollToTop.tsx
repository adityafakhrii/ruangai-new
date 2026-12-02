"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function ScrollToTop() {
  const pathname = usePathname();
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useIsomorphicLayoutEffect(() => {
    if (prevPathname.current === pathname) return;
    prevPathname.current = pathname;

    const hash = window.location.hash;
    if (hash) {
      const targetId = hash.slice(1);
      const scrollToHash = () => {
        const el = document.getElementById(targetId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 84;
          window.scrollTo({ top: Math.max(0, top), left: 0, behavior: "instant" });
          return true;
        }
        return false;
      };

      if (!scrollToHash()) {
        const raf = window.requestAnimationFrame(() => {
          scrollToHash();
        });
        return () => window.cancelAnimationFrame(raf);
      }
      return;
    }

    const resetTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    resetTop();
    const raf = window.requestAnimationFrame(resetTop);
    return () => window.cancelAnimationFrame(raf);
  }, [pathname]);

  return null;
}
