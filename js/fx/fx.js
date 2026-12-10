/* PAK DEV animations loader. Loaded lazily by js/pakdev.js; every effect is optional.
 *  - Glassbound   hero          [data-fx="glassbound"]
 *  - Globe        global reach  [data-fx="globe"]   (loaded when the section nears the viewport)
 *  - Wire Terrain footer        built here, behind the footer content
 * Each effect falls back to a static, brand-styled panel if WebGL or its data is unavailable. */
import { isSmallScreen, softwareRenderer } from './core.js'

const d = document
const small = isSmallScreen()

function whenNear(el, margin, run) {
  if (!('IntersectionObserver' in window)) return run()
  const io = new IntersectionObserver((es) => {
    if (es.some((e) => e.isIntersecting)) {
      io.disconnect()
      run()
    }
  }, { rootMargin: margin })
  io.observe(el)
}

function live(el) { el.classList.remove('is-fallback'); el.classList.add('is-live') }
/* Static fallback: the inline SVG already in the page stays visible. No image files are requested. */
function fallback(el) {
  el.classList.remove('is-live')
  el.classList.add('is-fallback')
}

const conn = navigator.connection
const noGL = !window.WebGLRenderingContext || !!(conn && conn.saveData) || softwareRenderer()

/* hero: Glassbound */
const gb = d.querySelector('[data-fx="glassbound"]')
if (gb && noGL) fallback(gb)
else if (gb) {
  import('./glassbound.js').then((m) => {
    m.createGlassbound(gb, { small, onReady: () => live(gb), onFail: () => fallback(gb) })
  }).catch(() => fallback(gb))
}

/* global reach: Globe */
const gl = d.querySelector('[data-fx="globe"]')
if (gl && noGL) fallback(gl)
else if (gl) {
  whenNear(gl, '300px 0px', () => {
    import('./globe.js').then((m) => {
      m.createGlobe(gl, { small, onReady: () => live(gl), onFail: () => fallback(gl) })
    }).catch(() => fallback(gl))
  })
}

/* footer: Wire Terrain, behind the existing footer content */
const ft = d.querySelector('footer.ft')
if (ft && !noGL) {
  const layer = d.createElement('div')
  layer.className = 'ft-fx'
  layer.setAttribute('aria-hidden', 'true')
  ft.insertBefore(layer, ft.firstChild)
  whenNear(ft, '400px 0px', () => {
    import('./wire-terrain.js').then((m) => {
      m.createWireTerrain(layer, {
        small, pointerHost: ft,
        onReady: () => live(layer), onFail: () => { layer.remove() },
      })
    }).catch(() => layer.remove())
  })
}
