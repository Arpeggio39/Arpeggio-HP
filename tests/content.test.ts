import { describe, expect, it } from "vitest";

import { albums, type AlbumId } from "@/data/albums/albums";
import { loadAlbum } from "@/data/albums/load-album";
import { anniversaryProjects, getAnniversaryProject } from "@/data/anniversary";
import {
  coeiroinkDownloads,
  getDownloadItems,
  getInstallSteps,
} from "@/data/coeiroink-guide";
import { groups } from "@/data/groups";
import { directoryMembers, getMember, members } from "@/data/members";

function unique(values: readonly string[]) {
  return new Set(values).size === values.length;
}

describe("albums", () => {
  it("keeps a unique, newest-first catalog", () => {
    const ids = albums.map((album) => album.id);

    expect(ids.length).toBeGreaterThan(0);
    expect(unique(ids)).toBe(true);
    expect(ids).toEqual(ids.toSorted().reverse());
    for (const album of albums) {
      expect(album.title.length).toBeGreaterThan(0);
      expect(album.discs.length).toBeGreaterThan(0);
      for (const disc of album.discs) {
        expect(disc.tracks.length).toBeGreaterThan(0);
      }
    }
  });

  it("loads every album by id and rejects unknown ids", async () => {
    for (const album of albums) {
      const loaded = await loadAlbum(album.id);
      expect(loaded.id).toBe(album.id);
      expect(loaded.title).toBe(album.title);
    }

    await expect(loadAlbum("missing")).rejects.toThrow(
      "Unknown album: missing",
    );
  });
});

describe("members", () => {
  it("looks up listed and unlisted members", () => {
    expect(unique(members.map((member) => member.id))).toBe(true);
    expect(directoryMembers.every((member) => member.listed)).toBe(true);
    expect(directoryMembers.map((member) => member.id)).not.toContain(
      "000Chigusa88",
    );
    expect(getMember("nis450")?.name).toBe("にっしー");
    expect(getMember("000Chigusa88")?.listed).toBe(false);
    expect(getMember("nobody")).toBeUndefined();
  });
});

describe("anniversary projects", () => {
  it("looks up each project by id", () => {
    expect(unique(anniversaryProjects.map((project) => project.id))).toBe(true);
    for (const project of anniversaryProjects) {
      expect(getAnniversaryProject(project.id)?.title).toBe(project.title);
      expect(project.image.src.startsWith("/images/")).toBe(true);
      expect(project.description.length).toBeGreaterThan(0);
    }
    expect(getAnniversaryProject("missing")).toBeUndefined();
  });
});

describe("groups", () => {
  it("uses unique ids", () => {
    expect(groups.length).toBeGreaterThan(0);
    expect(unique(groups.map((group) => group.id))).toBe(true);
  });
});

describe("COEIROINK guide", () => {
  it("offers OpenMaita only on Windows and keeps the voice pack URL", () => {
    const windows = getDownloadItems("windows");
    const mac = getDownloadItems("mac");

    expect(windows.map((item) => item.id)).toEqual([
      "coeiroink",
      "voice-pack",
      "open-maita",
    ]);
    expect(mac.map((item) => item.id)).toEqual(["coeiroink", "voice-pack"]);
    expect(windows.find((item) => item.id === "voice-pack")?.href).toBe(
      coeiroinkDownloads.voicePack,
    );
    expect(getInstallSteps("windows")).toHaveLength(5);
    expect(getInstallSteps("mac")).toHaveLength(4);
  });
});

describe("album id type", () => {
  it("accepts the catalog ids", () => {
    const id: AlbumId = "20260426";
    expect(albums.some((album) => album.id === id)).toBe(true);
  });
});
