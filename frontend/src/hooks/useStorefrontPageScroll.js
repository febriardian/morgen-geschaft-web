import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { CATALOG_SCROLL_MEMORY_KEY } from "./useStorefrontNavigation.js";

export function useCatalogPageScroll() {
  const location = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    let restoreScrollY = Number(location.state?.restoreScrollY);

    if ((!Number.isFinite(restoreScrollY) || restoreScrollY < 0) && navigationType === "POP") {
      try {
        const saved = JSON.parse(sessionStorage.getItem(CATALOG_SCROLL_MEMORY_KEY) || "null");
        const currentPath = `${location.pathname}${location.search}${location.hash}`;
        if (saved?.path === currentPath) restoreScrollY = Number(saved.scrollY);
      } catch {}
    }

    const hasRestorePosition = Number.isFinite(restoreScrollY) && restoreScrollY >= 0;
    const targetScrollY = hasRestorePosition ? restoreScrollY : 0;
    const scrollToTarget = () => window.scrollTo({ top: targetScrollY, left: 0, behavior: "auto" });

    scrollToTarget();
    let secondFrame = null;
    const firstFrame = window.requestAnimationFrame(() => {
      scrollToTarget();
      secondFrame = window.requestAnimationFrame(scrollToTarget);
    });
    const settleTimer = window.setTimeout(scrollToTarget, 160);

    if (hasRestorePosition || navigationType !== "POP") {
      try {
        sessionStorage.removeItem(CATALOG_SCROLL_MEMORY_KEY);
      } catch {}
    }

    return () => {
      window.cancelAnimationFrame(firstFrame);
      if (secondFrame) window.cancelAnimationFrame(secondFrame);
      window.clearTimeout(settleTimer);
    };
  }, [
    location.key,
    location.pathname,
    location.search,
    location.hash,
    location.state?.restoreScrollY,
    navigationType,
  ]);
}

export function useReviewsPageScroll() {
  const location = useLocation();

  useLayoutEffect(() => {
    const hasRestorePosition =
      Boolean(location.state?.restoreSection) ||
      (Number.isFinite(Number(location.state?.restoreScrollY)) &&
        Number(location.state?.restoreScrollY) >= 0);
    if (!hasRestorePosition) window.scrollTo(0, 0);
  }, [location.key, location.state?.restoreSection, location.state?.restoreScrollY]);
}

export function useFaqPageScroll() {
  const location = useLocation();

  useLayoutEffect(() => {
    const hasRestorePosition =
      Boolean(location.state?.restoreSection) ||
      (Number.isFinite(Number(location.state?.restoreScrollY)) &&
        Number(location.state?.restoreScrollY) >= 0);
    if (!hasRestorePosition) window.scrollTo(0, 0);
  }, [location.key, location.state?.restoreSection, location.state?.restoreScrollY]);
}
