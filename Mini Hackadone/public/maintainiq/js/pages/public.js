/* =========================================================
   pages/public.js — Landing, About, Contact, Login, Register
   ========================================================= */
const PublicPages = {

    // Shared top navigation used across public pages
    nav() {
        const u = Auth.current();
        return `
    <header class="top-nav">
      <div class="between">
        <a href="#/" class="brand">
          <div class="brand-logo">M</div>
          <span>MaintainIQ</span>
        </a>
        <nav class="nav-links">
          <a href="#/">Home</a>
          <a href="#/about">About</a>
          <a href="#/contact">Contact</a>
        </nav>
        <div class="nav-cta">
          ${u
                ? `<a class="btn btn-primary btn-sm" href="#/${u.role === 'admin' ? 'admin' : u.role === 'maintenance' ? 'tech' : 'app'}">Open dashboard</a>`
                : `<a class="btn btn-ghost btn-sm" href="#/login">Sign in</a><a class="btn btn-primary btn-sm" href="#/register">Get started</a>`}
        </div>
      </div>
    </header>`;
    },

    footer() {
        return `<footer class="footer container">© ${new Date().getFullYear()} MaintainIQ · Smart Asset Maintenance · Built for enterprise reliability</footer>`;
    },

    // ---------- Landing ----------
    landing() {
        return `
    ${PublicPages.nav()}
    <main class="page-in">
      <section class="hero container">
        <span class="hero-eyebrow">✦ QR-first asset intelligence</span>
        <h1>Every asset gets a <span class="grad">digital identity</span>.<br/>Every issue gets resolved.</h1>
        <p class="lead">MaintainIQ turns physical equipment into intelligent, QR-tagged records — with issue reporting, technician workflows, preventive scheduling and full history in one enterprise-grade command center.</p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href="#/register">Start free</a>
          <a class="btn btn-ghost btn-lg" href="#/login">Sign in to demo</a>
        </div>

        <div class="hero-visual">
          <div class="hero-mock">
            <div class="hero-mock-head"><span></span><span></span><span></span></div>
            <div class="hero-mock-body">
              <div class="hero-mock-side">
                <div class="m on" style="width:70%"></div>
                <div class="m" style="width:80%"></div>
                <div class="m" style="width:60%"></div>
                <div class="m" style="width:75%"></div>
                <div class="m" style="width:55%"></div>
              </div>
              <div class="hero-mock-main">
                <div class="hero-mock-card"></div>
                <div class="hero-mock-card"></div>
                <div class="hero-mock-card"></div>
                <div class="hero-mock-card"></div>
                <div class="hero-mock-card" style="grid-column:span 2"></div>
                <div class="hero-mock-card" style="grid-column:span 2"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="features container">
        <div class="section-head" data-reveal>
          <h2>A complete <span class="grad">maintenance operating system</span></h2>
          <p>From the first scan on the shop floor to the executive report, everything flows in one place.</p>
        </div>
        <div class="grid grid-3">
          ${[
                ['📱', 'QR-tagged assets', 'Every asset auto-generates a unique QR code that opens its digital record instantly.'],
                ['🛠️', 'Guided workflows', 'Report → triage → assign → resolve. Every step logged with accountability.'],
                ['📊', 'Live dashboards', 'Real-time health scores, open issues, preventive schedules and technician load.'],
                ['🔔', 'Smart notifications', 'Users, techs and admins are notified the moment something changes.'],
                ['📚', 'Complete history', 'Every service action, note and status change is stored per-asset forever.'],
                ['🗓️', 'Preventive maintenance', 'Auto-scheduled PM windows based on last service and asset class.']
            ].map(([i, t, d]) => `
            <div class="card glass feature-card tilt" data-reveal>
              <div class="feature-icon">${i}</div>
              <h3>${t}</h3><p>${d}</p>
            </div>`).join('')}
        </div>
      </section>

      <section class="section container">
        <div class="glass-strong" style="padding:40px;border-radius:24px;text-align:center" data-reveal>
          <h2>Try the live demo</h2>
          <p class="mt-1">Three seeded accounts. Zero setup. One click.</p>
          <div class="grid grid-3 mt-3">
            ${[
                ['Admin', 'admin@maintainiq.io', 'admin123'],
                ['Technician', 'tech@maintainiq.io', 'tech123'],
                ['End user', 'user@maintainiq.io', 'user123']
            ].map(([r, e, p]) => `
              <div class="glass card">
                <div class="badge info">${r}</div>
                <div class="mt-2"><strong>${e}</strong></div>
                <div class="muted">password: <kbd>${p}</kbd></div>
              </div>`).join('')}
          </div>
          <div class="mt-3"><a class="btn btn-primary btn-lg" href="#/login">Enter demo →</a></div>
        </div>
      </section>
    </main>
    ${PublicPages.footer()}`;
    },

    about() {
        return `${PublicPages.nav()}
      <main class="page-in container section">
        <div class="section-head" data-reveal>
          <span class="hero-eyebrow">About</span>
          <h2>Reliability, made <span class="grad">operational</span>.</h2>
          <p>MaintainIQ was built for facilities and operations teams tired of clipboards, spreadsheets and Slack pings. We believe maintenance should be as measurable as sales.</p>
        </div>
        <div class="grid grid-3">
          ${[
                ['Mission', 'Give every asset a voice — and every technician a superpower.'],
                ['Approach', 'QR-first, mobile-native, offline-friendly, and instantly deployable.'],
                ['Impact', 'Cut mean-time-to-repair by up to 40% and extend equipment life significantly.']
            ].map(([t, d]) => `<div class="card glass tilt" data-reveal><h3>${t}</h3><p class="mt-1">${d}</p></div>`).join('')}
        </div>
      </main>${PublicPages.footer()}`;
    },

    contact() {
        return `${PublicPages.nav()}
      <main class="page-in container section">
        <div class="section-head" data-reveal>
          <span class="hero-eyebrow">Contact</span>
          <h2>Let's talk <span class="grad">reliability</span>.</h2>
          <p>Send us a note — a specialist will follow up within one business day.</p>
        </div>
        <div class="glass-strong" style="padding:30px;border-radius:22px;max-width:640px;margin:0 auto" data-reveal>
          <form class="form" id="contactForm">
            <div class="field-row">
              <div class="field"><label>Full name</label><input required name="name" placeholder="Jane Doe"/></div>
              <div class="field"><label>Email</label><input required type="email" name="email" placeholder="jane@company.com"/></div>
            </div>
            <div class="field"><label>Company</label><input name="company" placeholder="Acme Corp."/></div>
            <div class="field"><label>Message</label><textarea required name="message" placeholder="Tell us about your assets..."></textarea></div>
            <button class="btn btn-primary btn-lg">Send message</button>
          </form>
        </div>
      </main>${PublicPages.footer()}`;
    },

    bindContact() {
        const f = document.getElementById('contactForm');
        if (!f) return;
        f.addEventListener('submit', e => { e.preventDefault(); UI.toast('Thanks! We received your message.', 'ok'); f.reset(); });
    },

    // ---------- Login ----------
    login() {
        return `<main class="auth-wrap page-in">
      <div class="auth-card glass-strong">
        <div class="brand"><div class="brand-logo">M</div><span>MaintainIQ</span></div>
        <h2 class="text-center">Welcome back</h2>
        <p class="text-center mt-1 dim">Sign in to your workspace</p>
        <form class="form mt-3" id="loginForm">
          <div class="field"><label>Email</label><input required type="email" name="email" placeholder="you@company.com"/></div>
          <div class="field"><label>Password</label><input required type="password" name="password" placeholder="••••••••"/></div>
          <button class="btn btn-primary btn-block btn-lg">Sign in</button>
        </form>
        <div class="divider"></div>
        <div class="dim" style="font-size:.82rem;text-align:center">
          Try: <kbd>admin@maintainiq.io</kbd> / <kbd>admin123</kbd>
        </div>
        <div class="auth-switch">New here? <a href="#/register">Create an account</a></div>
      </div>
    </main>`;
    },

    bindLogin() {
        const f = document.getElementById('loginForm');
        if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(f);
            try {
                const u = Auth.login(fd.get('email'), fd.get('password'));
                UI.toast('Signed in as ' + u.name, 'ok');
                location.hash = u.role === 'admin' ? '#/admin' : u.role === 'maintenance' ? '#/tech' : '#/app';
            } catch (err) { UI.toast(err.message, 'err'); }
        });
    },

    register() {
        return `<main class="auth-wrap page-in">
      <div class="auth-card glass-strong">
        <div class="brand"><div class="brand-logo">M</div><span>MaintainIQ</span></div>
        <h2 class="text-center">Create your account</h2>
        <p class="text-center mt-1 dim">Start managing assets in seconds</p>
        <form class="form mt-3" id="registerForm">
          <div class="field"><label>Full name</label><input required name="name" placeholder="Jane Doe"/></div>
          <div class="field"><label>Email</label><input required type="email" name="email"/></div>
          <div class="field"><label>Password</label><input required type="password" name="password" minlength="6"/></div>
          <div class="field"><label>Role</label>
            <select name="role">
              <option value="user">End user</option>
              <option value="maintenance">Maintenance technician</option>
              <option value="admin">Administrator</option>
            </select>
          </div>
          <button class="btn btn-primary btn-block btn-lg">Create account</button>
        </form>
        <div class="auth-switch">Already have an account? <a href="#/login">Sign in</a></div>
      </div>
    </main>`;
    },

    bindRegister() {
        const f = document.getElementById('registerForm');
        if (!f) return;
        f.addEventListener('submit', e => {
            e.preventDefault();
            const fd = new FormData(f);
            try {
                const u = Auth.register({ name: fd.get('name'), email: fd.get('email'), password: fd.get('password'), role: fd.get('role') });
                UI.toast('Welcome, ' + u.name + '!', 'ok');
                location.hash = u.role === 'admin' ? '#/admin' : u.role === 'maintenance' ? '#/tech' : '#/app';
            } catch (err) { UI.toast(err.message, 'err'); }
        });
    }
};

