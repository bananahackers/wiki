// Pan and zoom for one picture inside a box, for the image viewer: on computers and phones
// (src/scripts/viewer.mjs) and in the KaiOS app (src/lib/app-ui.js; src/pages/app.js.ts includes
// this file with `export` removed). Plain ES5 for Gecko 48: only a CSS transform changes.
// The picture starts fitted to the box (never enlarged) and zooms up to twice its own pixels, or at
// least four times the fitted size.

/** img: loaded, inside `box` (position: relative). Returns the controls. */
export function imageView(box, img) {
  var w = img.naturalWidth || 1, h = img.naturalHeight || 1, s = 1, x = 0, y = 0, fit = 1, max = 2;
  img.style.width = w + 'px';
  img.style.height = h + 'px';
  function bw() { return box.clientWidth || 1; }
  function bh() { return box.clientHeight || 1; }
  // Smaller than the box: centred; bigger: no empty edge on that side.
  function apply() {
    var sw = w * s, sh = h * s;
    x = sw <= bw() ? (bw() - sw) / 2 : Math.min(0, Math.max(bw() - sw, x));
    y = sh <= bh() ? (bh() - sh) / 2 : Math.min(0, Math.max(bh() - sh, y));
    var t = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) scale(' + s + ')';
    img.style.transform = t;
    img.style.webkitTransform = t;
  }
  var view = {
    /** Fitted to the box again (also after the box changed size). */
    reset: function () {
      fit = Math.min(1, bw() / w, bh() / h);
      max = Math.max(2, fit * 4);
      s = fit;
      apply();
    },
    /** Zoom by `f` (> 1 = closer), keeping box point (px, py) in place (default: the middle). */
    zoom: function (f, px, py) {
      if (px === undefined) { px = bw() / 2; py = bh() / 2; }
      var n = Math.min(max, Math.max(fit, s * f));
      x = px - ((px - x) * n) / s;
      y = py - ((py - y) * n) / s;
      s = n;
      apply();
    },
    /** Move the picture by (dx, dy) screen pixels. */
    pan: function (dx, dy) { x += dx; y += dy; apply(); },
    canZoomIn: function () { return s < max * 0.999; },
    canZoomOut: function () { return s > fit * 1.001; },
    /** How many screen pixels one pixel of the picture takes now. */
    scale: function () { return s; },
  };
  view.reset();
  return view;
}
