import './style.css';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const app = document.getElementById('app');

const state = {
  csrfToken: '',
  bootstrap: null,
  dashboard: null,
  salonDetails: new Map(),
  masterDetails: new Map(),
  message: null,
};

const PLACEHOLDER_SALON = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 420'><rect width='600' height='420' fill='%23f8c8dc'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' fill='%23ffffff' font-size='34' font-family='Arial'>Chiroy</text></svg>";
const PLACEHOLDER_MASTER = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 420'><rect width='600' height='420' fill='%23ffe6ef'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' fill='%23cf4f82' font-size='34' font-family='Arial'>Master</text></svg>";

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatMoney(value) {
  const amount = Number(value || 0);
  return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDateTime(value) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function pathToUrl(pathname) {
  return `${API_BASE}${pathname}`;
}

function getCookie(name) {
  const match = document.cookie.split('; ').find((part) => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : '';
}

async function ensureCsrf() {
  if (state.csrfToken) {
    return state.csrfToken;
  }
  await fetch(pathToUrl('/api/csrf/'), { credentials: 'include' });
  state.csrfToken = getCookie('csrftoken');
  return state.csrfToken;
}

async function api(pathname, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  const init = {
    method,
    credentials: 'include',
    headers,
  };

  if (options.body instanceof FormData) {
    init.body = options.body;
  } else if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json');
    init.body = JSON.stringify(options.body);
  }

  if (method !== 'GET' && method !== 'HEAD') {
    const token = await ensureCsrf();
    if (token) {
      headers.set('X-CSRFToken', token);
    }
  }

  const response = await fetch(pathToUrl(pathname), init);
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.detail || 'Request failed');
  }
  return data;
}

async function loadBootstrap() {
  if (!state.bootstrap) {
    state.bootstrap = await api('/api/bootstrap/');
  }
  return state.bootstrap;
}

async function loadDashboard() {
  if (!state.dashboard) {
    state.dashboard = await api('/api/dashboard/');
  }
  return state.dashboard;
}

async function loadSalonDetail(id) {
  if (!state.salonDetails.has(id)) {
    state.salonDetails.set(id, await api(`/api/salons/${id}/`));
  }
  return state.salonDetails.get(id);
}

async function loadMasterDetail(id) {
  if (!state.masterDetails.has(id)) {
    state.masterDetails.set(id, await api(`/api/masters/${id}/`));
  }
  return state.masterDetails.get(id);
}

function invalidatePrivateData() {
  state.bootstrap = null;
  state.dashboard = null;
  state.salonDetails.clear();
  state.masterDetails.clear();
}

function showMessage(text, tone = 'info') {
  state.message = { text, tone };
  render();
  window.clearTimeout(showMessage.timer);
  showMessage.timer = window.setTimeout(() => {
    if (state.message?.text === text) {
      state.message = null;
      render();
    }
  }, 3200);
}

function navigate(url) {
  history.pushState({}, '', url);
  render();
}

function currentRoute() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(window.location.search);
  const segments = pathname.split('/').filter(Boolean);

  if (pathname === '/') return { name: 'home', query };
  if (pathname === '/salons') return { name: 'salons', query };
  if (segments[0] === 'salons' && segments[1]) return { name: 'salon-detail', id: segments[1], query };
  if (pathname === '/masters') return { name: 'masters', query };
  if (segments[0] === 'masters' && segments[1]) return { name: 'master-detail', id: segments[1], query };
  if (segments[0] === 'book' && segments[1]) return { name: 'book', id: segments[1], query };
  if (segments[0] === 'review' && segments[1]) return { name: 'review', id: segments[1], query };
  if (pathname === '/dashboard') return { name: 'dashboard', query };
  if (pathname === '/login') return { name: 'login', query };
  if (pathname === '/register') return { name: 'register', query };
  return { name: 'home', query };
}

function layout(content, route) {
  const bootstrap = state.bootstrap;
  const user = bootstrap?.user;
  const authenticated = Boolean(user?.is_authenticated);

  return `
    <header class="site-header">
      <div class="container nav">
        <a class="brand" href="/" data-nav>
          <span class="brand-mark">✿</span>
          <span>Chiroy.uz</span>
        </a>
        <button class="nav-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="site-navigation">
          <span></span>
          <span></span>
          <span></span>
        </button>
        <nav class="nav-links" id="site-navigation">
          <a href="/" data-nav class="${route.name === 'home' ? 'active' : ''}">Home</a>
          <a href="/salons" data-nav class="${route.name === 'salons' || route.name === 'salon-detail' ? 'active' : ''}">Salons</a>
          <a href="/masters" data-nav class="${route.name === 'masters' || route.name === 'master-detail' ? 'active' : ''}">Masters</a>
          ${authenticated ? `
            <a href="/dashboard" data-nav class="${route.name === 'dashboard' ? 'active' : ''}">Dashboard</a>
            <button type="button" data-action="logout">Logout</button>
          ` : `
            <a href="/login" data-nav class="${route.name === 'login' ? 'active' : ''}">Login</a>
            <a href="/register" data-nav class="btn btn-primary" style="width:auto;">Register</a>
          `}
        </nav>
      </div>
    </header>
    <main>
      <div class="container">
        ${state.message ? `<div class="alert-stack"><div class="alert alert-${state.message.tone}">${escapeHtml(state.message.text)}</div></div>` : ''}
        ${content}
      </div>
    </main>
    <footer class="site-footer">
      <div class="container">
        <p>Chiroy.uz - beauty salon and master booking platform.</p>
      </div>
    </footer>
  `;
}

