/* =========================================================
   auth.js — Registration, login, logout, session helpers
   Note: passwords stored in localStorage only for a frontend demo
   ========================================================= */
const Auth = {
    // Attempt to log in; returns user or throws Error with a friendly message
    login(email, password) {
        const u = Store.all('users').find(x => x.email.toLowerCase() === email.toLowerCase());
        if (!u) throw new Error('No account with that email.');
        if (u.password !== password) throw new Error('Incorrect password.');
        Store.setSession({ userId: u.id, role: u.role, at: Date.now() });
        return u;
    },
    // Register a new "user" role account
    register({ name, email, password, role = 'user' }) {
        if (!name || !email || !password) throw new Error('All fields are required.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        const exists = Store.all('users').some(u => u.email.toLowerCase() === email.toLowerCase());
        if (exists) throw new Error('An account with that email already exists.');
        const u = Store.insert('users', { name, email, password, role });
        Store.setSession({ userId: u.id, role: u.role, at: Date.now() });
        return u;
    },
    logout() { Store.clearSession(); },
    // Get currently signed-in user or null
    current() {
        const s = Store.getSession(); if (!s) return null;
        return Store.find('users', s.userId) || null;
    },
    // Route guard helper — returns true if role matches, otherwise redirects
    require(role) {
        const u = Auth.current();
        if (!u) { location.hash = '#/login'; return false; }
        if (role && u.role !== role) { location.hash = '#/'; UI.toast('Access denied for your role', 'err'); return false; }
        return true;
    }
};
