import Link from "next/link";
import type { ReactNode } from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header.client";

type LegalPageProps = Readonly<{
  title: string;
  children: ReactNode;
  related: readonly { href: string; label: string; external?: boolean }[];
}>;

export function LegalPage({ title, children, related }: LegalPageProps) {
  return (
    <div className="min-h-dvh bg-white text-miku-black">
      <SiteHeader />
      <main
        id="main-content"
        className="mx-auto max-w-3xl px-5 pt-32 pb-16 leading-7"
      >
        <header>
          <h1 className="text-3xl font-bold text-balance">{title}</h1>
          <p className="mt-3 text-pretty text-neutral-600">
            制定日: 2026年12月25日
            <br />
            最終改定日: 2026年12月25日
            <br />
            対象サービス:
            Discordアプリ「Arpeggio」および当会が提供する関連フォームその他のサービス
          </p>
        </header>
        <div className="legal-document mt-8">{children}</div>
        <nav
          aria-label="関連ページ"
          className="mt-10 flex flex-wrap gap-x-5 gap-y-3"
        >
          {related.map((item) =>
            item.external ? (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center text-blue-700 underline underline-offset-4"
              >
                {item.label}
              </a>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex min-h-11 items-center text-blue-700 underline underline-offset-4"
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>
      </main>
      <SiteFooter variant="light" />
    </div>
  );
}
