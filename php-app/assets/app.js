const KALSEL = [-3.25, 115.05];
function esc(s) {
  const d = document.createElement('div');
  d.textContent = s ?? '';
  return d.innerHTML;
}
function newMap(id, z = 8, zoomControl = true) {
  const m = L.map(id, { zoomControl }).setView(KALSEL, z);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
    maxZoom: 18
  }).addTo(m);
  return m;
}
function pickMap(id, latId, lngId) {
  const m = newMap(id, 9, true);
  const la = document.getElementById(latId);
  const ln = document.getElementById(lngId);
  const pinLbl = document.getElementById('pinLabel');
  let mk;
  function set(a, b) {
    la.value = (+a).toFixed(6);
    ln.value = (+b).toFixed(6);
    if (pinLbl) pinLbl.textContent = `Pinpoint: ${(+a).toFixed(4)}, ${(+b).toFixed(4)}`;
    if (mk) mk.setLatLng([a, b]);
    else {
      mk = L.marker([a, b], { draggable: true }).addTo(m);
      mk.on('dragend', e => { const p = e.target.getLatLng(); set(p.lat, p.lng); });
    }
  }
  if (la.value && ln.value) {
    set(la.value, ln.value);
    m.setView([la.value, ln.value], 12);
  }
  m.on('click', e => set(e.latlng.lat, e.latlng.lng));
  const b = document.getElementById('lokasiSaya');
  if (b) {
    b.onclick = () => navigator.geolocation?.getCurrentPosition(
      p => { set(p.coords.latitude, p.coords.longitude); m.setView([p.coords.latitude, p.coords.longitude], 13); },
      () => alert('Lokasi tidak diizinkan. Silakan klik langsung pada peta.')
    );
  }
  window.__pickMapInstance = m;
}

const WARNA = { waspada: '#CA8A04', siaga: '#D97706', awas: '#C81E25' };
const STATUS_COLOR = { menunggu: '#D97706', diverifikasi: '#163C60', ditindaklanjuti: '#D97706', selesai: '#0C7A43' };

