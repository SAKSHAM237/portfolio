<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import * as THREE from 'three'
import gsap from 'gsap'
import {
  GLITCH_CHARS,
  isTouchDevice,
  prefersReducedMotion,
  setShockwaveHandler,
} from '../utils/env'
import { blackHoleState } from '../utils/blackHoleState'
import { themeState } from '../utils/themeCycle'

const props = defineProps({
  win: { type: Object, required: true },
  mouse: { type: Object, required: true },
  targetHover: { type: Object, default: null },
  lenis: { type: Object, default: null },
})

const emit = defineEmits(['modeChange'])

const container = ref(null)

const TOUCH_LERP = 9
const TOUCH_STOP_MS = 250
const FIXED_DT = 1 / 120
const MAX_SUBSTEPS = 4
const HOLD_DURATION = 1
const HOLD_SWITCH_THRESHOLD = 0.75
const MAX_SHOCKS = 4
const TARGET_FORCE_MS = 150

let renderer = null
let displayScene = null
let displayCamera = null
let displayMesh = null
let bufferScene = null
let bufferCamera = null
let bufferMesh = null
let isMouseMoving = false
let lastMoveTime = 0
let lastElapsed = 0
let startTimeMs = 0
const smoothMouse = new THREE.Vector2()
const targetMouse = new THREE.Vector2()
const prevMousePx = new THREE.Vector2()
const currMousePx = new THREE.Vector2()
const prevMouseRaw = new THREE.Vector2()
let isTouch = false
let width = -1
let height = -1
let pixelRatio = -1
let accumulator = 0
let rtA = null
let rtB = null
let activeRt = 'bufferA_rt'
let shockIndex = 0
let mode = 0
let isHolding = false
let holdTween = null
let targetWasActive = false
let targetForceUntil = 0
let dprMedia = null

const shocks = Array.from({ length: MAX_SHOCKS }, () => new THREE.Vector4(0, 0, -100, 0))
const targetRect = { x: 0, y: 0, z: 0, w: 0 }

const getPixelRatio = () => (isTouch ? 1 : window.devicePixelRatio)

const displayUniforms = {
  iTime: { value: 0 },
  iResolution: { value: new THREE.Vector3() },
  iChannel0: { value: null },
  iChannel1: { value: null },
  iMouse: { value: new THREE.Vector4() },
  iHold: { value: 0 },
  iGlitch: { value: 0 },
  iGlitchColor: { value: new THREE.Vector3(0.15, 0.18, 0.06) },
  iGlitchColorAmt: { value: 0.6 },
  iThemeGlow: { value: new THREE.Vector3(...themeState.glowNorm) },
  iThemeDeep: { value: new THREE.Vector3(...themeState.deepNorm) },
  iThemeAccent: { value: new THREE.Vector3(...themeState.accentNorm) },
  iThemeBright: { value: new THREE.Vector3(...themeState.accentBrightNorm) },
  iShocks: { value: shocks },
  iShockFibers: { value: null },
  iBHPos: { value: new THREE.Vector2() },
  iBHStrength: { value: 0 },
  iBHVel: { value: new THREE.Vector2() },
  iBHSpin: { value: 0 },
  iCursorNorm: { value: new THREE.Vector2(0.5, 0.5) },
}

const bufferUniforms = {
  iTime: { value: 0 },
  iResolution: { value: new THREE.Vector3() },
  iChannel0: { value: null },
  iChannel1: { value: null },
  iMouse: { value: new THREE.Vector4() },
  iMousePrev: { value: new THREE.Vector2() },
  iTimeDelta: { value: 0 },
  iPixelScale: { value: 1 },
  iTargetRect: { value: new THREE.Vector4(0, 0, 0, 0) },
  iTargetActive: { value: 0 },
  iScroll: { value: 0 },
  iMouseStopped: { value: 0 },
  iTargetLeaving: { value: 0 },
  iIntro: { value: 0 },
  iIntroTurbulence: { value: 1 },
  iIntroDistort: { value: 2.5 },
  iIntroScale: { value: 0.01 },
  iIntroThreshold: { value: 0.0245 },
  iIntroSpeed: { value: 0.15 },
  iIntroBlobsRadius: { value: 1.3 },
  iShocks: { value: shocks },
  iShockFibers: { value: null },
  iBHPos: { value: new THREE.Vector2() },
  iBHStrength: { value: 0 },
}

const shockChunk = `
#define MAX_SHOCKS ${MAX_SHOCKS}
uniform vec4 iShocks[MAX_SHOCKS];
const float SHOCK_OVERSHOOT = 0.72;
const float SHOCK_WIDTH = 0.07;
const float SHOCK_LIFE  = 1.5;
const float SHOCK_STRENGTH = 0.25;
const float SHOCK_FADE_START = 0.;
const float SHOCK_DARKEN = 1.;
uniform sampler2D iShockFibers;
const float SHOCK_FIBER = 0.075;
const float SHOCK_FIBER_SCALE = 1.50;

float shockEase(float t) {
    return 1.0 - pow(1.0 - t, 3.0);
}

vec2 shockField(vec2 fragPx) {
    vec2 f = vec2(0.0);
    vec2 fiberUv = fragPx / iResolution.y * SHOCK_FIBER_SCALE;
    for (int i = 0; i < MAX_SHOCKS; i++) {
        vec4 s = iShocks[i];
        float age = iTime - s.z;
        if (s.w <= 0.0 || age < 0.0 || age > SHOCK_LIFE) continue;
        vec2 d = (fragPx - s.xy) / iResolution.y;
        float dist = length(d);
        float fiber = texture(iShockFibers, fiberUv + fract(s.z * vec2(0.1234, 0.0789))).r;
        float reach = dist * (1.0 - SHOCK_FIBER * (fiber * 2.0 - 1.0));
        vec2 farCorner = max(s.xy, iResolution.xy - s.xy) / iResolution.y;
        float maxRadius = (length(farCorner) * (1.0 + SHOCK_FIBER) + SHOCK_WIDTH * 2.0) * SHOCK_OVERSHOOT;
        float radius = maxRadius * shockEase(age / SHOCK_LIFE);
        float x = (reach - radius) / SHOCK_WIDTH;
        float ring = exp(-x * x);
        ring *= smoothstep(0.0, SHOCK_WIDTH * 2.0, radius);
        float decay = 1.0 - smoothstep(SHOCK_FADE_START, 1.0, age / SHOCK_LIFE);
        f += d / max(dist, 1e-4) * ring * decay * s.w * SHOCK_STRENGTH;
    }
    return f;
}
`