function cardImage(item, kind) {
  const image = item?.image_url || item?.imageUrl || '';
  const alt = escapeHtml(item?.name || item?.caption || kind);
  const fallback = kind === 'salon' ? PLACEHOLDER_SALON : PLACEHOLDER_MASTER;
  return `<div class="${kind === 'salon' ? 'salon-cover' : 'master-cover'}"><img src="${escapeHtml(image || fallback)}" alt="${alt}"></div>`;
}

function photoImage(photo, altText) {
  return `<div class="photo-frame"><img src="${escapeHtml(photo.image_url)}" alt="${escapeHtml(altText || photo.caption || 'Photo')}"></div>`;
}

function filterItems(items, query, fields) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  return items.filter((item) => fields.some((field) => String(item?.[field] ?? '').toLowerCase().includes(needle)));
}

function groupPhotos(photos) {
  const map = new Map();
  for (const photo of photos || []) {
    const key = `${photo.target_type}:${photo.target_id}`;
    if (!map.has(key)) {
      map.set(key, photo);
    }
  }
  return map;
}

function buildSalonStats(bootstrap) {
  const serviceCounts = new Map();
  const masterCounts = new Map();

  for (const service of bootstrap.services || []) {
    const key = String(service.salon);
    serviceCounts.set(key, (serviceCounts.get(key) || 0) + 1);
  }

  for (const master of bootstrap.masters || []) {
    const key = String(master.salon);
    masterCounts.set(key, (masterCounts.get(key) || 0) + 1);
  }

  return { serviceCounts, masterCounts };
}

function topPhoto(map, type, id) {
  return map.get(`${type}:${id}`);
}

function salonCard(salon, photoMap, stats) {
  const photo = topPhoto(photoMap, 'salon', salon.id);
  return `
    <article class="salon-card">
      ${photo ? cardImage(photo, 'salon') : cardImage({ image_url: PLACEHOLDER_SALON, name: salon.name }, 'salon')}
      <span class="chip">${stats.serviceCounts.get(String(salon.id)) || 0} services</span>
      <span class="chip">${stats.masterCounts.get(String(salon.id)) || 0} masters</span>
      <h3 style="margin-top: 12px;">${escapeHtml(salon.name)}</h3>
      <p>${escapeHtml(salon.address)}</p>
      <p>${escapeHtml((salon.description || '').slice(0, 110))}${salon.description && salon.description.length > 110 ? '...' : ''}</p>
      <div class="button-row">
        <a class="btn btn-primary" href="/salons/${salon.id}" data-nav>Open salon</a>
      </div>
    </article>
  `;
}

function masterCard(master, photoMap) {
  const photo = topPhoto(photoMap, 'master_work', master.id);
  return `
    <article class="master-card">
      ${photo ? cardImage(photo, 'master') : cardImage({ image_url: PLACEHOLDER_MASTER, name: master.name }, 'master')}
      <div class="badge-row">
        <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
        <span class="chip">${escapeHtml(master.salon_name || '')}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(master.name)}</h3>
      <p>${escapeHtml(master.specialty || '')}</p>
      <div class="button-row">
        <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>View profile</a>
        <a class="btn btn-primary" href="/book/${master.id}" data-nav>Book now</a>
      </div>
    </article>
  `;
}

function statCard(value, label) {
  return `<div class="stat-card"><div class="stats-number">${escapeHtml(value)}</div><div class="muted">${escapeHtml(label)}</div></div>`;
}

