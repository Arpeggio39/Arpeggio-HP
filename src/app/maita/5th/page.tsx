import "glisse/styles.css";

import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header.client";
import { anniversaryProjects } from "@/data/anniversary";

import { AnniversaryGallery } from "./_components/anniversary-gallery.client";
import { AnniversaryHero } from "./_components/anniversary-hero.client";
import styles from "./_components/anniversary.module.css";

export const metadata: Metadata = {
  title: "琵音マイタ 5th Anniversary",
  description: "琵音マイタ5周年記念プロジェクトをご紹介します。",
};

export default function FifthAnniversaryPage() {
  return (
    <div id="anniversary-top" className={styles.page}>
      <SiteHeader useGlisse />

      <main id="main-content">
        <AnniversaryHero />

        <section id="project" className={styles.projects}>
          <div className={styles.sectionInner}>
            <div className={styles.sectionHeading}>
              <h2>PROJECT</h2>
            </div>

            <ul className={styles.projectGrid}>
              {anniversaryProjects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/maita/5th/projects/${project.id}/`}
                    className={styles.projectCard}
                  >
                    <div className={styles.projectArt}>
                      <Image
                        src={
                          project.id === "2"
                            ? "/images/maita/anniversary/gallery/artbook-thumb.webp"
                            : project.image.src
                        }
                        alt={project.image.alt}
                        width={project.image.width}
                        height={project.image.height}
                      />
                    </div>
                    <div className={styles.projectInfo}>
                      <p>{project.date}</p>
                      <h3>{project.title}</h3>
                    </div>
                  </Link>
                </li>
              ))}
              <li className={styles.comingSoon}>
                <span aria-hidden="true">✦</span>
                <p>Coming Soon...</p>
              </li>
            </ul>
          </div>
        </section>

        <AnniversaryGallery />
      </main>

      <SiteFooter variant="light" className={styles.footer} />
    </div>
  );
}
