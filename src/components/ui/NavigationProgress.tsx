"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);
  const trickleTimer = useRef<number | null>(null);
  const hideTimer = useRef<number | null>(null);
  const routeKey = `${pathname}?${searchParams.toString()}`;
  const prevRouteKey = useRef(routeKey);

  useEffect(() => {
    if (prevRouteKey.current !== routeKey) {
      prevRouteKey.current = routeKey;
      if (trickleTimer.current) {
        window.clearInterval(trickleTimer.current);
        trickleTimer.current = null;
      }
      setProgress(100);
      hideTimer.current = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 180);
    }
  }, [routeKey]);

  useEffect(() => {
    function handleDocumentClick(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest<HTMLAnchorElement>("a[href]");
      if (!anchor) return;

      if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:")) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.origin);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname.startsWith("/api/")) return;

      const nextKey = `${url.pathname}?${url.searchParams.toString()}`;
      if (nextKey === prevRouteKey.current) return;

      if (hideTimer.current) {
        window.clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
      if (trickleTimer.current) {
        window.clearInterval(trickleTimer.current);
      }

      setVisible(true);
      setProgress(24);

      trickleTimer.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 86) return prev;
          return prev + Math.max(2, (88 - prev) * 0.16);
        });
      }, 120);
    }

    document.addEventListener("click", handleDocumentClick, { capture: true });
    return () => {
      document.removeEventListener("click", handleDocumentClick, {
        capture: true,
      });
      if (trickleTimer.current) window.clearInterval(trickleTimer.current);
      if (hideTimer.current) window.clearTimeout(hideTimer.current);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2.5px]"
    >
      <div
        style={{ width: `${progress}%` }}
        className="h-full bg-gradient-to-r from-cerulean-deep via-cerulean-sky to-vibrant-tangerine transition-[width] duration-150 ease-out"
      />
    </div>
  );
}