function homePage(route, bootstrap) {
  const query = route.query.get('q') || '';
  const serviceFilter = route.query.get('service') || '';
  const photoMap = groupPhotos(bootstrap.photos || []);
  const salonStats = buildSalonStats(bootstrap);
  const salons = filterItems(bootstrap.salons || [], query, ['name', 'address', 'description']).filter((salon) => {
    if (!serviceFilter) return true;
    return (bootstrap.services || []).some(
      (service) => String(service.salon) === String(salon.id) && String(service.name || '').toLowerCase().includes(serviceFilter.toLowerCase()),
    );
  });
  const masters = filterItems(bootstrap.featuredMasters || [], query, ['name', 'specialty', 'salon_name']);
  const availableServices = bootstrap.availableServices || [];

  return `
    <section class="hero">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Beauty booking made simple</span>
          <h1>Find your favorite salon and book the perfect master in one place.</h1>
          <p>Browse salons, explore masters, compare services, and book appointments with a soft, elegant interface designed to match the existing project.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/salons" data-nav>Explore salons</a>
            <a class="btn btn-secondary" href="/masters" data-nav>Meet the masters</a>
          </div>
        </div>
        <div class="hero-panel">
          <h3>Quick stats</h3>
          <div class="grid stats" style="margin-top: 16px;">
            ${statCard(bootstrap.salonsCount || 0, 'Salons listed')}
            ${statCard(bootstrap.featuredMasters?.length || 0, 'Top masters')}
            ${statCard(availableServices.length, 'Services')}
          </div>
        </div>
      </div>

      <div class="card search-card">
        <form method="get" class="search-grid" data-search-form="home">
          <input type="text" name="q" value="${escapeHtml(query)}" placeholder="Search salons, masters, or services">
          <select name="service">
            <option value="">Filter by service name</option>
            ${availableServices.map((service) => `<option value="${escapeHtml(service)}" ${serviceFilter === service ? 'selected' : ''}>${escapeHtml(service)}</option>`).join('')}
          </select>
          <button class="btn btn-primary" type="submit">Search</button>
        </form>
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <h2>Salons</h2>
          <p>Browse the most beautiful spaces in the city.</p>
        </div>
        <a class="btn btn-soft" href="/salons" data-nav>View all salons</a>
      </div>
      <div class="grid salons">
        ${salons.length ? salons.map((salon) => salonCard(salon, photoMap, salonStats)).join('') : '<div class="info-card">No salons found.</div>'}
      </div>
    </section>

    <section class="section">
      <div class="section-head">
        <div>
          <h2>Featured masters</h2>
          <p>Top-rated professionals with polished portfolios.</p>
        </div>
      </div>
      <div class="grid masters">
        ${masters.length ? masters.map((master) => masterCard(master, photoMap)).join('') : '<div class="info-card">No masters yet.</div>'}
      </div>
    </section>
  `;
}

function listPage(title, subtitle, items, emptyText, renderItem, searchValue) {
  return `
    <section class="section">
      <div class="section-head">
        <div>
          <span class="eyebrow">${escapeHtml(title)}</span>
          <h2>${escapeHtml(subtitle)}</h2>
        </div>
        <form method="get" class="toolbar" style="width:min(100%, 520px);" data-search-form="list">
          <input type="text" name="q" value="${escapeHtml(searchValue)}" placeholder="Search by name, address, or specialty">
          <button class="btn btn-primary" type="submit">Search</button>
        </form>
      </div>
      <div class="grid ${title === 'Salons' ? 'salons' : 'masters'}">
        ${items.length ? items.map(renderItem).join('') : `<div class="info-card">${escapeHtml(emptyText)}</div>`}
      </div>
    </section>
  `;
}

function salonDetailPage(detail) {
  const salon = detail.salon;
  return `
    <section class="section">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Salon detail</span>
          <h1>${escapeHtml(salon.name)}</h1>
          <p>${escapeHtml(salon.address)}</p>
          <p>${escapeHtml(salon.description)}</p>
          <div class="button-row">
            <a class="btn btn-primary" href="/masters" data-nav>Browse masters</a>
          </div>
        </div>
        <div class="hero-panel">
          <div class="salon-cover" style="margin-bottom: 18px;">
            ${detail.photos?.[0] ? `<img src="${escapeHtml(detail.photos[0].image_url)}" alt="${escapeHtml(salon.name)}">` : `<img src="${PLACEHOLDER_SALON}" alt="${escapeHtml(salon.name)}">`}
          </div>
          <h3>Services</h3>
          <div class="stack" style="margin-top: 16px;">
            ${detail.services.length ? detail.services.map((service) => `
              <div class="info-card">
                <strong>${escapeHtml(service.name)}</strong>
                <div class="muted">${escapeHtml(service.duration_minutes)} min</div>
                <div class="chip" style="margin-top: 10px;">$${escapeHtml(formatMoney(service.price))}</div>
              </div>
            `).join('') : '<div class="info-card">No services listed for this salon.</div>'}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Masters in this salon</h2></div>
      <div class="grid masters">
        ${detail.masters.length ? detail.masters.map((master) => `
          <article class="master-card">
            <div class="badge-row">
              <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
              <span class="chip">${escapeHtml(master.specialty)}</span>
            </div>
            <h3 style="margin-top: 12px;">${escapeHtml(master.name)}</h3>
            <p>${escapeHtml((master.bio || '').slice(0, 150))}</p>
            <div class="button-row">
              <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>Profile</a>
              <a class="btn btn-primary" href="/book/${master.id}" data-nav>Book</a>
            </div>
          </article>
        `).join('') : '<div class="info-card">No masters assigned to this salon yet.</div>'}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Salon photos</h2></div>
      <div class="grid photos">
        ${detail.photos.length ? detail.photos.map((photo) => `
          <article class="photo-card">
            ${photoImage(photo, photo.caption || salon.name)}
            ${photo.caption ? `<p>${escapeHtml(photo.caption)}</p>` : ''}
          </article>
        `).join('') : '<div class="info-card">No salon photos uploaded yet.</div>'}
      </div>
    </section>
  `;
}

