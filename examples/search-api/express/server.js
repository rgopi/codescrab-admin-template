/**
 * Express 4/5 + mysql2 example for SearchSelect.
 *
 *   npm install express mysql2 express-rate-limit
 *   DB_HOST=... DB_USER=... DB_PASS=... DB_NAME=... node server.js
 *
 * GET  /api/customers?search=go&page=1&limit=20&searchMode=contains
 * POST /api/customers   {"search":"go","page":1,"limit":20,"searchMode":"contains"}
 *
 * Returns the same JSON shape as the Core PHP and Laravel examples.
 */
import express from 'express';
import rateLimit from 'express-rate-limit';
import mysql from 'mysql2/promise';

const MAX_LIMIT = 100;
const MAX_SEARCH = 100;
const MODES = ['startsWith', 'contains', 'endsWith'];

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  connectionLimit: 10,
});

const app = express();
app.use(express.json({ limit: '10kb' }));

const fail = (res, status, message, errors) => res.status(status).json({ success: false, message, ...(errors && { errors }) });

// Rate limit: 60 searches a minute per client.
const limiter = rateLimit({
  windowMs: 60_000,
  limit: 60,
  handler: (req, res) => fail(res, 429, 'Too many searches. Wait a moment and try again.'),
});

// Authentication: replace with your own (JWT, session...).
function requireAuth(req, res, next) {
  // if (!req.headers.authorization) return fail(res, 401, 'Sign in again to search.');
  next();
}

const toInt = (v, fallback) => (v === undefined || v === '' ? fallback : /^\d+$/.test(String(v)) ? Number(v) : NaN);

async function searchCustomers(req, res) {
  const input = req.method === 'POST' ? req.body ?? {} : req.query;

  // 1. Validate.
  const search = String(input.search ?? '').trim().replace(/\s+/g, ' ');
  const page = toInt(input.page, 1);
  const limit = toInt(input.limit, 20);
  const searchMode = String(input.searchMode ?? 'contains');
  const errors = {};
  if (search.length > MAX_SEARCH) errors.search = [`Search may be at most ${MAX_SEARCH} characters.`];
  if (!Number.isInteger(page) || page < 1) errors.page = ['Page must be a whole number from 1.'];
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) errors.limit = [`Limit must be a whole number from 1 to ${MAX_LIMIT}.`];
  if (!MODES.includes(searchMode)) errors.searchMode = ['Search mode must be startsWith, contains or endsWith.'];
  if (Object.keys(errors).length) return fail(res, 422, 'The search request is not valid.', errors);

  // 2. LIKE pattern with the user's wildcards escaped; values go in as ? placeholders.
  const escaped = search.replace(/[\\%_]/g, (c) => '\\' + c);
  const pattern = searchMode === 'startsWith' ? `${escaped}%` : searchMode === 'endsWith' ? `%${escaped}` : `%${escaped}%`;
  const where = search ? "WHERE name LIKE ? ESCAPE '\\\\'" : '';
  const params = search ? [pattern] : [];

  try {
    const [[{ total }]] = await pool.execute(`SELECT COUNT(*) AS total FROM customers ${where}`, params);
    // 3. Paginate. limit and offset are validated integers.
    const offset = (page - 1) * limit;
    const [data] = await pool.query(
      `SELECT id, name, email, phone, city, company FROM customers ${where} ORDER BY name ASC, id ASC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    );
    const lastPage = Math.max(1, Math.ceil(Number(total) / limit));

    // 4. Standard response.
    res.json({
      success: true,
      data,
      pagination: { currentPage: page, perPage: limit, total: Number(total), lastPage, hasMore: page < lastPage },
      meta: { search, searchMode },
    });
  } catch (err) {
    console.error('Customer search failed', err); // log details, never send them
    fail(res, 500, 'Unable to fetch customers.');
  }
}

app.get('/api/customers', limiter, requireAuth, searchCustomers);
app.post('/api/customers', limiter, requireAuth, searchCustomers);

// Malformed JSON bodies.
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'The request body is not valid JSON.');
  next(err);
});

app.listen(process.env.PORT ?? 3001, () => console.log('Search API listening'));
