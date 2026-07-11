/* =========================================================
   assets.js — Asset CRUD + history helpers
   ========================================================= */
const Assets = {
    create(data) {
        const now = Date.now();
        const id = Store.uid('ast');
        const asset = Store.insert('assets', {
            id,
            qrCode: id,             // QR encodes the asset id
            images: [],
            health: 100,
            status: 'operational',
            lastMaintenance: null,
            nextMaintenance: now + 1000 * 60 * 60 * 24 * 90, // default: PM in 90 days
            ...data
        });
        Assets.log(id, 'created', 'Asset created and QR generated');
        return asset;
    },
    update(id, patch) { const a = Store.update('assets', id, patch); Assets.log(id, 'updated', 'Asset details updated'); return a; },
    remove(id) {
        // Cascade cleanup — remove related issues/jobs/history
        Store.all('issues').filter(i => i.assetId === id).forEach(i => Store.remove('issues', i.id));
        Store.all('jobs').filter(j => j.assetId === id).forEach(j => Store.remove('jobs', j.id));
        Store.all('history').filter(h => h.assetId === id).forEach(h => Store.remove('history', h.id));
        Store.remove('assets', id);
    },
    // Append a history/service-log entry
    log(assetId, kind, message, byUserId = null) {
        Store.insert('history', { assetId, kind, message, byUserId });
    },
    historyFor(assetId) {
        return Store.all('history').filter(h => h.assetId === assetId).sort((a, b) => b.createdAt - a.createdAt);
    },
    // Ownership / assignment filters
    forOwner(userId) { return Store.all('assets').filter(a => a.ownerId === userId); },
    forTech(userId) { return Store.all('assets').filter(a => a.assignedTo === userId); }
};
