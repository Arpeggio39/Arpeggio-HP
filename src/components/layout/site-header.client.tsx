"use client";

import { Glass } from "glisse";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { siteNavigation, type NavigationLink } from "@/data/navigation";

import { watchHeaderBackdrop } from "./site-header-contrast";
import styles from "./site-header.module.css";

const subscribeToBrowser = () => () => {};
const useCssGlassOnServer = () => true;

function usesWebKitGlass() {
  const agent = navigator.userAgent;
  return /AppleWebKit\//.test(agent) && !/Chrom(?:e|ium)\//.test(agent);
}

type NavigationItemProps = Readonly<{
  item: NavigationLink;
  pathname: string;
  onNavigate?: () => void;
}>;

function NavigationItem({ item, pathname, onNavigate }: NavigationItemProps) {
  if (item.type === "external") {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noopener noreferrer"
        className={styles.navLink}
        data-header-ink=""
        onClick={onNavigate}
      >
        {item.label}
      </a>
    );
  }

  const current =
    pathname === item.href
      ? "page"
      : item.href !== "/" && pathname.startsWith(`${item.href}/`)
        ? "location"
        : undefined;

  return (
    <Link
      href={item.href}
      aria-current={current}
      className={styles.navLink}
      data-header-ink=""
      onClick={onNavigate}
    >
      {item.label}
    </Link>
  );
}

function BrandLink({ onNavigate }: Readonly<{ onNavigate?: () => void }>) {
  return (
    <Link
      href="/"
      className="flex items-center space-x-2 transition-opacity hover:opacity-80"
      onClick={onNavigate}
    >
      <Image
        src="/images/brand/arpeggio-mark.webp"
        alt="Arpeggio Logo"
        width={32}
        height={32}
        className={styles.brandMark}
      />
      <span className="text-lg font-light tracking-widest" data-header-ink="">
        Arpeggio
      </span>
    </Link>
  );
}

function MenuIcon() {
  return (
    <svg
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4 6h16M4 12h16M4 18h16"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M6 18L18 6M6 6l12 12"
      />
    </svg>
  );
}

export function SiteHeader({
  useGlisse = false,
}: Readonly<{ useGlisse?: boolean }>) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  const menuDialogRef = useRef<HTMLDialogElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const [darkBackdrop, setDarkBackdrop] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const useCssGlass = useSyncExternalStore(
    subscribeToBrowser,
    usesWebKitGlass,
    useCssGlassOnServer,
  );
  const renderGlisse = useGlisse && !useCssGlass;
  const darkGlass = darkBackdrop && !useGlisse;
  const glassClass = darkGlass
    ? "liquid-glass liquid-glass-dark"
    : "liquid-glass";
  const Surface = renderGlisse ? Glass : "div";

  useEffect(() => {
    const surface = surfaceRef.current;
    if (surface && !isMenuOpen)
      return watchHeaderBackdrop(surface, setDarkBackdrop, {
        adaptiveText: useGlisse,
        renderGlisse,
      });
  }, [pathname, isMenuOpen, useGlisse, renderGlisse]);

  useEffect(() => {
    const dialog = menuDialogRef.current;
    if (isMenuOpen && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [isMenuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");

    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) {
        menuDialogRef.current?.close();
      }
    }

    desktopQuery.addEventListener("change", closeOnDesktop);
    return () => desktopQuery.removeEventListener("change", closeOnDesktop);
  }, []);

  function openMenu() {
    setIsMenuOpen(true);
  }

  function closeMenu() {
    const dialog = menuDialogRef.current;
    if (dialog?.open) {
      dialog.close();
      return;
    }

    setIsMenuOpen(false);
  }

  return (
    <>
      <header className={styles.header} data-menu-open={isMenuOpen}>
        <Surface
          ref={surfaceRef}
          className={`${styles.surface} ${renderGlisse ? styles.glisseSurface : glassClass}`}
          data-adaptive-text={useGlisse || undefined}
          data-dark={darkGlass}
        >
          <div className={styles.inner}>
            <BrandLink />

            <nav
              className="hidden items-center gap-1 lg:flex"
              aria-label="メインナビゲーション"
            >
              {siteNavigation.map((item) => (
                <NavigationItem
                  key={item.href}
                  item={item}
                  pathname={pathname}
                />
              ))}
            </nav>

            <button
              type="button"
              onClick={openMenu}
              className={styles.toggle}
              data-header-ink=""
              aria-expanded={isMenuOpen}
              aria-controls="mobile-navigation-dialog"
              aria-label="メニューを開く"
            >
              <MenuIcon />
            </button>
          </div>
        </Surface>
      </header>

      <dialog
        ref={menuDialogRef}
        id="mobile-navigation-dialog"
        aria-label="モバイルナビゲーション"
        className={styles.menuDialog}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeMenu();
          }
        }}
        onClose={() => setIsMenuOpen(false)}
      >
        <div
          className={`${glassClass} ${styles.menuPanel}`}
          data-dark={darkGlass}
        >
          <div className={styles.inner}>
            <BrandLink onNavigate={closeMenu} />
            <button
              type="button"
              autoFocus
              onClick={closeMenu}
              className={styles.toggle}
              aria-label="メニューを閉じる"
            >
              <CloseIcon />
            </button>
          </div>

          <nav
            aria-label="モバイルナビゲーション"
            className={styles.mobileLinks}
          >
            {siteNavigation.map((item) => (
              <NavigationItem
                key={item.href}
                item={item}
                pathname={pathname}
                onNavigate={closeMenu}
              />
            ))}
          </nav>
        </div>
      </dialog>
    </>
  );
}
