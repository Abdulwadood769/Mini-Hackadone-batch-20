/* =========================================================
   ui.js — Toasts, modals, reveal, ripple, tilt, helpers
   ========================================================= */
const UI = {
    el(sel, root = document) { return root.querySelector(sel); },
    els(sel, root = document) { return [...root.querySelectorAll(sel)]; },

    // Format a timestamp into short human date
    fmtDate(ts) { if (!ts) return '—'; const d = new Date(ts); return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); },
    fmtDateTime(ts) { if (!ts) return '—'; const d = new Date(ts); return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); },
    timeAgo(ts) {
        const s = Math.floor((Date.now() - ts) / 1000);
        if (s < 60) return 'just now';
        if (s < 3600) return Math.floor(s / 60) + 'm ago';
        if (s < 86400) return Math.floor(s / 3600) + 'h ago';
        return Math.floor(s / 86400) + 'd ago';
    },

    // Escape HTML — assets/issues/etc are user-editable
    esc(str) { return String(str ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m])); },

    // Show a toast; kind = 'ok' | 'err' | 'warn' | ''
    toast(msg, kind = '') {
        const c = document.getElementById('toast-container');
        const el = document.createElement('div');
        el.className = 'toast ' + kind;
        el.innerHTML = '<span class="dot"></span><div class="msg">' + UI.esc(msg) + '</div>';
        c.appendChild(el);
        setTimeout(() => { el.classList.add('leaving'); setTimeout(() => el.remove(), 300); }, 3200);
    },

    // Open a modal — content is an HTML string; returns close fn
    modal({ title, html, size = '' }) {
        const root = document.getElementById('modal-root');
        const back = document.createElement('div');
        back.className = 'modal-back';
        back.innerHTML = `
      <div class="modal glass-strong ${size}" role="dialog" aria-modal="true">
        <div class="modal-head">
          <h3>${UI.esc(title || '')}</h3>
          <button class="modal-close" aria-label="Close">&times;</button>
        </div>
        <div class="modal-body">${html || ''}</div>
      </div>`;
        root.appendChild(back);
        const close = () => { back.remove(); };
        back.querySelector('.modal-close').addEventListener('click', close);
        back.addEventListener('click', e => { if (e.target === back) close(); });
        return { close, root: back };
    },

    // Confirm dialog returning a promise
    confirm(msg) {
        return new Promise(resolve => {
            const { close, root } = UI.modal({
                title: 'Confirm', html: `
        <p class="dim mb-3">${UI.esc(msg)}</p>
        <div class="row" style="justify-content:flex-end;gap:8px">
          <button class="btn btn-ghost" data-x="c">Cancel</button>
          <button class="btn btn-primary" data-x="o">Confirm</button>
        </div>
      `});
            root.addEventListener('click', e => {
                const x = e.target.dataset.x;
                if (x === 'c') { close(); resolve(false); }
                if (x === 'o') { close(); resolve(true); }
            });
        });
    },

    // Scroll-reveal observer
    observeReveal(root = document) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
        }, { threshold: .12 });
        UI.els('[data-reveal]', root).forEach(el => io.observe(el));
    },

    // Attach ripple to buttons
    bindRipples(root = document) {
        root.addEventListener('click', e => {
            const btn = e.target.closest('.btn');
            if (!btn) return;
            const r = btn.getBoundingClientRect();
            const size = Math.max(r.width, r.height);
            const rip = document.createElement('span');
            rip.className = 'ripple';
            rip.style.width = rip.style.height = size + 'px';
            rip.style.left = (e.clientX - r.left - size / 2) + 'px';
            rip.style.top = (e.clientY - r.top - size / 2) + 'px';
            btn.appendChild(rip);
            setTimeout(() => rip.remove(), 600);
        });
    },

    // Mouse tilt for 3D cards
    bindTilt(root = document) {
        UI.els('.tilt', root).forEach(el => {
            el.addEventListener('mousemove', e => {
                const r = el.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - .5;
                const y = (e.clientY - r.top) / r.height - .5;
                el.style.transform = `perspective(800px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
            });
            el.addEventListener('mouseleave', () => { el.style.transform = ''; });
        });
    },

    // Animate a number from 0 to target
    countUp(el, target, dur = 900) {
        const start = performance.now();
        function step(t) {
            const p = Math.min(1, (t - start) / dur);
            el.textContent = Math.floor(p * target).toLocaleString();
            if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    },

    // Build a QR code inside an element for a given text
    qr(el, text, size = 140) {
        el.innerHTML = ''; // wipe
        if (typeof QRCode === 'undefined') {
            el.textContent = text; return;
        }
        new QRCode(el, { text, width: size, height: size, correctLevel: QRCode.CorrectLevel.M });
    },

    // Health color class based on score
    healthClass(score) {
        if (score >= 80) return 'ok'; if (score >= 60) return 'info'; if (score >= 40) return 'warn'; return 'danger';
    },

    // Status badge helper
    statusBadge(s) {
        const map = {
            operational: 'ok', maintenance: 'warn', attention: 'warn', decommissioned: 'mute',
            open: 'danger', assigned: 'info', in_progress: 'warn', resolved: 'ok', closed: 'mute',
            pending: 'info', completed: 'ok', low: 'mute', medium: 'info', high: 'warn', critical: 'danger'
        };
        return `<span class="badge ${map[s] || 'mute'}">${UI.esc(s.replace('_', ' '))}</span>`;
    }
};
