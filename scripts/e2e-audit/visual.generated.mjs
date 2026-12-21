// Visual regression: compares built app screens with supplied Figma exports.
// Uses a deterministic API fixture (never production data).
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { readFile, stat, mkdir, writeFile, copyFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { existsSync } from 'node:fs';

const root = resolve('dist/DadhiCuting/browser');
const source = resolve('tmp/figma-source');
const outDir = resolve('docs/e2e-audit/evidence/visual-differences');
const actualDir = resolve(outDir, 'actual');
const diffDir = resolve(outDir, 'differences');
await mkdir(actualDir, { recursive: true });
await mkdir(diffDir, { recursive: true });
await mkdir(resolve(outDir, 'reference'), { recursive: true });

const server = createServer(async (req, res) => {
  try {
    let path = resolve(root, '.' + new URL(req.url, 'http://localhost').pathname);
    if (!path.startsWith(root + sep) && path !== root) {
      res.writeHead(403).end();
      return;
    }
    try {
      if (!(await stat(path)).isFile()) path = resolve(root, 'index.html');
    } catch {
      path = resolve(root, 'index.html');
    }
    res.setHeader(
      'Content-Type',
      {
        '.js': 'text/javascript',
        '.css': 'text/css',
        '.html': 'text/html',
        '.png': 'image/png',
        '.svg': 'image/svg+xml',
      }[extname(path)] ?? 'application/octet-stream',
    );
    res.end(await readFile(path));
  } catch {
    res.writeHead(500).end();
  }
});
await new Promise((r) => server.listen(4174, '127.0.0.1', r));

const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL ?? 'msedge',
  headless: true,
});
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));

const uid = '10000000-0000-0000-0000-000000000001';
const salon = '20000000-0000-0000-0000-000000000001';
const day = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());
const now = new Date().toISOString();
const id = (n) => `30000000-0000-0000-0000-${String(n).padStart(12, '0')}`;

const emp1 = id(101), emp2 = id(102), emp3 = id(103);
const cust1 = id(201), cust2 = id(202), cust3 = id(203);
const cat1 = id(301), cat2 = id(302), cat3 = id(303);
const svc1 = id(401), svc2 = id(402), svc3 = id(403);
const entry1 = id(501), entry2 = id(502);
const ec1 = id(601), ec2 = id(602);

