const API = 'http://localhost:4000/api';
const SESSION_ID = localStorage.getItem('mcbd_sid') || (() => {
  const id = 'sess_' + Math.random().toString(36).slice(2, 10);
  localStorage.setItem('mcbd_sid', id);
  return id;
})();

const EMOJI: Record<string, string> = {
  All: '✨', 'Emergency & Critical Care': '🚑', 'Pain & Fever': '🌡️', 'Gastric & Acidity': '🍽️', Antibiotics: '🦠',
  'Heart & BP': '❤️', Diabetes: '🩸', 'Allergy & Asthma': '🤧', 'Cough & Cold': '🤒',
  'Vitamins & Minerals': '💊', 'Skin & Dermatology': '🧴', 'Mental & Nerve': '🧠',
  'Thyroid & Hormone': '🦋', 'Eye & Ear Care': '👁️', 'Liver Care': '🫀',
  'Kidney & Urology': '💧', 'Bone & Joint': '🦴', "Women's Health": '🌸',
  'Antiparasitic & ORS': '🥤'
};

let state = { q: '', category: 'All', rx: 'all', sort: 'name', page: 1, hasMore: false };
let selectedPayment = 'bkash';

const headers = () => ({ 'Content-Type': 'application/json', 'x-session-id': SESSION_ID });

function showToast(msg: string) {
  const t = document.getElementById('toast')!;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 1800);
}

