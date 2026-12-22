// Cross-platform Country Detection, Selector List & Crisp Inline SVG Flags
// Renders genuine full-color country flags on Windows, macOS, Android & iOS (never raw "NG"/"GH" letters!)

export const COUNTRIES = [
  // Featured West Africa & Top Diaspora Rivals first!
  { code: 'NG', name: 'Nigeria' },
  { code: 'GH', name: 'Ghana' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'ZA', name: 'South Africa' },
  { code: 'KE', name: 'Kenya' },
  { code: 'CM', name: 'Cameroon' },
  { code: 'CI', name: "Côte d'Ivoire" },
  { code: 'SN', name: 'Senegal' },
  { code: 'BJ', name: 'Benin' },
  { code: 'TG', name: 'Togo' },
  { code: 'SL', name: 'Sierra Leone' },
  { code: 'LR', name: 'Liberia' },
  { code: 'GM', name: 'Gambia' },
  { code: 'EG', name: 'Egypt' },
  { code: 'MA', name: 'Morocco' },
  { code: 'UG', name: 'Uganda' },
  { code: 'TZ', name: 'Tanzania' },
  { code: 'RW', name: 'Rwanda' },
  { code: 'ET', name: 'Ethiopia' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'IE', name: 'Ireland' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'PT', name: 'Portugal' },
  { code: 'BE', name: 'Belgium' },
  { code: 'SE', name: 'Sweden' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'AE', name: 'UAE' },
  { code: 'SA', name: 'Saudi Arabia' },
  { code: 'QA', name: 'Qatar' },
  { code: 'IN', name: 'India' },
  { code: 'AU', name: 'Australia' },
  { code: 'JM', name: 'Jamaica' },
  { code: 'TT', name: 'Trinidad & Tobago' },
  { code: 'BB', name: 'Barbados' },
  { code: 'BR', name: 'Brazil' },
  { code: 'MX', name: 'Mexico' },
  { code: 'JP', name: 'Japan' },
  { code: 'KR', name: 'South Korea' },
  { code: 'CN', name: 'China' },
];

const COUNTRY_NAME_MAP = Object.fromEntries(COUNTRIES.map((c) => [c.code, c.name]));

const TIMEZONE_TO_COUNTRY = {
  'Africa/Lagos': 'NG',
  'Africa/Accra': 'GH',
  'Europe/London': 'GB',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Phoenix': 'US',
  'America/Detroit': 'US',
  'America/Indiana/Indianapolis': 'US',
  'America/Anchorage': 'US',
  'Pacific/Honolulu': 'US',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Edmonton': 'CA',
  'America/Winnipeg': 'CA',
  'America/Halifax': 'CA',
  'America/St_Johns': 'CA',
  'Africa/Johannesburg': 'ZA',
  'Africa/Nairobi': 'KE',
  'Africa/Douala': 'CM',
  'Africa/Abidjan': 'CI',
  'Africa/Dakar': 'SN',
  'Africa/Porto-Novo': 'BJ',
  'Africa/Lome': 'TG',
  'Africa/Freetown': 'SL',
  'Africa/Monrovia': 'LR',
  'Africa/Banjul': 'GM',
  'Africa/Cairo': 'EG',
  'Africa/Casablanca': 'MA',
  'Africa/Kampala': 'UG',
  'Africa/Dar_es_Salaam': 'TZ',
  'Africa/Kigali': 'RW',
  'Africa/Addis_Ababa': 'ET',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Amsterdam': 'NL',
  'Europe/Dublin': 'IE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Lisbon': 'PT',
  'Europe/Brussels': 'BE',
  'Europe/Stockholm': 'SE',
  'Europe/Zurich': 'CH',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Qatar': 'QA',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Australia/Brisbane': 'AU',
  'Australia/Perth': 'AU',
  'America/Jamaica': 'JM',
  'America/Port_of_Spain': 'TT',
  'America/Barbados': 'BB',
  'America/Sao_Paulo': 'BR',
  'America/Mexico_City': 'MX',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Shanghai': 'CN',
};