function masterDetailPage(detail) {
  const master = detail.master;
  return `
    <section class="section">
      <div class="hero-grid">
        <div class="hero-copy">
          <span class="eyebrow">Master profile</span>
          <h1>${escapeHtml(master.name)}</h1>
          <p>${escapeHtml(master.specialty)}</p>
          <p>${escapeHtml(master.bio)}</p>
          <div class="badge-row">
            <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
            <span class="chip">${escapeHtml(master.salon_name || '')}</span>
            <span class="chip">${escapeHtml(detail.reviews.length)} reviews</span>
          </div>
          <div class="button-row" style="margin-top: 18px;">
            <a class="btn btn-primary" href="/book/${master.id}" data-nav>Book this master</a>
            <a class="btn btn-secondary" href="/salons/${master.salon}" data-nav>View salon</a>
          </div>
        </div>
        <div class="hero-panel">
          <div class="master-cover" style="margin-bottom: 18px;">
            ${detail.photos?.[0] ? `<img src="${escapeHtml(detail.photos[0].image_url)}" alt="${escapeHtml(master.name)}">` : `<img src="${PLACEHOLDER_MASTER}" alt="${escapeHtml(master.name)}">`}
          </div>
          <h3>Services offered</h3>
          <div class="stack" style="margin-top: 16px;">
            ${detail.services.length ? detail.services.map((service) => `
              <div class="info-card">
                <strong>${escapeHtml(service.name)}</strong>
                <div class="muted">${escapeHtml(service.duration_minutes)} min</div>
                <div class="chip" style="margin-top: 10px;">$${escapeHtml(formatMoney(service.price))}</div>
              </div>
            `).join('') : '<div class="info-card">No services found.</div>'}
          </div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Portfolio</h2></div>
      <div class="grid photos">
        ${detail.photos.length ? detail.photos.map((photo) => `
          <article class="photo-card">
            ${photoImage(photo, photo.caption || master.name)}
            ${photo.caption ? `<p>${escapeHtml(photo.caption)}</p>` : ''}
          </article>
        `).join('') : '<div class="info-card">No portfolio photos uploaded yet.</div>'}
      </div>
    </section>

    <section class="section">
      <div class="section-head"><h2>Reviews</h2></div>
      <div class="stack">
        ${detail.reviews.length ? detail.reviews.map((review) => `
          <article class="review-card">
            <div class="badge-row">
              <span class="rating-pill">★ ${escapeHtml(review.rating)}</span>
              <span class="chip">${escapeHtml(review.client_name)}</span>
            </div>
            <p style="margin-top: 12px;">${escapeHtml(review.comment)}</p>
          </article>
        `).join('') : '<div class="info-card">No reviews yet.</div>'}
      </div>
    </section>
  `;
}

