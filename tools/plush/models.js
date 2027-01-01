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
#define BILLR ${o.billR || "vec3(.4, .1, .46)"}
#define BILLC ${c3(o.billC || 0xf07c1c)}
${o.torso ? "#define TORSO" : ""}
${o.trunk ? "#define TRUNK" : ""}
${o.bill ? "#define BILL" : ""}
vec3 BODYC(vec3 p) { ${o.bodyColor || "return MAINC;"} }
S F(float d, vec3 c) { return S(d, c, FUR, 0.); }
S H(float d, vec3 c, float g) { return S(d, c, 0., g); }
S skull(vec3 p) { vec3 q = mx(p); ${o.skull} }
S extra(vec3 p, float hd) { vec3 q = mx(p); S s = NONE; ${o.extra || ""} return s; }
${o.torso ? `S figure(vec3 p) { vec3 q = mx(p); ${o.torso} }` : ""}
`;
  return { name, animal: true, code, cells: CELLS, cols: 4, w: 560, h: 560, eye: o.eye, mouth: o.nose || o.mouth, box: o.box };
}


const SLEEPERS = [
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
];

const BEDROOM = [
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

// ---- The rest of the zoo ----
// Horses, unicorns and zebras are the same toy in different coats
const horse = (name, o) => animal(name, {
  mouth: [0, -0.62], nose: [0, -0.62], eye: [0.47, 0.2], cheek: [0.74, -0.1], jaw: 1.05, ...o,
  skull: `
    vec3 c = ${o.coat || "MAINC"};
    S s = F(ell(p, vec3(.92, .98, .86)), c);
    s = U(s, F(ell(q - vec3(.34, -.2, .3), vec3(.5, .5, .5)), c), .25);
    vec3 e = rz(q - vec3(.5, .8, -.05), -.16);
    S ear = F(tri(e, .24, .62, .13), c);
    ear = U(ear, S(tri(e - vec3(0., .04, .11), .13, .42, .05), hex(0xf0a9a4), FUR * .5, 0.), .03);
    s = U(s, ear, .1);
    // Forelock, and a mane down one side
    float m = ell(rz(p - vec3(.1, .86, .5), .5), vec3(.36, .24, .3));
    m = smin(m, ell(rz(p - vec3(-.12, .72, .72), -.5), vec3(.2, .34, .18)), .08);
    m = smin(m, ell(p - vec3(.0, 1.0, .1), vec3(.3, .28, .4)), .1);
    for (int i = 0; i < 4; i++) { float k = float(i); m = smin(m, ell(p - vec3(.86 + .1 * sin(k * 2.), .5 - .42 * k, -.22), vec3(.32, .34, .3)), .06); }
    s = U(s, S(m, ${o.mane}, FUR * 1.5, 0.), .03);
    vec3 n = q - vec3(.2, -.32, 1.12);
    vec3 mc = mix(CHIN, CHIN * .35, smoothstep(1.15, .8, length(n.xy / vec2(.06, .075))));
    return U(s, S(ell(p - vec3(0., -.46, .7), vec3(.52, .42, .44)), mc, FUR * .6, 0.), .12);`,
});

const WILD = [
  animal("frog", {
    body: 0x6fbf4a, belly: 0xe6f2b4, paw: 0x5aa83c, eye: [0.56, 0.74], mouth: [0, -0.22], nose: [0, -0.22], fur: 0.045, eyeR: 0.24, mouthSize: 1.5, jaw: 1.25, cheek: [0.8, -0.1], blush: 0xf59a8a, chin: 0xe6f2b4,
    skull: `
      S s = F(ell(p - vec3(0., -.08, 0.), vec3(1.16, .82, .9)), mix(MAINC, hex(0xe6f2b4), smoothstep(-.32, -.5, p.y) * step(0., p.z)));
      s = U(s, F(length(q - vec3(.56, .66, .28)) - .4, MAINC), .12);
      return s;`,
    extra: `s = H(ell(q - vec3(.1, .08, .88), vec3(.035, .025, .04)), hex(0x3c7a2a), .2);`,
  }),
  animal("lion", {
    body: 0xe9b04e, belly: 0xfbe6b8, paw: 0xd99a3c, chin: 0xfff0d2, eye: [0.4, 0.1], mouth: [0, -0.4], cheek: [0.64, -0.22],
    skull: `
      S s = F(ell(p, vec3(.98, .92, .9)), MAINC);
      float a = atan(p.x, p.y), st = 6.28318 / 13.; a = mod(a + st * .5, st) - st * .5;
      vec2 k = length(p.xy) * vec2(sin(a), cos(a));
      float m = ell(vec3(k.x, k.y - 1.08, p.z + .22), vec3(.34, .46, .4));
      m = smin(m, ell(p - vec3(0., 0., -.35), vec3(1.2, 1.2, .5)), .1);
      s = U(s, S(m, mix(hex(0x9c5222), hex(0xc06a2a), smoothstep(1., 1.5, length(p.xy))), FUR * 1.5, 0.), .04);
      vec3 e = q - vec3(.78, .84, .16);
      S ear = F(ell(e, vec3(.28, .28, .16)), MAINC);
      ear = U(ear, S(ell(e - vec3(0., -.02, .12), vec3(.16, .17, .08)), hex(0xf3c9a0), FUR * .6, 0.), .03);
      s = N(s, ear);
      return U(s, S(ell(q - vec3(.17, -.33, .74), vec3(.29, .23, .28)), CHIN, FUR * .7, 0.), .08);`,
    extra: `s = H(ell(p - vec3(0., -.16, 1.02), vec3(.16, .1, .09)), hex(0x6b3226), .45);`,
  }),
  animal("tiger", {
    body: 0xee8a34, belly: 0xfff4e4, paw: 0xfff4e4, chin: 0xfff8ee, eye: [0.45, 0.04], mouth: [0, -0.42],
    bodyColor: "return mix(MAINC, hex(0x3a2620), smoothstep(.45, .7, sin(p.y * 9.5 + abs(p.x) * 2.)) * smoothstep(.4, .65, abs(p.x)));",
    skull: `
      vec3 c = MAINC;
      float st = smoothstep(.06, .03, abs(p.y - .62 - q.x * .25)) * smoothstep(.4, .3, q.x) + smoothstep(.06, .03, abs(p.y - .8 - q.x * .2)) * smoothstep(.34, .24, q.x) + smoothstep(.05, .03, abs(p.x)) * smoothstep(.38, .46, p.y);
      st += (smoothstep(.06, .035, abs(p.y - .22 - (q.x - .8) * .35)) + smoothstep(.06, .035, abs(p.y + .02 - (q.x - .8) * .2)) + smoothstep(.06, .035, abs(p.y + .34 + (q.x - .8) * .1))) * smoothstep(.78, .88, q.x);
      c = mix(c, hex(0x3a2620), clamp(st, 0., 1.) * step(-.3, p.z));
      c = mix(c, CHIN, blob(q.xy, vec2(.44, .3), vec2(.2, .1)) * step(0., p.z));
      S s = F(ell(p, vec3(1.08, .94, .9)), c);
      s = U(s, F(ell(q - vec3(.5, -.3, .28), vec3(.58, .48, .5)), c), .25);
      vec3 e = q - vec3(.76, .76, -.05);
      S ear = F(ell(e, vec3(.33, .33, .18)), MAINC);
      ear = U(ear, S(ell(e - vec3(-.01, -.03, .14), vec3(.19, .19, .08)), hex(0xfbe3d0), FUR * .6, 0.), .03);
      s = U(s, ear, .1);
      return U(s, S(ell(q - vec3(.18, -.34, .73), vec3(.3, .23, .28)), CHIN, FUR * .7, 0.), .08);`,
    extra: `s = H(ell(p - vec3(0., -.18, 1.01), vec3(.14, .095, .09)), hex(0xe07f88), .4);`,
  }),
  animal("monkey", {
    body: 0x7a4b30, belly: 0xeec39a, paw: 0xeec39a, chin: 0xf0c8a2, eye: [0.34, 0.1], mouth: [0, -0.46], cheek: [0.56, -0.2], mouthSize: 1.15,
    skull: `
      vec3 c = mix(MAINC, CHIN, smoothstep(1.06, .98, min(length((q.xy - vec2(.32, .14)) / vec2(.4, .42)), length((p.xy - vec2(0., -.36)) / vec2(.76, .48)))) * step(0., p.z));
      S s = F(ell(p, vec3(1.0, .96, .9)), c);
      vec3 e = q - vec3(1.12, .06, -.1);
      S ear = F(ell(e, vec3(.4, .42, .17)), MAINC);
      ear = U(ear, S(ell(e - vec3(.02, 0., .13), vec3(.25, .27, .08)), CHIN, FUR * .6, 0.), .03);
      s = U(s, ear, .08);
      s = U(s, F(cap2(p, vec3(0., .85, .1), vec3(.1, 1.22, .16), .16, .06), MAINC), .1);
      return U(s, S(ell(p - vec3(0., -.36, .62), vec3(.6, .4, .4)), CHIN, FUR * .6, 0.), .1);`,
    extra: `s = H(ell(q - vec3(.07, -.2, .99), vec3(.04, .03, .04)), hex(0x6b3a28), .2);`,
  }),
  animal("koala", {
    body: 0x9aa3b2, belly: 0xf1f2f5, paw: 0x868fa0, eye: [0.46, 0.08], mouth: [0, -0.56], nose: [0, -0.56], cheek: [0.72, -0.24], chin: 0xc9ced8,
    skull: `
      S s = F(ell(p, vec3(1.04, .94, .9)), MAINC);
      s = U(s, F(ell(q - vec3(.45, -.32, .28), vec3(.55, .46, .5)), MAINC), .25);
      vec3 e = q - vec3(1.08, .56, -.1);
      float d = ell(e, vec3(.52, .5, .22));
      S ear = S(d, MAINC, FUR * 1.8, 0.);
      ear = U(ear, S(ell(e - vec3(-.02, -.04, .17), vec3(.32, .3, .1)), hex(0xf6eef0), FUR * 1.5, 0.), .04);
      return U(s, ear, .08);`,
    extra: `s = H(ell(p - vec3(0., -.14, .95), vec3(.19, .28, .16)), hex(0x2d2a33), .5);`,
  }),
  animal("giraffe", {
    body: 0xf2c25a, belly: 0xfbe9bd, paw: 0x9a6236, chin: 0xfbe6c2, eye: [0.46, 0.18], mouth: [0, -0.56], nose: [0, -0.56], cheek: [0.74, -0.12], box: [0, -0.95, 3.15, 3.15],
    bodyColor: `vec3 g = p * 2.1; vec3 i = floor(g), f = fract(g); float a = 9., b = 9.;
      for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) { vec3 o3 = vec3(x, y, z), h = o3 + .2 + .6 * vec3(h31(i + o3), h31(i + o3 + 9.), h31(i + o3 + 23.)) - f; float d = dot(h, h); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      return mix(MAINC, hex(0xa8672f), smoothstep(.1, .16, sqrt(b) - sqrt(a)));`,
    skull: `
      vec3 c = mix(MAINC, hex(0xa8672f), clamp(blob(q.xy, vec2(.72, .5), vec2(.2, .18)) + blob(p.xy, vec2(0., .62), vec2(.18, .15)) + blob(q.xy, vec2(.9, -.02), vec2(.13, .17)), 0., 1.));
      S s = F(ell(p, vec3(.94, .96, .86)), c);
      s = U(s, F(ell(q - vec3(.36, -.24, .3), vec3(.5, .48, .48)), c), .25);
      vec3 e = rz(q - vec3(.82, .5, -.05), -.25);
      S ear = F(ell(e - vec3(.36, 0., 0.), vec3(.46, .2, .12)), MAINC);
      ear = U(ear, S(ell(e - vec3(.38, 0., .1), vec3(.3, .11, .05)), hex(0xf2b59a), FUR * .5, 0.), .03);
      s = U(s, ear, .08);
      s = U(s, F(cap2(q, vec3(.3, .8, .05), vec3(.36, 1.3, .05), .1, .085), MAINC), .06);
      s = U(s, F(length(q - vec3(.37, 1.38, .05)) - .15, hex(0x8a5228)), .03);
      vec3 n = q - vec3(.17, -.32, 1.08);
      vec3 mc = mix(CHIN, hex(0xa87848), smoothstep(1.15, .8, length(n.xy / vec2(.06, .05))));
      return U(s, S(ell(p - vec3(0., -.42, .68), vec3(.52, .38, .42)), mc, FUR * .6, 0.), .1);`,
    torso: `
      S s = F(cap2(p, vec3(0., -.7, -.1), vec3(0., -2.3, -.1), .42, .6), BODYC(p));
      s = U(s, F(ell(p - vec3(0., -2.75, -.05), vec3(.98, .92, .76)), BODYC(p)), .3);
      s = U(s, F(cap2(q, vec3(.74, -2.4, .1), vec3(1.0, -3.05, .42), .22, .24), BODYC(p)), .1);
      s = U(s, S(ell(q - vec3(1.02, -3.1, .48), vec3(.26, .24, .26)), PAW, FUR, 0.), .05);
      return U(s, S(ell(q - vec3(.6, -3.5, .5), vec3(.36, .36, .45)), PAW, FUR, 0.), .06);`,
  }),
  horse("horse", { body: 0x9c6239, belly: 0xe6c39c, paw: 0x4c3024, chin: 0xdcb48e, mane: "hex(0x3f2820)", coat: "mix(MAINC, hex(0xfff6ea), smoothstep(1.1, .9, length((p.xy - vec2(0., .22)) / vec2(.17, .42))) * step(0., p.z))" }),
  horse("unicorn", {
    body: 0xfdf8fb, belly: 0xffffff, paw: 0xf3b6d4, chin: 0xfbdbe6, blush: 0xf79ab8, mane: "mix(mix(hex(0xf38fbd), hex(0xb79af0), smoothstep(.9, .1, p.y)), hex(0x86c8f2), smoothstep(.1, -.7, p.y))",
    extra: `float t = clamp((p.y - .8) / .95, 0., 1.); s = H(cap2(p, vec3(0., .7, .78), vec3(0., 1.86, 1.0), .19, .025) - .014 * sin(p.y * 30. + p.x * 9.), hex(0xf6c545), .7);`,
  }),
  horse("zebra", {
    body: 0xfaf6f0, belly: 0xfffdf8, paw: 0x35302f, chin: 0x4a4342, mane: "hex(0x332e2e)", ink: 0x1d1716, mouthSize: 0.95,
    bodyColor: "return mix(MAINC, hex(0x332e2e), smoothstep(.1, .4, sin(p.y * 10. + abs(p.x) * 2.5)) * smoothstep(.35, .5, abs(p.x)));",
    coat: "mix(MAINC, hex(0x332e2e), clamp(smoothstep(.35, .6, sin(p.y * 12. - q.x * 5.)) * smoothstep(.62, .72, q.x) + smoothstep(.2, .5, sin(q.x * 22. + 1.6)) * smoothstep(.42, .52, p.y) * smoothstep(.5, .4, q.x), 0., 1.) * step(-.5, p.z))",
  }),
  animal("chicken", {
    body: 0xfdf6ea, belly: 0xffffff, paw: 0xf2a63a, eye: [0.42, 0.12], mouth: [0, -0.2], nose: [0, -0.2], bill: true, billR: "vec3(.2, .11, .34)", billC: 0xf5a623, cheek: [0.66, -0.16],
    skull: `
      S s = F(ell(p, vec3(.98, .98, .9)), MAINC);
      float c = smin(length((p - vec3(0., 1.02, .18)) / vec3(.6, 1., 1.)) * .8 - .24, length((p - vec3(0., 1.14, -.12)) / vec3(.6, 1., 1.)) * .8 - .26, .06);
      c = smin(c, length((p - vec3(0., 1.02, -.42)) / vec3(.6, 1., 1.)) * .8 - .2, .06);
      s = U(s, S(c, hex(0xe0423f), FUR * .5, 0.), .03);
      return U(s, S(ell(q - vec3(.1, -.52, .84), vec3(.11, .2, .1)), hex(0xe0423f), FUR * .4, 0.), .02);`,
  }),
  animal("owl", {
    body: 0x8c6444, belly: 0xf0d9b4, paw: 0xf0a63c, eye: [0.38, 0.08], mouth: [0, -0.2], nose: [0, -0.2], eyeR: 0.27, bill: true, billR: "vec3(.13, .13, .22)", billC: 0xf5a93a, cheek: [0.74, -0.36],
    bodyColor: "return mix(MAINC, hex(0x6d4a32), smoothstep(.3, .6, sin(p.y * 13.) * cos(p.x * 11.)));",
    skull: `
      float disc = smoothstep(1.04, .96, length((q.xy - vec2(.37, .04)) / vec2(.44, .48)));
      S s = F(ell(p, vec3(1.08, .96, .9)), mix(MAINC, hex(0xf7e6c8), disc * step(0., p.z)));
      return U(s, F(cap2(q, vec3(.6, .66, .05), vec3(.98, 1.2, .05), .28, .07), hex(0x6d4a32)), .12);`,
  }),
  animal("penguin", {
    body: 0x36415f, belly: 0xffffff, paw: 0xf5a030, eye: [0.38, 0.06], mouth: [0, -0.22], nose: [0, -0.22], bill: true, billR: "vec3(.2, .09, .3)", billC: 0xf5a030, cheek: [0.6, -0.2],
    skull: `
      float w = min(length((q.xy - vec2(.34, .06)) / vec2(.42, .5)), length((p.xy - vec2(0., -.42)) / vec2(.78, .5)));
      return F(ell(p, vec3(1.04, .98, .9)), mix(MAINC, hex(0xffffff), smoothstep(1.05, .97, w) * step(0., p.z)));`,
    torso: `
      S s = F(ell(p - vec3(0., -1.85, -.05), vec3(1.0, 1.1, .78)), mix(MAINC, BELLY, smoothstep(1.05, .97, length((p.xy - vec2(0., -1.95)) / vec2(.74, .95))) * step(0., p.z)));
      s = U(s, F(ell(rz(q - vec3(1.02, -1.7, .05), .42), vec3(.2, .66, .3)), MAINC), .06);
      return U(s, S(ell(q - vec3(.46, -2.88, .55), vec3(.4, .17, .46)), PAW, FUR * .6, 0.), .05);`,
  }),
  animal("turtle", {
    body: 0x8cc66a, belly: 0xf2e6a8, paw: 0x7ab558, chin: 0x8cc66a, eye: [0.42, 0.08], mouth: [0, -0.34], fur: 0.05, cheek: [0.66, -0.2], mouthSize: 1.2, box: [0, -0.95, 2.45, 2.45],
    skull: `return U(F(ell(p, vec3(.98, .9, .9)), MAINC), F(ell(q - vec3(.4, -.28, .28), vec3(.5, .44, .5)), MAINC), .25);`,
    torso: `
      // Shell peeking out behind, tummy in front
      vec3 u = p - vec3(0., -1.55, -.35); float a = atan(u.x, u.y); float ri = length(u.xy);
      float seg = min(abs(fract(a / 6.28318 * 9.) - .5), 1.);
      vec3 sc = mix(hex(0x6f8f3a), hex(0xa9793f), smoothstep(.06, .1, .5 - seg) * smoothstep(.98, .93, ri / 1.42));
      S s = S(ell(u, vec3(1.52, 1.46, .55)), ri > 1.36 ? hex(0xd9b566) : sc, FUR, 0.);
      s = U(s, F(ell(p - vec3(0., -1.65, .02), vec3(.86, 1.0, .6)), BELLY * (1. - .14 * smoothstep(.8, 1., sin(p.y * 11.)))), .06);
      s = U(s, S(ell(rz(q - vec3(1.12, -1.3, .32), .7), vec3(.3, .52, .22)), PAW, FUR, 0.), .06);
      return U(s, S(ell(q - vec3(.72, -2.62, .4), vec3(.4, .34, .4)), PAW, FUR, 0.), .06);`,
  }),
  animal("bee", {
    body: 0xf9c833, belly: 0xffe48a, paw: 0x3b2a26, chin: 0xf9c833, eye: [0.42, 0.06], mouth: [0, -0.32], cheek: [0.68, -0.2], mouthSize: 1.1, box: [0, -0.5, 2.4, 2.4],
    skull: `
      S s = F(ell(p, vec3(1.0, .92, .88)), MAINC);
      s = U(s, S(cap2(q, vec3(.3, .8, .1), vec3(.52, 1.32, .2), .055, .05), hex(0x3b2a26), FUR * .4, 0.), .04);
      return U(s, S(length(q - vec3(.54, 1.38, .22)) - .14, hex(0x3b2a26), FUR * .7, 0.), .03);`,
    torso: `
      vec3 u = p - vec3(0., -1.4, -.1);
      S s = F(ell(u, vec3(.82, .98, .74)), mix(MAINC, hex(0x3b2a26), smoothstep(-.12, .12, sin(p.y * 7.6 + 1.1))));
      s = U(s, S(cap2(p, vec3(0., -2.3, -.1), vec3(0., -2.62, -.1), .13, .02), hex(0x3b2a26), FUR * .4, 0.), .05);
      vec3 w = rz(q - vec3(1.22, -.82, -.4), -.5);
      s = N(s, S(ell(w, vec3(.78, .5, .1)), mix(hex(0xe3f1fb), hex(0xb9dcf3), smoothstep(.7, 1., length(w.xy / vec2(.78, .5)))), FUR * .6, 0.));
      vec3 v2_ = rz(q - vec3(1.02, -1.55, -.4), .35);
      s = N(s, S(ell(v2_, vec3(.55, .34, .1)), hex(0xd6eaf8), FUR * .6, 0.));
      return U(s, S(cap2(q, vec3(.66, -1.1, .3), vec3(.86, -1.4, .55), .11, .12), PAW, FUR * .6, 0.), .04);`,
  }),
  animal("butterfly", {
    body: 0x7a5a9e, belly: 0xa98acb, paw: 0x5f4585, chin: 0x7a5a9e, eye: [0.27, 0.05], mouth: [0, -0.22], eyeR: 0.15, mouthSize: 0.75, cheek: [0.42, -0.14], box: [0, -0.55, 2.35, 2.35],
    skull: `
      S s = F(ell(p, vec3(.66, .62, .6)), hex(0xf3d3b2));
      s = U(s, F(smax(ell(p - vec3(0., .03, -.06), vec3(.72, .68, .62)), -(p.y - .3 + .4 * p.z * 0.), .06), MAINC), .04);
      s = U(s, S(cap2(q, vec3(.18, .55, .1), vec3(.46, 1.12, .2), .045, .04), hex(0x5f4585), FUR * .4, 0.), .04);
      return U(s, S(length(q - vec3(.49, 1.18, .22)) - .12, hex(0xf58cb0), FUR * .6, 0.), .03);`,
    torso: `
      S s = F(cap2(p, vec3(0., -.7, 0.), vec3(0., -1.95, 0.), .34, .2), mix(MAINC, BELLY, smoothstep(-.2, .2, sin(p.y * 11.))));
      vec3 u = rz(q - vec3(1.22, -.05, -.25), .5), l = rz(q - vec3(.95, -1.35, -.25), -.55);
      float du = smin(ell(u, vec3(1.02, .74, .12)), ell(u - vec3(-.4, -.1, 0.), vec3(.6, .5, .12)), .1), dl = ell(l, vec3(.78, .58, .12));
      float ru = length(u.xy / vec2(1.02, .74)), rl = length(l.xy / vec2(.78, .58));
      vec3 cu = ru > .8 ? hex(0x5a55b8) : mix(hex(0xff9ec0), hex(0xf7689c), smoothstep(.2, .8, ru));
      cu = mix(cu, hex(0xffe08a), smoothstep(.2, .17, length(u.xy - vec2(.35, .08))) + smoothstep(.12, .1, length(u.xy - vec2(.0, .28))));
      vec3 cl = rl > .78 ? hex(0x5a55b8) : hex(0xffb765); cl = mix(cl, hex(0xfff3cf), smoothstep(.19, .16, length(l.xy - vec2(.18, -.04))));
      return N(s, N(S(du, cu, FUR * .7, 0.), S(dl, cl, FUR * .7, 0.)));`,
  }),
  animal("ant", {
    body: 0xb5533c, belly: 0xd9795c, paw: 0x7e3426, chin: 0xb5533c, eye: [0.42, 0.08], mouth: [0, -0.34], cheek: [0.66, -0.2], fur: 0.05, mouthSize: 1.15, box: [0, -0.8, 2.5, 2.5],
    skull: `
      S s = U(F(ell(p, vec3(1.0, .88, .88)), MAINC), F(ell(q - vec3(.4, -.25, .28), vec3(.5, .42, .5)), MAINC), .25);
      float a = smin(cap2(q, vec3(.32, .75, .1), vec3(.55, 1.2, .2), .06, .055), cap2(q, vec3(.55, 1.2, .2), vec3(.95, 1.32, .35), .055, .05), .04);
      s = U(s, S(a, PAW, FUR * .4, 0.), .04);
      return U(s, S(length(q - vec3(.98, 1.33, .36)) - .12, PAW, FUR * .6, 0.), .03);`,
    torso: `
      S s = F(ell(p - vec3(0., -1.15, 0.), vec3(.5, .46, .46)), MAINC);
      s = U(s, F(ell(p - vec3(0., -2.2, -.1), vec3(.86, .85, .74)), mix(MAINC, BELLY, .8 * blob(p.xy, vec2(0., -2.2), vec2(.5, .55)))), .08);
      float g = 1e3;
      for (int i = 0; i < 3; i++) { float k = float(i); vec3 a = vec3(.35, -1.1 - k * .3, .1), b = vec3(1.15 + .1 * k, -.95 - k * .55, .25), c = vec3(1.45, -1.45 - k * .62, .4); g = min(g, smin(cap2(q, a, b, .1, .085), cap2(q, b, c, .085, .1), .04)); }
      return U(s, S(g, PAW, FUR * .5, 0.), .04);`,
  }),
  animal("octopus", {
    body: 0xe4739a, belly: 0xf7b3c8, paw: 0xf7b3c8, chin: 0xe4739a, eye: [0.42, 0.02], mouth: [0, -0.34], cheek: [0.7, -0.22], blush: 0xffc0a0, mouthSize: 1.1, eyeR: 0.22, box: [0, -0.2, 2.32, 2.32],
    skull: `
      S s = F(ell(p - vec3(0., .34, -.05), vec3(1.16, 1.22, 1.0)), mix(MAINC, BELLY, clamp(blob(p.xy, vec2(-.5, 1.05), vec2(.17, .14)) + blob(p.xy, vec2(-.16, 1.25), vec2(.1, .08)) + blob(p.xy, vec2(.6, .95), vec2(.13, .11)), 0., 1.) * step(0., p.z)));
      return U(s, F(ell(p - vec3(0., -.35, 0.), vec3(1.0, .6, .86)), MAINC), .3);`,
    torso: `
      S s = NONE;
      for (int i = 0; i < 3; i++) { float k = float(i);
        vec3 a = vec3(.24 + k * .34, -.6, .45 - k * .25), b = vec3(.32 + k * .52, -1.3 + k * .2, .65 - k * .25), c = vec3(.5 + k * .62, -1.78 + k * .4, .75 - k * .25), e = c + vec3(.3, .22, .05);
        float d = smin(smin(cap2(q, a, b, .27, .23), cap2(q, b, c, .23, .19), .06), cap2(q, c, e, .19, .13), .05);
        s = N(s, F(d, mix(MAINC, BELLY, smoothstep(.12, .0, min(length(q - e) - .1, 1.))))); }
      return s;`,
  }),
  animal("fish", {
    body: 0xf58a3c, belly: 0xffd9a0, paw: 0xf58a3c, chin: 0xf58a3c, eye: [0.46, 0.14], mouth: [0, -0.3], cheek: [0.72, -0.16], eyeR: 0.23, mouthSize: 1.05, fur: 0.05, box: [0.32, 0.05, 2.12, 2.12],
    skull: `
      float st = smoothstep(.13, .09, abs(q.x - .92 - .12 * cos(p.y * 2.))) ;
      return F(ell(p, vec3(1.22, 1.04, .86)), mix(MAINC, hex(0xfffaf0), st));`,
    torso: `
      vec3 c = mix(hex(0xf06f28), hex(0xffb45c), .5 + .5 * sin(atan(p.y, p.x - 1.) * 14.));
      float t = min(ell(rz(p - vec3(1.68, .42, -.2), -.75), vec3(.56, .33, .13)), ell(rz(p - vec3(1.68, -.42, -.2), .75), vec3(.56, .33, .13)));
      S s = S(t, c, FUR, 0.);
      float dorsal = ell(p - vec3(.1, 1.1, -.1), vec3(.55, .42, .13));
      s = N(s, S(dorsal, mix(hex(0xf06f28), hex(0xffb45c), .5 + .5 * sin(p.x * 18.)), FUR, 0.));
      vec3 f = rz(p - vec3(-1.22, -.35, .25), .6); vec3 g = rz(p - vec3(.72, -.62, .8), -.5);
      s = N(s, S(ell(f, vec3(.42, .25, .11)), hex(0xffa64a), FUR, 0.));
      return N(s, S(ell(g, vec3(.34, .2, .1)), hex(0xffa64a), FUR, 0.));`,
  }),
  animal("whale", {
    body: 0x4f8fd0, belly: 0xeaf5ff, paw: 0x4f8fd0, chin: 0xeaf5ff, eye: [0.66, 0.0], mouth: [0, -0.24], cheek: [0.92, -0.2], eyeR: 0.17, mouthSize: 1.25, fur: 0.05, jaw: 1.1, box: [0.42, 0.3, 2.25, 2.25],
    skull: `
      vec3 b = BELLY * (1. - .16 * smoothstep(.75, 1., sin(p.x * 17.)));
      return F(ell(p, vec3(1.42, 1.02, .95)), mix(MAINC, b, smoothstep(-.36, -.46, p.y + .1 * p.x * p.x) * step(-.2, p.z)));`,
    torso: `
      float t = smin(cap2(p, vec3(1.0, .0, -.35), vec3(1.62, .62, -.35), .42, .17), min(ell(rz(p - vec3(1.42, 1.0, -.35), .5), vec3(.4, .2, .14)), ell(rz(p - vec3(2.0, .92, -.35), -.35), vec3(.36, .2, .14))), .1);
      S s = F(t, MAINC);
      return U(s, F(ell(rz(q - vec3(1.12, -.62, .45), .7), vec3(.2, .46, .16)), hex(0x3f7dbd)), .05);`,
    extra: `
      // A little fountain
      vec3 w = p - vec3(-.1, 1.0, 0.); w.x = abs(w.x);
      float f = smin(cap2(w, vec3(0.), vec3(.03, .5, 0.), .07, .08), smin(cap2(w, vec3(.03, .5, 0.), vec3(.3, .74, 0.), .08, .09), cap2(w, vec3(.3, .74, 0.), vec3(.5, .5, 0.), .09, .11), .05), .05);
      s = H(f, hex(0x9fdcf8), .7);`,
  }),
  animal("chick", {
    body: 0xffdc55, belly: 0xfff0a8, paw: 0xf59a35, eye: [0.42, 0.06], mouth: [0, -0.2], nose: [0, -0.2], bill: true, billR: "vec3(.17, .1, .26)", billC: 0xf58a2c, cheek: [0.68, -0.16], box: [0, -0.35, 1.95, 1.95],
    skull: `
      S s = F(ell(p, vec3(1.08, 1.0, .94)), MAINC);
      float t = smin(cap2(p, vec3(0., .9, 0.), vec3(-.12, 1.3, .05), .12, .05), cap2(p, vec3(0., .9, 0.), vec3(.14, 1.24, .05), .11, .05), .05);
      return U(s, F(t, MAINC), .08);`,
    torso: `
      S s = F(ell(p - vec3(0., -1.2, -.05), vec3(.98, .84, .82)), mix(MAINC, BELLY, blob(p.xy, vec2(0., -1.3), vec2(.55, .5)) * step(0., p.z)));
      s = U(s, F(ell(rz(q - vec3(1.0, -1.05, .1), .75), vec3(.2, .46, .32)), MAINC), .05);
      return U(s, S(ell(q - vec3(.4, -1.98, .4), vec3(.3, .13, .36)), PAW, FUR * .5, 0.), .04);`,
  }),
  animal("mouse", {
    body: 0xb9b4c4, belly: 0xf6f0f4, paw: 0xf4b8c2, eye: [0.4, 0.04], mouth: [0, -0.42], cheek: [0.66, -0.2],
    skull: `
      S s = F(ell(p, vec3(.98, .92, .9)), MAINC);
      vec3 e = q - vec3(.92, .84, -.1);
      S ear = F(ell(e, vec3(.56, .56, .16)), MAINC);
      ear = U(ear, S(ell(e - vec3(-.01, -.02, .13), vec3(.4, .4, .08)), hex(0xf7c0cb), FUR * .6, 0.), .03);
      s = U(s, ear, .08);
      return U(s, S(ell(p - vec3(0., -.32, .7), vec3(.38, .28, .34)), CHIN, FUR * .7, 0.), .1);`,
    extra: `s = H(length(p - vec3(0., -.18, 1.04)) - .12, hex(0xf07f95), .4);`,
  }),
  animal("ladybug", {
    body: 0x3a3036, belly: 0x5a4a52, paw: 0x3a3036, chin: 0xf3d3b2, eye: [0.34, 0.0], mouth: [0, -0.32], cheek: [0.54, -0.2], box: [0, -0.35, 2.05, 2.05],
    skull: `
      float w = length((p.xy - vec2(0., -.12)) / vec2(.74, .66));
      S s = F(ell(p, vec3(.92, .86, .84)), mix(MAINC, CHIN, smoothstep(1.04, .97, w) * step(0., p.z)));
      s = U(s, S(cap2(q, vec3(.26, .7, .1), vec3(.5, 1.18, .2), .055, .05), MAINC, FUR * .4, 0.), .04);
      return U(s, S(length(q - vec3(.52, 1.24, .22)) - .13, hex(0xe8433f), FUR * .6, 0.), .03);`,
    torso: `
      vec3 u = p - vec3(0., -1.02, -.35);
      float dots = min(min(length(q.xy - vec2(1.1, -.5)) - .17, length(q.xy - vec2(1.2, -1.15)) - .19), min(length(q.xy - vec2(.78, -1.72)) - .17, length(q.xy - vec2(.32, -2.06)) - .1));
      S s = F(ell(u, vec3(1.52, 1.3, .72)), mix(hex(0x3a3036), hex(0xe8433f), smoothstep(-.02, .02, dots) * smoothstep(.02, .045, abs(p.x))));
      s = U(s, F(ell(p - vec3(0., -1.1, .18), vec3(.58, .72, .5)), BELLY), .04);
      return U(s, S(ell(q - vec3(.44, -1.98, .45), vec3(.25, .22, .28)), PAW, FUR, 0.), .05);`,
  }),
  animal("squirrel", {
    body: 0xc9743a, belly: 0xfdeed6, paw: 0xa85a2a, eye: [0.43, 0.06], mouth: [0, -0.42], cheek: [0.7, -0.2], chin: 0xfdeed6,
    skull: `
      S s = F(ell(p, vec3(1.0, .92, .88)), MAINC);
      s = U(s, F(ell(q - vec3(.46, -.3, .28), vec3(.56, .46, .5)), mix(MAINC, CHIN, blob(q.xy, vec2(.55, -.42), vec2(.35, .3)))), .25);
      S ear = F(cap2(q, vec3(.56, .72, -.02), vec3(.78, 1.3, -.02), .27, .07), MAINC);
      ear = U(ear, S(cap2(q, vec3(.57, .76, .2), vec3(.72, 1.1, .08), .13, .04), CHIN, FUR * .6, 0.), .03);
      s = U(s, ear, .1);
      s = U(s, S(ell(q - vec3(.17, -.33, .73), vec3(.28, .22, .27)), CHIN, FUR * .7, 0.), .08);
      // The big curly tail, over one shoulder
      float t = smin(cap2(p, vec3(1.05, -2.3, -.6), vec3(1.62, -1.0, -.7), .38, .56), cap2(p, vec3(1.62, -1.0, -.7), vec3(1.5, .1, -.7), .56, .42), .12);
      return N(s, S(t, mix(MAINC, hex(0xf0b070), smoothstep(-.6, .4, p.y)), FUR * 1.6, 0.));`,
    extra: `s = H(ell(p - vec3(0., -.17, 1.0), vec3(.12, .085, .08)), hex(0x5a2c20), .45);`,
  }),
];

// One sheet per toy: looking, blinking, and singing out loud
const toy = m => { const box = m.box || [0, -0.62, 2.72, 2.72]; return { ...m, dir: "resources/plush", name: "zoo-" + m.name, w: 440, h: 440, cols: 3, cells: [{ box, part: 3 }, { box, part: 3, eye: 1 }, { box, part: 3, eye: 2, open: 0.7 }] }; };
const ZOO = [...SLEEPERS, ...WILD].map(toy);

// ---- Outdoors ----
const COLORS8 = [0xf4687f, 0xf9a24a, 0xfbd04a, 0x74cf7f, 0x5aaeea, 0xa48be6, 0xf58cb8, 0x4cc9ab];
const BALL_COLORS = [[0xe9484c, 0xfff1e6], [0x3f8fdc, 0xeaf6ff], [0xf7bf2c, 0xfff6d8], [0x4fb95e, 0xecfbe6], [0xf4872f, 0xfff0dc], [0x8f73dd, 0xf3ecff]];
const pickColor = (list, i) => list.map((c, k) => k === list.length - 1 ? c3(c) : `${i} == ${k} ? ${c3(c)} : `).join("");
const OUTDOORS = [
  // The ball is drawn in twelve turns, so its stripes roll while the light stays put
  ...BALL_COLORS.map(([main, pale], n) => ({
    name: "ball-" + n, dir: "resources/plush", w: 300, h: 300, cols: 4, tilt: 0,
    cells: Array.from({ length: 12 }, (_, part) => ({ box: [0, 0, 1.12, 1.12], part })),
    code: `
S fur(vec3 p) {
  float a = atan(p.x, p.y) - float(uPart) * 6.28318 / 36.;
  float w = fract(a / 6.28318 * 3.), e = min(min(w, 1. - w), abs(w - .5)) * 2.;
  vec3 c = mix(${c3(pale)}, ${c3(main)}, w < .5 ? 1. : 0.);
  float r = length(p.xy);
  if (r < .74 && p.z > 0.) c = ${c3(main)};
  // Stitched seams
  float seam = min(abs(r - .74) * step(0., p.z), r > .74 ? e * r * .55 : 9.);
  return S(length(p) - 1. + .035 * smoothstep(.05, .0, seam), c * (1. - .3 * smoothstep(.035, .0, seam)), .055, 0.);
}
S hard(vec3 p) { return NONE; }`,
  })),
  {
    // The ball's face, on its own so it can look around: looking, blinking, "wheee!"
    name: "ball-face", dir: "resources/plush", w: 300, h: 300, cols: 3, tilt: 0,
    cells: [0, 1, 2].map(part => ({ box: [0, 0, 1.12, 1.12], part })),
    code: `
S fur(vec3 p) { return NONE; }
S hard(vec3 p) {
  if (p.z < 0.) return S(.3, vec3(0.), 0., 0.);
  vec3 q = mx(p); float sd = length(p) - 1.03; S s;
  if (uPart == 1) { float a = arc(q.xy, vec2(.29, .16), .15, .13); s = S(length(vec2(a, sd)) - .036, hex(0x35201c), 0., .15); }
  else s = S(ell(q - vec3(.29, .2, .9), vec3(.165, .2, .14)), hex(0x1a0f0c), 0., 1.);
  if (uPart == 2) {
    float m = length((p.xy - vec2(0., -.25)) / vec2(.24, .2)); float d = max((m - 1.) * .2, abs(sd) - .03);
    float tg = length((p.xy - vec2(0., -.37)) / vec2(.17, .11));
    s = N(s, S(d * .8, tg < 1. ? hex(0xf2798a) : hex(0x7c2a37), 0., .1));
  } else { float a = arc(p.xy, vec2(0., -.2), .2, .15); s = N(s, S(length(vec2(a, sd)) - .032, hex(0x35201c), 0., .15)); }
  float bl = length((q.xy - vec2(.56, -.08)) / vec2(.12, .08));
  return N(s, S(max((bl - 1.) * .08, abs(sd + .01) - .02), hex(0xf79aa6), 0., 0.));
}`,
  },
  {
    // Hiding spots stand on y = 0 and are 2 wide
    name: "spots", dir: "resources/plush", w: 620, h: 560, cols: 5, tilt: 0.13,
    cells: [0, 1, 2, 3, 4].map(part => ({ box: [0, 0.98, 1.6, 1.445], part })),
    code: `
S fur(vec3 p) {
  vec3 q = mx(p);
  if (uPart == 0) { // bush
    float d = length(p - vec3(0., .78, 0.)) - .66;
    d = smin(d, length(q - vec3(.58, .52, .05)) - .5, .06); d = smin(d, length(p - vec3(-.3, 1.2, .05)) - .42, .06); d = smin(d, length(p - vec3(.34, 1.18, .0)) - .44, .06);
    d = smin(d, length(p - vec3(0., .42, .3)) - .5, .06); d = smin(d, length(q - vec3(.38, .84, .3)) - .34, .06); d = smax(d, -p.y, .05);
    vec3 c = mix(hex(0x3f9a4c), hex(0x7ccb62), smoothstep(-.2, 1.5, p.y + .22 * sin(p.x * 5. + p.y * 3.)));
    S s = S(d, c, .1, 0.);
    // Felt flowers
    for (int i = 0; i < 5; i++) {
      vec3 f = i == 0 ? vec3(-.6, .72, .5) : i == 1 ? vec3(.42, 1.28, .42) : i == 2 ? vec3(.62, .5, .58) : i == 3 ? vec3(-.2, 1.26, .48) : vec3(-.02, .55, .82);
      vec3 u = p - f; float a = atan(u.x, u.y), r = length(u.xy);
      float fl = max(r - .115 * (1. + .28 * cos(a * 5.)), abs(u.z - .03) - .05);
      s = N(s, S(fl * .7, r < .045 ? hex(0xf9b233) : i == 1 || i == 4 ? hex(0xfff6e6) : i == 2 ? hex(0xffd94f) : hex(0xf58cb0), .018, 0.));
    }
    return s;
  }
  if (uPart == 3) { // moss on the rock
    float k = ell(p - vec3(0., .66, 0.), vec3(1.02, .74, .6)); k = smax(k, -p.y, .06);
    float top = p.y + .1 * sin(p.x * 6.) + .05 * sin(p.x * 11.) + .3 * p.x * p.x * 0.;
    S s = S(smax(k - .03, 1.1 - top, .05) * .8, mix(hex(0x5fae4c), hex(0x8fd06a), .5 + .5 * sin(p.x * 11.)), .07, 0.);
    float g = min(length(p - vec3(-.86, .08, .4)) - .2, length(p - vec3(.8, .06, .45)) - .17);
    return N(s, S(g, hex(0x6cbd55), .08, 0.));
  }
  if (uPart == 4) { // play tent
    float h = 1.66, y = clamp(p.y / h, 0., 1.);
    float d = max(max(abs(p.x) * .79 + p.y * .612 - 1.015, abs(p.z) * .92 + p.y * .39 - .62), -p.y);
    float ang = p.x / max(1.05 * (1. - y) + .02, .02);
    vec3 c = sin(ang * 10.2) > 0. ? hex(0xf27a94) : hex(0xfff3e2);
    float door = abs(p.x) * 1.0 + p.y * .42 - .36;
    if (p.z > 0. && door < 0.) c = hex(0xb84a68);
    if (p.z > 0. && abs(door) < .035) c = hex(0xffd873);
    S s = S(d * .85 - .03, c, .022, 0.);
    vec3 f = p - vec3(.17, 1.86, 0.);
    float fd = max(abs(f.z + .02 * sin(f.x * 14.)) - .02, max(abs(f.y) - .12 * (1. - (f.x + .17) / .42), max(-f.x - .17, f.x - .25)));
    return N(s, S(fd * .8, hex(0xffcf4a), .015, 0.));
  }
  return NONE;
}
float hrt(vec2 h) { h.x = abs(h.x); return h.x + h.y > 1. ? length(h - vec2(.25, .75)) - .3535 : sqrt(min(dot(h - vec2(0., 1.), h - vec2(0., 1.)), dot(h - .5 * max(h.x + h.y, 0.), h - .5 * max(h.x + h.y, 0.)))) * sign(h.x - h.y); }
S hard(vec3 p) {
  vec3 q = mx(p);
  if (uPart == 1) { // cardboard box
    vec3 c = hex(0xcf9a62);
    float o1 = box(p - vec3(0., .64, 0.), vec3(.94, .64, .52), .04), in1 = box(p - vec3(0., .8, 0.), vec3(.87, .72, .45), .03);
    float d = smax(o1, -in1, .02);
    vec3 col = c * (.97 + .05 * sin(p.x * 60.));
    if (p.z > .4 && abs(p.x) < .15 && p.y > .62) col = hex(0xeed7a8);
    if (p.z > .4 && hrt((p.xy - vec2(.47, .3)) * 3.) < 0.) col = hex(0xe8596a);
    S s = S(d * .9, col, 0., .05);
    vec3 l = rz(q - vec3(.93, 1.28, 0.), -.5); s = N(s, S(box(l - vec3(.0, .17, 0.), vec3(.03, .2, .48), .025), c * .92, 0., .05));
    vec3 b = rx(p - vec3(0., 1.27, .5), .75); s = N(s, S(box(b - vec3(0., -.13, 0.), vec3(.9, .15, .028), .025), c * 1.06, 0., .05));
    return s;
  }
  if (uPart == 2) { // wicker basket
    float y = clamp(p.y / 1.3, 0., 1.), R = mix(.74, .98, y);
    vec3 e = p * vec3(1., 1., 1.45); float r = length(e.xz), a = atan(e.x, e.z);
    float row = floor(p.y / .13), wv = sin(a * 26. + mod(row, 2.) * 3.14159) * .5 + .5;
    float rowp = abs(fract(p.y / .13) - .5) * 2.;
    float bump = .045 * wv * sqrt(max(1. - rowp * rowp, 0.));
    float d = max(max(r - R - bump, -(r - R + .1)), max(p.y - 1.3, -p.y));
    S s = S(d * .55, mix(hex(0x9a6230), hex(0xe2ab62), .25 + .75 * wv * (1. - rowp * .7)), 0., .15);
    float rim = length(vec2(r - .99, p.y - 1.3)) - .085 - .015 * sin(a * 30. + p.y * 40.);
    s = N(s, S(rim * .6, hex(0xb97a3c), 0., .2));
    float hd = length(vec2(length((p.xy - vec2(0., 1.28)) / vec2(1., .72)) - .92, p.z)) - .065 - .01 * sin(atan(p.y - 1.28, p.x) * 34.);
    s = N(s, S(max(hd * .6, 1.28 - p.y), hex(0xb97a3c), 0., .2));
    // A ribbon
    vec3 k = p - vec3(0., 1.02, .72); float bw = min(ell(rz(vec3(abs(k.x), k.yz) - vec3(.2, .03, 0.), .25), vec3(.2, .12, .07)), length(k) - .085);
    return N(s, S(bw, hex(0xe8697c), 0., .15));
  }
  if (uPart == 3) { // rock
    float k = ell(p - vec3(0., .66, 0.), vec3(1.02, .74, .6)); k += .02 * sin(p.x * 5. + 1.) * sin(p.y * 6.); k = smax(k, -p.y, .06);
    vec3 c = mix(hex(0x97a0ae), hex(0xb9c0cb), smoothstep(-.4, .5, sin(p.x * 4. + p.y * 3.) * .5 + p.y - .5));
    c = mix(c, hex(0x7d8696), clamp(blob(p.xy, vec2(.4, .42), vec2(.15, .09)) + blob(p.xy, vec2(-.4, .56), vec2(.11, .07)) + blob(p.xy, vec2(.12, .2), vec2(.09, .05)), 0., 1.));
    return S(k * .9, c, 0., .12);
  }
  if (uPart == 4) return S(cap(p, vec3(0., 1.6, 0.), vec3(0., 2.0, 0.), .025), hex(0xc99a62), 0., .4);
  return NONE;
}`,
  },
  {
    // Grass: a strip of distant hills, then the lawn. Both are cropped and stretched to fit
    name: "hills", dir: "resources/plush", w: 1500, h: 340, cols: 1, tilt: 0.1,
    cells: [{ box: [0, 0, 7.5, 1.7] }],
    code: `
S fur(vec3 p) {
  S s = S(ell(p - vec3(-5.2, -2.1, -1.5), vec3(4.2, 2.9, 1.2)), hex(0xa9dd8c), .1, 0.);
  s = N(s, S(ell(p - vec3(5.4, -2.2, -1.5), vec3(4.6, 3.3, 1.2)), hex(0xa3d98a), .1, 0.));
  s = N(s, S(ell(p - vec3(.6, -2.6, -.7), vec3(5., 3., 1.1)), hex(0x8fce74), .1, 0.));
  return s;
}
S hard(vec3 p) { return NONE; }`,
  },
  {
    name: "lawn", dir: "resources/plush", w: 1500, h: 620, cols: 1, tilt: 0.75,
    cells: [{ box: [0, -1.55, 6.2, 2.56] }],
    code: `
S fur(vec3 p) {
  float b = .09 * sin(p.x * 1.1 + 1.) * sin(p.z * 1.3) + .05 * sin(p.x * 2.7 + p.z * 2.);
  float d = smax(p.y - b, -p.z - 1.0 - .06 * sin(p.x * 3.) - .04 * sin(p.x * 7.), .25);
  vec3 c = mix(hex(0x74bf55), hex(0x84ca5f), smoothstep(-.9, .9, sin(p.x * 1.3 + p.z) * sin(p.z * 1.7 - p.x * .6)));
  return S(d * .9, c, .17, 0.);
}
S hard(vec3 p) { return NONE; }`,
  },
  {
    name: "garden", dir: "resources/plush", w: 360, h: 420, cols: 4, tilt: 0.12,
    cells: [0, 1, 2, 3].map(part => ({ box: [0, 1.52, 1.42, 1.657], part })),
    code: `
S fur(vec3 p) {
  vec3 q = mx(p);
  if (uPart == 0) { // round tree with apples
    float d = length(p - vec3(0., 1.75, 0.)) - .78; d = smin(d, length(q - vec3(.55, 1.42, .05)) - .5, .07); d = smin(d, length(p - vec3(-.25, 2.25, 0.)) - .5, .07); d = smin(d, length(p - vec3(.35, 2.15, 0.)) - .5, .07);
    S s = S(d, mix(hex(0x5fb457), hex(0x95d46d), smoothstep(-.8, .9, p.y - 1.7 + .2 * sin(p.x * 5. + p.y * 3.))), .1, 0.);
    float a = min(min(length(p - vec3(-.5, 1.5, .62)) - .14, length(p - vec3(.28, 1.95, .72)) - .14), length(p - vec3(.55, 1.28, .5)) - .14);
    return N(s, S(a, hex(0xe8484c), .025, 0.));
  }
  if (uPart == 1) { // pine
    float d = 1e3; for (int i = 0; i < 3; i++) { float k = float(i); vec3 u = p - vec3(0., .75 + k * .62, 0.); float w = .92 - k * .2; d = min(d, smax((length(u.xz) + u.y * w / .95 - w) * .7, -u.y - .06, .14)); }
    return S(d, mix(hex(0x3f9470), hex(0x6cc094), smoothstep(-.3, .5, sin(p.y * 10.2 + 1.))), .09, 0.);
  }
  // tall flowers
  vec3 u = p - vec3(0., 1.75, .1); float r = length(u.xy), a = atan(u.x, u.y), n = uPart == 2 ? 6. : 8., st = 6.28318 / n; a = mod(a + st * .5, st) - st * .5;
  vec3 k = vec3(r * sin(a), r * cos(a), u.z);
  S s = S(ell(k - vec3(0., .58, 0.), vec3(uPart == 2 ? .34 : .24, .42, .16)), uPart == 2 ? hex(0xf58cb0) : hex(0xfffaf0), .045, 0.);
  s = N(s, S(ell(u - vec3(0., 0., .1), vec3(.36, .36, .22)), hex(0xf9c23c), .05, 0.));
  return N(s, S(ell(rz(q - vec3(.34, .55, 0.), -.9), vec3(.17, .42, .08)), hex(0x6cbd55), .04, 0.));
}
S hard(vec3 p) {
  if (uPart < 2) return S(cap2(p, vec3(0., .02, 0.), vec3(0., 1.2, 0.), .24, .16), hex(0xa8754c) * (.92 + .08 * sin(p.y * 24. + sin(p.x * 9.))), 0., .1);
  return S(cap(p, vec3(0., .0, 0.), vec3(0., 1.5, 0.), .065), hex(0x5aa848), 0., .1);
}`,
  },
  {
    // Confetti: puffy balls, stars and hearts, one column per color
    name: "puffs", dir: "resources/plush", w: 80, h: 80, cols: 8, tilt: 0,
    cells: Array.from({ length: 24 }, (_, part) => ({ box: [0, 0, 1.2, 1.2], part })),
    code: `
S fur(vec3 p) {
  int k = uPart / 8, i = uPart - k * 8; vec3 c = ${pickColor(COLORS8, "i")}; float d;
  if (k == 0) d = length(p) - .88;
  else if (k == 1) { float a = atan(p.x, p.y), st = 6.28318 / 5.; a = mod(a + st * .5, st) - st * .5; vec3 u = vec3(length(p.xy) * vec2(cos(a), sin(a)), p.z);
    d = smax(smin(cap2(u, vec3(0.), vec3(.88, 0., 0.), .46, .14), length(p) - .5, .08), abs(p.z) - .32, .25); }
  else { vec2 h = (p.xy + vec2(0., .82)) / 1.42; h.x = abs(h.x); float e = h.x + h.y > 1. ? length(h - vec2(.25, .75)) - .3535 : sqrt(min(dot(h - vec2(0., 1.), h - vec2(0., 1.)), dot(h - .5 * max(h.x + h.y, 0.), h - .5 * max(h.x + h.y, 0.)))) * sign(h.x - h.y); d = smax(e * 1.42, abs(p.z) - .34, .3); }
  return S(d * .8, c, .06, 0.);
}
S hard(vec3 p) { return NONE; }`,
  },
];

// ---- Bath Time ----
// The animals themselves are Night Night's sheets. Toy units again: a head is about 2 wide.
const bath = (name, w, h, cols, tilt, cells, code) => ({ name, dir: "BathTime/art", w, h, cols, tilt, cells, code });
const parts = (n, box) => Array.from({ length: n }, (_, part) => ({ box, part }));
const NO_FUR = "S fur(vec3 p) { return NONE; }", NO_HARD = "S hard(vec3 p) { return NONE; }";
const BATH = [
  // The whole tub, then just its front half, so an animal can sit in between. The rim is at y = 0
  bath("tub", 1100, 660, 1, 0.17, parts(2, [0, -1.45, 3.5, 2.1]), `${NO_FUR}
S hard(vec3 p) {
  vec3 e = p * vec3(1., 1., 2.5); float r = length(e.xz), y = clamp(-p.y / 2.8, 0., 1.);
  float R = mix(2.95, 1.95, y * y * .75 + y * .25);
  float d = smax(max(r - R, -(r - R + .16)), max(p.y, -p.y - 2.8), .06);
  d = min(d, max(r - R + .05, abs(p.y + 2.7) - .1));
  vec3 c = r < R - .08 ? hex(0xffffff) : hex(0x86d3cf);
  float band = abs(p.y + .62 + .07 * sin(atan(e.x, e.z) * 16.)) - .09;
  if (band < 0. && r > R - .08) c = hex(0xfdf6ea);
  S s = S(d * .36, c, 0., .45);
  s = N(s, S((length(vec2(r - 2.98, p.y * 1.0)) - .17) * .38, hex(0xfffdf8), 0., .5));
  vec3 q = mx(p);
  float f = smin(length(q - vec3(1.62, -2.86, .42)) - .24, ell(q - vec3(1.78, -3.14, .5), vec3(.34, .2, .3)), .12);
  s = N(s, S(f, hex(0xf3c04f), 0., .6));
  if (uPart == 1) s.d = max(s.d, -p.z);
  return s;
}`),
  bath("shower", 620, 620, 1, 0.02, [{ box: [0.35, 0.35, 1.75, 1.75] }], `${NO_FUR}
S hard(vec3 p) {
  vec3 q = mx(p);
  float pipe = smin(cap(p, vec3(0., .5, 0.), vec3(0., 1.15, -.1), .13), cap(p, vec3(0., 1.15, -.1), vec3(.5, 1.5, -.2), .13), .2);
  pipe = smin(pipe, cap(p, vec3(.5, 1.5, -.2), vec3(1.7, 1.5, -.4), .13), .2);
  S s = S(pipe, hex(0xdfe6ee), 0., .7);
  s = N(s, S(ell(p - vec3(1.75, 1.5, -.3), vec3(.2, .36, .36)), hex(0xffffff), 0., .5)); // where it meets the wall
  s = N(s, S(length((p - vec3(0., .68, 0.)) / vec3(1., .6, 1.)) * .6 - .17, hex(0xffffff), 0., .5));
  float dome = smax(ell(p - vec3(0., -.42, 0.), vec3(1.0, 1.02, .92)), -(p.y + .42), .12);
  s = N(s, S(dome, hex(0xffcf52), 0., .35));
  float e = length(p.xz);
  s = N(s, S(length(vec2(max(e - .92, 0.), p.y + .46)) - .11, hex(0xffffff), 0., .5));
  // A sleepy smile
  float surf = length(p - vec3(0., -.42, 0.)) - .96;
  if (p.z > 0.) {
    s = N(s, S(ell(q - vec3(.3, .02, .78), vec3(.085, .11, .1)), hex(0x1a0f0c), 0., 1.));
    vec3 m = p - vec3(0., -.1, .0); float a = arc(m.xy, vec2(0., 0.), .14, .1);
    s = N(s, S(max(length(vec2(a, p.z - .87)) - .03, -2.), hex(0x6b3a1c), 0., .1));
    s = N(s, S(ell(q - vec3(.53, -.12, .7), vec3(.11, .07, .05)), hex(0xf79a8a), 0., 0.));
  }
  return s;
}`),
  bath("foam", 240, 240, 4, 0.1, parts(4, [0, 0, 1.2, 1.2]), `${NO_FUR}
S hard(vec3 p) {
  float d = length(p - vec3(0., -.1, -.1)) - .5, k = float(uPart); float n = 0.;
  for (int i = 0; i < 15; i++) {
    float f = float(i), a = f * 2.4 + k * 1.7, r = .2 + .46 * sqrt(f / 15.);
    vec3 c = vec3(cos(a) * r, sin(a) * r * .8 - .05, .28 - r * .35); float b = .2 + .13 * h31(vec3(f, k, 3.));
    d = smin(d, length(p - c) - b, .025);
  }
  vec3 c = mix(hex(0xdcefff), hex(0xffffff), smoothstep(-.7, .2, p.y));
  return S(d, c, 0., .3);
}`),
  bath("mud", 240, 240, 4, 0.05, parts(4, [0, 0, 1.2, 1.2]), `${NO_FUR}
S hard(vec3 p) {
  float k = float(uPart), d = ell(p, vec3(.68, .6, .3));
  for (int i = 0; i < 7; i++) {
    float f = float(i), a = f * .9 + k * .8, r = .4 + .24 * h31(vec3(f, k, 1.)), b = .22 + .14 * h31(vec3(f, k, 2.));
    vec3 c = vec3(cos(a) * r, sin(a) * r, 0.);
    d = smin(d, ell(p - c, vec3(b, b, .2)), .16);
  }
  return S(d, mix(hex(0x2c180d), hex(0x472a17), smoothstep(-.05, .3, p.z + .06 * sin(p.x * 6. + k) * sin(p.y * 5.))), 0., .3);
}`),
  // Worn over an animal's body sheet, so its own feet stick out below
  bath("wrap", 560, 560, 3, 0, parts(3, [0, -1.75, 2, 2]), `
S fur(vec3 p) {
  vec3 c = uPart == 0 ? hex(0xf7a8bd) : uPart == 1 ? hex(0x8fc9ef) : hex(0xffd77a), l = mix(c, vec3(1.), .72);
  float fold = .03 * sin(atan(p.x, p.z) * 11.) * smoothstep(-1.2, -2.4, p.y);
  float d = ell(p - vec3(0., -1.85, -.05), vec3(1.42, 1.25, 1.02)) - fold; d = smax(d, -p.y - 2.66, .12);
  float over = p.x * .8 + p.y + 1.55; // the flap folded across the front
  vec3 col = abs(p.y + 2.34) < .07 || abs(p.y + 2.12) < .035 ? l : c;
  if (p.z > 0. && abs(over) < .07) col = l;
  if (p.z > 0. && over < 0.) d += .05;
  S s = S(d * .9, col, .085, 0.);
  vec3 n = rx(p - vec3(0., -.98, .05), -.2);
  return U(s, S(length(vec2(length(n.xz * vec2(.92, 1.)) - .74, n.y)) - .21, l, .09, 0.), .05);
}
${NO_HARD}`),
  bath("rubber-duck", 300, 300, 1, 0.1, [{ box: [0, 0.1, 1.3, 1.3] }], `${NO_FUR}
S hard(vec3 p) {
  vec3 q = mx(p), Y = hex(0xffd23e);
  float d = smin(ell(p - vec3(.1, -.45, 0.), vec3(.95, .55, .62)), ell(rz(p - vec3(.85, -.22, 0.), .6), vec3(.4, .22, .3)), .15);
  d = smin(d, length(p - vec3(-.32, .38, .1)) - .55, .1);
  S s = S(d, Y, 0., .4);
  s = N(s, S(ell(rz(p - vec3(.28, -.38, .55), -.25), vec3(.42, .26, .14)), Y * .95, 0., .4));
  s = N(s, S(smin(ell(p - vec3(-.42, .28, .68), vec3(.24, .07, .2)), ell(p - vec3(-.42, .2, .64), vec3(.19, .06, .17)), .02), hex(0xf5822c), 0., .4));
  s = N(s, S(min(ell(p - vec3(-.6, .5, .52), vec3(.075, .1, .07)), ell(p - vec3(-.18, .5, .62), vec3(.075, .1, .07))), hex(0x1a0f0c), 0., 1.));
  return s;
}`),
  bath("sponge", 300, 300, 1, 0.1, [{ box: [0, 0, 1.3, 1.3] }], `${NO_FUR}
S hard(vec3 p) {
  vec3 u = rz(ry(p, -.25), .18); float d = box(u, vec3(.92, .62, .3), .2);
  vec2 g = u.xy * 3.1 + .3, i = floor(g), f = fract(g) - .5 - .4 * (vec2(h31(vec3(i, 1.)), h31(vec3(i, 7.))) - .5);
  float hole = length(vec3(f / 3.1, (u.z - .31) * .8)) - .035 - .07 * h31(vec3(i, 4.));
  float o = smax(d, -hole, .05);
  return S(o * .8, hole < .02 ? hex(0xe09a2c) : hex(0xffcf52), 0., .08);
}`),
  // One wall tile, repeated by the game. The neighbors are modelled too, so the edges line up
  bath("tile", 220, 220, 3, 0, parts(3, [0, 0, 1, 1]), `${NO_FUR}
S hard(vec3 p) {
  vec3 q = vec3(mod(p.xy + 1., 2.) - 1., p.z); float d = min(box(q, vec3(.965, .965, .2), .09), p.z + .1 + .06);
  bool me = abs(p.x) < 1. && abs(p.y) < 1.;
  vec3 c = d == p.z + .16 ? hex(0xe6f0f2) : uPart == 1 && me ? hex(0xf7bccb) : hex(0xa3d8e4);
  if (uPart == 2 && me && p.z > 0.) { // a little fish
    float b = min(length((p.xy - vec2(-.1, 0.)) / vec2(.46, .3)) - 1., max(abs(p.y) - (p.x - .22) * .9, p.x - .55) * 3.);
    if (b < 0.) c = length(p.xy - vec2(-.32, .06)) < .05 ? hex(0x35506a) : hex(0xf9a874);
  }
  return S(d, c, 0., .3);
}`),
  bath("floor", 1500, 420, 1, 0.8, [{ box: [0, 0, 6, 1.68] }], `${NO_FUR}
S hard(vec3 p) {
  vec2 g = p.xz / 1.1, i = floor(g), f = (fract(g) - .5) * 1.1;
  float d = box(vec3(f.x, p.y + .1, f.y), vec3(.53, .1, .53), .05);
  return S(min(d, p.y + .07), d > p.y + .07 ? hex(0xcfc3dc) : mod(i.x + i.y, 2.) < .5 ? hex(0xfaf5fb) : hex(0xc5aee8), 0., .2);
}`),
  bath("mat", 1000, 300, 1, 0.9, [{ box: [0, 0, 4, 1.2] }], `
S fur(vec3 p) {
  float k = length(vec2(p.x / 3.8, p.z / 1.3)), a = atan(p.x, p.z);
  vec3 c = k > .84 ? hex(0xfffaf0) : k > .7 ? hex(0xf7a8bd) : hex(0xfbd3dc);
  return S(max((k - .9) * 1.2, abs(p.y) - .06), c, .16, 0.);
}
${NO_HARD}`),
  bath("rack", 440, 440, 1, 0.05, [{ box: [0, 0, 1.75, 1.75] }], `
S fur(vec3 p) {
  S s = NONE;
  for (int i = 0; i < 2; i++) {
    vec3 u = p - vec3(i == 0 ? -.62 : .62, i == 0 ? -.05 : .12, 0.); vec3 c = i == 0 ? hex(0x8fc9ef) : hex(0xffd77a);
    float w = .03 * sin(u.x * 15. + float(i)) * smoothstep(1., -1., u.y);
    float d = box(u - vec3(0., .1, .1 + w), vec3(.5, i == 0 ? 1.08 : .9, .14), .12);
    s = N(s, S(d * .9, abs(u.y + .62) < .07 || abs(u.y + .42) < .03 ? vec3(1.) : c, .07, 0.));
  }
  return s;
}
S hard(vec3 p) {
  vec3 q = mx(p);
  S s = S(cap(p, vec3(-1.45, 1.1, 0.), vec3(1.45, 1.1, 0.), .075), hex(0xf3c04f), 0., .6);
  return N(s, S(length(q - vec3(1.5, 1.1, 0.)) - .15, hex(0xfffdf8), 0., .5));
}`),
];

// The lion on the toddler games menu and its Home Screen icon
const MASCOT = { ...WILD.find(m => m.name === "lion"), dir: "ToddlerGames", w: 720, h: 720, cols: 1, cells: [{ box: [0, -0.35, 2.1, 2.1], part: 3 }] };

export const MODELS = [...SLEEPERS, ...BEDROOM, ...ZOO, ...OUTDOORS, ...BATH, { ...MASCOT, name: "mascot" }];