export function normalizeCountryCode(code) {
  if (typeof code !== 'string') return 'NG';
  const clean = code.trim().toUpperCase();
  return /^[A-Z]{2}$/.test(clean) ? clean : 'NG';
}

export function getCountryName(code) {
  const cc = normalizeCountryCode(code);
  return COUNTRY_NAME_MAP[cc] || cc;
}

export function countryCodeToEmoji(code) {
  const cc = normalizeCountryCode(code);
  return String.fromCodePoint(0x1f1e6 + (cc.charCodeAt(0) - 65), 0x1f1e6 + (cc.charCodeAt(1) - 65));
}

export function detectCountryCode() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz && TIMEZONE_TO_COUNTRY[tz]) {
      return TIMEZONE_TO_COUNTRY[tz];
    }
    if (tz.startsWith('Australia/')) return 'AU';
    if (tz.startsWith('US/')) return 'US';
    if (tz.startsWith('Canada/')) return 'CA';
  } catch {
    // Fallback to navigator languages
  }

  try {
    const langs = [...(navigator.languages || []), navigator.language].filter(Boolean);
    for (const lang of langs) {
      const m = String(lang).match(/[-_]([A-Za-z]{2})\b/);
      if (m && COUNTRY_NAME_MAP[m[1].toUpperCase()]) {
        return m[1].toUpperCase();
      }
    }
  } catch {
    // Fallback to NG
  }

  return 'NG';
}