const displayFragmentShader = `
precision highp float;

out vec4 myOutputColor;
uniform vec3 iResolution;
uniform float iTime;
uniform sampler2D iChannel0;
uniform sampler2D iChannel1;
uniform float iHold;
uniform float iGlitch;
uniform vec3 iGlitchColor;
uniform float iGlitchColorAmt;
uniform vec3 iThemeGlow;
uniform vec3 iThemeDeep;
uniform vec3 iThemeAccent;
uniform vec3 iThemeBright;
uniform vec2 iBHPos;
uniform float iBHStrength;
uniform vec2 iBHVel;
uniform float iBHSpin;
uniform vec2 iCursorNorm;

const float range = 3.0;
const float GLITCH_SPEED = 0.6;
${shockChunk}

float random2d(vec2 n) {
    return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453);
}

float randomRange(in vec2 seed, in float mn, in float mx) {
    return mn + random2d(seed) * (mx - mn);
}

float insideRange(float v, float bottom, float top) {
    return step(bottom, v) - step(top, v);
}

float starField(vec2 p) {
    vec2 cell = floor(p);
    vec2 gv = fract(p) - 0.5;
    float rnd = random2d(cell);
    vec2 offs = vec2(rnd - 0.5, fract(rnd * 34.12) - 0.5) * 0.65;
    float d = length(gv - offs);
    float sparkle = smoothstep(0.085, 0.0, d) * step(0.86, rnd);
    return sparkle * (0.65 + 0.35 * sin(iTime * 1.8 + rnd * 40.0));
}

vec3 shade(vec2 uv) {
    vec2 clampedUv = clamp(uv, 0.001, 0.999);
    vec2 invRes = 1.0 / iResolution.xy;
    float gray = texture(iChannel0, clampedUv).r;
    vec2 unit2D = range * invRes;

    float left   = texture(iChannel0, clamp(clampedUv - vec2(unit2D.x, 0.0), 0.001, 0.999)).r;
    float right  = texture(iChannel0, clamp(clampedUv + vec2(unit2D.x, 0.0), 0.001, 0.999)).r;
    float down   = texture(iChannel0, clamp(clampedUv - vec2(0.0, unit2D.y), 0.001, 0.999)).r;
    float up     = texture(iChannel0, clamp(clampedUv + vec2(0.0, unit2D.y), 0.001, 0.999)).r;

    vec3 normal = normalize(vec3(
        right - left,
        down - up,
        pow(gray, 3.0) + 0.001
    ));

    // Dark gravitational liquid wake shading — strictly single active hue blended with black
    vec3 color = iThemeGlow * 0.24 * (1.0 - abs(normal.z));

    const vec3 dir = vec3(0.0, 0.4472136, 0.8944272);
    float ndotl = dot(normal, dir);

    float specular = pow(ndotl * 0.5 + 0.5, 22.0);
    color += mix(iThemeAccent, vec3(0.95), 0.38) * 0.32 * smoothstep(0.35, 1.0, specular);

    float sheenThreshold = mix(0.12, 0.85, iHold);
    float sheenPhase = ndotl * 3.2 - clampedUv.y * 2.4 + iTime * 1.4;
    float sheenWave = 0.55 + 0.45 * sin(sheenPhase);
    color += iThemeGlow * sheenWave * smoothstep(sheenThreshold, 0.0, gray) * 0.36;

    vec2 invDitherSize = 1.0 / vec2(textureSize(iChannel1, 0));
    vec2 ditherUV = gl_FragCoord.xy * invDitherSize;
    float dither = texture(iChannel1, ditherUV).r;

    // Cursor-responsive obsidian gradient matching the original broad black + color blending
    vec2 bgCenter = mix(vec2(0.5), iCursorNorm, 0.28);
    float aspect = iResolution.x / max(iResolution.y, 1.0);
    vec2 centeredBg = (clampedUv - bgCenter) * vec2(aspect, 1.0);
    float bgFrom = mix(1.45, 0.55, iHold);
    float bgTo   = mix(-0.45, -1.35, iHold);
    float bgGrad = smoothstep(bgFrom, bgTo, length(centeredBg));
    vec3 background = iThemeGlow * bgGrad * mix(0.28, 0.095, iHold) + iThemeGlow * mix(0.042, 0.014, iHold);

    // Subtle responsive spotlight around cursor position
    vec2 curDelta = (clampedUv - iCursorNorm) * vec2(aspect, 1.0);
    float curGlow = exp(-dot(curDelta, curDelta) * 5.2);
    background += iThemeGlow * mix(0.095, 0.045, iHold) * curGlow;

    // Delicate warped spacetime grain / starfield dust responsive to cursor lensing
    float dust = starField(clampedUv * vec2(aspect, 1.0) * 18.0 + (iCursorNorm - 0.5) * 0.4);
    dust += starField(clampedUv * vec2(aspect, 1.0) * 32.0 - (iCursorNorm - 0.5) * 0.25) * 0.65;
    background += vec3(dust) * mix(0.24, 0.34, iHold);

    // Faint editorial spacetime contours that bend dramatically near the black hole
    vec2 gridP = clampedUv * vec2(aspect, 1.0) * 14.0;
    vec2 gridF = abs(fract(gridP - 0.5) - 0.5) / max(fwidth(gridP), 0.001);
    float line = 1.0 - min(min(gridF.x, gridF.y), 1.0);
    background += mix(vec3(0.95), iThemeGlow, 0.4) * line * mix(0.045, 0.06, iHold) * (0.35 + curGlow * 1.4);

    background = max(background - dither * 0.055, vec3(0.0));
    color = max(color - dither * 0.075, vec3(0.0));

    return mix(background, clamp(color, 0.0, 1.0), smoothstep(0.03, 0.24, gray) * (0.45 + 0.55 * iBHStrength));
}

void main() {
    vec2 invRes = 1.0 / iResolution.xy;
    vec2 aspectToUv = vec2(iResolution.y / max(iResolution.x, 1.0), 1.0);
    vec2 shock = shockField(gl_FragCoord.xy);
    vec2 uv = (gl_FragCoord.xy - shock * iResolution.y * 0.03) * invRes;

    // Compute Schwarzschild-inspired gravitational lensing around the moving cursor black hole
    vec2 p = (gl_FragCoord.xy - iBHPos) * invRes.y;
    float r = length(p);
    float rs = 0.068 * iBHStrength;
    float bhEnv = smoothstep(0.62 * iBHStrength + 0.04, 0.0, r) * iBHStrength;

    vec2 lensedUv = uv;
    float angle = atan(p.y, p.x);
    vec2 rDir = p / max(r, 1e-4);

    if (iBHStrength > 0.001) {
        // Inverse-square radial deflection + logarithmic vortex twist
        float bend = (rs * rs * 2.1) / max(r * r + 0.0032, 0.0032);
        bend = min(bend, 0.52 * iBHStrength);
        float swirlAng = bhEnv * bhEnv * 1.55;
        float ca = cos(swirlAng);
        float sa = sin(swirlAng);
        vec2 twistedDir = vec2(rDir.x * ca - rDir.y * sa, rDir.x * sa + rDir.y * ca);
        vec2 pullOffset = (rDir * bend * 0.24 + (twistedDir - rDir) * bhEnv * 0.16) * aspectToUv;
        lensedUv = uv + pullOffset;
    }

    vec3 outCol = shade(lensedUv);

    // Spiral accretion streaks & dark gravity well soaking surrounding spacetime
    if (iBHStrength > 0.001) {
        float spiralU = angle * 3.0 - log(max(r, 0.006)) * 4.5 - iBHSpin * 0.95;
        vec2 swirlNoiseUv = vec2(spiralU * 0.18, r * 4.2 - iTime * 0.45);
        float diskNoise = texture(iChannel1, swirlNoiseUv).r;
        float diskNoise2 = texture(iChannel1, swirlNoiseUv * 1.85 + vec2(0.31, iBHSpin * 0.05)).r;
        float filaments = mix(diskNoise, diskNoise2, 0.45);

        // Dark radial soaking halo — turns background around the black hole deeply black
        float soakField = smoothstep(rs * 5.4, rs * 0.88, r) * iBHStrength;
        float darkStreak = smoothstep(0.28, 0.82, filaments) * smoothstep(rs * 4.8, rs * 1.05, r) * iBHStrength;
        outCol *= (1.0 - clamp(soakField * 0.94 + darkStreak * 0.25, 0.0, 0.98));

        // Subtle warped concentric gravitational wave rings rippling inward
        float ripple = sin(r * 58.0 + iBHSpin * 2.1) * 0.5 + 0.5;
        ripple = pow(ripple, 5.0) * smoothstep(rs * 6.5, rs * 1.25, r) * smoothstep(rs * 0.95, rs * 1.65, r);
        outCol += iThemeAccent * ripple * iBHStrength * 0.26;

        // Relativistic photon ring & monochromatic shimmer kissing the event horizon
        float ringDist = (r - rs * 1.15) / max(rs * 0.22, 0.004);
        float photonRing = exp(-ringDist * ringDist) * iBHStrength;
        float doppler = 0.72 + 0.38 * dot(rDir, normalize(iBHVel + vec2(1e-4, 0.0))) * clamp(length(iBHVel) * 0.8, 0.0, 1.0);
        float accretionBand = smoothstep(rs * 0.98, rs * 1.32, r) * (1.0 - smoothstep(rs * 1.4, rs * 3.1, r));
        vec3 spectral = mix(iThemeAccent * 0.95, mix(iThemeBright, vec3(0.95), 0.45), 0.5 + 0.35 * cos(angle * 2.0 - iBHSpin * 0.9));
        outCol += spectral * (photonRing * (0.55 + filaments * 0.35) + accretionBand * smoothstep(0.45, 0.92, filaments) * 0.32) * doppler * iBHStrength;

        // Pure pitch-black Event Horizon Core
        float horizon = smoothstep(rs * 1.05, rs * 0.86, r) * smoothstep(0.015, 0.14, iBHStrength);
        outCol = mix(outCol, vec3(0.0), horizon);
    }

    float amt = iGlitch;
    if (amt > 0.001) {
        float time = floor(iTime * GLITCH_SPEED * 60.0);
        float maxOffset = amt * 0.5;
        for (float i = 0.0; i < 10.0 * amt; i += 1.0) {
            float sliceY = random2d(vec2(time, 2345.0 + i));
            float sliceH = random2d(vec2(time, 9035.0 + i)) * 0.25;
            float hOffset = randomRange(vec2(time, 9625.0 + i), -maxOffset, maxOffset);
            if (insideRange(uv.y, sliceY, fract(sliceY + sliceH)) == 1.0) {
                outCol = shade(vec2(uv.x + hOffset, uv.y));
            }
        }

        float maxColOffset = amt / 6.0;
        vec2 colOffset = vec2(
            randomRange(vec2(time, 9545.0), -maxColOffset, maxColOffset),
            randomRange(vec2(time, 7205.0), -maxColOffset, maxColOffset)
        );
        vec3 rCol = shade(uv + colOffset);
        vec3 bCol = shade(uv - colOffset);
        outCol.r = rCol.r;
        outCol.b = bCol.b;
        outCol = mix(outCol, iGlitchColor, amt * iGlitchColorAmt);
    }

    float shockMask = clamp(length(shock) / SHOCK_STRENGTH, 0.0, 1.0);
    outCol *= 1.0 - shockMask * SHOCK_DARKEN;

    myOutputColor = vec4(clamp(outCol, 0.0, 1.0), 1.0);
}
`