function companyColor(co: string) {
  let h = 0;
  for (const ch of co) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 62% 42%)`;
}

function studioPackSvg(m: any) {
  const isActilyse = m.brand.toLowerCase().includes('actilyse');
  const c = isActilyse ? '#65a30d' : (m.emergency ? '#dc2626' : companyColor(m.company));
  const cDark = isActilyse ? '#3f6212' : c;
  const uid = 'g' + String(m.id).replace(/[^a-zA-Z0-9]/g, '');
  const brandShort = m.brand.slice(0, 15);
  const genShort = m.generic.slice(0, 22);
  const coShort = m.company.split('(')[0].trim().slice(0, 18).toUpperCase();
  const form = (m.form || 'Tablet').toLowerCase();

  const defs = `<defs>
    <linearGradient id="${uid}side" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#dbe3ec"/><stop offset="100%" stop-color="#f8fafc"/>
    </linearGradient>
    <linearGradient id="${uid}foil" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/><stop offset="48%" stop-color="#cbd5e1"/><stop offset="100%" stop-color="#94a3b8"/>
    </linearGradient>
    <linearGradient id="${uid}glass" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#e2e8f0" stop-opacity="0.9"/>
      <stop offset="30%" stop-color="#ffffff" stop-opacity="0.95"/>
      <stop offset="75%" stop-color="#cbd5e1" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="#94a3b8" stop-opacity="0.85"/>
    </linearGradient>
    <linearGradient id="${uid}amber" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#78350f"/><stop offset="35%" stop-color="#b45309"/><stop offset="80%" stop-color="#78350f"/><stop offset="100%" stop-color="#451a03"/>
    </linearGradient>
    <filter id="${uid}sh" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.18"/>
    </filter>
  </defs>
  <ellipse cx="132" cy="164" rx="96" ry="10" fill="#0f172a" opacity="0.11"/>`;

  // 1. IV INFUSION / INJECTION (Actilyse Therapie-Set Box + 2 Glass Vials + Transfer Cannula)
  if (form.includes('infusion') || form.includes('injection')) {
    return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">${defs}
      <!-- 3D Horizontal Therapy-Set Box -->
      <g filter="url(#${uid}sh)">
        <polygon points="24,42 46,32 46,126 24,136" fill="url(#${uid}side)" stroke="#cbd5e1" stroke-width="0.7"/>
        <polygon points="24,42 46,32 162,32 140,42" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="0.6"/>
        <rect x="46" y="32" width="116" height="94" rx="2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.8"/>
        <!-- Segmented color header like Actilyse -->
        <rect x="46" y="32" width="44" height="34" fill="${cDark}"/>
        <rect x="90" y="32" width="38" height="34" fill="${c}"/>
        <rect x="128" y="32" width="34" height="34" fill="${c}" opacity="0.75"/>
        <text x="54" y="82" font-size="11.5" font-weight="800" fill="#0f172a" font-family="system-ui">${brandShort}</text>
        <text x="54" y="94" font-size="7" fill="#475569" font-family="system-ui">${genShort} · ${m.strength}</text>
        <text x="54" y="106" font-size="6.5" font-weight="700" fill="${cDark}" font-family="system-ui">${m.form}</text>
        <text x="54" y="119" font-size="6" fill="#64748b" font-family="system-ui">${coShort}</text>
      </g>
      <!-- Vial 1 (Sterile Water) -->
      <g filter="url(#${uid}sh)" transform="translate(152, 68)">
        <rect x="10" y="0" width="18" height="6" rx="2" fill="#2563eb"/>
        <rect x="12" y="6" width="14" height="8" fill="#cbd5e1"/>
        <rect x="4" y="14" width="30" height="72" rx="6" fill="url(#${uid}glass)" stroke="#94a3b8" stroke-width="0.8"/>
        <rect x="6" y="32" width="26" height="38" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.5"/>
        <rect x="6" y="32" width="5" height="38" fill="${cDark}"/>
        <text x="14" y="47" font-size="5" font-weight="700" fill="#0f172a" font-family="system-ui">Water</text>
        <text x="14" y="55" font-size="4.5" fill="#475569" font-family="system-ui">50 ml</text>
      </g>
      <!-- Vial 2 (Active Drug) -->
      <g filter="url(#${uid}sh)" transform="translate(190, 68)">
        <rect x="10" y="0" width="18" height="6" rx="2" fill="${c}"/>
        <rect x="12" y="6" width="14" height="8" fill="#cbd5e1"/>
        <rect x="4" y="14" width="30" height="72" rx="6" fill="url(#${uid}glass)" stroke="#94a3b8" stroke-width="0.8"/>
        <rect x="6" y="32" width="26" height="38" rx="2" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.5"/>
        <rect x="6" y="32" width="5" height="38" fill="${c}"/>
        <text x="13" y="47" font-size="4.8" font-weight="800" fill="#0f172a" font-family="system-ui">${brandShort.slice(0, 7)}</text>
        <text x="13" y="56" font-size="4.5" fill="#475569" font-family="system-ui">${m.strength.slice(0, 8)}</text>
      </g>
      <!-- Transfer Cannula -->
      <g transform="translate(232, 86)" opacity="0.9">
        <rect x="4" y="0" width="4" height="58" rx="2" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.6"/>
        <rect x="0" y="24" width="12" height="5" rx="2" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.6"/>
      </g>
    </svg>`;
  }

  // 2. SYRUP / SOLUTION (3D Carton + Amber Glass Bottle)
  if (form.includes('syrup') || form.includes('solution')) {
    return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">${defs}
      <g filter="url(#${uid}sh)">
        <polygon points="48,22 66,14 66,142 48,150" fill="url(#${uid}side)" stroke="#cbd5e1" stroke-width="0.7"/>
        <polygon points="48,22 66,14 148,14 130,22" fill="${c}"/>
        <rect x="66" y="14" width="82" height="128" rx="2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.8"/>
        <rect x="66" y="112" width="82" height="30" fill="${c}"/>
        <text x="142" y="28" text-anchor="end" font-size="6" font-weight="700" fill="#64748b" font-family="system-ui">${coShort}</text>
        <text x="73" y="56" font-size="11.5" font-weight="800" fill="${c}" font-family="system-ui">${brandShort}</text>
        <text x="73" y="69" font-size="6.5" fill="#475569" font-family="system-ui">${genShort}</text>
        <text x="73" y="81" font-size="7" font-weight="700" fill="#0f172a" font-family="system-ui">${m.strength}</text>
        <text x="73" y="130" font-size="7.5" font-weight="700" fill="#ffffff" font-family="system-ui">${m.form}</text>
      </g>
      <!-- Amber Glass Bottle -->
      <g filter="url(#${uid}sh)" transform="translate(154, 42)">
        <rect x="16" y="0" width="22" height="14" rx="3" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.7"/>
        <path d="M18,14 L36,14 L46,32 L46,104 C46,108 42,110 38,110 L16,110 C12,110 8,108 8,104 L8,32 Z" fill="url(#${uid}amber)"/>
        <rect x="10" y="42" width="34" height="48" rx="2" fill="#ffffff"/>
        <rect x="10" y="42" width="34" height="12" fill="${c}"/>
        <text x="27" y="51" text-anchor="middle" font-size="6.5" font-weight="800" fill="#ffffff" font-family="system-ui">${brandShort.slice(0, 8)}</text>
        <text x="27" y="68" text-anchor="middle" font-size="6" font-weight="700" fill="#0f172a" font-family="system-ui">${m.strength.slice(0, 10)}</text>
        <text x="27" y="79" text-anchor="middle" font-size="5.5" fill="#64748b" font-family="system-ui">${m.form}</text>
      </g>
    </svg>`;
  }

  // 3. INHALER / SPRAY
  if (form.includes('inhaler') || form.includes('spray')) {
    return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">${defs}
      <g filter="url(#${uid}sh)">
        <polygon points="44,24 62,16 62,140 44,148" fill="url(#${uid}side)" stroke="#cbd5e1" stroke-width="0.7"/>
        <polygon points="44,24 62,16 146,16 128,24" fill="${c}"/>
        <rect x="62" y="16" width="84" height="124" rx="2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.8"/>
        <rect x="62" y="112" width="84" height="28" fill="${c}"/>
        <text x="70" y="58" font-size="11" font-weight="800" fill="${c}" font-family="system-ui">${brandShort}</text>
        <text x="70" y="71" font-size="6.5" fill="#475569" font-family="system-ui">${genShort}</text>
        <text x="70" y="83" font-size="7" font-weight="700" fill="#0f172a" font-family="system-ui">${m.strength}</text>
        <text x="70" y="129" font-size="7.5" font-weight="700" fill="#ffffff" font-family="system-ui">${m.form}</text>
      </g>
      <!-- MDI Inhaler Device -->
      <g filter="url(#${uid}sh)" transform="translate(154, 48)">
        <rect x="18" y="0" width="22" height="36" rx="4" fill="#cbd5e1" stroke="#94a3b8" stroke-width="0.8"/>
        <path d="M12,26 L46,26 L46,84 C46,96 38,104 26,104 L6,104 L6,78 L12,78 Z" fill="${c}"/>
        <rect x="2" y="78" width="12" height="26" rx="3" fill="#1e293b"/>
        <rect x="18" y="42" width="22" height="28" rx="3" fill="#ffffff" opacity="0.9"/>
        <text x="29" y="59" text-anchor="middle" font-size="5.5" font-weight="800" fill="${c}" font-family="system-ui">${brandShort.slice(0, 6)}</text>
      </g>
    </svg>`;
  }

  // 4. CREAM / OINTMENT (3D Horizontal Box + Aluminum Tube)
  if (form.includes('cream') || form.includes('ointment')) {
    return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">${defs}
      <g filter="url(#${uid}sh)">
        <polygon points="28,48 46,38 46,104 28,114" fill="url(#${uid}side)" stroke="#cbd5e1" stroke-width="0.7"/>
        <polygon points="28,48 46,38 196,38 178,48" fill="${c}"/>
        <rect x="46" y="38" width="150" height="66" rx="2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.8"/>
        <rect x="46" y="38" width="38" height="66" fill="${c}"/>
        <text x="92" y="64" font-size="12" font-weight="800" fill="${c}" font-family="system-ui">${brandShort}</text>
        <text x="92" y="78" font-size="7" fill="#475569" font-family="system-ui">${genShort} · ${m.strength}</text>
        <text x="92" y="92" font-size="6.5" fill="#64748b" font-family="system-ui">${coShort}</text>
      </g>
      <!-- Medicine Tube -->
      <g filter="url(#${uid}sh)" transform="translate(66, 112)">
        <polygon points="0,8 118,2 118,34 0,28" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8"/>
        <polygon points="0,8 34,6 34,30 0,28" fill="${c}"/>
        <rect x="118" y="9" width="16" height="18" rx="3" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
        <text x="42" y="21" font-size="8.5" font-weight="800" fill="${c}" font-family="system-ui">${brandShort.slice(0, 12)}</text>
      </g>
    </svg>`;
  }

  // 5. DROPS (3D Box + Dropper Bottle)
  if (form.includes('drop')) {
    return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">${defs}
      <g filter="url(#${uid}sh)">
        <polygon points="50,26 68,18 68,140 50,148" fill="url(#${uid}side)" stroke="#cbd5e1" stroke-width="0.7"/>
        <polygon points="50,26 68,18 144,18 126,26" fill="${c}"/>
        <rect x="68" y="18" width="76" height="122" rx="2" fill="#ffffff" stroke="#e2e8f0" stroke-width="0.8"/>
        <rect x="68" y="112" width="76" height="28" fill="${c}"/>
        <text x="74" y="58" font-size="11" font-weight="800" fill="${c}" font-family="system-ui">${brandShort}</text>
        <text x="74" y="71" font-size="6.5" fill="#475569" font-family="system-ui">${genShort}</text>
        <text x="74" y="83" font-size="7" font-weight="700" fill="#0f172a" font-family="system-ui">${m.strength}</text>
        <text x="74" y="129" font-size="7.5" font-weight="700" fill="#ffffff" font-family="system-ui">Sterile Drops</text>
      </g>
      <g filter="url(#${uid}sh)" transform="translate(158, 64)">
        <polygon points="18,0 26,0 30,22 14,22" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.8"/>
        <rect x="8" y="22" width="28" height="66" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.9"/>
        <rect x="10" y="38" width="24" height="36" fill="${c}" opacity="0.15"/>
        <rect x="10" y="38" width="24" height="10" fill="${c}"/>
        <text x="22" y="45" text-anchor="middle" font-size="5.5" font-weight="800" fill="#ffffff" font-family="system-ui">${brandShort.slice(0, 7)}</text>
      </g>
    </svg>`;
  }

  // 6. DEFAULT: TABLET / CAPSULE / POWDER (MedEx Horizontal 3D Carton + Double Overlapping Metallic Blister Packs like Rosuva / Atova / Fosibon-DK)
  const isCap = form.includes('capsule');
  return `<svg viewBox="0 0 260 180" xmlns="http://www.w3.org/2000/svg">${defs}
    <!-- 3D Landscape Pharmacy Carton -->
    <g filter="url(#${uid}sh)">
      <polygon points="28,32 48,22 48,116 28,126" fill="url(#${uid}side)" stroke="#cbd5e1" stroke-width="0.7"/>
      <polygon points="28,32 48,22 224,22 204,32" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.6"/>
      <rect x="48" y="22" width="176" height="94" rx="3" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.8"/>
      <!-- Top wave/ribbon brand accent like Fosibon-DK / Atova -->
      <path d="M48,22 L224,22 L224,52 Q160,38 110,56 Q72,68 48,54 Z" fill="${c}"/>
      <text x="216" y="38" text-anchor="end" font-size="8" font-weight="700" fill="#ffffff" font-family="system-ui">${m.stripSize === 1 ? '1 Pack' : (m.stripSize * 3) + ' ' + m.form + 's'}</text>
      <text x="58" y="45" font-size="14" font-weight="800" fill="#ffffff" font-family="system-ui">${brandShort}</text>
      <text x="58" y="74" font-size="8" font-weight="700" fill="#0f172a" font-family="system-ui">${genShort}</text>
      <text x="58" y="86" font-size="7.5" fill="#475569" font-family="system-ui">${m.strength} · ${m.form}</text>
      <text x="58" y="104" font-size="6.5" font-weight="700" fill="#64748b" font-family="system-ui">${coShort}</text>
      ${m.rxRequired ? `<rect x="196" y="94" width="20" height="13" rx="3" fill="#ffedd5" stroke="#fdba74" stroke-width="0.6"/><text x="206" y="103" text-anchor="middle" font-size="7.5" font-weight="800" fill="#c2410c" font-family="system-ui">Rx</text>` : ''}
    </g>

    <!-- Bottom Metallic Blister Pack (angled) -->
    <g transform="translate(36, 118) rotate(3)" filter="url(#${uid}sh)">
      <rect x="0" y="0" width="188" height="36" rx="6" fill="url(#${uid}foil)" stroke="#94a3b8" stroke-width="0.8"/>
      ${[0,1,2,3,4].map(i => isCap
        ? `<g transform="translate(${22 + i * 36}, 18) rotate(-20)"><rect x="-10" y="-5" width="10" height="10" rx="5" fill="${c}"/><rect x="0" y="-5" width="10" height="10" rx="5" fill="#ffffff" stroke="#94a3b8" stroke-width="0.6"/></g>`
        : `<ellipse cx="${22 + i * 36}" cy="18" rx="12" ry="8" fill="#ffffff" stroke="#94a3b8" stroke-width="0.8"/><ellipse cx="${22 + i * 36}" cy="18" rx="7" ry="4.5" fill="${c}" opacity="0.22"/>`
      ).join('')}
    </g>

    <!-- Top Foil Backing Strip Overlapping (like Fosibon-DK / Rosuva) -->
    <g transform="translate(52, 98) rotate(-4)" filter="url(#${uid}sh)">
      <rect x="0" y="0" width="174" height="28" rx="5" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.8"/>
      <rect x="0" y="0" width="174" height="5" rx="2" fill="${c}"/>
      <text x="16" y="18" font-size="8.5" font-weight="800" fill="${c}" font-family="system-ui">${brandShort.slice(0, 12)}</text>
      <text x="100" y="18" font-size="7" font-weight="700" fill="#334155" font-family="system-ui">${m.strength}</text>
      <text x="164" y="18" text-anchor="end" font-size="6.5" fill="#64748b" font-family="system-ui">${coShort.slice(0, 10)}</text>
    </g>
  </svg>`;
}