// Crisp lightweight 30x20 SVG flag artwork for instant, full-color rendering on ALL OSes & browsers
const FLAG_SVG_BODY = {
  NG: '<rect width="10" height="20" fill="#008751"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#008751"/>',
  GH: '<rect width="30" height="6.7" fill="#ce1126"/><rect y="6.7" width="30" height="6.6" fill="#fcd116"/><rect y="13.3" width="30" height="6.7" fill="#006b3f"/><polygon points="15,7.2 15.9,9.9 18.7,9.9 16.4,11.5 17.3,14.1 15,12.5 12.7,14.1 13.6,11.5 11.3,9.9 14.1,9.9" fill="#000"/>',
  GB: '<rect width="30" height="20" fill="#012169"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#c8102e" stroke-width="2"/><path d="M15,0 V20 M0,10 H30" stroke="#fff" stroke-width="6"/><path d="M15,0 V20 M0,10 H30" stroke="#c8102e" stroke-width="3.6"/>',
  US: '<rect width="30" height="20" fill="#b22234"/><path d="M0,3.1 H30 M0,6.2 H30 M0,9.2 H30 M0,12.3 H30 M0,15.4 H30 M0,18.5 H30" stroke="#fff" stroke-width="1.55"/><rect width="13" height="10.8" fill="#3c3b6e"/><circle cx="3" cy="2.6" r=".8" fill="#fff"/><circle cx="6.5" cy="2.6" r=".8" fill="#fff"/><circle cx="10" cy="2.6" r=".8" fill="#fff"/><circle cx="4.8" cy="5.4" r=".8" fill="#fff"/><circle cx="8.2" cy="5.4" r=".8" fill="#fff"/><circle cx="3" cy="8.2" r=".8" fill="#fff"/><circle cx="6.5" cy="8.2" r=".8" fill="#fff"/><circle cx="10" cy="8.2" r=".8" fill="#fff"/>',
  CA: '<rect width="7.5" height="20" fill="#d80621"/><rect x="7.5" width="15" height="20" fill="#fff"/><rect x="22.5" width="7.5" height="20" fill="#d80621"/><path d="M15,4.2 L16.2,7.8 L19.2,7.1 L17.6,10.2 L19.4,11.4 L16.2,12.2 L15.6,15.8 H14.4 L13.8,12.2 L10.6,11.4 L12.4,10.2 L10.8,7.1 L13.8,7.8 Z" fill="#d80621"/>',
  ZA: '<rect width="30" height="10" fill="#de3831"/><rect y="10" width="30" height="10" fill="#002395"/><path d="M0,0 L13,10 L0,20" fill="none" stroke="#fff" stroke-width="5.2"/><path d="M12,10 H30" stroke="#fff" stroke-width="5.4"/><path d="M0,0 L13,10 L0,20 M12,10 H30" fill="none" stroke="#007a4d" stroke-width="3.2"/><polygon points="0,3.2 8.8,10 0,16.8" fill="#000" stroke="#ffb612" stroke-width="1.3"/>',
  KE: '<rect width="30" height="6" fill="#000"/><rect y="6" width="30" height="8" fill="#fff"/><rect y="7" width="30" height="6" fill="#bb0000"/><rect y="14" width="30" height="6" fill="#006600"/><ellipse cx="15" cy="10" rx="2.6" ry="4.5" fill="#bb0000" stroke="#fff" stroke-width="0.7"/>',
  CM: '<rect width="10" height="20" fill="#007a5e"/><rect x="10" width="10" height="20" fill="#ce1126"/><rect x="20" width="10" height="20" fill="#fcd116"/><polygon points="15,7.4 15.7,9.5 17.9,9.5 16.1,10.8 16.8,12.9 15,11.6 13.2,12.9 13.9,10.8 12.1,9.5 14.3,9.5" fill="#fcd116"/>',
  CI: '<rect width="10" height="20" fill="#f77f00"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#009e60"/>',
  SN: '<rect width="10" height="20" fill="#00853f"/><rect x="10" width="10" height="20" fill="#fdef42"/><rect x="20" width="10" height="20" fill="#e31b23"/><polygon points="15,7.4 15.7,9.5 17.9,9.5 16.1,10.8 16.8,12.9 15,11.6 13.2,12.9 13.9,10.8 12.1,9.5 14.3,9.5" fill="#00853f"/>',
  BJ: '<rect width="30" height="10" fill="#fcd116"/><rect y="10" width="30" height="10" fill="#e8112d"/><rect width="11.5" height="20" fill="#008751"/>',
  TG: '<rect width="30" height="20" fill="#006a4e"/><rect y="4" width="30" height="4" fill="#ffce00"/><rect y="12" width="30" height="4" fill="#ffce00"/><rect width="12" height="12" fill="#d21034"/><polygon points="6,3.2 6.7,5.3 8.9,5.3 7.1,6.6 7.8,8.7 6,7.4 4.2,8.7 4.9,6.6 3.1,5.3 5.3,5.3" fill="#fff"/>',
  SL: '<rect width="30" height="6.7" fill="#1eb53a"/><rect y="6.7" width="30" height="6.6" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#0072c6"/>',
  LR: '<rect width="30" height="20" fill="#bf0a30"/><path d="M0,3.6 H30 M0,7.2 H30 M0,10.8 H30 M0,14.4 H30 M0,18 H30" stroke="#fff" stroke-width="1.8"/><rect width="11" height="10.8" fill="#002868"/><polygon points="5.5,2.6 6.2,4.7 8.4,4.7 6.6,6 7.3,8.1 5.5,6.8 3.7,8.1 4.4,6 2.6,4.7 4.8,4.7" fill="#fff"/>',
  GM: '<rect width="30" height="6.5" fill="#ce1126"/><rect y="6.5" width="30" height="7" fill="#fff"/><rect y="7.8" width="30" height="4.4" fill="#0c1c8c"/><rect y="13.5" width="30" height="6.5" fill="#3a7728"/>',
  EG: '<rect width="30" height="6.7" fill="#ce1126"/><rect y="6.7" width="30" height="6.6" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#000"/><circle cx="15" cy="10" r="1.9" fill="#c09300"/>',
  MA: '<rect width="30" height="20" fill="#c1272d"/><polygon points="15,6.2 16.1,9.6 19.6,9.6 16.8,11.6 17.9,15 15,12.9 12.1,15 13.2,11.6 10.4,9.6 13.9,9.6" fill="none" stroke="#006233" stroke-width="1.2"/>',
  UG: '<rect width="30" height="3.33" fill="#000"/><rect y="3.33" width="30" height="3.33" fill="#fcdc04"/><rect y="6.66" width="30" height="3.34" fill="#d90000"/><rect y="10" width="30" height="3.33" fill="#000"/><rect y="13.33" width="30" height="3.33" fill="#fcdc04"/><rect y="16.66" width="30" height="3.34" fill="#d90000"/><circle cx="15" cy="10" r="3" fill="#fff"/><circle cx="15" cy="10" r="1.3" fill="#d90000"/>',
  TZ: '<polygon points="0,0 30,0 0,20" fill="#1eb53a"/><polygon points="30,0 30,20 0,20" fill="#00a3dd"/><path d="M0,20 L30,0" stroke="#fcd116" stroke-width="6"/><path d="M0,20 L30,0" stroke="#000" stroke-width="3.8"/>',
  RW: '<rect width="30" height="10" fill="#00a1de"/><rect y="10" width="30" height="5" fill="#fad201"/><rect y="15" width="30" height="5" fill="#20603d"/><circle cx="23.5" cy="4.8" r="2.1" fill="#e5be01"/>',
  ET: '<rect width="30" height="6.7" fill="#078930"/><rect y="6.7" width="30" height="6.6" fill="#fcdd09"/><rect y="13.3" width="30" height="6.7" fill="#da121a"/><circle cx="15" cy="10" r="3.4" fill="#0f47af"/><circle cx="15" cy="10" r="1.5" fill="none" stroke="#fcdd09" stroke-width="0.9"/>',
  FR: '<rect width="10" height="20" fill="#002395"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ed2939"/>',
  DE: '<rect width="30" height="6.7" fill="#000"/><rect y="6.7" width="30" height="6.6" fill="#dd0000"/><rect y="13.3" width="30" height="6.7" fill="#ffce00"/>',
  NL: '<rect width="30" height="6.7" fill="#ae1c28"/><rect y="6.7" width="30" height="6.6" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#21468b"/>',
  IE: '<rect width="10" height="20" fill="#169b62"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ff883e"/>',
  ES: '<rect width="30" height="5" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/><rect y="15" width="30" height="5" fill="#aa151b"/><rect x="7" y="7.8" width="3.2" height="4.4" rx="0.6" fill="#aa151b"/>',
  IT: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
  PT: '<rect width="12" height="20" fill="#006600"/><rect x="12" width="18" height="20" fill="#ff0000"/><circle cx="12" cy="10" r="3.3" fill="#ff0"/>',
  BE: '<rect width="10" height="20" fill="#000"/><rect x="10" width="10" height="20" fill="#fae042"/><rect x="20" width="10" height="20" fill="#ed2939"/>',
  SE: '<rect width="30" height="20" fill="#006aa7"/><rect x="9" width="4" height="20" fill="#fecc00"/><rect y="8" width="30" height="4" fill="#fecc00"/>',
  CH: '<rect width="30" height="20" fill="#d52b1e"/><rect x="13" y="4.5" width="4" height="11" fill="#fff"/><rect x="9.5" y="8" width="11" height="4" fill="#fff"/>',
  AE: '<rect width="30" height="6.7" fill="#00732f"/><rect y="6.7" width="30" height="6.6" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#000"/><rect width="8" height="20" fill="#ff0000"/>',
  SA: '<rect width="30" height="20" fill="#006c35"/><rect x="7" y="8" width="16" height="2" rx="1" fill="#fff"/><rect x="8.5" y="12" width="13" height="1.2" rx="0.6" fill="#fff"/>',
  QA: '<rect width="30" height="20" fill="#8d1b3d"/><polygon points="0,0 10,0 12.5,2.5 10,5 12.5,7.5 10,10 12.5,12.5 10,15 12.5,17.5 10,20 0,20" fill="#fff"/>',
  IN: '<rect width="30" height="6.7" fill="#ff9933"/><rect y="6.7" width="30" height="6.6" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#138808"/><circle cx="15" cy="10" r="2.2" fill="none" stroke="#000080" stroke-width="0.9"/>',
  AU: '<rect width="30" height="20" fill="#00008b"/><rect width="14" height="10" fill="#012169"/><path d="M0,0 L14,10 M14,0 L0,10" stroke="#fff" stroke-width="1.8"/><path d="M7,0 V10 M0,5 H14" stroke="#fff" stroke-width="2.6"/><path d="M7,0 V10 M0,5 H14" stroke="#c8102e" stroke-width="1.4"/><circle cx="22.5" cy="5.5" r="1.1" fill="#fff"/><circle cx="25.5" cy="9.5" r="1" fill="#fff"/><circle cx="21" cy="12" r="1.1" fill="#fff"/><circle cx="23.5" cy="15.5" r="1.2" fill="#fff"/><circle cx="7" cy="15" r="1.8" fill="#fff"/>',
  JM: '<rect width="30" height="20" fill="#009b3a"/><polygon points="0,0 13,10 0,20" fill="#000"/><polygon points="30,0 17,10 30,20" fill="#000"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#fed100" stroke-width="3.2"/>',
  TT: '<rect width="30" height="20" fill="#da1a35"/><path d="M2,0 L28,20" stroke="#fff" stroke-width="5.2"/><path d="M2,0 L28,20" stroke="#000" stroke-width="3.2"/>',
  BB: '<rect width="10" height="20" fill="#00267f"/><rect x="10" width="10" height="20" fill="#ffc726"/><rect x="20" width="10" height="20" fill="#00267f"/><path d="M15,6 V14 M12.5,8.5 V11.5 H17.5 V8.5" fill="none" stroke="#000" stroke-width="1.3"/>',
  BR: '<rect width="30" height="20" fill="#009c3b"/><polygon points="15,2.5 27,10 15,17.5 3,10" fill="#ffdf00"/><circle cx="15" cy="10" r="3.6" fill="#002776"/><path d="M11.7,9.5 Q15,8.4 18.4,10.5" fill="none" stroke="#fff" stroke-width="0.9"/>',
  MX: '<rect width="10" height="20" fill="#006847"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce1126"/><circle cx="15" cy="10" r="2.2" fill="#7c4d25"/>',
  JP: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.2" fill="#bc002d"/>',
  KR: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="4.4" fill="#cd2e3a"/><path d="M10.6,10 A4.4,4.4 0 0,0 19.4,10 A2.2,2.2 0 0,0 15,10 A2.2,2.2 0 0,1 10.6,10 Z" fill="#0047a0"/>',
  CN: '<rect width="30" height="20" fill="#de2910"/><polygon points="5.5,3.5 6.2,5.6 8.4,5.6 6.6,6.9 7.3,9 5.5,7.7 3.7,9 4.4,6.9 2.6,5.6 4.8,5.6" fill="#ffde00"/>',
};

export function renderFlagHtml(code, extraClass = '') {
  const cc = normalizeCountryCode(code);
  const name = getCountryName(cc);
  const body = FLAG_SVG_BODY[cc];
  const cls = extraClass ? `country-flag ${extraClass}` : 'country-flag';
  if (body) {
    return `<span class="${cls}" title="${name}" aria-label="${name}"><svg viewBox="0 0 30 20" width="18" height="12" aria-hidden="true">${body}</svg></span>`;
  }
  return `<span class="${cls} country-flag-code" title="${name}" aria-label="${name}">${cc}</span>`;
}

export function buildCountryOptionsHtml(selectedCode = 'NG') {
  const sel = normalizeCountryCode(selectedCode);
  return COUNTRIES.map(
    (c) =>
      `<option value="${c.code}" ${c.code === sel ? 'selected' : ''}>${countryCodeToEmoji(c.code)} ${c.name} (${c.code})</option>`
  ).join('');
}
