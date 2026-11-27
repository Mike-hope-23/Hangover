import { useEffect, useState } from "react";

/**
 * Finds the most vivid colour of an image so the page can glow in the poster's
 * colours. Returns null when the image cannot be read (e.g. blocked by CORS);
 * the page then keeps its default accent.
 */
export function dominantColor(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let r = 0, g = 0, b = 0, w = 0;
        for (let i = 0; i < data.length; i += 4) {
          const [pr, pg, pb, pa] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
          if (pa < 200) continue;
          const max = Math.max(pr, pg, pb);
          const min = Math.min(pr, pg, pb);
          const sat = max === 0 ? 0 : (max - min) / max;
          const weight = sat * sat * (max / 255) + 0.001; // favour vivid, bright pixels
          r += pr * weight; g += pg * weight; b += pb * weight; w += weight;
        }
        if (!w) return resolve(null);
        resolve(`rgb(${Math.round(r / w)}, ${Math.round(g / w)}, ${Math.round(b / w)})`);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function useDominantColor(src) {
  const [color, setColor] = useState(null);
  useEffect(() => {
    let alive = true;
    setColor(null);
    if (src) dominantColor(src).then((c) => alive && setColor(c));
    return () => {
      alive = false;
    };
  }, [src]);
  return color;
}
