// ── SHARED STATE (localStorage) ──
const KWH = {
  // Get all orders
  getOrders() {
    try { return JSON.parse(localStorage.getItem('kwh_orders') || '[]'); } catch { return []; }
  },
  // Save orders
  saveOrders(orders) {
    localStorage.setItem('kwh_orders', JSON.stringify(orders));
  },
  // Add order
  addOrder(order) {
    const orders = this.getOrders();
    order.id = 'ORD-' + Date.now();
    order.createdAt = new Date().toLocaleString('en-CA', {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    order.status = order.status || 'pending';
    orders.unshift(order);
    this.saveOrders(orders);
    this.updateBadge();
    return order;
  },
  // Get reservations
  getReservations() {
    try { return JSON.parse(localStorage.getItem('kwh_reservations') || '[]'); } catch { return []; }
  },
  // Save reservations
  saveReservations(res) {
    localStorage.setItem('kwh_reservations', JSON.stringify(res));
  },
  // Add reservation
  addReservation(res) {
    const all = this.getReservations();
    res.id = 'KWH-' + String(all.length + 1).padStart(3,'0');
    res.createdAt = new Date().toLocaleString('en-CA', {year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
    res.status = 'confirmed';
    all.unshift(res);
    this.saveReservations(all);
    return res;
  },
  // Count pending orders for badge
  countPending() {
    return this.getOrders().filter(o => o.status === 'pending' || o.status === 'inprogress').length;
  },
  // Update nav badge
  updateBadge() {
    const b = document.getElementById('nav-badge');
    if (!b) return;
    const n = this.countPending();
    b.textContent = n;
    b.style.display = n > 0 ? 'inline-flex' : 'none';
  }
};

// ── TOAST ──
function showToast(msg, type='') {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id='toast'; t.className='toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.className = 'toast ' + type;
  t.classList.add('show');
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => t.classList.remove('show'), 4000);
}

// ── DATE HELPERS ──
function todayStr() { return new Date().toISOString().split('T')[0]; }
function tomorrowStr() { const d = new Date(); d.setDate(d.getDate()+1); return d.toISOString().split('T')[0]; }
function nightsBetween(a, b) { return Math.max(1, Math.round((new Date(b)-new Date(a))/(86400000))); }
function formatDate(str) {
  if (!str) return '—';
  const d = new Date(str + 'T12:00:00');
  return d.toLocaleDateString('en-CA',{year:'numeric',month:'short',day:'numeric'});
}

// ── NAV ACTIVE STATE & BADGE ──
document.addEventListener('DOMContentLoaded', () => {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(a => {
    const href = a.getAttribute('href');
    if (href && path.includes(href.replace('.html',''))) a.classList.add('active');
    if (path === 'index.html' && href === 'index.html') a.classList.add('active');
  });
  KWH.updateBadge();
});

// ── SEED DEMO DATA (only once) ──
(function seedDemo() {
  if (localStorage.getItem('kwh_seeded')) return;
  const now = new Date();
  const fmt = d => d.toISOString().split('T')[0];
  const d1 = new Date(now); d1.setDate(now.getDate()-1);
  const d2 = new Date(now); d2.setDate(now.getDate()+3);
  const d3 = new Date(now); d3.setDate(now.getDate()+5);
  const d4 = new Date(now); d4.setDate(now.getDate()+8);

  const reservations = [
    {id:'KWH-001',guestName:'Jane Smith',email:'jane@example.com',phone:'647-555-0101',room:'Deluxe Suite',roomNum:'412',checkin:fmt(d1),checkout:fmt(d2),guests:'2',nights:nightsBetween(fmt(d1),fmt(d2)),total:'1316.00',status:'confirmed',createdAt:'Apr 8, 2026, 10:22 AM'},
    {id:'KWH-002',guestName:'Michael Johnson',email:'mike@example.com',phone:'416-555-0202',room:'Classic Room',roomNum:'218',checkin:fmt(d3),checkout:fmt(d4),guests:'1',nights:nightsBetween(fmt(d3),fmt(d4)),total:'567.00',status:'confirmed',createdAt:'Apr 8, 2026, 02:15 PM'},
  ];
  const orders = [
    {id:'ORD-001',type:'Room Service',guestName:'Jane Smith',roomNum:'412',bookingId:'KWH-001',details:'Grilled Salmon × 1, Bottle of Wine × 1',amount:'$90.00',status:'completed',createdAt:'Apr 9, 2026, 07:45 AM'},
    {id:'ORD-002',type:'Housekeeping',guestName:'Jane Smith',roomNum:'412',bookingId:'KWH-001',details:'Daily Turndown — 3:00 PM',amount:'Complimentary',status:'inprogress',createdAt:'Apr 9, 2026, 09:00 AM'},
    {id:'ORD-003',type:'Concierge',guestName:'Michael Johnson',roomNum:'218',bookingId:'KWH-002',details:'Airport transfer — Apr 10, 9:00 AM',amount:'$65.00',status:'pending',createdAt:'Apr 9, 2026, 11:30 AM'},
  ];
  localStorage.setItem('kwh_reservations', JSON.stringify(reservations));
  localStorage.setItem('kwh_orders', JSON.stringify(orders));
  localStorage.setItem('kwh_seeded','1');
})();