function jarak(a, b, c, d) {
  const R = 6371, r = x => x * Math.PI / 180, dl = r(c - a), dn = r(d - b);
  const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

function initPeta() {
  const m = newMap('map', 8, false);
  const layer = L.layerGroup().addTo(m);
  const routeLayer = L.layerGroup().addTo(m);
  let me = null;
  let lastData = { bencana: [], laporan: [] };
  let activeFilter = 'semua';

  // Rute aman indikatif lintas koridor utama Kalsel (toggleable)
  L.polyline([
    [-3.3290, 114.5900], [-3.4100, 114.7200], [-3.5300, 114.8450],
    [-3.7700, 114.7900], [-3.8100, 115.0500], [-3.6800, 115.3900]
  ], { color: '#0C7A43', weight: 4, opacity: 0.85 })
    .bindPopup('<b>Rute Aman Evakuasi</b><br>Koridor alternatif menghindari genangan banjir.')
    .addTo(routeLayer);

  const btnIn = document.getElementById('btnZoomIn');
  const btnOut = document.getElementById('btnZoomOut');
  const btnLoc = document.getElementById('btnLocate');
  const btnRoute = document.getElementById('btnRoute');
  const btnReset = document.getElementById('btnResetMap');
  if (btnIn) btnIn.onclick = () => m.zoomIn();
  if (btnOut) btnOut.onclick = () => m.zoomOut();
  if (btnReset) btnReset.onclick = () => m.setView(KALSEL, 8);
  let showRoute = true;
  if (btnRoute) btnRoute.onclick = function() {
    showRoute = !showRoute;
    this.classList.toggle('active', showRoute);
    if (showRoute) routeLayer.addTo(m); else m.removeLayer(routeLayer);
  };
  if (btnLoc) btnLoc.onclick = () => navigator.geolocation?.getCurrentPosition(p => {
    me = [p.coords.latitude, p.coords.longitude];
    L.circleMarker(me, { radius: 8, color: '#163C60', fillColor: '#3B82F6', fillOpacity: 0.9 }).addTo(m).bindPopup('Lokasi Anda').openPopup();
    m.flyTo(me, 12);
    render();
  }, () => alert('Izin lokasi tidak tersedia.'));

  navigator.geolocation?.getCurrentPosition(p => {
    me = [p.coords.latitude, p.coords.longitude];
    L.circleMarker(me, { radius: 7, color: '#163C60', fillColor: '#3B82F6', fillOpacity: 0.9 }).addTo(m).bindPopup('Lokasi Anda');
    render();
  });

  const pinIcon = (emoji, bg, label, pillBg) => L.divIcon({
    className: '',
    iconSize: [140, 32],
    iconAnchor: [15, 15],
    html: `<div class="sk-pin-wrap"><span class="sk-pin-circle" style="background:${bg}">${esc(emoji)}</span><span class="sk-pin-pill" style="background:${pillBg}">${esc(label)}</span></div>`
  });
  const nav = (a, b) => `<a class="sk-btn sk-btn-sm sk-btn-navy" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${a},${b}">Navigasi</a>`;

  function render() {
    layer.clearLayers();
    let w = [], h = '';
    const list = lastData.bencana.filter(b => activeFilter === 'semua' || b.tingkat === activeFilter);
    list.forEach(b => {
      const c = WARNA[b.tingkat] || '#C81E25';
      L.marker([b.lat, b.lng], { icon: pinIcon(b.ikon, b.warna || c, b.nama, c) })
        .addTo(layer)
        .bindPopup(`<b>${esc(b.judul)}</b><br>${esc(b.nama)} · ${esc(b.tingkat)}<br>${esc(b.lokasi)}<br>${esc(b.deskripsi)}<br><div style="margin-top:6px">${nav(b.lat, b.lng)}</div>`);
      L.circle([b.lat, b.lng], { radius: b.radius_km * 1000, color: c, weight: 1.5, fillOpacity: 0.16 }).addTo(layer);
      if (me && jarak(me[0], me[1], b.lat, b.lng) <= b.radius_km) w.push(b.judul);
      h += `<tr style="cursor:pointer" onclick="window.__focusMap(${b.lat},${b.lng})">`
        + `<td style="font-size:1.3rem">${esc(b.ikon)}</td>`
        + `<td><strong>${esc(b.judul)}</strong><br><small style="color:var(--sk-text-subtle)">${esc(b.lokasi)}</small></td>`
        + `<td>${esc(b.kabupaten || '-')}</td>`
        + `<td><span class="sk-badge sk-badge-${esc(b.tingkat)}">${esc(b.tingkat)}</span></td>`
        + `<td>${nav(b.lat, b.lng)}</td></tr>`;
    });

    lastData.laporan.forEach(r => {
      const pc = STATUS_COLOR[r.status] || '#163C60';
      L.marker([r.lat, r.lng], { icon: pinIcon(r.ikon, '#4B5563', r.status, pc) })
        .addTo(layer)
        .bindPopup(`<b>Laporan warga (${esc(r.status)})</b><br>${esc(r.nama_jenis)} - ${esc(r.lokasi)}<br>${esc(r.deskripsi)}<br><div style="margin-top:6px">${nav(r.lat, r.lng)}</div>`);
    });

    const pEl = document.getElementById('peringatan');
    if (pEl) pEl.innerHTML = w.length ? `<div class="sk-alert sk-alert-warn">⚠️ Anda berada dalam radius bahaya: ${w.map(esc).join(', ')}</div>` : '';
    const dEl = document.getElementById('daftarBody');
    if (dEl) dEl.innerHTML = h || '<tr><td colspan="5">Tidak ada kejadian bencana aktif saat ini.</td></tr>';
  }

  window.__focusMap = (lat, lng) => {
    m.flyTo([lat, lng], 11, { duration: 0.8 });
    document.getElementById('mapShell')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  document.querySelectorAll('#filterTingkat .sk-chip').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('#filterTingkat .sk-chip').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.t;
      render();
    };
  });

  async function load() {
    try {
      lastData = await (await fetch('api/data.php')).json();
      render();
    } catch (e) {}
  }
  load();
  setInterval(load, 15000);
}
