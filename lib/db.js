const fs = require('fs');
const path = require('path');
const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');

let clientInstance = null;
let initPromise = null;

function getDbConfig() {
  const remoteUrl =
    process.env.TURSO_DATABASE_URL ||
    process.env.LIBSQL_URL ||
    process.env.DATABASE_URL ||
    '';

  const authToken =
    process.env.TURSO_AUTH_TOKEN ||
    process.env.LIBSQL_AUTH_TOKEN ||
    undefined;

  if (remoteUrl) {
    return { url: remoteUrl.trim(), authToken: authToken ? authToken.trim() : undefined, isRemote: true };
  }

  if (process.env.VERCEL) {
    throw new Error(
      'قاعدة البيانات غير مربوطة بعد: يرجى إضافة TURSO_DATABASE_URL و TURSO_AUTH_TOKEN في إعدادات Environment Variables داخل Vercel.'
    );
  }

  // Local PC fallback (saves to ./data/asma_home.db)
  const localDir = path.join(__dirname, '..', 'data');
  fs.mkdirSync(localDir, { recursive: true });
  return { url: 'file:./data/asma_home.db', authToken: undefined, isRemote: false };
}

function getClient() {
  if (!clientInstance) {
    const cfg = getDbConfig();
    clientInstance = createClient({
      url: cfg.url,
      authToken: cfg.authToken
    });
  }
  return clientInstance;
}

const DEFAULT_SUPER_SUBCATS = [
  { key: 'water_bread', name: 'الماء والخبز', icon: '💧', bg: '#F0F9FF', fg: '#0284C7' },
  { key: 'legumes', name: 'بقوليات', icon: '🫘', bg: '#FFFBEB', fg: '#B45309' },
  { key: 'oils', name: 'زيوت و زبدة', icon: '🫒', bg: '#ECFDF5', fg: '#047857' },
  { key: 'dairy', name: 'حليب و فرامج', icon: '🧀', bg: '#EEF2FF', fg: '#4338CA' },
  { key: 'cleaning', name: 'مواد التنظيف', icon: '🧼', bg: '#F0FDFA', fg: '#0F766E' },
  { key: 'canned', name: 'معلبات', icon: '🥫', bg: '#FFF1F2', fg: '#E11D48' },
  { key: 'grains', name: 'حبوب', icon: '🌾', bg: '#FEF3C7', fg: '#92400E' },
  { key: 'staples', name: 'مواد أساسية ومشروبات', icon: '☕', bg: '#FFF7ED', fg: '#C2410C' },
  { key: 'baking', name: 'مستلزمات الحلويات', icon: '🧁', bg: '#FDF2F8', fg: '#BE185D' },
  { key: 'frozen', name: 'مجمدات', icon: '❄️', bg: '#ECFEFF', fg: '#0E7490' },
  { key: 'baby', name: 'مستلزمات البيبي', icon: '🍼', bg: '#F5F3FF', fg: '#6D28D9' }
];

