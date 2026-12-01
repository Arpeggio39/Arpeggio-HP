"use client";

import { useSyncExternalStore } from "react";

const subscribeToBrowser = () => () => {};
const useGlisseOnServer = () => false;

function supportsHeaderGlisse() {
  const agent = navigator.userAgent;
  return !/AppleWebKit\//.test(agent) || /Chrom(?:e|ium)\//.test(agent);
}

export function useHeaderGlisse() {
  return useSyncExternalStore(
    subscribeToBrowser,
    supportsHeaderGlisse,
    useGlisseOnServer,
  );
}
