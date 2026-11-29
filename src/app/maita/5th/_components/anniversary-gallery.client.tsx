"use client";

import Image from "next/image";
import {
  type CSSProperties,
  type MouseEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  allIllustrations,
  illustrationMonths,
  type AnniversaryIllustration,
} from "@/data/anniversary-illustrations";

import styles from "./anniversary.module.css";

const OPEN_EASING = "cubic-bezier(0.2, 0.72, 0.23, 1)";
const RESTING_TRANSFORM = "translate(0, 0) scale(1)";

function transformTo(target: DOMRect, frame: DOMRect) {
  const x = target.left - frame.left;
  const y = target.top - frame.top;
  return `translate(${x}px, ${y}px) scale(${target.width / frame.width}, ${target.height / frame.height})`;
}

function allowsMotion() {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type Selection = {
  index: number;
  direction: number;
  origin?: DOMRect;
};

export function AnniversaryGallery() {
  const dialog = useRef<HTMLDialogElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLAnchorElement>(null);
  const openingIndex = useRef(0);
  const backdropPressed = useRef(false);
  const [selection, setSelection] = useState<Selection | null>(null);
  const selected = selection ? allIllustrations[selection.index] : null;

  useLayoutEffect(() => {
    const frame = artwork.current;
    if (!selection || !frame?.animate || !allowsMotion()) return;

    const bounds = frame.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const { origin, direction } = selection;
    const from = origin
      ? { transform: transformTo(origin, bounds), opacity: 0.88 }
      : {
          transform: `translateX(${direction * 18}px) scale(0.985)`,
          opacity: 0,
        };

    const animation = frame.animate(
      [from, { transform: RESTING_TRANSFORM, opacity: 1 }],
      { duration: origin ? 480 : 290, easing: OPEN_EASING },
    );
    return () => animation.cancel();
  }, [selection]);

  function showIllustration(
    event: MouseEvent<HTMLAnchorElement>,
    image: AnniversaryIllustration,
  ) {
    const viewer = dialog.current;
    if (
      !viewer?.showModal ||
      event.metaKey ||
      event.ctrlKey ||
      event.altKey ||
      event.shiftKey
    )
      return;

    event.preventDefault();
    const thumbnail = event.currentTarget;
    const index = allIllustrations.indexOf(image);
    trigger.current = thumbnail;
    openingIndex.current = index;
    backdropPressed.current = false;
    const bounds = thumbnail.getBoundingClientRect();
    const origin =
      bounds.bottom > 0 && bounds.top < window.innerHeight ? bounds : undefined;
    setSelection({ index, direction: 0, origin });
    viewer.showModal();
  }

  function step(direction: number) {
    if (dialog.current?.hasAttribute("data-closing")) return;

    setSelection((current) => {
      if (!current) return null;
      const length = allIllustrations.length;
      return {
        index: (current.index + direction + length) % length,
        direction,
      };
    });
  }

  async function closeViewer() {
    const viewer = dialog.current;
    if (!viewer?.open || viewer.hasAttribute("data-closing")) return;
    if (!allowsMotion()) {
      viewer.close();
      return;
    }

    viewer.setAttribute("data-closing", "");
    const frame = artwork.current;
    const origin = trigger.current?.getBoundingClientRect();
    const canReturn =
      selection?.index === openingIndex.current &&
      origin &&
      origin.width > 0 &&
      origin.height > 0 &&
      origin.bottom > 0 &&
      origin.top < window.innerHeight;

    if (frame?.animate) {
      const visibleFrame = frame.getBoundingClientRect();
      const opacity = getComputedStyle(frame).opacity;
      frame.getAnimations().forEach((animation) => animation.cancel());
      const restingFrame = frame.getBoundingClientRect();

      frame.animate(
        [
          { transform: transformTo(visibleFrame, restingFrame), opacity },
          {
            transform: canReturn
              ? transformTo(origin, restingFrame)
              : "scale(0.97)",
            opacity: canReturn ? 0.85 : 0,
          },
        ],
        {
          duration: canReturn ? 340 : 240,
          easing: "cubic-bezier(0.45, 0, 0.3, 1)",
          fill: "forwards",
        },
      );
    }

    await Promise.allSettled(
      viewer
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    );
    if (viewer.open) viewer.close();
  }

  return (
    <section id="gallery" className={styles.gallery}>
      <div className={styles.sectionInner}>
        <div className={styles.sectionHeading}>
          <h2>Gallery</h2>
          <p>お祝いイラスト</p>
        </div>

        <nav aria-label="イラストの月別一覧" className={styles.monthNav}>
          <ol>
            {illustrationMonths.map(({ month }) => (
              <li key={month}>
                <a href={`#gallery-${month}`}>
                  <span aria-hidden="true">✦</span>
                  {month}月
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <ol className={styles.monthTimeline}>
          {illustrationMonths.map(({ month, illustrations }) => (
            <li
              key={month}
              id={`gallery-${month}`}
              className={styles.monthGroup}
            >
              <h3>
                {month}
                <span>月</span>
              </h3>
              <ul className={styles.galleryGrid}>
                {illustrations.map((image) => (
                  <li key={image.id}>
                    <a
                      href={image.original}
                      aria-label={`${image.alt}を拡大`}
                      onClick={(event) => showIllustration(event, image)}
                      className={styles.galleryLink}
                    >
                      <Image
                        src={image.thumbnail}
                        alt={image.alt}
                        width={image.width}
                        height={image.height}
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>

      <dialog
        ref={dialog}
        className={styles.viewer}
        aria-label="お祝いイラストの拡大表示"
        onClose={(event) => {
          event.currentTarget.removeAttribute("data-closing");
          setSelection(null);
          trigger.current?.focus({ preventScroll: true });
        }}
        onCancel={(event) => {
          event.preventDefault();
          void closeViewer();
        }}
        onPointerDown={(event) => {
          backdropPressed.current = event.target === event.currentTarget;
        }}
        onClick={(event) => {
          if (backdropPressed.current && event.target === event.currentTarget) {
            void closeViewer();
          }
        }}
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <div
          className={styles.viewerComposition}
          style={
            selected
              ? ({
                  "--image-ratio": selected.width / selected.height,
                } as CSSProperties)
              : undefined
          }
        >
          <div className={styles.viewerToolbar}>
            <p className={styles.viewerMonth}>
              {selected ? `${selected.month}月` : ""}
            </p>
            <button
              type="button"
              autoFocus
              className={`liquid-glass ${styles.viewerClose}`}
              aria-label="拡大表示を閉じる"
              onClick={() => void closeViewer()}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className={styles.viewerStage}>
            {selected && (
              <div
                key={selected.id}
                ref={artwork}
                className={styles.viewerArtwork}
                style={{ backgroundImage: `url("${selected.thumbnail}")` }}
              >
                <Image
                  src={selected.src}
                  alt={selected.alt}
                  width={selected.width}
                  height={selected.height}
                  loading="eager"
                  className={styles.viewerImage}
                />
              </div>
            )}
          </div>

          <div className={`liquid-glass ${styles.viewerNavigation}`}>
            <button
              type="button"
              className="liquid-glass-control"
              aria-label="前の作品"
              onClick={() => step(-1)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <p aria-live="polite" className={styles.viewerCount}>
              {selection
                ? `${String(selection.index + 1).padStart(2, "0")} / ${allIllustrations.length}`
                : ""}
            </p>
            <button
              type="button"
              className="liquid-glass-control"
              aria-label="次の作品"
              onClick={() => step(1)}
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          {selected?.artist && (
            <p className={styles.viewerCredit}>
              <span className="sr-only">イラスト制作 </span>
              <span aria-hidden="true">© </span>
              {selected.artist}
            </p>
          )}
        </div>
      </dialog>
    </section>
  );
}
