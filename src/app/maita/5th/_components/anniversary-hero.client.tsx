"use client";

import Image from "next/image";
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { heroIllustrations } from "@/data/anniversary-illustrations";

import { AnniversaryOpening } from "./anniversary-opening.client";
import styles from "./anniversary.module.css";

const MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const SLIDE_DURATION = 2000;
const anniversaryLogo = {
  src: "/images/maita/anniversary/header.webp",
  width: 1500,
  height: 500,
} as const;
const slideCount = heroIllustrations.length;

function subscribeToMotion(callback: () => void) {
  const query = window.matchMedia(MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function shuffleSlideOrder() {
  const order = heroIllustrations.map((_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    const current = order[index];
    const swapped = order[swapIndex];
    if (current === undefined || swapped === undefined) continue;
    order[index] = swapped;
    order[swapIndex] = current;
  }
  return order;
}

export function AnniversaryHero() {
  const reduceMotion = useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(MOTION_QUERY).matches,
    () => false,
  );
  const [inView, setInView] = useState(true);
  const [openingFinished, setOpeningFinished] = useState(false);
  const [slideOrder, setSlideOrder] = useState<number[] | null>(null);
  const [rotation, setRotation] = useState({
    active: 0,
    previous: null as number | null,
    next: 1,
  });
  const frameRef = useRef<HTMLDivElement>(null);
  const landingLogoRef = useRef<HTMLImageElement>(null);
  const images = useRef(new Map<number, HTMLImageElement>());
  const attachFrame = useCallback((frame: HTMLDivElement | null) => {
    frameRef.current = frame;
    if (frame) {
      const order = shuffleSlideOrder();
      setSlideOrder((current) => current ?? order);
    }
  }, []);
  const finishOpening = useCallback(() => setOpeningFinished(true), []);
  const currentIllustration =
    heroIllustrations[slideOrder?.[rotation.active] ?? rotation.active];
  const preloadNext = slideOrder !== null && !reduceMotion && inView;
  const renderedSlides = new Set([
    ...(rotation.previous === null ? [] : [rotation.previous]),
    rotation.active,
    ...(preloadNext ? [rotation.next] : []),
  ]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || typeof IntersectionObserver === "undefined") return;

    let intersects = true;
    const syncVisibility = () => setInView(intersects && !document.hidden);
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      intersects = entry.isIntersecting;
      syncVisibility();
    });
    observer.observe(frame);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    if (!openingFinished || !preloadNext) return;

    const { active, next } = rotation;
    const following = (next + 1) % slideCount;
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      try {
        const upcoming = images.current.get(next);
        if (!upcoming) return;

        await upcoming.decode();
        if (!cancelled) {
          setRotation({ active: next, previous: active, next: following });
        }
      } catch {
        if (!cancelled) {
          setRotation({
            ...rotation,
            next:
              following === active ? (following + 1) % slideCount : following,
          });
        }
      }
    }, SLIDE_DURATION);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [openingFinished, preloadNext, rotation]);

  return (
    <div className={styles.hero}>
      <section
        className={styles.showcase}
        aria-label="5周年のメインビジュアル"
        aria-roledescription="カルーセル"
      >
        <div ref={attachFrame} className={styles.showcaseFrame} data-header-art>
          {Array.from(renderedSlides, (index) => {
            const imageIndex = slideOrder?.[index] ?? index;
            const image = heroIllustrations[imageIndex];
            if (!image) return null;
            const isActive = rotation.active === index;
            return (
              <div
                key={image.id}
                className={styles.slide}
                data-active={isActive}
                data-cover={imageIndex === 0}
                data-portrait={image.width < image.height}
                style={
                  {
                    "--hero-image-ratio": image.width / image.height,
                  } as CSSProperties
                }
                aria-hidden={!isActive}
                role="group"
                aria-roledescription="スライド"
                aria-label={`${index + 1} / ${slideCount}・${image.month}月`}
              >
                <span
                  className={styles.slideBackdrop}
                  aria-hidden="true"
                  style={{ backgroundImage: `url("${image.thumbnail}")` }}
                />
                <Image
                  ref={(element) => {
                    if (element) images.current.set(index, element);
                    else images.current.delete(index);
                  }}
                  src={image.src}
                  alt={image.alt}
                  width={image.width}
                  height={image.height}
                  loading="eager"
                  fetchPriority={index === 0 && isActive ? "high" : "low"}
                />
              </div>
            );
          })}
        </div>
        {currentIllustration?.artist && (
          <p key={currentIllustration.id} className={styles.heroCredit}>
            <span className="sr-only">イラスト制作 </span>
            <span aria-hidden="true">© </span>
            {currentIllustration.artist}
          </p>
        )}
      </section>

      <div className={styles.heroIntro}>
        <h1 className={styles.heroTitle}>
          <Image
            ref={landingLogoRef}
            {...anniversaryLogo}
            alt="琵音マイタ 5th Anniversary"
            loading="eager"
          />
        </h1>
        <nav aria-label="5周年特設ページ" className={styles.heroNav}>
          <a href="#project">
            PROJECT <span aria-hidden="true">↓</span>
          </a>
          <a href="#gallery">
            GALLERY <span aria-hidden="true">↓</span>
          </a>
        </nav>
      </div>
      <AnniversaryOpening
        logo={anniversaryLogo}
        landingRef={landingLogoRef}
        artworkRef={frameRef}
        onFinish={finishOpening}
      />
    </div>
  );
}
