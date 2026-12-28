// The plush-toy renderer: a ray marcher that draws soft shapes covered in short fur.
// Each model supplies two GLSL functions, fur(p) and hard(p), built from the helpers here.
export const VERT = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;

export const COMMON = `#version 300 es
precision highp float;
precision highp int;
uniform vec4 uBox;     // center x, y and half width, height, in toy units
uniform vec2 uRes, uOff;
uniform float uSeed;
uniform int uPart;     // which layer of the model to draw
uniform int uEye;      // 0 open, 1 asleep, 2 happy
uniform float uLid, uOpen; // eyelid 0-1, mouth 0-1
uniform float uZE, uZN;    // how far forward the face is at the eyes and nose
uniform float uTilt;
out vec4 o;
#define hex(h) pow(vec3(float((h) >> 16), float(((h) >> 8) & 255), float((h) & 255)) / 255., vec3(2.2))

// d distance, c color, f fur length, g gloss
struct S { float d; vec3 c; float f; float g; };
S U(S a, S b, float k) {
  float h = clamp(.5 + .5 * (b.d - a.d) / k, 0., 1.);
  float m = smoothstep(.3, .7, h);
  return S(mix(b.d, a.d, h) - k * h * (1. - h), mix(b.c, a.c, m), mix(b.f, a.f, m), mix(b.g, a.g, m));
}
S N(S a, S b) { if (b.d < a.d) return b; return a; }
const S NONE = S(1e3, vec3(0.), 0., 0.);
float ell(vec3 p, vec3 r) { float a = length(p / r), b = length(p / (r * r)); return b < 1e-5 ? -min(r.x, min(r.y, r.z)) : a * (a - 1.) / b; }
float cap(vec3 p, vec3 a, vec3 b, float r) { vec3 q = p - a, e = b - a; return length(q - e * clamp(dot(q, e) / dot(e, e), 0., 1.)) - r; }
float cap2(vec3 p, vec3 a, vec3 b, float r, float s) { vec3 q = p - a, e = b - a; float h = clamp(dot(q, e) / dot(e, e), 0., 1.); return length(q - e * h) - mix(r, s, h); }
float box(vec3 p, vec3 b, float r) { vec3 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r; }
float cyl(vec3 p, float h, float r, float e) { vec2 d = abs(vec2(length(p.xz), p.y)) - vec2(r, h) + e; return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e; }
float smin(float a, float b, float k) { float h = clamp(.5 + .5 * (b - a) / k, 0., 1.); return mix(b, a, h) - k * h * (1. - h); }
float smax(float a, float b, float k) { return -smin(-a, -b, k); }
vec3 rx(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(p.x, c * p.y - s * p.z, s * p.y + c * p.z); }
vec3 ry(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z); }
vec3 rz(vec3 p, float a) { float c = cos(a), s = sin(a); return vec3(c * p.x - s * p.y, s * p.x + c * p.y, p.z); }
vec3 mx(vec3 p) { return vec3(abs(p.x), p.yz); }
// A pointy ear: a rounded triangle, w wide and h tall, standing on the origin
float tri(vec3 p, float w, float h, float th) {
  vec2 q = vec2(abs(p.x), p.y);
  vec2 n = normalize(vec2(h, w));
  float d = smax(dot(q - vec2(w, 0.), n), -p.y - .2, .12);
  return smax(d, abs(p.z) - th, .16);
}
// An arc drawn on the face: b > 0 smiles, b < 0 frowns
float arc(vec2 p, vec2 c, float w, float b) {
  p -= c;
  float x = clamp(p.x, -w, w);
  float y = b * (x * x / (w * w) - .5);
  float sl = 2. * b * x / (w * w);
  float e = abs(p.x) > w ? length(p - vec2(x, y)) : abs(p.y - y) / sqrt(1. + sl * sl);
  return e;
}
float h31(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec3 p) {
  vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float blob(vec2 p, vec2 c, vec2 r) { return 1. - smoothstep(.7, 1.15, length((p - c) / r)); }
`;