const db = {
  salons: [
    {
      id: salon,
      name: 'Charusadh Salon & Spa',
      phone: '+91 98765 43210',
      address: '123 Wellness Street, Pune, Maharashtra - 411001',
      opening_hours: {
        opening: '09:00',
        closing: '21:00',
        email: 'info@charusadhsalon.com',
        holidays: ['Monday', 'Tuesday'],
        businessInfoEditable: true,
      },
      timezone: 'Asia/Kolkata',
      language: 'en',
      date_format: 'DD/MM/YYYY',
      receipt_preferences: { includeLogo: true, includeCustomerPhone: true, includePaymentMethod: true, autoPrint: false },
      name_marathi: '',
      tagline: 'Experience premium grooming and beauty services with our expert team.',
      tagline_marathi: '',
      created_at: now,
      updated_at: now,
    },
  ],
  salon_members: [{ id: id(701), salon_id: salon, user_id: uid, role: 'owner', active: true, created_at: now }],
  user_profiles: [{ id: uid, full_name: 'Aarav Sharma' }],
  employees: [
    { id: emp1, salon_id: salon, user_id: null, full_name: 'Rohan Patil', phone: '9876543210', designation: 'senior_stylist', avatar_url: null, active: true, commission_rate: 0, created_at: now, updated_at: now },
    { id: emp2, salon_id: salon, user_id: null, full_name: 'Imran Shaikh', phone: '9876543211', designation: 'barber', avatar_url: null, active: true, commission_rate: 0, created_at: now, updated_at: now },
    { id: emp3, salon_id: salon, user_id: null, full_name: 'Sneha Kulkarni', phone: '9876543212', designation: 'therapist', avatar_url: null, active: true, commission_rate: 0, created_at: now, updated_at: now },
  ],
  customers: [
    { id: cust1, salon_id: salon, full_name: 'Rahul Sharma', phone: '9822012345', gender: 'male', notes: 'Prefers scissor cut', active: true, created_at: now, updated_at: now },
    { id: cust2, salon_id: salon, full_name: 'Priya Patil', phone: '9822012346', gender: 'female', notes: '', active: true, created_at: now, updated_at: now },
    { id: cust3, salon_id: salon, full_name: 'Amit Deshmukh', phone: '9822012347', gender: 'male', notes: '', active: true, created_at: now, updated_at: now },
  ],
  service_categories: [
    { id: cat1, salon_id: salon, name: 'Hair', active: true },
    { id: cat2, salon_id: salon, name: 'Beard', active: true },
    { id: cat3, salon_id: salon, name: 'Skin', active: true },
  ],
  services: [
    { id: svc1, salon_id: salon, category_id: cat1, name: 'Haircut', price: 450, duration_minutes: 30, active: true, description: 'Classic haircut', image_url: null, created_at: now, updated_at: now },
    { id: svc2, salon_id: salon, category_id: cat2, name: 'Beard trim', price: 250, duration_minutes: 20, active: true, description: 'Beard shaping', image_url: null, created_at: now, updated_at: now },
    { id: svc3, salon_id: salon, category_id: cat3, name: 'Facial', price: 900, duration_minutes: 45, active: true, description: 'Herbal facial', image_url: null, created_at: now, updated_at: now },
  ],
  service_entries: [
    { id: entry1, salon_id: salon, customer_id: cust1, employee_id: emp1, service_date: day, status: 'completed', subtotal: 700, discount_amount: 50, total_amount: 650, notes: '', request_id: id(801), request_payload: {}, created_by: uid, created_at: now, updated_at: now },
    { id: entry2, salon_id: salon, customer_id: cust2, employee_id: emp3, service_date: day, status: 'completed', subtotal: 900, discount_amount: 0, total_amount: 900, notes: '', request_id: id(802), request_payload: {}, created_by: uid, created_at: now, updated_at: now },
  ],
  service_entry_items: [
    { id: id(901), salon_id: salon, service_entry_id: entry1, service_id: svc1, service_name: 'Haircut', quantity: 1, unit_price: 450, line_total: 450 },
    { id: id(902), salon_id: salon, service_entry_id: entry1, service_id: svc2, service_name: 'Beard trim', quantity: 1, unit_price: 250, line_total: 250 },
    { id: id(903), salon_id: salon, service_entry_id: entry2, service_id: svc3, service_name: 'Facial', quantity: 1, unit_price: 900, line_total: 900 },
  ],
  payments: [
    { id: id(1001), salon_id: salon, service_entry_id: entry1, amount: 650, payment_method: 'cash', status: 'paid', confirmation: id(1101), request_id: id(1102), part: 1, paid_at: now, created_by: uid, created_at: now, updated_at: now },
    { id: id(1002), salon_id: salon, service_entry_id: entry2, amount: 900, payment_method: 'upi', status: 'paid', confirmation: id(1103), request_id: id(1104), part: 1, paid_at: now, created_by: uid, created_at: now, updated_at: now },
  ],
  expenses: [
    { id: id(1201), salon_id: salon, category_id: ec1, amount: 1200, expense_date: day, description: 'Shop supplies', notes: '', payment_method: 'cash', attachment_path: null, created_by: uid, created_at: now, updated_at: now },
    { id: id(1202), salon_id: salon, category_id: ec2, amount: 900, expense_date: day, description: 'Electricity bill', notes: '', payment_method: 'upi', attachment_path: null, created_by: uid, created_at: now, updated_at: now },
  ],
  expense_categories: [
    { id: ec1, salon_id: salon, name: 'Supplies' },
    { id: ec2, salon_id: salon, name: 'Utilities' },
  ],
  daily_closings: [],
  appointments: [],
  notifications: [
    { id: id(1301), salon_id: salon, recipient_user_id: uid, type: 'payment', title: 'Payment received', message: 'A payment was recorded for this salon.', read_at: null, created_at: now, updated_at: now },
  ],
};

