// Lazy-loads Leaflet only on pages that have a map, and only when it scrolls near view.
import { markerFor, isPlaceholderOutline } from '../lib/marker';

async function render(el: HTMLElement) {
  const [{ default: L }] = await Promise.all([import('leaflet'), import('leaflet/dist/leaflet.css')]);
  const res = await fetch(el.dataset.outline!);
  const gj = (await res.json()) as GeoJSON.GeoJsonObject;

  el.innerHTML = '';
  const map = L.map(el, { scrollWheelZoom: false, attributionControl: true });
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  const outline = L.geoJSON(gj, { style: { color: '#6e520c', weight: 3, fillColor: '#c9a227', fillOpacity: 0.15 } }).addTo(map);
  outline.bindTooltip(el.dataset.outlineLabel ?? '', { sticky: true });
  map.fitBounds(outline.getBounds(), { padding: [24, 24] });

  if (isPlaceholderOutline(gj)) {
    el.parentElement?.querySelector<HTMLElement>('[data-placeholder-warning]')?.removeAttribute('hidden');
  }

  const n = Number(el.dataset.marker);
  if (Number.isInteger(n) && n > 0) {
    const [lng, lat] = markerFor(n, gj);
    const marker = L.circleMarker([lat, lng], { radius: 8, color: '#1d1b16', weight: 2, fillColor: '#c9a227', fillOpacity: 1 })
      .addTo(map)
      .bindTooltip(el.dataset.markerLabel ?? '', { permanent: true, direction: 'top', offset: [0, -8] });
    // Keep the marker and its whole label inside the map, even near the outline's edge.
    const labelWidth = marker.getTooltip()?.getElement()?.offsetWidth ?? 280;
    map.panInside([lat, lng], { padding: [Math.ceil(labelWidth / 2) + 12, 56], animate: false });
  }
}

export function initMaps() {
  const els = document.querySelectorAll<HTMLElement>('[data-claim-map]');
  if (!els.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        render(e.target as HTMLElement).catch((err) => {
          console.error(err);
          const t = e.target as HTMLElement;
          t.textContent = t.dataset.unavailable ?? '';
        });
      }
    },
    { rootMargin: '200px' },
  );
  els.forEach((el) => io.observe(el));
}