const bufferFragmentShader = `
precision highp float;

out vec4 myOutputColor;
uniform vec3 iResolution;
uniform float iTime;
uniform sampler2D iChannel0;
uniform sampler2D iChannel1;
uniform vec4 iMouse;
uniform vec2 iMousePrev;
uniform float iTimeDelta;
uniform float iPixelScale;
uniform vec4 iTargetRect;
uniform float iTargetActive;
uniform float iScroll;
uniform float iMouseStopped;
uniform float iTargetLeaving;
uniform float iIntro;
uniform float iIntroTurbulence;
uniform float iIntroDistort;
uniform float iIntroScale;
uniform float iIntroThreshold;
uniform float iIntroSpeed;
uniform float iIntroBlobsRadius;
uniform vec2 iBHPos;
uniform float iBHStrength;

const float speed = .01;
const float scale = .075;
const float fade = 1.15;
const float strength = 1.85;
const float baseRange = 6.0;
${shockChunk}

vec3 fbm(vec3 p) {
    vec3 result = vec3(0.0);
    float amplitude = 0.5;
    float invAmplitude = 2.0;
    float z = p.z * 0.2;
    float fractZ = fract(z);

    vec2 p_uv1 = p.xy + vec2(z, 0.0);
    vec2 p_uv2 = p.xy + vec2(0.0, z);

    for (float i = 0.0; i < 3.0; i++) {
        vec3 n1 = texture(iChannel0, p_uv1 * invAmplitude).rgb;
        vec3 n2 = texture(iChannel0, p_uv2 * invAmplitude).rgb;
        result += mix(n1, n2, fractZ) * amplitude;

        amplitude *= 0.33333333;
        invAmplitude *= 3.0;
    }
    return result;
}

void main() {
    float invResY = 1.0 / iResolution.y;
    vec2 invAspect = vec2(iResolution.y / iResolution.x, 1.0);

    vec2 uv = gl_FragCoord.xy / iResolution.xy;
    vec2 uvCentered = (gl_FragCoord.xy - 0.5 * iResolution.xy) * invResY;

    vec2 mouse = (iMouse.xy - 0.5 * iResolution.xy) * invResY;

    float useMouse = step(0.5, iMouse.z) * (1.0 - iIntro);
    vec2 pos = mix(mouse, vec2(0.0), iIntro);

    float bhBrush = iBHStrength * (1.0 - iIntro);
    float brushActive = max(bhBrush, iIntro);

    vec2 dirMouse = uvCentered - mouse;
    float distMouse = length(dirMouse);
    float mouseForce = smoothstep(0.2, 0.0, distMouse) * useMouse;

    vec2 mousePrev = (iMousePrev - 0.5 * iResolution.xy) * invResY;
    vec2 posPrev = mix(mousePrev, vec2(0.0), iIntro);

    vec2 segA = posPrev * max(brushActive, useMouse);
    vec2 segAB = pos * max(brushActive, useMouse) - segA;
    float segH = clamp(dot(uvCentered - segA, segAB) / max(dot(segAB, segAB), 1e-6), 0.0, 1.0);
    vec2 p = uvCentered - (segA + segAB * segH);

    // Inward gravitational spiral vortex advection toward the moving black hole
    vec2 dBH = (gl_FragCoord.xy - iBHPos) * invResY;
    float distBH = length(dBH);
    vec2 dirBH = dBH / max(distBH, 1e-4);
    vec2 perpBH = vec2(-dirBH.y, dirBH.x);
    float pullEnv = smoothstep(0.42 * iBHStrength + 0.04, 0.0, distBH) * iBHStrength * (1.0 - iIntro);
    float swirlEnv = smoothstep(0.36 * iBHStrength + 0.03, 0.015, distBH) * iBHStrength * (1.0 - iIntro);
    vec2 vortexAdvect = (dirBH * 0.016 * pullEnv - perpBH * 0.010 * swirlEnv) * invAspect;
    uv += vortexAdvect * (1.0 - iTargetActive * 0.65);

    vec2 unit2D = (baseRange / 472.0) * invAspect;

    float center = texture(iChannel1, uv).r;
    float left   = texture(iChannel1, uv - vec2(unit2D.x, 0.0)).r;
    float right  = texture(iChannel1, uv + vec2(unit2D.x, 0.0)).r;
    float down   = texture(iChannel1, uv - vec2(0.0, unit2D.y)).r;
    float up     = texture(iChannel1, uv + vec2(0.0, unit2D.y)).r;

    float z = center * center + 0.001;
    vec2 normalXY = vec2(left - right, down - up);
    float len = sqrt(dot(normalXY, normalXY) + z * z);
    vec2 normal_xy = normalXY / len;
    vec2 distortion = -normal_xy + (dirMouse * mouseForce * 30.0) * iTargetActive;

    float turbulenceBoost = mix(1.0, iIntroTurbulence, iIntro);
    vec3 spice = fbm(vec3(uvCentered * scale * turbulenceBoost, iTime * speed * turbulenceBoost));
    float angle = spice.x * 12.566;
    vec2 offsetSpice = vec2(cos(angle), sin(angle));

    float distScale = (strength - iTargetActive * 0.75 + iTargetLeaving * 0.25 + iIntro * iIntroDistort) * invResY;
    distScale *= mix(1.0, iPixelScale, iTargetActive);
    uv += (distortion + offsetSpice) * invAspect * distScale;

    vec2 shock = shockField(gl_FragCoord.xy);
    uv -= shock * invAspect * 25.0 * invResY;

    vec4 frame = texture(iChannel1, uv);

    float radius = mix(0.08, 0.12, 1.0 - frame.r);
    float noisyRadius = (1.0 - iTargetActive) * (radius + (spice.y - 0.5) * 0.05);
    float paint = 1.0 - smoothstep(noisyRadius * 0.2, noisyRadius, length(p));
    paint *= (0.5 + spice.z * 0.5) * brushActive;

    float introBlobs = 0.0;
    if (iIntro > 0.0) {
        vec3 introNoise = fbm(vec3(uvCentered * iIntroScale, iTime * iIntroSpeed + 50.0));
        introBlobs = smoothstep(iIntroThreshold - 0.15, iIntroThreshold + 0.15, introNoise.x);

        float distFromCenter = length(uvCentered);
        float envelopeRadius = iIntro * iIntroBlobsRadius;
        float radialEnvelope = float(distFromCenter < envelopeRadius);
        introBlobs *= radialEnvelope;
    }

    float finalValue = 0.0;
    bool isMasked = false;

    if (iTargetActive > 0.5) {
        float phaseShift = spice.x * 200.0;
        float localPulse = sin(iTime * 3.0 + phaseShift) * 0.012;
        vec2 wobble = spice.xy * 0.05;
        vec2 targetSize = (iTargetRect.zw * 0.5) * invResY + localPulse;
        vec2 targetCenter = ((iTargetRect.xy + iTargetRect.zw * 0.5) - 0.5 * iResolution.xy) * invResY;
        vec2 pBox = uvCentered - targetCenter + wobble;

        if (all(lessThan(abs(pBox), targetSize))) {
            isMasked = true;

            float startX = (useMouse > 0.5)
                ? clamp(mouse.x, targetCenter.x - targetSize.x, targetCenter.x + targetSize.x)
                : targetCenter.x;

            float fragX = uvCentered.x;
            float side = sign(fragX - startX);

            float neighborFragX = fragX - unit2D.x * side;

            vec2 neighborPBox = vec2(neighborFragX - targetCenter.x, pBox.y);

            float neighborOffset = 0.001 + (0.003 * iMouseStopped);
            float neighbor = texture(iChannel1, uv + vec2(neighborOffset, 0.0)).r +
                              texture(iChannel1, uv - vec2(neighborOffset, 0.0)).r +
                              texture(iChannel1, uv + vec2(0.0, neighborOffset)).r +
                              texture(iChannel1, uv - vec2(0.0, neighborOffset)).r;

            float distFromStart = abs(fragX - startX);
            float reachThreshold = mix(0.6, 0.1, smoothstep(0.0, targetSize.x, distFromStart * (1.0 - neighbor)));

            float neighborInBox = smoothstep(reachThreshold, reachThreshold - 0.1, 1.0 - neighbor)
                                * float(all(lessThan(abs(neighborPBox), targetSize)));

            float propagation = smoothstep(0.0, 0.9, neighbor * neighborInBox);

            float mouseInput = smoothstep(0.08, 0.0, abs(fragX - startX)) * useMouse;

            float growthFactor = max(mouseInput, propagation);

            float boxWidth = targetSize.x * 2.0;
            float horizDist = abs(fragX - startX) / boxWidth;
            float resistance = smoothstep(0.0, 1.0, horizDist);

            float colonizationSpeed = (20.12 + spice.z * 0.1) * (1.0 - resistance * 0.6);

            float growth = mix(frame.r, 1.0, growthFactor * colonizationSpeed);
            finalValue = growth - 0.002 - (iScroll * 0.1);
        }
    }

    if (!isMasked) {
        float dynamicFade = fade + iScroll * 0.25 + iTargetLeaving * 1.0 + (1.0 - iBHStrength) * 2.25;
        finalValue = max(max(paint, introBlobs), frame.r - iTimeDelta * dynamicFade);
        finalValue = max(finalValue, length(shock) * 0.5);
    }

    myOutputColor = vec4(clamp(finalValue, 0.0, 1.0));
}
`

