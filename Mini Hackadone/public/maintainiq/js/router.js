/* =========================================================
   router.js — Hash-based router + shared Shell helpers
   ========================================================= */

// -------- Shell: sidebar, topbar, stat card, frame --------
const Shell = {
    // Build a sidebar HTML string (items: [key, icon, label, href][])
    sidebar(title, items, active) {
        const u = Auth.current();
        const unread = Notif.unread();
        return `<aside class="sidebar" id="sidebar">
      <a class="brand" href="#/"><div class="brand-logo">M</div><span>MaintainIQ</span></a>
      <div class="side-label">${UI.esc(title)}</div>
      <nav class="side-section">
        ${items.map(([k, i, l, h]) => `
          <a class="side-link ${k === active ? 'active' : ''}" href="${h}">
            <span class="ico">${i}</span><span>${UI.esc(l)}</span>
            ${k === 'notifications' && unread ? `<span class="badge danger" style="margin-left:auto">${unread}</span>` : ''}
          </a>`).join('')}
      </nav>
      <div class="side-section" style="position:absolute;bottom:16px;left:16px;right:16px">
        <div class="glass" style="padding:12px;border-radius:12px">
          <div class="row"><div class="avatar">${UI.esc((u?.name || '?').charAt(0))}</div>
            <div style="flex:1;min-width:0">
              <div style="font-weight:600;font-size:.9rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${UI.esc(u?.name || '')}</div>
              <div class="dim" style="font-size:.75rem;text-transform:capitalize">${UI.esc(u?.role || '')}</div>
            </div>
          </div>
          <button class="btn btn-ghost btn-sm btn-block mt-2" id="logoutBtn">Sign out</button>
        </div>
      </div>
    </aside>
    <div class="sidebar-backdrop" id="sidebarBack"></div>`;
    },

    topbar(title, subtitle, right = '') {
        return `<div class="dash-topbar">
      <div class="row">
        <button class="menu-btn" id="menuBtn" aria-label="Open menu">☰</button>
        <div class="dash-title"><h1>${UI.esc(title)}</h1><p class="muted">${UI.esc(subtitle || '')}</p></div>
      </div>
      <div class="top-actions">${right}</div>
    </div>`;
    },

    stat(label, value, tone = '', icon = '📊') {
        return `<div class="stat glass tilt ${tone}">
      <div class="icon">${icon}</div>
      <div class="label">${UI.esc(label)}</div>
      <div class="value" data-count="${value}">0</div>
    </div>`;
    },

    frame(sidebarHtml, contentHtml) {
        return `<div class="dash">${sidebarHtml}<main class="dash-main page-in">${contentHtml}</main></div>`;
    }
};

