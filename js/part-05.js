
        /* ---------- STORAGE & SYSTEM LOG ---------- */
        let guestSession = false;
        const guestStore = {};
        function safeStorageGet(k, fallback = null) {
            try {
                if (guestSession && Object.prototype.hasOwnProperty.call(guestStore, k)) return guestStore[k];
                const v = localStorage.getItem(k);
                return v !== null ? v : fallback;
            } catch (_) { return fallback; }
        }
        function safeStorageSet(k, v) {
            try {
                if (guestSession) { guestStore[k] = String(v); return; }
                localStorage.setItem(k, String(v));
            } catch (_) {}
        }

        const eventLogs = [];
        function sysLog(category, message) {
            try {
                eventLogs.unshift({
                    time: new Date().toLocaleTimeString('en-US', { hour12: false }),
                    cat: category || 'SYSTEM',
                    msg: String(message)
                });
                if (eventLogs.length > 200) eventLogs.pop();
                renderSysLog();
            } catch (_) {}
        }
        function renderSysLog() {
            const box = document.getElementById('syslog-list');
            if (!box) return;
            const sel = document.getElementById('syslog-cat');
            const cat = sel ? sel.value : 'ALL';
            const rows = eventLogs.filter(e => cat === 'ALL' || e.cat === cat);
            box.innerHTML = rows.length
                ? rows.map(r => `<div><span class="opacity-60">[${r.time}]</span> <b>[${r.cat}]</b> ${r.msg}</div>`).join('')
                : '<div class="opacity-60 py-6 text-center">No log events recorded.</div>';
        }
        function clearSysLog() { eventLogs.length = 0; renderSysLog(); playClick(); }

        /* ---------- BIOS & POWER ---------- */
        let bootDelay = Number(safeStorageGet('aether_boot_delay', 8000)) || 8000;
        if (bootDelay === 2200) bootDelay = 8000;
        try {
            const savedTheme = safeStorageGet('aether_default_theme', 'bloom');
            document.documentElement.setAttribute('data-theme', savedTheme);
        } catch (_) {}

        function openBios() {
            window.__biosOpen = true;
            if (window.__bootTimer) clearTimeout(window.__bootTimer);
            document.getElementById('bios-speed').value = String(bootDelay);
            document.getElementById('bios-theme').value = document.documentElement.getAttribute('data-theme') || 'bloom';
            document.getElementById('bios-screen').classList.add('open');
            sysLog('SYSTEM', 'Entered BIOS / Developer Mode');
        }
        function exitBios() {
            bootDelay = Number(document.getElementById('bios-speed').value) || 8000;
            const th = document.getElementById('bios-theme').value || 'bloom';
            safeStorageSet('aether_boot_delay', String(bootDelay));
            safeStorageSet('aether_default_theme', th);
            document.documentElement.setAttribute('data-theme', th);
            window.__biosOpen = false;
            document.getElementById('bios-screen').classList.remove('open');
            sysLog('SYSTEM', `Exited BIOS (delay=${bootDelay}ms, theme=${th})`);
            if (typeof window.__finishBoot === 'function') window.__finishBoot();
        }
        function confirmFactoryReset() {
            if (document.getElementById('ae-reset-dialog') || document.getElementById('ae-factory-reset')) return;
            const shade = document.createElement('div');
            shade.id = 'ae-reset-dialog';
            shade.style.cssText = 'position:fixed;inset:0;z-index:2147483646;background:#0007;display:grid;place-items:center;padding:16px;font:14px/1.5 system-ui;color:#17212d';
            shade.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="ae-reset-title" style="width:min(420px,100%);box-sizing:border-box;background:#f5f7fa;border:1px solid #aab5c4;border-radius:12px;box-shadow:0 20px 65px #0006;overflow:hidden"><div style="padding:20px 22px 8px;font-size:20px;font-weight:600" id="ae-reset-title">Reset AetherOS</div><div style="padding:0 22px 20px">Restore AetherOS to its default settings? Local virtual files, settings and installed mini-apps will be removed. Your device files and website assets will not be deleted.</div><div style="display:flex;justify-content:flex-end;gap:8px;padding:14px 20px;background:#e4e9ef"><button id="ae-reset-cancel" style="padding:8px 20px;border:1px solid #aab5c4;border-radius:6px;background:white;color:#17212d">Cancel</button><button id="ae-reset-go" style="padding:8px 20px;border:0;border-radius:6px;background:#1765b5;color:white">Reset</button></div></div>`;
            document.body.appendChild(shade);
            const cancel = () => { shade.remove(); document.removeEventListener('keydown', esc); };
            const esc = e => { if(e.key === 'Escape') cancel(); };
            document.addEventListener('keydown', esc);
            shade.querySelector('#ae-reset-cancel').onclick = cancel;
            shade.querySelector('#ae-reset-cancel').focus();
            shade.querySelector('#ae-reset-go').onclick = () => { cancel(); runFactoryRecovery(); };
        }
        async function runFactoryRecovery() {
            try { localStorage.setItem('ae-reset-active','1'); sessionStorage.setItem('ae-reset-active','1'); } catch (_) {}
            let interrupted = false;
            const interrupt = () => { interrupted = true; };
            const visibility = () => { if(document.hidden) interrupt(); else if(interrupted) location.reload(); };
            document.addEventListener('visibilitychange', visibility);
            window.addEventListener('pagehide', interrupt, {once:true});
            const guard = () => { if(interrupted || document.hidden) { interrupt(); return false; } return true; };
            const overlay = document.createElement('div');
            overlay.id = 'ae-factory-reset';
            overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#07111f;color:#fff;display:flex;align-items:center;justify-content:center;font:16px/1.5 system-ui;padding:24px;box-sizing:border-box';
            overlay.innerHTML = `<div style="width:min(480px,100%);text-align:center"><div style="font-size:30px;font-weight:500;margin-bottom:12px">Resetting AetherOS</div><div id="ae-recovery-status" style="color:#c8d6e8;min-height:48px">Preparing recovery...</div><div style="height:5px;background:#344155;border-radius:9px;overflow:hidden;margin:18px 0"><div id="ae-recovery-bar" style="height:100%;width:0%;background:#68b7ff;transition:width .35s"></div></div><div id="ae-recovery-percent" style="font-size:14px">0%</div></div>`;
            document.body.appendChild(overlay);
            const status = overlay.querySelector('#ae-recovery-status'), bar = overlay.querySelector('#ae-recovery-bar'), pct = overlay.querySelector('#ae-recovery-percent');
            const wait = ms => new Promise(r => setTimeout(r, ms));
            const update = (msg, n) => { status.textContent = msg; bar.style.width = n+'%'; pct.textContent = n+'%'; };
            try { if(typeof player !== 'undefined' && player) player.pause(); } catch (_) {}
            update('Preparing recovery...', 2); await wait(900);
            update('Removing virtual user files...', 10); await wait(1800);
            try {
                for(let n=localStorage.length-1;n>=0;n--) {
                    const k=localStorage.key(n);
                    if(k && (k.startsWith('aether') || k.startsWith('ae11-') || k.startsWith('eyxoo-local-') || k === 'ae-christmas-welcome-seen')) localStorage.removeItem(k);
                }
            } catch (_) {}
            update('Restoring default settings and applications...', 30); await wait(1600);
            update('Preparing system resources...', 40); await wait(700);
            // Retrieve same-origin resources referenced by this page. Never delete device files.
            const urls = new Set();
            for(const el of document.querySelectorAll('img[src],audio[src],video[src],source[src],link[rel="stylesheet"][href]')) {
                const raw=el.getAttribute('src') || el.getAttribute('href');
                if(!raw) continue;
                try { const u=new URL(raw, location.href); if(u.origin===location.origin && /^https?:$/.test(u.protocol) && u.pathname.includes('/assets/')) urls.add(u.href); } catch (_) {}
            }
            if (/^https?:$/.test(location.protocol)) {
                for(const path of (window.aetherRecoveryAssets || [])) { try { const u=new URL(path, location.href); if(u.origin===location.origin && /^https?:$/.test(u.protocol)) urls.add(u.href); } catch (_) {} }
            }
            const files=[...urls]; let failed=0;
            for(let i=0;i<files.length;i++) {
                if (!guard()) return;
                update('Downloading system resources... ('+(i+1)+' / '+files.length+')', 40+Math.floor(48*i/files.length));
                try { const res=await fetch(files[i], {cache:'reload', signal:AbortSignal.timeout(4000)}); if(!res.ok) throw Error(); await res.blob(); } catch (_) { failed++; }
                await wait(100);
            }
            if (!guard()) return;
            update(failed ? 'Some resources unavailable. Continuing recovery...' : 'Finalizing installation...', 95); await wait(1500);
            update('Restarting AetherOS...', 100); await wait(900); if (!guard()) return; document.removeEventListener('visibilitychange', visibility); window.removeEventListener('pagehide', interrupt); try { localStorage.removeItem('ae-reset-active'); sessionStorage.removeItem('ae-reset-active'); } catch (_) {} location.reload();
        }
        function resetAllData() {
            try { localStorage.clear(); } catch (_) {}
            location.reload();
        }
        function restartOS() {
            closeFlyouts();
            if (guestSession) {
                guestSession = false;
                Object.keys(guestStore).forEach(k => delete guestStore[k]);
            }
            const b = document.getElementById('boot-screen');
            if (b) {
                b.style.display = 'flex';
                b.style.opacity = '1';
                b.style.pointerEvents = 'auto';
                b.classList.remove('hidden-boot');
            }
            window.__biosOpen = false;
            sysLog('SYSTEM', 'Restarting AetherOS 11');
            if (typeof window.__scheduleBoot === 'function') window.__scheduleBoot(bootDelay);
        }

        /* ---------- SLEEP & SCREENSAVER ---------- */
        function enterSleep() { document.getElementById('sleep-screen').classList.add('open'); sysLog('SYSTEM', 'Entered Sleep mode'); }
        function wakeFromSleep() { document.getElementById('sleep-screen').classList.remove('open'); sysLog('SYSTEM', 'Woke from Sleep'); }

        let ssRAF = null, ssStars = [];
        function startScreensaver() {
            const ss = document.getElementById('screensaver');
            ss.classList.add('open');
            const c = document.getElementById('ss-canvas'), ctx = c.getContext('2d');
            c.width = window.innerWidth; c.height = window.innerHeight;
            ssStars = Array.from({ length: 90 }, () => ({
                x: Math.random() * c.width, y: Math.random() * c.height,
                r: 1 + Math.random() * 2.2, v: 0.6 + Math.random() * 2.2
            }));
            function draw() {
                ctx.fillStyle = 'rgba(2, 6, 23, 0.25)';
                ctx.fillRect(0, 0, c.width, c.height);
                ssStars.forEach(s => {
                    s.y += s.v;
                    if (s.y > c.height) { s.y = 0; s.x = Math.random() * c.width; }
                    ctx.fillStyle = '#38bdf8';
                    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
                });
                ssRAF = requestAnimationFrame(draw);
            }
            draw();
            sysLog('SYSTEM', 'Screensaver started');
        }
        function stopScreensaver() {
            document.getElementById('screensaver').classList.remove('open');
            if (ssRAF) { cancelAnimationFrame(ssRAF); ssRAF = null; }
        }

        /* ---------- WEB AUDIO ENGINE ---------- */
        let audioCtx = null, masterGain = null, volume = 0.7, muted = false;
        function initAudio() {
            try {
                if (!audioCtx) {
                    const AC = window.AudioContext || window.webkitAudioContext;
                    if (!AC) return;
                    audioCtx = new AC();
                    masterGain = audioCtx.createGain();
                    masterGain.gain.value = muted ? 0 : volume;
                    masterGain.connect(audioCtx.destination);
                }
                if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            } catch (_) {}
        }
        // Native range controls move the thumb; coalesce only dependent UI work.
        const sliderPending = Object.create(null);
        function queueSlider(key, value, apply) {
            if (sliderPending[key]) { sliderPending[key].value = value; return; }
            const item = sliderPending[key] = {value};
            requestAnimationFrame(() => { delete sliderPending[key]; apply(item.value); });
        }
        function sliderLabel(id, value) {
            const el = document.getElementById(id), text = value + '%';
            if (el && el.textContent !== text) el.textContent = text;
        }
        function setVolume(v) {
            queueSlider('volume', v, value => {
                volume = Number(value) / 100; muted = volume === 0;
                sliderLabel('set-vol-lbl', value); sliderLabel('ac-vol-lbl', value);
                for (const id of ['set-vol-slider','ac-vol-slider','aether-volume']) {
                    const el = document.getElementById(id);
                    if (el && el.value !== String(value)) el.value = value;
                }
                const tray = document.getElementById('tray-vol'), icon = muted ? '🔇' : '🔊';
                if (tray && tray.textContent !== icon) tray.textContent = icon;
                if (masterGain) masterGain.gain.value = muted ? 0 : volume;
            });
        }
        function setBrightness(v) {
            queueSlider('brightness', v, value => {
                sliderLabel('set-br-lbl', value); sliderLabel('ac-br-lbl', value);
                for (const id of ['set-br-slider','ac-br-slider']) {
                    const el = document.getElementById(id);
                    if (el && el.value !== String(value)) el.value = value;
                }
                const overlay = document.getElementById('brightness-overlay');
                if (overlay) overlay.style.opacity = ((100 - Number(value)) / 100) * 0.6;
            });
        }
        function toggleMute() {
            muted = !muted;
            document.getElementById('tray-vol').textContent = muted ? '🔇' : '🔊';
            document.getElementById('ac-mute').textContent = muted ? '🔇 Muted' : '🔊 Sound';
            if (masterGain) masterGain.gain.value = muted ? 0 : volume;
            playClick();
        }
        function sfxOn() { const c = document.getElementById('chk-sfx'); return !c || c.checked; }
        function tone(f1, f2, dur, type = 'sine', gVal = 0.08) {
            try {
                if (!sfxOn() || muted) return;
                initAudio(); if (!audioCtx) return;
                const now = audioCtx.currentTime;
                const o = audioCtx.createOscillator(), g = audioCtx.createGain();
                o.type = type; o.frequency.setValueAtTime(f1, now);
                o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), now + dur);
                g.gain.setValueAtTime(gVal, now);
                g.gain.exponentialRampToValueAtTime(0.001, now + dur);
                o.connect(g); g.connect(masterGain);
                o.start(now); o.stop(now + dur + 0.02);
            } catch (_) {}
        }
        function playClick() { tone(620, 320, 0.05, 'triangle', 0.06); }
        function playOpen() { tone(360, 560, 0.11, 'sine', 0.07); }
        function playClose() { tone(460, 240, 0.1, 'sine', 0.07); }
        function playErr() { tone(165, 115, 0.2, 'sawtooth', 0.07); }
        function playStartupChime() {
            try {
                initAudio(); if (!audioCtx || muted) return;
                const now = audioCtx.currentTime;
                [311.13, 392, 466.16, 587.33, 698.46, 932.33].forEach((f, i) => {
                    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
                    o.type = 'sine'; o.frequency.setValueAtTime(f, now + i * 0.13);
                    g.gain.setValueAtTime(0.001, now + i * 0.13);
                    g.gain.exponentialRampToValueAtTime(0.09, now + i * 0.13 + 0.14);
                    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.13 + 1.6);
                    o.connect(g); g.connect(masterGain);
                    o.start(now + i * 0.13); o.stop(now + i * 0.13 + 1.7);
                });
            } catch (_) {}
        }
        function playWinChime() {
            try {
                if (!sfxOn() || muted) return; initAudio(); if (!audioCtx) return;
                const now = audioCtx.currentTime;
                [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
                    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
                    o.type = 'triangle'; o.frequency.setValueAtTime(f, now + i * 0.08);
                    g.gain.setValueAtTime(0.07, now + i * 0.08);
                    g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.22);
                    o.connect(g); g.connect(masterGain);
                    o.start(now + i * 0.08); o.stop(now + i * 0.08 + 0.25);
                });
            } catch (_) {}
        }

        /* ---------- TOAST & NOTIFICATION CENTER ---------- */
        const notifLog = [];
        function showToast(title, msg = '', icon = '🔔') {
            try {
                const box = document.getElementById('toast-container');
                const el = document.createElement('div');
                el.className = 'toast-item glass';
                el.innerHTML = `<span class="text-base">${aetherIcon(icon)}</span><div class="min-w-0"><div class="font-semibold">${title}</div>${msg ? `<div class="text-[11px] opacity-80">${msg}</div>` : ''}</div>`;
                box.appendChild(el);
                requestAnimationFrame(() => el.classList.add('show'));
                setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 260); }, 3000);
                notifLog.unshift({ title, msg, icon, time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) });
                renderNotifs();
            } catch (_) {}
        }
        function renderNotifs() {
            const l = document.getElementById('notif-list');
            if (!l) return;
            l.innerHTML = notifLog.length ? notifLog.map(n => `<div class="p-2 rounded-lg bg-black/5 flex gap-2"><span>${aetherIcon(n.icon)}</span><div class="min-w-0 flex-1"><div class="font-semibold flex justify-between"><span>${n.title}</span><span class="opacity-60 text-[10px]">${n.time}</span></div><div class="opacity-80 text-[11px]">${n.msg}</div></div></div>`).join('') : '<div class="opacity-60 text-center py-3">No notifications yet.</div>';
        }
        function clearNotifs() { notifLog.length = 0; renderNotifs(); playClick(); }

        /* ---------- USER ACCOUNTS & GUEST MODE ---------- */
        let userState = { activeId: 'u1', accounts: [{ id: 'u1', name: 'Aether User', emoji: '', img: '' }] };
        try {
            const s = JSON.parse(safeStorageGet('aetheros_users', 'null'));
            if (s && s.accounts && s.accounts.length) userState = s;
        } catch (_) {}
        function saveUsers() { safeStorageSet('aetheros_users', JSON.stringify(userState)); }
        function activeUser() {
            if (guestSession) return { id: 'guest', name: 'Guest User', emoji: '🧳', img: '' };
            return userState.accounts.find(a => a.id === userState.activeId) || userState.accounts[0];
        }
        function paintAvatar(el, u) {
            if (!el) return;
            if (u.img) el.innerHTML = `<img src="${u.img}" alt="avatar" class="w-full h-full object-cover">`;
            else if (u.emoji) el.textContent = u.emoji;
            else el.textContent = u.name.slice(0, 2).toUpperCase();
        }
        function syncUsers() {
            const u = activeUser();
            ['lock-avatar', 'start-avatar', 'set-acc-avatar', 'set-sidebar-avatar'].forEach(id => paintAvatar(document.getElementById(id), u));
            document.getElementById('lock-username').textContent = u.name;
            document.getElementById('start-username').textContent = u.name;
            document.getElementById('set-acc-name').textContent = u.name;
            const sn = document.getElementById('set-sidebar-name'); if (sn) sn.textContent = u.name;
            document.getElementById('acc-name-input').value = u.name;

            const pills = document.getElementById('lock-user-pills'); pills.innerHTML = '';
            if (userState.accounts.length > 1) {
                userState.accounts.forEach(a => {
                    const b = document.createElement('button');
                    b.type = 'button';
                    b.className = 'px-3 py-1 rounded-full text-xs border cursor-pointer ' + (!guestSession && a.id === u.id ? 'bg-sky-500 text-white border-white/60' : 'bg-white/10 text-white border-white/25');
                    b.textContent = a.name;
                    b.onclick = () => { guestSession = false; userState.activeId = a.id; saveUsers(); syncUsers(); playClick(); };
                    pills.appendChild(b);
                });
            }
            const list = document.getElementById('acc-list'); list.innerHTML = '';
            userState.accounts.forEach(a => {
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/5';
                row.innerHTML = `<span>${a.name}${!guestSession && a.id === u.id ? ' (Active)' : ''}</span>`;
                if (guestSession || a.id !== u.id) {
                    const btn = document.createElement('button');
                    btn.type = 'button'; btn.className = 'ui-btn px-2 py-0.5 text-[11px]'; btn.textContent = 'Switch';
                    btn.onclick = () => { guestSession = false; userState.activeId = a.id; saveUsers(); syncUsers(); playClick(); };
                    row.appendChild(btn);
                }
                list.appendChild(row);
            });
        }
        function saveUsername() {
            const v = document.getElementById('acc-name-input').value.trim(); if (!v) return;
            if (!guestSession) { activeUser().name = v; saveUsers(); }
            syncUsers(); playClick();
            showToast('Account', `Display name set to ${v}`, '👤');
        }
        function setAvatarEmoji(e) { if (!guestSession) { activeUser().emoji = e; activeUser().img = ''; saveUsers(); } syncUsers(); playClick(); }
        function uploadAvatar(ev) {
            const f = ev.target.files[0]; if (!f) return;
            const r = new FileReader();
            r.onload = e => { if (!guestSession) { activeUser().img = e.target.result; saveUsers(); } syncUsers(); showToast('Avatar', 'Profile photo updated.', '🖼️'); };
            r.readAsDataURL(f);
        }
        function addAccount() {
            const v = document.getElementById('acc-new-input').value.trim(); if (!v) return;
            const id = 'u' + Date.now();
            guestSession = false;
            userState.accounts.push({ id, name: v, emoji: '', img: '' });
            userState.activeId = id; document.getElementById('acc-new-input').value = '';
            saveUsers(); syncUsers(); playOpen(); showToast('Account', `Added ${v}`, '👤');
        }
        function signOut() {
            if (guestSession) {
                guestSession = false;
                Object.keys(guestStore).forEach(k => delete guestStore[k]);
                showToast('Guest Session Ended', 'Temporary guest data reset.', '🧳');
            }
            sysLog('SYSTEM', `Signed out (${activeUser().name})`);
            showLock();
        }

        /* ---------- LOCK SCREEN ---------- */
        let lockVisible = false, signInOpen = false;
        function showLock() {
            lockVisible = true; signInOpen = false;
            const ls = document.getElementById('lock-screen');
            ls.classList.remove('signin-mode'); ls.classList.add('visible');
            syncUsers();
        }
        function revealSignIn() {
            if (!lockVisible || signInOpen) return;
            signInOpen = true;
            document.getElementById('lock-screen').classList.add('signin-mode');
            initAudio(); playClick();
        }
        function signIn(asGuest = false) {
            guestSession = Boolean(asGuest);
            if (guestSession) {
                Object.keys(guestStore).forEach(k => delete guestStore[k]);
                syncUsers();
            }
            initAudio();
            if (document.getElementById('chk-startup').checked) playStartupChime();
            document.getElementById('lock-screen').classList.remove('visible', 'signin-mode');
            lockVisible = false; signInOpen = false;
            renderDesktopIcons();
            renderStartGrid();
            if (window.aeChristmasWelcome) window.aeChristmasWelcome();
            const label = guestSession ? 'Guest User (Temporary Session)' : activeUser().name;
            sysLog('SYSTEM', `Signed in as ${label}`);
            showToast('Welcome!', `Signed in as ${label}`, guestSession ? '🧳' : '👋');
        }

        /* ---------- CLOCK & MINI CALENDAR ---------- */
        let use24 = true;
        function setClock24(v) { use24 = v; updateClock(); playClick(); }
        function updateClock() {
            const n = new Date();
            const showSecs = document.getElementById('chk-secs') && document.getElementById('chk-secs').checked;
            const opts = { hour: '2-digit', minute: '2-digit', hour12: !use24 };
            if (showSecs) opts.second = '2-digit';
            const t = n.toLocaleTimeString('en-US', opts);
            const d = n.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            document.getElementById('tb-time').textContent = t;
            document.getElementById('tb-date').textContent = d;
            document.getElementById('lock-time').textContent = t;
            document.getElementById('lock-date').textContent = n.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
            document.getElementById('set-clock-preview').textContent = t;
            document.getElementById('w-clock').textContent = t;
            const appClk = document.getElementById('app-clock-now');
            if (appClk) appClk.textContent = n.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: !use24 });
        }
        setInterval(updateClock, 1000); updateClock();

        function renderCalendarInto(headId, gridId) {
            const n = new Date(), y = n.getFullYear(), m = n.getMonth();
            document.getElementById(headId).textContent = n.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            const first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate();
            const g = document.getElementById(gridId); g.innerHTML = '';
            for (let i = 0; i < first; i++) g.appendChild(document.createElement('div'));
            for (let d = 1; d <= days; d++) {
                const c = document.createElement('div');
                c.className = 'py-1 rounded-lg ' + (d === n.getDate() ? 'text-white font-bold' : 'bg-black/5');
                if (d === n.getDate()) c.style.background = 'var(--accent)';
                c.textContent = d; g.appendChild(c);
            }
        }
        renderCalendarInto('nc-cal-head', 'nc-cal-grid');

        /* ---------- APP REGISTRY, STORE & VIRTUAL DESKTOPS ---------- */
        const apps = {
            calculator: { name: 'Calculator', icon: '🧮', core: true, cat: 'utility' },
            explorer: { name: 'File Explorer', icon: '📁', core: true, cat: 'system' },
            photos: { name: 'Photos', icon: '🖼️', core: true, cat: 'media' },
            media: { name: 'Media Player', icon: '🎵', core: true, cat: 'media' },
            terminal: { name: 'Terminal', icon: '💻', core: true, cat: 'system' },
            settings: { name: 'Settings', icon: '⚙️', core: true, cat: 'system' },
            taskmgr: { name: 'Task Manager', icon: '📊', core: true, cat: 'system' },
            store: { name: 'Aether Store', icon: '🛍️', core: true, cat: 'utility' },
            code: { name: 'Aether Code', icon: '🧑‍💻', core: true, cat: 'utility' },
            snip: { name: 'Snipping Tool', icon: '✂️', core: true, cat: 'media' },
            worldclock: { name: 'World Clock', icon: '🌍', core: true, cat: 'utility' },
            clock: { name: 'Clock & Timer', icon: '⏱️', core: true, cat: 'utility' },
            color: { name: 'Color Picker', icon: '🎨', core: true, cat: 'utility' },
            game2048: { name: '2048', icon: '🔢', core: true, cat: 'game' },
            minesweeper: { name: 'Minesweeper', icon: '💣', core: true, cat: 'game' },
            tictactoe: { name: 'Tic-Tac-Toe', icon: '❌', core: true, cat: 'game' },
            notepad: { name: 'Notepad', icon: '📝', core: true, cat: 'utility' },
            syslog: { name: 'System Log', icon: '📜', core: true, cat: 'system' },
            help: { name: 'Help & Guide', icon: '❓', core: true, cat: 'system' },
            recyclebin: { name: 'Recycle Bin', icon: '🗑️', core: true, cat: 'system' },
            about: { name: 'About', icon: 'ℹ️', core: true, cat: 'system' }
        };

        let iconSortMode = 'default';
        function sortDesktopIcons(mode) {
            iconSortMode = mode;
            renderDesktopIcons();
            playClick();
            sysLog('THEME', `Sorted desktop icons by ${mode}`);
            showToast('Desktop Sorted', `Arranged by ${mode === 'name' ? 'Name' : 'Type'}`, mode === 'name' ? '🔤' : '🗂️');
        }

        let installedPlugins = ['code', 'snip'];
        try {
            const p = JSON.parse(safeStorageGet('aether_plugins', 'null'));
            if (Array.isArray(p)) installedPlugins = p;
        } catch (_) {}
        function savePlugins() { safeStorageSet('aether_plugins', JSON.stringify(installedPlugins)); }
        function isAppInstalled(id) { return apps[id].core || installedPlugins.includes(id); }

        let rbItems = [
            { id: 'r1', name: 'old_theme.bak', size: '12 KB' },
            { id: 'r2', name: 'temp_cache.tmp', size: '48 KB' },
            { id: 'r3', name: 'draft_notes.txt', size: '4 KB' }
        ];
        let rbSel = null;

        function renderDesktopIcons() {
            const box = document.getElementById('desktop-icons');
            if (!box) return;
            box.innerHTML = '';
            let entries = Object.entries(apps).filter(([id]) => id !== 'archive' && ['explorer','media','settings','profile','gallery','secret'].includes(id) && isAppInstalled(id));
            if (iconSortMode === 'name') {
                entries.sort((a, b) => a[1].name.localeCompare(b[1].name));
            } else if (iconSortMode === 'type') {
                entries.sort((a, b) => a[1].cat.localeCompare(b[1].cat) || a[1].name.localeCompare(b[1].name));
            }
            entries.forEach(([id, info]) => {
                const el = document.createElement('div');
                el.className = 'desktop-icon';
                el.setAttribute('data-id', id);
                if (id === 'recyclebin') {
                    el.innerHTML = `<div class="relative text-4xl mb-1"><span>🗑️</span><span id="rb-badge" class="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">${rbItems.length}</span></div><span class="text-[11px] font-medium leading-tight">${info.name}</span>`;
                    if (!rbItems.length) el.querySelector('#rb-badge').classList.add('hidden');
                } else {
                    el.innerHTML = `<span class="text-4xl mb-1">${aetherIcon(info.icon)}</span><span class="text-[11px] font-medium leading-tight">${info.name}</span>`;
                }
                el.onclick = () => openApp(id);
                box.appendChild(el);
            });
        }
        function renderStartGrid() {
            const q = (document.getElementById('start-search').value || '').toLowerCase();
            const g = document.getElementById('start-grid');
            if (!g) return;
            g.innerHTML = '';
            Object.entries(apps).forEach(([id, info]) => {
                if (id === 'archive' || !isAppInstalled(id)) return;
                if (q && !info.name.toLowerCase().includes(q)) return;
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'ui-btn p-2 flex flex-col items-center gap-1';
                b.innerHTML = `<span class="text-xl">${aetherIcon(info.icon)}</span><span class="truncate w-full">${info.name}</span>`;
                b.onclick = () => { openApp(id); closeFlyouts(); };
                g.appendChild(b);
            });
        }
        function renderStore() {
            const box = document.getElementById('store-list'); box.innerHTML = '';
            [['code', 'Aether Code', 'Lightweight HTML/CSS/JS editor with live preview.'],
             ['snip', 'Snipping Tool', 'Real PNG desktop screenshot capture tool.']
            ].forEach(([id, name, desc]) => {
                const inst = installedPlugins.includes(id);
                const row = document.createElement('div');
                row.className = 'p-3 rounded-xl bg-black/5 flex items-center justify-between gap-2';
                row.innerHTML = `<div><div class="font-semibold">${aetherIcon(apps[id].icon)} ${name}</div><div class="opacity-70 text-[11px]">${desc}</div></div>`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer ' + (inst ? 'bg-rose-500/20 text-rose-600' : 'accent-btn');
                btn.textContent = inst ? 'Uninstall' : 'Install';
                btn.onclick = () => {
                    if (inst) { installedPlugins = installedPlugins.filter(x => x !== id); closeApp(id); sysLog('APP', `Uninstalled ${name}`); showToast('Aether Store', `Uninstalled ${name}`, '🗑️'); }
                    else { installedPlugins.push(id); sysLog('APP', `Installed ${name}`); showToast('Aether Store', `Installed ${name}`, '✅'); }
                    savePlugins(); renderDesktopIcons(); renderStartGrid(); renderStore(); playClick();
                };
                row.appendChild(btn); box.appendChild(row);
            });
        }

        let currentDesk = 1;
        const winDesk = {};
        function switchDesktop() {
            currentDesk = currentDesk === 1 ? 2 : 1;
            document.getElementById('desk-badge').textContent = 'D' + currentDesk;
            document.getElementById('w-desk').textContent = String(currentDesk);
            openSet.forEach(id => {
                const w = document.getElementById('win-' + id);
                if (!w) return;
                const d = winDesk[id] || 1;
                w.classList.toggle('desk-hidden', d !== currentDesk);
            });
            sysLog('SYSTEM', `Switched to Virtual Desktop ${currentDesk}`);
            showToast('Virtual Desktop', `Switched to Desktop ${currentDesk}`, '🖥️');
            playClick();
        }

        /* ---------- FILE EXPLORER & ARTWORKS ---------- */
        const arts = [
            { name: 'Cyber_Horizon.png', label: 'Cyber Horizon — Neon Dusk', c1: '#0f172a', c2: '#38bdf8', src: '' },
            { name: 'Bloom_Glass.png', label: 'Bloom Glass — Aether Abstract', c1: '#1d4ed8', c2: '#a855f7', src: '' },
            { name: 'Solar_Wave.png', label: 'Solar Wave — Sunset Glow', c1: '#7c2d12', c2: '#f43f5e', src: '' },
            { name: 'Emerald_Mist.png', label: 'Emerald Mist — Forest Calm', c1: '#064e3b', c2: '#34d399', src: '' },
            { name: 'Starlight_Grid.png', label: 'Starlight Grid — Retro Space', c1: '#1e1b4b', c2: '#06b6d4', src: '' },
            { name: 'Aurora_Peak.png', label: 'Aurora Peak — Night Sky', c1: '#020617', c2: '#10b981', src: '' }
        ];
        function artSvg(a, big = false) {
            const w = big ? 460 : 88, h = big ? 260 : 54;
            return `<svg width="${w}" height="${h}" viewBox="0 0 200 120" class="rounded-lg"><defs><linearGradient id="g_${a.name.replace(/\W/g,'')}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a.c1}"/><stop offset="100%" stop-color="${a.c2}"/></linearGradient></defs><rect width="200" height="120" fill="url(#g_${a.name.replace(/\W/g,'')})"/><circle cx="150" cy="36" r="24" fill="rgba(255,255,255,0.22)"/><path d="M0 95 L55 55 L110 88 L155 48 L200 85 L200 120 L0 120 Z" fill="rgba(0,0,0,0.28)"/></svg>`;
        }
        const vfs = {
            'C:\\': [
                { name: 'System32', type: 'folder', path: 'C:\\System32', icon: '📁' },
                { name: 'Music', type: 'folder', path: 'C:\\Music', icon: '📁' },
                { name: 'Website', type: 'folder', path: 'C:\\Website', icon: '🌐' },
                { name: 'Pictures', type: 'folder', path: 'C:\\Pictures', icon: '🖼️' },
                { name: 'Drivers', type: 'folder', path: 'C:\\Drivers', icon: '🧩' },
                { name: 'Logs', type: 'folder', path: 'C:\\Logs', icon: '📜' },
                { name: 'Registry', type: 'folder', path: 'C:\\Registry', icon: '🔑' },
                { name: 'readme.txt', type: 'file', icon: '📄', content: 'Welcome to AetherOS 11!\nTip: Try typing "eyxoryn" in Terminal.' }
            ],
            'C:\\Music': [],
            'C:\\System32': [
                { name: 'reset.sh', type: 'reset', icon: '📄' },
                { name: 'kernel_aether.sys', type: 'file', icon: '⚙️', content: 'AetherOS Kernel v11.0.26\nStatus: OK' },
                { name: 'ntdll.dll', type: 'file', icon: '⚙️', content: 'System Layer Library — Ready' },
                { name: 'aether_shell.exe', type: 'file', icon: '⚙️', content: 'Desktop Shell Process — Active' }
            ],
            'C:\\Website': [{ name: 'index.html', type: 'file', icon: '🌐', content: '<h1>AetherOS 11 Web Showcase</h1>' }],
            'C:\\Pictures': [
                { name: 'Arts', type: 'folder', path: 'C:\\Pictures\\Arts', icon: '🖼️' },
                { name: 'Screenshots', type: 'folder', path: 'C:\\Pictures\\Screenshots', icon: '📸' }
            ],
            'C:\\Pictures\\Arts': arts.map((a, i) => ({ name: a.name, type: 'image', idx: i })),
            'C:\\Pictures\\Screenshots': [],
            'C:\\Drivers': [{ name: 'audio_webaudio.drv', type: 'file', icon: '🧩', content: 'Web Audio API Synth Driver v2.8' }],
            'C:\\Logs': [{ name: 'boot.log', type: 'file', icon: '📜', content: '[OK] Boot complete\n[OK] Shell loaded' }],
            'C:\\Registry': [{ name: 'aether_prefs.reg', type: 'file', icon: '🔑', content: '[HKEY_LOCAL_MACHINE\\AetherOS]\n"Version"="11.0.28"' }]
        };
        // Bundled virtual system inventory. These are virtual files, not host OS files.
        {
            const inventories = {
                'C:\\System32': [
                    ['bootmgr.efi','Boot manager'], ['winload.efi','System loader'], ['hal.dll','Hardware abstraction layer'],
                    ['aethercore.dll','Core runtime'], ['aether_ui.dll','Window and interface services'], ['aether_audio.dll','Audio services'],
                    ['aether_net.dll','Network services'], ['aetherfs.sys','Virtual file system'], ['sessionmgr.exe','Session manager'],
                    ['services.exe','Service controller'], ['taskhost.exe','Background task host'], ['explorer.exe','Desktop shell'],
                    ['conhost.exe','Console host'], ['runtimebroker.exe','Application runtime broker'], ['fontcache.dat','Font cache'],
                    ['iconcache.db','Icon cache'], ['bootconfig.ini','Boot configuration'], ['locale.dat','Language resources'],
                    ['display.dll','Display composition'], ['input.dll','Keyboard and pointer input'], ['powercfg.exe','Power configuration'],
                    ['diagnostics.exe','System diagnostics'], ['eventlog.dll','Event logging'], ['recovery.exe','Recovery environment'],
                    ['configsvc.exe','Configuration service'], ['update_agent.exe','Update service'], ['themeengine.dll','Theme engine'],
                    ['mediafoundation.dll','Media framework'], ['clipboardsvc.exe','Clipboard service'], ['notifications.dll','Notification service'],
                    ['taskschd.dll','Task scheduling'], ['version.ini','Version metadata'], ['shutdown.exe','Power management'],
                    ['aether_session.dat','Session state'], ['resources.pak','Interface resources'], ['shell32.dll','Shell library']
                ],
                'C:\\Drivers': [
                    ['display_wddm.drv','Display compositor'], ['input_touch.drv','Touch input'], ['keyboard_hid.drv','Keyboard input'],
                    ['mouse_hid.drv','Pointer input'], ['storage_vfs.drv','Virtual storage'], ['network_web.drv','Browser network adapter'],
                    ['battery_acpi.drv','Battery status bridge'], ['audio_output.drv','Audio output'], ['audio_input.drv','Audio input'],
                    ['clipboard_bridge.drv','Clipboard bridge'], ['screen_scale.drv','Display scaling'], ['timer_service.drv','Timer service'],
                    ['media_codec.drv','Media decoding'], ['file_picker.drv','File selection'], ['notification_bridge.drv','Notification bridge'],
                    ['power_manager.drv','Power management'], ['sensor_orientation.drv','Screen orientation'], ['font_renderer.drv','Font rendering'],
                    ['graphics_canvas.drv','Canvas graphics'], ['usb_virtual.drv','Virtual peripheral interface'], ['driver_index.inf','Driver manifest']
                ],
                'C:\\Registry': [
                    ['system.reg','[HKEY_LOCAL_MACHINE\\SYSTEM]\n"Shell"="AetherShell"'],
                    ['software.reg','[HKEY_LOCAL_MACHINE\\SOFTWARE\\AetherOS]\n"Edition"="11"'],
                    ['user_profile.reg','[HKEY_CURRENT_USER\\Profile]\n"Mode"="Local"'],
                    ['desktop.reg','[HKEY_CURRENT_USER\\Desktop]\n"Theme"="Default"'],
                    ['taskbar.reg','[HKEY_CURRENT_USER\\Taskbar]\n"Alignment"="Center"'],
                    ['explorer.reg','[HKEY_CURRENT_USER\\Explorer]\n"View"="Grid"'],
                    ['audio.reg','[HKEY_CURRENT_USER\\Audio]\n"Enabled"=dword:00000001'],
                    ['display.reg','[HKEY_CURRENT_USER\\Display]\n"Scale"="Auto"'],
                    ['language.reg','[HKEY_CURRENT_USER\\International]\n"Locale"="en-US"'],
                    ['accessibility.reg','[HKEY_CURRENT_USER\\Accessibility]\n"ReducedMotion"=dword:00000000'],
                    ['network.reg','[HKEY_LOCAL_MACHINE\\Network]\n"Adapter"="Web"'],
                    ['startup.reg','[HKEY_LOCAL_MACHINE\\Startup]\n"Shell"="Enabled"'],
                    ['services.reg','[HKEY_LOCAL_MACHINE\\Services]\n"Session"="Auto"'],
                    ['filetypes.reg','[HKEY_CLASSES_ROOT]\n".txt"="TextDocument"'],
                    ['recovery.reg','[HKEY_LOCAL_MACHINE\\Recovery]\n"Enabled"=dword:00000001'],
                    ['theme.reg','[HKEY_CURRENT_USER\\Themes]\n"Accent"="Default"'],
                    ['media.reg','[HKEY_CURRENT_USER\\Media]\n"Library"="Music"'],
                    ['notifications.reg','[HKEY_CURRENT_USER\\Notifications]\n"Enabled"=dword:00000001']
                ],
                'C:\\Website': [
                    ['manifest.json','{"name":"AetherOS 11","display":"standalone"}'],
                    ['service-worker.js','// Virtual website service worker resource'],
                    ['styles.css','/* Virtual desktop stylesheet */'], ['shell.js','// Virtual shell resource'],
                    ['boot.js','// Virtual startup resource'], ['recovery.js','// Virtual recovery resource'],
                    ['apps.json','{"description":"Bundled application catalog"}'], ['assets.json','{"base":"https://eyxooryn.github.io/"}'],
                    ['config.json','{"product":"AetherOS","version":"11"}'], ['locales.json','{"languages":["en","id","es"]}'],
                    ['theme.css','/* Virtual theme resource */'], ['icons.svg','<!-- Virtual icon resource -->'],
                    ['wallpapers.json','{"description":"Wallpaper catalog"}'], ['media.json','{"description":"Media library index"}'],
                    ['version.txt','AetherOS 11 | Build 26.12'], ['robots.txt','User-agent: *\nAllow: /'],
                    ['offline.html','<h1>AetherOS offline</h1>'], ['README.txt','Virtual website resource directory.'],
                    ['resource-map.json','{"origin":"https://eyxooryn.github.io/"}'], ['startup.html','<h1>AetherOS Startup</h1>']
                ]
            };
            for (const [path, entries] of Object.entries(inventories)) {
                for (const [name, description] of entries) {
                    if (!vfs[path].some(item => item.name.toLowerCase() === name.toLowerCase())) {
                        vfs[path].push({name, type:'file', icon:'📄', content:description});
                    }
                }
            }
        }
        let curPath = 'C:\\', expSel = -1;

        function goPath(p) { curPath = p; expSel = -1; renderExplorer(); playClick(); }
        function expUp() {
            if (curPath === 'C:\\') return;
            const parts = curPath.split('\\'); parts.pop();
            const np = parts.join('\\');
            curPath = np.endsWith(':') ? np + '\\' : (np || 'C:\\');
            expSel = -1; renderExplorer(); playClick();
        }
        function renderExplorer() {
            const bc = document.getElementById('exp-breadcrumbs');
            const grid = document.getElementById('exp-grid');
            if (!bc || !grid) return;
            bc.innerHTML = '';
            const parts = curPath.split('\\').filter(Boolean);
            let acc = '';
            parts.forEach((seg, idx) => {
                acc = idx === 0 ? seg + '\\' : acc + (acc.endsWith('\\') ? '' : '\\') + seg;
                const target = acc;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'px-1.5 py-0.5 rounded hover:bg-sky-500/20 font-semibold cursor-pointer shrink-0';
                btn.textContent = idx === 0 ? 'C:' : seg;
                btn.onclick = () => goPath(target);
                bc.appendChild(btn);
                if (idx < parts.length - 1) {
                    const sep = document.createElement('span');
                    sep.className = 'opacity-40'; sep.textContent = '›';
                    bc.appendChild(sep);
                }
            });
            document.getElementById('exp-art-bar').classList.add('hidden');
            document.getElementById('explorer-upload').style.display = curPath === 'C:\\Pictures\\Arts' ? 'none' : '';
            grid.innerHTML = '';
            const q = ((document.getElementById('exp-search') && document.getElementById('exp-search').value) || '').trim().toLowerCase();
            if (curPath === 'C:\\Music') vfs[curPath] = tracks.map((t, idx) => ({name:t.name, type:'music', idx, icon:'🎵'}));
            const items = (vfs[curPath] || []).filter(it => !q || it.name.toLowerCase().includes(q));
            if (!items.length) { grid.innerHTML = '<div class="col-span-full text-xs opacity-60 py-8 text-center">No matching files or folders.</div>'; return; }
            items.forEach((it, i) => {
                const d = document.createElement('div');
                d.className = 'p-2 rounded-xl flex flex-col items-center text-center gap-1 cursor-pointer border text-xs ' + (expSel === i ? 'bg-sky-500/20 border-sky-500/50' : 'bg-black/5 border-transparent hover:bg-black/10');
                if (it.type === 'image') {
                    const a = arts[it.idx];
                    d.innerHTML = (a && a.src ? `<img src="${a.src}" class="w-full h-14 object-cover rounded-lg">` : (a ? artSvg(a, false) : '🖼️')) + `<span class="truncate w-full text-[11px]">${it.name}</span>`;
                } else {
                    d.innerHTML = `<span class="text-3xl">${aetherIcon(it.icon || (it.type === 'folder' ? '📁' : '📄'))}</span><span class="truncate w-full text-[11px]">${it.name}</span>`;
                }
                d.onclick = () => { expSel = i; playClick(); renderExplorer(); };
                d.ondblclick = () => {
                    if (it.type === 'reset') { confirmFactoryReset(); }
                    else if (it.type === 'music') { mpIdx = it.idx; mpStart(); openApp('media'); }
                    else if (/\.exe$/i.test(it.name)) launchVirtualExe(it.name);
                    else if (it.type === 'folder') goPath(it.path);
                    else if (it.type === 'image') { photoIdx = it.idx; photoScale = 1; renderPhoto(); openApp('photos'); }
                    else {
                        document.getElementById('notepad-title').textContent = `📝 ${it.name}`;
                        document.getElementById('notepad-text').value = it.content || '';
                        openApp('notepad');
                    }
                };
                grid.appendChild(d);
            });
        }
        let fileCount = 1, folderCount = 1;
        function expNewFile() {
            if (curPath === 'C:\\Pictures\\Arts') { showToast('Read only','Artwork folder is locked.','🔒'); return; }
            const name = prompt('New file name:', `note_${fileCount++}.txt`);
            if (!name || !name.trim()) return;
            vfs[curPath].push({ name: name.trim(), type: 'file', icon: '📄', content: '' });
            renderExplorer(); sysLog('APP', `Created file ${name.trim()} in ${curPath}`);
            showToast('File Created', `Added "${name.trim()}"`, '📄');
        }
        function expNewFolder() {
            if (curPath === 'C:\\Pictures\\Arts') { showToast('Read only','Artwork folder is locked.','🔒'); return; }
            const name = prompt('New folder name:', `New Folder (${folderCount++})`);
            if (!name || !name.trim()) return;
            const p = (curPath.endsWith('\\') ? curPath : curPath + '\\') + name.trim();
            vfs[curPath].push({ name: name.trim(), type: 'folder', path: p, icon: '📁' });
            vfs[p] = [];
            renderExplorer(); sysLog('APP', `Created folder ${p}`);
            showToast('Folder Created', `Added "${name.trim()}"`, '📁');
        }
        function expRenameSelected() {
            if (curPath === 'C:\\Pictures\\Arts') { showToast('Read only','Artwork folder is locked.','🔒'); return; }
            if (expSel < 0 || !vfs[curPath][expSel]) return;
            const it = vfs[curPath][expSel];
            const n = prompt('Rename item:', it.name);
            if (n && n.trim()) { it.name = n.trim(); renderExplorer(); showToast('Renamed', `Now "${it.name}"`, '✏️'); }
        }
        function expDeleteSelected() {
            if (curPath === 'C:\\Pictures\\Arts') { showToast('Read only','Artwork folder is locked.','🔒'); return; }
            if (expSel < 0 || !vfs[curPath][expSel]) return;
            const [removed] = vfs[curPath].splice(expSel, 1);
            expSel = -1;
            rbItems.push({ id: 'rb' + Date.now(), name: removed.name, size: '8 KB' });
            renderExplorer(); renderRB(); renderDesktopIcons();
            sysLog('APP', `Moved ${removed.name} to Recycle Bin`);
            showToast('Moved to Recycle Bin', removed.name, '🗑️');

            if (curPath === 'C:\\Website' && removed.name.toLowerCase() === 'index.html') {
                if (typeof window.triggerBsodEasterEgg === 'function') {
                    window.triggerBsodEasterEgg();
                }
            }
        } 
        function uploadLocalFile(ev) {
            if (curPath === 'C:\\Pictures\\Arts') { showToast('Read only','Artwork folder is locked.','🔒'); return; }
            Array.from(ev.target.files || []).forEach(f => {
                const r = new FileReader();
                r.onload = e => {
                    vfs[curPath].push({ name: f.name, type: 'file', icon: '📄', content: typeof e.target.result === 'string' ? e.target.result : '[Binary file]' });
                    renderExplorer(); showToast('Uploaded', f.name, '📤');
                };
                if (f.type.startsWith('text/')) r.readAsText(f); else r.readAsDataURL(f);
            });
        }

        /* ---------- PHOTOS VIEWER ---------- */
        let photoIdx = 0, photoScale = 1;
        function renderPhoto() {
            const a = arts[photoIdx], st = document.getElementById('photo-stage');
            st.style.transform = `scale(${photoScale})`;
            st.innerHTML = a.src ? `<img src="${a.src}" class="max-h-[270px] rounded-lg">` : artSvg(a, true);
            document.getElementById('photos-title').textContent = `🖼️ ${a.name}`;
            document.getElementById('photo-caption').textContent = a.label;
            document.getElementById('photo-count').textContent = `${photoIdx + 1} / ${arts.length}`;
            document.getElementById('photo-zoom-lbl').textContent = Math.round(photoScale * 100) + '%';
        }
        function photoNav(d) { photoIdx = (photoIdx + d + arts.length) % arts.length; photoScale = 1; playClick(); renderPhoto(); }
        function photoZoom(d) { photoScale = Math.max(0.4, Math.min(2.2, photoScale + d)); playClick(); renderPhoto(); }
        /* ---------- WINDOW MANAGER & SNAP LAYOUTS ---------- */
        let topZ = 200;
        const openSet = new Set();
        let snapTarget = null;

        document.querySelectorAll('.win-controls button').forEach(btn => {
            btn.addEventListener('mousedown', e => e.stopPropagation());
            btn.addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
            btn.addEventListener('click', e => {
                e.stopPropagation(); e.preventDefault();
                const act = btn.getAttribute('data-act'), app = btn.getAttribute('data-app');
                if (act === 'min') minApp(app);
                if (act === 'max') maxApp(app);
                if (act === 'close') closeApp(app);
            });
        });

        function openSnapMenu(e, app) {
            e.preventDefault(); e.stopPropagation();
            snapTarget = app;
            const m = document.getElementById('snap-menu');
            m.style.left = Math.min(e.clientX - 60, window.innerWidth - 190) + 'px';
            m.style.top = Math.min(e.clientY + 12, window.innerHeight - 110) + 'px';
            m.classList.add('open');
        }
        function applySnap(mode) {
            document.getElementById('snap-menu').classList.remove('open');
            if (!snapTarget) return;
            const w = document.getElementById('win-' + snapTarget);
            if (!w) return;
            w.classList.remove('maximized', 'snap-left', 'snap-right');
            if (mode === 'left') w.classList.add('snap-left');
            if (mode === 'right') w.classList.add('snap-right');
            if (mode === 'full') w.classList.add('maximized');
            if (mode === 'center') {
                w.style.top = '48px';
                w.style.left = Math.max(8, (window.innerWidth - w.offsetWidth) / 2) + 'px';
            }
            playClick();
        }

        function focusApp(id) { const w = document.getElementById('win-' + id); if (w) w.style.zIndex = ++topZ; }
        function openApp(id) {
            try {
                const w = document.getElementById('win-' + id); if (!w) return;
                const wasOpen = w.classList.contains('open');
                winDesk[id] = currentDesk;
                w.classList.remove('minimized', 'desk-hidden'); w.classList.add('open');
                focusApp(id); openSet.add(id);
                renderTabs(); renderTaskMgr();
                if (!wasOpen) { playOpen(); sysLog('APP', `Opened ${apps[id] ? apps[id].name : id}`); }
                if (id === 'explorer') renderExplorer();
                if (id === 'media') renderPlaylist();
                if (id === 'recyclebin') renderRB();
                if (id === 'store') renderStore();
                if (id === 'calendar') renderCalendarInto('cal-header', 'cal-grid');
                if (id === 'worldclock') renderWorldClock();
                if (id === 'color') { cpUpdate(); cpGenPalette(); }
                if (id === 'game2048' && !grid2048.length) g2048Reset();
                if (id === 'syslog') renderSysLog();
                if (id === 'settings') renderRestorePoints();
                if (id === 'minesweeper' && !document.getElementById('mine-grid').children.length) initMine();
                if (id === 'tictactoe' && !document.getElementById('ttt-grid').children.length) renderTTT();
                if (id === 'terminal') setTimeout(() => document.getElementById('term-input').focus(), 60);
            } catch (_) {}
        }
        function minApp(id) {
            const w = document.getElementById('win-' + id); if (!w) return;
            w.classList.remove('open'); w.classList.add('minimized'); playClick();
        }
        function maxApp(id) {
            const w = document.getElementById('win-' + id); if (!w) return;
            w.classList.remove('snap-left', 'snap-right');
            w.classList.toggle('maximized'); playClick();
        }
        function closeApp(id) {
            const w = document.getElementById('win-' + id); if (!w) return;
            w.classList.remove('open', 'minimized', 'maximized', 'snap-left', 'snap-right');
            openSet.delete(id);
            if (id === 'media') mpStop();
            renderTabs(); renderTaskMgr(); playClose();
            sysLog('APP', `Closed ${apps[id] ? apps[id].name : id}`);
        }
        function renderTabs() {
            const box = document.getElementById('taskbar-tabs'); box.innerHTML = '';
            openSet.forEach(id => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'ui-btn h-8 px-2 text-xs flex items-center gap-1 shrink-0';
                b.innerHTML = `<span>${aetherIcon(apps[id].icon)}</span>`;
                b.title = apps[id].name;
                b.onclick = () => {
                    const w = document.getElementById('win-' + id);
                    if (w.classList.contains('minimized') || !w.classList.contains('open')) openApp(id);
                    else minApp(id);
                };
                box.appendChild(b);
            });
        }

        /* Drag: one captured pointer, latest coordinates, one transform per frame. */
        let dragWin=null, dragStart=null, dragRaf=null, dragMoved=false;
        let dragPointer=null, dragX=0, dragY=0, baseLeft=0, baseTop=0, nextLeft=0, nextTop=0;
        function startDrag(e,winId) {
            if(e.type!=='pointerdown' || !e.isPrimary || e.button!==0 || e.target.closest('.win-controls,button')) return;
            const w=document.getElementById(winId); if(!w || dragWin) return;
            const r=w.getBoundingClientRect();
            dragWin=w; dragPointer=e.pointerId; dragMoved=false;
            dragStart={x:e.clientX,y:e.clientY,ratio:(e.clientX-r.left)/Math.max(1,r.width)};
            baseLeft=r.left; baseTop=r.top; nextLeft=baseLeft; nextTop=baseTop;
            dragX=e.clientX-r.left; dragY=e.clientY-r.top;
            focusApp(winId.replace('win-',''));
            e.preventDefault();
            try { e.currentTarget.setPointerCapture(e.pointerId); } catch(_) {}
            document.addEventListener('pointermove',onDrag,{passive:true});
            document.addEventListener('pointerup',endDrag);
            document.addEventListener('pointercancel',endDrag);
            window.addEventListener('blur',endDrag);
        }
        function flushDragPos() {
            dragRaf=null;
            if(dragWin && dragMoved) dragWin.style.transform=`translate3d(${nextLeft-baseLeft}px,${nextTop-baseTop}px,0)`;
        }
        function onDrag(e) {
            if(!dragWin || e.pointerId!==dragPointer) return;
            if(!dragMoved) {
                if(Math.hypot(e.clientX-dragStart.x,e.clientY-dragStart.y)<3) return;
                if(['maximized','snap-left','snap-right'].some(c=>dragWin.classList.contains(c))) {
                    dragWin.classList.remove('maximized','snap-left','snap-right');
                    dragX=dragStart.ratio*dragWin.offsetWidth; dragY=20;
                    baseLeft=Math.max(0,Math.min(innerWidth-80,e.clientX-dragX));
                    baseTop=Math.max(0,Math.min(innerHeight-100,e.clientY-dragY));
                }
                dragWin.classList.add('ae-dragging');
                dragWin.style.left=baseLeft+'px'; dragWin.style.top=baseTop+'px'; dragMoved=true;
            }
            nextLeft=Math.max(0,Math.min(innerWidth-80,e.clientX-dragX));
            nextTop=Math.max(0,Math.min(innerHeight-100,e.clientY-dragY));
            if(dragRaf===null) dragRaf=requestAnimationFrame(flushDragPos);
        }
        function endDrag(e) {
            if(!dragWin || (e && e.pointerId!==undefined && e.pointerId!==dragPointer)) return;
            if(dragRaf!==null){cancelAnimationFrame(dragRaf);dragRaf=null;}
            if(dragMoved) {
                if(e && e.type==='pointerup') {
                    nextLeft=Math.max(0,Math.min(innerWidth-80,e.clientX-dragX));
                    nextTop=Math.max(0,Math.min(innerHeight-100,e.clientY-dragY));
                }
                dragWin.style.left=nextLeft+'px'; dragWin.style.top=nextTop+'px'; dragWin.style.transform='';
                if(e && e.type==='pointerup') {
                    if(e.clientY<12) dragWin.classList.add('maximized');
                    else if(innerWidth>=640 && (e.clientX<12 || e.clientX>innerWidth-12)) {
                        dragWin.classList.remove('maximized','snap-left','snap-right'); dragWin.classList.add(e.clientX<12?'snap-left':'snap-right');
                    }
                }
                try {localStorage.setItem('ae11-pos-'+dragWin.id,JSON.stringify([dragWin.style.left,dragWin.style.top]));} catch(_) {}
            }
            dragWin.classList.remove('ae-dragging'); dragWin=null; dragPointer=null; dragMoved=false;
            document.removeEventListener('pointermove',onDrag); document.removeEventListener('pointerup',endDrag);
            document.removeEventListener('pointercancel',endDrag); window.removeEventListener('blur',endDrag);
        }

        /* ---------- FLYOUTS & QUICK SETTINGS ---------- */
        function closeFlyouts() {
            ['start-menu', 'widget-board', 'action-center', 'notif-center', 'clipboard-panel'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.classList.remove('open');
            });
            document.getElementById('context-menu').classList.remove('open');
            document.getElementById('snap-menu').classList.remove('open');
        }
        function toggleFlyout(id) {
            const el = document.getElementById(id);
            const open = el.classList.contains('open');
            closeFlyouts();
            if (!open) { el.classList.add('open'); if (id === 'start-menu') renderStartGrid(); }
            playClick();
        }
        document.addEventListener('click', e => {
            if (e.target.closest('.flyout-panel') || e.target.closest('#taskbar') || e.target.closest('#context-menu') || e.target.closest('#snap-menu') || e.target.closest('.win-controls')) return;
            closeFlyouts();
        });
        function toggleQuick(which) {
            if (which === 'wifi') {
                const c = document.getElementById('chk-wifi'); c.checked = !c.checked;
                document.getElementById('ac-wifi').classList.toggle('accent-btn', c.checked);
                document.getElementById('ac-wifi').classList.toggle('ui-btn', !c.checked);
                syncNetwork();
            } else if (which === 'air') {
                const c = document.getElementById('chk-airplane'); c.checked = !c.checked;
                document.getElementById('ac-air').classList.toggle('!bg-amber-600', c.checked);
                document.getElementById('ac-air').classList.toggle('text-white', c.checked);
                syncNetwork();
            } else if (which === 'night') {
                const c = document.getElementById('chk-night-sys'); setNightLight(!c.checked);
            }
            playClick();
        }
        function setNightWarmth(v) {
            queueSlider('warmth', v, value => {
                const label=document.getElementById('set-warm-lbl');
                if(label && label.textContent!==value+'%') label.textContent=value+'%';
                const overlay=document.getElementById('nightlight-overlay');
                if(overlay && document.getElementById('chk-night-sys').checked) overlay.style.opacity=String(Number(value)/100);
            });
        }
        function setNightLight(on) {
            const chk = document.getElementById('chk-night-sys'); if (chk) chk.checked = on;
            const overlay=document.getElementById('nightlight-overlay');
            if(overlay) overlay.style.opacity = on ? String(Number(document.getElementById('set-warm-slider').value)/100) : '0';
            document.getElementById('ac-night').classList.toggle('!bg-amber-600', on);
            document.getElementById('ac-night').classList.toggle('text-white', on);
        }
        function syncNetwork() {
            const wifi = document.getElementById('chk-wifi').checked, air = document.getElementById('chk-airplane').checked;
            const st = document.getElementById('net-status');
            
            if (air) { st.textContent = 'Airplane Mode'; document.getElementById('tray-wifi').textContent = '✈️'; }
            else if (wifi) { st.textContent = 'Connected • Aether_5G'; document.getElementById('tray-wifi').textContent = '📶'; }
            else { st.textContent = 'Disconnected'; document.getElementById('tray-wifi').textContent = '📵'; }
        }

        /* ---------- STATUS BADGE & CLIPBOARD ---------- */
        const osStartTime = Date.now();
        let statusBadgeOn = true;
        function setStatusBadge(on) {
            statusBadgeOn = on;
            const b = document.getElementById('mini-status-badge');
            if (b) b.classList.toggle('hidden-badge', !on);
            const c = document.getElementById('chk-status-badge');
            if (c) c.checked = on;
            playClick();
        }
        setInterval(() => {
            const secs = Math.floor((Date.now() - osStartTime) / 1000);
            const mm = String(Math.floor(secs / 60)).padStart(2, '0');
            const ss = String(secs % 60).padStart(2, '0');
            const u = document.getElementById('sb-uptime');
            if (u) u.textContent = `${mm}:${ss}`;
            const w = document.getElementById('sb-wins');
            if (w) w.textContent = String(openSet.size);
        }, 1000);

        const clipHistory = [];
        function addClipboard(text) {
            const clean = (text || '').trim();
            if (!clean) return;
            const idx = clipHistory.indexOf(clean);
            if (idx !== -1) clipHistory.splice(idx, 1);
            clipHistory.unshift(clean);
            if (clipHistory.length > 20) clipHistory.pop();
            renderClipboard();
        }
        function renderClipboard() {
            const box = document.getElementById('clipboard-list');
            if (!box) return;
            if (!clipHistory.length) {
                box.innerHTML = '<div class="opacity-60 text-center py-4">Copy any text inside AetherOS to see it here.</div>';
                return;
            }
            box.innerHTML = '';
            clipHistory.forEach(txt => {
                const row = document.createElement('button');
                row.type = 'button';
                row.className = 'ui-btn w-full text-left px-2.5 py-2 text-[11px] truncate';
                row.textContent = txt;
                row.onclick = () => {
                    const ta = document.createElement('textarea');
                    ta.value = txt; document.body.appendChild(ta); ta.select();
                    try { document.execCommand('copy'); } catch (_) {}
                    ta.remove();
                    playClick();
                    showToast('Clipboard', 'Copied back to clipboard.', '📋');
                };
                box.appendChild(row);
            });
        }
        function clearClipboard() { clipHistory.length = 0; renderClipboard(); playClick(); }
        document.addEventListener('copy', () => {
            try { addClipboard(window.getSelection().toString()); } catch (_) {}
        });

        /* ---------- CONTEXT MENU & STICKY NOTES ---------- */
        document.getElementById('desktop').addEventListener('contextmenu', e => {
            if (e.target.closest('.os-window') || e.target.closest('.sticky-note')) return;
            e.preventDefault();
            const cm = document.getElementById('context-menu');
            cm.style.left = Math.min(e.clientX, window.innerWidth - 206) + 'px';
            cm.style.top = Math.min(e.clientY, window.innerHeight - 280) + 'px';
            cm.classList.add('open');
        });

        let folderCountCtx = 1;
        function ctxAction(a) {
            closeFlyouts();
            if (a === 'refresh') { showToast('Desktop', 'Refreshed.', '🔄'); playClick(); }
            if (a === 'sortname') sortDesktopIcons('name');
            if (a === 'sorttype') sortDesktopIcons('type');
            if (a === 'togglebadge') setStatusBadge(!statusBadgeOn);
            if (a === 'newfolder') {
                const name = `New Folder (${folderCountCtx++})`, p = `C:\\${name}`;
                vfs['C:\\'].push({ name, type: 'folder', path: p, icon: '📁' }); vfs[p] = [];
                if (curPath === 'C:\\') renderExplorer();
                sysLog('APP', `Created desktop folder ${name}`);
                showToast('Folder Created', `Added ${name}`, '📁');
            }
            if (a === 'sticky') createSticky('New note...');
            if (a === 'personalize') { openApp('settings'); switchTab('personalization'); }
            if (a === 'terminal') openApp('terminal');
            if (a === 'about') openApp('about');
        }

        let stickies = [];
        try { stickies = JSON.parse(safeStorageGet('aether_stickies', '[]')); } catch (_) {}
        function saveStickies() { safeStorageSet('aether_stickies', JSON.stringify(stickies)); }
        function createSticky(text = '') {
            const s = { id: 's' + Date.now(), text, x: 120 + (stickies.length * 20) % 160, y: 90 + (stickies.length * 16) % 120 };
            stickies.push(s); saveStickies(); renderStickies(); playOpen();
        }
        function renderStickies() {
            const layer = document.getElementById('sticky-layer'); layer.innerHTML = '';
            stickies.forEach(s => {
                const el = document.createElement('div');
                el.className = 'sticky-note';
                el.style.left = s.x + 'px'; el.style.top = s.y + 'px';
                el.innerHTML = `<div class="px-2.5 py-1 bg-amber-300/80 flex justify-between items-center cursor-grab text-[11px] font-semibold"><span>Note</span><button type="button" class="cursor-pointer font-bold">×</button></div>
                <textarea class="flex-1 p-2 bg-transparent outline-none resize-none text-xs">${s.text}</textarea>`;
                el.querySelector('button').onclick = () => { stickies = stickies.filter(x => x.id !== s.id); saveStickies(); renderStickies(); playClose(); };
                el.querySelector('textarea').oninput = e => { s.text = e.target.value; saveStickies(); };
                const hdr = el.firstElementChild;
                hdr.addEventListener('pointerdown', e => {
                    if (e.target.tagName === 'BUTTON') return;
                    const sx = e.clientX - s.x, sy = e.clientY - s.y;
                    const mv = ev => { s.x = Math.max(4, Math.min(window.innerWidth - 200, ev.clientX - sx)); s.y = Math.max(4, Math.min(window.innerHeight - 160, ev.clientY - sy)); el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; };
                    const up = () => { saveStickies(); window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
                    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
                });
                layer.appendChild(el);
            });
        }

        /* ---------- COMMAND PALETTE, RUN DIALOG & ALT+TAB ---------- */
        function togglePalette(open) {
            const m = document.getElementById('cmd-palette');
            m.classList.toggle('open', open);
            if (open) { const i = document.getElementById('palette-input'); i.value = ''; i.focus(); renderPalette(); }
        }
        function renderPalette() {
            const q = document.getElementById('palette-input').value.trim();
            const box = document.getElementById('palette-results'); box.innerHTML = '';
            if (/^[0-9+\-*/().\s]+$/.test(q) && /[0-9]/.test(q) && /[+\-*/]/.test(q)) {
                try {
                    const ans = Function('"use strict";return (' + q + ')')();
                    if (Number.isFinite(ans)) {
                        const d = document.createElement('div');
                        d.className = 'p-2 rounded-lg bg-sky-500/20 font-mono-code font-semibold';
                        d.textContent = `= ${ans}`;
                        box.appendChild(d);
                    }
                } catch (_) {}
            }
            if (!q || 'clipboard history'.includes(q.toLowerCase())) {
                const cb = document.createElement('button');
                cb.type = 'button'; cb.className = 'ui-btn w-full text-left px-3 py-1.5 flex items-center gap-2';
                cb.innerHTML = `<span>📋</span><span>Open Clipboard History</span>`;
                cb.onclick = () => { togglePalette(false); toggleFlyout('clipboard-panel'); };
                box.appendChild(cb);
            }
            Object.entries(apps).filter(([id, v]) => id !== 'archive' && v.name.toLowerCase().includes(q.toLowerCase())).slice(0, 8).forEach(([id, v]) => {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'ui-btn w-full text-left px-3 py-1.5 flex items-center gap-2';
                b.innerHTML = `<span>${aetherIcon(v.icon)}</span><span>Open ${v.name}</span>`;
                b.onclick = () => { togglePalette(false); openApp(id); };
                box.appendChild(b);
            });
        }
        function toggleRun(open) {
            const m = document.getElementById('run-dialog');
            m.classList.toggle('open', open);
            if (open) { const i = document.getElementById('run-input'); i.value = ''; i.focus(); }
        }
        function execRun(e) {
            e.preventDefault();
            const v = document.getElementById('run-input').value.trim().toLowerCase();
            toggleRun(false);
            const map = {
                calc: 'calculator', cmd: 'terminal', terminal: 'terminal', notepad: 'notepad',
                explorer: 'explorer', code: 'code', store: 'store', settings: 'settings',
                snip: 'snip', worldclock: 'worldclock', clock: 'clock', timer: 'clock',
                color: 'color', game2048: 'game2048', '2048': 'game2048',
                syslog: 'syslog', log: 'syslog', help: 'help'
            };
            if (v === 'screensaver') startScreensaver();
            else if (map[v]) { sysLog('CMD', `Run dialog launched ${v}`); openApp(map[v]); }
            else showToast('Run', `Command not found: ${v}`, '⚠️');
        }
        function toggleAltTab(open) {
            const m = document.getElementById('alt-tab-modal');
            m.classList.toggle('open', open);
            if (!open) return;
            const g = document.getElementById('alt-tab-grid'); g.innerHTML = '';
            if (!openSet.size) { g.innerHTML = '<div class="col-span-full text-xs opacity-70 text-center py-4">No open windows.</div>'; return; }
            openSet.forEach(id => {
                const b = document.createElement('button');
                b.type = 'button'; b.className = 'ui-btn p-3 flex flex-col items-center gap-1 text-xs';
                b.innerHTML = `<span class="text-2xl">${aetherIcon(apps[id].icon)}</span><span>${apps[id].name}</span>`;
                b.onclick = () => { toggleAltTab(false); openApp(id); };
                g.appendChild(b);
            });
        }

        window.addEventListener('keydown', e => {
            try {
                if (document.getElementById('sleep-screen').classList.contains('open')) { wakeFromSleep(); return; }
                if (document.getElementById('screensaver').classList.contains('open')) { stopScreensaver(); return; }
                if (lockVisible && !signInOpen) { revealSignIn(); return; }
                if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); togglePalette(true); }
                else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'r' && !e.shiftKey) { e.preventDefault(); toggleRun(true); }
                else if (e.altKey && e.key === 'Tab') { e.preventDefault(); toggleAltTab(true); }
                else if (e.ctrlKey && e.shiftKey && e.key === 'Escape') { e.preventDefault(); openApp('taskmgr'); }
                else if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 't') { e.preventDefault(); openApp('terminal'); }
            } catch (_) {}
        });

        /* ---------- SETTINGS, THEME BUILDER & SYSTEM RESTORE ---------- */
        function switchTab(id) {
            document.querySelectorAll('.set-tab').forEach(t => t.classList.add('hidden'));
            const t = document.getElementById('tab-' + id); if (t) t.classList.remove('hidden');
            document.querySelectorAll('.set-nav-btn').forEach(b => {
                b.classList.toggle('!bg-sky-500/20', b.getAttribute('data-tab') === id);
                b.classList.toggle('font-semibold', b.getAttribute('data-tab') === id);
            });
            playClick();
        }
        function filterSettingsSidebar() {
            const q = (document.getElementById('settings-search').value || '').toLowerCase();
            document.querySelectorAll('.set-nav-btn').forEach(b => b.classList.toggle('hidden', q && !b.textContent.toLowerCase().includes(q)));
        }
        const btDevices = [
            { name: 'Aether Buds Pro', type: 'Audio', battery: '84%', connected: true },
            { name: 'Wireless Mouse', type: 'Input', battery: '92%', connected: true },
            { name: 'Mechanical Keyboard', type: 'Input', battery: 'Wired/BT', connected: true }
        ];
        function renderBtDevices() {
            const box = document.getElementById('bt-devices-list'); if (!box) return;
            box.innerHTML = '';
            btDevices.forEach(d => {
                const row = document.createElement('div');
                row.className = 'p-2.5 rounded-xl bg-black/5 flex items-center justify-between';
                row.innerHTML = `<div><div class="font-semibold">${d.name}</div><div class="text-[11px] opacity-70">${d.type} • ${d.battery} • ${d.connected ? 'Connected' : 'Disconnected'}</div></div>`;
                const btn = document.createElement('button');
                btn.type = 'button'; btn.className = 'ui-btn px-2.5 py-1 text-[11px]';
                btn.textContent = d.connected ? 'Disconnect' : 'Connect';
                btn.onclick = () => { d.connected = !d.connected; renderBtDevices(); playClick(); };
                row.appendChild(btn); box.appendChild(row);
            });
        }
        function toggleBluetooth(on) { document.getElementById('bt-status').textContent = on ? 'Discoverable as "AetherOS-PC"' : 'Bluetooth is turned off'; playClick(); }
        function checkUpdates() {
            const btn = document.getElementById('upd-btn'), title = document.getElementById('upd-title');
            btn.disabled = true; btn.textContent = 'Checking...'; title.textContent = 'Checking for updates...';
            setTimeout(() => {
                btn.disabled = false; btn.textContent = 'Check for updates';
                title.textContent = "You're up to date (checked just now)";
                showToast('AetherOS Update', 'Your device is running v2.8.0.', '✅');
            }, 1000);
        }
        function setTheme(t) {
            document.documentElement.setAttribute('data-theme', t);
            safeStorageSet('aether_default_theme', t);
            playClick();
            sysLog('THEME', `Changed theme to ${t}`);
            showToast('Theme', `Switched to ${t}`, '🎨');
        }
        function setCustomAccent(hex) {
            document.documentElement.style.setProperty('--accent', hex);
            const cp = document.getElementById('cp-picker'); if (cp) cp.value = hex;
            sysLog('THEME', `Set custom accent ${hex}`);
        }
        function setCustomBlur(px) {
            document.documentElement.style.setProperty('--glass-blur', `${px}px`);
            const lbl = document.getElementById('builder-blur-lbl'); if (lbl) lbl.textContent = `${px}px`;
        }
        function setWp(w) { document.getElementById('wallpaper-layer').className = 'wp-' + w; playClick(); }
        function setTaskbarAlign(a) { document.getElementById('taskbar').classList.toggle('align-left', a === 'left'); playClick(); }

        const restorePoints = [];
        function createRestorePoint() {
            const snap = {
                id: 'rp_' + Date.now(),
                time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
                theme: document.documentElement.getAttribute('data-theme') || 'bloom',
                accent: getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),
                blur: getComputedStyle(document.documentElement).getPropertyValue('--glass-blur').trim(),
                userName: activeUser().name
            };
            restorePoints.unshift(snap);
            renderRestorePoints();
            sysLog('SYSTEM', `Created restore point at ${snap.time}`);
            showToast('System Restore', `Snapshot saved (${snap.time})`, '💾');
        }
        function applyRestorePoint(id) {
            const snap = restorePoints.find(r => r.id === id);
            if (!snap) return;
            setTheme(snap.theme);
            if (snap.accent) setCustomAccent(snap.accent);
            if (snap.blur) {
                document.documentElement.style.setProperty('--glass-blur', snap.blur);
                const px = parseInt(snap.blur, 10) || 18;
                const sl = document.getElementById('builder-blur'); if (sl) sl.value = String(px);
                const lbl = document.getElementById('builder-blur-lbl'); if (lbl) lbl.textContent = `${px}px`;
            }
            sysLog('SYSTEM', `Restored snapshot from ${snap.time}`);
            showToast('System Restore', `Restored state from ${snap.time}`, '↩️');
        }
        function renderRestorePoints() {
            const box = document.getElementById('restore-list'); if (!box) return;
            if (!restorePoints.length) { box.innerHTML = '<div class="opacity-65 text-[11px]">No snapshots yet. Click "+ Create Snapshot".</div>'; return; }
            box.innerHTML = '';
            restorePoints.forEach(rp => {
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between p-2 rounded-lg bg-black/5';
                row.innerHTML = `<div><div class="font-semibold">Snapshot • ${rp.time}</div><div class="text-[10px] opacity-70">Theme: ${rp.theme} • Accent: ${rp.accent}</div></div>`;
                const btn = document.createElement('button');
                btn.type = 'button'; btn.className = 'ui-btn px-2.5 py-1 text-[11px] font-semibold'; btn.textContent = 'Restore';
                btn.onclick = () => applyRestorePoint(rp.id);
                row.appendChild(btn); box.appendChild(row);
            });
        }

        (function fillSetApps() {
            const box = document.getElementById('set-apps-list');
            Object.entries(apps).forEach(([id, info]) => {
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between p-2 rounded-lg bg-black/5';
                row.innerHTML = `<div><div class="font-semibold">${aetherIcon(info.icon)} ${info.name}</div><div class="text-[10px] opacity-65">v2.8.0 • ${info.core ? 'System App' : 'Store Plugin'}</div></div><button type="button" class="ui-btn px-2.5 py-0.5 text-[11px]" onclick="openApp('${id}')">Launch</button>`;
                box.appendChild(row);
            });
        })();
        renderBtDevices();

        /* ---------- REAL VISUAL SNIPPING TOOL ---------- */
        let lastSnip = null;
        function takeSnapshot() {
            const c = document.createElement('canvas');
            const w = 960, h = 540;
            c.width = w; c.height = h;
            const ctx = c.getContext('2d');
            const th = document.documentElement.getAttribute('data-theme') || 'bloom';
            const grads = {
                bloom: ['#0b192c', '#16325b', '#227b94'],
                midnight: ['#050816', '#0f172a', '#1e1b4b'],
                sunset: ['#2b1055', '#7b2cbf', '#ff6ec7'],
                forest: ['#06281e', '#0f4c3a', '#1d7a5e']
            };
            const pal = grads[th] || grads.bloom;
            const bg = ctx.createLinearGradient(0, 0, w, h);
            bg.addColorStop(0, pal[0]); bg.addColorStop(0.5, pal[1]); bg.addColorStop(1, pal[2]);
            ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
            const iconIds = Object.keys(apps).filter(isAppInstalled).slice(0, 6);
            iconIds.forEach((id, i) => {
                const ix = 28, iy = 28 + i * 74;
                ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(ix, iy, 58, 58);
                ctx.fillStyle = '#ffffff'; ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
                ctx.fillText(apps[id].name.slice(0, 1), ix + 29, iy + 32);
                ctx.font = '10px Inter, sans-serif'; ctx.fillText(apps[id].name.slice(0, 9), ix + 29, iy + 50);
            });
            let wi = 0;
            openSet.forEach(id => {
                if (id === 'snip') return;
                const wx = 180 + wi * 48, wy = 64 + wi * 34; wi++;
                ctx.fillStyle = 'rgba(15,23,42,0.82)'; ctx.fillRect(wx, wy, 420, 260);
                ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.strokeRect(wx, wy, 420, 260);
                ctx.fillStyle = 'rgba(30,41,59,0.95)'; ctx.fillRect(wx, wy, 420, 30);
                ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 12px Inter, sans-serif'; ctx.textAlign = 'left';
                ctx.fillText(apps[id].name, wx + 12, wy + 19);
            });
            ctx.fillStyle = 'rgba(15,23,42,0.72)'; ctx.fillRect(w * 0.25, h - 46, w * 0.5, 36);
            ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 13px Inter, sans-serif'; ctx.textAlign = 'center';
            ctx.fillText('AetherOS 11  •  ' + new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), w * 0.5, h - 23);

            const dataUrl = c.toDataURL('image/png');
            const name = `Screenshot_${new Date().toTimeString().slice(0, 8).replace(/:/g, '-')}.png`;
            lastSnip = { name, label: `Desktop Screenshot (${new Date().toLocaleString()})`, src: dataUrl, c1: pal[0], c2: pal[2] };
            document.getElementById('snip-meta').textContent = `${w}×${h} PNG`;
            document.getElementById('snip-preview').innerHTML = `<img src="${dataUrl}" alt="${name}" class="max-h-full max-w-full rounded-lg shadow">`;
            document.getElementById('snip-actions').classList.remove('hidden');
            playWinChime();
            sysLog('APP', `Captured screenshot ${name}`);
            showToast('Screenshot Captured', `${name} is ready.`, '📸');
        }
        function openLastSnipInPhotos() {
            if (!lastSnip) return;
            let idx = arts.findIndex(a => a.name === lastSnip.name);
            if (idx === -1) { arts.push({ ...lastSnip }); idx = arts.length - 1; }
            photoIdx = idx; photoScale = 1; renderPhoto(); openApp('photos');
        }
        function saveLastSnip() {
            if (!lastSnip) return;
            let idx = arts.findIndex(a => a.name === lastSnip.name);
            if (idx === -1) { arts.push({ ...lastSnip }); idx = arts.length - 1; }
            if (!vfs['C:\\Pictures\\Screenshots'].some(x => x.name === lastSnip.name)) {
                vfs['C:\\Pictures\\Screenshots'].push({ name: lastSnip.name, type: 'image', idx });
            }
            if (curPath === 'C:\\Pictures\\Screenshots') renderExplorer();
            showToast('Saved to Screenshots', 'Open in File Explorer → Photos.', '💾');
        }
        function downloadLastSnip() {
            if (!lastSnip) return;
            const a = document.createElement('a'); a.href = lastSnip.src; a.download = lastSnip.name;
            document.body.appendChild(a); a.click(); a.remove();
            showToast('Downloaded', lastSnip.name, '⬇️');
        }

        /* ---------- LOCAL MUSIC PLAYER / REAL AUDIO SPECTRUM ---------- */
        const tracks = [
            {name:'Angel Bite', artist:'Eyxoo playlist', src:'assets/angel-bite.mp3'},
            {name:'RUDE! (Instrumental)', artist:'Hearts2Hearts', src:'assets/rude.mp3'},
            {name:'STYLE (Instrumental)', artist:'Hearts2Hearts', src:'assets/style.mp3'},
            {name:'Looks Can Kill (Instrumental)', artist:'IVE', src:'assets/looks-can-kill.mp3'}
        ];
        let mpIdx=0, mpTimer=null, mpStep=0, player=null, analyser=null, spectrum=null, vizFrame=0;
        function ensurePlayer(){
            if(player) return player;
            player=new Audio(); player.preload='metadata';
            player.addEventListener('ended',()=>mpNext());
            player.addEventListener('play',()=>{document.getElementById('mp-play-btn').textContent='⏸ Pause'; drawSpectrum();});
            player.addEventListener('pause',()=>{document.getElementById('mp-play-btn').textContent='▶ Play'; cancelAnimationFrame(vizFrame); resetSpectrum();});
            player.addEventListener('error',()=>showToast('Music unavailable','Check the audio file path.','⚠️'));
            return player;
        }
        function connectSpectrum(){
            if(analyser) return;
            try{initAudio(); if(!audioCtx) return;
                const source=audioCtx.createMediaElementSource(ensurePlayer());
                analyser=audioCtx.createAnalyser(); analyser.fftSize=1024; analyser.smoothingTimeConstant=0.78;
                source.connect(analyser); analyser.connect(masterGain); spectrum=new Uint8Array(analyser.frequencyBinCount);
            }catch(e){console.warn('Audio analyser unavailable',e);}
        }
        function renderPlaylist(){
            const box=document.getElementById('mp-playlist'); box.replaceChildren();
            tracks.forEach((t,i)=>{const b=document.createElement('button'); b.type='button';
                b.className='ui-btn text-left px-3 py-1.5 text-xs flex justify-between '+(i===mpIdx?'!bg-sky-500/25 font-semibold':'');
                const title=document.createElement('span');title.textContent=(i+1)+'. '+t.name;
                const artist=document.createElement('span');artist.className='opacity-70';artist.textContent=t.artist;
                b.append(title,artist);b.onclick=()=>{if(mpIdx!==i){mpIdx=i; if(player) player.pause();} mpStart();};box.appendChild(b);
            });
            document.getElementById('mp-track-title').textContent=tracks[mpIdx].name;
            const viz=document.getElementById('mp-viz');
            if(!viz.children.length) for(let i=0;i<24;i++){const b=document.createElement('div');b.className='rounded-t bg-sky-400';b.style.cssText='flex:1;min-width:2px;height:8%;';viz.appendChild(b);}
        }
        function resetSpectrum(){
            document.querySelectorAll('#mp-viz > div').forEach(b=>b.style.height='8%');
            document.querySelectorAll('#live-wp-bars > div').forEach(b=>b.style.height='8px');
            document.getElementById('live-wp-bars').classList.remove('active');
        }
        function drawSpectrum(){
            cancelAnimationFrame(vizFrame); if(!player || player.paused || !analyser) return;
            analyser.getByteFrequencyData(spectrum);
            const bars=document.querySelectorAll('#mp-viz > div');
            const wp=document.querySelectorAll('#live-wp-bars > div');
            function level(i,n){const a=Math.floor(Math.pow(i/n,2)*spectrum.length),b=Math.max(a+1,Math.floor(Math.pow((i+1)/n,2)*spectrum.length));let sum=0;for(let j=a;j<b;j++)sum+=spectrum[j];return sum/(b-a)/255;}
            bars.forEach((bar,i)=>bar.style.height=(8+92*level(i,bars.length))+'%');
            wp.forEach((bar,i)=>bar.style.height=(8+94*level(i,wp.length))+'px');
            vizFrame=requestAnimationFrame(drawSpectrum);
        }
        function mpStart(){
            const p=ensurePlayer(); connectSpectrum();
            if(p.getAttribute('src')!==tracks[mpIdx].src){p.src=tracks[mpIdx].src;}
            renderPlaylist();
            const wp=document.getElementById('chk-live-wp');
            if(!wp||wp.checked)document.getElementById('live-wp-bars').classList.add('active');
            p.play().catch(()=>{resetSpectrum();showToast('Playback blocked','Tap Play to start audio.','🎵');});
        }
        function mpStop(){if(player){player.pause();try{player.currentTime=0;}catch(e){}} resetSpectrum();}
        function mpToggle(){if(player&&!player.paused)player.pause();else mpStart();}
        function mpNext(){mpIdx=(mpIdx+1)%tracks.length;mpStart();}
        function mpPrev(){mpIdx=(mpIdx-1+tracks.length)%tracks.length;mpStart();}
        /* ---------- TERMINAL ---------- */
        function addTerm(html) {
            const out = document.getElementById('term-out');
            const d = document.createElement('div'); d.innerHTML = html;
            out.appendChild(d); out.scrollTop = out.scrollHeight;
        }
        function handleTerm(e) {
            e.preventDefault();
            const inp = document.getElementById('term-input');
            const raw = inp.value.trim(); inp.value = '';
            addTerm(`<span class="text-emerald-400">C:\\&gt;</span> <span class="text-white">${raw}</span>`);
            if (!raw) return;
            sysLog('CMD', `Terminal: ${raw}`);
            if (raw.toLowerCase() === 'eyxoryn') {
                playWinChime(); showToast('Secret Unlocked!', 'Opening @eyxoryn on YouTube!', '✨');
                addTerm(`<div class="my-1 p-2 rounded border border-amber-400/50 bg-amber-500/10 text-amber-300">✨ [SECRET UNLOCKED] YouTube: <a href="https://www.youtube.com/@eyxoryn" target="_blank" class="underline font-bold">@eyxoryn</a></div>`);
                try { window.open('https://www.youtube.com/@eyxoryn', '_blank'); } catch (_) {}
                return;
            }
            const [cmd, ...rest] = raw.split(' ');
            switch (cmd.toLowerCase()) {
                case 'help': addTerm('Commands: help, cls, dir, whoami, date, ver, echo, logs, exit'); break;
                case 'cls': document.getElementById('term-out').innerHTML = ''; break;
                case 'dir': addTerm((vfs[curPath] || []).map(x => x.name).join('  ')); break;
                case 'whoami': addTerm(activeUser().name); break;
                case 'date': addTerm(new Date().toString()); break;
                case 'ver': addTerm('AetherOS 11 [Version 11.0.28 Ultimate]'); break;
                case 'echo': addTerm(rest.join(' ')); break;
                case 'logs': openApp('syslog'); addTerm('Opened System Log viewer.'); break;
                case 'exit': closeApp('terminal'); break;
                default: playErr(); addTerm(`<span class="text-rose-400">Unknown command: ${cmd}</span>`);
            }
        }

        /* ---------- AETHER CODE ---------- */
        function runCodePreview() { document.getElementById('code-preview').srcdoc = document.getElementById('code-editor').value; playClick(); }

        /* ---------- RECYCLE BIN & TASK MANAGER ---------- */
        function renderRB() {
            const b = document.getElementById('rb-badge');
            if (b) { b.textContent = rbItems.length; b.classList.toggle('hidden', rbItems.length === 0); }
            const list = document.getElementById('rb-list'); if (!list) return;
            list.innerHTML = rbItems.length ? '' : '<div class="opacity-60 text-center py-12">Recycle Bin is empty.</div>';
            rbItems.forEach(it => {
                const row = document.createElement('div');
                row.className = 'flex justify-between px-3 py-2 rounded-lg cursor-pointer ' + (rbSel === it.id ? 'bg-sky-500/25 font-semibold' : 'bg-black/5');
                row.innerHTML = `<span>📄 ${it.name}</span><span class="opacity-70">${it.size}</span>`;
                row.onclick = () => { rbSel = it.id; playClick(); renderRB(); };
                list.appendChild(row);
            });
        }
        function rbRestoreSel() { if (!rbSel) return; rbItems = rbItems.filter(x => x.id !== rbSel); rbSel = null; playOpen(); showToast('Recycle Bin', 'Restored item.', '↩️'); renderRB(); }
        function rbRestoreAll() { rbItems = []; rbSel = null; playOpen(); showToast('Recycle Bin', 'Restored all items.', '↩️'); renderRB(); }
        function rbDeleteSel() { if (!rbSel) return; rbItems = rbItems.filter(x => x.id !== rbSel); rbSel = null; playClose(); renderRB(); }
        function rbEmpty() { rbItems = []; rbSel = null; playClose(); showToast('Recycle Bin', 'Emptied.', '🧹'); renderRB(); }

        function renderTaskMgr() {
            const cores = window.AetherHardware.threads ? `${window.AetherHardware.threads} threads` : 'Unavailable';
            const ram = window.AetherHardware.ram ? `~${window.AetherHardware.ram} GB` : 'Unavailable';
            document.getElementById('tm-cores').textContent = cores;
            document.getElementById('tm-ram').textContent = ram;
            document.getElementById('w-cores').textContent = cores;
            document.getElementById('w-ram').textContent = ram;
            if (performance && performance.memory) {
                document.getElementById('tm-heap').textContent = Math.round(performance.memory.usedJSHeapSize / 1048576) + ' MB';
            }
            document.getElementById('tm-count').textContent = openSet.size;
            const list = document.getElementById('tm-list');
            list.innerHTML = openSet.size ? '' : '<div class="opacity-60">No active windows.</div>';
            openSet.forEach(id => {
                const row = document.createElement('div');
                row.className = 'flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-black/5';
                row.innerHTML = `<span>${aetherIcon(apps[id].icon)} ${apps[id].name}</span><button type="button" class="ui-btn px-2 py-0.5 text-[11px] text-rose-600" onclick="closeApp('${id}')">End Task</button>`;
                list.appendChild(row);
            });
        }
        if (navigator.getBattery) {
            navigator.getBattery().then(b => {
                window.AetherHardware.battery = b;
                const up = () => document.getElementById('tm-bat').textContent = `${Math.round(b.level * 100)}%${b.charging ? ' ⚡' : ''}`;
                up(); b.addEventListener('levelchange', up); b.addEventListener('chargingchange', up);
            }).catch(() => { document.getElementById('tm-bat').textContent = 'Unavailable'; });
        } else { document.getElementById('tm-bat').textContent = 'Unavailable'; }

        /* ---------- CALCULATOR ---------- */
        let calcStr = '';
        function calcShow() { document.getElementById('calc-disp').textContent = calcStr || '0'; }
        function calcIn(v) { tone(740, 520, 0.04, 'sine', 0.04); calcStr += v; calcShow(); }
        function calcClear() { tone(440, 280, 0.05); calcStr = ''; document.getElementById('calc-expr').textContent = ''; calcShow(); }
        function calcBack() { playClick(); calcStr = calcStr.slice(0, -1); calcShow(); }
        function calcEq() {
            playClick();
            try {
                const safe = calcStr.replace(/[^0-9+\-*/.%()]/g, ''); if (!safe) return;
                document.getElementById('calc-expr').textContent = safe + ' =';
                const r = Function('"use strict";return (' + safe + ')')();
                calcStr = String(Number.isFinite(r) ? +r.toFixed(8) : 'Error');
            } catch (_) { calcStr = 'Error'; playErr(); }
            calcShow();
        }

        /* ---------- PAINT ---------- */
        let paintErase = false, painting = false;
        const pCanvas = document.getElementById('paint-canvas'), pCtx = pCanvas.getContext('2d');
        function paintPos(e) {
            const r = pCanvas.getBoundingClientRect();
            const cx = e.touches ? e.touches[0].clientX : e.clientX;
            const cy = e.touches ? e.touches[0].clientY : e.clientY;
            return { x: (cx - r.left) * (pCanvas.width / r.width), y: (cy - r.top) * (pCanvas.height / r.height) };
        }
        pCanvas.addEventListener('pointerdown', e => { painting = true; const p = paintPos(e); pCtx.beginPath(); pCtx.moveTo(p.x, p.y); });
        pCanvas.addEventListener('pointermove', e => {
            if (!painting) return; const p = paintPos(e);
            pCtx.strokeStyle = paintErase ? '#ffffff' : document.getElementById('paint-color').value;
            pCtx.lineWidth = Number(document.getElementById('paint-size').value);
            pCtx.lineCap = 'round'; pCtx.lineTo(p.x, p.y); pCtx.stroke();
        });
        window.addEventListener('pointerup', () => painting = false);
        function clearPaint() { pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height); playClick(); }

        /* ---------- MINESWEEPER ---------- */
        let mBoard = [], mOver = false, mRev = 0;
        function initMine() {
            mBoard = []; mOver = false; mRev = 0;
            document.getElementById('mine-status').textContent = 'Ready';
            document.getElementById('mine-face').textContent = '🙂';
            for (let r = 0; r < 8; r++) mBoard.push(Array.from({ length: 8 }, () => ({ mine: false, rev: false, flag: false, n: 0 })));
            let placed = 0;
            while (placed < 10) {
                const r = Math.floor(Math.random() * 8), c = Math.floor(Math.random() * 8);
                if (!mBoard[r][c].mine) { mBoard[r][c].mine = true; placed++; }
            }
            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
                if (mBoard[r][c].mine) continue;
                let cnt = 0;
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                    const nr = r + dr, nc = c + dc;
                    if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && mBoard[nr][nc].mine) cnt++;
                }
                mBoard[r][c].n = cnt;
            }
            renderMine();
        }
        function renderMine() {
            const g = document.getElementById('mine-grid'); g.innerHTML = '';
            for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
                const cell = mBoard[r][c], b = document.createElement('button');
                b.type = 'button';
                b.className = 'w-8 h-8 rounded text-xs font-bold flex items-center justify-center ' + (cell.rev ? (cell.mine ? 'bg-rose-500 text-white' : 'bg-white/70 text-slate-900') : 'ui-btn');
                b.textContent = cell.rev ? (cell.mine ? '💥' : (cell.n || '')) : (cell.flag ? '🚩' : '');
                b.onclick = () => revealMine(r, c);
                b.oncontextmenu = e => { e.preventDefault(); if (mOver || cell.rev) return; cell.flag = !cell.flag; playClick(); renderMine(); };
                g.appendChild(b);
            }
        }
        function revealMine(r, c) {
            if (mOver) return; const cell = mBoard[r][c]; if (cell.rev || cell.flag) return;
            cell.rev = true;
            if (cell.mine) {
                mOver = true; playErr();
                document.getElementById('mine-status').textContent = 'Game Over';
                document.getElementById('mine-face').textContent = '😵';
                for (let rr = 0; rr < 8; rr++) for (let cc = 0; cc < 8; cc++) if (mBoard[rr][cc].mine) mBoard[rr][cc].rev = true;
                return renderMine();
            }
            playClick(); mRev++;
            if (cell.n === 0) for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) { const nr = r + dr, nc = c + dc; if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) revealMine(nr, nc); }
            if (mRev === 54) { mOver = true; playWinChime(); document.getElementById('mine-status').textContent = 'You Win!'; document.getElementById('mine-face').textContent = '😎'; }
            renderMine();
        }

        /* ---------- TIC-TAC-TOE ---------- */
        let ttt = Array(9).fill(''), tttOver = false, tttSX = 0, tttSO = 0;
        const wins = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
        function renderTTT() {
            const g = document.getElementById('ttt-grid'); g.innerHTML = '';
            ttt.forEach((v, i) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'ui-btn text-2xl font-bold flex items-center justify-center ' + (v === 'X' ? 'text-sky-600' : 'text-rose-600');
                b.textContent = v; b.onclick = () => moveTTT(i); g.appendChild(b);
            });
        }
        function tttWin() {
            for (const [a,b,c] of wins) if (ttt[a] && ttt[a] === ttt[b] && ttt[a] === ttt[c]) return ttt[a];
            return !ttt.includes('') ? 'D' : null;
        }
        function moveTTT(i) {
            if (tttOver || ttt[i]) return;
            ttt[i] = 'X'; playClick(); renderTTT();
            let w = tttWin(); if (w) return endTTT(w);
            document.getElementById('ttt-status').textContent = 'Bot...';
            setTimeout(() => {
                const empty = ttt.map((v, k) => v === '' ? k : -1).filter(k => k !== -1); if (!empty.length) return;
                ttt[empty[Math.floor(Math.random() * empty.length)]] = 'O'; playClick(); renderTTT();
                w = tttWin(); if (w) return endTTT(w);
                document.getElementById('ttt-status').textContent = 'Turn: X';
            }, 300);
        }
        function endTTT(w) {
            tttOver = true;
            if (w === 'X') { tttSX++; document.getElementById('ttt-sx').textContent = tttSX; document.getElementById('ttt-status').textContent = 'You Win!'; playWinChime(); }
            else if (w === 'O') { tttSO++; document.getElementById('ttt-so').textContent = tttSO; document.getElementById('ttt-status').textContent = 'Bot Wins!'; playErr(); }
            else { document.getElementById('ttt-status').textContent = 'Draw!'; playClick(); }
        }
        function resetTTT() { ttt = Array(9).fill(''); tttOver = false; document.getElementById('ttt-status').textContent = 'Turn: X'; playClick(); renderTTT(); }

        /* ---------- MODULE 1: WORLD CLOCK & LIVE WEATHER ---------- */
        let useFahrenheit = false;
        const defaultCities = [
            {city:'Semarang', tz:'Asia/Jakarta', lat:-6.9667, lon:110.4167},
            {city:'Tokyo', tz:'Asia/Tokyo', lat:35.6762, lon:139.6503},
            {city:'London', tz:'Europe/London', lat:51.5074, lon:-0.1278},
            {city:'New York', tz:'America/New_York', lat:40.7128, lon:-74.0060}
        ];
        const weatherStoreKey = 'aether-weather-cities-v2';
        let savedWeatherCities = [];
        try { savedWeatherCities = JSON.parse(localStorage.getItem(weatherStoreKey) || '[]'); } catch (_) {}
        if (!Array.isArray(savedWeatherCities)) savedWeatherCities = [];
        const worldCities = [...defaultCities, ...savedWeatherCities.filter(c => c && typeof c.city === 'string' && Number.isFinite(c.lat) && Number.isFinite(c.lon))];
        let weatherCurrent = null;
        let widgetCity = worldCities[0];
        try { const key=localStorage.getItem('aether-weather-widget-city'); widgetCity=worldCities.find(c=>c.lat+','+c.lon===key)||widgetCity; } catch (_) {}
        let weatherBusy = false;
        const weatherInfo = code => code === 0 ? ['☀️','Clear'] : code === 1 ? ['🌤️','Mostly clear'] : code === 2 ? ['⛅','Partly cloudy'] : code === 3 ? ['☁️','Overcast'] : code <= 48 ? ['🌫️','Fog'] : code <= 57 ? ['🌦️','Drizzle'] : code <= 67 ? ['🌧️','Rain'] : code <= 77 ? ['❄️','Snow'] : code <= 82 ? ['🌦️','Rain showers'] : code <= 86 ? ['❄️','Snow showers'] : ['⛈️','Thunderstorm'];
        function saveWeatherCities() {
            try { localStorage.setItem(weatherStoreKey, JSON.stringify(worldCities.slice(defaultCities.length).map(({city,tz,lat,lon,region})=>({city,tz,lat,lon,region})))); } catch (_) {}
        }
        async function fetchCityWeather(item) {
            try {
                const url = new URL('https://api.open-meteo.com/v1/forecast');
                url.search = new URLSearchParams({latitude:item.lat,longitude:item.lon,current:'temperature_2m,relative_humidity_2m,weather_code,is_day',timezone:'auto'});
                const response = await fetch(url, {cache:'no-store'});
                if (!response.ok) throw new Error('Weather unavailable');
                const json = await response.json(), data = json.current;
                if (!data || !Number.isFinite(data.temperature_2m) || !Number.isFinite(data.weather_code)) throw new Error('Invalid weather');
                const [icon,cond] = weatherInfo(data.weather_code);
                item.weather = {c:Math.round(data.temperature_2m),icon,cond,humidity:data.relative_humidity_2m,time:data.time};
                item.error = false;
                if (json.timezone) item.tz = json.timezone;
            } catch (_) { item.error = true; }
        }
        function updateWeatherWidget() {
            const item = widgetCity, temp = document.getElementById('w-weather-temp'), condition = document.getElementById('ae-weather-condition');
            const cityLabel=document.getElementById('ae-weather-city'); if(cityLabel) cityLabel.textContent=item.city;
            weatherCurrent = item.weather || null;
            if (temp) temp.textContent = weatherCurrent ? weatherCurrent.icon+' '+fmtTempVal(weatherCurrent.c) : '—';
            if (condition) condition.textContent = item.error ? 'Weather unavailable • Check connection' : weatherCurrent ? weatherCurrent.cond+' • Humidity '+weatherCurrent.humidity+'% • Live estimate' : 'Loading weather…';
        }
        async function refreshLiveWeather() {
            if (weatherBusy) return;
            weatherBusy = true;
            try {
                await Promise.all(worldCities.map(fetchCityWeather));
                updateWeatherWidget(); renderWorldClock(true);
            } finally { weatherBusy = false; }
        }
        function fmtTempVal(c) { return useFahrenheit ? Math.round(c*9/5+32)+'°F' : c+'°C'; }
        function toggleTempUnit() { useFahrenheit = !useFahrenheit; updateWeatherWidget(); renderWorldClock(true); playClick(); }
        function renderWorldClock(force=false) {
            const g = document.getElementById('wc-grid'); if (!g) return;
            // Rebuild only when weather or city list changes; update clocks in place.
            if (force || g.children.length !== worldCities.length) {
                g.replaceChildren();
                worldCities.forEach((item,i)=>{
                    const card = document.createElement('div');
                    card.className = 'p-2.5 rounded-xl bg-black/5 flex items-center justify-between';
                    const left = document.createElement('div'), name = document.createElement('div'), desc = document.createElement('div');
                    name.className='font-semibold'; desc.className='text-[11px] opacity-70';
                    name.textContent=(item.weather ? item.weather.icon+' ' : '🌍 ')+item.city;
                    desc.textContent=item.error ? 'Weather unavailable' : item.weather ? item.weather.cond : 'Loading weather…';
                    left.append(name,desc);
                    const right=document.createElement('div'); right.className='text-right';
                    const clock=document.createElement('div'); clock.className='font-mono-code font-bold wc-live-time';
                    const temp=document.createElement('div'); temp.className='text-[11px] opacity-80';
                    temp.textContent=item.weather ? fmtTempVal(item.weather.c) : '—';
                    right.append(clock,temp); card.append(left,right);
                    const select=document.createElement('button'); select.type='button'; select.className='ui-btn px-2 py-1'; select.textContent=widgetCity===item?'★':'☆'; select.title='Set as desktop weather'; select.setAttribute('aria-label','Set '+item.city+' as desktop weather');
                    select.onclick=()=>{widgetCity=item;try{localStorage.setItem('aether-weather-widget-city',item.lat+','+item.lon);}catch(_){} updateWeatherWidget();renderWorldClock(true);}; card.append(select);
                    if (i>=defaultCities.length) {
                        const remove=document.createElement('button'); remove.type='button'; remove.textContent='×'; remove.title='Remove city'; remove.className='ui-btn px-2';
                        remove.onclick=()=>{if(widgetCity===item){widgetCity=worldCities[0];try{localStorage.removeItem('aether-weather-widget-city');}catch(_){} updateWeatherWidget();} worldCities.splice(worldCities.indexOf(item),1);saveWeatherCities();renderWorldClock(true);}; card.append(remove);
                    }
                    g.append(card);
                });
            }
            g.querySelectorAll('.wc-live-time').forEach((el,i)=>{
                try { el.textContent=new Intl.DateTimeFormat('en-US',{timeZone:worldCities[i].tz || 'UTC',hour:'2-digit',minute:'2-digit',hour12:!use24}).format(new Date()); } catch (_) { el.textContent='--:--'; }
            });
        }
        let weatherSearchTimer, weatherSearchVersion=0;
        function initWeatherSearch() {
            const grid=document.getElementById('wc-grid'); if (!grid) return;
            const panel=document.createElement('div'); panel.className='space-y-2';
            panel.innerHTML='<label for="wc-city-search" class="font-semibold">Add a weather location</label><input id="wc-city-search" type="search" placeholder="Search city or town…" autocomplete="off" class="w-full rounded-lg p-2 text-black" style="background:#fff"><div id="wc-search-results" role="status" class="space-y-1"></div><button type="button" id="wc-refresh" class="ui-btn px-3 py-1">↻ Refresh weather</button>';
            grid.before(panel);
            const input=panel.querySelector('input'), results=panel.querySelector('#wc-search-results');
            panel.querySelector('#wc-refresh').onclick=refreshLiveWeather;
            input.addEventListener('input',()=>{
                clearTimeout(weatherSearchTimer); const version=++weatherSearchVersion, q=input.value.trim();
                results.replaceChildren(); if(q.length<2) return;
                weatherSearchTimer=setTimeout(async()=>{
                    results.textContent='Searching…';
                    try {
                        const url=new URL('https://geocoding-api.open-meteo.com/v1/search');
                        url.search=new URLSearchParams({name:q,count:10,language:'en',format:'json'});
                        const r=await fetch(url); if(!r.ok) throw new Error();
                        const data=await r.json(); if(version!==weatherSearchVersion) return;
                        results.replaceChildren();
                        if(!data.results?.length) {results.textContent='No locations found.';return;}
                        data.results.forEach(place=>{
                            const b=document.createElement('button'); b.type='button'; b.className='ui-btn block w-full text-left p-2';
                            b.textContent=[place.name,place.admin1,place.country].filter(Boolean).join(', ');
                            b.onclick=async()=>{
                                if(!worldCities.some(c=>c.lat===place.latitude && c.lon===place.longitude)){
                                    const item={city:place.name,region:place.country,lat:place.latitude,lon:place.longitude,tz:place.timezone||'UTC'};
                                    worldCities.push(item);saveWeatherCities();renderWorldClock(true);
                                    await fetchCityWeather(item);updateWeatherWidget();renderWorldClock(true);
                                }
                                input.value=''; ++weatherSearchVersion; results.replaceChildren();
                            }; results.append(b);
                        });
                    } catch (_) {if(version===weatherSearchVersion) results.textContent='Search unavailable. Check connection.';}
                },350);
            });
        }
        window.addEventListener('load',()=>{initWeatherSearch();renderWorldClock(true);refreshLiveWeather();});
        setInterval(()=>{ const w=document.getElementById('win-worldclock'); if(w && w.classList.contains('open') && !w.classList.contains('minimized')) renderWorldClock(); },1000);
        setInterval(refreshLiveWeather,15*60*1000);

        /* ---------- MODULE 2: CLOCK, TIMER & STOPWATCH ---------- */
        let swElapsed = 0, swTimer = null, swLast = 0, lapNum = 0;
        function swDraw() {
            const el = document.getElementById('sw-readout'); if (!el) return;
            const tenths = Math.floor(swElapsed / 100);
            const s = Math.floor(tenths / 10) % 60;
            const m = Math.floor(tenths / 600);
            el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${tenths % 10}`;
        }
        function swStart() {
            if (swTimer) return;
            swLast = Date.now();
            swTimer = setInterval(() => { const now = Date.now(); swElapsed += now - swLast; swLast = now; swDraw(); }, 100);
            playClick();
        }
        function swPause() { clearInterval(swTimer); swTimer = null; playClick(); }
        function swReset() { swPause(); swElapsed = 0; lapNum = 0; swDraw(); const l = document.getElementById('sw-laps'); if (l) l.innerHTML = ''; playClick(); }
        function swLap() {
            const l = document.getElementById('sw-laps'); const r = document.getElementById('sw-readout');
            if (!l || !r) return;
            const row = document.createElement('div');
            row.textContent = `Lap ${++lapNum}: ${r.textContent}`;
            l.prepend(row); playClick();
        }

        let tmRemaining = 30, tmInterval = null;
        function tmDraw() {
            const el = document.getElementById('tm-readout'); if (!el) return;
            const m = Math.floor(tmRemaining / 60), s = tmRemaining % 60;
            el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
        }
        function tmStart() {
            clearInterval(tmInterval);
            if (tmRemaining <= 0) {
                const mins = Math.max(0, parseInt(document.getElementById('tm-min').value, 10) || 0);
                const secs = Math.max(0, parseInt(document.getElementById('tm-sec').value, 10) || 0);
                tmRemaining = mins * 60 + secs;
            }
            if (tmRemaining <= 0) tmRemaining = 10;
            tmDraw(); playClick();
            tmInterval = setInterval(() => {
                tmRemaining -= 1; tmDraw();
                if (tmRemaining <= 0) {
                    clearInterval(tmInterval); tmInterval = null;
                    playWinChime();
                    showToast('Timer Finished', 'Countdown complete!', '⏰');
                }
            }, 1000);
        }
        function tmStop() { clearInterval(tmInterval); tmInterval = null; playClick(); }

        /* ---------- MODULE 3: COLOR PICKER & PALETTE GENERATOR ---------- */
        function hexRgb(hex) {
            const c = hex.replace('#', '');
            const n = parseInt(c, 16);
            return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
        }
        function rgbHsl(r, g, b) {
            r /= 255; g /= 255; b /= 255;
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            let h = 0, s = 0; const l = (max + min) / 2;
            if (max !== min) {
                const d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
                else if (max === g) h = (b - r) / d + 2;
                else h = (r - g) / d + 4;
                h /= 6;
            }
            return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
        }
        function hslHex(h, s, l) {
            s /= 100; l /= 100;
            const k = n => (n + h / 30) % 12;
            const a = s * Math.min(l, 1 - l);
            const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
            const hx = x => Math.round(x * 255).toString(16).padStart(2, '0');
            return `#${hx(f(0))}${hx(f(8))}${hx(f(4))}`;
        }
        function cpUpdate() {
            const p = document.getElementById('cp-picker'); const out = document.getElementById('cp-formats');
            if (!p || !out) return;
            const hex = p.value.toUpperCase();
            const { r, g, b } = hexRgb(hex);
            const { h, s, l } = rgbHsl(r, g, b);
            out.innerHTML = `<div>HEX: ${hex}</div><div>RGB: rgb(${r}, ${g}, ${b})</div><div>HSL: hsl(${h}deg, ${s}%, ${l}%)</div>`;
        }
        function cpGenPalette() {
            const p = document.getElementById('cp-picker'); const sw = document.getElementById('cp-swatches');
            if (!p || !sw) return;
            const { r, g, b } = hexRgb(p.value);
            const { h, s, l } = rgbHsl(r, g, b);
            const tones = [-36, -18, 0, 18, 36];
            sw.innerHTML = tones.map(off => {
                const col = hslHex((h + off + 360) % 360, Math.max(45, s), Math.min(72, Math.max(28, l)));
                return `<button type="button" class="h-10 rounded-lg border border-white/40 cursor-pointer text-[10px] font-mono-code text-white drop-shadow" style="background:${col}" onclick="document.getElementById('cp-picker').value='${col}';cpUpdate();setCustomAccent('${col}')">${col}</button>`;
            }).join('');
            playClick();
        }
        function cpApply() {
            const p = document.getElementById('cp-picker'); if (!p) return;
            setCustomAccent(p.value); playClick();
            showToast('Accent Applied', `OS accent set to ${p.value.toUpperCase()}`, '🎨');
        }

        /* ---------- MODULE 4: 2048 MINI GAME ---------- */
        let grid2048 = [], score2048 = 0, best2048 = Number(safeStorageGet('aether_2048_best', 0)) || 0;
        function g2048Spawn() {
            const empty = [];
            for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!grid2048[r][c]) empty.push([r, c]);
            if (!empty.length) return;
            const [r, c] = empty[Math.floor(Math.random() * empty.length)];
            grid2048[r][c] = Math.random() < 0.9 ? 2 : 4;
        }
        function g2048Draw() {
            const b = document.getElementById('g2048-board');
            const s = document.getElementById('g2048-score');
            const bs = document.getElementById('g2048-best');
            if (s) s.textContent = String(score2048);
            if (bs) bs.textContent = String(best2048);
            if (!b) return;
            b.innerHTML = grid2048.flat().map(v => `<div class="g2048-tile" style="${v ? 'background:var(--accent);' : ''}">${v || ''}</div>`).join('');
        }
        function g2048Slide(line) {
            const arr = line.filter(Boolean), out = [];
            for (let i = 0; i < arr.length; i++) {
                if (arr[i] === arr[i + 1]) {
                    const m = arr[i] * 2;
                    score2048 += m;
                    if (score2048 > best2048) { best2048 = score2048; safeStorageSet('aether_2048_best', String(best2048)); }
                    out.push(m); i++;
                } else out.push(arr[i]);
            }
            while (out.length < 4) out.push(0);
            return out;
        }
        function g2048Move(dir) {
            if (!grid2048.length) g2048Reset();
            const prev = JSON.stringify(grid2048);
            if (dir === 'left') grid2048 = grid2048.map(r => g2048Slide(r));
            else if (dir === 'right') grid2048 = grid2048.map(r => g2048Slide([...r].reverse()).reverse());
            else if (dir === 'up') {
                for (let c = 0; c < 4; c++) {
                    const col = g2048Slide([grid2048[0][c], grid2048[1][c], grid2048[2][c], grid2048[3][c]]);
                    for (let r = 0; r < 4; r++) grid2048[r][c] = col[r];
                }
            } else if (dir === 'down') {
                for (let c = 0; c < 4; c++) {
                    const col = g2048Slide([grid2048[3][c], grid2048[2][c], grid2048[1][c], grid2048[0][c]]).reverse();
                    for (let r = 0; r < 4; r++) grid2048[r][c] = col[r];
                }
            }
            if (JSON.stringify(grid2048) !== prev) { g2048Spawn(); g2048Draw(); playClick(); }
        }
        function g2048Reset() {
            grid2048 = Array.from({ length: 4 }, () => [0, 0, 0, 0]);
            score2048 = 0;
            g2048Spawn(); g2048Spawn(); g2048Draw();
        }
        document.addEventListener('keydown', e => {
            if (!document.getElementById('win-game2048').classList.contains('open')) return;
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
            const k = { ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down', s: 'down', S: 'down', ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right' }[e.key];
            if (k) { e.preventDefault(); g2048Move(k); }
        });

        /* ---------- SAFE INITIALIZATION ---------- */
        try { document.getElementById('widget-note').value = safeStorageGet('aether_wnote', '') || ''; } catch (_) {}
        try { renderDesktopIcons(); } catch (_) {}
        try { renderStartGrid(); } catch (_) {}
        try { renderStickies(); } catch (_) {}
        try { syncUsers(); } catch (_) {}
        try { renderTaskMgr(); } catch (_) {}
        try { runCodePreview(); } catch (_) {}
        try { renderWorldClock(); } catch (_) {}
        try { swDraw(); tmDraw(); } catch (_) {}
        try { cpUpdate(); cpGenPalette(); } catch (_) {}
        try { g2048Reset(); } catch (_) {}
        try { renderRestorePoints(); renderSysLog(); } catch (_) {}
    