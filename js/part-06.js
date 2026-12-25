
  (function () {
    let panicTimer = null;

    window.triggerBsodEasterEgg = function () {
      try {
        if (typeof sysLog === 'function') {
          sysLog('SYSTEM', 'CRITICAL: C:\\Website\\index.html deleted -> BSOD triggered');
        }
        document.body.classList.add('aether-panic');
        clearTimeout(panicTimer);
        panicTimer = setTimeout(() => {
          document.getElementById('aether-bsod-overlay')?.classList.add('active');
        }, 1100);
      } catch (_) {}
    };

    window.addEventListener('keydown', function (e) {
      if (e.key !== 'F5') return;
      const overlay = document.getElementById('aether-bsod-overlay');
      const isBsod = overlay && overlay.classList.contains('active');
      const isPanic = document.body.classList.contains('aether-panic');
      if (!isBsod && !isPanic) return;

      e.preventDefault();
      clearTimeout(panicTimer);
      document.body.classList.remove('aether-panic');
      if (overlay) overlay.classList.remove('active');

      if (typeof vfs === 'object' && Array.isArray(vfs['C:\\Website'])) {
        const exists = vfs['C:\\Website'].some(f => f.name.toLowerCase() === 'index.html');
        if (!exists) {
          vfs['C:\\Website'].push({
            name: 'index.html',
            type: 'file',
            icon: '🌐',
            content: '<h1>AetherOS 11 Web Showcase</h1>'
          });
        }
      }
      if (typeof renderExplorer === 'function') renderExplorer();
      if (typeof showToast === 'function') {
        showToast('System Restored', 'C:\\Website\\index.html has been recovered.', '✅');
      }
      if (typeof sysLog === 'function') {
        sysLog('SYSTEM', 'Restored via F5: C:\\Website\\index.html recovered');
      }
    });
  })();