const user = {
  id: uid,
  aud: 'authenticated',
  role: 'authenticated',
  email: 'owner@example.test',
  app_metadata: { provider: 'email' },
  user_metadata: {},
  created_at: now,
};
const token = [
  { alg: 'HS256', typ: 'JWT' },
  { sub: uid, role: 'authenticated', exp: Math.floor(Date.now() / 1000) + 3600 },
  'fixture',
]
  .map((p, i) => (i < 2 ? Buffer.from(JSON.stringify(p)).toString('base64url') : p))
  .join('.');
const session = {
  access_token: token,
  refresh_token: 'fixture',
  token_type: 'bearer',
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user,
};

const flagKeys = ['dashboard', 'customers', 'employees', 'services', 'payments', 'expenses', 'daily_closing', 'reports', 'appointments'];
const summary = {
  revenue: 12450,
  services: 24,
  visits: 18,
  expenses: 3200,
  outstanding: 1800,
  methods: { cash: 4200, upi: 6500, card: 1750 },
  chart: Array.from({ length: 7 }, (_, i) => {
    const d = new Date(day + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() - (6 - i));
    return { label: d.toISOString().slice(0, 10), value: 980 + i * 310 };
  }),
  topServices: [
    { name: 'Haircut', count: 10, revenue: 4500 },
    { name: 'Facial', count: 5, revenue: 4500 },
    { name: 'Beard trim', count: 9, revenue: 2250 },
  ],
  employees: [
    { employee_id: emp1, visits: 10, revenue: 5200 },
    { employee_id: emp3, visits: 8, revenue: 4400 },
    { employee_id: emp2, visits: 6, revenue: 2850 },
  ],
};

await page.route('https://*.supabase.co/**', async (route) => {
  const req = route.request();
  const url = new URL(req.url());
  const path = url.pathname;
  let body;
  try {
    body = req.postDataJSON();
  } catch {
    body = undefined;
  }
  let response;
  if (path.endsWith('/auth/v1/token')) response = session;
  else if (path.endsWith('/auth/v1/logout')) response = {};
  else if (path.endsWith('/auth/v1/user')) response = user;
  else if (path.includes('/rpc/is_platform_admin')) response = false;
  else if (path.includes('/rpc/feature_state')) {
    response = Object.fromEntries(
      flagKeys.map((key) => [
        key,
        { label: key, description: '', lifecycle: 'enabled', platformEnabled: true, available: true, entitled: true },
      ]),
    );
  } else if (path.includes('/rpc/report_summary')) response = summary;
  else {
    const table = path.split('/').at(-1);
    const rows = db[table];
    if (!rows) {
      await route.fulfill({ status: 404, json: { message: 'Unknown fixture endpoint ' + path } });
      return;
    }
    if (req.method() === 'POST') {
      const row = { id: crypto.randomUUID(), created_at: now, updated_at: now, active: true, ...body };
      rows.push(row);
      response = row;
    } else {
      const matching = rows.filter((r) =>
        [...url.searchParams].every(([k, v]) => !v.startsWith('eq.') || String(r[k]) === v.slice(3)),
      );
      response = (req.headers()['accept'] ?? '').includes('vnd.pgrst.object') ? matching[0] : matching;
    }
  }
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    headers: {
      'access-control-expose-headers': 'content-range',
      'content-range': `0-${Math.max((Array.isArray(response) ? response.length : 1) - 1, 0)}/${Array.isArray(response) ? response.length : 1}`,
    },
    body: JSON.stringify(response ?? null),
  });
});

const screens = [
  { name: '01-login', path: '/auth/login', ref: 'Authentication/Login', auth: false },
  { name: '02-dashboard', path: '/dashboard', ref: 'Dashboard/Business overview' },
  { name: '03-pos-walkin-entry', path: '/services/new', ref: 'POS/Service Entry/Walk-in entry' },
  { name: '04-service-catalogue', path: '/catalog/services', ref: 'Service Management/Service catalogue' },
  { name: '05-employee-directory', path: '/employees', ref: 'Employee Management/Employee directory' },
  { name: '06-customer-directory', path: '/customers', ref: 'Customer Management/Customer directory' },
  { name: '07-expense-overview', path: '/expenses', ref: 'Expense Management/Expense overview' },
  { name: '08-expense-add', path: '/expenses/new', ref: 'Expense Management/Add expense' },
  { name: '09-payment-overview', path: '/payments', ref: 'Payment Management/Payment overview' },
  { name: '10-daily-closing', path: '/closing', ref: 'Daily Closing/Cash reconciliation' },
  { name: '11-revenue-report', path: '/reports', ref: 'Reports & Analytics/Revenue report' },
  { name: '12-general-settings', path: '/settings', ref: 'Settings/General settings' },
  { name: '13-profile-overview', path: '/settings/salon', ref: 'Salon Profile/Profile overview' },
];
const viewports = [
  { key: 'desktop', width: 1440, height: 900, file: 'Desktop' },
  { key: 'mobile', width: 390, height: 844, file: 'Mobile' },
];