function renderMedia(m: any) {
  const fallback = studioPackSvg(m);
  if (!m.imageUrl) return fallback;
  return `<img src="${m.imageUrl}" alt="${m.brand}" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block';" /><div style="display:none;width:100%;height:100%">${fallback}</div>`;
}

async function loadMeta() {
  const res = await fetch(`${API}/meta`);
  const meta = await res.json();
  document.getElementById('statMeds')!.textContent = `${meta.totalMedicines}+`;
  document.getElementById('statGens')!.textContent = `${meta.genericsCount}+`;

  const chipsEl = document.getElementById('chips')!;
  chipsEl.innerHTML = meta.categories.map((c: string) =>
    `<button class="chip ${c === state.category ? 'active' : ''}" data-cat="${c}">${EMOJI[c] || '💊'} ${c}</button>`
  ).join('');
}

async function loadMedicines(append = false) {
  const params = new URLSearchParams({
    q: state.q, category: state.category, rx: state.rx,
    sort: state.sort, page: String(state.page), limit: '24'
  });
  const res = await fetch(`${API}/medicines?${params}`);
  const data = await res.json();
  state.hasMore = data.hasMore;

  document.getElementById('resultCount')!.textContent =
    `Showing ${Math.min(state.page * 24, data.total)} of ${data.total} medicines`;

  const grid = document.getElementById('grid')!;
  const html = data.items.map((m: any) => {
    const stripPrice = (m.pricePerUnit * m.stripSize).toFixed(0);
    return `
      <div class="card">
        <div class="product-media" data-view="${m.id}">${renderMedia(m)}</div>
        <div>
          <span class="badge">${m.category}</span>
          ${m.emergency ? '<span class="badge em">🚑 Emergency</span>' : ''} ${m.rxRequired ? '<span class="badge rx">Rx</span>' : ''}
        </div>
        <h3 style="margin:2px 0 0;font-size:16px">${m.brand} <small style="color:var(--muted)">${m.strength}</small></h3>
        <div style="font-size:13px;color:var(--primary);cursor:pointer;text-decoration:underline" data-view="${m.id}">${m.generic} · ${m.form}</div>
        <div style="font-size:12px;color:var(--muted)">By ${m.company}</div>
        <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center;padding-top:8px">
          <div>
            <strong style="font-size:18px">৳${stripPrice}</strong>
            <div style="font-size:11px;color:var(--muted)">per ${m.stripSize === 1 ? 'pack' : `strip (${m.stripSize})`}</div>
          </div>
          <button class="btn" data-add="${m.id}">Add</button>
        </div>
      </div>
    `;
  }).join('');

  if (append) grid.insertAdjacentHTML('beforeend', html);
  else grid.innerHTML = html || '<p style="grid-column:1/-1;text-align:center;color:var(--muted);padding:40px">No medicines matched your search.</p>';

  const moreBtn = document.getElementById('loadMoreBtn')!;
  moreBtn.style.display = state.hasMore ? 'inline-block' : 'none';
}

