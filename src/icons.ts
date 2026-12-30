const paths = {
  arrow: 'M6 12h12m-5-5 5 5-5 5',
  down: 'm6 9 6 6 6-6',
  close: 'M5 5l14 14m0-14L5 19',
  shield: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5z M8.5 11.5l2.5 2.5 5-5',
  info: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.4',
  globe: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-7 9 0 18 7-9 0-18Z',
  folder: 'M3 18V5q0-1 1-1h5l3 3h7q1 0 1 1v2M3 20l2-9q.3-1 1-1h15q1 0 .8 1l-2 8q-.3 1-1.2 1z',
  reset: 'M3 5v6h6M3 11a9 9 0 1 1 2 8',
  book: 'M12 5Q8 2 2 4v15q6-2 10 1 4-3 10-1V4q-6-2-10 1v15',
  lens: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 1 1 14 0M16 16l5 5M8 11h5',
  check: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M8 12l3 3 5-6',
  mismatch: 'M12 2 1.8 20h20.4z M12 9v4m0 3v.2',
  data: 'M3 5h18M3 12h11m4 0h3M3 19h4m4 0h10',
  text: 'M5 2h10l4 4v16H5z M14 2v5h5 M9 11h6m-6 4h6',
  file: 'M5 2h10l4 4v16H5z M14 2v5h5M3 12h18M9 17h6',
  empty: 'M5 2h10l4 4v16H5z M14 2v5h5',
  image: 'M3 4h18v16H3z M3 16l5-5 6 6 3-3 4 4 M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  partial: 'M5 19v3h3m4 0h3m4 0v-3m0-4v-3m0-4V6l-4-4H5v5m0 4v4M14 2v5h5',
  eye: 'M2 12Q12 -3 22 12Q12 27 2 12ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  hidden: 'M3 3l18 18 M9.6 5q6-2 12.4 7l-4 4 M6 7l-4 5q6 8 13 6 M10 10q-2 5 4 4',
  cursor: 'M4 7V4h16v3 M12 4v16 M8 20h8',
  link: 'm10 14 4-4 M8 10l-4 4a4.24 4.24 0 0 0 6 6l4-4 M16 14l4-4a4.24 4.24 0 0 0-6-6l-4 4',
  lab: 'M8 3h8 M10 3v7L4 20q0 1 1 1h14q1 0 1-1l-6-10V3 M8 14h8'
}

export type Glyph = keyof typeof paths
export const icon = (key: Glyph, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24"
  stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">
  <path d="${paths[key]}"/></svg>`

export const brand = `<svg width="37" height="37" viewBox="0 0 40 40" fill="none" aria-hidden="true">
  <defs><linearGradient id="warm" x2=".8" y2="1"><stop stop-color="#ffce96"/><stop offset="1" stop-color="#ff8350"/></linearGradient></defs>
  <rect width="40" height="40" rx="11" fill="url(#warm)"/>
  <path d="M12 8.5h11l5 5v18H12zM22 9v6h6M8 20h24m-15 6h6" stroke="#291817" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"/>
</svg>`

export const illustration = `<svg class="art" viewBox="0 0 460 276" fill="none" aria-hidden="true">
  <defs>
    <linearGradient id="sheet" x1="0" x2=".8" y2="1">
      <stop stop-color="#79503e"/><stop offset=".48" stop-color="#392931"/><stop offset="1" stop-color="#171720"/>
    </linearGradient>
    <linearGradient id="rim" x2=".7" y2="1">
      <stop stop-color="#ffd8a9"/><stop offset=".72" stop-color="#f6a065"/><stop offset="1" stop-color="#7c5145"/>
    </linearGradient>
    <linearGradient id="beam"><stop stop-color="#ff773a" stop-opacity="0"/><stop offset=".25" stop-color="#ff9851"/><stop offset=".56" stop-color="#fffadf"/><stop offset="1" stop-color="#ff773a" stop-opacity="0"/></linearGradient>
    <filter id="light" x="-.5" y="-2" width="2" height="5"><feGaussianBlur stdDeviation="7"/></filter>
    <radialGradient id="aura"><stop stop-color="#ff804d" stop-opacity=".24"/><stop offset="1" stop-color="#ff804d" stop-opacity="0"/></radialGradient>
    <pattern id="grid" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="8" cy="8" r="1" fill="#ecb393" opacity=".23"/></pattern>
  </defs>
  <ellipse cx="227" cy="140" rx="228" ry="134" fill="url(#aura)"/>
  <path d="M42 21h380v239H42z" fill="url(#grid)"/>
  <g stroke="#f8a46e" opacity=".28" stroke-width="1">
    <circle cx="227" cy="140" r="112" stroke-dasharray="2 7"/>
    <path d="M30 142h396M228 5v265" stroke-dasharray="3 7"/>
    <path d="M98 73V43h32m198 0h30v30M98 201v32h32m198 0h30v-32"/>
    <path d="M79 95h12m-6-6v12M372 184h12m-6-6v12M333 65h12m-6-6v12M122 214h12m-6-6v12"/>
  </g>
  <g transform="translate(149 38) rotate(-8 74 93)" stroke-linecap="round" stroke-linejoin="round">
    <path d="M14 0H107L149 42V176Q149 190 135 190H14Q0 190 0 176V14Q0 0 14 0Z" fill="url(#sheet)" stroke="url(#rim)" stroke-width="2.6"/>
    <path d="M107 0v31q0 11 11 11h31" fill="#ab6343" stroke="#ffc697" stroke-width="2.3"/>
    <path d="M24 37h45M24 56h71M24 75h101" stroke="#ffce9d" stroke-width="6" opacity=".76"/>
    <g fill="#e2b199" opacity=".65" font-family="monospace" font-size="15" letter-spacing="2">
      <text x="23" y="130">0D 0A 1A</text><text x="23" y="151">0A 00 00</text><text x="23" y="172">00 0D 49</text>
    </g>
  </g>
  <rect x="40" y="137" width="368" height="12" fill="url(#beam)" filter="url(#light)"/>
  <rect x="26" y="141.5" width="388" height="3" rx="1.5" fill="url(#beam)"/>
  <rect x="226" y="124" width="157" height="40" rx="11" fill="#35231e" stroke="#ffae7a" stroke-width="1.6"/>
  <text x="242" y="150" fill="#ffca99" font-family="monospace" font-size="19" font-weight="600">89 50 4E 47</text>
</svg>`
