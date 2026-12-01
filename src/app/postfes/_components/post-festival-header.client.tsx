"use client";

import { Glass } from "glisse";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useHeaderGlisse } from "@/components/layout/use-header-glisse";
import { postFestivalNavigation, type NavigationLink } from "@/data/navigation";

import styles from "./post-festival-header.module.css";

type PostFestivalNavigationLinkProps = Readonly<{
  item: NavigationLink;
  className?: string;
}>;

function PostFestivalNavigationLink({
  item,
  className = "",
}: PostFestivalNavigationLinkProps) {
  if (item.type === "external") {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >
        {item.label}
      </a>
    );
  }

  return (
    <Link href={item.href} className={className}>
      {item.label}
    </Link>
  );
}

export function PostFestivalHeader() {
  const blogItemRef = useRef<HTMLLIElement>(null);
  const blogButtonRef = useRef<HTMLButtonElement>(null);
  const [isBlogOpen, setIsBlogOpen] = useState(false);
  const renderGlisse = useHeaderGlisse();
  const Surface = renderGlisse ? Glass : "div";

  useEffect(() => {
    if (!isBlogOpen) {
      return;
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        blogButtonRef.current?.focus();
        setIsBlogOpen(false);
      }
    }

    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !blogItemRef.current?.contains(event.target)
      ) {
        setIsBlogOpen(false);
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("pointerdown", closeOutside);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("pointerdown", closeOutside);
    };
  }, [isBlogOpen]);

  return (
    <header className="flex justify-center bg-black p-4 text-white sm:p-7">
      <nav aria-label="投稿祭ナビゲーション">
        <Surface
          className={`${renderGlisse ? "" : "liquid-glass liquid-glass-dark"} rounded-full px-2 py-3 sm:px-8`}
          data-theme="dark"
        >
          <ul
            className={`${styles.navList} relative flex items-center gap-2.5 text-sm font-light tracking-widest min-[390px]:gap-4 sm:gap-8 sm:text-lg lg:gap-12`}
          >
            {postFestivalNavigation.map((item) => {
              if (item.type === "menu") {
                return (
                  <li
                    ref={blogItemRef}
                    key={item.label}
                    data-open={isBlogOpen}
                    className={`${styles.blogItem} relative`}
                    onBlur={(event) => {
                      if (!event.currentTarget.contains(event.relatedTarget)) {
                        setIsBlogOpen(false);
                      }
                    }}
                  >
                    <button
                      ref={blogButtonRef}
                      type="button"
                      aria-haspopup="true"
                      aria-expanded={isBlogOpen}
                      aria-controls="post-festival-blog-menu"
                      onClick={() => setIsBlogOpen((isOpen) => !isOpen)}
                      className="cursor-pointer transition-colors hover:text-miku-blue focus:text-miku-blue focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-miku-blue"
                    >
                      {item.label}
                    </button>
                    <div
                      id="post-festival-blog-menu"
                      className={`liquid-glass liquid-glass-dark ${styles.dropdown} absolute top-full left-0 z-10 mt-2 rounded-2xl`}
                    >
                      <ul className="mt-5 mr-4 mb-3 ml-4 space-y-2">
                        {item.items.map((blogItem) => (
                          <li key={blogItem.href}>
                            <PostFestivalNavigationLink
                              item={blogItem}
                              className="block whitespace-nowrap transition-colors hover:text-miku-blue focus:text-miku-blue"
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </li>
                );
              }

              return (
                <li key={item.href} className={styles.navItem}>
                  <PostFestivalNavigationLink
                    item={item}
                    className={`transition-colors ${
                      item.label === "ALBUM" || item.label === "琵音マイタ"
                        ? "hover:text-miku-pink focus:text-miku-pink"
                        : "hover:text-miku-blue focus:text-miku-blue"
                    }`}
                  />
                </li>
              );
            })}
          </ul>
        </Surface>
      </nav>
    </header>
  );
}
