require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getClient, ensureDbReady, seedUserData, getUserState, saveUserState } = require('../lib/db');

const app = express();
const JWT_SECRET = process.env.JWT_SECRET || 'asma_home_secure_secret_key_2026_2027_dz';
const IS_PROD = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: true, credentials: true }));
app.use(cookieParser());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

function setAuthCookie(res, user) {
  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
  res.cookie('asma_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: IS_PROD,
    path: '/',
    maxAge: 30 * 24 * 60 * 60 * 1000
  });
  return token;
}

// Ensure Turso / SQLite tables & default Asma account are ready before handling API routes
app.use('/api', async (req, res, next) => {
  if (req.path === '/health') return next();
  try {
    await ensureDbReady();
    next();
  } catch (err) {
    console.error('DB Init Error:', err);
    return res.status(500).json({ error: err.message || 'تعذر الاتصال بقاعدة البيانات السحابية' });
  }
});

async function requireAuth(req, res, next) {
  const token = req.cookies?.asma_token ||
    (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null);

  if (!token) {
    return res.status(401).json({ error: 'يرجى تسجيل الدخول أولاً' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const db = getClient();
    const resUser = await db.execute({
      sql: 'SELECT id, name, email, created_at FROM users WHERE id = ?',
      args: [decoded.id]
    });
    const row = resUser.rows?.[0];
    if (!row) return res.status(401).json({ error: 'الحساب غير موجود' });
    req.user = { id: Number(row.id), name: String(row.name), email: String(row.email) };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'انتهت صلاحية الجلسة، يرجى تسجيل الدخول مجدداً' });
  }
}

app.get('/api/health', async (req, res) => {
  try {
    await ensureDbReady();
    const db = getClient();
    await db.execute('SELECT 1');
    return res.json({
      status: 'ok',
      app: 'Asma Home (Vercel + Turso)',
      database: process.env.TURSO_DATABASE_URL ? 'Turso Cloud SQLite' : 'Local SQLite',
      time: new Date().toISOString()
    });
  } catch (err) {
    return res.status(500).json({
      status: 'error',
      error: err.message
    });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const body = req.body || {};
    const name = String(body.name || body.username || '').trim();
    const rawEmail = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!name || name.length < 2) {
      return res.status(400).json({ error: 'يرجى إدخال الاسم بشكل صحيح' });
    }
    const email = rawEmail || `${name.toLowerCase().replace(/\s+/g, '_')}@home.app`;
    if (password.length < 6) {
      return res.status(400).json({ error: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
    }

    const db = getClient();
    const existing = await db.execute({
      sql: 'SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(name) = ?',
      args: [email, name.toLowerCase()]
    });

    if (existing.rows && existing.rows.length > 0) {
      return res.status(409).json({ error: 'هذا الاسم أو البريد الإلكتروني مسجل مسبقاً' });
    }

    const hash = await bcrypt.hash(password, 10);
    const info = await db.execute({
      sql: 'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      args: [name, email, hash]
    });
    const user = { id: Number(info.lastInsertRowid), name, email };

    await seedUserData(user.id);
    setAuthCookie(res, user);

    return res.status(201).json({ user, state: await getUserState(user.id) });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الحساب' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const body = req.body || {};
    const identifier = String(
      body.identifier ?? body.email ?? body.username ?? body.name ?? body.login ?? ''
    ).trim().toLowerCase();
    const password = String(body.password ?? body.pass ?? '');

    if (!identifier || !password) {
      return res.status(400).json({ error: 'يرجى إدخال اسم المستخدم أو البريد الإلكتروني وكلمة المرور' });
    }

    const db = getClient();
    const result = await db.execute({
      sql: 'SELECT id, name, email, password_hash FROM users WHERE LOWER(email) = ? OR LOWER(name) = ?',
      args: [identifier, identifier]
    });

    const row = result.rows?.[0];
    if (!row) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    const ok = await bcrypt.compare(password, String(row.password_hash));
    if (!ok) {
      return res.status(401).json({ error: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    const user = { id: Number(row.id), name: String(row.name), email: String(row.email) };
    setAuthCookie(res, user);

    return res.json({ user, state: await getUserState(user.id) });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'حدث خطأ أثناء تسجيل الدخول' });
  }
});

app.post('/api/auth/logout', (req, res) => {
  res.clearCookie('asma_token', { path: '/' });
  return res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    return res.json({ user: req.user, state: await getUserState(req.user.id) });
  } catch (err) {
    console.error('GET /api/auth/me error:', err);
    return res.status(500).json({ error: 'تعذر تحميل بيانات الحساب' });
  }
});

app.get('/api/state', requireAuth, async (req, res) => {
  try {
    return res.json({ state: await getUserState(req.user.id) });
  } catch (err) {
    console.error('GET /api/state error:', err);
    return res.status(500).json({ error: 'تعذر تحميل البيانات من قاعدة البيانات' });
  }
});

app.put('/api/state', requireAuth, async (req, res) => {
  try {
    const payload = req.body?.state || req.body;
    if (!payload || typeof payload !== 'object') {
      return res.status(400).json({ error: 'بيانات غير صالحة' });
    }
    await saveUserState(req.user.id, payload);
    return res.json({ ok: true, savedAt: new Date().toISOString() });
  } catch (err) {
    console.error('PUT /api/state error:', err);
    return res.status(500).json({ error: 'تعذر حفظ البيانات في قاعدة البيانات' });
  }
});

module.exports = app;
