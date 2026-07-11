/* =========================================================
   app.js — Boot: loader, ripples, route change listener
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
    UI.bindRipples(document);
    window.addEventListener('hashchange', () => Router.render());
    Router.render();

    // Fade out the loader after first paint
    setTimeout(() => {
        const l = document.getElementById('app-loader');
        if (l) { l.classList.add('hide'); setTimeout(() => l.remove(), 500); }
    }, 400);
});
