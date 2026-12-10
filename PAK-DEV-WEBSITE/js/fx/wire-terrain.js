/* Wire Terrain, adapted from the supplied Originkit component for PAK DEV.
 * Vanilla WebGL1, no dependencies. Differences from the original:
 *  - sized by its host element (no fixed minimum size)
 *  - sun disc kept, soft sun haze removed (brand: no glows)
 *  - renders only while on screen and the tab is visible; one still frame for reduced motion
 *  - pointer input is read from a separate element (the footer) so the canvas can sit behind content
 *  - lighter lattice and pixel ratio on small screens; context loss, compile and link failures call onFail
 *  - all GL resources and listeners are released by destroy()
 */
import { watchActive, watchReduced, reducedMotion, hex, isSmallScreen } from './core.js'

const DEPTH = 60
const HALF_X = 64
const BACK = 10
const FOG_NEAR = 14
const FOG_FAR = 46
const FLIGHT_RATE = 4
const EYE_HEIGHT = 1.7
const RIDGE = 4.2
const VALLEY = 3
const FOV = (58 * Math.PI) / 180
const SUN_ELEV = 0.02
const SUN_RADIUS = 0.22
const BASE_PITCH = (6.5 * Math.PI) / 180
const STEER_YAW = (11 * Math.PI) / 180
const STEER_LIFT = 0.8
const DEG = Math.PI / 180

const TERRAIN_VERT = (p) => `
precision ${p} float;
attribute vec3 aP;
uniform float uCamZ;
uniform vec3 uCam;
uniform vec3 uR0;
uniform vec3 uR1;
uniform vec3 uR2;
uniform vec4 uProj;
uniform float uAmp;
uniform vec2 uNudge;
varying float vFog;
varying float vDist;

float hash(vec2 c) {
    return fract(sin(dot(c, vec2(127.1, 311.7))) * 43758.5453);
}
float vnoise(vec2 p, float period) {
    vec2 i = floor(p);
    vec2 f = p - i;
    vec2 u = f * f * (3.0 - 2.0 * f);
    float z0 = mod(i.y, period);
    float z1 = mod(i.y + 1.0, period);
    float a = hash(vec2(i.x, z0));
    float b = hash(vec2(i.x + 1.0, z0));
    float c = hash(vec2(i.x, z1));
    float d = hash(vec2(i.x + 1.0, z1));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float height(float x, float z) {
    float n = vnoise(vec2(x, z) / 6.0, ${(DEPTH / 6).toFixed(1)}) * 0.6
            + vnoise(vec2(x, z) / 3.0, ${(DEPTH / 3).toFixed(1)}) * 0.27
            + vnoise(vec2(x, z) / 1.5, ${(DEPTH / 1.5).toFixed(1)}) * 0.13;
    float ax = abs(x);
    float side = smoothstep(${VALLEY.toFixed(1)}, ${(VALLEY + 13).toFixed(1)}, ax);
    return uAmp * (side * (pow(n, 1.6) * 2.1 + 0.55 * ax / ${HALF_X.toFixed(1)}) + 0.1 * (n - 0.5));
}

void main() {
    float relA = mod(aP.y - uCamZ + ${BACK.toFixed(1)}, ${DEPTH.toFixed(1)}) - ${BACK.toFixed(1)};
    float zr = relA + aP.z;
    float h = height(aP.x, uCamZ + zr);
    vec3 q = vec3(aP.x - uCam.x, h - uCam.y, zr);
    vec3 v = vec3(dot(uR0, q), dot(uR1, q), dot(uR2, q));
    float dist = length(vec2(q.x * 0.55, zr));
    vDist = dist;
    vFog = 1.0 - smoothstep(${FOG_NEAR.toFixed(1)}, ${FOG_FAR.toFixed(1)}, dist);
    gl_Position = vec4(v.x * uProj.x, v.y * uProj.y, uProj.z * v.z + uProj.w, v.z);
    gl_Position.xy += uNudge * v.z;
}
`

