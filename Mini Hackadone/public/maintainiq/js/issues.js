/* =========================================================
   issues.js — Issue reporting workflow
   ========================================================= */
const Issues = {
    report({ assetId, title, description, priority = 'medium' }) {
        const u = Auth.current(); if (!u) throw new Error('Login required');
        const issue = Store.insert('issues', {
            assetId, title, description, priority,
            reportedBy: u.id,
            status: 'open'
        });
        Assets.log(assetId, 'issue', `Issue reported: ${title}`, u.id);
        // Notify admins so they can triage
        Store.all('users').filter(x => x.role === 'admin').forEach(a => Notif.push(a.id, 'New issue reported', `${title} (priority ${priority})`, 'issue'));
        return issue;
    },
    setStatus(id, status) {
        const i = Store.update('issues', id, { status });
        Assets.log(i.assetId, 'issue', `Issue status → ${status}`);
        return i;
    },
    forUser(userId) { return Store.all('issues').filter(i => i.reportedBy === userId); },
    forAsset(assetId) { return Store.all('issues').filter(i => i.assetId === assetId); },
};
