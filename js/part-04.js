
        (function () {
            window.__biosOpen = false;
            window.__bootTimer = null;
            window.__bootStages = [];
            function clearBootStages() { window.__bootStages.forEach(clearTimeout); window.__bootStages = []; }

            window.__finishBoot = function () {
                clearBootStages();
                var post = document.getElementById('ae-post'); if (post) post.style.display = 'none';
                try {
                    if (window.__bootTimer) {
                        clearTimeout(window.__bootTimer);
                        window.__bootTimer = null;
                    }
                    var boot = document.getElementById('boot-screen');
                    if (boot) {
                        boot.style.opacity = '0';
                        boot.style.pointerEvents = 'none';
                        boot.classList.add('hidden-boot');
                        setTimeout(function () {
                            try { boot.style.display = 'none'; } catch (_) {}
                        }, 450);
                    }
                    var lock = document.getElementById('lock-screen');
                    if (lock) lock.classList.add('visible');
                    if (typeof window.showLock === 'function') window.showLock();
                    if (typeof window.sysLog === 'function') window.sysLog('SYSTEM', 'Boot sequence completed');
                } catch (_) {}
            };

            window.__scheduleBoot = function (ms) {
                try {
                    if (window.__bootTimer) clearTimeout(window.__bootTimer);
                    clearBootStages();
                    var delay = (typeof ms === 'number' && ms > 0) ? ms : 8000;
                    var post = document.getElementById('ae-post');
                    var lines = [
                        'AetherOS Firmware 11  |  POST',
                        'Checking browser environment ... OK',
                        'Processor threads: ' + (window.AetherHardware.threads || 'Unavailable'),
                        'Device memory (browser estimate): ' + (window.AetherHardware.ram ? '~' + window.AetherHardware.ram + ' GB' : 'Unavailable'),
                        'Checking local preferences ... ' + (function(){try { localStorage.getItem('aether_boot_delay'); return 'OK'; } catch(e){return 'Unavailable';}})(),
                        'Checking browser storage ...',
                        'System checks complete. Starting AetherOS...'
                    ];
                    if (post) {
                        post.textContent = '';
                        post.style.display = 'block';
                        var postTime = Math.min(4000, delay * 0.65);
                        lines.forEach(function(line, i) {
                            window.__bootStages.push(setTimeout(function(){
                                if (!window.__biosOpen) post.textContent += line + '\n';
                            }, postTime * i / lines.length));
                        });
                        if (navigator.storage && navigator.storage.estimate) {
                            window.AetherHardware.storageReady.then(function(e){
                                if (!e) return;
                                if (e.quota && post.style.display !== 'none' && !window.__biosOpen) {
                                    post.textContent += 'Browser storage quota: ~' + (e.quota / 1073741824).toFixed(2) + ' GiB (not device capacity)\n';
                                }
                            }).catch(function(){});
                        }
                        window.__bootStages.push(setTimeout(function(){ post.style.display = 'none'; }, postTime));
                    }
                    window.__bootTimer = setTimeout(function () {
                        if (!window.__biosOpen) window.__finishBoot();
                    }, delay);
                } catch (_) {}
            };

            window.addEventListener('keydown', function (e) {
                try {
                    var boot = document.getElementById('boot-screen');
                    if (boot && boot.style.display !== 'none' && !boot.classList.contains('hidden-boot')) {
                        if (e.key === 'F2' || e.key === 'Delete') {
                            e.preventDefault();
                            window.__biosOpen = true;
                            var post = document.getElementById('ae-post'); if (post) post.style.display = 'none';
                            if (window.__bootTimer) clearTimeout(window.__bootTimer);
                            var bios = document.getElementById('bios-screen');
                            if (bios) bios.classList.add('open');
                        }
                    }
                } catch (_) {}
            });

            var savedDelay = 8000;
            try { var saved = Number(localStorage.getItem('aether_boot_delay')); if (saved > 0) savedDelay = saved === 2200 ? 8000 : saved; } catch (_) {}
            window.__scheduleBoot(savedDelay);
        })();
    