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
    case 'dragon-wing':
      return `
        <path d="M50,72 L30,44 Q24,30 34,24 L44,36 L50,22 L56,36 L66,24 Q76,30 70,44 Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M36,44 L50,62 L64,44" fill="none" stroke="${color}" stroke-width="2.4"/>
        <circle cx="50" cy="40" r="3.5" fill="${color}"/>`;
    case 'stag-antler':
      return `
        <path d="M50,76 V54 M50,54 C38,48 28,36 26,22 M34,39 L24,34 M38,31 L36,20 M50,54 C62,48 72,36 74,22 M66,39 L76,34 M62,31 L64,20" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="50" cy="54" r="3.5" fill="${color}"/>`;
    case 'wolf-fang':
      return `
        <path d="M26,30 L40,22 L50,36 L60,22 L74,30 L68,54 L50,76 L32,54 Z" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M38,48 L44,60 L50,50 L56,60 L62,48" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round"/>
        <circle cx="40" cy="40" r="2.6" fill="${color}"/><circle cx="60" cy="40" r="2.6" fill="${color}"/>`;
    case 'serpent-coil':
      return `
        <path d="M50,24 C66,24 68,40 50,44 C32,48 34,64 52,66 C64,67 66,76 50,78" fill="none" stroke="${color}" stroke-width="3.6" stroke-linecap="round"/>
        <circle cx="46" cy="24" r="4" fill="${color}"/>
        <path d="M42,22 L35,19 M42,25 L35,27" stroke="${color}" stroke-width="2" stroke-linecap="round"/>`;
    case 'lion-crown':
      return `
        <path d="M26,56 L30,30 L42,42 L50,24 L58,42 L70,30 L74,56 Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="28" y="60" width="44" height="8" rx="2" fill="${color}"/>
        <circle cx="50" cy="48" r="3.2" fill="${color}"/>`;
    case 'scales-sword':
      return `
        <line x1="50" y1="20" x2="50" y2="78" stroke="${color}" stroke-width="3" stroke-linecap="round"/>
        <line x1="26" y1="34" x2="74" y2="34" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M26,34 L20,52 H32 Z M74,34 L68,52 H80 Z" fill="none" stroke="${color}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M40,68 H60" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/>`;
    case 'lantern-eye':
      return `
        <path d="M36,36 H64 L60,64 H40 Z" fill="none" stroke="${color}" stroke-width="2.8" stroke-linejoin="round"/>
        <path d="M40,36 C40,26 60,26 60,36 M34,68 H66" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/>
        <path d="M50,42 C56,48 56,56 50,59 C44,56 44,48 50,42 Z" fill="${color}"/>`;
    case 'thorn-rose':
      return `
        <circle cx="50" cy="40" r="12" fill="none" stroke="${color}" stroke-width="2.8"/>
        <circle cx="50" cy="40" r="5" fill="${color}"/>
        <path d="M50,52 V76 M50,60 L38,54 M50,66 L62,60 M36,30 L42,35 M64,30 L58,35" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round"/>`;
    case 'raven-wing':
      return `
        <path d="M24,62 Q38,24 76,26 Q62,38 58,48 Q46,48 40,60 Q32,60 24,62 Z" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M36,56 L62,36 M44,58 L64,46" stroke="${color}" stroke-width="2.2" stroke-linecap="round"/>`;
    case 'flame-chalice':
      return `
        <path d="M34,44 H66 C64,58 58,64 50,64 C42,64 36,58 34,44 Z M50,64 V76 M38,76 H62" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M50,20 C58,28 60,36 50,40 C40,36 42,28 50,20 Z" fill="${color}"/>`;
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
  } else if (pattern === 'saltire') {
    field += `<path d="M0,0 L100,114 M100,0 L0,114" stroke="${secondary}" stroke-width="20"/>`;
  } else if (pattern === 'fess') {
    field += `<rect x="0" y="38" width="100" height="28" fill="${secondary}"/>`;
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