function dashboardPage(data) {
  const role = data.role;
  let roleSection = '';
  if (role === 'master') {
    roleSection = `
      <section class="section">
        <div class="section-head"><h2>Master dashboard</h2></div>
        ${data.masterProfile ? `
          <div class="info-card" style="margin-bottom: 18px;">
            <strong>${escapeHtml(data.masterProfile.name)}</strong>
            <div class="muted">${escapeHtml(data.masterProfile.salon_name)} - ${escapeHtml(data.masterProfile.specialty)}</div>
            <div class="rating-pill" style="margin-top: 10px;">★ ${escapeHtml(data.masterProfile.rating_avg ?? '0.00')}</div>
          </div>
          <div class="section-head"><h3>Pending bookings</h3></div>
          <div class="grid bookings">
            ${data.pendingBookings.length ? data.pendingBookings.map((booking) => bookingCardWithActions(booking, true)).join('') : '<div class="info-card">No pending bookings.</div>'}
          </div>
          <div class="section-head" style="margin-top: 24px;"><h3>Accepted and completed bookings</h3></div>
          <div class="grid bookings">
            ${data.confirmedBookings.length ? data.confirmedBookings.map((booking) => bookingCardWithActions(booking, false)).join('') : '<div class="info-card">No accepted or completed bookings.</div>'}
          </div>
        ` : '<div class="info-card">Your master profile is not assigned yet. Ask an admin to attach your account to a salon and specialty.</div>'}
      </section>
    `;
  } else if (role === 'salon_owner') {
    roleSection = `
      <section class="section">
        <div class="section-head">
          <div>
            <h2>Salon owner dashboard</h2>
            <p>Everything below is limited to your own salon only.</p>
          </div>
        </div>
        ${data.ownedSalon ? `
          <div class="info-card" style="margin-bottom: 18px;">
            <strong>${escapeHtml(data.ownedSalon.name)}</strong>
            <div class="muted">${escapeHtml(data.ownedSalon.address)}</div>
            <p style="margin-top: 8px;">${escapeHtml(data.ownedSalon.description)}</p>
          </div>

          <div class="section-head"><h3>Salon photos</h3></div>
          <div class="grid photos">
            ${data.ownedPhotos.length ? data.ownedPhotos.map((photo) => `<article class="photo-card">${photoImage(photo, photo.caption || data.ownedSalon.name)}</article>`).join('') : '<div class="info-card">No salon photos yet.</div>'}
          </div>

          <div class="section-head" style="margin-top: 24px;"><h3>Services</h3></div>
          <div class="grid bookings">
            ${data.ownedServices.length ? data.ownedServices.map((service) => `
              <article class="booking-card">
                <h3>${escapeHtml(service.name)}</h3>
                <p>${escapeHtml(service.duration_minutes)} min</p>
                <span class="chip">$${escapeHtml(formatMoney(service.price))}</span>
              </article>
            `).join('') : '<div class="info-card">No services added yet.</div>'}
          </div>

          <div class="section-head" style="margin-top: 24px;"><h3>Masters</h3></div>
          <div class="grid masters">
            ${data.ownedMasters.length ? data.ownedMasters.map((master) => `
              <article class="master-card">
                <div class="badge-row">
                  <span class="rating-pill">★ ${escapeHtml(master.rating_avg ?? '0.00')}</span>
                  <span class="chip">${escapeHtml(master.specialty)}</span>
                </div>
                <h3 style="margin-top: 12px;">${escapeHtml(master.name)}</h3>
                <p>${escapeHtml((master.bio || '').slice(0, 140))}</p>
              </article>
            `).join('') : '<div class="info-card">No masters assigned yet.</div>'}
          </div>

          <div class="section-head" style="margin-top: 24px;"><h3>Bookings for your salon</h3></div>
          <div class="grid bookings">
            ${data.ownedBookings.length ? data.ownedBookings.map((booking) => bookingCardSimple(booking)).join('') : '<div class="info-card">No bookings found for your salon.</div>'}
          </div>
        ` : '<div class="info-card">No salon is attached to your account yet.</div>'}
      </section>
    `;
  } else if (role === 'client') {
    roleSection = `
      <section class="section">
        <div class="section-head"><h2>My bookings</h2></div>
        <div class="grid bookings">
          ${data.clientBookings.length ? data.clientBookings.map((booking) => bookingCardClient(booking)).join('') : '<div class="info-card">You have no bookings yet.</div>'}
        </div>
      </section>
    `;
  } else {
    roleSection = `
      <section class="section">
        <div class="section-head"><h2>Admin overview</h2></div>
        <div class="info-card" style="margin-bottom: 18px;">
          <strong>Admin features</strong>
          <p style="margin: 8px 0 0;">Manage salons, masters, services, bookings, reviews, and photos. You can also open the Django admin panel for full control.</p>
          <div class="button-row" style="margin-top: 14px;">
            <a class="btn btn-primary" href="/admin/" target="_blank" rel="noreferrer">Open Django admin</a>
          </div>
        </div>
        <div class="grid bookings">
          ${data.latestBookings.length ? data.latestBookings.map((booking) => bookingCardSimple(booking)).join('') : '<div class="info-card">No bookings yet.</div>'}
        </div>
        <div class="section-head" style="margin-top: 24px;"><h3>Latest reviews</h3></div>
        <div class="stack">
          ${data.latestReviews.length ? data.latestReviews.map((review) => `
            <article class="review-card">
              <div class="badge-row">
                <span class="rating-pill">★ ${escapeHtml(review.rating)}</span>
                <span class="chip">${escapeHtml(review.client_name)}</span>
              </div>
              <p style="margin-top: 12px;">${escapeHtml(review.comment)}</p>
            </article>
          `).join('') : '<div class="info-card">No reviews yet.</div>'}
        </div>
      </section>
    `;
  }

  return `
    <section class="section">
      <div class="section-head">
        <div>
          <span class="eyebrow">Dashboard</span>
          <h2>${escapeHtml(data.user?.name || 'Welcome back')}, welcome back</h2>
          <p>Your role is <strong>${escapeHtml(role)}</strong>.</p>
        </div>
      </div>
      <div class="grid stats">
        ${statCard(data.salonsCount || 0, 'Salons')}
        ${statCard(data.mastersCount || 0, 'Masters')}
        ${statCard(data.servicesCount || 0, 'Services')}
        ${statCard(data.bookingsCount || 0, 'Bookings')}
      </div>
    </section>
    ${roleSection}
  `;
}

