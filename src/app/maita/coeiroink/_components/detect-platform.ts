export type DetectedPlatform = "windows" | "mac" | "unknown";

export type PlatformSource = {
  userAgent?: string;
  platform?: string;
  userAgentData?: { platform?: string };
};

type NavigatorWithUserAgentData = Navigator & {
  userAgentData?: { platform?: string };
};

function platformSourceFromNavigator(): PlatformSource | undefined {
  if (typeof navigator === "undefined") {
    return undefined;
  }

  return {
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    userAgentData: (navigator as NavigatorWithUserAgentData).userAgentData,
  };
}

export function getDetectedPlatform(source?: PlatformSource): DetectedPlatform {
  const resolved = source ?? platformSourceFromNavigator();
  if (!resolved) {
    return "unknown";
  }

  const userAgent = resolved.userAgent ?? "";
  const platform = resolved.userAgentData?.platform ?? resolved.platform ?? "";

  if (
    platform === "Windows" ||
    /Win/i.test(platform) ||
    /Windows/i.test(userAgent)
  ) {
    return "windows";
  }

  if (
    platform === "macOS" ||
    /Mac/i.test(platform) ||
    /Macintosh/i.test(userAgent)
  ) {
    return "mac";
  }

  return "unknown";
}

export function getDetectedPlatformLabel(platform: DetectedPlatform): string {
  switch (platform) {
    case "windows":
      return "Windows";
    case "mac":
      return "Mac";
    case "unknown":
      return "不明";
    default: {
      const _exhaustive: never = platform;
      return _exhaustive;
    }
  }
}