async function captureAt(current, viewport) {
  await page.setViewportSize({ width: viewport.width, height: viewport.height });
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForLoadState('networkidle');
  const actualFile = `${current.name}-${viewport.key}.png`;
  await page.screenshot({ path: resolve(actualDir, actualFile), fullPage: false });
  return actualFile;
}

const results = [];
try {
  // Capture the public login screen before signing in.
  await page.goto('http://127.0.0.1:4174/auth/login');
  for (const vp of viewports) {
    const actualFile = await captureAt(screens[0], vp);
    results.push({ screen: screens[0], viewport: vp, actualFile });
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('input[name=mobile]').fill('owner@example.test');
  await page.locator('input[name=pwd]').fill('test-password');
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL('**/dashboard');
  await page.getByText('Business overview').waitFor();

  for (const screen of screens.slice(1)) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('http://127.0.0.1:4174' + screen.path);
    await page.waitForLoadState('networkidle').catch(() => {});
    for (const vp of viewports) {
      const actualFile = await captureAt(screen, vp);
      results.push({ screen, viewport: vp, actualFile });
    }
  }
  // Newer Salon Profile reference image (1600 x 938 webp supplied by the user).
  await page.setViewportSize({ width: 1600, height: 938 });
  await page.goto('http://127.0.0.1:4174/settings/salon');
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForLoadState('networkidle');
  await page.screenshot({
    path: resolve(actualDir, '14-salon-profile-editor-1600.png'),
    fullPage: false,
  });
  results.push({
    screen: { name: '14-salon-profile-editor', path: '/settings/salon', ref: '14-salon-profile-editor-design.webp' },
    viewport: { key: 'design1600', width: 1600, height: 938, file: 'design' },
    actualFile: '14-salon-profile-editor-1600.png',
    refFile: resolve(outDir, 'reference', '14-salon-profile-editor-design.webp'),
  });
} finally {
  // Comparison happens in a separate page so the app page stays untouched.
  const compare = await browser.newPage();
  await compare.goto('about:blank');
  for (const row of results) {
    const refFile = row.refFile ?? resolve(source, row.screen.ref, row.viewport.file + '.png');
    const mime = refFile.endsWith('.webp') ? 'image/webp' : 'image/png';
    if (!existsSync(refFile)) {
      row.similarity = null;
      row.note = 'Reference image missing';
      continue;
    }
    const refB64 = (await readFile(refFile)).toString('base64');
    const actB64 = (await readFile(resolve(actualDir, row.actualFile))).toString('base64');
    const metrics = await compare.evaluate(
      async ({ refB64, actB64, w, h, mime }) => {
        const load = (src) =>
          new Promise((res, rej) => {
            const img = new Image();
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = src;
          });
        const [a, b] = await Promise.all([
          load('data:' + mime + ';base64,' + refB64),
          load('data:image/png;base64,' + actB64),
        ]);
        const ca = document.createElement('canvas');
        const cb = document.createElement('canvas');
        const cc = document.createElement('canvas');
        for (const c of [ca, cb, cc]) {
          c.width = w;
          c.height = h;
        }
        const xa = ca.getContext('2d');
        const xb = cb.getContext('2d');
        const xc = cc.getContext('2d');
        xa.fillStyle = '#ffffff';
        xa.fillRect(0, 0, w, h);
        xb.fillStyle = '#ffffff';
        xb.fillRect(0, 0, w, h);
        xa.drawImage(a, 0, 0, w, h);
        xb.drawImage(b, 0, 0, w, h);
        const da = xa.getImageData(0, 0, w, h).data;
        const db = xb.getImageData(0, 0, w, h).data;
        const out = xc.createImageData(w, h);
        let changed = 0;
        let totalDelta = 0;
        for (let i = 0; i < da.length; i += 4) {
          const delta =
            (Math.abs(da[i] - db[i]) + Math.abs(da[i + 1] - db[i + 1]) + Math.abs(da[i + 2] - db[i + 2])) / 3;
          totalDelta += delta;
          if (delta > 24) {
            changed++;
            out.data[i] = 220;
            out.data[i + 1] = 38;
            out.data[i + 2] = 38;
          } else {
            out.data[i] = 245;
            out.data[i + 1] = 243;
            out.data[i + 2] = 238;
          }
          out.data[i + 3] = 255;
        }
        xc.putImageData(out, 0, 0);
        return {
          similarity: Number((100 * (1 - changed / (w * h))).toFixed(2)),
          meanAbsDelta: Number((totalDelta / (w * h)).toFixed(2)),
          diffDataUrl: cc.toDataURL('image/png'),
        };
      },
      { refB64, actB64, w: row.viewport.width, h: row.viewport.height, mime },
    );
    row.similarity = metrics.similarity;
    row.meanAbsDelta = metrics.meanAbsDelta;
    const diffName = `${row.screen.name}-${row.viewport.key}-diff.png`;
    await writeFile(resolve(diffDir, diffName), Buffer.from(metrics.diffDataUrl.split(',')[1], 'base64'));
    row.diffFile = diffName;
    console.log(`VISUAL ${row.screen.name} ${row.viewport.key}: ${row.similarity}% similarity`);
  }
  await compare.close();
}