const SEED_PRODUCTS = [
  { shop: 'supermarket', subCat: 'water_bread', name: 'بيدون ماء 5L', price: 80 },
  { shop: 'supermarket', subCat: 'water_bread', name: 'خبز', price: 15 },
  { shop: 'supermarket', subCat: 'legumes', name: 'حمص 1 كغ', price: 480 },
  { shop: 'supermarket', subCat: 'legumes', name: 'حمص 500 غ', price: 240 },
  { shop: 'supermarket', subCat: 'legumes', name: 'لوبيا بيضاء 1 كغ', price: 370 },
  { shop: 'supermarket', subCat: 'legumes', name: 'لوبيا بيضاء 500 غ', price: 190 },
  { shop: 'supermarket', subCat: 'legumes', name: 'أرز مفور 1 كغ', price: 160 },
  { shop: 'supermarket', subCat: 'legumes', name: 'أرز مفور 500 غ', price: 85 },
  { shop: 'supermarket', subCat: 'legumes', name: 'عدس بني 1 كغ', price: 260 },
  { shop: 'supermarket', subCat: 'legumes', name: 'عدس بني 500 غ', price: 82 },
  { shop: 'supermarket', subCat: 'legumes', name: 'عدس برتقالي 1 كغ', price: 380 },
  { shop: 'supermarket', subCat: 'legumes', name: 'عدس برتقالي 500 غ', price: 195 },
  { shop: 'supermarket', subCat: 'oils', name: 'زيت إيليو 5L', price: 650 },
  { shop: 'supermarket', subCat: 'oils', name: 'زيت زيتون 1L', price: 800 },
  { shop: 'supermarket', subCat: 'oils', name: 'زبدة الحضنة 250g', price: 650 },
  { shop: 'supermarket', subCat: 'oils', name: 'مارغرين 500g', price: 215 },
  { shop: 'supermarket', subCat: 'dairy', name: 'فرماج مثلثات 24 قطعة', price: 425 },
  { shop: 'supermarket', subCat: 'dairy', name: 'فرماج مثلثات 16 قطعة', price: 290 },
  { shop: 'supermarket', subCat: 'dairy', name: 'فرماج مثلثات 8 قطع', price: 140 },
  { shop: 'supermarket', subCat: 'dairy', name: 'فرماج مثلثات تحضيرة 24 قطعة', price: 260 },
  { shop: 'supermarket', subCat: 'dairy', name: 'فرماج مثلثات تحضيرة 16 قطعة', price: 180 },
  { shop: 'supermarket', subCat: 'dairy', name: 'بودة فرماج', price: 450 },
  { shop: 'supermarket', subCat: 'dairy', name: 'حليب كانديا كوشيطة', price: 870 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'إيزيس', price: 185 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'أومو ماشينة لايف 3L', price: 750 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'جافيل عادي', price: 100 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'جافيل رغوي', price: 140 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'صابون القلعة', price: 90 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'صابون معطر', price: 85 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'شامبو سانسيلك', price: 370 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'صانيبو أمير', price: 160 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'ساشيات لا بوبال', price: 165 },
  { shop: 'supermarket', subCat: 'cleaning', name: 'ساشيات الكونجيلاسيو', price: 120 },
  { shop: 'supermarket', subCat: 'canned', name: 'تونة بالزيت (كارطونة 3 علب صغار)', price: 305 },
  { shop: 'supermarket', subCat: 'canned', name: 'تونة طماطم (كارطونة 3 علب صغار)', price: 195 },
  { shop: 'supermarket', subCat: 'canned', name: 'ذرة معلبة', price: 230 },
  { shop: 'supermarket', subCat: 'canned', name: 'طماطم معلبة ازدهار 1 كغ', price: 355 },
  { shop: 'supermarket', subCat: 'canned', name: 'هريسة', price: 80 },
  { shop: 'supermarket', subCat: 'grains', name: 'الدقيق', price: 450 },
  { shop: 'supermarket', subCat: 'grains', name: 'الفرينة', price: 370 },
  { shop: 'supermarket', subCat: 'grains', name: 'مقروني', price: 65 },
  { shop: 'supermarket', subCat: 'grains', name: 'سباقيتي', price: 90 },
  { shop: 'supermarket', subCat: 'staples', name: 'قهوة', price: 250 },
  { shop: 'supermarket', subCat: 'staples', name: 'سكر', price: 95 },
  { shop: 'supermarket', subCat: 'staples', name: 'شكولا أوبتيلا', price: 380 },
  { shop: 'supermarket', subCat: 'baking', name: 'خميرة خبز', price: 175 },
  { shop: 'supermarket', subCat: 'baking', name: 'خميرة الحلويات', price: 100 },
  { shop: 'supermarket', subCat: 'baking', name: 'علبة شانتي المرجان', price: 280 },
  { shop: 'supermarket', subCat: 'baking', name: 'علبة كاكاو المرجان', price: 240 },
  { shop: 'supermarket', subCat: 'baking', name: 'نشاء', price: 110 },
  { shop: 'supermarket', subCat: 'frozen', name: 'الجلبانة الكونجلي', price: 320 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'بطاطا', price: 80 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'بصل', price: 60 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'طماطم', price: 120 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'فلفل حلو', price: 140 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'فلفل حار', price: 160 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'باذنجان', price: 100 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'جزر', price: 80 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'بسباس', price: 90 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'شفلور', price: 100 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'خيار', price: 110 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'جريوات', price: 120 },
  { shop: 'vegetables', subCat: 'veg', unitType: 'weight', name: 'لفت', price: 70 },
  { shop: 'vegetables', subCat: 'fruits', unitType: 'weight', name: 'ليمون', price: 150 },
  { shop: 'vegetables', subCat: 'fruits', unitType: 'weight', name: 'دقلة', price: 450 },
  { shop: 'vegetables', subCat: 'fruits', unitType: 'weight', name: 'فاكهة', price: 250 },
  { shop: 'vegetables', subCat: 'herbs_veg', unitType: 'bunch', name: 'قسبر/معدنوس', price: 30 },
  { shop: 'vegetables', subCat: 'herbs_veg', unitType: 'bunch', name: 'سلطة (خس)', price: 60 },
  { shop: 'vegetables', subCat: 'herbs_veg', unitType: 'bunch', name: 'نعناع', price: 30 },
  { shop: 'vegetables', subCat: 'herbs_veg', unitType: 'bunch', name: 'سلق', price: 40 },
  { shop: 'herbalist', subCat: 'nuts', name: 'لوز', price: 1800 },
  { shop: 'herbalist', subCat: 'nuts', name: 'جوز', price: 1600 },
  { shop: 'herbalist', subCat: 'nuts', name: 'كاوكاو', price: 650 },
  { shop: 'herbalist', subCat: 'nuts', name: 'جلجلانية', price: 700 },
  { shop: 'herbalist', subCat: 'spices', name: 'الفريك', price: 450 },
  { shop: 'herbalist', subCat: 'spices', name: 'فلفل أحمر حلو', price: 900 },
  { shop: 'herbalist', subCat: 'spices', name: 'القسبر', price: 800 },
  { shop: 'herbalist', subCat: 'spices', name: 'فلفل أكحل', price: 1600 },
  { shop: 'herbalist', subCat: 'spices', name: 'راس الحانوت', price: 1000 },
  { shop: 'herbalist', subCat: 'spices', name: 'كاري', price: 1100 },
  { shop: 'butcher', name: 'دجاجة', price: 450, byWeight: true },
  { shop: 'butcher', name: 'بلاطو بيض', price: 520, byWeight: false },
  { shop: 'butcher', name: 'لحم مرحي', price: 1600, byWeight: true }
];

