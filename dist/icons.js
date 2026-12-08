'use strict';
// Compact line icons used by the original design, kept local for the sample.
const marks={
 'map-pin':'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 bookmark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
 users:'<circle cx="10" cy="8" r="3"/><path d="M3 20v-2a7 7 0 0 1 14 0v2m-1-15a3 3 0 0 1 0 6m3 3a5 5 0 0 1 3 5"/>',
 heart:'<path d="M12 20S2 14 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 6-10 12-10 12Z"/>',
 'flower-2':'<path d="M12 12c-8 1-9-7-3-6 1-6 8-5 7 1 6 2 2 9-4 5Zm0 0v10m0-3q6 0 8-5-6 0-8 5Zm0-2q-6 1-8-5 6 0 8 5Z"/>',
 'calendar-days':'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2"/>',
 'briefcase-business':'<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V4h8v3M3 12q9 4 18 0"/>',
 cake:'<path d="M3 20h18M4 20v-9h16v9M8 11V7m4 4V5m4 6V7M4 15q3 3 5 0 3 3 6 0 3 3 5 0"/>',
 sparkles:'<path d="m11 3 2.5 6.5L20 12l-6.5 2.5L11 21l-2.5-6.5L2 12l6.5-2.5L11 3Zm9-2v5m-2.5-2.5h5"/>'
};
window.lucide={createIcons(){document.querySelectorAll('i[data-lucide]').forEach(el=>{const icon=marks[el.dataset.lucide];if(!icon)return;const svg='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+icon+'</svg>';el.outerHTML=svg;});}};