// Faces and bodies shared by the animals. The model defines skull(p) (head without a mouth),
// extra(p, d) (nose, horns...), and the constants EYE, MOUTH, BODY colors and so on.
export const ANIMAL = `
float gHead; // the last skull distance, so stitches can follow the surface
S skullC(vec3 p) {
  S s = skull(p);
  s.c = mix(s.c, BLUSH, .55 * blob(vec2(abs(p.x), p.y), CHEEK, vec2(.24, .17)) * step(0., p.z));
  // Shorter fur around the eyes and mouth keeps the face readable
  float near = max(blob(vec2(abs(p.x), p.y), EYE, vec2(.42)), blob(p.xy, MOUTH, vec2(.5, .34))) * step(0., p.z);
  s.f *= 1. - .55 * near;
  return s;
}
vec3 mouthC() { return vec3(MOUTH.x, MOUTH.y - .13 * uOpen, uZN - .12); }
float cavity(vec3 p) { return ell(p - mouthC(), vec3(.13 + .17 * uOpen, .05 + .3 * uOpen, .5) * MSIZE); }

S torso(vec3 p) {
#ifdef TORSO
  return figure(p);
#endif
  vec3 q = mx(p);
  S s = S(ell(p - vec3(0., -1.85, -.05), vec3(.93, 1.08, .74)), BODYC(p), FUR, 0.);
  s.c = mix(s.c, BELLY, blob(p.xy, vec2(0., -1.95), vec2(.6, .78)) * step(0., p.z));
  s = U(s, S(cap2(q, vec3(.68, -1.25, .05), vec3(.98, -2.0, .42), .25, .27), BODYC(p), FUR, 0.), .1);
  s = U(s, S(ell(q - vec3(1.0, -2.1, .47), vec3(.28, .25, .27)), PAW, FUR, 0.), .06);
  s = U(s, S(ell(q - vec3(.6, -2.75, .5), vec3(.36, .36, .45)), PAW, FUR, 0.), .06);
  return s;
}
S headFur(vec3 p);
S fur(vec3 p) {
  if (uPart == 1) return torso(p);
  if (uPart == 2) { vec3 q = mx(p); return S(ell(rz(q - vec3(.66, 0., .3), -.15), vec3(.31, .25, .28)), PAW, FUR, 0.); }
  S s = headFur(p);
  if (uPart == 3) s = N(s, torso(p)); // the whole toy in one piece
  return s;
}
S headFur(vec3 p) {
  S s = skullC(p);
  gHead = s.d;
  // Drooping eyelids
  if (uEye == 0 && uLid > 0.) {
    vec3 e = mx(p) - vec3(EYE, uZE - EYER * .35);
    float lid = max(length(e) - EYER * 1.14, -(e.y + e.x * .12 - EYER * (1. - 2. * uLid)));
    s = U(s, S(lid, s.c * .9, FUR * .3, 0.), .03);
  }
#ifdef BILL
  {
    vec3 b = p - vec3(0., -.17, uZN - .1);
    S up = S(ell(rx(b, .42 * uOpen + .04), BILLR), BILLC, .03, 0.);
    up.d = smin(up.d, ell(b - vec3(0., .07, .05), BILLR * vec3(.5, 1.3, .52)), .1);
    vec3 l = rx(b - vec3(0., -.08 - .1 * uOpen * BILLR.y / .1, 0.), -.62 * uOpen - .06);
    S lo = S(ell(l, BILLR * vec3(.8, .75, .826)), BILLC * .72, .03, 0.);
    if (uOpen > 0.) lo.c = mix(lo.c, hex(0xf2798a), blob(l.xz, vec2(0., .14), BILLR.xz * vec2(.5, .52)) * step(0., l.y));
    s = N(s, N(up, lo));
    return s;
  }
#endif
  if (uOpen > 0.) {
    // The jaw drops as the mouth opens
    s = U(s, S(ell(p - vec3(MOUTH.x, MOUTH.y - .02 - .36 * uOpen, uZN - .42), vec3(.36, .3, .4) * JAW), CHIN, FUR * .6, 0.), .12);
    s.d = smax(s.d, -cavity(p), .05);
  }
#ifdef TRUNK
  {
    float k = uOpen;
    vec3 a = vec3(0., -.12, uZN - .22), b = mix(vec3(.05, -.5, uZN + .1), vec3(.22, -.02, uZN + .36), k), c = mix(vec3(.2, -.84, uZN + .2), vec3(.5, .3, uZN + .4), k), d = mix(vec3(.5, -.86, uZN + .3), vec3(.6, .62, uZN + .3), k);
    float t = smin(smin(cap2(p, a, b, .3, .22), cap2(p, b, c, .22, .175), .06), cap2(p, c, d, .175, .15), .06);
    vec3 tc = MAINC * (1. - .16 * smoothstep(.6, 1., sin((p.y * (1. - k) + p.x * .5 + p.y * .5 * k) * 34.)));
    s = U(s, S(t, tc, FUR, 0.), .1);
  }
#endif
  return s;
}
S hard(vec3 p) {
  if (uPart != 0 && uPart != 3) return NONE;
  S s = NONE;
  float hd = gHead; // fur() always runs just before this
  vec3 q = mx(p);
  if (uEye == 0) {
    s = S(length((q - vec3(EYE, uZE - EYER * .35)) / vec3(1., 1.06, 1.)) - EYER, hex(0x1a0f0c), 0., 1.);
  } else if (p.z > 0.) {
    float a = uEye == 1 ? arc(q.xy, EYE + vec2(0., -.03), EYER * 1.15, .15) : arc(q.xy, EYE, EYER * 1.05, -.2);
    s = S(length(vec2(a, hd - FUR * .55)) - .034, INK, 0., .15);
    if (uEye == 1) {
      // Two little lashes at the outer corner
      vec2 k = q.xy - EYE - vec2(EYER * 1.1, .03);
      float l = min(length(k - vec2(1., -.35) * clamp(dot(k, vec2(1., -.35)) / 1.12, 0., .11)), length(k + vec2(.07, .07) - vec2(.75, -.75) * clamp(dot(k + vec2(.07, .07), vec2(.75, -.75)) / 1.12, 0., .11)));
      s = N(s, S(length(vec2(l, hd - FUR * .55)) - .022, INK, 0., .15));
    }
  }
#ifndef BILL
  if (uOpen > 0.) {
    // Mouth lining and tongue
    float cv = cavity(p);
    s = N(s, S(max(hd + .07, -(cv + .035)), hex(0x8a2f3c), 0., .1));
    vec3 m = mouthC();
    float tg = ell(p - m - vec3(0., -.2 * uOpen, .06), vec3(.19, .15, .32) * MSIZE);
    s = N(s, S(max(max(tg, cv + .04), hd + .03), hex(0xf2798a), 0., .35));
  } else if (p.z > 0.) {
    float a = arc(q.xy, MOUTH + vec2(.1, 0.) * MSIZE, .1 * MSIZE, .09);
    s = N(s, S(length(vec2(a, hd - FUR * .45)) - .026, INK, 0., .1));
  }
#endif
  return N(s, extra(p, hd));
}`;

