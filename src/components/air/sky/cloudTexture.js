// One-time procedural cloud + grain textures. Heavy pixel work happens here,
// never during animation: the result is a static mask image.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (t) => t * t * (3 - 2 * t);

// 6-octave fractal value noise on a wrapped lattice, so the texture tiles
// horizontally without a seam.
export function buildCloudTexture(options = {}) {
  const {
    size = 512,
    seed = 1,
    octaves = 6,
    threshold = 0.5,
    soft = 0.16,
    center = 0.5,
    spread = 0.46,
  } = options;

  const random = mulberry32(seed);
  const octaveData = [];
  for (let o = 0; o < octaves; o += 1) {
    const grid = 2 << o;
    const lattice = new Float32Array(grid * grid);
    for (let i = 0; i < lattice.length; i += 1) lattice[i] = random();
    octaveData.push({ grid, lattice });
  }

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  const px = image.data;

  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    const windowT = (v - (center - spread)) / (2 * spread);
    const vertical = windowT <= 0 || windowT >= 1 ? 0 : Math.sin(Math.PI * windowT);

    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      let amplitude = 1;
      let sum = 0;
      let normaliser = 0;

      for (let o = 0; o < octaves; o += 1) {
        const { grid, lattice } = octaveData[o];
        const fx = u * grid;
        const fy = v * grid;
        const x0 = Math.floor(fx);
        const y0 = Math.floor(fy);
        const tx = smooth(fx - x0);
        const ty = smooth(fy - y0);
        const xa = ((x0 % grid) + grid) % grid;
        const ya = ((y0 % grid) + grid) % grid;
        const xb = (xa + 1) % grid;
        const yb = (ya + 1) % grid;
        const a = lattice[ya * grid + xa];
        const b = lattice[ya * grid + xb];
        const c = lattice[yb * grid + xa];
        const d = lattice[yb * grid + xb];
        const top = a + (b - a) * tx;
        const bottom = c + (d - c) * tx;
        sum += amplitude * (top + (bottom - top) * ty);
        normaliser += amplitude;
        amplitude *= 0.5;
      }

      const n = sum / normaliser;
      const cut = Math.min(1, Math.max(0, (n - threshold) / soft));
      const alpha = smooth(cut) * vertical;
      const idx = (y * size + x) * 4;
      px[idx] = 255;
      px[idx + 1] = 255;
      px[idx + 2] = 255;
      px[idx + 3] = Math.round(Math.min(1, alpha) * 255);
    }
  }

  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}

export function buildGrainTexture(size = 96) {
  const random = mulberry32(1987);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const image = ctx.createImageData(size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const value = Math.round(random() * 255);
    image.data[i] = value;
    image.data[i + 1] = value;
    image.data[i + 2] = value;
    image.data[i + 3] = 255;
  }
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/png");
}