const SAVED_MENU_DAYS = [
  { dayName: 'السبت', lunch: 'حمص/لوبيا', dinner: 'بيض' },
  { dayName: 'الأحد', lunch: 'تقليدي/مقروني', dinner: 'بيض' },
  { dayName: 'الاثنين', lunch: 'حريرة على يومين', dinner: 'بيتزا كاري/محشية' },
  { dayName: 'الثلاثاء', lunch: 'باذنجان', dinner: 'مملحات + خبز شباتي' },
  { dayName: 'الأربعاء', lunch: 'شربة فريك على يومين', dinner: 'كسرة محشية/محاجب' },
  { dayName: 'الخميس', lunch: 'روز', dinner: 'شباتي' },
  { dayName: 'الجمعة', lunch: 'عدس', dinner: 'كسرة أو خبز دار' }
];

const EMPTY_DAYS = ['السبت', 'الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة']
  .map(dayName => ({ dayName, lunch: '', dinner: '' }));

const WEEK_NAMES = ['الأسبوع الأول', 'الأسبوع الثاني', 'الأسبوع الثالث', 'الأسبوع الرابع'];

async function seedUserData(userId) {
  const db = getClient();
  const stmts = [
    {
      sql: `INSERT OR IGNORE INTO user_settings (user_id, month_name, budget, veg_manual_total, allocations_json)
            VALUES (?, 'ديسمبر 2026', 40000, 0, ?)`,
      args: [userId, JSON.stringify({ supermarket: 0, vegetables: 0, herbalist: 0, butcher: 0, water_bread: 0 })]
    }
  ];

  DEFAULT_SUPER_SUBCATS.forEach((sc, idx) => {
    stmts.push({
      sql: `INSERT OR IGNORE INTO sub_categories (user_id, sub_key, name, icon, bg, fg, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
      args: [userId, sc.key, sc.name, sc.icon, sc.bg, sc.fg, idx]
    });
  });

  SEED_PRODUCTS.forEach((p, idx) => {
    stmts.push({
      sql: `INSERT OR IGNORE INTO catalog_products (id, user_id, shop, sub_cat, unit_type, by_weight, name, price, sort_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        `prd_seed_${idx + 1}`,
        userId,
        p.shop,
        p.subCat || null,
        p.unitType || null,
        p.byWeight ? 1 : 0,
        p.name,
        p.price || 0,
        idx
      ]
    });
  });

  WEEK_NAMES.forEach((title, idx) => {
    const days = idx === 0 ? SAVED_MENU_DAYS : EMPTY_DAYS;
    stmts.push({
      sql: `INSERT OR IGNORE INTO meal_weeks (id, user_id, week_index, title, start_date, end_date, days_json)
            VALUES (?, ?, ?, ?, '', '', ?)`,
      args: [`wk_seed_${idx + 1}`, userId, idx, title, JSON.stringify(days)]
    });
  });

  await db.batch(stmts, 'write');
}