let modalLangBn = false;
let currentModalMedId = '';

const BN_LABELS: Record<string, string> = {
  Indications: 'নির্দেশনা',
  Pharmacology: 'ফার্মাকোলজি',
  'Dosage & Administration': 'মাত্রা ও সেবনবিধি',
  Interaction: 'ইন্টারঅ্যাকশন',
  Contraindications: 'প্রতিনির্দেশনা',
  'Side Effects': 'পার্শ্বপ্রতিক্রিয়া',
  'Pregnancy & Lactation': 'গর্ভাবস্থা ও স্তন্যদান',
  'Precautions & Warnings': 'সতর্কতা',
  'Overdose Effects': 'অতিমাত্রার প্রভাব',
  'Therapeutic Class': 'থেরাপিউটিক ক্লাস',
  'Storage Conditions': 'সংরক্ষণ',
  'Common Questions': 'সাধারণ প্রশ্ন',
  'Quick Tips': 'দ্রুত পরামর্শ',
  'Alternate Brands': 'বিকল্প ব্র্যান্ড'
};

const L = (k: string) => (modalLangBn && BN_LABELS[k] ? BN_LABELS[k] : k);

async function openMedicineModal(id: string) {
  currentModalMedId = id;
  const res = await fetch(`${API}/medicines/${id}`);
  const { medicine: m, alternates, otherStrengths, monograph: mg } = await res.json();

  const modalEl = document.querySelector('#modalOverlay .modal')!;
  modalEl.classList.add('wide');
  document.getElementById('modalTitle')!.textContent = `${m.brand} ${m.strength} (${m.form})`;

  const stripPrice = (m.pricePerUnit * m.stripSize).toFixed(2);
  const pack3Price = (m.pricePerUnit * m.stripSize * 3).toFixed(2);
  const indList = modalLangBn && mg.indicationsBn ? mg.indicationsBn : mg.indications;

  document.getElementById('modalBody')!.innerHTML = `
    <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:12px">
      <div style="flex:1 1 260px">
        <div class="product-media" style="height:200px">${renderMedia(m)}</div>
        <div style="display:flex;gap:8px;align-items:center;margin-top:8px;flex-wrap:wrap">
          <label class="ghost" style="font-size:12px;padding:5px 10px;cursor:pointer">
            📷 Upload Real Photo
            <input type="file" id="uploadRealImg" data-medid="${m.id}" accept="image/*" style="display:none" />
          </label>
        </div>
      </div>
      <div style="flex:1.4 1 280px">
        <div style="font-size:17px;font-weight:700;color:var(--primary)">${modalLangBn && mg.bnName ? mg.bnName : m.generic}</div>
        <div style="font-size:13px;color:var(--muted);margin:2px 0">${m.strength} · ${m.form}</div>
        <div style="font-size:13px;color:var(--muted)">${m.company}</div>
        <div style="margin:10px 0;font-size:14px">
          Unit Price: <strong>৳${m.pricePerUnit.toFixed(2)}</strong>
          ${m.stripSize > 1 ? `<span style="color:var(--muted)"> (3 × ${m.stripSize}: ৳${pack3Price})</span><br>Strip Price: <strong>৳${stripPrice}</strong>` : ''}
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">
          <span class="badge">${m.category}</span>
          ${m.emergency ? '<span class="badge em">🚑 Emergency</span>' : ''}
          ${m.rxRequired ? '<span class="badge rx">Prescription Required</span>' : '<span class="badge">OTC / No Rx</span>'}
        </div>
        ${otherStrengths.length ? `<div style="font-size:12px;color:var(--muted);margin:8px 0">Also available as: ${otherStrengths.map((o: any) => `<button class="chip" style="padding:3px 9px;font-size:11px" data-view="${o.id}">${o.strength}</button>`).join(' ')}</div>` : ''}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <button class="btn" data-add="${m.id}">Add to Cart</button>
          <button class="ghost" id="toggleLangBtn">${modalLangBn ? 'View in English' : 'বাংলায় দেখুন'}</button>
        </div>
      </div>
    </div>

    <div class="mono-sec"><h4>${L('Indications')}</h4><ul>${indList.map((x: string) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="mono-sec"><h4>${L('Pharmacology')}</h4><p>${mg.pharmacology}</p></div>
    <div class="mono-sec"><h4>${L('Dosage & Administration')}</h4><p>${mg.dosage}</p></div>
    <div class="mono-sec"><h4>${L('Interaction')}</h4><ul>${mg.interaction.map((x: string) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="mono-sec"><h4>${L('Contraindications')}</h4><p>${mg.contraindications}</p></div>
    <div class="mono-sec"><h4>${L('Side Effects')}</h4><p>${mg.sideEffects}</p></div>
    <div class="mono-sec"><h4>${L('Pregnancy & Lactation')}</h4><p>${mg.pregnancy}</p></div>
    <div class="mono-sec"><h4>${L('Precautions & Warnings')}</h4><p>${mg.precautions}</p></div>
    <div class="mono-sec"><h4>${L('Overdose Effects')}</h4><p>${mg.overdose}</p></div>
    <div class="mono-sec"><h4>${L('Therapeutic Class')}</h4><p>${mg.therapeuticClass} ${mg.formula ? `<br><span style="color:var(--muted)">Molecular Formula: ${mg.formula}</span>` : ''}</p></div>
    <div class="mono-sec"><h4>${L('Storage Conditions')}</h4><p>${mg.storage}</p></div>
    <div class="mono-sec"><h4>${L('Quick Tips')}</h4><ul>${mg.quickTips.map((x: string) => `<li>${x}</li>`).join('')}</ul></div>
    <div class="mono-sec"><h4>${L('Common Questions')}</h4>
      <p><strong>What is ${m.brand} ${m.strength} ${m.form}?</strong><br>${m.brand} contains ${m.generic}, a ${mg.therapeuticClass}.</p>
      <p><strong>What is ${m.brand} used for?</strong><br>${mg.indications[0]}</p>
    </div>

    <div class="mono-sec">
      <h4>${L('Alternate Brands')} (${alternates.length})</h4>
      <table>
        <tr><th>Brand</th><th>Company</th><th>Strip Price</th><th></th></tr>
        ${alternates.map((a: any, i: number) => `
          <tr>
            <td><strong>${a.brand}</strong> ${i === 0 && alternates.length > 1 ? '<span class="badge">Cheapest</span>' : ''}</td>
            <td>${a.company}</td>
            <td>৳${(a.pricePerUnit * a.stripSize).toFixed(0)}</td>
            <td><button class="btn" style="padding:5px 10px;font-size:12px" data-add="${a.id}">Add</button></td>
          </tr>
        `).join('')}
      </table>
    </div>
    <div class="mono-note">* রেজিস্টার্ড চিকিৎসকের পরামর্শ মোতাবেক ঔষধ সেবন করুন। General clinical reference only, not a substitute for professional medical advice.</div>
  `;

  document.getElementById('toggleLangBtn')!.onclick = () => {
    modalLangBn = !modalLangBn;
    openMedicineModal(currentModalMedId);
  };

  document.getElementById('modalOverlay')!.classList.add('open');
}

