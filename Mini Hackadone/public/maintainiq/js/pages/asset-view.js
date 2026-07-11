/* =========================================================
   pages/asset-view.js — QR landing page for an asset
   Accessible without login so scanning a QR just works.
   ========================================================= */
const AssetView = {
    render(id) {
        const a = Store.find('assets', id);
        if (!a) {
            return `<main class="qr-page"><div class="qr-hero glass-strong text-center">
        <h2>Asset not found</h2><p class="mt-1 dim">This QR code does not match any asset in the system.</p>
        <a class="btn btn-primary mt-3" href="#/">Back to home</a>
      </div></main>`;
        }
        const owner = Store.find('users', a.ownerId);
        const tech = Store.find('users', a.assignedTo);
        const issues = Issues.forAsset(a.id).slice(0, 5);
        const history = Assets.historyFor(a.id).slice(0, 10);
        const u = Auth.current();

        return `<main class="qr-page page-in">
      <div class="qr-hero glass-strong">
        <div class="qr-header">
          <div class="row" style="gap:16px">
            <div class="icon-big">🏭</div>
            <div>
              <div class="dim" style="font-size:.8rem;letter-spacing:.06em;text-transform:uppercase">${UI.esc(a.category)}</div>
              <h2>${UI.esc(a.name)}</h2>
              <div class="dim mt-1">📍 ${UI.esc(a.location)} · ${UI.statusBadge(a.status)}</div>
            </div>
          </div>
          <div class="qr-box"><div data-qr="${UI.esc(a.qrCode)}" data-size="120"></div></div>
        </div>

        <div class="health mt-2">
          <div class="bar"><div style="width:${a.health}%"></div></div>
          <div class="val">${a.health}%</div>
        </div>

        <div class="meta-grid">
          <div class="m"><div class="l">Asset ID</div><div class="v">${UI.esc(a.id.slice(-8))}</div></div>
          <div class="m"><div class="l">Installed</div><div class="v">${a.installDate ? UI.fmtDate(new Date(a.installDate).getTime()) : '—'}</div></div>
          <div class="m"><div class="l">Last maintenance</div><div class="v">${UI.fmtDate(a.lastMaintenance)}</div></div>
          <div class="m"><div class="l">Next maintenance</div><div class="v">${UI.fmtDate(a.nextMaintenance)}</div></div>
          <div class="m"><div class="l">Owner</div><div class="v">${owner ? UI.esc(owner.name) : '—'}</div></div>
          <div class="m"><div class="l">Technician</div><div class="v">${tech ? UI.esc(tech.name) : '—'}</div></div>
        </div>

        <div class="row mt-3" style="gap:10px;flex-wrap:wrap">
          ${u ? `<a class="btn btn-primary" href="#/app/report?asset=${a.id}">Report issue</a>` : `<a class="btn btn-primary" href="#/login">Sign in to report</a>`}
          <a class="btn btn-ghost" href="#/">Home</a>
        </div>

        ${a.notes ? `<div class="mt-3 glass" style="padding:14px;border-radius:12px"><div class="dim" style="font-size:.8rem">NOTES</div><p class="mt-1">${UI.esc(a.notes)}</p></div>` : ''}
      </div>

      <div class="qr-hero glass mt-3">
        <h3>Previous issues</h3>
        ${issues.length ? `<div class="mt-2 stack">${issues.map(i => `
          <div class="between glass" style="padding:12px 14px;border-radius:12px">
            <div><strong>${UI.esc(i.title)}</strong><div class="dim" style="font-size:.82rem">${UI.timeAgo(i.createdAt)}</div></div>
            <div class="row" style="gap:6px">${UI.statusBadge(i.priority)}${UI.statusBadge(i.status)}</div>
          </div>`).join('')}</div>` : `<p class="dim mt-1">No issues reported for this asset yet.</p>`}
      </div>

      <div class="qr-hero glass mt-3">
        <h3>Maintenance timeline</h3>
        ${history.length ? `<div class="timeline mt-2">${history.map(h => `
          <div class="tl-item">
            <h4>${UI.esc(h.message)}</h4>
            <div class="date">${UI.fmtDateTime(h.createdAt)} · ${UI.esc(h.kind)}</div>
          </div>`).join('')}</div>` : `<p class="dim mt-1">No service history yet.</p>`}
      </div>
    </main>`;
    }
};