const vertexShader = `
precision highp float;

in vec3 position;

void main() {
    gl_Position = vec4(position, 1.0);
}
`

function syncMouseUniforms() {
  displayUniforms.iMouse.value.x = smoothMouse.x
  displayUniforms.iMouse.value.y = height - smoothMouse.y
  const dpr = getPixelRatio()
  bufferUniforms.iMouse.value.x = smoothMouse.x * dpr
  bufferUniforms.iMouse.value.y = height * dpr - smoothMouse.y * dpr
}

function onMouseUpdate() {
  const mx = props.mouse.value.x
  const my = props.mouse.value.y
  if (isTouch) {
    if (!isMouseMoving) {
      smoothMouse.set(mx, my)
      prevMouseRaw.copy(smoothMouse)
    }
    targetMouse.set(mx, my)
    isMouseMoving = true
    lastMoveTime = performance.now()
  } else {
    smoothMouse.x = mx
    smoothMouse.y = my
    if (!isMouseMoving) prevMouseRaw.copy(smoothMouse)
    syncMouseUniforms()
    isMouseMoving = true
    lastMoveTime = performance.now()
  }
}

function watchDpr() {
  dprMedia?.removeEventListener('change', onDprChange)
  dprMedia = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`)
  dprMedia.addEventListener('change', onDprChange)
}

function onDprChange() {
  resize()
  watchDpr()
}

function resize() {
  if (!container.value || !renderer) return
  const w = container.value.clientWidth
  const h = container.value.clientHeight
  const dpr = getPixelRatio()
  if (w !== width || h !== height || dpr !== pixelRatio) {
    width = w
    height = h
    pixelRatio = dpr
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    displayUniforms.iResolution.value.set(w * dpr, h * dpr, 1)
    bufferUniforms.iResolution.value.set(w * dpr, h * dpr, 1)
    bufferUniforms.iPixelScale.value = isTouch ? 1 : dpr / 2
    rtA.setSize(w * dpr, h * dpr)
    rtB.setSize(w * dpr, h * dpr)
  }
}

function onTargetHoverChange(el) {
  if (!renderer) return
  if (el) {
    const rect = el.getBoundingClientRect()
    const dpr = getPixelRatio()
    const scrollPx = window.scrollY * dpr
    const leftPx = rect.left * dpr
    const bottomPx = (height - rect.bottom) * dpr - scrollPx
    const widthPx = rect.width * dpr
    const heightPx = rect.height * 0.3 * dpr
    let startY
    let startH
    if (targetWasActive) {
      startY = targetRect.y
      startH = targetRect.w
    } else {
      targetWasActive = true
      targetForceUntil = performance.now() + TARGET_FORCE_MS
      startY = (height - props.mouse.value.y) * dpr - scrollPx
      startH = 0
      targetRect.y = startY
      targetRect.x = leftPx
      targetRect.z = widthPx
    }
    const tl = gsap
      .timeline({ paused: true })
      .to(targetRect, {
        x: leftPx,
        w: startY + startH - bottomPx,
        duration: 2.6,
        ease: 'none',
        overwrite: true,
      })
      .to(targetRect, {
        y: bottomPx,
        z: widthPx,
        w: heightPx,
        duration: 1.1,
        ease: 'none',
        overwrite: true,
      })
    tl.tweenTo(tl.duration(), { ease: 'expo.out' })
    gsap.to(bufferUniforms.iTargetActive, {
      value: 1,
      duration: 0.03,
      ease: 'power2.out',
      overwrite: true,
    })
  } else {
    gsap.to(bufferUniforms.iTargetLeaving, {
      value: 1,
      duration: 0,
      overwrite: true,
      onComplete: () => {
        gsap.to(bufferUniforms.iTargetLeaving, {
          value: 0,
          duration: 1,
          ease: 'none',
          overwrite: true,
        })
      },
    })
    gsap.to(bufferUniforms.iTargetActive, {
      value: 0,
      duration: 0.03,
      ease: 'power2.out',
      overwrite: true,
    })
    targetWasActive = false
  }
}

function renderBufferPass() {
  const delta = (!isMouseMoving && props.targetHover ? 1 : 0) - bufferUniforms.iMouseStopped.value
  const speed = delta > 0 ? 2.4 : 0.04
  bufferUniforms.iMouseStopped.value += delta * speed
  const readRt = activeRt === 'bufferA_rt' ? rtA : rtB
  const writeRt = activeRt === 'bufferA_rt' ? rtB : rtA
  bufferUniforms.iChannel1.value = readRt.texture
  renderer.setRenderTarget(writeRt)
  renderer.render(bufferScene, bufferCamera)
  displayUniforms.iChannel0.value = writeRt.texture
  activeRt = activeRt === 'bufferA_rt' ? 'bufferB_rt' : 'bufferA_rt'
}

function tick() {
  if (!renderer) return
  const elapsed = (performance.now() - startTimeMs) * 0.001
  const dt = elapsed - lastElapsed
  lastElapsed = elapsed

  if (isTouch) {
    if (isMouseMoving) {
      smoothMouse.lerp(targetMouse, 1 - Math.exp(-dt * TOUCH_LERP))
      syncMouseUniforms()
    }
    if (performance.now() - lastMoveTime > TOUCH_STOP_MS && smoothMouse.distanceTo(targetMouse) < 1) {
      isMouseMoving = false
    }
  } else if (performance.now() - lastMoveTime > 50) {
    isMouseMoving = false
  }

  const dpr = getPixelRatio()
  displayUniforms.iTime.value = elapsed
  displayUniforms.iMouse.value.z = isMouseMoving ? 1 : 0
  displayUniforms.iThemeGlow.value.set(
    themeState.glowNorm[0],
    themeState.glowNorm[1],
    themeState.glowNorm[2],
  )
  displayUniforms.iThemeDeep.value.set(
    themeState.deepNorm[0],
    themeState.deepNorm[1],
    themeState.deepNorm[2],
  )
  displayUniforms.iThemeAccent.value.set(
    themeState.accentNorm[0],
    themeState.accentNorm[1],
    themeState.accentNorm[2],
  )
  displayUniforms.iThemeBright.value.set(
    themeState.accentBrightNorm[0],
    themeState.accentBrightNorm[1],
    themeState.accentBrightNorm[2],
  )
  displayUniforms.iGlitchColor.value.set(
    themeState.deepNorm[0] * 0.45,
    themeState.deepNorm[1] * 0.45,
    themeState.deepNorm[2] * 0.45,
  )

  // Sync shared black hole state strictly so WebGL background, DOM pull, and foreground void match 1:1
  const bhX = blackHoleState.x * dpr
  const bhY = height * dpr - blackHoleState.y * dpr
  const bhEnergy = blackHoleState.energy
  displayUniforms.iBHPos.value.set(bhX, bhY)
  displayUniforms.iBHStrength.value = bhEnergy
  displayUniforms.iBHVel.value.set(blackHoleState.vx / 900, -blackHoleState.vy / 900)
  displayUniforms.iBHSpin.value = blackHoleState.spinAngle
  if (width > 0 && height > 0) {
    const targetNormX = Math.max(0, Math.min(1, blackHoleState.hasMoved ? blackHoleState.x / width : 0.5))
    const targetNormY = Math.max(0, Math.min(1, blackHoleState.hasMoved ? 1 - blackHoleState.y / height : 0.5))
    const kCur = 1 - Math.exp(-Math.min(dt, 0.05) * 6.0)
    displayUniforms.iCursorNorm.value.x += (targetNormX - displayUniforms.iCursorNorm.value.x) * kCur
    displayUniforms.iCursorNorm.value.y += (targetNormY - displayUniforms.iCursorNorm.value.y) * kCur
  }
  bufferUniforms.iBHPos.value.set(bhX, bhY)
  bufferUniforms.iBHStrength.value = bhEnergy

  const forceHover = !isTouch && !!props.targetHover && performance.now() < targetForceUntil
  bufferUniforms.iMouse.value.z = isMouseMoving || forceHover ? 1 : 0
  bufferUniforms.iTimeDelta.value = FIXED_DT
  bufferUniforms.iTargetRect.value.set(
    targetRect.x,
    targetRect.y + window.scrollY * dpr,
    targetRect.z,
    targetRect.w,
  )
  bufferUniforms.iScroll.value = props.lenis?.isScrolling ? (isTouch ? 0 : 1) : 0

  accumulator = Math.min(accumulator + dt, FIXED_DT * MAX_SUBSTEPS)
  const steps = Math.round(accumulator / FIXED_DT)
  accumulator -= steps * FIXED_DT

  prevMousePx.set(prevMouseRaw.x * dpr, height * dpr - prevMouseRaw.y * dpr)
  currMousePx.set(smoothMouse.x * dpr, height * dpr - smoothMouse.y * dpr)
  if (steps > 0) prevMouseRaw.copy(smoothMouse)

  for (let i = 0; i < steps; i++) {
    bufferUniforms.iTime.value = elapsed - (steps - 1 - i) * FIXED_DT
    bufferUniforms.iMousePrev.value.lerpVectors(prevMousePx, currMousePx, i / steps)
    const t = (i + 1) / steps
    bufferUniforms.iMouse.value.x = prevMousePx.x + (currMousePx.x - prevMousePx.x) * t
    bufferUniforms.iMouse.value.y = prevMousePx.y + (currMousePx.y - prevMousePx.y) * t
    renderBufferPass()
  }

  renderer.setRenderTarget(null)
  renderer.render(displayScene, displayCamera)
}

function triggerGlitch(amount = 0.85, duration = 0.85) {
  if (prefersReducedMotion()) return
  gsap.killTweensOf(displayUniforms.iGlitch)
  displayUniforms.iGlitch.value = amount
  gsap.to(displayUniforms.iGlitch, {
    value: 0,
    duration,
    ease: 'power3.out',
    overwrite: true,
  })

  const inViewport = (el) => {
    const r = el.getBoundingClientRect()
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight
  }
  const speeds = [0.6, 0.4, 0.5, 0.6, 0.2, 0.3, 0.6, 0.2]

  gsap.utils.toArray('.glitch-text').forEach((el, i) => {
    if (!inViewport(el)) return
    const text = el.textContent
    gsap.to(el, {
      scrambleText: { text, chars: GLITCH_CHARS, speed: speeds[i % speeds.length], tweenLength: false },
      duration: 1,
      ease: 'expo.inOut',
    })
  })

  gsap.utils.toArray('.glitch-text-inner').forEach((el, i) => {
    if (!inViewport(el)) return
    const html = el.innerHTML
    gsap.to(el, {
      scrambleText: { text: html, chars: GLITCH_CHARS, speed: speeds[i % speeds.length], tweenLength: false },
      duration: 1,
      ease: 'expo.inOut',
    })
  })
}

function initScene() {
  const w = container.value.clientWidth
  const h = container.value.clientHeight
  const dpr = getPixelRatio()

  holdTween = gsap.to(displayUniforms.iHold, {
    value: 1,
    duration: HOLD_DURATION,
    ease: 'power2.inOut',
    paused: true,
    onUpdate: () => {
      const val = displayUniforms.iHold.value
      document.documentElement.style.setProperty('--webgl-hold', val.toFixed(3))
      if (holdTween.reversed()) {
        if (mode === 1 && val <= 0.25) {
          mode = 0
          blackHoleState.mode = 0
          triggerGlitch()
          emit('modeChange', mode)
        }
      } else if (mode === 0 && val >= HOLD_SWITCH_THRESHOLD) {
        mode = 1
        blackHoleState.mode = 1
        triggerGlitch()
        emit('modeChange', mode)
      }
    },
  })

  displayScene = new THREE.Scene()
  displayCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  displayCamera.position.z = 1

  const quadGeo = new THREE.PlaneGeometry(2, 2)
  displayMesh = new THREE.Mesh(
    quadGeo,
    new THREE.RawShaderMaterial({
      uniforms: displayUniforms,
      vertexShader,
      fragmentShader: displayFragmentShader,
      glslVersion: THREE.GLSL3,
    }),
  )
  displayScene.add(displayMesh)

  bufferScene = new THREE.Scene()
  bufferCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  bufferCamera.position.z = 1
  bufferMesh = new THREE.Mesh(
    quadGeo,
    new THREE.RawShaderMaterial({
      uniforms: bufferUniforms,
      vertexShader,
      fragmentShader: bufferFragmentShader,
      glslVersion: THREE.GLSL3,
    }),
  )
  bufferScene.add(bufferMesh)

  const loader = new THREE.TextureLoader()
  const noise5 = loader.load('/textures/test-noise-5.png')
  noise5.wrapS = THREE.MirroredRepeatWrapping
  noise5.wrapT = THREE.MirroredRepeatWrapping
  bufferUniforms.iChannel0.value = noise5

  const noise6 = loader.load('/textures/test-noise-6.jpg')
  noise6.wrapS = THREE.MirroredRepeatWrapping
  noise6.wrapT = THREE.MirroredRepeatWrapping
  displayUniforms.iChannel1.value = noise6
  displayUniforms.iShockFibers.value = noise6
  bufferUniforms.iShockFibers.value = noise6

  renderer = new THREE.WebGLRenderer({
    powerPreference: 'high-performance',
    depth: false,
    stencil: false,
  })
  renderer.setPixelRatio(dpr)
  container.value.appendChild(renderer.domElement)
  renderer.domElement.style.display = 'block'
  renderer.domElement.style.width = '100%'
  renderer.domElement.style.height = '100%'

  const rtOpts = {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RedFormat,
    type: THREE.HalfFloatType,
    depthBuffer: false,
  }
  rtA = new THREE.WebGLRenderTarget(w, h, rtOpts)
  rtB = new THREE.WebGLRenderTarget(w, h, rtOpts)

  displayUniforms.iMouse.value.set(w * 0.5, h * 0.5, 0, 0)
  bufferUniforms.iMouse.value.set(w * 0.5 * dpr, h * 0.5 * dpr, 0, 0)

  resize()
  startTimeMs = performance.now()
  lastElapsed = 0
}

const isInteractiveTarget = (target) =>
  target instanceof Element &&
  !!target.closest('a, button, input, textarea, select, label, [role="button"], .clickable')

function onMouseDown(e) {
  if (e.button !== 0 || isInteractiveTarget(e.target) || !holdTween) return
  isHolding = true
  document.documentElement.classList.add('is-holding')
  window.getSelection()?.removeAllRanges()
  if (mode === 0) holdTween.play()
  else holdTween.reverse()
}

function onSelectStart(e) {
  if (isHolding) e.preventDefault()
}

function onMouseUp() {
  if (!isHolding) return
  isHolding = false
  document.documentElement.classList.remove('is-holding')
  if (holdTween?.isActive()) {
    if (mode === 0) holdTween.reverse()
    else holdTween.play()
  }
}

function toggleMode() {
  if (!holdTween) return
  const goingToDark = holdTween.isActive() ? !holdTween.reversed() : mode === 1
  if (goingToDark) holdTween.reverse()
  else holdTween.play()
}

function triggerShockwave(x, y, strength = 1) {
  if (prefersReducedMotion() || height < 0) return
  const dpr = getPixelRatio()
  shocks[shockIndex].set(x * dpr, (height - y) * dpr, lastElapsed, strength)
  shockIndex = (shockIndex + 1) % MAX_SHOCKS
}

defineExpose({ toggleMode, triggerShockwave })

watch(() => props.win, () => resize())
watch(() => props.mouse.value, () => onMouseUpdate())
watch(() => props.targetHover, (el) => onTargetHoverChange(el))

onMounted(() => {
  isTouch = isTouchDevice()
  initScene()
  gsap.ticker.add(tick)
  watchDpr()
  setShockwaveHandler(triggerShockwave)
  document.body.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('dragend', onMouseUp)
  document.addEventListener('selectstart', onSelectStart)
})

onUnmounted(() => {
  gsap.ticker.remove(tick)
  setShockwaveHandler(null)
  dprMedia?.removeEventListener('change', onDprChange)
  document.body.removeEventListener('mousedown', onMouseDown)
  window.removeEventListener('mouseup', onMouseUp)
  window.removeEventListener('dragend', onMouseUp)
  document.removeEventListener('selectstart', onSelectStart)
  document.documentElement.classList.remove('is-holding')
  holdTween?.kill()
  gsap.killTweensOf([
    displayUniforms.iGlitch,
    bufferUniforms.iTargetActive,
    bufferUniforms.iTargetLeaving,
    targetRect,
  ])
  displayMesh?.geometry.dispose()
  displayMesh?.material.dispose()
  bufferMesh?.material.dispose()
  bufferUniforms.iChannel0.value?.dispose()
  displayUniforms.iChannel1.value?.dispose()
  rtA?.dispose()
  rtB?.dispose()
  renderer?.dispose()
  renderer?.forceContextLoss()
})
</script>

<template>
  <div>
    <div ref="container" class="fixed -z-1 top-[0px] left-[0px] w-svw h-lvh"></div>
  </div>
</template>