async function openOrdersModal() {
  const res = await fetch(`${API}/orders`, { headers: headers() });
  const { orders } = await res.json();
  document.getElementById('modalTitle')!.textContent = `Your Orders (${orders.length})`;
  document.getElementById('modalBody')!.innerHTML = orders.length
    ? orders.map((o: any) => `
      <div style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-top:10px">
        <div style="display:flex;justify-content:space-between">
          <strong>${o.orderId}</strong>
          <span class="badge">${o.payment.method.toUpperCase()} · ${o.payment.status}</span>
        </div>
        <div style="font-size:12px;color:var(--muted);margin:4px 0">TrxID: ${o.payment.transactionId}</div>
        <div style="font-size:13px">${o.items.map((i: any) => `${i.brand} ×${i.quantityStrips}`).join(', ')}</div>
        <div style="font-weight:700;margin-top:6px">Total: ৳${o.total}</div>
      </div>
    `).join('')
    : '<p style="color:var(--muted)">No orders placed yet.</p>';
  document.getElementById('modalOverlay')!.classList.add('open');
}

async function refreshCart(keepReceipt = false) {
  const res = await fetch(`${API}/cart`, { headers: headers() });
  const cart = await res.json();

  lastCartTotal = cart.total || 0;
  const totalQty = cart.items.reduce((s: number, i: any) => s + i.quantityStrips, 0);
  document.getElementById('cartCount')!.textContent = String(totalQty);

  const receiptEl = document.getElementById('orderReceipt')!;
  const itemsEl = document.getElementById('cartItems')!;
  const sumEl = document.getElementById('cartSummary')!;
  const formEl = document.getElementById('checkoutForm') as HTMLFormElement;
  const rxBox = document.getElementById('rxBox')!;

  if (!keepReceipt) receiptEl.style.display = 'none';

  if (!cart.items.length) {
    itemsEl.innerHTML = keepReceipt ? '' : '<p style="color:var(--muted);text-align:center;padding:30px 0">🛒 Your cart is empty.<br>Add medicines to get started.</p>';
    sumEl.innerHTML = '';
    formEl.style.display = 'none';
    return;
  }

  formEl.style.display = 'block';
  rxBox.style.display = cart.hasRx ? 'block' : 'none';
  document.getElementById('checkoutErr')!.textContent = '';

  itemsEl.innerHTML = cart.items.map((i: any) => `
    <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">
      <div>
        <strong>${i.med.brand}</strong> <small style="color:var(--muted)">${i.med.strength}</small>
        <div style="font-size:12px;color:var(--muted)">৳${i.stripPrice} × ${i.quantityStrips}</div>
      </div>
      <div style="display:flex;align-items:center;gap:6px">
        <button class="ghost" style="padding:3px 9px" data-dec="${i.medicineId}">−</button>
        <strong>${i.quantityStrips}</strong>
        <button class="ghost" style="padding:3px 9px" data-add="${i.medicineId}">+</button>
        <strong style="min-width:52px;text-align:right">৳${i.lineTotal}</strong>
      </div>
    </div>
  `).join('');

  const pct = Math.min(100, (cart.subtotal / 500) * 100);
  sumEl.innerHTML = `
    <div style="font-size:12px;color:var(--muted)">
      ${cart.subtotal >= 500 ? '🎉 You unlocked Free Delivery!' : `Add ৳${(500 - cart.subtotal).toFixed(0)} more for Free Delivery`}
    </div>
    <div class="free-bar"><i style="width:${pct}%"></i></div>
    <div style="font-size:14px;display:grid;gap:4px">
      <div style="display:flex;justify-content:space-between"><span>Subtotal</span><span>৳${cart.subtotal}</span></div>
      <div style="display:flex;justify-content:space-between"><span>Delivery</span><span>${cart.deliveryFee ? '৳' + cart.deliveryFee : 'Free'}</span></div>
      <div style="display:flex;justify-content:space-between;font-size:17px;font-weight:800;margin-top:4px"><span>Total</span><span>৳${cart.total}</span></div>
    </div>
  `;
}

