#version 300 es
// Metaballs → tone 0–1 → 4×4 ordered (Bayer) dither, drawn as round dots on a grid.
precision highp float;

uniform vec2 uRes;        // canvas size in device px
uniform float uCell;      // grid step in device px
uniform vec3 uBlobs[6];   // x, y (0–1, y up), radius (share of the short side)
uniform int uCount;
uniform vec3 uBg;
uniform vec3 uDot;
out vec4 outColor;

const float BAYER[16] = float[16](
   0.0,  8.0,  2.0, 10.0,
  12.0,  4.0, 14.0,  6.0,
   3.0, 11.0,  1.0,  9.0,
  15.0,  7.0, 13.0,  5.0);

float field(vec2 p) {
  float s = min(uRes.x, uRes.y);
  float f = 0.0;
  for (int i = 0; i < 6; i++) {
    if (i >= uCount) break;
    vec2 d = (p - uBlobs[i].xy * uRes) / s;
    float r = uBlobs[i].z;
    f += r * r / max(dot(d, d), 1e-5);
  }
  return f;
}

void main() {
  vec2 cell = floor(gl_FragCoord.xy / uCell);
  vec2 center = (cell + 0.5) * uCell;
  // Tone from the field at the cell center: soft edge around the iso line f = 1.
  float tone = smoothstep(0.35, 1.4, field(center));
  int bi = int(mod(cell.x, 4.0)) + int(mod(cell.y, 4.0)) * 4;
  float threshold = (BAYER[bi] + 0.5) / 16.0;
  float on = step(threshold, tone);
  // Round dot, antialiased by one device px.
  float r = uCell * 0.32;
  float d = length(gl_FragCoord.xy - center);
  float dotMask = on * (1.0 - smoothstep(r - 0.75, r + 0.75, d));
  outColor = vec4(mix(uBg, uDot, dotMask), 1.0);
}
