import { describe, expect, it } from "vitest";

import {
  compositeGray,
  CONTRAST_CROSSOVER,
  grayChannel,
  linearChannel,
  luminance,
  prefersDarkHeaderInk,
} from "@/components/layout/site-header-contrast";

describe("header contrast", () => {
  it("treats black as dark ink and white as light ink", () => {
    const black = luminance(new Uint8ClampedArray([0, 0, 0, 255]));
    const white = luminance(new Uint8ClampedArray([255, 255, 255, 255]));

    expect(black).toBeCloseTo(0, 5);
    expect(white).toBeCloseTo(1, 5);
    expect(prefersDarkHeaderInk(black)).toBe(true);
    expect(prefersDarkHeaderInk(white)).toBe(false);
    expect(prefersDarkHeaderInk(CONTRAST_CROSSOVER)).toBe(false);
  });

  it("round-trips a mid gray through the sRGB helpers", () => {
    expect(linearChannel(0)).toBe(0);
    const encoded = grayChannel(0.5);
    expect(encoded).toBeGreaterThan(180);
    expect(encoded).toBeLessThan(200);
    expect(compositeGray(encoded, null)).toBe(encoded);
  });

  it("composites a translucent fill over the page gray", () => {
    const blended = compositeGray(255, new Uint8ClampedArray([0, 0, 0, 255]));
    expect(blended).toBeCloseTo(0, 5);
  });
});