function bookingCardSimple(booking) {
  return `
    <article class="booking-card">
      <div class="badge-row">
        <span class="status ${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        <span class="chip">${escapeHtml(booking.service_name)}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(booking.client_name)}</h3>
      <p>${escapeHtml(booking.master_name)} - ${escapeHtml(formatDateTime(booking.booking_time))}</p>
    </article>
  `;
}

function bookingCardWithActions(booking, allowReject) {
  const buttons = booking.status === 'pending'
    ? `
      <div class="button-row">
        <button class="btn btn-primary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="accept">Accept</button>
        ${allowReject ? `<button class="btn btn-secondary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="reject">Reject</button>` : ''}
      </div>
    `
    : booking.status === 'accepted'
      ? `<button class="btn btn-primary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="complete">Mark completed</button>`
      : '<span class="chip" style="margin-top: 12px;">Completed</span>';

  return `
    <article class="booking-card">
      <div class="badge-row">
        <span class="status ${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        <span class="chip">${escapeHtml(booking.service_name)}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(booking.client_name)}</h3>
      <p>${escapeHtml(formatDateTime(booking.booking_time))}</p>
      ${buttons}
    </article>
  `;
}

function bookingCardClient(booking) {
  return `
    <article class="booking-card">
      <div class="badge-row">
        <span class="status ${escapeHtml(booking.status)}">${escapeHtml(booking.status)}</span>
        <span class="chip">${escapeHtml(booking.service_name)}</span>
      </div>
      <h3 style="margin-top: 12px;">${escapeHtml(booking.master_name)}</h3>
      <p>${escapeHtml(booking.master_salon_name || '')}</p>
      <p>${escapeHtml(formatDateTime(booking.booking_time))}</p>
      ${booking.status === 'completed' && !booking.review ? `<button class="btn btn-primary" type="button" data-nav-target="/review/${booking.id}">Leave review</button>` : booking.review ? '<span class="chip">Review submitted</span>' : ''}
    </article>
  `;
}

