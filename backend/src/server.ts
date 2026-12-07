import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { z } from 'zod';
import { CartItem, Medicine, Order } from './types';
import { PaymentService } from './services/payment.service';
import rawMedicines from './data/medicines.json';
import rawMonographs from './data/monographs.json';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const MEDICINES: Medicine[] = rawMedicines as Medicine[];
const MED_MAP = new Map<string, Medicine>(MEDICINES.map((m) => [m.id, m]));

// Persistent JSON store so server restarts never wipe carts or orders
const DATA_DIR = path.join(__dirname, '..', 'data');
const STORE_FILE = path.join(DATA_DIR, 'store.json');

interface StoreState {
  carts: Record<string, CartItem[]>;
  orders: Record<string, Order[]>;
}

function loadStore(): StoreState {
  try {
    if (fs.existsSync(STORE_FILE)) {
      return JSON.parse(fs.readFileSync(STORE_FILE, 'utf-8'));
    }
  } catch {}
  return { carts: {}, orders: {} };
}

function saveStore(state: StoreState) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(STORE_FILE, JSON.stringify(state, null, 2));
}

const store = loadStore();

const getSessionId = (req: express.Request): string =>
  (req.headers['x-session-id'] as string) || 'guest-default';

// 1. Metadata & Stats
app.get('/api/meta', (_req, res) => {
  const categories = ['All', ...Array.from(new Set(MEDICINES.map((m) => m.category))).sort()];
  const genericsCount = new Set(MEDICINES.map((m) => m.generic)).size;
  const companiesCount = new Set(MEDICINES.map((m) => m.company)).size;
  res.json({
    totalMedicines: MEDICINES.length,
    genericsCount,
    companiesCount,
    categories
  });
});

// 2. Paginated Medicines Search & Filter
app.get('/api/medicines', (req, res) => {
  const {
    q = '',
    category = 'All',
    rx = 'all',
    sort = 'name',
    page = '1',
    limit = '24'
  } = req.query as Record<string, string>;

  const term = q.trim().toLowerCase();
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 24));

  let filtered = MEDICINES.filter((m) => {
    const matchCat = category === 'All' || m.category === category;
    const matchRx = rx === 'all' || (rx === 'rx' ? m.rxRequired : !m.rxRequired);
    const matchQ =
      !term ||
      `${m.brand} ${m.generic} ${m.company} ${m.category} ${m.strength}`
        .toLowerCase()
        .includes(term);
    return matchCat && matchRx && matchQ;
  });

  if (sort === 'lo') filtered.sort((a, b) => a.pricePerUnit * a.stripSize - b.pricePerUnit * b.stripSize);
  else if (sort === 'hi') filtered.sort((a, b) => b.pricePerUnit * b.stripSize - a.pricePerUnit * a.stripSize);
  else filtered.sort((a, b) => (b.emergency ? 1 : 0) - (a.emergency ? 1 : 0) || a.brand.localeCompare(b.brand));

  const total = filtered.length;
  const start = (pageNum - 1) * limitNum;
  const items = filtered.slice(start, start + limitNum);

  res.json({
    total,
    page: pageNum,
    limit: limitNum,
    hasMore: start + limitNum < total,
    items
  });
});

// 3. Single Medicine + Alternate Brands of Same Generic
const MONOGRAPHS = rawMonographs as Record<string, any>;

function getMonograph(med: Medicine) {
  if (MONOGRAPHS[med.generic]) return MONOGRAPHS[med.generic];
  return {
    bnName: med.generic,
    therapeuticClass: `${med.category} Therapy`,
    formula: 'Pharmaceutical Grade',
    indications: [
      `Indicated for the management of ${med.category.toLowerCase()} conditions as prescribed by a registered physician.`,
      `Contains active ingredient ${med.generic} (${med.strength} ${med.form}).`
    ],
    indicationsBn: [
      `${med.category} এর চিকিৎসায় রেজিস্টার্ড চিকিৎসকের পরামর্শ অনুযায়ী নির্দেশিত।`
    ],
    pharmacology: `${med.brand} contains ${med.generic}, which works on targeted receptors/pathways to manage ${med.category.toLowerCase()} symptoms effectively.`,
    dosage: `Usual dose depends on age, weight, and clinical condition. Follow your doctor's prescription or the pack label for ${med.brand} ${med.strength}.`,
    interaction: [
      'Inform your doctor about all current prescription, OTC, and herbal medicines.',
      'Avoid alcohol unless approved by your physician.'
    ],
    contraindications: `Known hypersensitivity to ${med.generic} or any component of this product.`,
    sideEffects: 'Generally well tolerated. Occasional mild headache, nausea, or stomach discomfort may occur. Seek medical help for severe allergic reactions.',
    pregnancy: 'Consult your doctor before use during pregnancy or breastfeeding.',
    precautions: 'Use with caution in patients with severe liver or kidney impairment. Do not stop prescribed chronic therapy abruptly.',
    overdose: 'In case of overdose, seek urgent medical care and symptomatic supportive treatment.',
    storage: 'Keep below 30°C, protected from light and moisture. Keep out of reach of children.',
    quickTips: [
      `Take ${med.brand} strictly as advised by a registered physician.`,
      'Do not share prescription medicines with others.'
    ]
  };
}

app.get('/api/medicines/:id', (req, res) => {
  const med = MED_MAP.get(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });

  const alternates = MEDICINES.filter(
    (m) => m.generic === med.generic && m.strength === med.strength && m.form === med.form
  ).sort((a, b) => a.pricePerUnit - b.pricePerUnit).slice(0, 25);

  const otherStrengths = MEDICINES.filter(
    (m) => m.generic === med.generic && m.brand === med.brand && m.id !== med.id
  ).slice(0, 8);

  const monograph = getMonograph(med);
  res.json({ medicine: med, alternates, otherStrengths, monograph });
});