function renderPaymentFields() {
  const box = document.getElementById('payDynamicFields')!;
  if (['bkash', 'nagad', 'rocket'].includes(selectedPayment)) {
    box.innerHTML = `<input class="field" id="walletNum" placeholder="${selectedPayment.toUpperCase()} Wallet Number (01XXXXXXXXX)" required />`;
  } else if (selectedPayment === 'internet_banking') {
    box.innerHTML = `
      <select class="field" id="bankName">
        <option value="City Touch">City Bank (City Touch)</option>
        <option value="EBL Skybanking">Eastern Bank (Skybanking)</option>
        <option value="BRAC Astha">BRAC Bank (Astha)</option>
        <option value="DBBL Nexus">Dutch-Bangla (NexusPay)</option>
      </select>`;
  } else if (selectedPayment === 'card') {
    box.innerHTML = `<input class="field" id="cardLast4" maxlength="4" placeholder="Last 4 digits (Demo SSLCommerz 3DS)" required />`;
  } else {
    box.innerHTML = `<p style="font-size:12px;color:var(--muted)">Pay cash when the rider delivers your order.</p>`;
  }
}

document.addEventListener('click', async (e) => {
  const target = (e.target as HTMLElement).closest('[data-add],[data-dec],[data-pay],[data-cat],[data-rx],[data-view]') as HTMLElement | null;
  if (!target) return;

  if (target.dataset.add) {
    await fetch(`${API}/cart`, { method: 'POST', headers: headers(), body: JSON.stringify({ medicineId: target.dataset.add, delta: 1 }) });
    showToast('Added to cart ✓');
    refreshCart();
  } else if (target.dataset.dec) {
    await fetch(`${API}/cart`, { method: 'POST', headers: headers(), body: JSON.stringify({ medicineId: target.dataset.dec, delta: -1 }) });
    refreshCart();
  } else if (target.dataset.pay) {
    selectedPayment = target.dataset.pay;
    document.querySelectorAll('.pay-opt').forEach((b) => b.classList.toggle('active', b === target));
    renderPaymentFields();
  } else if (target.dataset.cat) {
    state.category = target.dataset.cat;
    state.page = 1;
    document.querySelectorAll('.chip').forEach((b) => b.classList.toggle('active', b === target));
    loadMedicines();
  } else if (target.dataset.rx) {
    state.rx = target.dataset.rx;
    state.page = 1;
    document.querySelectorAll('#rxSeg button').forEach((b) => b.classList.toggle('active', b === target));
    loadMedicines();
  } else if (target.dataset.view) {
    openMedicineModal(target.dataset.view);
  }
});