export const MAIN = `
const vec3 KEY = normalize(vec3(-.55, .75, .75)), RIM = normalize(vec3(.75, .5, -.55));
float solid(vec3 p) { S f = fur(p); return min(f.d, hard(p).d); }
float furd(vec3 p) { return fur(p).d; }
vec3 nrmF(vec3 p) { vec2 e = vec2(.012, -.012); return normalize(e.xyy * furd(p + e.xyy) + e.yyx * furd(p + e.yyx) + e.yxy * furd(p + e.yxy) + e.xxx * furd(p + e.xxx)); }
float hardd(vec3 p) { fur(p); return hard(p).d; }
vec3 nrmH(vec3 p) { vec2 e = vec2(.002, -.002); return normalize(e.xyy * hardd(p + e.xyy) + e.yyx * hardd(p + e.yyx) + e.yxy * hardd(p + e.yxy) + e.xxx * hardd(p + e.xxx)); }
float shadow(vec3 p, vec3 l, float j) {
  float r = 1., t = .09 + .05 * j;
  for (int i = 0; i < 22; i++) { float d = solid(p + l * t); r = min(r, .5 + 5. * d / t * .5); if (r < .01 || t > 3.5) break; t += clamp(d, .05, .35); }
  r = clamp(r, 0., 1.); return r * r * (3. - 2. * r);
}
float ao(vec3 p, vec3 n) { float a = 0., w = 1.; for (int i = 1; i < 6; i++) { float h = .09 * float(i); a += (h - solid(p + n * h)) * w; w *= .72; } return clamp(1. - .85 * a, 0., 1.); }
vec3 light(vec3 c, vec3 n, vec3 v, float sh, float oc, float wrap) {
  float k = clamp((dot(n, KEY) + wrap) / (1. + wrap), 0., 1.);
  vec3 L = vec3(1., .87, .74) * 2.05 * k * mix(.12, 1., sh);
  L += vec3(.62, .66, .92) * .55 * (.55 + .45 * n.y) * oc;               // cool fill
  L += vec3(1., .72, .6) * .3 * clamp(.5 - .5 * n.y, 0., 1.) * oc;       // warm bounce
  float fr = pow(1. - clamp(dot(n, v), 0., 1.), 2.6);
  vec3 r = c * L;
  r += mix(c, vec3(1.), .35) * fr * (.5 * oc + 1.3 * clamp(dot(n, RIM) + .25, 0., 1.)) * vec3(1., .9, .92) * .75; // velvet edge
  // Light soaking through the fur keeps shadows colorful
  r += c * c * vec3(1., .75, .65) * .28 * (1. - k * sh);
  return r;
}
void main() {
  vec2 px = gl_FragCoord.xy - uOff;
  vec2 jit = vec2(h31(vec3(px, uSeed)), h31(vec3(px, uSeed + 71.7)));
  vec2 uv = (px + jit - .5) / uRes * 2. - 1.;
  if (abs(uv.x) > 1. || abs(uv.y) > 1.) discard;
  float ct = cos(uTilt), st = sin(uTilt);
  vec3 rd = vec3(0., -st, -ct), up = vec3(0., ct, -st);
  vec3 ro = vec3(uBox.x, uBox.y, 0.) + vec3(1., 0., 0.) * uv.x * uBox.z + up * uv.y * uBox.w - rd * 5.;
  vec3 v = -rd, col = vec3(0.);
  float a = 0., t = 1., jt = h31(vec3(px, uSeed + 13.3)), sh = 1., oc = 1.;
  vec3 n = vec3(0.); int inFur = 0;
  for (int i = 0; i < 190; i++) {
    vec3 p = ro + rd * t;
    S f = fur(p); S h = hard(p);
    if (h.d < .0025) {
      vec3 hn = nrmH(p), q = p + hn * .03;
      float s2 = shadow(q, KEY, jt), o2 = ao(q, hn);
      vec3 c = light(h.c, hn, v, s2, o2, .25);
      vec3 r = reflect(rd, hn);
      if (h.g > .8) { // glassy eyes: a big soft window, a small sparkle, and a warm glow low down
        c = h.c * .6 + hex(0x6b3a22) * .55 * smoothstep(.1, -.9, hn.y) * hn.z;
        c += vec3(1.) * 1.5 * smoothstep(.93, .955, dot(r, normalize(vec3(-.52, .62, .62))));
        c += vec3(.8, .85, 1.) * .8 * smoothstep(.975, .99, dot(r, normalize(vec3(.6, -.35, .72))));
        c += vec3(.5, .55, .8) * .16 * pow(1. - max(dot(hn, v), 0.), 2.);
      } else c += h.g * (vec3(1., .93, .85) * (1.3 * pow(max(dot(r, KEY), 0.), 38.) + .3 * pow(max(dot(r, KEY), 0.), 6.)) * s2);
      col += (1. - a) * c; a = 1.; break;
    }
    if (f.d < f.f) {
      if (inFur % 5 == 0) n = nrmF(p);
      if (inFur == 0) { sh = shadow(p + n * .05, KEY, jt); oc = ao(p, n); }
      inFur++;
      float k = clamp(f.d / f.f, 0., 1.);
      vec3 root = p - n * f.d; root.y += f.d * k * .55; root.x += f.d * k * .25 * sin(root.y * 9.);
      float fq = 3.1 / f.f; fq = clamp(fq, 34., 95.);
      float strand = vn(root * fq) * .72 + vn(root * fq * .37 + 7.) * .28;
      float den = smoothstep(.0, .13, strand - mix(.12, .74, k));
      if (f.d < .004) den = 1.;
      if (den > .0) {
        float tone = mix(.62, 1.1, k) * (.86 + .28 * vn(root * fq * .5 + 31.));
        vec3 fn = normalize(n + (vec3(vn(root * fq + 3.), vn(root * fq + 17.), vn(root * fq + 29.)) - .5) * .55);
        vec3 c = light(f.c * tone, fn, v, sh, oc, .4);
        float al = den * .62; if (f.d < .004) al = 1.;
        col += (1. - a) * al * c; a += (1. - a) * al;
      }
      if (a > .985) { col /= a; a = 1.; break; }
      t += min(max(h.d * .9, .002), max(f.f * .085, .0035)) * (inFur == 1 ? .3 + jt : 1.);
    } else t += max(min(h.d, f.d - f.f * .97) * .82, .0025);
    if (t > 10.) break;
  }
  o = vec4(col, a);
}`;

// For finding how far forward the face is at (x, y)
export const PROBE = `
uniform vec2 uAt;
void main() { float t = 3.; for (int i = 0; i < 90; i++) { float d = skull(vec3(uAt, t)).d; if (d < .001) break; t -= d * .8; } o = vec4(t, 0., 0., 1.); }`;

export const FINISH = `#version 300 es
precision highp float; uniform sampler2D uT; uniform float uN; out vec4 o;
void main() {
  vec4 s = texelFetch(uT, ivec2(gl_FragCoord.xy), 0) / uN;
  vec3 c = s.a > 0. ? s.rgb / s.a : vec3(0.);
  c *= .92; c = clamp((c * (2.51 * c + .03)) / (c * (2.43 * c + .59) + .14), 0., 1.);
  c = pow(c, vec3(1. / 2.2));
  o = vec4(mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.12), s.a);
}`;
