/* =========================================================
   storage.js — Local Storage abstraction (all persistence)
   Provides a tiny CRUD layer over localStorage collections.
   ========================================================= */
(function (global) {
    const NS = 'maintainiq_v1';

    // Read entire namespaced blob (object of collections + settings)
    function readAll() {
        try {
            const raw = localStorage.getItem(NS);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) { console.error('storage read error', e); return null; }
    }

    // Persist the full blob back to localStorage
    function writeAll(data) {
        localStorage.setItem(NS, JSON.stringify(data));
    }

    // Ensure a well-formed data shape exists
    function ensure() {
        let d = readAll();
        if (!d) {
            d = { users: [], assets: [], issues: [], jobs: [], notifications: [], history: [], session: null, settings: { orgName: 'MaintainIQ Enterprise', theme: 'dark' } };
            writeAll(d);
        }
        // Fill any missing top-level keys defensively
        ['users', 'assets', 'issues', 'jobs', 'notifications', 'history'].forEach(k => { if (!Array.isArray(d[k])) d[k] = [] });
        if (!d.settings) d.settings = { orgName: 'MaintainIQ Enterprise' };
        return d;
    }

    // Generate a short unique id
    function uid(prefix = 'id') {
        return prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    }

    // Generic collection helpers
    function all(collection) { return ensure()[collection] || []; }
    function find(collection, id) { return all(collection).find(x => x.id === id); }
    function insert(collection, item) {
        const d = ensure();
        if (!item.id) item.id = uid(collection.slice(0, 3));
        if (!item.createdAt) item.createdAt = Date.now();
        d[collection].unshift(item);
        writeAll(d);
        return item;
    }
    function update(collection, id, patch) {
        const d = ensure();
        const idx = d[collection].findIndex(x => x.id === id);
        if (idx < 0) return null;
        d[collection][idx] = { ...d[collection][idx], ...patch, updatedAt: Date.now() };
        writeAll(d);
        return d[collection][idx];
    }
    function remove(collection, id) {
        const d = ensure();
        d[collection] = d[collection].filter(x => x.id !== id);
        writeAll(d);
    }

    // Session helpers (current logged-in user reference)
    function getSession() { return ensure().session; }
    function setSession(s) { const d = ensure(); d.session = s; writeAll(d); }
    function clearSession() { setSession(null); }

    // Settings
    function getSettings() { return ensure().settings; }
    function setSettings(s) { const d = ensure(); d.settings = { ...d.settings, ...s }; writeAll(d); }

    // Wipe (used by "reset demo" action)
    function reset() { localStorage.removeItem(NS); ensure(); }

    global.Store = { ensure, all, find, insert, update, remove, uid, getSession, setSession, clearSession, getSettings, setSettings, reset };
})(window);
