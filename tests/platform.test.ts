import { describe, expect, it } from "vitest";

import {
  getDetectedPlatform,
  getDetectedPlatformLabel,
} from "@/app/maita/coeiroink/_components/detect-platform";

describe("platform detection", () => {
  it("reads Windows and Mac from the user agent", () => {
    expect(
      getDetectedPlatform({
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        platform: "Win32",
      }),
    ).toBe("windows");
    expect(
      getDetectedPlatform({
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        platform: "MacIntel",
      }),
    ).toBe("mac");
  });

  it("prefers userAgentData and leaves other systems unknown", () => {
    expect(
      getDetectedPlatform({
        userAgent: "Mozilla/5.0",
        platform: "Linux",
        userAgentData: { platform: "Windows" },
      }),
    ).toBe("windows");
    expect(
      getDetectedPlatform({
        userAgent: "Mozilla/5.0",
        platform: "Linux",
        userAgentData: { platform: "macOS" },
      }),
    ).toBe("mac");
    expect(
      getDetectedPlatform({
        userAgent: "Mozilla/5.0 (X11; Linux x86_64)",
        platform: "Linux x86_64",
      }),
    ).toBe("unknown");
    expect(getDetectedPlatform({})).toBe("unknown");
  });

  it("labels every platform", () => {
    expect(getDetectedPlatformLabel("windows")).toBe("Windows");
    expect(getDetectedPlatformLabel("mac")).toBe("Mac");
    expect(getDetectedPlatformLabel("unknown")).toBe("不明");
  });
});