async function initializeDatabase() {
  const db = getClient();

  await db.batch([
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS user_settings (
      user_id INTEGER PRIMARY KEY,
      month_name TEXT NOT NULL DEFAULT 'ديسمبر 2026',
      budget REAL NOT NULL DEFAULT 40000,
      veg_manual_total REAL NOT NULL DEFAULT 0,
      allocations_json TEXT NOT NULL DEFAULT '{"supermarket":0,"vegetables":0,"herbalist":0,"butcher":0,"water_bread":0}',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS sub_categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      sub_key TEXT NOT NULL,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      bg TEXT NOT NULL,
      fg TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0,
      UNIQUE(user_id, sub_key),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS catalog_products (
      id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      shop TEXT NOT NULL,
      sub_cat TEXT,
      unit_type TEXT,
      by_weight INTEGER NOT NULL DEFAULT 0,
      name TEXT NOT NULL,
      price REAL NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS shopping_list_items (
      id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      prod_id TEXT,
      shop TEXT NOT NULL,
      sub_cat TEXT,
      unit_type TEXT,
      by_weight INTEGER NOT NULL DEFAULT 0,
      name TEXT NOT NULL,
      unit_price REAL NOT NULL DEFAULT 0,
      qty REAL NOT NULL DEFAULT 1,
      bought INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (user_id, id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`,
    `CREATE TABLE IF NOT EXISTS meal_weeks (
      id TEXT NOT NULL,
      user_id INTEGER NOT NULL,
      week_index INTEGER NOT NULL,
      title TEXT NOT NULL,
      start_date TEXT DEFAULT '',
      end_date TEXT DEFAULT '',
      days_json TEXT NOT NULL,
      PRIMARY KEY (user_id, id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`
  ], 'write');

  // Ensure default account (Asma / 20262027) exists in Turso / SQLite
  const existing = await db.execute({
    sql: 'SELECT id FROM users WHERE LOWER(name) = ? OR LOWER(email) = ?',
    args: ['asma', 'asma@home.app']
  });

  if (!existing.rows || existing.rows.length === 0) {
    const hash = bcrypt.hashSync('20262027', 10);
    const ins = await db.execute({
      sql: 'INSERT OR IGNORE INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      args: ['Asma', 'asma@home.app', hash]
    });
    const uid = ins.lastInsertRowid ? Number(ins.lastInsertRowid) : null;
    if (uid) {
      await seedUserData(uid);
      console.log('✅ تم إنشاء الحساب الأساسي في قاعدة البيانات السحابية: Asma / 20262027');
    }
  }
}

async function ensureDbReady() {
  if (!initPromise) {
    initPromise = initializeDatabase().catch(err => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

async function getUserState(userId) {
  const db = getClient();

  let settingsRes = await db.execute({
    sql: 'SELECT * FROM user_settings WHERE user_id = ?',
    args: [userId]
  });

  if (!settingsRes.rows || settingsRes.rows.length === 0) {
    await seedUserData(userId);
    settingsRes = await db.execute({
      sql: 'SELECT * FROM user_settings WHERE user_id = ?',
      args: [userId]
    });
  }

  const settings = settingsRes.rows[0];

  const [subRes, catRes, listRes, weekRes] = await Promise.all([
    db.execute({
      sql: `SELECT sub_key AS key, name, icon, bg, fg
            FROM sub_categories WHERE user_id = ? ORDER BY sort_order ASC`,
      args: [userId]
    }),
    db.execute({
      sql: `SELECT id, shop, sub_cat AS subCat, unit_type AS unitType, by_weight AS byWeight, name, price
            FROM catalog_products WHERE user_id = ? ORDER BY sort_order ASC`,
      args: [userId]
    }),
    db.execute({
      sql: `SELECT id, prod_id AS prodId, shop, sub_cat AS subCat, unit_type AS unitType,
                   by_weight AS byWeight, name, unit_price AS unitPrice, qty, bought, created_at AS createdAt
            FROM shopping_list_items WHERE user_id = ? ORDER BY sort_order ASC`,
      args: [userId]
    }),
    db.execute({
      sql: `SELECT id, title, start_date AS startDate, end_date AS endDate, days_json AS daysJson
            FROM meal_weeks WHERE user_id = ? ORDER BY week_index ASC`,
      args: [userId]
    })
  ]);

  const subCategories = subRes.rows.map(r => ({
    key: String(r.key),
    name: String(r.name),
    icon: String(r.icon),
    bg: String(r.bg),
    fg: String(r.fg)
  }));

  const catalog = catRes.rows.map(r => ({
    id: String(r.id),
    shop: String(r.shop),
    subCat: r.subCat ? String(r.subCat) : null,
    subCategory: r.subCat ? String(r.subCat) : null,
    unitType: r.unitType ? String(r.unitType) : null,
    byWeight: Boolean(Number(r.byWeight)),
    name: String(r.name),
    price: Number(r.price) || 0
  }));

  const shoppingList = listRes.rows.map(r => ({
    id: String(r.id),
    prodId: r.prodId ? String(r.prodId) : null,
    shop: String(r.shop),
    subCat: r.subCat ? String(r.subCat) : null,
    subCategory: r.subCat ? String(r.subCat) : null,
    unitType: r.unitType ? String(r.unitType) : null,
    byWeight: Boolean(Number(r.byWeight)),
    name: String(r.name),
    unitPrice: Number(r.unitPrice) || 0,
    qty: Number(r.qty) || 0,
    bought: Boolean(Number(r.bought)),
    createdAt: Number(r.createdAt) || 0
  }));

  const weeks = weekRes.rows.map(r => ({
    id: String(r.id),
    title: String(r.title),
    startDate: r.startDate ? String(r.startDate) : '',
    endDate: r.endDate ? String(r.endDate) : '',
    days: JSON.parse(String(r.daysJson || '[]'))
  }));

  let allocations = { supermarket: 0, vegetables: 0, herbalist: 0, butcher: 0, water_bread: 0 };
  try {
    allocations = { ...allocations, ...JSON.parse(String(settings.allocations_json || '{}')) };
  } catch (e) {}

  return {
    monthName: String(settings.month_name || 'ديسمبر 2026'),
    budget: Number(settings.budget) || 0,
    vegManualTotal: Number(settings.veg_manual_total) || 0,
    allocations,
    subCategories,
    catalog,
    shoppingList,
    weeks
  };
}

async function saveUserState(userId, payload) {
  const db = getClient();
  const monthName = String(payload.monthName || 'ديسمبر 2026').slice(0, 80);
  const budget = Math.max(0, Number(payload.budget) || 0);
  const vegManualTotal = Math.max(0, Number(payload.vegManualTotal) || 0);
  const allocationsJson = JSON.stringify(payload.allocations || {
    supermarket: 0, vegetables: 0, herbalist: 0, butcher: 0, water_bread: 0
  });

  const stmts = [
    {
      sql: `INSERT INTO user_settings (user_id, month_name, budget, veg_manual_total, allocations_json, updated_at)
            VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
            ON CONFLICT(user_id) DO UPDATE SET
              month_name = excluded.month_name,
              budget = excluded.budget,
              veg_manual_total = excluded.veg_manual_total,
              allocations_json = excluded.allocations_json,
              updated_at = CURRENT_TIMESTAMP`,
      args: [userId, monthName, budget, vegManualTotal, allocationsJson]
    }
  ];

  if (Array.isArray(payload.subCategories)) {
    stmts.push({ sql: 'DELETE FROM sub_categories WHERE user_id = ?', args: [userId] });
    payload.subCategories.forEach((sc, idx) => {
      if (!sc || !sc.key) return;
      stmts.push({
        sql: `INSERT INTO sub_categories (user_id, sub_key, name, icon, bg, fg, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [userId, String(sc.key), String(sc.name || ''), String(sc.icon || '🛒'), String(sc.bg || '#F5F3FF'), String(sc.fg || '#6D28D9'), idx]
      });
    });
  }

  if (Array.isArray(payload.catalog)) {
    stmts.push({ sql: 'DELETE FROM catalog_products WHERE user_id = ?', args: [userId] });
    payload.catalog.forEach((p, idx) => {
      if (!p || !p.id) return;
      stmts.push({
        sql: `INSERT INTO catalog_products (id, user_id, shop, sub_cat, unit_type, by_weight, name, price, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(p.id),
          userId,
          String(p.shop || 'supermarket'),
          p.subCat || p.subCategory || null,
          p.unitType || null,
          p.byWeight ? 1 : 0,
          String(p.name || ''),
          Math.max(0, Number(p.price) || 0),
          idx
        ]
      });
    });
  }

  if (Array.isArray(payload.shoppingList)) {
    stmts.push({ sql: 'DELETE FROM shopping_list_items WHERE user_id = ?', args: [userId] });
    payload.shoppingList.forEach((it, idx) => {
      if (!it || !it.id) return;
      stmts.push({
        sql: `INSERT INTO shopping_list_items (id, user_id, prod_id, shop, sub_cat, unit_type, by_weight, name, unit_price, qty, bought, created_at, sort_order)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(it.id),
          userId,
          it.prodId ? String(it.prodId) : null,
          String(it.shop || 'supermarket'),
          it.subCat || it.subCategory || null,
          it.unitType || null,
          it.byWeight ? 1 : 0,
          String(it.name || ''),
          Math.max(0, Number(it.unitPrice) || 0),
          Math.max(0, Number(it.qty) || 0),
          it.bought ? 1 : 0,
          Number(it.createdAt) || Date.now(),
          idx
        ]
      });
    });
  }

  if (Array.isArray(payload.weeks)) {
    stmts.push({ sql: 'DELETE FROM meal_weeks WHERE user_id = ?', args: [userId] });
    payload.weeks.forEach((w, idx) => {
      if (!w || !w.id) return;
      stmts.push({
        sql: `INSERT INTO meal_weeks (id, user_id, week_index, title, start_date, end_date, days_json)
              VALUES (?, ?, ?, ?, ?, ?, ?)`,
        args: [
          String(w.id),
          userId,
          idx,
          String(w.title || `الأسبوع ${idx + 1}`),
          String(w.startDate || ''),
          String(w.endDate || ''),
          JSON.stringify(Array.isArray(w.days) ? w.days : EMPTY_DAYS)
        ]
      });
    });
  }

  await db.batch(stmts, 'write');
}

module.exports = {
  getClient,
  ensureDbReady,
  seedUserData,
  getUserState,
  saveUserState
};
