/* =========================================================
   pages/admin.js — Admin panel (assets, users, issues, jobs, reports)
   ========================================================= */
const AdminPages = {
    side(active) {
        const items = [
            ['dashboard', '🏠', 'Dashboard', '#/admin'],
            ['assets', '🏭', 'Manage Assets', '#/admin/assets'],
            ['users', '👥', 'Manage Users', '#/admin/users'],
            ['issues', '⚠️', 'Manage Issues', '#/admin/issues'],
            ['jobs', '🧰', 'Assign Jobs', '#/admin/jobs'],
            ['reports', '📊', 'Reports & Analytics', '#/admin/reports'],
            ['settings', '⚙️', 'Settings', '#/admin/settings']
        ];
        return Shell.sidebar('Admin Console', items, active);
    },

    dashboard() {
        const assets = Store.all('assets');
        const issues = Store.all('issues');
        const jobs = Store.all('jobs');
        const users = Store.all('users');
        const openIssues = issues.filter(i => i.status !== 'resolved' && i.status !== 'closed').length;
        const avgHealth = assets.length ? Math.round(assets.reduce((s, a) => s + (a.health || 0), 0) / assets.length) : 0;

        // Category breakdown
        const catMap = {};
        assets.forEach(a => { catMap[a.category] = (catMap[a.category] || 0) + 1 });
        const cats = Object.entries(catMap);

        return Shell.frame(AdminPages.side('dashboard'), `
      ${Shell.topbar('Command Center', 'Real-time overview of your maintenance operations')}
      <div class="stats-grid">
        ${Shell.stat('Total assets', assets.length, 'ok', '🏭')}
        ${Shell.stat('Open issues', openIssues, 'warn', '⚠️')}
        ${Shell.stat('Active jobs', jobs.filter(j => j.status !== 'completed').length, 'info', '🧰')}
        ${Shell.stat('Team members', users.length, '', '👥')}
      </div>
      <div class="grid" style="grid-template-columns:1.4fr 1fr;gap:20px">
        <div class="panel glass" data-reveal>
          <div class="panel-head"><h3>Recent issues</h3><a class="btn btn-ghost btn-sm" href="#/admin/issues">All →</a></div>
          ${AdminPages.issuesTable(issues.slice(0, 6))}
        </div>
        <div class="panel glass" data-reveal>
          <div class="panel-head"><h3>Fleet health</h3><span class="badge info">avg ${avgHealth}%</span></div>
          <div class="mt-2">
            ${cats.map(([c, n]) => {
            const pct = Math.round(n / assets.length * 100);
            return `<div class="mb-2">
                <div class="between" style="margin-bottom:4px"><span>${UI.esc(c)}</span><span class="dim">${n}</span></div>
                <div class="progress"><div style="width:${pct}%"></div></div>
              </div>`;
        }).join('') || `<div class="dim">No assets yet.</div>`}
          </div>
        </div>
      </div>
    `);
    },

    // -------- Assets management --------
    assetsPage() {
        const list = Store.all('assets');
        return Shell.frame(AdminPages.side('assets'), `
      ${Shell.topbar('Manage assets', list.length + ' asset' + (list.length === 1 ? '' : 's') + ' registered', `<button class="btn btn-primary" data-new-asset>+ New asset</button>`)}
      <div class="panel glass">
        <div class="table-wrap"><table class="data">
          <thead><tr><th>Name</th><th>Category</th><th>Location</th><th>Health</th><th>Status</th><th>QR</th><th></th></tr></thead>
          <tbody>${list.map(a => `<tr>
            <td><strong>${UI.esc(a.name)}</strong></td>
            <td>${UI.esc(a.category)}</td>
            <td>${UI.esc(a.location)}</td>
            <td><div class="health" style="min-width:120px"><div class="bar"><div style="width:${a.health}%"></div></div><div class="val">${a.health}</div></div></td>
            <td>${UI.statusBadge(a.status)}</td>
            <td><div class="qr-thumb" data-qr="${UI.esc(a.qrCode)}" style="width:48px;height:48px"></div></td>
            <td class="actions-cell">
              <a class="btn btn-ghost btn-sm" href="#/asset/${a.id}">View</a>
              <button class="btn btn-ghost btn-sm" data-edit-asset="${a.id}">Edit</button>
              <button class="btn btn-ghost btn-sm" data-del-asset="${a.id}">Delete</button>
            </td></tr>`).join('') || `<tr><td colspan="7"><div class="empty">No assets yet. Create your first one.</div></td></tr>`}
          </tbody>
        </table></div>
      </div>
    `);
    },

    assetForm(existing) {
        const users = Store.all('users');
        const techs = users.filter(u => u.role === 'maintenance');
        const owners = users.filter(u => u.role === 'user');
        const a = existing || { name: '', category: 'HVAC', location: '', installDate: '', assignedTo: techs[0]?.id, ownerId: owners[0]?.id, status: 'operational', health: 100, notes: '' };
        return `<form class="form" id="assetForm" data-id="${a.id || ''}">
      <div class="field-row">
        <div class="field"><label>Asset name</label><input required name="name" value="${UI.esc(a.name)}"/></div>
        <div class="field"><label>Category</label>
          <select name="category">${['HVAC', 'Power', 'Mobility', 'Safety', 'IT', 'Plumbing', 'Other'].map(c => `<option ${c === a.category ? 'selected' : ''}>${c}</option>`).join('')}</select>
        </div>
      </div>
      <div class="field"><label>Location</label><input required name="location" value="${UI.esc(a.location)}"/></div>
      <div class="field-row">
        <div class="field"><label>Installation date</label><input type="date" name="installDate" value="${a.installDate || ''}"/></div>
        <div class="field"><label>Status</label>
          <select name="status">${['operational', 'maintenance', 'attention', 'decommissioned'].map(s => `<option ${s === a.status ? 'selected' : ''}>${s}</option>`).join('')}</select>
        </div>
      </div>
      <div class="field-row">
        <div class="field"><label>Owner (user)</label>
          <select name="ownerId">${owners.map(u => `<option value="${u.id}" ${u.id === a.ownerId ? 'selected' : ''}>${UI.esc(u.name)}</option>`).join('') || '<option value="">—</option>'}</select>
        </div>
        <div class="field"><label>Assigned technician</label>
          <select name="assignedTo">${techs.map(u => `<option value="${u.id}" ${u.id === a.assignedTo ? 'selected' : ''}>${UI.esc(u.name)}</option>`).join('') || '<option value="">—</option>'}</select>
        </div>
      </div>
      <div class="field"><label>Health score (0-100)</label><input type="number" min="0" max="100" name="health" value="${a.health}"/></div>
      <div class="field"><label>Notes</label><textarea name="notes">${UI.esc(a.notes || '')}</textarea></div>
      <button class="btn btn-primary">${existing ? 'Save changes' : 'Create asset + generate QR'}</button>
    </form>`;
    },

    bindAssetForm(close) {
        const f = document.getElementById('assetForm'); if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(f);
            const data = Object.fromEntries(fd.entries());
            data.health = Number(data.health);
            const id = f.dataset.id;
            if (id) { Assets.update(id, data); UI.toast('Asset updated', 'ok'); }
            else { const a = Assets.create(data); UI.toast('Asset created — QR generated', 'ok'); }
            close(); Router.render();
        });
    },

    // -------- Users --------
    usersPage() {
        const users = Store.all('users');
        return Shell.frame(AdminPages.side('users'), `
      ${Shell.topbar('Manage users', 'Add teammates, assign roles', `<button class="btn btn-primary" data-new-user>+ New user</button>`)}
      <div class="panel glass"><div class="table-wrap"><table class="data">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th></th></tr></thead>
        <tbody>${users.map(u => `<tr>
          <td><strong>${UI.esc(u.name)}</strong></td><td>${UI.esc(u.email)}</td>
          <td>${UI.statusBadge(u.role === 'maintenance' ? 'info' : u.role === 'admin' ? 'warn' : 'mute').replace(/badge \w+/, 'badge ' + (u.role === 'admin' ? 'warn' : u.role === 'maintenance' ? 'info' : 'mute'))}</td>
          <td class="dim">${UI.fmtDate(u.createdAt)}</td>
          <td class="actions-cell">
            <button class="btn btn-ghost btn-sm" data-edit-user="${u.id}">Edit</button>
            ${u.role !== 'admin' ? `<button class="btn btn-ghost btn-sm" data-del-user="${u.id}">Delete</button>` : ''}
          </td></tr>`).join('')}</tbody>
      </table></div></div>
    `);
    },

    userForm(existing) {
        const u = existing || { name: '', email: '', password: '', role: 'user' };
        return `<form class="form" id="userForm" data-id="${u.id || ''}">
      <div class="field"><label>Name</label><input required name="name" value="${UI.esc(u.name)}"/></div>
      <div class="field"><label>Email</label><input required type="email" name="email" value="${UI.esc(u.email)}"/></div>
      <div class="field"><label>${existing ? 'New password (optional)' : 'Password'}</label><input type="password" name="password" ${existing ? '' : 'required'} minlength="6"/></div>
      <div class="field"><label>Role</label>
        <select name="role">${['user', 'maintenance', 'admin'].map(r => `<option ${r === u.role ? 'selected' : ''}>${r}</option>`).join('')}</select>
      </div>
      <button class="btn btn-primary">${existing ? 'Save' : 'Create user'}</button>
    </form>`;
    },

    bindUserForm(close) {
        const f = document.getElementById('userForm'); if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(f).entries());
            const id = f.dataset.id;
            try {
                if (id) {
                    if (!data.password) delete data.password;
                    Store.update('users', id, data); UI.toast('User updated', 'ok');
                } else {
                    Auth.register(data);
                    // Auth.register signs them in; restore admin session
                    const admin = Store.all('users').find(u => u.role === 'admin');
                    Store.setSession({ userId: admin.id, role: 'admin', at: Date.now() });
                    UI.toast('User created', 'ok');
                }
                close(); Router.render();
            } catch (err) { UI.toast(err.message, 'err'); }
        });
    },

    // -------- Issues --------
    issuesPage() {
        return Shell.frame(AdminPages.side('issues'), `
      ${Shell.topbar('Manage issues', 'Triage and assign reports to technicians')}
      <div class="panel glass">${AdminPages.issuesTable(Store.all('issues'))}</div>
    `);
    },

    issuesTable(list) {
        if (list.length === 0) return `<div class="empty"><div class="big">🎉</div><p>No open issues.</p></div>`;
        return `<div class="table-wrap"><table class="data">
      <thead><tr><th>Title</th><th>Asset</th><th>Reporter</th><th>Priority</th><th>Status</th><th>When</th><th></th></tr></thead>
      <tbody>${list.map(i => {
            const a = Store.find('assets', i.assetId);
            const u = Store.find('users', i.reportedBy);
            return `<tr>
          <td><strong>${UI.esc(i.title)}</strong><div class="dim" style="font-size:.82rem">${UI.esc((i.description || '').slice(0, 60))}</div></td>
          <td>${a ? UI.esc(a.name) : '—'}</td>
          <td>${u ? UI.esc(u.name) : '—'}</td>
          <td>${UI.statusBadge(i.priority)}</td>
          <td>${UI.statusBadge(i.status)}</td>
          <td class="dim">${UI.timeAgo(i.createdAt)}</td>
          <td class="actions-cell">
            ${i.status === 'open' ? `<button class="btn btn-primary btn-sm" data-assign-issue="${i.id}">Assign</button>` : ''}
            <button class="btn btn-ghost btn-sm" data-del-issue="${i.id}">Delete</button>
          </td></tr>`;
        }).join('')}</tbody></table></div>`;
    },

    assignForm(issueId) {
        const issue = Store.find('issues', issueId);
        const techs = Store.all('users').filter(u => u.role === 'maintenance');
        return `<form class="form" id="assignForm">
      <p class="dim">Assigning: <strong>${UI.esc(issue.title)}</strong></p>
      <div class="field"><label>Technician</label>
        <select name="assignedTo" required>${techs.map(t => `<option value="${t.id}">${UI.esc(t.name)}</option>`).join('') || '<option value="">No technicians yet</option>'}</select>
      </div>
      <div class="field"><label>Job title</label><input required name="title" value="${UI.esc('Resolve: ' + issue.title)}"/></div>
      <div class="field"><label>Priority</label>
        <select name="priority"><option>low</option><option selected>${issue.priority}</option><option>high</option><option>critical</option></select>
      </div>
      <button class="btn btn-primary">Assign job</button>
    </form>`;
    },

    bindAssign(close, issueId) {
        const f = document.getElementById('assignForm'); if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(f).entries());
            const issue = Store.find('issues', issueId);
            Jobs.assign({ issueId, assetId: issue.assetId, ...data });
            UI.toast('Job assigned', 'ok'); close(); Router.render();
        });
    },

    jobsPage() {
        const jobs = Store.all('jobs');
        return Shell.frame(AdminPages.side('jobs'), `
      ${Shell.topbar('Assigned jobs', 'Track technician workload')}
      <div class="panel glass">${TechPages.jobsTable(jobs)}</div>
    `);
    },

    reportsPage() {
        const assets = Store.all('assets');
        const issues = Store.all('issues');
        const jobs = Store.all('jobs');
        const resolved = issues.filter(i => i.status === 'resolved').length;
        const mttr = jobs.filter(j => j.status === 'completed').length
            ? Math.round(jobs.filter(j => j.status === 'completed').reduce((s, j) => s + ((j.updatedAt || j.createdAt) - j.createdAt), 0) / jobs.filter(j => j.status === 'completed').length / 3600000)
            : 0;
        const priorityMap = {};
        issues.forEach(i => { priorityMap[i.priority] = (priorityMap[i.priority] || 0) + 1 });
        return Shell.frame(AdminPages.side('reports'), `
      ${Shell.topbar('Reports & analytics', 'Operational KPIs across your fleet')}
      <div class="stats-grid">
        ${Shell.stat('Resolved issues', resolved, 'ok', '✅')}
        ${Shell.stat('Avg MTTR (hrs)', mttr, 'info', '⏱️')}
        ${Shell.stat('Total assets', assets.length, '', '🏭')}
        ${Shell.stat('Jobs completed', jobs.filter(j => j.status === 'completed').length, 'ok', '🧰')}
      </div>
      <div class="panel glass">
        <div class="panel-head"><h3>Issues by priority</h3></div>
        ${['critical', 'high', 'medium', 'low'].map(p => {
            const n = priorityMap[p] || 0;
            const pct = issues.length ? Math.round(n / issues.length * 100) : 0;
            return `<div class="mb-2"><div class="between"><span>${p} <span class="badge ${p === 'critical' ? 'danger' : p === 'high' ? 'warn' : p === 'medium' ? 'info' : 'mute'}">${n}</span></span><span class="dim">${pct}%</span></div><div class="progress"><div style="width:${pct}%"></div></div></div>`;
        }).join('')}
      </div>
    `);
    },

    settingsPage() {
        const s = Store.getSettings();
        return Shell.frame(AdminPages.side('settings'), `
      ${Shell.topbar('Settings', 'Configure your workspace')}
      <div class="panel glass" style="max-width:520px">
        <form class="form" id="settingsForm">
          <div class="field"><label>Organisation name</label><input name="orgName" value="${UI.esc(s.orgName || '')}"/></div>
          <button class="btn btn-primary">Save</button>
        </form>
      </div>
      <div class="panel glass" style="max-width:520px">
        <h3>Danger zone</h3>
        <p class="dim mt-1">Reset all demo data. This wipes localStorage and re-seeds the demo accounts.</p>
        <button class="btn btn-danger mt-2" id="resetAll">Reset demo data</button>
      </div>
    `);
    }
};
