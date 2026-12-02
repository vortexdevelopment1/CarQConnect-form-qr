require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Database = require('better-sqlite3');
const QRCode = require('qrcode');
const ExcelJS = require('exceljs');

const app = express();
const PORT = process.env.PORT || 3000;
const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, '');
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'change-this-strong-password';
const GOOGLE_SHEET_WEBHOOK_URL = (process.env.GOOGLE_SHEET_WEBHOOK_URL || '').trim();

// Trust proxy when deployed behind Render, Railway, or Nginx
app.set('trust proxy', 1);

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize SQLite database
const db = new Database(path.join(dataDir, 'carq.db'));
db.pragma('journal_mode = WAL');
db.exec(`
  CREATE TABLE IF NOT EXISTS registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    mobile TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL DEFAULT '',
    address TEXT NOT NULL,
    created_at TEXT NOT NULL
  )
`);

// Safe migration: add email column if upgrading an existing database
const columns = db.prepare('PRAGMA table_info(registrations)').all();
if (!columns.some((col) => col.name === 'email')) {
  db.exec("ALTER TABLE registrations ADD COLUMN email TEXT NOT NULL DEFAULT ''");
}

// Security & CORS middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: false, limit: '16kb' }));

// Rate limiter for registration endpoint
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many registration attempts from this IP. Please try again after 15 minutes.'
  }
});

// Helper: strip HTML tags and normalize whitespace
function sanitizeText(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Helper: format UTC ISO timestamp to IST string
function formatIST(isoString) {
  const date = new Date(isoString);
  return date.toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true
  });
}

// Helper: write/update local Excel file (data/registrations.xlsx)
const excelFilePath = path.join(dataDir, 'registrations.xlsx');
async function syncExcelFile() {
  const rows = db
    .prepare('SELECT id, name, mobile, email, address, created_at FROM registrations ORDER BY id ASC')
    .all();

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'carQconnect';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet('Registrations', {
    views: [{ state: 'frozen', ySplit: 1 }]
  });

  sheet.columns = [
    { header: 'Sr No', key: 'srNo', width: 10 },
    { header: 'Name', key: 'name', width: 26 },
    { header: 'Mobile', key: 'mobile', width: 16 },
    { header: 'Email', key: 'email', width: 30 },
    { header: 'Address', key: 'address', width: 42 },
    { header: 'Date & Time (IST)', key: 'dateTime', width: 26 }
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF101828' }
  };
  headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
  headerRow.height = 24;

  rows.forEach((row, index) => {
    sheet.addRow({
      srNo: index + 1,
      name: row.name,
      mobile: row.mobile,
      email: row.email || '',
      address: row.address,
      dateTime: formatIST(row.created_at)
    });
  });

  await workbook.xlsx.writeFile(excelFilePath);
}

// Helper: HTTP Basic Auth middleware for admin routes
function requireAdminAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="carQconnect Admin"');
    return res.status(401).send('Authentication required.');
  }

  const base64Credentials = authHeader.slice(6);
  const credentials = Buffer.from(base64Credentials, 'base64').toString('utf8');
  const colonIndex = credentials.indexOf(':');
  const password = colonIndex !== -1 ? credentials.slice(colonIndex + 1) : '';

  const expectedBuf = Buffer.from(ADMIN_PASSWORD, 'utf8');
  const providedBuf = Buffer.from(password, 'utf8');

  const isMatch =
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!isMatch) {
    res.setHeader('WWW-Authenticate', 'Basic realm="carQconnect Admin"');
    return res.status(401).send('Invalid password.');
  }

  next();
}

// Serve built React frontend from client/dist
const clientDistDir = path.join(__dirname, 'client', 'dist');
app.use(express.static(clientDistDir));

