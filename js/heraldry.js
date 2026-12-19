/**
 * Dynamic inline SVG heraldic shield generator for Spiral Kingdom lineages & orders.
 */

let shieldUid = 0;

function renderEmblem(emblem, color, stroke) {
  switch (emblem) {
    case 'spiral-field':
      return `
        <path d="M50,50 m-2,0 a3.5,3.5 0 1,1 7,0 a9,9 0 1,1 -18,0 a15,15 0 1,1 30,0 a21,21 0 1,1 -42,0"
          fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
        <circle cx="50" cy="50" r="3" fill="${color}"/>`;
    case 'sun-spiral':
      return `
        <circle cx="50" cy="48" r="16" fill="none" stroke="${color}" stroke-width="3.2"/>
        <path d="M50,48 m-2,0 a3,3 0 1,1 6,0 a7,7 0 1,1 -14,0 a11,11 0 1,1 22,0" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>
        <g stroke="${color}" stroke-width="2.8" stroke-linecap="round">
          <line x1="50" y1="20" x2="50" y2="27"/><line x1="50" y1="69" x2="50" y2="76"/>
          <line x1="22" y1="48" x2="29" y2="48"/><line x1="71" y1="48" x2="78" y2="48"/>
          <line x1="30" y1="28" x2="35" y2="33"/><line x1="65" y1="63" x2="70" y2="68"/>
          <line x1="70" y1="28" x2="65" y2="33"/><line x1="35" y1="63" x2="30" y2="68"/>
        </g>`;
    case 'anvil-peak':
      return `
        <path d="M24,69 L50,24 L76,69 Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M35,58 H65 L61,65 H39 Z" fill="${color}"/>
        <rect x="44" y="45" width="12" height="9" fill="${color}"/>
        <path d="M36,45 H64 L59,51 H41 Z" fill="${color}"/>`;
    case 'wheat-coil':
      return `
        <path d="M50,76 C45,56 52,38 50,22" fill="none" stroke="${color}" stroke-width="3.2" stroke-linecap="round"/>
        <g fill="${color}">
          <ellipse cx="42" cy="34" rx="7" ry="3.2" transform="rotate(-32 42 34)"/>
          <ellipse cx="58" cy="34" rx="7" ry="3.2" transform="rotate(32 58 34)"/>
          <ellipse cx="41" cy="46" rx="8" ry="3.4" transform="rotate(-34 41 46)"/>
          <ellipse cx="59" cy="46" rx="8" ry="3.4" transform="rotate(34 59 46)"/>
          <ellipse cx="42" cy="59" rx="7.5" ry="3.3" transform="rotate(-30 42 59)"/>
          <ellipse cx="58" cy="59" rx="7.5" ry="3.3" transform="rotate(30 58 59)"/>
        </g>`;
    case 'portcullis':
      return `
        <g fill="none" stroke="${color}" stroke-width="3.2">
          <rect x="29" y="29" width="42" height="40" rx="2"/>
          <line x1="43" y1="29" x2="43" y2="73"/><line x1="57" y1="29" x2="57" y2="73"/>
          <line x1="29" y1="43" x2="71" y2="43"/><line x1="29" y1="57" x2="71" y2="57"/>
        </g>
        <path d="M29,69 L29,76 L33,69 M43,69 L43,78 L47,69 M57,69 L57,78 L61,69 M71,69 L71,76 L67,69" fill="${color}"/>`;
    case 'compass-quill':
      return `
        <path d="M50,20 L58,48 L50,76 L42,48 Z" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>
        <circle cx="50" cy="48" r="14" fill="none" stroke="${color}" stroke-width="2.4"/>
        <path d="M26,48 L74,48" stroke="${color}" stroke-width="2.4"/>
        <circle cx="50" cy="48" r="4" fill="${color}"/>`;
    case 'oar-wheel':
    default:
      return `
        <circle cx="50" cy="49" r="18" fill="none" stroke="${color}" stroke-width="3.2"/>
        <circle cx="50" cy="49" r="6" fill="${color}"/>
        <g stroke="${color}" stroke-width="3" stroke-linecap="round">
          <line x1="50" y1="21" x2="50" y2="77"/><line x1="22" y1="49" x2="78" y2="49"/>
          <line x1="30" y1="29" x2="70" y2="69"/><line x1="70" y1="29" x2="30" y2="69"/>
        </g>`;
  }
}

export function renderHeraldryShield(heraldry, size = 64, label = '') {
  if (!heraldry) return '';
  const id = `shield-clip-${++shieldUid}`;
  const { primary = '#9c6f23', secondary = '#2a2018', accent = '#f2e6cb', pattern = 'party-per-pale', emblem = 'sun-spiral' } = heraldry;

  let field = `<rect x="0" y="0" width="100" height="114" fill="${primary}"/>`;
  if (pattern === 'party-per-pale') {
    field += `<rect x="50" y="0" width="50" height="114" fill="${secondary}"/>`;
  } else if (pattern === 'quarter') {
    field += `<rect x="50" y="0" width="50" height="54" fill="${secondary}"/><rect x="0" y="54" width="50" height="60" fill="${secondary}"/>`;
  } else if (pattern === 'chevron') {
    field += `<polygon points="0,78 50,42 100,78 100,114 0,114" fill="${secondary}"/>`;
  } else if (pattern === 'bend') {
    field += `<polygon points="0,0 32,0 100,78 100,114 68,114 0,36" fill="${secondary}"/>`;
  } else if (pattern === 'spiral-field') {
    field += `<circle cx="50" cy="48" r="36" fill="${secondary}" opacity="0.92"/>`;
  }

  const h = Math.round(size * 1.14);
  const aria = label ? `role="img" aria-label="${label} heraldry"` : 'aria-hidden="true"';
  return `
    <svg class="heraldry-shield" width="${size}" height="${h}" viewBox="0 0 100 114" ${aria}>
      <defs>
        <clipPath id="${id}">
          <path d="M8,6 H92 V56 C92,84 50,108 50,108 C50,108 8,84 8,56 Z"/>
        </clipPath>
      </defs>
      <g clip-path="url(#${id})">
        ${field}
        ${renderEmblem(emblem, accent, secondary)}
      </g>
      <path d="M8,6 H92 V56 C92,84 50,108 50,108 C50,108 8,84 8,56 Z"
        fill="none" stroke="${accent}" stroke-width="3.4"/>
      <path d="M8,6 H92 V56 C92,84 50,108 50,108 C50,108 8,84 8,56 Z"
        fill="none" stroke="#221912" stroke-width="1.2" opacity="0.65"/>
    </svg>`;
}
