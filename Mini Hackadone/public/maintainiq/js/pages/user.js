/* =========================================================
   pages/user.js — End-user panel (assets, report, history, profile)
   ========================================================= */
const UserPages = {

    // Sidebar shared by user role
    side(active) {
        const items = [
            ['dashboard', '🏠', 'Dashboard', '#/app'],
            ['assets', '🏭', 'My Assets', '#/app/assets'],
            ['issues', '📝', 'Issue History', '#/app/issues'],
            ['notifications', '🔔', 'Notifications', '#/app/notifications'],
            ['profile', '👤', 'Profile', '#/app/profile']
        ];
        return Shell.sidebar('User Portal', items, active);
    },

    dashboard() {
        const u = Auth.current();
        const myAssets = Assets.forOwner(u.id);
        const myIssues = Issues.forUser(u.id);
        const open = myIssues.filter(i => i.status !== 'resolved' && i.status !== 'closed').length;
        const unread = Notif.unread();

        return Shell.frame(UserPages.side('dashboard'), `
      ${Shell.topbar(`Hi, ${UI.esc(u.name.split(' ')[0])} 👋`, 'Here is what needs your attention today.')}
      <div class="stats-grid">
        ${Shell.stat('My Assets', myAssets.length, 'ok', '🏭')}
        ${Shell.stat('Open Issues', open, 'warn', '⚠️')}
        ${Shell.stat('Total Reports', myIssues.length, 'info', '📝')}
        ${Shell.stat('Notifications', unread, '', '🔔')}
      </div>
      <div class="grid" style="grid-template-columns:1.4fr 1fr;gap:20px">
        <div class="panel glass" data-reveal>
          <div class="panel-head"><h3>Your assets</h3><a class="btn btn-ghost btn-sm" href="#/app/assets">View all →</a></div>
          <div class="grid grid-2">
            ${myAssets.slice(0, 4).map(UserPages.assetCard).join('') || `<div class="empty"><div class="big">📦</div><p>No assets assigned yet.</p></div>`}
          </div>
        </div>
        <div class="panel glass" data-reveal>
          <div class="panel-head"><h3>Recent notifications</h3><a class="btn btn-ghost btn-sm" href="#/app/notifications">Open →</a></div>
          ${Notif.renderList()}
        </div>
      </div>
    `);
    },

    assetCard(a) {
        return `<div class="card glass asset-card hover-lift">
      <div class="header">
        <div><div class="cat">${UI.esc(a.category)}</div><h3>${UI.esc(a.name)}</h3></div>
        <div class="qr-thumb" data-qr="${UI.esc(a.qrCode)}"></div>
      </div>
      <div class="meta">📍 ${UI.esc(a.location)} · ${UI.statusBadge(a.status)}</div>
      <div class="health"><div class="bar"><div style="width:${a.health}%"></div></div><div class="val">${a.health}</div></div>
      <div class="row" style="justify-content:flex-end;gap:8px">
        <a class="btn btn-ghost btn-sm" href="#/asset/${a.id}">Open</a>
        <a class="btn btn-primary btn-sm" href="#/app/report?asset=${a.id}">Report issue</a>
      </div>
    </div>`;
    },

    assetsPage() {
        const u = Auth.current();
        const list = Assets.forOwner(u.id);
        return Shell.frame(UserPages.side('assets'), `
      ${Shell.topbar('My Assets', 'All equipment under your responsibility')}
      <div class="grid grid-2">${list.map(UserPages.assetCard).join('') || UserPages.empty('No assets yet.')}</div>
    `);
    },

    issuesPage() {
        const u = Auth.current();
        const list = Issues.forUser(u.id).sort((a, b) => b.createdAt - a.createdAt);
        return Shell.frame(UserPages.side('issues'), `
      ${Shell.topbar('Issue History', 'Everything you have reported')}
      <div class="panel glass">
        ${list.length ? `<div class="table-wrap"><table class="data">
          <thead><tr><th>Title</th><th>Asset</th><th>Priority</th><th>Status</th><th>Reported</th></tr></thead>
          <tbody>${list.map(i => {
            const a = Store.find('assets', i.assetId);
            return `<tr><td>${UI.esc(i.title)}</td><td>${a ? UI.esc(a.name) : '—'}</td><td>${UI.statusBadge(i.priority)}</td><td>${UI.statusBadge(i.status)}</td><td class="dim">${UI.timeAgo(i.createdAt)}</td></tr>`;
        }).join('')}</tbody></table></div>`
                : UserPages.empty('No issues reported yet.')}
      </div>
    `);
    },

    reportPage() {
        const u = Auth.current();
        const preAsset = new URLSearchParams(location.hash.split('?')[1] || '').get('asset') || '';
        const opts = Assets.forOwner(u.id).map(a => `<option value="${a.id}" ${a.id === preAsset ? 'selected' : ''}>${UI.esc(a.name)} — ${UI.esc(a.location)}</option>`).join('');
        return Shell.frame(UserPages.side(), `
      ${Shell.topbar('Report an issue', 'Describe the problem — we will route it to a technician')}
      <div class="panel glass" style="max-width:640px">
        <form class="form" id="reportForm">
          <div class="field"><label>Asset</label><select required name="assetId">${opts || '<option value="">No assets available</option>'}</select></div>
          <div class="field"><label>Title</label><input required name="title" placeholder="Short summary"/></div>
          <div class="field"><label>Description</label><textarea required name="description" placeholder="What happened, when, any noise/smell/behavior..."></textarea></div>
          <div class="field"><label>Priority</label>
            <select name="priority"><option>low</option><option selected>medium</option><option>high</option><option>critical</option></select>
          </div>
          <button class="btn btn-primary btn-lg">Submit report</button>
        </form>
      </div>
    `);
    },

    bindReport() {
        const f = document.getElementById('reportForm'); if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(f);
            try {
                Issues.report({ assetId: fd.get('assetId'), title: fd.get('title'), description: fd.get('description'), priority: fd.get('priority') });
                UI.toast('Issue submitted', 'ok');
                location.hash = '#/app/issues';
            } catch (err) { UI.toast(err.message, 'err'); }
        });
    },

    notifPage() {
        Notif.markAllRead();
        return Shell.frame(UserPages.side('notifications'), `
      ${Shell.topbar('Notifications', 'All your alerts in one place')}
      <div class="panel glass">${Notif.renderList()}</div>
    `);
    },

    profilePage() {
        const u = Auth.current();
        return Shell.frame(UserPages.side('profile'), `
      ${Shell.topbar('Profile', 'Manage your account details')}
      <div class="panel glass" style="max-width:560px">
        <form class="form" id="profileForm">
          <div class="field"><label>Full name</label><input required name="name" value="${UI.esc(u.name)}"/></div>
          <div class="field"><label>Email</label><input required type="email" name="email" value="${UI.esc(u.email)}"/></div>
          <div class="field"><label>New password (optional)</label><input type="password" name="password" placeholder="Leave blank to keep current"/></div>
          <button class="btn btn-primary">Save changes</button>
        </form>
      </div>
    `);
    },

    bindProfile() {
        const f = document.getElementById('profileForm'); if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(f);
            const u = Auth.current();
            const patch = { name: fd.get('name'), email: fd.get('email') };
            if (fd.get('password')) patch.password = fd.get('password');
            Store.update('users', u.id, patch);
            UI.toast('Profile updated', 'ok');
            Router.render();
        });
    },

    empty(msg) { return `<div class="empty"><div class="big">📭</div><p>${UI.esc(msg)}</p></div>`; }
};