// Public API: Submit survey / interest entry
app.post('/api/register', registerLimiter, (req, res) => {
  const { name, mobile, email, address, website } = req.body || {};

  // Honeypot check: if filled by a bot, pretend success without saving
  if (website && String(website).trim().length > 0) {
    return res.status(200).json({
      success: true,
      message: 'Thank you for trusting us! Your response has been recorded. We truly appreciate your time.'
    });
  }

  const cleanName = sanitizeText(name);
  const cleanMobile = typeof mobile === 'string' ? mobile.replace(/\D/g, '') : '';
  const cleanEmail = sanitizeText(email).toLowerCase();
  const cleanAddress = sanitizeText(address);

  const errors = {};
  if (cleanName.length < 2 || cleanName.length > 80) {
    errors.name = 'Full name must be between 2 and 80 characters.';
  }
  if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
    errors.mobile = 'Mobile number must be exactly 10 digits and start with 6, 7, 8, or 9.';
  }
  if (cleanEmail.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = 'Please enter a valid email address (max 120 characters).';
  }
  if (cleanAddress.length < 5 || cleanAddress.length > 300) {
    errors.address = 'Address must be between 5 and 300 characters.';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Please fix the errors below.',
      errors
    });
  }

  try {
    const existing = db
      .prepare("SELECT id FROM registrations WHERE mobile = ? OR (email != '' AND email = ?)")
      .get(cleanMobile, cleanEmail);

    if (existing) {
      return res.status(409).json({
        success: false,
        duplicate: true,
        message: 'You have already joined. Thank you for your support!'
      });
    }

    const createdAt = new Date().toISOString();
    db.prepare(
      'INSERT INTO registrations (name, mobile, email, address, created_at) VALUES (?, ?, ?, ?, ?)'
    ).run(cleanName, cleanMobile, cleanEmail, cleanAddress, createdAt);

    // Auto-update data/registrations.xlsx in the background
    syncExcelFile().catch((err) => {
      console.error('Failed to sync local Excel file:', err);
    });

    // Auto-append to Google Sheet if GOOGLE_SHEET_WEBHOOK_URL is configured
    if (GOOGLE_SHEET_WEBHOOK_URL) {
      fetch(GOOGLE_SHEET_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          mobile: cleanMobile,
          email: cleanEmail,
          address: cleanAddress,
          dateTime: formatIST(createdAt)
        })
      }).catch((err) => {
        console.error('Failed to sync to Google Sheet:', err);
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Thank you for trusting us! Your response has been recorded. We truly appreciate your time.'
    });
  } catch (err) {
    console.error('Database error during registration:', err);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong on our end. Please try again.'
    });
  }
});

// Public API: Generate QR code PNG for BASE_URL?source=qr
app.get('/api/qr.png', async (req, res) => {
  try {
    const qrTargetUrl = `${BASE_URL}?source=qr`;
    const qrBuffer = await QRCode.toBuffer(qrTargetUrl, {
      type: 'png',
      width: 400,
      margin: 2,
      color: {
        dark: '#101828',
        light: '#FFFFFF'
      }
    });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(qrBuffer);
  } catch (err) {
    console.error('QR generation error:', err);
    return res.status(500).send('Failed to generate QR code.');
  }
});

// Public config endpoint (only exposes BASE_URL, never sensitive data)
app.get('/api/config', (req, res) => {
  res.json({ baseUrl: BASE_URL });
});

// Protected Admin Page
app.get('/admin', requireAdminAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Protected Admin API: List registrations
app.get('/api/admin/registrations', requireAdminAuth, (req, res) => {
  const query = sanitizeText(req.query.q || '');
  let rows;

  if (query) {
    const like = `%${query}%`;
    rows = db
      .prepare(
        'SELECT id, name, mobile, email, address, created_at FROM registrations WHERE name LIKE ? OR mobile LIKE ? OR email LIKE ? OR address LIKE ? ORDER BY id DESC'
      )
      .all(like, like, like, like);
  } else {
    rows = db
      .prepare('SELECT id, name, mobile, email, address, created_at FROM registrations ORDER BY id DESC')
      .all();
  }

  const totalRow = db.prepare('SELECT COUNT(*) AS total FROM registrations').get();

  res.json({
    total: totalRow.total,
    registrations: rows.map((row) => ({
      ...row,
      created_at_ist: formatIST(row.created_at)
    }))
  });
});

// Protected Admin API: Export registrations to Excel (.xlsx)
app.get('/api/admin/export.xlsx', requireAdminAuth, async (req, res) => {
  try {
    const rows = db
      .prepare('SELECT id, name, mobile, email, address, created_at FROM registrations ORDER BY id DESC')
      .all();

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'carQconnect';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Registrations', {
      views: [{ state: 'frozen', ySplit: 1 }]
    });

    sheet.columns = [
      { header: 'Sr No', key: 'srNo', width: 10 },
      { header: 'Name', key: 'name', width: 26 },
      { header: 'Mobile', key: 'mobile', width: 16 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Address', key: 'address', width: 42 },
      { header: 'Date & Time (IST)', key: 'dateTime', width: 26 }
    ];

    // Style header row
    const headerRow = sheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF101828' }
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'left' };
    headerRow.height = 24;

    rows.forEach((row, index) => {
      sheet.addRow({
        srNo: index + 1,
        name: row.name,
        mobile: row.mobile,
        email: row.email || '',
        address: row.address,
        dateTime: formatIST(row.created_at)
      });
    });

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="carqconnect-registrations.xlsx"'
    );

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error('Excel export error:', err);
    res.status(500).send('Failed to export Excel file.');
  }
});

app.listen(PORT, () => {
  console.log(`carQconnect server running on ${BASE_URL} (port ${PORT})`);
});
