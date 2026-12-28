// Plush-toy art shared by Tap Tap Zoo and Where's the Ball?
// The sheets next to this file are rendered by tools/plush (see render.mjs).
window.Plush = (() => {
  "use strict";
  const HERE = new URL(".", document.currentScript.src).href;
  const SKY = new URL("../../NightNight/art/sky.webp", HERE).href;
  // name -> [columns, rows]; anything not listed is an animal: looking, blinking, singing
  const GRID = { spots: [5, 1], hills: [1, 1], lawn: [1, 1], garden: [4, 1], puffs: [8, 3], sky: [4, 1], "ball-face": [3, 1] };
  for (let i = 0; i < 6; i++) GRID["ball-" + i] = [4, 3];

  const art = {}, waiting = {};
  function load(name) {
    return waiting[name] || (waiting[name] = new Promise((ok, fail) => {
      const img = new Image(), url = name === "sky" ? SKY : HERE + name + ".webp";
      const [cols, rows] = GRID[name] || [3, 1];
      img.onload = () => { art[name] = { img, cols, rows, w: img.width / cols, h: img.height / rows }; ok(); };
      // Try a few times before giving up, for patchy Wi-Fi
      let tries = 0;
      img.onerror = () => {
        if (++tries > 4) return fail(new Error("Couldn't load " + name));
        setTimeout(() => { img.src = url + "?retry=" + tries; }, 400 * tries);
      };
      img.src = url;
    }));
  }
  const loadAll = names => names.forEach(n => load(n).catch(e => console.warn(e.message)));
  const ready = name => !!art[name];

  function blank(w, h) {
    const c = document.createElement("canvas");
    c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    return [c, g];
  }
  const MOONLIGHT = "#8d97cc";
  function moonlit(src) {
    const [c, g] = blank(src.width, src.height);
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = "multiply";
    g.fillStyle = MOONLIGHT; g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = "destination-in";
    g.drawImage(src, 0, 0);
    return c;
  }

  // Shrinking big sheets on every frame is hard work for the GPU, so each cell is
  // shrunk once to the size it's shown at, with a moonlit copy made when it's needed.
  const cells = new Map();
  function cell(name, i, width, night) {
    const a = art[name], w = Math.max(1, Math.min(a.w, Math.ceil(width))), key = `${name}|${i}|${w}`;
    let pair = cells.get(key);
    if (!pair) {
      let [day, g] = blank(a.w, a.h);
      g.drawImage(a.img, (i % a.cols) * a.w, Math.floor(i / a.cols) * a.h, a.w, a.h, 0, 0, a.w, a.h);
      // Halving in steps keeps the fur smooth in browsers that shrink roughly
      while (day.width > w) {
        const nw = Math.max(w, Math.ceil(day.width / 2)), [c, cg] = blank(nw, nw * a.h / a.w);
        cg.drawImage(day, 0, 0, c.width, c.height);
        day = c;
      }
      cells.set(key, pair = [day, null]);
    }
    if (night && !pair[1]) pair[1] = moonlit(pair[0]);
    return pair[night ? 1 : 0];
  }
  // Draws one cell w wide, with its top left corner at (x, y). px = sheet pixels to keep:
  // pass the size it settles at, so springy growing doesn't make a new copy every frame.
  function draw(ctx, name, i, x, y, w, night, px) {
    const a = art[name];
    if (a) ctx.drawImage(cell(name, i, px, night), x, y, w, w * a.h / a.w);
  }

  // ---------- Meadow ----------
  // Hills, trees and lawn, painted once per screen size onto a see-through layer. The sky goes behind.
  const TREES = [ // [x as a share of the width, height, sheet cell, how far down the lawn]
    [0.05, 250, 0, 0.0], [0.16, 180, 1, -0.02], [0.3, 120, 0, -0.03], [0.71, 125, 1, -0.03], [0.84, 185, 0, -0.02], [0.96, 250, 1, 0.0],
  ];
  const FLOWERS = [[0.04, 70, 2, 0.5], [0.11, 54, 3, 0.3], [0.09, 80, 3, 0.88], [0.93, 72, 3, 0.55], [0.87, 54, 2, 0.32], [0.95, 82, 2, 0.92], [0.5, 46, 3, 0.2], [0.3, 50, 2, 0.24], [0.7, 50, 3, 0.26]];
  let ground = null;
  function meadow(ctx, W, H, DPR, backY, unit, night) {
    if (!["hills", "lawn", "garden"].every(ready)) return;
    const key = [W, H, DPR, backY].join();
    if (!ground || ground.key !== key) {
      const [c, g] = blank(W * DPR, H * DPR);
      g.scale(DPR, DPR);
      const top = backY - 26 * unit, hills = art.hills, lawn = art.lawn, plants = art.garden;
      const hw = Math.max(W, 900 * unit), hh = hw * hills.h / hills.w;
      g.drawImage(hills.img, (W - hw) / 2, top - hh * 0.72, hw, hh);
      const plant = ([x, h, i, down]) => {
        const w = h * unit * plants.w / plants.h, y = top + 14 * unit + (H - top) * down;
        g.fillStyle = "rgba(40, 90, 40, .22)";
        g.beginPath(); g.ellipse(x * W, y, w * 0.26, w * 0.06, 0, 0, Math.PI * 2); g.fill();
        g.drawImage(cell("garden", i, w * DPR), x * W - w / 2, y - h * unit * 0.96, w, h * unit);
      };
      // The sheet's fuzzy top edge starts a little way down, and its front edge is cropped off
      const crop = lawn.h * 0.77, edge = lawn.h * 0.12, s = Math.max(W / lawn.w, (H - top) / (crop - edge)), sw = W / s;
      g.drawImage(lawn.img, (lawn.w - sw) / 2, 0, sw, crop, 0, top - edge * s, W, crop * s);
      TREES.forEach(plant);
      FLOWERS.forEach(plant);
      ground = { key, day: c, night: null };
    }
    if (night && !ground.night) ground.night = moonlit(ground.day);
    ctx.drawImage(night ? ground.night : ground.day, 0, 0, W, H);
  }

  const STARS = Array.from({ length: 40 }, () => [Math.random(), Math.random() * 0.5, Math.random() * 6.28]);
  const clouds = Array.from({ length: 4 }, (_, i) => ({ x: i / 4 + Math.random() * 0.12, y: 0.05 + Math.random() * 0.16, s: 130 + Math.random() * 90 }));
  // Sun and clouds by day, moon and twinkling stars by night
  function sky(ctx, W, H, DPR, unit, night, dt, clock) {
    if (night) {
      ctx.fillStyle = "#fff";
      STARS.forEach(([x, y, ph]) => {
        ctx.globalAlpha = 0.4 + 0.4 * Math.sin(clock * 1.5 + ph);
        ctx.beginPath(); ctx.arc(x * W, y * H, 1.8 * unit + 0.6, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
    }
    if (!ready("sky")) return;
    const s = 170 * unit, bob = Math.sin(clock * 0.8) * 3 * unit;
    draw(ctx, "sky", night ? 0 : 1, 6 * unit, 4 * unit + bob, s, false, s * DPR);
    ctx.globalAlpha = night ? 0.35 : 0.95;
    clouds.forEach(c => {
      c.x += dt * 0.006;
      if (c.x > 1.15) c.x = -0.2;
      const w = c.s * unit;
      draw(ctx, "sky", 3, c.x * W, c.y * H, w, night, w * DPR);
    });
    ctx.globalAlpha = 1;
  }

  // ---------- Confetti ----------
  // Puffy balls (0), stars (1) and hearts (2) in eight colors, centered on (0, 0)
  const puff = (ctx, shape, color, size, night) => draw(ctx, "puffs", shape * 8 + color, -size * 1.2, -size * 1.2, size * 2.4, night, 80);

  // Sizes change when the window does, so start the small copies over
  window.addEventListener("resize", () => cells.clear());

  return { load, loadAll, ready, draw, blank, meadow, sky, puff, PUFF_COLORS: 8 };
})();
