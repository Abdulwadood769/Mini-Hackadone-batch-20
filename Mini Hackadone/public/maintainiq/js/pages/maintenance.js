/* =========================================================
   pages/maintenance.js — Technician panel
   ========================================================= */
const TechPages = {
    side(active) {
        const items = [
            ['dashboard', '🏠', 'Dashboard', '#/tech'],
            ['jobs', '🧰', 'Assigned Jobs', '#/tech/jobs'],
            ['history', '📚', 'Maintenance History', '#/tech/history'],
            ['notifications', '🔔', 'Notifications', '#/tech/notifications'],
            ['profile', '👤', 'Profile', '#/tech/profile']
        ];
        return Shell.sidebar('Maintenance', items, active);
    },

    dashboard() {
        const u = Auth.current();
        const jobs = Jobs.forTech(u.id);
        const pending = jobs.filter(j => j.status === 'pending').length;
        const inProg = jobs.filter(j => j.status === 'in_progress').length;
        const done = jobs.filter(j => j.status === 'completed').length;
        const myAssets = Assets.forTech(u.id).length;
        return Shell.frame(TechPages.side('dashboard'), `
      ${Shell.topbar(`Welcome, ${UI.esc(u.name.split(' ')[0])} 🧰`, 'Your queue and workload at a glance')}
      <div class="stats-grid">
        ${Shell.stat('Pending', pending, 'warn', '⏳')}
        ${Shell.stat('In progress', inProg, 'info', '🔧')}
        ${Shell.stat('Completed', done, 'ok', '✅')}
        ${Shell.stat('Assets covered', myAssets, '', '🏭')}
      </div>
      <div class="panel glass" data-reveal>
        <div class="panel-head"><h3>Active jobs</h3><a class="btn btn-ghost btn-sm" href="#/tech/jobs">All jobs →</a></div>
        ${TechPages.jobsTable(jobs.filter(j => j.status !== 'completed'))}
      </div>
    `);
    },

    jobsPage() {
        const u = Auth.current();
        const jobs = Jobs.forTech(u.id).sort((a, b) => b.createdAt - a.createdAt);
        return Shell.frame(TechPages.side('jobs'), `
      ${Shell.topbar('Assigned jobs', 'Everything on your queue')}
      <div class="panel glass">${TechPages.jobsTable(jobs)}</div>
    `);
    },

    jobsTable(jobs) {
        if (jobs.length === 0) return `<div class="empty"><div class="big">✅</div><p>No jobs right now. Nice work!</p></div>`;
        return `<div class="table-wrap"><table class="data">
      <thead><tr><th>Job</th><th>Asset</th><th>Priority</th><th>Status</th><th>Assigned</th><th></th></tr></thead>
      <tbody>${jobs.map(j => {
            const a = Store.find('assets', j.assetId);
            return `<tr>
          <td>${UI.esc(j.title || 'Maintenance job')}</td>
          <td>${a ? UI.esc(a.name) : '—'}</td>
          <td>${UI.statusBadge(j.priority || 'medium')}</td>
          <td>${UI.statusBadge(j.status)}</td>
          <td class="dim">${UI.timeAgo(j.createdAt)}</td>
          <td class="actions-cell">
            <button class="btn btn-ghost btn-sm" data-job-open="${j.id}">Open</button>
          </td></tr>`;
        }).join('')}</tbody></table></div>`;
    },

    historyPage() {
        const u = Auth.current();
        const completed = Jobs.forTech(u.id).filter(j => j.status === 'completed').sort((a, b) => b.updatedAt - a.updatedAt);
        return Shell.frame(TechPages.side('history'), `
      ${Shell.topbar('Maintenance history', 'Everything you have completed')}
      <div class="panel glass">${TechPages.jobsTable(completed)}</div>
    `);
    },

    notifPage() {
        Notif.markAllRead();
        return Shell.frame(TechPages.side('notifications'), `${Shell.topbar('Notifications', '')}<div class="panel glass">${Notif.renderList()}</div>`);
    },

    profilePage() { return UserPages.profilePage().replace('side-user', 'side-tech'); },

    // Open a job in a modal with update controls
    openJob(id) {
        const j = Store.find('jobs', id); if (!j) return;
        const asset = Store.find('assets', j.assetId);
        const issue = Store.find('issues', j.issueId);
        const { close } = UI.modal({
            title: `Job: ${UI.esc(j.title || '')}`, size: 'lg', html: `
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:16px">
        <div>
          <div class="dim" style="font-size:.8rem">ASSET</div>
          <div><strong>${asset ? UI.esc(asset.name) : '—'}</strong></div>
          <div class="dim mt-1" style="font-size:.85rem">${asset ? UI.esc(asset.location) : ''}</div>
          <div class="mt-2">${UI.statusBadge(j.status)}</div>
        </div>
        <div>
          <div class="dim" style="font-size:.8rem">ORIGINAL ISSUE</div>
          <div><strong>${issue ? UI.esc(issue.title) : '—'}</strong></div>
          <div class="dim mt-1" style="font-size:.88rem">${issue ? UI.esc(issue.description || '') : ''}</div>
        </div>
      </div>
      <div class="divider"></div>
      <div class="field"><label>Add note / update</label><textarea id="jobNote" placeholder="What did you do? Findings, parts used, next steps..."></textarea></div>
      <div class="row mt-2" style="flex-wrap:wrap;gap:8px;justify-content:flex-end">
        <button class="btn btn-ghost btn-sm" data-set="pending">Mark pending</button>
        <button class="btn btn-primary btn-sm" data-set="in_progress">Start / continue</button>
        <button class="btn btn-ok btn-sm" data-set="completed">Complete job</button>
      </div>
      ${j.notes ? `<div class="mt-3"><div class="dim" style="font-size:.8rem">HISTORY</div><pre style="white-space:pre-wrap;font-family:inherit;font-size:.88rem;color:var(--text-dim);margin-top:6px">${UI.esc(j.notes)}</pre></div>` : ''}
    `});
        document.querySelectorAll('[data-set]').forEach(b => {
            b.addEventListener('click', () => {
                const s = b.dataset.set;
                const note = document.getElementById('jobNote').value.trim();
                Jobs.setStatus(id, s, note);
                UI.toast('Job updated to ' + s.replace('_', ' '), 'ok');
                close(); Router.render();
            });
        });
    }
};
