/* =========================================================
   notifications.js — Create + count + render notifications
   ========================================================= */
const Notif = {
    // Push a notification for a specific user
    push(userId, title, body, type = 'info') {
        Store.insert('notifications', { userId, title, body, type, read: false });
    },
    // For current user
    mine() {
        const u = Auth.current(); if (!u) return [];
        return Store.all('notifications').filter(n => n.userId === u.id);
    },
    unread() { return Notif.mine().filter(n => !n.read).length; },
    markAllRead() {
        const u = Auth.current(); if (!u) return;
        Store.all('notifications').filter(n => n.userId === u.id && !n.read).forEach(n => Store.update('notifications', n.id, { read: true }));
    },
    markRead(id) { Store.update('notifications', id, { read: true }); },
    renderList() {
        const list = Notif.mine();
        if (list.length === 0) return `<div class="empty"><div class="big">🔔</div><p>You're all caught up.</p></div>`;
        return `<div class="notif-list">` + list.map(n => `
      <div class="notif-item ${n.read ? '' : 'unread'}">
        <div style="flex:1">
          <strong>${UI.esc(n.title)}</strong>
          <div class="dim" style="font-size:.88rem">${UI.esc(n.body)}</div>
          <div class="time">${UI.timeAgo(n.createdAt)}</div>
        </div>
      </div>`).join('') + `</div>`;
    }
};