// -------- Router --------
const Router = {
    routes: [],
    add(pattern, handler) { this.routes.push({ pattern, handler }); },

    parse() {
        let h = location.hash || '#/';
        if (h.startsWith('#')) h = h.slice(1);
        const [path, query] = h.split('?');
        const segs = path.split('/').filter(Boolean);
        return { path, segs, query };
    },

    render() {
        const app = document.getElementById('app');
        const { segs } = this.parse();

        // Route table (executed in order)
        let html = '';
        const p0 = segs[0] || '';

        if (!p0) html = PublicPages.landing();
        else if (p0 === 'about') html = PublicPages.about();
        else if (p0 === 'contact') html = PublicPages.contact();
        else if (p0 === 'login') html = PublicPages.login();
        else if (p0 === 'register') html = PublicPages.register();
        else if (p0 === 'asset') html = AssetView.render(segs[1]);
        else if (p0 === 'app') {
            if (!Auth.require()) return;
            const sub = segs[1];
            if (!sub) html = UserPages.dashboard();
            else if (sub === 'assets') html = UserPages.assetsPage();
            else if (sub === 'issues') html = UserPages.issuesPage();
            else if (sub === 'report') html = UserPages.reportPage();
            else if (sub === 'notifications') html = UserPages.notifPage();
            else if (sub === 'profile') html = UserPages.profilePage();
            else html = UserPages.dashboard();
        }
        else if (p0 === 'tech') {
            if (!Auth.require('maintenance')) return;
            const sub = segs[1];
            if (!sub) html = TechPages.dashboard();
            else if (sub === 'jobs') html = TechPages.jobsPage();
            else if (sub === 'history') html = TechPages.historyPage();
            else if (sub === 'notifications') html = TechPages.notifPage();
            else if (sub === 'profile') html = TechPages.profilePage();
            else html = TechPages.dashboard();
        }
        else if (p0 === 'admin') {
            if (!Auth.require('admin')) return;
            const sub = segs[1];
            if (!sub) html = AdminPages.dashboard();
            else if (sub === 'assets') html = AdminPages.assetsPage();
            else if (sub === 'users') html = AdminPages.usersPage();
            else if (sub === 'issues') html = AdminPages.issuesPage();
            else if (sub === 'jobs') html = AdminPages.jobsPage();
            else if (sub === 'reports') html = AdminPages.reportsPage();
            else if (sub === 'settings') html = AdminPages.settingsPage();
            else html = AdminPages.dashboard();
        }
        else {
            html = `<main class="auth-wrap"><div class="auth-card glass-strong text-center"><h2>404</h2><p class="dim mt-1">This page doesn't exist.</p><a class="btn btn-primary mt-3" href="#/">Go home</a></div></main>`;
        }

        app.innerHTML = html;
        window.scrollTo({ top: 0, behavior: 'instant' });

        // Post-render wiring
        Router.wire();
        UI.observeReveal(app);
        UI.bindTilt(app);

        // Draw all QR codes present on the page
        UI.els('[data-qr]', app).forEach(el => {
            const size = Number(el.dataset.size || 64);
            // QR should encode a URL that opens the asset view
            const url = location.origin + location.pathname + '#/asset/' + el.dataset.qr;
            UI.qr(el, url, size);
        });

        // Count-up numbers
        UI.els('[data-count]', app).forEach(el => {
            const n = Number(el.dataset.count) || 0;
            UI.countUp(el, n, 700);
        });
    },

    // Attach page-specific event handlers (delegation for most)
    wire() {
        const app = document.getElementById('app');

        // Public forms
        PublicPages.bindLogin();
        PublicPages.bindRegister();
        PublicPages.bindContact();

        // User forms
        UserPages.bindReport();
        UserPages.bindProfile();

        // Sidebar controls
        const menuBtn = document.getElementById('menuBtn');
        const sidebar = document.getElementById('sidebar');
        const back = document.getElementById('sidebarBack');
        if (menuBtn && sidebar) {
            menuBtn.addEventListener('click', () => { sidebar.classList.add('open'); back.classList.add('show'); });
            back.addEventListener('click', () => { sidebar.classList.remove('open'); back.classList.remove('show'); });
        }
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) logoutBtn.addEventListener('click', () => { Auth.logout(); UI.toast('Signed out', 'ok'); location.hash = '#/'; });

        // Delegated actions across dashboards
        app.addEventListener('click', e => {
            const t = e.target.closest('[data-new-asset], [data-edit-asset], [data-del-asset], [data-new-user], [data-edit-user], [data-del-user], [data-assign-issue], [data-del-issue], [data-job-open]');
            if (!t) return;

            // ---- Assets
            if (t.hasAttribute('data-new-asset')) {
                const { close } = UI.modal({ title: 'New asset', size: 'lg', html: AdminPages.assetForm() });
                AdminPages.bindAssetForm(close);
            }
            if (t.hasAttribute('data-edit-asset')) {
                const a = Store.find('assets', t.dataset.editAsset);
                const { close } = UI.modal({ title: 'Edit asset', size: 'lg', html: AdminPages.assetForm(a) });
                AdminPages.bindAssetForm(close);
            }
            if (t.hasAttribute('data-del-asset')) {
                UI.confirm('Delete this asset? Related issues, jobs and history will be removed.').then(ok => {
                    if (!ok) return;
                    Assets.remove(t.dataset.delAsset); UI.toast('Asset deleted', 'ok'); Router.render();
                });
            }

            // ---- Users
            if (t.hasAttribute('data-new-user')) {
                const { close } = UI.modal({ title: 'New user', html: AdminPages.userForm() });
                AdminPages.bindUserForm(close);
            }
            if (t.hasAttribute('data-edit-user')) {
                const u = Store.find('users', t.dataset.editUser);
                const { close } = UI.modal({ title: 'Edit user', html: AdminPages.userForm(u) });
                AdminPages.bindUserForm(close);
            }
            if (t.hasAttribute('data-del-user')) {
                UI.confirm('Delete this user?').then(ok => {
                    if (!ok) return;
                    Store.remove('users', t.dataset.delUser); UI.toast('User deleted', 'ok'); Router.render();
                });
            }

            // ---- Issues
            if (t.hasAttribute('data-assign-issue')) {
                const id = t.dataset.assignIssue;
                const { close } = UI.modal({ title: 'Assign job', html: AdminPages.assignForm(id) });
                AdminPages.bindAssign(close, id);
            }
            if (t.hasAttribute('data-del-issue')) {
                UI.confirm('Delete this issue?').then(ok => {
                    if (!ok) return;
                    Store.remove('issues', t.dataset.delIssue); UI.toast('Issue removed', 'ok'); Router.render();
                });
            }

            // ---- Jobs
            if (t.hasAttribute('data-job-open')) {
                TechPages.openJob(t.dataset.jobOpen);
            }
        });

        // Settings form
        const sform = document.getElementById('settingsForm');
        if (sform) sform.addEventListener('submit', e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(sform).entries());
            Store.setSettings(data); UI.toast('Settings saved', 'ok');
        });
        const reset = document.getElementById('resetAll');
        if (reset) reset.addEventListener('click', () => {
            UI.confirm('Reset ALL demo data? You will be logged out.').then(ok => {
                if (!ok) return;
                Store.reset(); location.hash = '#/'; location.reload();
            });
        });
    }
};
