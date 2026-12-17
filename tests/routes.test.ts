import { describe, expect, it } from "vitest";

import { anniversaryProjects } from "@/data/anniversary";
import { directoryMembers } from "@/data/members";
import { postFestivalNavigation, siteNavigation } from "@/data/navigation";
import { SITE_URL } from "@/data/site";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

describe("public routes", () => {
  it("lists the home page, members, and anniversary projects in the sitemap", () => {
    const entries = sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls[0]).toBe(new URL("/", SITE_URL).toString());
    expect(entries[0]).toMatchObject({
      changeFrequency: "weekly",
      priority: 1,
    });

    for (const path of [
      "/activity/",
      "/album/",
      "/postfes/",
      "/members/",
      "/maita/",
      "/maita/term/",
      "/maita/5th/",
    ]) {
      expect(urls).toContain(new URL(path, SITE_URL).toString());
    }

    for (const member of directoryMembers) {
      expect(urls).toContain(
        new URL(`/members/${member.id}/`, SITE_URL).toString(),
      );
    }

    for (const project of anniversaryProjects) {
      expect(urls).toContain(
        new URL(`/maita/5th/projects/${project.id}/`, SITE_URL).toString(),
      );
    }

    expect(entries.slice(1).every((entry) => entry.priority === 0.7)).toBe(
      true,
    );
    expect(
      entries.slice(1).every((entry) => entry.changeFrequency === "monthly"),
    ).toBe(true);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("points robots.txt at the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: new URL("sitemap.xml", SITE_URL).toString(),
    });
  });
});

describe("navigation", () => {
  it("keeps internal links on this site and external links absolute", () => {
    for (const link of siteNavigation) {
      if (link.type === "internal") {
        expect(link.href.startsWith("/")).toBe(true);
      } else {
        expect(link.href).toMatch(/^https?:\/\//);
      }
    }

    const blog = postFestivalNavigation.find((item) => item.type === "menu");
    expect(blog?.type).toBe("menu");
    if (blog?.type === "menu") {
      expect(blog.items.every((item) => item.href.startsWith("http"))).toBe(
        true,
      );
    }
  });
});
