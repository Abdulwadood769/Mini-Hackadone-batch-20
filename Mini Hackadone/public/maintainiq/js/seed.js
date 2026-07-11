/* =========================================================
   seed.js — Seed initial demo data on first load
   Creates default admin/tech/user accounts and sample assets
   ========================================================= */
(function () {
    Store.ensure();
    const users = Store.all('users');
    if (users.length > 0) return; // already seeded

    // Seed default accounts (passwords stored in plain text for demo only)
    const seedUsers = [
        { name: 'Abdul Wadood Meer Admin', email: 'admin@maintainiq.io', password: 'admin123', role: 'admin' },
        { name: 'Ahmed Maqbool Technician', email: 'tech@maintainiq.io', password: 'tech123', role: 'maintenance' },
        { name: 'Hadi User', email: 'user@maintainiq.io', password: 'user123', role: 'user' },
    ];
    seedUsers.forEach(u => Store.insert('users', u));

    const admin = Store.all('users').find(u => u.role === 'admin');
    const tech = Store.all('users').find(u => u.role === 'maintenance');
    const user = Store.all('users').find(u => u.role === 'user');

    // Seed a small pool of realistic enterprise assets
    const assets = [
        { name: 'HVAC Rooftop Unit', category: 'HVAC', location: 'Building A – Roof', installDate: '2022-03-14', health: 82, status: 'operational', assignedTo: tech.id, ownerId: user.id, notes: 'Serviced quarterly.' },
        { name: 'Diesel Generator 250kW', category: 'Power', location: 'Utility Room B', installDate: '2021-11-02', health: 74, status: 'operational', assignedTo: tech.id, ownerId: user.id },
        { name: 'Elevator Passenger #3', category: 'Mobility', location: 'Building A – Core', installDate: '2020-06-21', health: 65, status: 'maintenance', assignedTo: tech.id, ownerId: user.id },
        { name: 'Fire Alarm Panel', category: 'Safety', location: 'Lobby', installDate: '2023-01-10', health: 95, status: 'operational', assignedTo: tech.id, ownerId: user.id },
        { name: 'Chiller CH-01', category: 'HVAC', location: 'Mechanical Deck', installDate: '2019-08-05', health: 58, status: 'attention', assignedTo: tech.id, ownerId: user.id },
        { name: 'CCTV Server Rack', category: 'IT', location: 'Server Room', installDate: '2022-09-18', health: 88, status: 'operational', assignedTo: tech.id, ownerId: user.id },
    ];
    assets.forEach(a => {
        const now = Date.now();
        const assetId = Store.uid('ast');
        Store.insert('assets', {
            id: assetId,
            qrCode: assetId, // QR encodes the asset id
            lastMaintenance: now - 1000 * 60 * 60 * 24 * 45,
            nextMaintenance: now + 1000 * 60 * 60 * 24 * 30,
            images: [],
            ...a
        });
    });

    // Seed a couple of open issues + a job so dashboards look alive
    const someAssets = Store.all('assets');
    if (someAssets.length) {
        const issue = Store.insert('issues', {
            assetId: someAssets[2].id,
            reportedBy: user.id,
            title: 'Elevator vibration during ascent',
            description: 'Passengers reporting shake between floors 3–5.',
            priority: 'high',
            status: 'assigned'
        });
        Store.insert('jobs', {
            issueId: issue.id,
            assetId: someAssets[2].id,
            assignedTo: tech.id,
            status: 'in_progress',
            title: 'Inspect elevator drive & guide rails',
            notes: ''
        });
        Store.insert('notifications', {
            userId: tech.id, title: 'New job assigned', body: 'Elevator inspection – priority HIGH', read: false, type: 'job'
        });
        Store.insert('notifications', {
            userId: user.id, title: 'Issue received', body: 'Your elevator issue is being handled by Tom Technician.', read: false, type: 'issue'
        });
    }
})();