document.getElementById('openCart')!.onclick = () => { document.getElementById('drawer')!.classList.add('open'); refreshCart(); };
document.getElementById('closeCart')!.onclick = () => document.getElementById('drawer')!.classList.remove('open');
document.getElementById('closeModal')!.onclick = () => document.getElementById('modalOverlay')!.classList.remove('open');
document.getElementById('ordersBtn')!.onclick = () => openOrdersModal();
document.getElementById('themeBtn')!.onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
};
document.getElementById('loadMoreBtn')!.onclick = () => { state.page += 1; loadMedicines(true); };

let searchTimer: any;
document.getElementById('search')!.addEventListener('input', (e) => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    state.q = (e.target as HTMLInputElement).value;
    state.page = 1;
    loadMedicines();
  }, 200);
});

document.getElementById('sortSelect')!.addEventListener('change', (e) => {
  state.sort = (e.target as HTMLSelectElement).value;
  state.page = 1;
  loadMedicines();
});

let pendingPayload: any = null;
let lastCartTotal = 0;

async function finalizeCheckout(payload: any) {
  const errEl = document.getElementById('checkoutErr')!;
  const btn = document.getElementById('submitOrderBtn') as HTMLButtonElement;
  errEl.textContent = '';
  btn.disabled = true;
  btn.textContent = 'Processing...';

  try {
    const res = await fetch(`${API}/checkout`, { method: 'POST', headers: headers(), body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) {
      errEl.textContent = data.error || 'Checkout failed';
      return false;
    }

    document.getElementById('payGatewayOverlay')!.classList.remove('open');
    const receipt = document.getElementById('orderReceipt')!;
    receipt.style.display = 'block';
    receipt.innerHTML = `
      <div style="text-align:center;padding:12px 0">
        <div style="font-size:44px">✅</div>
        <h3 style="margin:6px 0">Order ${data.order.orderId} Confirmed!</h3>
        <div style="font-size:13px;color:var(--muted)">TrxID: <strong>${data.order.payment.transactionId}</strong></div>
        <p style="font-size:13px;color:var(--primary)">${data.paymentInstructions}</p>
        <div class="tracker" id="liveTracker">
          <div class="done"><i>1</i>Confirmed</div>
          <div><i>2</i>Packed</div>
          <div><i>3</i>On the way</div>
          <div><i>4</i>Delivered</div>
        </div>
        <button class="btn" id="continueShopBtn" style="width:100%">Continue Shopping</button>
      </div>
    `;
    document.getElementById('continueShopBtn')!.onclick = () => {
      document.getElementById('drawer')!.classList.remove('open');
      refreshCart();
    };
    const steps = Array.from(document.querySelectorAll('#liveTracker div'));
    let step = 1;
    const iv = setInterval(() => {
      if (step >= steps.length) { clearInterval(iv); return; }
      steps[step++].classList.add('done');
    }, 1500);

    (document.getElementById('checkoutForm') as HTMLFormElement).reset();
    refreshCart(true);
    return true;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm & Pay';
  }
}

function openPaymentGateway(payload: any) {
  pendingPayload = payload;
  const overlay = document.getElementById('payGatewayOverlay')!;
  const title = document.getElementById('payGatewayTitle')!;
  const body = document.getElementById('payGatewayBody')!;

  const colors: Record<string, string> = {
    bkash: '#e2136e', nagad: '#f6921e', rocket: '#8c3494',
    card: '#0284c7', internet_banking: '#059669'
  };
  const accent = colors[payload.paymentMethod] || '#059669';
  const label = payload.paymentMethod.replace('_', ' ').toUpperCase();
  title.innerHTML = `<span style="color:${accent}">●</span> ${label} Payment Gateway`;

  if (['bkash', 'nagad', 'rocket'].includes(payload.paymentMethod)) {
    body.innerHTML = `
      <div style="background:${accent};color:#fff;padding:14px;border-radius:12px;text-align:center;margin-bottom:12px">
        <div style="font-size:12px;opacity:.9">MediCare BD Merchant Checkout</div>
        <div style="font-size:24px;font-weight:800">৳${lastCartTotal}</div>
        <div style="font-size:12px;margin-top:4px">Wallet: ${payload.walletNumber || payload.phone}</div>
      </div>
      <label style="font-size:12px;color:var(--muted)">Enter 6-digit OTP (Demo: 123456)</label>
      <input class="field" id="gwOtp" value="123456" maxlength="6" />
      <label style="font-size:12px;color:var(--muted);display:block;margin-top:8px">Enter ${label} PIN (Demo: 12345)</label>
      <input class="field" id="gwPin" type="password" value="12345" maxlength="5" />
      <div id="gwErr" style="color:var(--rx);font-size:12px;margin-top:6px"></div>
      <button id="gwConfirmBtn" class="btn" style="width:100%;margin-top:12px;background:${accent}">Pay ৳${lastCartTotal} Now</button>
    `;
  } else if (payload.paymentMethod === 'card') {
    body.innerHTML = `
      <div style="background:${accent};color:#fff;padding:14px;border-radius:12px;text-align:center;margin-bottom:12px">
        <div style="font-size:12px;opacity:.9">SSLCommerz 3D-Secure Card Checkout</div>
        <div style="font-size:24px;font-weight:800">৳${lastCartTotal}</div>
      </div>
      <input class="field" id="gwCardNum" placeholder="Card Number (16 digits)" value="4242 4242 4242 ${payload.cardLast4 || '4242'}" />
      <div style="display:flex;gap:8px">
        <input class="field" id="gwExp" placeholder="MM/YY" value="12/28" />
        <input class="field" id="gwCvv" type="password" placeholder="CVV" value="123" maxlength="4" />
      </div>
      <div id="gwErr" style="color:var(--rx);font-size:12px;margin-top:6px"></div>
      <button id="gwConfirmBtn" class="btn" style="width:100%;margin-top:12px;background:${accent}">Authorize ৳${lastCartTotal}</button>
    `;
  } else {
    body.innerHTML = `
      <div style="background:${accent};color:#fff;padding:14px;border-radius:12px;text-align:center;margin-bottom:12px">
        <div style="font-size:12px;opacity:.9">${payload.bankName || 'Bangladesh Internet Banking'}</div>
        <div style="font-size:24px;font-weight:800">৳${lastCartTotal}</div>
      </div>
      <input class="field" id="gwBankUser" placeholder="Internet Banking User ID" value="${payload.name.toLowerCase().replace(/\s+/g, '')}" />
      <input class="field" id="gwOtp" placeholder="Bank SMS OTP (Demo: 654321)" value="654321" maxlength="6" />
      <div id="gwErr" style="color:var(--rx);font-size:12px;margin-top:6px"></div>
      <button id="gwConfirmBtn" class="btn" style="width:100%;margin-top:12px;background:${accent}">Confirm Bank Transfer</button>
    `;
  }

  overlay.classList.add('open');

  document.getElementById('gwConfirmBtn')!.onclick = async () => {
    const gwBtn = document.getElementById('gwConfirmBtn') as HTMLButtonElement;
    gwBtn.disabled = true;
    gwBtn.textContent = 'Verifying with Bank/Gateway...';
    const ok = await finalizeCheckout(pendingPayload);
    if (!ok) {
      document.getElementById('payGatewayOverlay')!.classList.remove('open');
    }
  };
}

document.getElementById('closePayGateway')!.onclick = () => {
  document.getElementById('payGatewayOverlay')!.classList.remove('open');
};

document.getElementById('checkoutForm')!.addEventListener('submit', async (e) => {
  e.preventDefault();
  const errEl = document.getElementById('checkoutErr')!;
  errEl.textContent = '';

  const payload = {
    name: (document.getElementById('cName') as HTMLInputElement).value.trim(),
    phone: (document.getElementById('cPhone') as HTMLInputElement).value.trim(),
    address: (document.getElementById('cAddr') as HTMLTextAreaElement).value.trim(),
    prescriptionRef: (document.getElementById('cRx') as HTMLInputElement).value.trim() || undefined,
    paymentMethod: selectedPayment,
    walletNumber: (document.getElementById('walletNum') as HTMLInputElement | null)?.value.trim(),
    bankName: (document.getElementById('bankName') as HTMLSelectElement | null)?.value,
    cardLast4: (document.getElementById('cardLast4') as HTMLInputElement | null)?.value.trim()
  };

  if (!/^(\+?88)?01[3-9]\d{8}$/.test(payload.phone)) {
    errEl.textContent = 'Please enter a valid Bangladesh mobile number (e.g. 017XXXXXXXX).';
    return;
  }

  if (selectedPayment === 'cod') {
    await finalizeCheckout(payload);
  } else {
    openPaymentGateway(payload);
  }
});

renderPaymentFields();
loadMeta();
loadMedicines();
refreshCart();

document.addEventListener('change', async (e) => {
  const input = e.target as HTMLInputElement;
  if (input.id === 'uploadRealImg' && input.files?.[0]) {
    const medId = input.dataset.medid!;
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      await fetch(`${API}/medicines/${medId}/image`, {
        method: 'POST',
        headers: headers(),
        body: JSON.stringify({ imageUrl: dataUrl })
      });
      showToast('Real medicine photo updated ✓');
      openMedicineModal(medId);
      loadMedicines();
    };
    reader.readAsDataURL(input.files[0]);
  }
});