function bookingFormPage(master, detail) {
  const services = detail.services || [];
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Book appointment</span>
        <h2 style="margin-top: 12px;">Book with ${escapeHtml(master.name)}</h2>
        <p>${escapeHtml(master.salon_name)} - ${escapeHtml(master.specialty)}</p>
        <form method="post" class="stack" style="margin-top: 20px;" data-form="booking">
          <input type="hidden" name="master_id" value="${escapeHtml(master.id)}">
          <div class="form-grid">
            <div class="field-group full">
              <label for="booking-service">Service</label>
              <select id="booking-service" name="service" required>
                <option value="">Choose a service</option>
                ${services.map((service) => `<option value="${escapeHtml(service.id)}">${escapeHtml(service.name)} - $${escapeHtml(formatMoney(service.price))}</option>`).join('')}
              </select>
            </div>
            <div class="field-group full">
              <label for="booking-time">Booking time</label>
              <input id="booking-time" name="booking_time" type="datetime-local" required>
            </div>
            <div class="field-group full">
              <label for="booking-notes">Notes</label>
              <textarea id="booking-notes" name="notes" rows="4" placeholder="Optional notes for the master"></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Confirm booking</button>
            <a class="btn btn-secondary" href="/masters/${master.id}" data-nav>Back to profile</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function reviewFormPage(booking) {
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Share feedback</span>
        <h2 style="margin-top: 12px;">Review your booking</h2>
        <p>${escapeHtml(booking.master_name)} - ${escapeHtml(booking.service_name)}</p>
        <form method="post" class="stack" style="margin-top: 20px;" data-form="review">
          <input type="hidden" name="booking_id" value="${escapeHtml(booking.id)}">
          <div class="form-grid">
            <div class="field-group full">
              <label for="review-rating">Rating</label>
              <select id="review-rating" name="rating" required>
                <option value="">Choose rating</option>
                ${[5, 4, 3, 2, 1].map((value) => `<option value="${value}">${value}</option>`).join('')}
              </select>
            </div>
            <div class="field-group full">
              <label for="review-comment">Comment</label>
              <textarea id="review-comment" name="comment" rows="4" placeholder="Share your experience" required></textarea>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Submit review</button>
            <a class="btn btn-secondary" href="/dashboard" data-nav>Back to dashboard</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function loginPage() {
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Welcome back</span>
        <h2 style="margin-top: 12px;">Login</h2>
        <form method="post" class="stack" style="margin-top: 20px;" data-form="login">
          <div class="form-grid">
            <div class="field-group full">
              <label for="login-email">Email</label>
              <input id="login-email" name="email" type="email" placeholder="Email address" required>
            </div>
            <div class="field-group full">
              <label for="login-password">Password</label>
              <input id="login-password" name="password" type="password" placeholder="Password" required>
            </div>
          </div>
          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Login</button>
            <a class="btn btn-secondary" href="/register" data-nav>Create account</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function registerPage() {
  return `
    <section class="section">
      <div class="form-card">
        <span class="eyebrow">Join Chiroy.uz</span>
        <h2 style="margin-top: 12px;">Create your account</h2>
        <form method="post" enctype="multipart/form-data" class="stack" style="margin-top: 20px;" data-form="register">
          <div class="form-grid">
            <div class="field-group">
              <label for="register-name">Name</label>
              <input id="register-name" name="name" type="text" placeholder="Full name" required>
            </div>
            <div class="field-group">
              <label for="register-email">Email</label>
              <input id="register-email" name="email" type="email" placeholder="Email address" required>
            </div>
            <div class="field-group full">
              <label for="register-role">Account type</label>
              <select id="register-role" name="role" required>
                <option value="client">Client</option>
                <option value="master">Master</option>
                <option value="salon_owner">Salon owner</option>
              </select>
            </div>
            <div class="field-group">
              <label for="register-password1">Password</label>
              <input id="register-password1" name="password1" type="password" placeholder="Password" required>
            </div>
            <div class="field-group">
              <label for="register-password2">Confirm password</label>
              <input id="register-password2" name="password2" type="password" placeholder="Confirm password" required>
            </div>
          </div>

          <div class="role-panel" data-role-panel="salon_owner">
            <h3 style="font-size: 1.25rem; margin-bottom: 8px;">Salon owner details</h3>
            <div class="form-grid">
              <div class="field-group">
                <label for="register-salon-name">Salon name</label>
                <input id="register-salon-name" name="salon_name" type="text" placeholder="Salon name">
              </div>
              <div class="field-group">
                <label for="register-salon-address">Address</label>
                <input id="register-salon-address" name="salon_address" type="text" placeholder="Address">
              </div>
              <div class="field-group full">
                <label for="register-salon-description">Description</label>
                <textarea id="register-salon-description" name="salon_description" rows="4" placeholder="Salon description"></textarea>
              </div>
              <div class="field-group full">
                <label for="register-salon-photos">Salon photos</label>
                <input id="register-salon-photos" name="salon_photos" type="file" multiple>
                <div class="small">Upload multiple photos for your salon.</div>
              </div>
            </div>
          </div>

          <div class="role-panel" data-role-panel="master">
            <h3 style="font-size: 1.25rem; margin-bottom: 8px;">Master profile details</h3>
            <div class="form-grid">
              <div class="field-group full">
                <label for="register-salon">Salon</label>
                <select id="register-salon" name="salon">
                  <option value="">Choose a salon</option>
                  ${(state.bootstrap?.salons || []).map((salon) => `<option value="${escapeHtml(salon.id)}">${escapeHtml(salon.name)}</option>`).join('')}
                </select>
              </div>
              <div class="field-group">
                <label for="register-specialty">Specialty</label>
                <input id="register-specialty" name="specialty" type="text" placeholder="Specialty">
              </div>
              <div class="field-group full">
                <label for="register-bio">Bio</label>
                <textarea id="register-bio" name="bio" rows="4" placeholder="Short bio"></textarea>
              </div>
              <div class="field-group full">
                <label for="register-portfolio">Portfolio photos</label>
                <input id="register-portfolio" name="portfolio_photos" type="file" multiple>
                <div class="small">Upload multiple portfolio photos.</div>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" type="submit">Register</button>
            <a class="btn btn-secondary" href="/login" data-nav>Login instead</a>
          </div>
        </form>
      </div>
    </section>
  `;
}

function bookingActionLinks(booking) {
  return `<button class="btn btn-primary" type="button" data-action="booking-status" data-booking-id="${booking.id}" data-status="complete">Mark completed</button>`;
}

function searchParamPath(route, formData) {
  const params = new URLSearchParams(window.location.search);
  const q = (formData.get('q') || '').toString().trim();
  const service = (formData.get('service') || '').toString().trim();
  if (q) params.set('q', q); else params.delete('q');
  if (service) params.set('service', service); else params.delete('service');
  const base = route.name === 'home' ? '/' : `/${route.name}`.replace('/salon-detail', '/salons').replace('/master-detail', '/masters');
  const url = `${base}${params.toString() ? `?${params.toString()}` : ''}`;
  return url;
}

async function submitForm(kind, form) {
  const formData = new FormData(form);
  if (kind === 'booking' || kind === 'review') {
    const response = await api(kind === 'booking' ? '/api/bookings/' : '/api/reviews/', { method: 'POST', body: formData });
    return response;
  }
  if (kind === 'login') {
    return api('/api/auth/login/', { method: 'POST', body: formData });
  }
  if (kind === 'register') {
    return api('/api/auth/register/', { method: 'POST', body: formData });
  }
  return null;
}

function setRegisterPanels() {
  const roleField = document.getElementById('register-role');
  if (!roleField) return;
  const panels = document.querySelectorAll('[data-role-panel]');
  const update = () => {
    panels.forEach((panel) => {
      panel.style.display = panel.getAttribute('data-role-panel') === roleField.value ? 'block' : 'none';
    });
  };
  roleField.addEventListener('change', update);
  update();
}

function wireNavigation() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-nav]');
    if (link) {
      const target = link.getAttribute('href');
      if (target && !target.startsWith('/admin/')) {
        event.preventDefault();
        navigate(target);
      }
    }

    const actionButton = event.target.closest('[data-action="booking-status"]');
    if (actionButton) {
      event.preventDefault();
      const bookingId = actionButton.getAttribute('data-booking-id');
      const status = actionButton.getAttribute('data-status');
      const formData = new FormData();
      formData.set('action', status);
      api(`/api/bookings/${bookingId}/action/`, {
        method: 'POST',
        body: formData,
      })
        .then((response) => {
          showMessage(response.detail || 'Booking updated.', 'success');
          invalidatePrivateData();
          render();
        })
        .catch((error) => showMessage(error.message, 'error'));
    }

    const reviewButton = event.target.closest('[data-nav-target]');
    if (reviewButton) {
      event.preventDefault();
      navigate(reviewButton.getAttribute('data-nav-target'));
    }
  });

  document.addEventListener('submit', async (event) => {
    const form = event.target.closest('form');
    if (!form) return;
    const kind = form.getAttribute('data-form');
    const search = form.getAttribute('data-search-form');
    if (!kind && !search) return;
    event.preventDefault();
    try {
      if (search) {
        navigate(searchParamPath(currentRoute(), new FormData(form)));
        return;
      }
      const response = await submitForm(kind, form);
      invalidatePrivateData();
      if (kind === 'login' || kind === 'register' || kind === 'booking' || kind === 'review') {
        showMessage(response.detail || 'Saved successfully.', 'success');
        navigate(kind === 'booking' || kind === 'review' ? '/dashboard' : '/dashboard');
      }
    } catch (error) {
      showMessage(error.message, 'error');
    }
  });
}

