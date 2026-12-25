
/* Lock screen recovery: independent of the main desktop initialization. */
(function () {
  var lock = document.getElementById('lock-screen');
  if (!lock) return;
  function reveal() {
    if (!lock.classList.contains('visible') || lock.classList.contains('signin-mode')) return;
    try { if (typeof window.revealSignIn === 'function') window.revealSignIn(); } catch (e) { console.warn('Sign-in recovery', e); }
    lock.classList.add('signin-mode');
  }
  lock.addEventListener('click', function (e) {
    if (!lock.classList.contains('signin-mode')) { e.stopImmediatePropagation(); reveal(); }
  }, true);
  window.addEventListener('keydown', function (e) {
    if (lock.classList.contains('visible') && !lock.classList.contains('signin-mode')) {
      e.preventDefault(); e.stopImmediatePropagation(); reveal();
    }
  }, true);
  var buttons = lock.querySelectorAll('#lock-signin-view button');
  Array.prototype.forEach.call(buttons, function (button, i) {
    button.addEventListener('click', function (e) {
      e.stopImmediatePropagation();
      try { if (typeof window.signIn === 'function') { window.signIn(i === 1); return; } } catch (err) { console.warn('Sign-in recovery', err); }
      lock.classList.remove('visible', 'signin-mode');
      try { if (typeof window.renderDesktopIcons === 'function') window.renderDesktopIcons(); } catch (err) {}
      try { if (typeof window.renderStartGrid === 'function') window.renderStartGrid(); } catch (err) {}
    }, true);
  });
})();
