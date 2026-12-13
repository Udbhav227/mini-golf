const paths = {
  play: '<path fill="currentColor" d="M6 4.2q0-2 2-1l12 7.5q2 1.3 0 2.6l-12 7.5q-2 1-2-1z"/>',
  flag: '<ellipse cx="10.5" cy="19" rx="8.5" ry="3" fill="#88d74d"/><path d="M9 19V2"/><path fill="#ff6347" d="M9 3q3-2 6 0t7 0v8q-4 2-7 0t-6 0Z"/>',
  help: '<circle cx="12" cy="12" r="10" fill="#75d9ff"/><path d="M8.8 9a3.3 3.3 0 1 1 5 2.8q-2 1-2 2.3" stroke-width="2.6"/><circle cx="11.8" cy="17.6" r="1.4" fill="currentColor" stroke="none"/>',
  home: '<path d="m2 11 10-9 10 9h-2v9q0 1-1 1h-5v-7h-4v7H5q-1 0-1-1v-9Z" fill="currentColor"/>',
  restart: '<path stroke-width="2.8" d="M3 5v6h6M3.5 11a9 9 0 1 1 2.6 8"/>',
  sfx: '<path fill="currentColor" d="M3 9h4l6-5v16l-6-5H3Z"/><path stroke-width="2.4" d="M16.5 8.5a5.5 5.5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  bgm: '<path stroke-width="2.5" d="M8 17V6l12-3v12M8 9l12-3"/><g fill="currentColor"><ellipse cx="5.5" cy="17.8" rx="3.5" ry="2.9"/><ellipse cx="17.5" cy="15" rx="3.5" ry="2.9"/></g>',
  trophy: '<path fill="#ffb733" d="M7 5H2q0 8 8 8m7-8h5q0 8-8 8m-3 0v4l-4 2v2h10v-2l-4-2v-4Z"/><path fill="#ffda4a" d="M6 2h12q0 13-6 13T6 2Z"/><path stroke="#fffbda" d="M9 5l.5 3"/>',
  left: '<path stroke-width="3" d="M20 12H4m7-7-7 7 7 7"/>',
  right: '<path stroke-width="3" d="M4 12h16m-7-7 7 7-7 7"/>',
  chevron: '<path stroke-width="3.2" d="m9 5 7 7-7 7"/>',
};

export function icon(name) {
  return `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none"
    stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths[name]}</svg>`;
}