const byViewport = (key) => {
  const rows = results.filter((r) => r.viewport.key === key && r.similarity !== null);
  return rows.length
    ? Number((rows.reduce((s, r) => s + r.similarity, 0) / rows.length).toFixed(2))
    : null;
};
const summaryOut = {
  generatedAt: new Date().toISOString(),
  method:
    'Viewport screenshots (1440x900 desktop, 390x844 mobile) compared pixel-by-pixel against the supplied Figma PNG exports in tmp/figma-source. A pixel counts as different when the mean RGB channel delta exceeds 24. Dynamic application data and extra functional content are included in the comparison; no regions are excluded.',
  screensCompared: results.length,
  overallAverageSimilarity: Number(
    (results.filter((r) => r.similarity !== null).reduce((s, r) => s + r.similarity, 0) /
      results.filter((r) => r.similarity !== null).length).toFixed(2),
  ),
  desktopAverageSimilarity: byViewport('desktop'),
  mobileAverageSimilarity: byViewport('mobile'),
  consoleErrors: errors,
  results: results.map((r) => ({
    screen: r.screen.name,
    route: r.screen.path,
    reference: r.screen.ref + '/' + r.viewport.file + '.png',
    viewport: r.viewport.key,
    dimensions: `${r.viewport.width}x${r.viewport.height}`,
    actualFile: 'actual/' + r.actualFile,
    diffFile: r.diffFile ? 'differences/' + r.diffFile : null,
    similarityPercent: r.similarity,
    meanAbsColorDelta: r.meanAbsDelta ?? null,
  })),
};
await writeFile(resolve(outDir, 'comparison-results.json'), JSON.stringify(summaryOut, null, 2));
console.log(
  `Comparisons: ${summaryOut.screensCompared}; overall avg ${summaryOut.overallAverageSimilarity}% (desktop ${summaryOut.desktopAverageSimilarity}%, mobile ${summaryOut.mobileAverageSimilarity}%); errors: ${errors.length}`,
);

// Copy reference images used in this run (original ZIP files are not modified).
for (const screen of screens) {
  for (const vp of viewports) {
    const src = resolve(source, screen.ref, vp.file + '.png');
    const dst = resolve(outDir, 'reference', `${screen.name}-${vp.key}-reference.png`);
    if (existsSync(src)) await copyFile(src, dst);
  }
}
await browser.close();
server.close();
if (errors.length) process.exitCode = 1;
