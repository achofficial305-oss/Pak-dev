/* PAK DEV animations: shared helpers (no dependencies). */

export const reducedMotion = () =>
  !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)

export const isSmallScreen = () =>
  !!(window.matchMedia && window.matchMedia('(max-width: 767px), (pointer: coarse)').matches)

/* True when WebGL is drawn by the CPU (SwiftShader, llvmpipe, Microsoft Basic Render and similar).
 * Ray-marching and 3D on a software renderer is slow for the visitor too, so the static panels are used.
 * Add ?fx=full to the address to force the animations anyway (testing). */
export function softwareRenderer() {
  try {
    if (/[?&]fx=full\b/.test(location.search)) return false
    const c = document.createElement('canvas')
    const gl = c.getContext('webgl2') || c.getContext('webgl')
    if (!gl) return false
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : ''
    const lose = gl.getExtension('WEBGL_lose_context')
    if (lose) lose.loseContext()
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)
  } catch (e) {
    return false
  }
}

/* Calls onChange(true|false) when the element is on screen AND the tab is visible. */
export function watchActive(el, onChange) {
  let inView = false
  let state = null
  const emit = () => {
    const next = inView && !document.hidden
    if (next !== state) {
      state = next
      onChange(next)
    }
  }
  let io = null
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(
      (entries) => {
        inView = entries[entries.length - 1].isIntersecting
        emit()
      },
      { rootMargin: '80px 0px' }
    )
    io.observe(el)
  } else {
    inView = true
    emit()
  }
  document.addEventListener('visibilitychange', emit)
  return () => {
    if (io) io.disconnect()
    document.removeEventListener('visibilitychange', emit)
  }
}

/* "#RRGGBB" to [r,g,b] in 0..1 */
export function hex(h) {
  const n = parseInt(h.replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

/* Watches prefers-reduced-motion; returns a stop function. */
export function watchReduced(cb) {
  if (!window.matchMedia) return () => {}
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  const h = () => cb(mq.matches)
  if (mq.addEventListener) mq.addEventListener('change', h)
  return () => mq.removeEventListener && mq.removeEventListener('change', h)
}
