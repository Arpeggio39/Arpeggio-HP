const SAMPLE_SIZE = 32;
const ARTWORK_SELECTOR = "[data-header-art]";
const GLISSE_BACKDROP = "data-glisse-backdrop";
const LIGHT_BACKGROUND = 0.97;
export const CONTRAST_CROSSOVER = Math.sqrt(0.05 * 1.05) - 0.05;

export function prefersDarkHeaderInk(averageLight: number) {
  return averageLight < CONTRAST_CROSSOVER;
}

export function linearChannel(channel: number) {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function channel(pixels: Uint8ClampedArray, index: number) {
  return pixels[index] ?? 0;
}

export function luminance(pixels: Uint8ClampedArray, index = 0) {
  return (
    0.2126 * linearChannel(channel(pixels, index)) +
    0.7152 * linearChannel(channel(pixels, index + 1)) +
    0.0722 * linearChannel(channel(pixels, index + 2))
  );
}

export function grayChannel(light: number) {
  return (
    255 *
    (light <= 0.0031308 ? 12.92 * light : 1.055 * light ** (1 / 2.4) - 0.055)
  );
}

export function compositeGray(gray: number, fill: Uint8ClampedArray | null) {
  if (!fill) return gray;
  const alpha = channel(fill, 3) / 255;
  const channels = fill
    .subarray(0, 3)
    .map((channel) => channel * alpha + gray * (1 - alpha));
  return grayChannel(luminance(channels));
}

function canvasContext(size: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  return canvas.getContext("2d", { willReadFrequently: true });
}

function createPageSampler() {
  const colorContext = canvasContext(1);
  const artContext = canvasContext(SAMPLE_SIZE);
  const colors = new Map<string, Uint8ClampedArray>();
  const artworkPixels = new WeakMap<
    HTMLImageElement,
    Uint8ClampedArray | null
  >();

  function backgroundPixels(color: string) {
    if (!colorContext || color === "rgba(0, 0, 0, 0)") return null;
    const cached = colors.get(color);
    if (cached) return cached;

    colorContext.clearRect(0, 0, 1, 1);
    colorContext.fillStyle = color;
    colorContext.fillRect(0, 0, 1, 1);
    const { data } = colorContext.getImageData(0, 0, 1, 1);
    colors.set(color, data);
    return data;
  }

  function sampleArtwork(frame: Element, x: number, y: number) {
    const image = frame.querySelector<HTMLImageElement>(
      '[data-active="true"] img',
    );
    if (!artContext || !image?.complete || !image.naturalWidth) return null;

    if (!artworkPixels.has(image)) {
      try {
        artContext.clearRect(0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
        artContext.drawImage(image, 0, 0, SAMPLE_SIZE, SAMPLE_SIZE);
        artworkPixels.set(
          image,
          artContext.getImageData(0, 0, SAMPLE_SIZE, SAMPLE_SIZE).data,
        );
      } catch {
        artworkPixels.set(image, null);
      }
    }
    const pixels = artworkPixels.get(image);
    if (!pixels) return null;

    // Map the sampled point to the hero image after object-fit and positioning.
    const bounds = image.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const { objectFit, objectPosition } = getComputedStyle(image);
    const fitScale = objectFit === "contain" ? Math.min : Math.max;
    const scale = fitScale(
      bounds.width / image.naturalWidth,
      bounds.height / image.naturalHeight,
    );
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    const positions = objectPosition.split(" ").map(Number.parseFloat);
    const left = positions[0] ?? Number.NaN;
    const top = positions[1] ?? Number.NaN;
    const photoLeft = bounds.left + (bounds.width - width) * (left / 100);
    const photoTop = bounds.top + (bounds.height - height) * (top / 100);
    const column = Math.max(
      0,
      Math.min(
        SAMPLE_SIZE - 1,
        Math.floor(((x - photoLeft) / width) * SAMPLE_SIZE),
      ),
    );
    const row = Math.max(
      0,
      Math.min(
        SAMPLE_SIZE - 1,
        Math.floor(((y - photoTop) / height) * SAMPLE_SIZE),
      ),
    );
    const index = (row * SAMPLE_SIZE + column) * 4;

    // The masked edges blend back into the light page background.
    const area = frame.getBoundingClientRect();
    const frameStyle = getComputedStyle(frame);
    const topFade = parseFloat(frameStyle.getPropertyValue("--hero-fade-top"));
    const bottomFade = parseFloat(
      frameStyle.getPropertyValue("--hero-fade-bottom"),
    );
    const position = ((y - area.top) / area.height) * 100;
    const opacity = Math.max(
      0,
      Math.min(1, position / topFade, (100 - position) / (100 - bottomFade)),
    );
    const coverage = (channel(pixels, index + 3) / 255) * opacity;
    return (
      luminance(pixels, index) * coverage + LIGHT_BACKGROUND * (1 - coverage)
    );
  }

  function samplePage(main: Element, x: number, y: number) {
    let element =
      document.elementsFromPoint(x, y).find((item) => main.contains(item)) ??
      document.body;
    const artwork = element.closest(ARTWORK_SELECTOR);
    if (artwork) {
      const sampled = sampleArtwork(artwork, x, y);
      if (sampled !== null) return sampled;
    }

    while (element) {
      const sampled = backgroundPixels(
        getComputedStyle(element).backgroundColor,
      );
      if (sampled && channel(sampled, 3) >= 230) return luminance(sampled);
      if (!element.parentElement) break;
      element = element.parentElement;
    }

    return LIGHT_BACKGROUND;
  }

  return { samplePage, backgroundPixels };
}

export function watchHeaderBackdrop(
  surface: HTMLElement,
  setDark: (dark: boolean) => void,
  {
    adaptiveText,
    renderGlisse,
  }: { adaptiveText: boolean; renderGlisse: boolean },
) {
  const main = document.getElementById("main-content") ?? document.body;
  const art = main.querySelector(ARTWORK_SELECTOR);
  // Glisse can refract the live page in Chromium. Its other renderers need
  // a marked source that contains the entire glass surface.
  const glisseBackdrop =
    renderGlisse && !/Chrom(?:e|ium)\//.test(navigator.userAgent) ? art : null;

  const { samplePage, backgroundPixels } = createPageSampler();
  const controls = adaptiveText
    ? Array.from(surface.querySelectorAll<HTMLElement>("[data-header-ink]"))
    : [];
  let scheduled = 0;

  function update() {
    scheduled = 0;
    if (glisseBackdrop) {
      const glass = surface.getBoundingClientRect();
      const source = glisseBackdrop.getBoundingClientRect();
      glisseBackdrop.toggleAttribute(
        GLISSE_BACKDROP,
        source.left <= glass.left &&
          source.right >= glass.right &&
          source.top <= glass.top &&
          source.bottom >= glass.bottom,
      );
    }

    if (!adaptiveText) {
      const rect = surface.getBoundingClientRect();
      const y = rect.top + rect.height / 2;
      const points = [0.22, 0.59, 0.83];
      const average =
        points.reduce(
          (sum, fraction) =>
            sum + samplePage(main, rect.left + rect.width * fraction, y),
          0,
        ) / points.length;
      setDark(prefersDarkHeaderInk(average));
      return;
    }

    const glassFill = backgroundPixels(
      getComputedStyle(surface).backgroundColor,
    );
    for (const control of controls) {
      const bounds = control.getBoundingClientRect();
      if (!bounds.width || !bounds.height) continue;
      const fill = backgroundPixels(getComputedStyle(control).backgroundColor);
      const textY = bounds.top + bounds.height / 2;
      const localLight =
        [0.25, 0.5, 0.75].reduce((sum, fraction) => {
          const light = samplePage(
            main,
            bounds.left + bounds.width * fraction,
            textY,
          );
          return (
            sum +
            linearChannel(
              compositeGray(compositeGray(grayChannel(light), glassFill), fill),
            )
          );
        }, 0) / 3;
      const gray = Math.round(grayChannel(localLight));
      control.style.setProperty(
        "--header-ink-background",
        `rgb(${gray} ${gray} ${gray})`,
      );
      control.dataset.headerInk = prefersDarkHeaderInk(localLight)
        ? "light"
        : "dark";
    }
  }

  function schedule() {
    if (!scheduled) scheduled = window.requestAnimationFrame(update);
  }

  const observer = art ? new MutationObserver(schedule) : null;
  if (art) {
    observer?.observe(art, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-active"],
    });
    art.addEventListener("load", schedule, true);
  }
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  if (adaptiveText) {
    surface.addEventListener("pointerover", schedule);
    surface.addEventListener("pointerout", schedule);
  }
  update();

  return () => {
    window.cancelAnimationFrame(scheduled);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
    art?.removeEventListener("load", schedule, true);
    glisseBackdrop?.removeAttribute(GLISSE_BACKDROP);
    observer?.disconnect();
    surface.removeEventListener("pointerover", schedule);
    surface.removeEventListener("pointerout", schedule);
  };
}
