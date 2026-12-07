/**
 * Poppin' Interactive Web Studio
 * Dilengkapi Spring Custom Cursor, Sparkle Particle Trail, 3D Holo Foil Cards,
 * Eye-Tracking Mascots, Magnetic Buttons, Mystery Blind Box Shaker, dan Cute WebAudio SFX.
 */
(() => {
  const state = {
    user: null,
    database: 'Local TXT',
    products: [],
    cart: { items: [], total: 0, count: 0 },
    orders: [],
    wishlist: new Set(JSON.parse(localStorage.getItem('poppin_wishlist') || '[]')),
    onlyWishlist: false,
    category: 'All',
    query: '',
    sort: 'featured',
    activeTab: 'catalog',
    adminOrderFilter: 'all',
    magicEnabled: true,
    sfxEnabled: true,
    mouse: { x: window.innerWidth / 2, y: window.innerHeight / 2, rx: window.innerWidth / 2, ry: window.innerHeight / 2 },
    particles: [],
  };

  // ==================== HELPERS ====================
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function rupiah(n) {
    return 'Rp ' + Number(n || 0).toLocaleString('id-ID');
  }

  async function api(url, options = {}) {
    const res = await fetch(url, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options,
    });
    const text = await res.text();
    let data = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { error: text };
    }
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function toast(msg, isError = false) {
    const container = $('#toast-container');
    const el = document.createElement('div');
    el.className = `toast ${isError ? 'error' : ''}`;
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(10px) scale(0.95)';
      el.style.transition = 'all 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2800);
  }

  // ==================== CUTE WEBAUDIO SYNTH SFX ====================
  let audioCtx = null;
  function playTone(freq, type = 'sine', duration = 0.09, vol = 0.07, slideTo = null) {
    if (!state.sfxEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!audioCtx) audioCtx = new Ctx();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      const now = audioCtx.currentTime;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch {
      // Ignore audio errors
    }
  }

  const sfx = {
    pop: () => playTone(520, 'sine', 0.08, 0.06, 780),
    boop: () => playTone(440, 'triangle', 0.11, 0.08, 660),
    heart: () => {
      playTone(620, 'sine', 0.07, 0.06, 880);
      setTimeout(() => playTone(880, 'sine', 0.11, 0.06, 1046), 60);
    },
    celebrate: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => playTone(f, 'triangle', 0.16, 0.07), i * 70);
      });
    },
    error: () => playTone(260, 'sawtooth', 0.14, 0.04, 180),
  };

  // ==================== SPARKLE CANVAS & CONFETTI ====================
  const canvas = $('#sparkle-canvas');
  const ctx = canvas.getContext('2d');
  const SPARKLE_COLORS = ['#EF8DB5', '#D8B9EA', '#B7E0F2', '#FCEEA8', '#C6ECE4', '#FF9FC7'];

  function resizeCanvas() {
    canvas.width = window.innerWidth * window.devicePixelRatio;
    canvas.height = window.innerHeight * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function spawnParticles(x, y, count = 4, burst = false) {
    if (!state.magicEnabled && !burst) return;
    const shapes = ['star', 'heart', 'dot'];
    for (let i = 0; i < count; i++) {
      const angle = burst ? (Math.PI * 2 * i) / count + Math.random() * 0.4 : Math.random() * Math.PI * 2;
      const speed = burst ? 2.4 + Math.random() * 4.5 : 0.4 + Math.random() * 1.1;
      state.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 1.5 : 0.4),
        size: burst ? 5 + Math.random() * 5 : 3.2 + Math.random() * 3.5,
        life: 1,
        decay: burst ? 0.02 + Math.random() * 0.015 : 0.032 + Math.random() * 0.02,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        color: SPARKLE_COLORS[Math.floor(Math.random() * SPARKLE_COLORS.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }
    if (state.particles.length > 220) {
      state.particles.splice(0, state.particles.length - 220);
    }
  }

  function drawStar(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const rad = i % 2 === 0 ? r : r * 0.42;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawHeart(c, x, y, r, rot) {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.beginPath();
    c.moveTo(0, r * 0.35);
    c.bezierCurveTo(-r, -r * 0.45, -r * 0.5, -r * 1.15, 0, -r * 0.45);
    c.bezierCurveTo(r * 0.5, -r * 1.15, r, -r * 0.45, 0, r * 0.35);
    c.fill();
    c.restore();
  }

  // ==================== CUSTOM SPRING CURSOR & MOUSE LOOP ====================
  const cursorEl = $('#custom-cursor');
  const cursorDot = $('#cursor-dot');
  const cursorRing = $('#cursor-ring');
  const cursorLabel = $('#cursor-label');
  const spotlight = $('#mouse-spotlight');
  let lastTrailTime = 0;

  window.addEventListener('mousemove', (e) => {
    state.mouse.x = e.clientX;
    state.mouse.y = e.clientY;
    cursorEl.classList.add('visible');

    if (spotlight) {
      spotlight.style.left = `${e.clientX}px`;
      spotlight.style.top = `${e.clientY}px`;
    }

    const now = performance.now();
    if (state.magicEnabled && now - lastTrailTime > 28) {
      spawnParticles(e.clientX, e.clientY, 1, false);
      lastTrailTime = now;
    }

    // Update login playground parallax
    if (!$('#login-view').classList.contains('hidden')) {
      const cx = (e.clientX / window.innerWidth - 0.5) * 2;
      const cy = (e.clientY / window.innerHeight - 0.5) * 2;
      $$('[data-parallax]').forEach((el) => {
        const strength = parseFloat(el.dataset.parallax || '16');
        el.style.transform = `translate3d(${cx * strength}px, ${cy * strength}px, 0)`;
      });
    }

    // Hover cursor context
    const target = e.target.closest('[data-cursor], button, a, input, select');
    if (target) {
      cursorEl.classList.add('is-hover');
      const labelText = target.getAttribute('data-cursor');
      if (labelText && state.magicEnabled) {
        cursorLabel.textContent = labelText;
        cursorEl.classList.add('has-label');
      } else {
        cursorEl.classList.remove('has-label');
      }
    } else {
      cursorEl.classList.remove('is-hover', 'has-label');
    }
  });

  window.addEventListener('mousedown', (e) => {
    cursorEl.classList.add('is-down');
    if (state.magicEnabled) spawnParticles(e.clientX, e.clientY, 8, true);
  });

  window.addEventListener('mouseup', () => cursorEl.classList.remove('is-down'));
  document.addEventListener('mouseleave', () => cursorEl.classList.remove('visible'));

  function animationTick() {
    // Smooth spring follow for outer cursor ring
    state.mouse.rx += (state.mouse.x - state.mouse.rx) * 0.2;
    state.mouse.ry += (state.mouse.y - state.mouse.ry) * 0.2;

    if (state.magicEnabled) {
      cursorDot.style.left = `${state.mouse.x}px`;
      cursorDot.style.top = `${state.mouse.y}px`;
      cursorRing.style.left = `${state.mouse.rx}px`;
      cursorRing.style.top = `${state.mouse.ry}px`;
    }

    // Real-time Mascot Eye Tracking
    if (window.PoppinMascots) {
      window.PoppinMascots.updateMascotEyes(state.mouse.x, state.mouse.y);
    }

    // Render Sparkle & Confetti Particles
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.rot += p.vRot;
      p.life -= p.decay;
      if (p.life <= 0) {
        state.particles.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.color;
      if (p.shape === 'star') drawStar(ctx, p.x, p.y, p.size, p.rot);
      else if (p.shape === 'heart') drawHeart(ctx, p.x, p.y, p.size, p.rot);
      else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    requestAnimationFrame(animationTick);
  }
  requestAnimationFrame(animationTick);

  // ==================== MAGNETIC BUTTONS & 3D CARD TILT ====================
  function bindInteractiveEffects(root = document) {
    $$('.magnetic-btn', root).forEach((btn) => {
      if (btn.dataset.magBound) return;
      btn.dataset.magBound = '1';
      btn.addEventListener('mousemove', (e) => {
        if (!state.magicEnabled || btn.disabled) return;
        const r = btn.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.22;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        btn.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(1.03)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });

    $$('.product-card', root).forEach((card) => {
      if (card.dataset.tiltBound) return;
      card.dataset.tiltBound = '1';
      card.addEventListener('mousemove', (e) => {
        if (!state.magicEnabled) return;
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 14;
        const ry = (px - 0.5) * 14;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px) scale(1.015)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  function flyOrbToBag(sourceEl) {
    const bagBtn = $('#bag-open-btn');
    if (!sourceEl || !bagBtn || bagBtn.classList.contains('hidden')) return;
    const s = sourceEl.getBoundingClientRect();
    const d = bagBtn.getBoundingClientRect();
    const orb = document.createElement('div');
    orb.className = 'flying-orb';
    orb.style.left = `${s.left + s.width / 2 - 12}px`;
    orb.style.top = `${s.top + s.height / 2 - 12}px`;
    document.body.appendChild(orb);

    requestAnimationFrame(() => {
      const tx = d.left + d.width / 2 - (s.left + s.width / 2);
      const ty = d.top + d.height / 2 - (s.top + s.height / 2);
      orb.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(0.35)`;
      orb.style.opacity = '0.2';
    });

    setTimeout(() => {
      orb.remove();
      bagBtn.classList.remove('bump');
      void bagBtn.offsetWidth;
      bagBtn.classList.add('bump');
      spawnParticles(d.left + d.width / 2, d.top + d.height / 2, 10, true);
    }, 620);
  }

  // ==================== LOGIN PLAYGROUND ====================
  function initLoginPlayground() {
    $$('.mascot-slot').forEach((slot) => {
      slot.innerHTML = window.PoppinMascots.renderMascotSVG(slot.dataset.mascot, slot.dataset.color);
    });
    $$('.floating-mascot').forEach((m) => {
      m.addEventListener('click', (e) => {
        sfx.boop();
        m.classList.remove('booped');
        void m.offsetWidth;
        m.classList.add('booped');
        spawnParticles(e.clientX, e.clientY, 14, true);
      });
    });
  }

  // ==================== AUTH & DATA SYNC ====================
  async function loadSession() {
    const data = await api('/api/session');
    state.database = data.database || 'Local TXT';
    $('#login-db-badge').textContent = state.database;
    if (data.authenticated) {
      state.user = data.user;
      await enterShell();
    } else {
      state.user = null;
      showView('login');
    }
  }

  function showView(name) {
    $('#login-view').classList.toggle('hidden', name !== 'login');
    $('#shell-view').classList.toggle('hidden', name !== 'shell');
    bindInteractiveEffects();
  }

  async function enterShell() {
    showView('shell');
    $('#user-name').textContent = state.user.nama;
    $('#user-role').textContent = state.user.role;
    $('#user-avatar').textContent = (state.user.nama || 'P').charAt(0).toUpperCase();
    $('#bag-open-btn').classList.toggle('hidden', state.user.isAdmin);
    $('#admin-db-pill').textContent = state.database;

    await refreshAllData();
    switchTab(state.user.isAdmin ? 'admin-overview' : 'catalog');
  }

  async function refreshAllData() {
    const promises = [api('/api/products'), api('/api/orders')];
    if (!state.user.isAdmin) promises.push(api('/api/cart'));
    const [products, orders, cart] = await Promise.all(promises);
    state.products = products;
    state.orders = orders;
    if (cart) state.cart = cart;
    updateBagBadge();
  }

  function updateBagBadge() {
    $('#nav-bag-count').textContent = state.cart.count || 0;
  }

  function switchTab(tab) {
    state.activeTab = tab;
    renderTopNav();
    $$('.tab-pane').forEach((pane) => pane.classList.add('hidden'));
    const target = $(`#tab-${tab}`);
    if (target) target.classList.remove('hidden');

    if (tab === 'catalog') renderCatalog();
    else if (tab === 'orders') renderCustomerOrders();
    else if (tab === 'admin-overview') renderAdminOverview();
    else if (tab === 'admin-products') renderAdminProducts();
    else if (tab === 'admin-orders') renderAdminOrders();

    bindInteractiveEffects();
  }

  function renderTopNav() {
    const nav = $('#main-nav-links');
    const items = state.user.isAdmin
      ? [
          { key: 'admin-overview', label: 'Overview' },
          { key: 'admin-products', label: 'Kelola Produk' },
          { key: 'admin-orders', label: 'Transaksi Masuk' },
        ]
      : [
          { key: 'catalog', label: 'Explore Koleksi' },
          { key: 'orders', label: 'Pesanan & Invoice' },
        ];

    nav.innerHTML = items
      .map(
        (it) =>
          `<button type="button" class="nav-pill magnetic-btn ${state.activeTab === it.key ? 'active' : ''}" data-tab="${it.key}" data-cursor="Go">${esc(it.label)}</button>`
      )
      .join('');

    $$('.nav-pill', nav).forEach((btn) => {
      btn.addEventListener('click', () => {
        sfx.pop();
        switchTab(btn.dataset.tab);
      });
    });
  }

  // ==================== CATALOG & WISHLIST ====================
  function getFilteredProducts() {
    const q = state.query.trim().toLowerCase();
    let list = state.products.filter((p) => {
      if (state.category !== 'All' && p.kategori !== state.category) return false;
      if (state.onlyWishlist && !state.wishlist.has(p.id)) return false;
      if (q && !`${p.nama} ${p.kategori} ${p.deskripsi}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (state.sort === 'price-asc') list = [...list].sort((a, b) => a.harga - b.harga);
    else if (state.sort === 'price-desc') list = [...list].sort((a, b) => b.harga - a.harga);
    else if (state.sort === 'stock-desc') list = [...list].sort((a, b) => b.stok - a.stok);

    return list;
  }

  function renderCatalog() {
    $('#wishlist-count').textContent = state.wishlist.size;
    $('#wishlist-filter-btn').classList.toggle('active', state.onlyWishlist);

    const list = getFilteredProducts();
    $('#catalog-count-label').textContent = `${list.length} little treasures found`;
    const grid = $('#product-grid');

    if (!list.length) {
      grid.innerHTML = `
        <div class="glass-card empty-state" style="grid-column: 1 / -1;">
          <h3>Oops, belum ada koleksi yang cocok 🌸</h3>
          <p>Coba ubah kata kunci pencarian atau reset filter kategorimu.</p>
          <button type="button" class="btn btn-pink magnetic-btn" id="reset-filter-btn">Reset Filter</button>
        </div>
      `;
      $('#reset-filter-btn').addEventListener('click', () => {
        state.category = 'All';
        state.query = '';
        state.onlyWishlist = false;
        $('#catalog-search').value = '';
        $$('#category-pills .cat-pill').forEach((p) => p.classList.toggle('active', p.dataset.cat === 'All'));
        renderCatalog();
      });
      return;
    }

    grid.innerHTML = list
      .map((p) => {
        const liked = state.wishlist.has(p.id);
        const stockClass = p.stok === 0 ? 'out' : p.stok <= 5 ? 'low' : '';
        const stockLabel = p.stok === 0 ? 'Sold out' : `${p.stok} left`;
        const btnBg = `btn-${['pink', 'rose', 'lav', 'blue', 'yellow', 'mint', 'green'].includes(p.warna) ? p.warna : 'pink'}`;
        return `
          <article class="product-card" data-id="${esc(p.id)}">
            <div class="holo-glare"></div>
            <div class="card-art-wrap" data-cursor="Peek ♡">
              <div class="mascot-bubble">${p.stok === 0 ? 'Restocking soon~' : 'Bring me home! ♡'}</div>
              ${window.PoppinMascots.renderMascotSVG(p.nama, p.warna)}
              <button type="button" class="wish-btn ${liked ? 'liked' : ''}" data-wish="${esc(p.id)}" data-cursor="${liked ? 'Unlove' : 'Love ♡'}" title="Simpan ke Wishlist">
                ${liked ? '♥' : '♡'}
              </button>
            </div>
            <div class="card-meta-row">
              <span>${esc(p.kategori)}</span>
              <span class="stock-pill ${stockClass}">${stockLabel}</span>
            </div>
            <h3 class="card-title">${esc(p.nama)}</h3>
            <p class="card-desc">${esc(p.deskripsi)}</p>
            <div class="card-price-row">
              <span class="card-price">${rupiah(p.harga)}</span>
            </div>
            <div class="card-actions">
              <button type="button" class="btn btn-white btn-sm magnetic-btn" data-detail="${esc(p.id)}" data-cursor="Peek">Detail</button>
              <button type="button" class="btn ${btnBg} btn-sm magnetic-btn" data-add="${esc(p.id)}" data-cursor="Pop +" ${p.stok <= 0 ? 'disabled' : ''}>
                ${p.stok <= 0 ? 'Habis' : '+ Bag'}
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    $$('[data-wish]', grid).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.wish;
        if (state.wishlist.has(id)) {
          state.wishlist.delete(id);
          sfx.pop();
        } else {
          state.wishlist.add(id);
          sfx.heart();
          spawnParticles(e.clientX, e.clientY, 12, true);
        }
        localStorage.setItem('poppin_wishlist', JSON.stringify([...state.wishlist]));
        renderCatalog();
      });
    });

    $$('[data-detail]', grid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = state.products.find((x) => x.id === btn.dataset.detail);
        if (prod) openProductModal(prod);
      });
    });

    $$('.card-art-wrap', grid).forEach((wrap) => {
      wrap.addEventListener('click', () => {
        const card = wrap.closest('.product-card');
        const prod = state.products.find((x) => x.id === card.dataset.id);
        if (prod) openProductModal(prod);
      });
    });

    $$('[data-add]', grid).forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await addToBag(btn.dataset.add, btn);
      });
    });

    bindInteractiveEffects(grid);
  }

  async function addToBag(productId, triggerEl) {
    try {
      const cart = await api('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, action: 'add' }),
      });
      state.cart = cart;
      updateBagBadge();
      sfx.boop();
      if (triggerEl) flyOrbToBag(triggerEl);
      toast('Ditambahkan ke Little Bag! 🛍️');
    } catch (err) {
      sfx.error();
      toast(err.message, true);
    }
  }

  // ==================== MYSTERY BLIND BOX SHAKER ====================
  function triggerMysteryBox() {
    const available = state.products.filter((p) => p.stok > 0);
    if (!available.length) {
      toast('Semua koleksi sedang habis, coba lagi nanti ya!', true);
      return;
    }
    const widget = $('#mystery-box-widget');
    widget.classList.remove('shaking');
    void widget.offsetWidth;
    widget.classList.add('shaking');
    sfx.boop();

    setTimeout(() => {
      const pick = available[Math.floor(Math.random() * available.length)];
      const rect = widget.getBoundingClientRect();
      spawnParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, 26, true);
      sfx.celebrate();
      openProductModal(pick, true);
    }, 640);
  }

  // ==================== PRODUCT QUICK-VIEW MODAL ====================
  function openProductModal(p, isSurprise = false) {
    sfx.pop();
    const badge = isSurprise
      ? `<span class="pill-badge badge-yellow">🎁 SURPRISE UNBOXING PICK!</span>`
      : `<span class="pill-badge badge-pink">${esc(p.kategori)}</span>`;

    openModal(`
      <div class="quickview-grid">
        <div class="quickview-stage" id="qv-stage">
          ${window.PoppinMascots.renderMascotSVG(p.nama, p.warna)}
        </div>
        <div>
          ${badge}
          <h2 class="panel-heading" style="margin-top:10px;">${esc(p.nama)}</h2>
          <p style="color:var(--muted); font-size:14px; line-height:1.6; margin:8px 0 14px;">${esc(p.deskripsi)}</p>
          <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:18px;">
            <strong style="font-family:'Fredoka',sans-serif; font-size:26px;">${rupiah(p.harga)}</strong>
            <span class="stock-pill ${p.stok <= 5 ? 'low' : ''}">Stok tersisa: ${p.stok}</span>
          </div>
          <div style="display:flex; gap:10px;">
            <button type="button" id="qv-add-btn" class="btn btn-pink btn-lg magnetic-btn" ${p.stok <= 0 ? 'disabled' : ''}>
              ${p.stok <= 0 ? 'Stok Habis' : '+ Masukkan ke Bag 🛍️'}
            </button>
          </div>
        </div>
      </div>
    `);

    const stage = $('#qv-stage');
    stage.addEventListener('mousemove', (e) => {
      const r = stage.getBoundingClientRect();
      const rx = (0.5 - (e.clientY - r.top) / r.height) * 16;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 16;
      stage.style.transform = `perspective(700px) rotateX(${rx}deg) rotateY(${ry}deg) scale(1.03)`;
    });
    stage.addEventListener('mouseleave', () => { stage.style.transform = ''; });

    $('#qv-add-btn').addEventListener('click', async (e) => {
      await addToBag(p.id, e.currentTarget);
      closeModal();
    });
  }

  // ==================== BAG DRAWER & CHECKOUT ====================
  function openBagDrawer() {
    sfx.pop();
    renderBagDrawer();
    $('#drawer-backdrop').classList.remove('hidden');
    $('#bag-drawer').classList.add('open');
    $('#bag-drawer').setAttribute('aria-hidden', 'false');
    bindInteractiveEffects($('#bag-drawer'));
  }

  function closeBagDrawer() {
    $('#drawer-backdrop').classList.add('hidden');
    $('#bag-drawer').classList.remove('open');
    $('#bag-drawer').setAttribute('aria-hidden', 'true');
  }

  function renderBagDrawer() {
    const container = $('#bag-items-container');
    const footer = $('#bag-drawer-footer');
    $('#bag-total-price').textContent = rupiah(state.cart.total || 0);

    if (!state.cart.items || !state.cart.items.length) {
      footer.classList.add('hidden');
      container.innerHTML = `
        <div class="empty-state" style="padding: 36px 10px;">
          <div style="font-size:44px; margin-bottom:10px;">🧸</div>
          <h3>Bag kamu masih kosong</h3>
          <p>Yuk pilih blind box atau plushie lucu favoritmu!</p>
          <button type="button" class="btn btn-pink magnetic-btn" id="drawer-explore-btn">Explore Koleksi →</button>
        </div>
      `;
      $('#drawer-explore-btn').addEventListener('click', () => {
        closeBagDrawer();
        switchTab('catalog');
      });
      return;
    }

    footer.classList.remove('hidden');
    container.innerHTML = state.cart.items
      .map(
        (it) => `
        <div class="bag-item-row">
          <div class="bag-item-art">
            ${window.PoppinMascots.renderMascotSVG(it.product.nama, it.product.warna, { compact: true })}
          </div>
          <div class="bag-item-info">
            <strong>${esc(it.product.nama)}</strong>
            <span>${rupiah(it.product.harga)} × ${it.quantity} = <b>${rupiah(it.subtotal)}</b></span>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-qty-id="${esc(it.product.id)}" data-qty="${it.quantity - 1}">−</button>
            <strong style="min-width:18px; text-align:center;">${it.quantity}</strong>
            <button type="button" class="qty-btn" data-qty-id="${esc(it.product.id)}" data-qty="${it.quantity + 1}">+</button>
            <button type="button" class="qty-btn" style="background:#FFE2EC;" data-del-id="${esc(it.product.id)}" title="Hapus">✕</button>
          </div>
        </div>
      `
      )
      .join('');

    $$('[data-qty-id]', container).forEach((btn) => {
      btn.addEventListener('click', async () => {
        await updateCartQty(btn.dataset.qtyId, parseInt(btn.dataset.qty, 10));
      });
    });

    $$('[data-del-id]', container).forEach((btn) => {
      btn.addEventListener('click', async () => {
        await updateCartQty(btn.dataset.delId, 0);
      });
    });
  }

  async function updateCartQty(productId, quantity) {
    try {
      const cart = await api('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, action: quantity <= 0 ? 'remove' : 'set', quantity }),
      });
      state.cart = cart;
      updateBagBadge();
      renderBagDrawer();
      sfx.pop();
    } catch (err) {
      sfx.error();
      toast(err.message, true);
    }
  }

  function openCheckoutModal() {
    closeBagDrawer();
    let selectedMethod = 'QRIS';
    const instructions = {
      QRIS: 'Scan kode QRIS Poppin\' lalu klik konfirmasi pesanan.',
      Bank: 'Transfer virtual account ke Bank Poppin (simulasi demo).',
      COD: 'Bayar langsung ke kurir saat paket kecilmu tiba di rumah.',
    };

    const itemsSummary = state.cart.items
      .map((it) => `<div style="display:flex; justify-content:space-between; font-size:13.5px; margin-bottom:6px;">
        <span>${it.quantity} × ${esc(it.product.nama)}</span>
        <b>${rupiah(it.subtotal)}</b>
      </div>`)
      .join('');

    openModal(`
      <span class="pill-badge badge-pink">✦ ALMOST YOURS</span>
      <h2 class="panel-heading" style="margin-top:8px;">Checkout Pesanan</h2>
      <div class="glass-card" style="padding:16px; border-radius:20px; margin:12px 0 18px; background:#FFFFFF;">
        ${itemsSummary}
        <hr style="border:none; border-top:1.5px dashed #EEDAE4; margin:10px 0;">
        <div style="display:flex; justify-content:space-between; font-size:17px;">
          <strong>Total Pembayaran</strong>
          <strong style="font-family:'Fredoka',sans-serif; color:var(--pink-deep);">${rupiah(state.cart.total)}</strong>
        </div>
      </div>

      <label style="font-size:13px; font-weight:800; color:var(--muted);">Pilih Metode Pembayaran (Simulasi)</label>
      <div class="payment-cards">
        <button type="button" class="pay-card selected" data-method="QRIS">
          <span class="pay-icon">📱</span>
          <strong>QRIS</strong>
          <small>Instan</small>
        </button>
        <button type="button" class="pay-card" data-method="Bank">
          <span class="pay-icon">🏦</span>
          <strong>Bank</strong>
          <small>Transfer VA</small>
        </button>
        <button type="button" class="pay-card" data-method="COD">
          <span class="pay-icon">🛵</span>
          <strong>COD</strong>
          <small>Bayar di Tempat</small>
        </button>
      </div>
      <p id="checkout-method-note" style="font-size:13px; color:var(--muted); margin-bottom:18px; background:#FFF6FA; padding:10px 14px; border-radius:14px;">
        ${instructions.QRIS}
      </p>
      <button type="button" id="confirm-checkout-btn" class="btn btn-pink btn-lg magnetic-btn">Buat Pesanan Sekarang ✦</button>
    `);

    $$('.pay-card').forEach((card) => {
      card.addEventListener('click', () => {
        sfx.pop();
        selectedMethod = card.dataset.method;
        $$('.pay-card').forEach((c) => c.classList.toggle('selected', c === card));
        $('#checkout-method-note').textContent = instructions[selectedMethod];
      });
    });

    $('#confirm-checkout-btn').addEventListener('click', async (e) => {
      try {
        const order = await api('/api/checkout', {
          method: 'POST',
          body: JSON.stringify({ method: selectedMethod }),
        });
        await refreshAllData();
        closeModal();
        sfx.celebrate();
        spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 34, true);
        toast(`Pesanan ${order.id} berhasil dibuat! Menunggu persetujuan admin.`);
        switchTab('orders');
      } catch (err) {
        sfx.error();
        toast(err.message, true);
      }
    });
  }

  // ==================== ORDERS & BOUTIQUE INVOICE ====================
  function renderCustomerOrders() {
    const container = $('#customer-orders-list');
    const list = [...state.orders].reverse();
    if (!list.length) {
      container.innerHTML = `
        <div class="glass-card empty-state">
          <h3>Belum ada pesanan 🌸</h3>
          <p>Pesanan pertamamu sedang menanti di rak koleksi!</p>
          <button type="button" class="btn btn-pink magnetic-btn" id="empty-order-shop">Mulai Belanja →</button>
        </div>
      `;
      $('#empty-order-shop').addEventListener('click', () => switchTab('catalog'));
      return;
    }

    container.innerHTML = list.map((o) => orderCardHtml(o, false)).join('');
    bindOrderCardActions(container);
  }

  function orderCardHtml(o, isAdminView) {
    const statusClass = o.selesai ? 'status-done' : 'status-pending';
    const badgeClass = o.selesai ? 'badge-mint' : 'badge-yellow';
    const itemPreview = o.items.map((i) => `${i.jumlah}× ${i.nama}`).join(', ');
    return `
      <div class="glass-card order-card ${statusClass}">
        <div>
          <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-bottom:6px;">
            <span class="order-id">${esc(o.id)}</span>
            <span class="pill-badge ${badgeClass}"><span class="status-dot"></span>${esc(o.status)}</span>
            <span class="pill-badge badge-white">${esc(o.metode)}</span>
          </div>
          <div style="font-size:13px; color:var(--muted); margin-bottom:4px;">
            ${isAdminView ? `<b>${esc(o.customerNama)}</b> • ` : ''}${esc(o.waktu.replace('T', ' '))}
          </div>
          <div style="font-size:13.5px;">${esc(itemPreview)}</div>
        </div>
        <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
          <strong style="font-family:'Fredoka',sans-serif; font-size:21px; margin-right:6px;">${rupiah(o.total)}</strong>
          <button type="button" class="btn btn-white btn-sm magnetic-btn" data-order-detail="${esc(o.id)}">Detail</button>
          ${isAdminView && !o.selesai ? `<button type="button" class="btn btn-pink btn-sm magnetic-btn" data-order-approve="${esc(o.id)}">Terima Transaksi ✓</button>` : ''}
          ${o.selesai ? `<button type="button" class="btn btn-mint btn-sm magnetic-btn" data-order-invoice="${esc(o.id)}">Invoice ↗</button>` : ''}
        </div>
      </div>
    `;
  }

  function bindOrderCardActions(container) {
    $$('[data-order-detail]', container).forEach((btn) => {
      btn.addEventListener('click', () => {
        const order = state.orders.find((o) => o.id === btn.dataset.orderDetail);
        if (!order) return;
        openModal(`
          <span class="pill-badge ${order.selesai ? 'badge-mint' : 'badge-yellow'}">${esc(order.status)}</span>
          <h2 class="panel-heading" style="margin-top:8px;">Pesanan ${esc(order.id)}</h2>
          <p style="font-size:13.5px; color:var(--muted); margin-bottom:14px;">
            Pelanggan: <b>${esc(order.customerNama)}</b> • Metode: <b>${esc(order.metode)}</b><br>
            Waktu: ${esc(order.waktu.replace('T', ' '))}
          </p>
          <div class="glass-card" style="padding:14px; border-radius:18px; background:#FFFFFF;">
            ${order.items.map((i) => `
              <div style="display:flex; justify-content:space-between; padding:5px 0; font-size:14px;">
                <span>${i.jumlah} × ${esc(i.nama)}</span>
                <b>${rupiah(i.subtotal)}</b>
              </div>
            `).join('')}
            <hr style="border:none; border-top:1.5px dashed #EEDAE4; margin:10px 0;">
            <div style="display:flex; justify-content:space-between; font-size:17px;">
              <strong>Total</strong>
              <strong>${rupiah(order.total)}</strong>
            </div>
          </div>
          <p style="font-size:12.5px; color:var(--muted); margin-top:12px;">${esc(order.instruksi)}</p>
        `);
      });
    });

    $$('[data-order-invoice]', container).forEach((btn) => {
      btn.addEventListener('click', () => openInvoiceModal(btn.dataset.orderInvoice));
    });

    $$('[data-order-approve]', container).forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        try {
          await api(`/api/orders/${encodeURIComponent(btn.dataset.orderApprove)}/approve`, { method: 'POST' });
          await refreshAllData();
          sfx.celebrate();
          spawnParticles(e.clientX, e.clientY, 24, true);
          toast('Transaksi disetujui! Invoice siap dicetak 🎉');
          renderAdminOrders();
        } catch (err) {
          sfx.error();
          toast(err.message, true);
        }
      });
    });
  }

  async function openInvoiceModal(orderId) {
    try {
      const data = await api(`/api/orders/${encodeURIComponent(orderId)}/invoice`);
      sfx.pop();
      openModal(`
        <span class="pill-badge badge-mint">✦ OFFICIAL POPPIN' RECEIPT</span>
        <h2 class="panel-heading" style="margin-top:8px;">Invoice ${esc(orderId)}</h2>
        <div class="boutique-receipt">${esc(data.text)}</div>
        <div style="display:flex; gap:10px; justify-content:flex-end;">
          <button type="button" id="inv-download-btn" class="btn btn-lav magnetic-btn">Simpan TXT ↓</button>
          <button type="button" id="inv-print-btn" class="btn btn-pink magnetic-btn">Cetak / Print 🖨️</button>
        </div>
      `);
      $('#inv-download-btn').addEventListener('click', () => {
        const blob = new Blob([data.text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${orderId}-invoice.txt`;
        a.click();
        URL.revokeObjectURL(url);
      });
      $('#inv-print-btn').addEventListener('click', () => window.print());
    } catch (err) {
      sfx.error();
      toast(err.message, true);
    }
  }

  // ==================== ADMIN STUDIO ====================
  function renderAdminOverview() {
    const pending = state.orders.filter((o) => !o.selesai).length;
    const revenue = state.orders.filter((o) => o.selesai).reduce((s, o) => s + o.total, 0);

    $('#admin-stats-grid').innerHTML = `
      <div class="stat-card" style="background:linear-gradient(135deg,#EAD8FA,#F8EDFF);">
        <div class="stat-label">TOTAL KOLEKSI</div>
        <div class="stat-value">${state.products.length} Item</div>
        <button type="button" class="btn btn-white btn-sm magnetic-btn" data-go-tab="admin-products">Kelola Katalog →</button>
      </div>
      <div class="stat-card" style="background:linear-gradient(135deg,#FFF2BA,#FFFBE2);">
        <div class="stat-label">MENUNGGU PERSETUJUAN</div>
        <div class="stat-value">${pending} Pesanan</div>
        <button type="button" class="btn btn-white btn-sm magnetic-btn" data-go-tab="admin-orders">Proses Sekarang →</button>
      </div>
      <div class="stat-card" style="background:linear-gradient(135deg,#CEF3EA,#EDFCF8);">
        <div class="stat-label">TOTAL PENJUALAN</div>
        <div class="stat-value">${rupiah(revenue)}</div>
        <button type="button" class="btn btn-white btn-sm magnetic-btn" data-go-tab="admin-orders">Lihat Transaksi →</button>
      </div>
    `;

    $$('[data-go-tab]', $('#admin-stats-grid')).forEach((b) => {
      b.addEventListener('click', () => switchTab(b.dataset.goTab));
    });
  }

  function renderAdminProducts() {
    const tbody = $('#admin-products-tbody');
    tbody.innerHTML = state.products
      .map(
        (p) => `
        <tr>
          <td>
            <div class="table-prod-cell">
              <div class="mini-thumb">${window.PoppinMascots.renderMascotSVG(p.nama, p.warna, { compact: true })}</div>
              <div>
                <strong>${esc(p.nama)}</strong>
                <div style="font-size:11.5px; color:var(--muted);">${esc(p.id)}</div>
              </div>
            </div>
          </td>
          <td><span class="pill-badge badge-white">${esc(p.kategori)}</span></td>
          <td><strong>${rupiah(p.harga)}</strong></td>
          <td><span class="stock-pill ${p.stok <= 5 ? 'low' : ''}">${p.stok}</span></td>
          <td>${esc(p.warna)}</td>
          <td class="text-right">
            <button type="button" class="btn btn-lav btn-sm magnetic-btn" data-edit-prod="${esc(p.id)}">Edit</button>
            <button type="button" class="btn btn-danger btn-sm magnetic-btn" data-del-prod="${esc(p.id)}">Hapus</button>
          </td>
        </tr>
      `
      )
      .join('');

    $$('[data-edit-prod]', tbody).forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = state.products.find((x) => x.id === btn.dataset.editProd);
        if (prod) openProductEditorModal(prod);
      });
    });

    $$('[data-del-prod]', tbody).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const prod = state.products.find((x) => x.id === btn.dataset.delProd);
        if (!prod || !confirm(`Hapus produk "${prod.nama}" dari katalog?`)) return;
        try {
          await api(`/api/admin/products/${encodeURIComponent(prod.id)}`, { method: 'DELETE' });
          await refreshAllData();
          sfx.pop();
          toast('Produk berhasil dihapus.');
          renderAdminProducts();
        } catch (err) {
          sfx.error();
          toast(err.message, true);
        }
      });
    });
  }

  function openProductEditorModal(existing = null) {
    const init = existing || {
      id: '',
      nama: '',
      kategori: 'Blind Box',
      harga: 99000,
      stok: 10,
      deskripsi: '',
      warna: 'pink',
    };

    openModal(`
      <span class="pill-badge badge-pink">${existing ? 'EDIT COLLECTIBLE' : 'NEW COLLECTIBLE'}</span>
      <h2 class="panel-heading" style="margin-top:8px; margin-bottom:14px;">${existing ? 'Edit Produk' : 'Tambah Produk Imut'}</h2>
      <form id="admin-prod-form" class="admin-form-grid">
        <div class="live-preview-box">
          <div id="editor-mascot-preview"></div>
          <p style="font-size:12px; color:var(--muted); margin-top:8px;">Preview maskot otomatis berubah sesuai nama & warna ✨</p>
        </div>
        <div class="cute-form">
          <div class="field-group">
            <label>Nama Produk</label>
            <input id="ed-nama" type="text" value="${esc(init.nama)}" placeholder="contoh: Mochi Bunny Plush" required>
          </div>
          <div class="field-group">
            <label>Kategori</label>
            <select id="ed-kat">
              ${['Blind Box', 'Plushie', 'Figures', 'Accessories']
                .map((c) => `<option value="${c}" ${init.kategori === c ? 'selected' : ''}>${c}</option>`)
                .join('')}
            </select>
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px;">
            <div class="field-group">
              <label>Harga (Rp)</label>
              <input id="ed-harga" type="number" min="1" value="${init.harga}" required>
            </div>
            <div class="field-group">
              <label>Stok</label>
              <input id="ed-stok" type="number" min="0" value="${init.stok}" required>
            </div>
          </div>
          <div class="field-group">
            <label>Tema Warna Pastel</label>
            <select id="ed-warna">
              ${['pink', 'rose', 'lavender', 'blue', 'yellow', 'mint', 'green']
                .map((w) => `<option value="${w}" ${init.warna === w ? 'selected' : ''}>${w}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field-group">
            <label>Deskripsi</label>
            <input id="ed-desc" type="text" value="${esc(init.deskripsi)}" placeholder="Cerita singkat produk..." required>
          </div>
          <button type="submit" class="btn btn-pink btn-lg magnetic-btn">Simpan Produk ✦</button>
        </div>
      </form>
    `);

    const updatePreview = () => {
      const n = $('#ed-nama').value || 'Bunny';
      const w = $('#ed-warna').value || 'pink';
      $('#editor-mascot-preview').innerHTML = window.PoppinMascots.renderMascotSVG(n, w);
    };
    updatePreview();
    $('#ed-nama').addEventListener('input', updatePreview);
    $('#ed-warna').addEventListener('change', updatePreview);

    $('#admin-prod-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        await api('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify({
            id: init.id,
            nama: $('#ed-nama').value,
            kategori: $('#ed-kat').value,
            harga: $('#ed-harga').value,
            stok: $('#ed-stok').value,
            deskripsi: $('#ed-desc').value,
            warna: $('#ed-warna').value,
          }),
        });
        await refreshAllData();
        closeModal();
        sfx.celebrate();
        toast('Produk berhasil disimpan! ✨');
        if (state.activeTab === 'admin-products') renderAdminProducts();
        else switchTab('admin-products');
      } catch (err) {
        sfx.error();
        toast(err.message, true);
      }
    });
  }

  function renderAdminOrders() {
    const container = $('#admin-orders-list');
    let list = [...state.orders].reverse();
    if (state.adminOrderFilter === 'pending') list = list.filter((o) => !o.selesai);
    else if (state.adminOrderFilter === 'done') list = list.filter((o) => o.selesai);

    if (!list.length) {
      container.innerHTML = `
        <div class="glass-card empty-state">
          <h3>Belum ada transaksi pada filter ini 🌸</h3>
          <p>Semua pesanan pelanggan akan muncul otomatis di sini.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = list.map((o) => orderCardHtml(o, true)).join('');
    bindOrderCardActions(container);
  }

  // ==================== MODALS & LOVE NOTE EASTER EGG ====================
  function openModal(html) {
    $('#modal-content').innerHTML = html;
    $('#modal-backdrop').classList.remove('hidden');
    bindInteractiveEffects($('#modal-box'));
  }

  function closeModal() {
    $('#modal-backdrop').classList.add('hidden');
    $('#modal-content').innerHTML = '';
  }

  function openLoveNote() {
    sfx.heart();
    spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 28, true);
    openModal(`
      <div class="love-note-card">
        <div class="love-heart-big">💖</div>
        <h2 class="panel-heading" style="margin-top:8px;">Made with Extra Love</h2>
        <p style="font-size:15px; line-height:1.7; color:#5D4764; max-width:420px; margin:10px auto 18px;">
          “Hal-hal kecil yang imut selalu punya cara ajaib untuk membuat hari terasa lebih hangat.
          Semoga setiap klik, kilau bintang, dan senyum maskot di sini bikin hatimu ikut berbunga-bunga.”
        </p>
        <span class="pill-badge badge-pink">✦ POPPIN' LITTLE JOY NOTE ✦</span>
      </div>
    `);
  }

  // ==================== EVENT LISTENERS ====================
  function bindGlobalEvents() {
    $('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/login', {
          method: 'POST',
          body: JSON.stringify({
            username: $('#login-username').value,
            password: $('#login-password').value,
          }),
        });
        state.user = res.user;
        $('#toast-container').innerHTML = '';
        sfx.celebrate();
        spawnParticles(window.innerWidth / 2, window.innerHeight / 2, 28, true);
        await enterShell();
        toast(`Selamat datang, ${state.user.nama}! ✨`);
      } catch (err) {
        sfx.error();
        toast(err.message, true);
      }
    });

    $('#logout-btn').addEventListener('click', async () => {
      await api('/api/logout', { method: 'POST' });
      state.user = null;
      $('#login-form').reset();
      sfx.pop();
      showView('login');
    });

    $('#nav-home-btn').addEventListener('click', () => {
      sfx.pop();
      switchTab(state.user?.isAdmin ? 'admin-overview' : 'catalog');
    });

    $('#toggle-magic-btn').addEventListener('click', (e) => {
      state.magicEnabled = !state.magicEnabled;
      document.body.classList.toggle('magic-cursor-on', state.magicEnabled);
      e.currentTarget.classList.toggle('active', state.magicEnabled);
      sfx.pop();
      toast(state.magicEnabled ? '✨ Magic Mouse ON' : 'Magic Mouse OFF');
    });

    $('#toggle-sfx-btn').addEventListener('click', (e) => {
      state.sfxEnabled = !state.sfxEnabled;
      e.currentTarget.classList.toggle('active', state.sfxEnabled);
      if (state.sfxEnabled) sfx.pop();
      toast(state.sfxEnabled ? '🔊 Cute SFX ON' : '🔇 Cute SFX Muted');
    });

    $$('.secret-heart-btn').forEach((btn) => btn.addEventListener('click', openLoveNote));

    $('#bag-open-btn').addEventListener('click', openBagDrawer);
    $('#bag-close-btn').addEventListener('click', closeBagDrawer);
    $('#drawer-backdrop').addEventListener('click', closeBagDrawer);
    $('#bag-checkout-btn').addEventListener('click', openCheckoutModal);

    $('#modal-close-btn').addEventListener('click', closeModal);
    $('#modal-backdrop').addEventListener('click', (e) => {
      if (e.target === $('#modal-backdrop')) closeModal();
    });

    $('#hero-explore-btn').addEventListener('click', () => {
      sfx.pop();
      $('#catalog-toolbar').scrollIntoView({ behavior: 'smooth' });
    });

    $('#mystery-shake-btn').addEventListener('click', triggerMysteryBox);
    $('#mystery-box-widget').addEventListener('click', triggerMysteryBox);

    $('#catalog-search').addEventListener('input', (e) => {
      state.query = e.target.value;
      renderCatalog();
    });

    $$('#category-pills .cat-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        sfx.pop();
        state.category = pill.dataset.cat;
        $$('#category-pills .cat-pill').forEach((p) => p.classList.toggle('active', p === pill));
        renderCatalog();
      });
    });

    $('#wishlist-filter-btn').addEventListener('click', () => {
      sfx.heart();
      state.onlyWishlist = !state.onlyWishlist;
      renderCatalog();
    });

    $('#catalog-sort').addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });

    $('#orders-back-shop-btn').addEventListener('click', () => switchTab('catalog'));

    $('#admin-quick-add').addEventListener('click', () => openProductEditorModal(null));
    $('#admin-add-product-btn').addEventListener('click', () => openProductEditorModal(null));
    $('#admin-quick-products').addEventListener('click', () => switchTab('admin-products'));
    $('#admin-quick-orders').addEventListener('click', () => switchTab('admin-orders'));

    $$('#admin-order-filters .cat-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        sfx.pop();
        state.adminOrderFilter = pill.dataset.filter;
        $$('#admin-order-filters .cat-pill').forEach((p) => p.classList.toggle('active', p === pill));
        renderAdminOrders();
      });
    });
  }

  // ==================== BOOTSTRAP ====================
  document.addEventListener('DOMContentLoaded', () => {
    initLoginPlayground();
    bindGlobalEvents();
    loadSession().catch((err) => toast('Gagal terhubung ke server: ' + err.message, true));
  });
})();
