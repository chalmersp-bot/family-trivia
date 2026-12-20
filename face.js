// Turns a selfie into a small cartoon-style picture, right on the phone.
// Only the finished 240px picture is saved, and it is deleted with the game.
function cartoonize(img, size) {
  size = size || 240;
  const c = document.createElement("canvas"); c.width = c.height = size;
  const x = c.getContext("2d");
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  const s = Math.min(iw, ih);
  // Square crop, a little above center where faces usually are
  x.drawImage(img, (iw - s) / 2, Math.max(0, (ih - s) * 0.35), s, s, 0, 0, size, size);
  const d = x.getImageData(0, 0, size, size), p = d.data, n = size * size;

  // 1. Smooth the colors (three passes of a 3x3 blur)
  let a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = p[i * 4]; a[i * 3 + 1] = p[i * 4 + 1]; a[i * 3 + 2] = p[i * 4 + 2]; }
  for (let pass = 0; pass < 3; pass++) {
    const b = new Float32Array(n * 3);
    for (let y = 0; y < size; y++) for (let xx = 0; xx < size; xx++) {
      let r = 0, g = 0, bl = 0, k = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const yy = y + dy, xq = xx + dx;
        if (yy < 0 || yy >= size || xq < 0 || xq >= size) continue;
        const j = (yy * size + xq) * 3; r += a[j]; g += a[j + 1]; bl += a[j + 2]; k++;
      }
      const o = (y * size + xx) * 3; b[o] = r / k; b[o + 1] = g / k; b[o + 2] = bl / k;
    }
    a = b;
  }

  // 2. Find the outlines (edges of the smoothed picture)
  const gray = new Float32Array(n);
  for (let i = 0; i < n; i++) gray[i] = 0.299 * a[i * 3] + 0.587 * a[i * 3 + 1] + 0.114 * a[i * 3 + 2];
  const edge = new Float32Array(n);
  for (let y = 1; y < size - 1; y++) for (let xx = 1; xx < size - 1; xx++) {
    const g = (yy, xq) => gray[yy * size + xq];
    const gx = -g(y - 1, xx - 1) - 2 * g(y, xx - 1) - g(y + 1, xx - 1) + g(y - 1, xx + 1) + 2 * g(y, xx + 1) + g(y + 1, xx + 1);
    const gy = -g(y - 1, xx - 1) - 2 * g(y - 1, xx) - g(y - 1, xx + 1) + g(y + 1, xx - 1) + 2 * g(y + 1, xx) + g(y + 1, xx + 1);
    edge[y * size + xx] = Math.sqrt(gx * gx + gy * gy);
  }

  // 3. Flat, bright colors with dark outlines
  const levels = 6;
  for (let i = 0; i < n; i++) {
    let r = a[i * 3], g = a[i * 3 + 1], b = a[i * 3 + 2];
    const m = (r + g + b) / 3;                       // a little more color
    r = m + (r - m) * 1.35; g = m + (g - m) * 1.35; b = m + (b - m) * 1.35;
    const q = v => Math.round(Math.max(0, Math.min(255, v)) / 255 * (levels - 1)) / (levels - 1) * 255;
    r = q(r); g = q(g); b = q(b);
    if (edge[i] > 70) { const t = Math.min(1, (edge[i] - 70) / 60); r *= 1 - .85 * t; g *= 1 - .85 * t; b *= 1 - .85 * t; }
    p[i * 4] = r; p[i * 4 + 1] = g; p[i * 4 + 2] = b; p[i * 4 + 3] = 255;
  }
  x.putImageData(d, 0, 0);
  return c.toDataURL("image/jpeg", 0.82);
}

function loadImageFile(file) {
  return new Promise((ok, bad) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { ok(img); setTimeout(() => URL.revokeObjectURL(url), 1000); };
    img.onerror = () => bad(new Error("Couldn't read that picture."));
    img.src = url;
  });
}