async function render() {
  const route = currentRoute();
  const bootstrap = await loadBootstrap();
  let content = '';

  if (route.name === 'home') {
    content = homePage(route, bootstrap);
  } else if (route.name === 'salons') {
    const query = route.query.get('q') || '';
    const photoMap = groupPhotos(bootstrap.photos || []);
    const salonStats = buildSalonStats(bootstrap);
    const salons = filterItems(bootstrap.salons || [], query, ['name', 'address', 'description']);
    content = listPage('All salons', 'Choose a salon', salons, 'No salons available.', (salon) => salonCard(salon, photoMap, salonStats), query);
  } else if (route.name === 'salon-detail') {
    const detail = await loadSalonDetail(route.id);
    content = salonDetailPage(detail);
  } else if (route.name === 'masters') {
    const query = route.query.get('q') || '';
    const photoMap = groupPhotos(bootstrap.photos || []);
    const masters = filterItems(bootstrap.masters || [], query, ['name', 'specialty', 'salon_name']);
    content = listPage('Masters', 'Meet the team', masters, 'No masters available.', (master) => masterCard(master, photoMap), query);
  } else if (route.name === 'master-detail') {
    const detail = await loadMasterDetail(route.id);
    content = masterDetailPage(detail);
  } else if (route.name === 'dashboard') {
    const dashboard = await loadDashboard();
    content = dashboardPage(dashboard);
  } else if (route.name === 'login') {
    content = loginPage();
  } else if (route.name === 'register') {
    content = registerPage();
  } else if (route.name === 'book') {
    const detail = await loadMasterDetail(route.id);
    content = bookingFormPage(detail.master, detail);
  } else if (route.name === 'review') {
    const dashboard = await loadDashboard().catch(() => null);
    const booking = (dashboard?.clientBookings || dashboard?.bookings || bootstrap.bookings || []).find((item) => String(item.id) === String(route.id));
    if (booking) {
      content = reviewFormPage(booking);
    } else {
      content = '<section class="section"><div class="info-card">Review not available.</div></section>';
    }
  }

  app.innerHTML = layout(content, route);
  setRegisterPanels();
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks = document.querySelector('.nav-links');
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
    });
  }
}

wireNavigation();

document.addEventListener('click', async (event) => {
  const logoutButton = event.target.closest('[data-action="logout"]');
  if (!logoutButton) return;
  event.preventDefault();
  try {
    const response = await api('/api/auth/logout/', { method: 'POST', body: new FormData() });
    invalidatePrivateData();
    showMessage(response.detail || 'You have been signed out.', 'info');
    navigate('/');
  } catch (error) {
    showMessage(error.message, 'error');
  }
});

window.addEventListener('popstate', render);

render().catch((error) => {
  app.innerHTML = `<div class="container"><div class="alert">${escapeHtml(error.message)}</div></div>`;
});