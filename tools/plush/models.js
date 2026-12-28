// The toys. One toy unit is about half a head; the head sits at the origin and faces +z.
const HEAD = [0, 0.42, 2, 2], BODY = [0, -1.75, 2, 2], PAWS = [0, 0, 2, 2];
// Every animal's sheet has the same 8 cells, in this order (see CELL in the game)
const CELLS = [
  { box: HEAD }, { box: HEAD, lid: 0.52 }, { box: HEAD, eye: 1 }, { box: HEAD, eye: 2 },
  { box: HEAD, eye: 1, open: 0.45 }, { box: HEAD, eye: 1, open: 1 }, { box: BODY, part: 1 }, { box: PAWS, part: 2 },
];
const v2 = a => `vec2(${a.map(n => n.toFixed(3)).join(", ")})`;
const c3 = h => `hex(0x${h.toString(16).padStart(6, "0")})`;
function animal(name, o) {
  const code = `
#define EYE ${v2(o.eye)}
#define MOUTH ${v2(o.mouth)}
#define CHEEK ${v2(o.cheek || [0.74, -0.24])}
#define EYER ${(o.eyeR || 0.205).toFixed(3)}
#define MSIZE ${(o.mouthSize || 1).toFixed(3)}
#define FUR ${(o.fur || 0.075).toFixed(3)}
#define BLUSH ${c3(o.blush || 0xf48a86)}
#define INK ${c3(o.ink || 0x3a211b)}
#define BELLY ${c3(o.belly)}
#define PAW ${c3(o.paw)}
#define CHIN ${c3(o.chin || o.body)}
#define JAW ${(o.jaw ?? 1).toFixed(3)}
#define MAINC ${c3(o.body)}
${o.trunk ? "#define TRUNK" : ""}
${o.bill ? "#define BILL" : ""}
vec3 BODYC(vec3 p) { ${o.bodyColor || "return MAINC;"} }
S F(float d, vec3 c) { return S(d, c, FUR, 0.); }
S H(float d, vec3 c, float g) { return S(d, c, 0., g); }
S skull(vec3 p) { vec3 q = mx(p); ${o.skull} }
S extra(vec3 p, float hd) { vec3 q = mx(p); S s = NONE; ${o.extra || ""} return s; }
`;
  return { name, animal: true, code, cells: CELLS, cols: 4, w: 560, h: 560, eye: o.eye, mouth: o.nose || o.mouth };
}


