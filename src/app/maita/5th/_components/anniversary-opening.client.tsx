"use client";

import Image from "next/image";
import { type RefObject, useLayoutEffect, useRef } from "react";

import styles from "./anniversary.module.css";

type OpeningProps = {
  logo: Readonly<{ src: string; width: number; height: number }>;
  landingRef: RefObject<HTMLImageElement | null>;
  artworkRef: RefObject<HTMLDivElement | null>;
  onFinish: () => void;
};

const MAX_IMAGE_WAIT = 650;
const TOP_HASH = "#anniversary-top";

export function AnniversaryOpening({
  logo,
  landingRef,
  artworkRef,
  onFinish,
}: OpeningProps) {
  const openingRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const movingLogoRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const opening = openingRef.current;
    const glass = glassRef.current;
    const movingLogo = movingLogoRef.current;
    const landing = landingRef.current;
    if (!opening || !glass || !movingLogo || !landing) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) {
      opening.hidden = true;
      onFinish();
      return;
    }

    opening.hidden = false;
    const listeners = new AbortController();
    const { signal } = listeners;

    const cleanup = () => {
      window.cancelAnimationFrame(startFrame);
      window.clearTimeout(waitTimer);
      listeners.abort();
      opening.hidden = true;
      delete opening.dataset.phase;
    };

    const finish = () => {
      cleanup();
      onFinish();
    };

    const begin = () => {
      if (signal.aborted || opening.dataset.phase === "moving") return;
      window.clearTimeout(waitTimer);

      const start = movingLogo.getBoundingClientRect();
      const end = landing.getBoundingClientRect();
      if (
        !start.width ||
        !end.width ||
        getComputedStyle(opening).visibility === "hidden"
      ) {
        finish();
        return;
      }

      const x = end.left + end.width / 2 - (start.left + start.width / 2);
      const y = end.top + end.height / 2 - (start.top + start.height / 2);
      opening.style.setProperty("--opening-x", `${x}px`);
      opening.style.setProperty("--opening-y", `${y}px`);
      opening.style.setProperty(
        "--opening-scale",
        String(end.width / start.width),
      );
      opening.dataset.phase = "moving";
    };

    const startFrame = window.requestAnimationFrame(() => {
      const { hash, search } = window.location;
      const skipSplash = new URLSearchParams(search).get("skipSplash");
      if (
        (hash && hash !== TOP_HASH) ||
        (hash !== TOP_HASH && window.scrollY > 8) ||
        skipSplash === "1" ||
        skipSplash === "true"
      ) {
        finish();
        return;
      }

      if (hash === TOP_HASH && window.scrollY > 8) {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      window.addEventListener(
        "scroll",
        () => {
          if (window.scrollY > 8) finish();
        },
        { signal, passive: true },
      );

      const artwork = artworkRef.current?.querySelector<HTMLImageElement>(
        '[data-active="true"] img',
      );
      void Promise.allSettled([
        movingLogo.querySelector("img")?.decode?.(),
        artwork?.decode?.(),
        ...movingLogo.getAnimations().map((animation) => animation.finished),
      ]).then(begin);
    });
    const waitTimer = window.setTimeout(begin, MAX_IMAGE_WAIT);

    opening.addEventListener(
      "animationend",
      (event) => {
        if (event.target === opening) finish();
      },
      { signal },
    );
    glass.addEventListener("animationend", finish, { signal, once: true });
    window.addEventListener("resize", finish, { signal });
    window.addEventListener(
      "hashchange",
      () => {
        if (window.location.hash !== TOP_HASH) finish();
      },
      { signal },
    );
    document.addEventListener("pointerdown", finish, { signal });
    document.addEventListener("keydown", finish, { signal });
    reducedMotion.addEventListener("change", finish, { signal });

    return cleanup;
  }, [artworkRef, landingRef, onFinish]);

  return (
    <div ref={openingRef} className={styles.opening} aria-hidden="true">
      <div ref={glassRef} className={styles.openingGlass} />
      <div className={styles.openingWhite} />
      <div ref={movingLogoRef} className={styles.openingLogo}>
        <Image {...logo} alt="" loading="eager" fetchPriority="high" />
      </div>
    </div>
  );
}