const TERRAIN_FRAG = (p) => `
precision ${p} float;
uniform vec4 uColor;
uniform float uSolid;
varying float vFog;
varying float vDist;
void main() {
    float fillFog = 1.0 - smoothstep(${(FOG_FAR - 5).toFixed(1)}, ${FOG_FAR.toFixed(1)}, vDist);
    float a = uColor.a * mix(vFog, fillFog, uSolid);
    gl_FragColor = vec4(uColor.rgb, a);
}
`

const SKY_VERT = `
attribute vec3 aP;
void main() { gl_Position = vec4(aP.xy, 0.0, 1.0); }
`

/* Sun disc with horizontal bands. The original's soft haze around the disc is removed. */
const SKY_FRAG = (p) => `
precision ${p} float;
uniform vec2 uRes;
uniform vec3 uUp;
uniform vec2 uFocal;
uniform vec3 uSun;
uniform float uBandT;
uniform vec3 uBg;
uniform vec4 uAccent;

void main() {
    vec2 p = gl_FragCoord.xy;
    vec3 col = uBg;
    float R = max(uSun.z, 1.0);
    vec2 dv = p - uSun.xy;
    float d = length(dv);

    float disc = clamp(R - d + 0.5, 0.0, 1.0);
    float yy = (uSun.y - p.y) / R;
    float period = max(R * 0.11, 3.0);
    float s = fract((uSun.y - p.y) / period + uBandT) * period;
    float cut = clamp((yy + 0.3) * 0.5, 0.0, 0.8) * period;
    float band = yy > -0.3 ? clamp(s - cut + 0.5, 0.0, 1.0) : 1.0;
    vec3 sunTop = mix(uAccent.rgb, vec3(1.0, 0.93, 0.78), 0.32);
    vec3 sunCol = mix(sunTop, uAccent.rgb * 0.9, clamp(yy * 0.5 + 0.5, 0.0, 1.0));
    col = mix(col, sunCol, disc * band * uAccent.a);

    gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl, type, src) {
  const sh = gl.createShader(type)
  if (!sh) throw new Error('shader')
  gl.shaderSource(sh, src)
  gl.compileShader(sh)
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh)
    gl.deleteShader(sh)
    throw new Error('compile: ' + log)
  }
  return sh
}

function link(gl, vsSrc, fsSrc) {
  const v = compile(gl, gl.VERTEX_SHADER, vsSrc)
  const f = compile(gl, gl.FRAGMENT_SHADER, fsSrc)
  const prog = gl.createProgram()
  gl.attachShader(prog, v)
  gl.attachShader(prog, f)
  gl.bindAttribLocation(prog, 0, 'aP')
  gl.linkProgram(prog)
  gl.deleteShader(v)
  gl.deleteShader(f)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const log = gl.getProgramInfoLog(prog)
    gl.deleteProgram(prog)
    throw new Error('link: ' + log)
  }
  return prog
}

function buildLattice(rows) {
  const s = DEPTH / rows
  const nx = Math.max(2, 2 * Math.round(HALF_X / s))
  const tris = new Float32Array(nx * rows * 18)
  const lines = new Float32Array(nx * rows * 12)
  let t = 0
  let l = 0
  for (let j = 0; j < rows; j++) {
    const z0 = j * s
    for (let i = 0; i < nx; i++) {
      const x0 = -HALF_X + (i + 0.5) * s
      const x1 = x0 + s
      tris.set([x0, z0, 0, x1, z0, 0, x1, z0, s, x0, z0, 0, x1, z0, s, x0, z0, s], t)
      t += 18
      lines.set([x0, z0, 0, x1, z0, 0, x0, z0, 0, x0, z0, s], l)
      l += 12
    }
  }
  return { tris, lines }
}

/**
 * @param {HTMLElement} host        element that receives the canvas (sized by CSS)
 * @param {object} o
 * @param {HTMLElement} [o.pointerHost]  element whose pointer movement steers the camera
 * @param {boolean} [o.small]       lighter settings for phones / low power
 * @param {function} [o.onFail]     called once if WebGL cannot run
 * @param {function} [o.onReady]    called after the first frame is drawn
 */
export function createWireTerrain(host, o = {}) {
  const cfg = {
    background: o.background || '#0B0C0E',
    lineColor: o.lineColor || '#B25410',
    lineAlpha: o.lineAlpha == null ? 0.85 : o.lineAlpha,
    accent: o.accent || '#E57921',
    rows: o.rows || (o.small ? 44 : 96),
    speed: o.speed == null ? 70 : o.speed,
    relief: 100,
    sunSize: 100,
    sunAlpha: o.sunAlpha == null ? 0.55 : o.sunAlpha,
    cameraHeight: 94,
    hover: 160,
    dprCap: o.small ? 1 : 1.5,
  }
  let failed = false
  const fail = () => {
    if (failed) return
    failed = true
    destroy()
    if (o.onFail) o.onFail()
  }

  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl', { antialias: !o.small, alpha: false, depth: true, powerPreference: 'low-power' })
  if (!gl) {
    if (o.onFail) o.onFail()
    return { destroy() {} }
  }
  const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT)
  const fprec = hp && hp.precision > 0 ? 'highp' : 'mediump'

  let terrain, sky, quad, triBuf, lineBuf
  let tu, su
  try {
    terrain = link(gl, TERRAIN_VERT('highp'), TERRAIN_FRAG(fprec))
    sky = link(gl, SKY_VERT, SKY_FRAG(fprec))
    const U = (p, n) => {
      const l = gl.getUniformLocation(p, n)
      if (!l) throw new Error('uniform ' + n)
      return l
    }
    tu = Object.fromEntries(
      ['uCamZ:camZ', 'uCam:cam', 'uR0:r0', 'uR1:r1', 'uR2:r2', 'uProj:proj', 'uAmp:amp', 'uNudge:nudge', 'uColor:color', 'uSolid:solid'].map((s) => {
        const [n, k] = s.split(':')
        return [k, U(terrain, n)]
      })
    )
    su = Object.fromEntries(
      ['uRes:res', 'uUp:up', 'uFocal:focal', 'uSun:sun', 'uBandT:bandT', 'uBg:bg', 'uAccent:accent'].map((s) => {
        const [n, k] = s.split(':')
        // the sky shader no longer reads every uniform (haze removed); unused ones are optimised out, so allow null
        return [k, gl.getUniformLocation(sky, n)]
      })
    )
  } catch (e) {
    if (window.console) console.warn('WireTerrain disabled:', e.message)
    if (terrain) gl.deleteProgram(terrain)
    if (sky) gl.deleteProgram(sky)
    if (o.onFail) o.onFail()
    return { destroy() {} }
  }

  quad = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, quad)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), gl.STATIC_DRAW)
  triBuf = gl.createBuffer()
  lineBuf = gl.createBuffer()
  const lat = buildLattice(cfg.rows)
  gl.bindBuffer(gl.ARRAY_BUFFER, triBuf)
  gl.bufferData(gl.ARRAY_BUFFER, lat.tris, gl.STATIC_DRAW)
  const triCount = lat.tris.length / 3
  gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf)
  gl.bufferData(gl.ARRAY_BUFFER, lat.lines, gl.STATIC_DRAW)
  const lineCount = lat.lines.length / 3
  gl.enableVertexAttribArray(0)
  gl.depthFunc(gl.LEQUAL)
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)

  host.appendChild(canvas)

  const bg = hex(cfg.background)
  const line = hex(cfg.lineColor)
  const acc = hex(cfg.accent)

  let W = 1
  let H = 1
  let dpr = 1
  const resize = () => {
    dpr = Math.min(cfg.dprCap, window.devicePixelRatio || 1)
    W = host.clientWidth || 1
    H = host.clientHeight || 1
    const bw = Math.max(1, Math.round(W * dpr))
    const bh = Math.max(1, Math.round(H * dpr))
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw
      canvas.height = bh
    }
    if (!running) draw(0)
  }

  const pointer = { nx: 0, ny: 0, active: false, presence: 0 }
  const cam = { yaw: 0, roll: 0, lift: 0, init: false }
  let camZ = 0
  let tIdle = 0
  let raf = 0
  let last = -1
  let running = false
  let reduced = reducedMotion()
  let drawn = false

  function draw(dt) {
    const speed = cfg.speed
    const relief = cfg.relief / 100
    const sunSize = cfg.sunSize / 100
    const eye = (cfg.cameraHeight / 100) * EYE_HEIGHT
    const hover = reduced ? 0 : cfg.hover / 100

    const rate = reduced ? 0 : speed / 50
    camZ = (camZ + dt * rate * FLIGHT_RATE) % DEPTH
    tIdle += dt * rate

    const pe = 1 - Math.exp(-dt * 3)
    pointer.presence += ((pointer.active ? 1 : 0) - pointer.presence) * pe
    if (!pointer.active && pointer.presence < 0.002) pointer.presence = 0
    const k = pointer.presence * Math.min(1, hover)
    const idleYaw = (Math.sin(tIdle * 0.21) * 3 + Math.sin(tIdle * 0.13 + 2) * 1.5) * DEG
    const idleRoll = Math.sin(tIdle * 0.17 + 1) * 1.8 * DEG
    const idleLift = Math.sin(tIdle * 0.11) * 0.12
    const yawT = idleYaw * (1 - k) + pointer.nx * STEER_YAW * hover * k
    const liftT = idleLift * (1 - k) + -pointer.ny * STEER_LIFT * hover * k
    const rollT = idleRoll * (1 - k) - yawT * 0.55 * k
    if (!cam.init) {
      cam.yaw = yawT
      cam.roll = rollT
      cam.lift = liftT
      cam.init = true
    }
    const ce = 1 - Math.exp(-dt * 2.5)
    cam.yaw += (yawT - cam.yaw) * ce
    cam.roll += (rollT - cam.roll) * ce
    cam.lift += (liftT - cam.lift) * ce

    const camY = Math.max(0.35, eye * (1 + cam.lift))
    const pitch = BASE_PITCH + (camY / EYE_HEIGHT - 1) * 2.2 * DEG

    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw)
    const cp = Math.cos(pitch), sp = Math.sin(pitch)
    const cr = Math.cos(cam.roll), sr = Math.sin(cam.roll)
    const a0 = [cy, 0, -sy]
    const a1 = [sp * sy, cp, sp * cy]
    const a2 = [cp * sy, -sp, cp * cy]
    const r0 = [cr * a0[0] - sr * a1[0], cr * a0[1] - sr * a1[1], cr * a0[2] - sr * a1[2]]
    const r1 = [sr * a0[0] + cr * a1[0], sr * a0[1] + cr * a1[1], sr * a0[2] + cr * a1[2]]
    const r2 = a2

    const aspect = W / Math.max(1, H)
    const fy = 1 / Math.tan(FOV / 2)
    const fx = fy / aspect
    const near = 0.05
    const far = 200
    const A = (far + near) / (far - near)
    const B = (-2 * far * near) / (far - near)

    const sd = [0, SUN_ELEV, 1]
    const sv = [
      r0[0] * sd[0] + r0[1] * sd[1] + r0[2] * sd[2],
      r1[0] * sd[0] + r1[1] * sd[1] + r1[2] * sd[2],
      r2[0] * sd[0] + r2[1] * sd[1] + r2[2] * sd[2],
    ]
    const svz = Math.max(1e-3, sv[2])
    const bw = canvas.width
    const bh = canvas.height
    const sunX = ((sv[0] / svz) * fx * 0.5 + 0.5) * bw
    const sunY = ((sv[1] / svz) * fy * 0.5 + 0.5) * bh

    gl.viewport(0, 0, bw, bh)
    gl.clearColor(bg[0], bg[1], bg[2], 1)
    gl.depthMask(true)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

    gl.disable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    gl.useProgram(sky)
    gl.bindBuffer(gl.ARRAY_BUFFER, quad)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
    gl.uniform2f(su.res, bw, bh)
    gl.uniform3f(su.up, r0[1], r1[1], r2[1])
    gl.uniform2f(su.focal, fx, fy)
    gl.uniform3f(su.sun, sunX, sunY, SUN_RADIUS * sunSize * bh)
    gl.uniform1f(su.bandT, tIdle * 0.12)
    gl.uniform3f(su.bg, bg[0], bg[1], bg[2])
    gl.uniform4f(su.accent, acc[0], acc[1], acc[2], sunSize > 0 ? cfg.sunAlpha : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)

    gl.useProgram(terrain)
    gl.uniform1f(tu.camZ, camZ)
    gl.uniform3f(tu.cam, 0, camY, 0)
    gl.uniform3f(tu.r0, r0[0], r0[1], r0[2])
    gl.uniform3f(tu.r1, r1[0], r1[1], r1[2])
    gl.uniform3f(tu.r2, r2[0], r2[1], r2[2])
    gl.uniform4f(tu.proj, fx, fy, A, B)
    gl.uniform1f(tu.amp, RIDGE * relief)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.BLEND)

    gl.depthMask(true)
    gl.enable(gl.POLYGON_OFFSET_FILL)
    gl.polygonOffset(1, 1)
    gl.uniform2f(tu.nudge, 0, 0)
    gl.uniform1f(tu.solid, 1)
    gl.uniform4f(tu.color, bg[0], bg[1], bg[2], 1)
    gl.bindBuffer(gl.ARRAY_BUFFER, triBuf)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.TRIANGLES, 0, triCount)
    gl.disable(gl.POLYGON_OFFSET_FILL)

    gl.depthMask(false)
    gl.uniform1f(tu.solid, 0)
    gl.uniform4f(tu.color, line[0], line[1], line[2], cfg.lineAlpha)
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf)
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0)
    gl.drawArrays(gl.LINES, 0, lineCount)
    if (dpr > 1.25) {
      gl.uniform2f(tu.nudge, 2 / bw, 2 / bh)
      gl.drawArrays(gl.LINES, 0, lineCount)
    }
    gl.depthMask(true)

    if (!drawn) {
      drawn = true
      if (o.onReady) o.onReady()
    }
  }

  const capSmall = isSmallScreen()
  const frame = (now) => {
    if (!running) return
    raf = requestAnimationFrame(frame)
    // background effect: capped at about 30 fps on phones and touch devices to save battery and GPU time
    if (last >= 0 && capSmall && now - last < 30) return
    const dt = last < 0 ? 0 : Math.min(0.05, Math.max(0, (now - last) / 1000))
    last = now
    draw(dt)
  }
  const start = () => {
    if (running || reduced) return
    running = true
    last = -1
    raf = requestAnimationFrame(frame)
  }
  const stop = () => {
    running = false
    cancelAnimationFrame(raf)
  }

  const ro = new ResizeObserver(resize)
  ro.observe(host)
  resize()

  const ph = o.pointerHost || host
  const onMove = (e) => {
    if (e.pointerType === 'touch') return
    const r = host.getBoundingClientRect()
    pointer.nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1))
    pointer.ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1))
    pointer.active = true
  }
  const onLeave = () => { pointer.active = false }
  ph.addEventListener('pointermove', onMove, { passive: true })
  ph.addEventListener('pointerleave', onLeave, { passive: true })

  const onLost = (e) => { e.preventDefault(); fail() }
  canvas.addEventListener('webglcontextlost', onLost)

  const stopActive = watchActive(host, (on) => (on ? start() : stop()))
  const stopReduced = watchReduced((r) => {
    reduced = r
    if (r) { stop(); draw(0) } else if (!running) { start() }
  })

  function destroy() {
    stop()
    stopActive && stopActive()
    stopReduced && stopReduced()
    ro.disconnect()
    ph.removeEventListener('pointermove', onMove)
    ph.removeEventListener('pointerleave', onLeave)
    canvas.removeEventListener('webglcontextlost', onLost)
    try {
      gl.deleteBuffer(quad)
      gl.deleteBuffer(triBuf)
      gl.deleteBuffer(lineBuf)
      gl.deleteProgram(terrain)
      gl.deleteProgram(sky)
      const lose = gl.getExtension('WEBGL_lose_context')
      if (lose) lose.loseContext()
    } catch (e) { /* context already gone */ }
    if (canvas.parentNode) canvas.parentNode.removeChild(canvas)
  }

  return { destroy, canvas }
}