// 4. Cart Endpoints
app.get('/api/cart', (req, res) => {
  const sid = getSessionId(req);
  const raw = store.carts[sid] || [];
  let subtotal = 0;
  let hasRx = false;

  const detailed = raw
    .map((ci) => {
      const med = MED_MAP.get(ci.medicineId);
      if (!med) return null;
      const stripPrice = Number((med.pricePerUnit * med.stripSize).toFixed(2));
      const lineTotal = Number((stripPrice * ci.quantityStrips).toFixed(2));
      subtotal += lineTotal;
      if (med.rxRequired) hasRx = true;
      return { ...ci, med, stripPrice, lineTotal };
    })
    .filter(Boolean);

  subtotal = Number(subtotal.toFixed(2));
  const deliveryFee = subtotal === 0 || subtotal >= 500 ? 0 : 60;
  res.json({
    items: detailed,
    subtotal,
    deliveryFee,
    total: Number((subtotal + deliveryFee).toFixed(2)),
    hasRx
  });
});

app.post('/api/cart', (req, res) => {
  const schema = z.object({ medicineId: z.string(), delta: z.number().int() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
  if (!MED_MAP.has(parsed.data.medicineId)) return res.status(404).json({ error: 'Medicine not found' });

  const sid = getSessionId(req);
  const cart = store.carts[sid] || [];
  const existing = cart.find((c) => c.medicineId === parsed.data.medicineId);

  if (existing) {
    existing.quantityStrips += parsed.data.delta;
    if (existing.quantityStrips <= 0) {
      store.carts[sid] = cart.filter((c) => c.medicineId !== parsed.data.medicineId);
    }
  } else if (parsed.data.delta > 0) {
    cart.push({ medicineId: parsed.data.medicineId, quantityStrips: parsed.data.delta });
    store.carts[sid] = cart;
  }

  saveStore(store);
  res.json({ ok: true });
});

// 5. Checkout & Payment Processing
const CheckoutSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  phone: z.string().regex(/^(\+?88)?01[3-9]\d{8}$/, 'Invalid Bangladesh mobile number (e.g. 017XXXXXXXX)'),
  address: z.string().min(6, 'Please enter a complete delivery address'),
  prescriptionRef: z.string().optional(),
  paymentMethod: z.enum(['bkash', 'nagad', 'rocket', 'card', 'internet_banking', 'cod']),
  walletNumber: z.string().optional(),
  bankName: z.string().optional(),
  cardLast4: z.string().optional()
});

app.post('/api/checkout', (req, res) => {
  const parsed = CheckoutSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0].message });

  const sid = getSessionId(req);
  const rawCart = store.carts[sid] || [];
  if (!rawCart.length) return res.status(400).json({ error: 'Cart is empty. Please add medicines first.' });

  let subtotal = 0;
  let hasRx = false;

  const orderItems = rawCart.map((ci) => {
    const med = MED_MAP.get(ci.medicineId)!;
    const stripPrice = Number((med.pricePerUnit * med.stripSize).toFixed(2));
    const lineTotal = Number((stripPrice * ci.quantityStrips).toFixed(2));
    subtotal += lineTotal;
    if (med.rxRequired) hasRx = true;
    return { ...ci, brand: med.brand, stripPrice, lineTotal };
  });

  if (hasRx && (!parsed.data.prescriptionRef || parsed.data.prescriptionRef.trim().length < 2)) {
    return res.status(400).json({ error: 'Prescription reference or file is required for Rx medicines.' });
  }

  subtotal = Number(subtotal.toFixed(2));
  const deliveryFee = subtotal >= 500 ? 0 : 60;
  const total = Number((subtotal + deliveryFee).toFixed(2));
  const orderId = `MCBD-${Date.now().toString().slice(-6)}`;

  const payRes = PaymentService.initiate({
    orderId,
    amount: total,
    method: parsed.data.paymentMethod,
    customerPhone: parsed.data.phone,
    walletNumber: parsed.data.walletNumber,
    bankName: parsed.data.bankName,
    cardLast4: parsed.data.cardLast4
  });

  const order: Order = {
    orderId,
    sessionId: sid,
    items: orderItems,
    subtotal,
    deliveryFee,
    total,
    customer: {
      name: parsed.data.name,
      phone: parsed.data.phone,
      address: parsed.data.address,
      prescriptionRef: parsed.data.prescriptionRef
    },
    payment: {
      method: parsed.data.paymentMethod,
      status: payRes.status,
      transactionId: payRes.transactionId,
      gatewayRef: payRes.gatewayUrl
    },
    createdAt: new Date().toISOString()
  };

  store.orders[sid] = [order, ...(store.orders[sid] || [])];
  store.carts[sid] = [];
  saveStore(store);

  res.status(201).json({ order, paymentInstructions: payRes.instructions });
});

app.get('/api/orders', (req, res) => {
  const sid = getSessionId(req);
  res.json({ orders: store.orders[sid] || [] });
});

// 6. Save custom real image URL / uploaded photo for a medicine
app.post('/api/medicines/:id/image', (req, res) => {
  const med = MED_MAP.get(req.params.id);
  if (!med) return res.status(404).json({ error: 'Medicine not found' });
  const { imageUrl } = req.body as { imageUrl?: string };
  if (!imageUrl || typeof imageUrl !== 'string') {
    return res.status(400).json({ error: 'imageUrl is required' });
  }
  med.imageUrl = imageUrl;
  res.json({ ok: true, imageUrl });
});

app.listen(4000, () =>
  console.log(`MediCare BD API running on http://localhost:4000 (${MEDICINES.length} medicines loaded)`)
);
