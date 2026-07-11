/* =========================================================
   jobs.js — Job assignment + status workflow
   ========================================================= */
const Jobs = {
    // Admin assigns a job for an issue to a technician
    assign({ issueId, assetId, assignedTo, title, priority = 'medium' }) {
        const job = Store.insert('jobs', { issueId, assetId, assignedTo, title, priority, status: 'pending', notes: '' });
        Store.update('issues', issueId, { status: 'assigned' });
        Assets.log(assetId, 'job', `Job assigned: ${title}`);
        Notif.push(assignedTo, 'New job assigned', title, 'job');
        return job;
    },
    setStatus(id, status, note = '') {
        const job = Store.find('jobs', id);
        const patch = { status };
        if (note) patch.notes = (job.notes ? job.notes + '\n' : '') + `[${new Date().toLocaleString()}] ${note}`;
        const updated = Store.update('jobs', id, patch);
        Assets.log(updated.assetId, 'job', `Job → ${status}${note ? ': ' + note : ''}`);

        // Cascade side-effects when job completes
        if (status === 'completed') {
            Store.update('issues', updated.issueId, { status: 'resolved' });
            const asset = Store.find('assets', updated.assetId);
            if (asset) {
                Store.update('assets', asset.id, {
                    lastMaintenance: Date.now(),
                    nextMaintenance: Date.now() + 1000 * 60 * 60 * 24 * 90,
                    status: 'operational',
                    health: Math.min(100, (asset.health || 70) + 10)
                });
            }
            const issue = Store.find('issues', updated.issueId);
            if (issue) Notif.push(issue.reportedBy, 'Issue resolved', `Your report "${issue.title}" has been resolved.`, 'issue');
        }
        return updated;
    },
    forTech(userId) { return Store.all('jobs').filter(j => j.assignedTo === userId); },
};
