/*
 * Runs before the first paint: applies the saved theme and motion choice so there is no flash.
 * IndexedDB holds the real settings; this reads a tiny copy kept in localStorage.
 * It is a separate file (not inline) so a strict Content-Security-Policy can forbid inline scripts.
 */
(function () {
  var root = document.documentElement;
  try {
    var prefs = JSON.parse(localStorage.getItem('ht-prefs') || '{}');
    var look = ['riso', 'dusk', 'cobalt'].indexOf(prefs.look) > -1 ? prefs.look : null;
    var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var motion = typeof prefs.motion === 'boolean' ? prefs.motion : !reduced;
    root.dataset.look = look || 'riso';
    root.dataset.motion = motion ? 'on' : 'off';
  } catch (e) {
    root.dataset.look = 'riso';
  }
})();