export const MODELS = [
  animal("bear", {
    body: 0x7a5138, belly: 0xeecb9a, paw: 0x63402c, chin: 0xf0d3a8, eye: [0.44, 0.08], mouth: [0, -0.43],
    skull: `
      S s = F(ell(p, vec3(1.1, .96, .92)), MAINC);
      s = U(s, F(ell(q - vec3(.5, -.3, .3), vec3(.55, .48, .5)), MAINC), .25);
      vec3 e = q - vec3(.83, .78, -.08);
      S ear = F(ell(e, vec3(.38, .38, .2)), MAINC);
      ear = U(ear, S(ell(e - vec3(-.02, -.02, .15), vec3(.23, .24, .1)), hex(0xc99a76), FUR * .6, 0.), .03);
      s = U(s, ear, .1);
      return U(s, S(ell(p - vec3(0., -.32, .74), vec3(.47, .36, .34)), CHIN, FUR * .7, 0.), .06);`,
    extra: `s = H(ell(p - vec3(0., -.14, 1.06), vec3(.18, .12, .1)), hex(0x3b1f18), .6);`,
  }),
  animal("bunny", {
    body: 0xf0dccb, belly: 0xfffaf2, paw: 0xfff4ea, chin: 0xfffaf2, eye: [0.45, 0.02], mouth: [0, -0.42], blush: 0xf592a0,
    skull: `
      S s = F(ell(p, vec3(1.02, .92, .88)), MAINC);
      s = U(s, F(ell(q - vec3(.45, -.32, .28), vec3(.55, .46, .5)), MAINC), .25);
      // One ear stands up, the other flops over
      vec3 a = p - vec3(-.4, .7, -.05); a = rz(a, -.14);
      float d = ell(a - vec3(0., .72, 0.), vec3(.27, .86, .17));
      S ear = F(d, MAINC);
      ear = U(ear, S(ell(a - vec3(0., .72, .13), vec3(.15, .66, .09)), hex(0xf3a6a8), FUR * .5, 0.), .03);
      s = U(s, ear, .1);
      vec3 b = p - vec3(.42, .72, -.05); b = rz(b, .3);
      ear = F(ell(b - vec3(0., .42, 0.), vec3(.26, .56, .17)), MAINC);
      ear = U(ear, S(ell(b - vec3(0., .4, .13), vec3(.15, .42, .09)), hex(0xf3a6a8), FUR * .5, 0.), .03);
      vec3 t = rz(b - vec3(.05, .82, .02), 2.05);
      ear = U(ear, F(ell(t - vec3(0., .34, .06), vec3(.26, .5, .15)), MAINC), .16);
      s = U(s, ear, .1);
      return U(s, S(ell(q - vec3(.17, -.33, .73), vec3(.27, .22, .26)), CHIN, FUR * .7, 0.), .08);`,
    extra: `s = H(ell(p - vec3(0., -.2, .99), vec3(.12, .085, .09)), hex(0xe8798a), .35);`,
  }),
  animal("cat", {
    body: 0x8f93a6, belly: 0xfaf6f2, paw: 0xfaf6f2, chin: 0xfaf6f2, eye: [0.46, 0.03], mouth: [0, -0.4],
    bodyColor: "return mix(MAINC, hex(0x5f6379), smoothstep(.35, .7, sin(p.y * 9. + abs(p.x) * 2.)) * smoothstep(.45, .75, abs(p.x)));",
    skull: `
      vec3 c = MAINC;
      float st = smoothstep(.055, .03, abs(q.x - .2)) * smoothstep(.42, .5, p.y) + smoothstep(.06, .035, abs(p.x)) * smoothstep(.34, .42, p.y);
      st += (smoothstep(.05, .03, abs(p.y + .02 - (q.x - .8) * .3)) + smoothstep(.05, .03, abs(p.y + .22 - (q.x - .8) * .1))) * smoothstep(.84, .92, q.x);
      c = mix(c, hex(0x5f6379), clamp(st, 0., 1.) * step(-.2, p.z));
      S s = F(ell(p, vec3(1.1, .9, .88)), c);
      s = U(s, F(ell(q - vec3(.5, -.28, .28), vec3(.58, .46, .5)), c), .25);
      vec3 e = rx(rz(q - vec3(.64, .56, -.02), .3), -.12);
      S ear = F(tri(e, .42, .82, .15), MAINC);
      ear = U(ear, S(tri(e - vec3(0., .04, .13), .24, .56, .06), hex(0xf0a3a6), FUR * .5, 0.), .03);
      s = U(s, ear, .1);
      return U(s, S(ell(q - vec3(.17, -.33, .73), vec3(.28, .21, .26)), CHIN, FUR * .7, 0.), .08);`,
    extra: `
      s = H(ell(p - vec3(0., -.19, .99), vec3(.115, .08, .09)), hex(0xe57f8c), .4);
      vec3 w = q - vec3(.36, -.32, .92);
      float d = min(cap(w, vec3(0.), vec3(.72, .1, -.15), .011), min(cap(w, vec3(0., -.06, 0.), vec3(.74, -.08, -.15), .011), cap(w, vec3(0., -.12, 0.), vec3(.68, -.26, -.15), .011)));
      s = N(s, H(d, vec3(.95), .2));`,
  }),
  animal("puppy", {
    body: 0xf6e3c3, belly: 0xfffaf0, paw: 0xfffaf0, chin: 0xfffaf0, eye: [0.44, 0.06], mouth: [0, -0.47],
    skull: `
      vec3 c = mix(MAINC, hex(0x8a6044), 1. - smoothstep(.36, .44, length((p.xy - vec2(.5, .14)) * vec2(1., .85))));
      S s = F(ell(p, vec3(1.04, .98, .9)), c);
      s = U(s, F(ell(q - vec3(.42, -.34, .3), vec3(.56, .46, .5)), c), .25);
      vec3 e = rz(q - vec3(.84, .58, .12), -.3);
      S ear = F(ell(e - vec3(.1, -.5, .04), vec3(.31, .72, .19)), hex(0x74503a));
      ear = U(ear, F(ell(e - vec3(-.08, .06, 0.), vec3(.3, .24, .2)), hex(0x74503a)), .15);
      s = U(s, ear, .05);
      return U(s, S(ell(p - vec3(0., -.33, .74), vec3(.48, .35, .38)), CHIN, FUR * .7, 0.), .08);`,
    bodyColor: "return MAINC;",
    extra: `s = H(ell(p - vec3(0., -.13, 1.09), vec3(.2, .135, .11)), hex(0x2f1c18), .6);`,
  }),
  animal("pig", {
    body: 0xf4a9b0, belly: 0xfcd0cf, paw: 0xe78f9c, chin: 0xf4a9b0, eye: [0.48, 0.12], mouth: [0, -0.56], nose: [0, -0.56], blush: 0xf0727f, fur: 0.05, mouthSize: 1.05, jaw: 1.1,
    cheek: [0.78, -0.24],
    skull: `
      S s = F(ell(p, vec3(1.1, .98, .92)), MAINC);
      s = U(s, F(ell(q - vec3(.45, -.32, .3), vec3(.6, .5, .5)), MAINC), .25);
      // Ears fold forward at the tip
      vec3 e = rz(q - vec3(.62, .66, .06), .38);
      S ear = F(tri(rx(e, .55), .4, .74, .13), MAINC);
      ear = U(ear, S(tri(rx(e, .55) - vec3(0., .06, .12), .24, .48, .05), hex(0xe57e90), FUR * .6, 0.), .03);
      s = U(s, ear, .1);
      vec3 n = p - vec3(0., -.17, .98);
      float d = cyl(rx(n, 1.5708), .17, .33, .1); d = min(d, 1e3);
      vec3 nq = vec3(abs(n.x) - .12, n.y, n.z);
      vec3 nc = mix(hex(0xee8a99), hex(0x9c3e50), smoothstep(1.1, .8, length(nq.xy / vec2(.055, .095))) * step(.1, n.z));
      return U(s, S(d, nc, FUR * .6, 0.), .06);`,
  }),
  animal("lamb", {
    body: 0xfbf5ea, belly: 0xfffdf8, paw: 0xd9b49a, chin: 0xf0d2ba, eye: [0.4, -0.02], mouth: [0, -0.46], cheek: [0.6, -0.27], fur: 0.07, jaw: 0.9,
    skull: `
      S s = S(ell(p - vec3(0., -.08, .12), vec3(.84, .86, .84)), CHIN, FUR * .55, 0.);
      vec3 e = rz(q - vec3(.86, .1, .0), -.32);
      S ear = S(ell(e - vec3(.36, 0., 0.), vec3(.46, .2, .13)), CHIN, FUR * .6, 0.);
      ear = U(ear, S(ell(e - vec3(.38, -.01, .1), vec3(.32, .11, .06)), hex(0xeb9d98), FUR * .5, 0.), .03);
      s = U(s, ear, .06);
      // A wig of woolly puffs
      float w = ell(p - vec3(0., .2, -.24), vec3(1.0, .92, .78));
      w = smin(w, length(p - vec3(0., .88, .28)) - .33, .06);
      w = smin(w, length(q - vec3(.42, .82, .22)) - .31, .06);
      w = smin(w, length(q - vec3(.76, .55, .14)) - .3, .06);
      w = smin(w, length(q - vec3(.2, 1.06, -.05)) - .32, .06);
      w = smin(w, length(q - vec3(.66, .88, -.1)) - .3, .06);
      w = smin(w, length(q - vec3(.95, .42, -.2)) - .3, .06);
      w = smin(w, length(q - vec3(.98, -.2, -.25)) - .28, .06);
      w = smin(w, length(q - vec3(.82, -.55, -.22)) - .3, .06);
      vec3 wc = mix(hex(0xd8c8b8), MAINC, smoothstep(-.02, .12, sin(p.x * 9.) * sin(p.y * 9. + 1.) * .1 + .06));
      s = N(s, F(w, MAINC));
      return U(s, S(ell(p - vec3(0., -.36, .78), vec3(.36, .27, .28)), hex(0xf8e2d0), FUR * .5, 0.), .1);`,
    extra: `s = H(ell(p - vec3(0., -.22, 1.03), vec3(.11, .075, .07)), hex(0xc9697a), .35);`,
  }),
  animal("elephant", {
    body: 0x8fa9cc, belly: 0xc6d6ea, paw: 0x7e98be, chin: 0x8fa9cc, eye: [0.47, 0.12], mouth: [-0.02, -0.6], fur: 0.05, blush: 0xe98fa8, cheek: [0.72, -0.2], jaw: 0.95, trunk: true,
    skull: `
      S s = F(ell(p, vec3(1.0, .98, .9)), MAINC);
      s = U(s, F(ell(q - vec3(.4, -.34, .28), vec3(.54, .46, .5)), MAINC), .25);
      vec3 e = ry(q - vec3(1.22, .12, -.22), .25);
      S ear = F(smin(ell(e, vec3(.68, .78, .13)), ell(e - vec3(-.05, -.42, 0.), vec3(.46, .5, .12)), .1), MAINC);
      ear = U(ear, S(smin(ell(e - vec3(.02, 0., .1), vec3(.5, .58, .07)), ell(e - vec3(-.05, -.4, .09), vec3(.32, .36, .06)), .1), hex(0xeaa3b4), FUR * .6, 0.), .04);
      s = U(s, ear, .06);
      s = U(s, F(cap2(q, vec3(.06, .9, .1), vec3(.12, 1.16, .16), .07, .03), hex(0x6f88ad)), .06);
      return s;`,
    extra: "",
  }),
  animal("cow", {
    body: 0xfdf8f0, belly: 0xfffdf8, paw: 0x5e4338, chin: 0xf2b3a8, eye: [0.46, 0.12], mouth: [0, -0.56], cheek: [0.82, -0.18], jaw: 1.1,
    bodyColor: "return mix(MAINC, hex(0x5e4338), clamp(blob(p.xy, vec2(-.75, -1.35), vec2(.42, .36)) + blob(p.xy, vec2(.85, -1.75), vec2(.3, .34)), 0., 1.));",
   
    skull: `
      float pt = 1. - smoothstep(.95, 1.05, length((p.xy - vec2(.58, .3)) / vec2(.46, .56)) + .1 * sin(p.y * 7.));
      pt = max(pt, 1. - smoothstep(.95, 1.05, length((p.xy - vec2(-.62, .2)) / vec2(.36, .44)) + .1 * sin(p.x * 8.)));
      vec3 c = mix(MAINC, hex(0x5e4338), pt);
      S s = F(ell(p, vec3(1.02, .98, .9)), c);
      s = U(s, F(ell(q - vec3(.4, -.3, .3), vec3(.54, .46, .5)), c), .25);
      vec3 e = rz(q - vec3(.88, .5, -.02), .12);
      S ear = F(ell(e - vec3(.38, 0., 0.), vec3(.5, .25, .14)), hex(0x5e4338));
      ear = U(ear, S(ell(e - vec3(.4, -.01, .11), vec3(.34, .14, .06)), hex(0xf2a7a0), FUR * .5, 0.), .03);
      s = U(s, ear, .08);
      s = U(s, F(ell(p - vec3(0., .92, .3), vec3(.3, .2, .22)), hex(0x5e4338)), .1);
      vec3 n = q - vec3(.2, -.24, 1.13);
      vec3 mc = mix(CHIN, hex(0xa65a5c), smoothstep(1.15, .8, length(n.xy / vec2(.07, .05))));
      return U(s, S(ell(p - vec3(0., -.38, .72), vec3(.62, .38, .42)), mc, FUR * .6, 0.), .08);`,
    extra: `
      float d = cap2(q, vec3(.46, .88, .02), vec3(.6, 1.2, .06), .14, .07);
      s = H(d, mix(hex(0xe9cfa6), hex(0xb98c62), smoothstep(1.05, 1.3, p.y)), .25);`,
  }),
  animal("duck", {
    body: 0xf7c93f, belly: 0xffe78f, paw: 0xf2b92e, chin: 0xf08a2c, eye: [0.45, 0.13], mouth: [0, -0.3], nose: [0, -0.3], cheek: [0.74, -0.18], blush: 0xf59a55, bill: true, mouthSize: 1,
    skull: `
      S s = F(ell(p, vec3(1.04, .97, .92)), MAINC);
      s = U(s, F(ell(q - vec3(.42, -.3, .28), vec3(.58, .48, .5)), MAINC), .25);
      s = U(s, F(cap2(p, vec3(0., .88, 0.), vec3(.12, 1.28, .02), .14, .06), MAINC), .1);
      s = U(s, F(cap2(p, vec3(-.06, .88, 0.), vec3(-.16, 1.16, .04), .12, .05), MAINC), .1);
      return s;`,
    extra: "",
  }),
  // ---- Bedroom ----
  // Bed pieces share an origin: the middle of the mattress top
  {
    name: "beds", w: 720, h: 667, cols: 2, tilt: 0.16,
    cells: [0, 1, 2].flatMap(c => [{ box: [0, 0.6, 2.7, 2.5], part: c * 2 }, { box: [0, 0.6, 2.7, 2.5], part: c * 2 + 1 }]),
    code: `
vec3 paint() { int c = uPart / 2; return c == 0 ? hex(0x6fb8b0) : c == 1 ? hex(0xe88f7d) : hex(0x9f8fd0); }
S fur(vec3 p) {
  if (uPart % 2 == 1) return NONE;
  vec3 q = p - vec3(0., .85, .05);
  // Plump in the middle, with corners that stick out
  vec2 u = q.xy / vec2(1.78, .92);
  float puff = .62 * sqrt(max((1. - u.x * u.x) * (1. - u.y * u.y), 0.)) + .03;
  float ex = 1.72 - .13 * (1. - u.y * u.y), ey = .9 - .1 * (1. - u.x * u.x);
  float d = smax(smax(abs(q.x) - ex, abs(q.y) - ey, .1), abs(q.z) - puff, .1);
  S s = S(d * .6, hex(0xfbf3ea), .03, 0.);
  float m = box(p - vec3(0., -.55, .1), vec3(2.05, .55, .5), .2);
  return N(s, S(m, hex(0xf3e6da), .025, 0.));
}
S hard(vec3 p) {
  vec3 c = paint(); S s; vec3 q = mx(p);
  bool front = uPart % 2 == 1;
  float top = front ? -.42 + .2 * cos(p.x * .75) : 1.75 + .62 * cos(p.x * .72);
  vec3 b = p - vec3(0., 0., front ? .9 : -.42);
  float d = smax(max(abs(b.x) - 2.18, -(p.y + 1.35)), p.y - top, .12);
  float in2 = smax(max(abs(b.x) - 1.88, -(p.y + 1.12)), p.y - top + .27, .12);
  float body = smax(d, abs(b.z) - .11, .08);
  body = smax(body, -max(in2, .055 - b.z), .05);
  s = S(body * .85, in2 < 0. ? mix(c, vec3(1.), .14) : c, 0., .35);
  if (front) {
    // A little heart on the footboard
    vec2 h = vec2(abs(p.x), p.y + 1.0) * 3.4;
    float hd = h.x + h.y > 1. ? length(h - vec2(.25, .75)) - .3535 : sqrt(min(dot(h - vec2(0., 1.), h - vec2(0., 1.)), dot(h - .5 * max(h.x + h.y, 0.), h - .5 * max(h.x + h.y, 0.)))) * sign(h.x - h.y);
    s = N(s, S(smax(hd / 3.4, abs(b.z - .06) - .07, .05), hex(0xfbeede), 0., .4));
  }
  float pt = front ? -.12 : 1.92;
  vec3 k = q - vec3(2.24, 0., front ? .9 : -.42);
  float post = max(length(k.xz) - .17, max(p.y - pt, -p.y - 1.62));
  post = smin(post, length(k - vec3(0., pt + .16, 0.)) - .25, .07);
  post = smin(post, length((k - vec3(0., -1.52, 0.)) / vec3(1., .7, 1.)) * .8 - .17, .05);
  return N(s, S(post * .9, mix(c, vec3(1.), .1), 0., .5));
}`,
  },
  {
    // The quilt: its top hem sits at y = 0
    name: "quilts", w: 680, h: 400, cols: 2, tilt: 0.2,
    cells: [0, 1, 2, 3].map(part => ({ box: [0, -0.82, 2.3, 1.353], part })),
    code: `
vec3 pat(vec2 p) {
  vec2 id = floor(p / .52 + .5), f = p - id * .52;
  if (uPart == 0) { // stars at bedtime
    float a = atan(f.x, f.y), r = length(f) * (1. + .32 * cos(a * 5. + 3.14159));
    return mix(hex(0x4f66a8), hex(0xffdf8a), smoothstep(.15, .13, r));
  }
  if (uPart == 1) return mix(hex(0xf7a8a0), hex(0xfff3e6), smoothstep(.13, .11, length(f)));                       // polka dots
  if (uPart == 2) return mod(id.x + id.y, 2.) < .5 ? hex(0x7cc3a2) : (mod(id.x, 2.) < .5 ? hex(0xd7efd8) : hex(0xf6dc8c)); // patchwork
  vec3 c = mod(id.y, 3.) < .5 ? hex(0xb7a1e0) : mod(id.y, 3.) < 1.5 ? hex(0xf3c3dc) : hex(0x9cc4ec);                 // stripes
  return c;
}
S fur(vec3 p) {
  vec3 q = p - vec3(0., -.95, 0.);
  // Quilted squares puff up between the seams, over the mound of a sleeping toy
  vec2 g = abs(sin(p.xy * 3.14159 / .52 + 1.5708));
  float puff = .075 * sqrt(g.x * g.y + .02);
  float mound = .55 * exp(-dot(p.xy - vec2(0., -.75), (p.xy - vec2(0., -.75)) * vec2(.55, .8)));
  float w = 2.02 + .05 * sin(p.y * 6.) - .1 * smoothstep(-.5, 0., p.y);
  float d = box(q, vec3(w, .95, .16), .15) ;
  d = max(box(q, vec3(w, .95, .16 + mound + puff), .15), -1e3);
  S s = S(d * .72, p.y > -.12 ? hex(0xfff6ea) : pat(p.xy), .028, 0.);
  // The turned-down hem
  float hm = .52 * exp(-p.x * p.x * .55) + .06;
  float h = length(vec2(max(abs(p.y + .08) - .06, 0.), max(abs(p.z - .12 - hm * .9) - .1, 0.))) - .11 - .012 * sin(p.x * 22.);
  h = smax(h, abs(p.x) - w - .03, .1);
  return U(s, S(h * .75, hex(0xfff6ea), .028, 0.), .02);
}
S hard(vec3 p) { return NONE; }`,
  },
  {
    name: "sky", w: 420, h: 420, cols: 4, tilt: 0.05,
    cells: [0, 1, 2, 3].map(part => ({ box: [0, 0.05, 1.75, 1.75], part })),
    code: `
float gs;
S fur(vec3 p) {
  vec3 q = mx(p); S s;
  if (uPart == 0) { // moon, with a nightcap
    vec3 c = hex(0xf6e3ae);
    c = mix(c, hex(0xe4c98a), .8 * clamp(blob(p.xy, vec2(-.62, .38), vec2(.2, .17)) + blob(p.xy, vec2(.66, -.55), vec2(.17, .15)) + blob(p.xy, vec2(-.4, -.75), vec2(.13, .1)), 0., 1.));
    c = mix(c, hex(0xf3a184), .6 * blob(q.xy, vec2(.6, -.2), vec2(.2, .14)));
    s = S(ell(p, vec3(1.1, 1.08, .9)), c, .05, 0.); gs = s.d;
    vec3 k = rz(p - vec3(.12, .72, 0.), .2);
    float cn = cap2(k, vec3(0., .05, 0.), vec3(.38, .55, 0.), .72, .3);
    cn = smin(cn, cap2(k, vec3(.38, .55, 0.), vec3(1.0, .3, .1), .28, .12), .12);
    cn = smax(cn, -k.y - .05, .05);
    vec3 cc = sin(k.y * 13. + k.x * 4.) > 0. ? hex(0x6f7fc6) : hex(0x8e9ddb);
    s = N(s, S(cn, cc, .03, 0.));
    s = N(s, S(length(vec2(max(length(k.xz * vec2(1., 1.1)) - .74, -.0) + min(0., length(k.xz) - .74), k.y + .02)) - .14, hex(0xfff6ea), .06, 0.));
    s = N(s, S(length(k - vec3(1.06, .24, .12)) - .2, hex(0xfff6ea), .07, 0.));
    return s;
  }
  if (uPart == 1) { // sun
    vec3 c = mix(hex(0xffc93c), hex(0xf58a5a), .6 * blob(q.xy, vec2(.52, -.18), vec2(.18, .13)));
    s = S(ell(p, vec3(.95, .95, .8)), c, .06, 0.); gs = s.d;
    float a = atan(p.y, p.x), st = 6.28318 / 11.; a = mod(a + st * .5, st) - st * .5;
    vec3 k = vec3(length(p.xy) * vec2(cos(a), sin(a)), p.z);
    return N(s, S(cap2(k, vec3(.95, 0., -.1), vec3(1.4, 0., -.1), .24, .13), hex(0xff9f3a), .06, 0.));
  }
  if (uPart == 2) { // star
    float a = atan(p.x, p.y), st = 6.28318 / 5.; a = mod(a + st * .5, st) - st * .5;
    vec3 k = vec3(length(p.xy) * vec2(cos(a), sin(a)), p.z);
    float d = smin(cap2(k, vec3(0.), vec3(1.15, 0., 0.), .62, .2), length(p) - .7, .1);
    d = smax(d, abs(p.z) - .42, .3);
    vec3 c = mix(hex(0xffd95e), hex(0xf58a6a), .6 * blob(q.xy, vec2(.42, -.12), vec2(.15, .1)));
    s = S(d, c, .06, 0.); gs = d; return s;
  }
  // cloud
  float d = length(p - vec3(-.1, .1, 0.)) - .72;
  d = smin(d, length(p - vec3(.62, -.12, 0.)) - .5, .12); d = smin(d, length(p - vec3(-.8, -.14, 0.)) - .48, .12);
  d = smin(d, length(p - vec3(.35, .32, -.05)) - .5, .12); d = smin(d, cap(p, vec3(-.8, -.3, 0.), vec3(.65, -.3, 0.), .34), .12);
  vec3 c = mix(hex(0xe9eefb), hex(0xf4a7ae), .5 * blob(q.xy, vec2(.45, -.14), vec2(.15, .1)));
  s = S(d, c, .07, 0.); gs = d; return s;
}
S hard(vec3 p) {
  if (p.z < 0.) return NONE;
  vec3 q = mx(p); float e, m;
  if (uPart == 1) { e = arc(q.xy, vec2(.32, .1), .13, -.17); m = arc(p.xy, vec2(0., -.2), .2, .16); }
  else if (uPart == 0) { e = arc(q.xy, vec2(.38, .02), .17, .14); m = arc(p.xy, vec2(0., -.34), .13, .1); }
  else { e = arc(q.xy, vec2(.25, .04), .1, .1); m = arc(p.xy, vec2(0., -.15), .08, .06); }
  return S(length(vec2(min(e, m), gs - .03)) - .032, hex(0x4a2a22), 0., .15);
}`,
  },
  {
    // Window, seen straight on. The glass is left empty so the game can paint the sky behind it
    name: "window", w: 760, h: 760, cols: 1, tilt: 0.0,
    cells: [{ box: [0, 0, 2.5, 2.5] }],
    code: `
float arch(vec2 p, float w, float h, float b) { return p.y > h ? length(p - vec2(0., h)) - w : max(abs(p.x) - w, -b - p.y); }
S fur(vec3 p) {
  vec3 q = mx(p);
  // Curtains, gathered at the sides
  float tie = exp(-pow((p.y + .55) * 1.7, 2.));
  float mid = 1.72 + .2 * tie, w = .46 - .25 * tie + .1 * smoothstep(-.8, -2., p.y);
  float f = .07 * sin((q.x - mid) / w * 11.);
  float d = smax(smax(abs(q.x - mid) - w, abs(p.y + .02) - 1.98, .1), abs(p.z - .42 - f) - .09, .1);
  S s = S(d * .55, mix(hex(0xe99a8c), hex(0xf8c4b2), .5 + .5 * sin(p.y * 3.)*0.), .022, 0.);
  s = N(s, S(smax(abs(q.x - mid) - w - .06, length(vec2(p.y + .55, max(abs(p.z - .42) - .1, 0.))) - .1, .05), hex(0xfbe3b8), .022, 0.));
  return s;
}
S hard(vec3 p) {
  vec2 a = p.xy;
  float o = arch(a, 1.42, .15, 1.62), i = arch(a, 1.2, .15, 1.4);
  vec3 c = hex(0xfdf3e4);
  float fr = smax(smax(o, -i, .05), abs(p.z) - .16, .06);
  float bar = max(abs(p.y + .62) - .05, i); // one low bar, so nothing crosses the moon's face
  fr = smin(fr, smax(bar, abs(p.z) - .07, .04), .04);
  fr = min(fr, box(p - vec3(0., -1.7, .02), vec3(1.6, .12, .24), .06));
  S s = S(fr * .9, c, 0., .25);
  float rod = cap(p, vec3(-2.2, 2.02, .42), vec3(2.2, 2.02, .42), .06);
  rod = min(rod, length(mx(p) - vec3(2.28, 2.02, .42)) - .14);
  return N(s, S(rod, hex(0xb98a5a), 0., .5));
}`,
  },
  {
    name: "lamp", w: 420, h: 700, cols: 1, tilt: 0.12,
    cells: [{ box: [0, 0, 1.5, 2.5] }],
    code: `
S fur(vec3 p) {
  vec3 q = p - vec3(0., 1.45, 0.);
  float r = mix(.98, .6, clamp((q.y + .6) / 1.2, 0., 1.));
  float a = atan(q.x, q.z);
  float d = smax((length(q.xz) - r - .02 * cos(a * 26.)) * .8, abs(q.y) - .62, .06);
  return S(d, hex(0xffe2a6), .02, 0.);
}
S hard(vec3 p) {
  vec3 q = p - vec3(0., .3, 0.);
  float b = smin(ell(q - vec3(0., -.12, 0.), vec3(.44, .4, .44)), cap2(q, vec3(0., .1, 0.), vec3(0., .7, 0.), .13, .07), .12);
  b = smin(b, cyl(q - vec3(0., -.47, 0.), .05, .4, .04), .05);
  S s = S(b, hex(0x86b9d8), 0., .6);
  vec3 w = hex(0xd9a56e) * (.9 + .16 * sin(p.y * 26. + sin(p.x * 3.) * 2.) * .5);
  float t = box(p - vec3(0., -.3, 0.), vec3(1.2, .1, .7), .08);
  t = min(t, box(p - vec3(0., -1.12, -.02), vec3(1.04, .76, .58), .1));
  t = min(t, cap2(mx(p), vec3(.82, -1.8, .3), vec3(.9, -2.3, .34), .13, .08));
  s = N(s, S(t, w, 0., .25));
  s = N(s, S(box(p - vec3(0., -1.1, .56), vec3(.84, .5, .06), .05), hex(0xe9bd88), 0., .25));
  return N(s, S(length(p - vec3(0., -1.1, .7)) - .11, hex(0xfdf3e4), 0., .7));
}`,
  },
  {
    name: "rug", w: 1000, h: 400, cols: 1, tilt: 0.95,
    cells: [{ box: [0, 0, 3.3, 1.32] }],
    code: `
S fur(vec3 p) {
  float r = length(p.xz * vec2(1., 1.0)), a = atan(p.x, p.z);
  float e = 1.0 + 0.0 * a;
  float k = length(vec2(p.x / 3.05, p.z / 1.42));
  float sc = k + .018 * cos(a * 22.);
  vec3 c = sc > .86 ? hex(0xf3b7a6) : sc > .62 ? hex(0xfbeedd) : sc > .4 ? hex(0x8ec6bf) : hex(0xfbeedd);
  float d = max((sc - .97) * 1.35, abs(p.y) - .06);
  return S(d, c, .13, 0.);
}
S hard(vec3 p) { return NONE; }`,
  },
  {
    name: "toys", w: 360, h: 360, cols: 2, tilt: 0.2,
    cells: [{ box: [0, 0, 1.25, 1.25], part: 0 }, { box: [0, 0, 1.25, 1.25], part: 1 }],
    code: `
S fur(vec3 p) {
  if (uPart == 1) return NONE;
  vec3 q = rz(rx(p, .45), .4); float a = atan(q.x, q.z) / 6.28318 * 6.; float i = mod(floor(a + 6.), 3.);
  vec3 c = abs(q.y) > .93 ? hex(0xfdf3e4) : i < .5 ? hex(0xf08a7c) : i < 1.5 ? hex(0xfbeedd) : hex(0x6db7c9);
  return S(length(p) - 1.03, c, .045, 0.);
}
S blockAt(vec3 p, vec3 c, int k) {
  float d = box(p, vec3(.46), .09);
  float rim = max(abs(p.x), abs(p.y));
  vec3 col = c;
  if (p.z > .3) {
    float m = k == 0 ? length(p.xy) - .2 : k == 1 ? max(abs(p.x) + p.y * .6, -p.y) - .2 : max(abs(p.x), abs(p.y)) - .17;
    if (rim < .34) col = mix(c, vec3(1.), .55);
    if (m < 0.) col = c * .75;
  }
  return S(d, col, 0., .25);
}
S hard(vec3 p) {
  if (uPart == 0) return NONE;
  S s = blockAt(ry(p - vec3(-.52, -.55, 0.), .22), hex(0xe88f7d), 0);
  s = N(s, blockAt(ry(p - vec3(.52, -.55, .05), -.25), hex(0x6fb8b0), 1));
  return N(s, blockAt(rz(ry(p - vec3(-.02, .42, 0.), .1), -.06), hex(0xf2c55c), 2));
}`,
  },
];
