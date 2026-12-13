// WebXR mock for headless tests: one handheld view, camera above the desk looking down, hit-test always at the origin
(() => {
  class EvT { constructor() { this._l = {}; } addEventListener(t, f) { (this._l[t] = this._l[t] || []).push(f); } removeEventListener(t, f) { this._l[t] = (this._l[t] || []).filter(x => x !== f); } dispatchEvent(e) { (this._l[e.type] || []).forEach(f => f(e)); return true; } }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const eye = [0, 0.42, 0.5], z = nrm(sub(eye, [0, 0.03, 0])), x = nrm(cross([0, 1, 0], z)), y = cross(z, x);
  const CAM = new Float32Array([x[0], x[1], x[2], 0, y[0], y[1], y[2], 0, z[0], z[1], z[2], 0, eye[0], eye[1], eye[2], 1]);
  const proj = () => { const f = 1 / Math.tan(Math.PI / 6), a = innerWidth / innerHeight, n = 0.01, fa = 100; return new Float32Array([f / a, 0, 0, 0, 0, f, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]); };
  const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  const frame = {
    getViewerPose() { return { transform: { matrix: CAM }, views: [{ eye: 'none', projectionMatrix: proj(), transform: { matrix: CAM } }] }; },
    getHitTestResults() { return [{ getPose() { return { transform: { matrix: ID } }; } }]; },
    getPose() { return null; }
  };
  class Session extends EvT {
    constructor(o) { super(); this.renderState = { baseLayer: null }; this.inputSources = []; this.environmentBlendMode = 'alpha-blend'; this.visibilityState = 'visible'; this._ended = false;
      this.domOverlayState = o.domOverlay ? { type: 'screen' } : undefined; window.__xrOverlayRoot = o.domOverlay && o.domOverlay.root; }
    updateRenderState(s) { Object.assign(this.renderState, s); }
    requestReferenceSpace(t) { return Promise.resolve({ type: t }); }
    requestHitTestSource() { return Promise.resolve({ cancel() {} }); }
    requestAnimationFrame(cb) { return window.requestAnimationFrame(t => { window.__nf = (window.__nf || 0) + 1; if (!this._ended) cb(t, frame); }); }
    cancelAnimationFrame(id) { window.cancelAnimationFrame(id); }
    end() { this._ended = true; setTimeout(() => this.dispatchEvent({ type: 'end', session: this }), 0); return Promise.resolve(); }
  }
  window.XRWebGLLayer = class { constructor(s, gl) { this.framebuffer = null; this.framebufferWidth = gl.drawingBufferWidth; this.framebufferHeight = gl.drawingBufferHeight; this.antialias = true; }
    getViewport() { return { x: 0, y: 0, width: this.framebufferWidth, height: this.framebufferHeight }; } static getNativeFramebufferScaleFactor() { return 1; } };
  const xr = new (class extends EvT { isSessionSupported(m) { return Promise.resolve(m === 'immersive-ar'); } requestSession(m, o) { window.__xrSession = new Session(o || {}); return Promise.resolve(window.__xrSession); } })();
  Object.defineProperty(navigator, 'xr', { value: xr, configurable: true });
  [window.WebGLRenderingContext, window.WebGL2RenderingContext].forEach(C => { if (C) C.prototype.makeXRCompatible = function () { return Promise.resolve(); }; });
})();
