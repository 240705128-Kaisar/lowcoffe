require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('./db');
const { auth, adminOnly } = require('./middleware');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => res.json({ message: 'Low Coffe API berjalan' }));

// ---------- AUTH ----------
app.post('/auth/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: 'Nama, email, dan password wajib diisi' });
    if (password.length < 6)
      return res.status(400).json({ message: 'Password minimal 6 karakter' });

    const [dup] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (dup.length) return res.status(409).json({ message: 'Email sudah terdaftar' });

    const hash = await bcrypt.hash(password, 10);
    await db.query(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hash]
    );
    res.status(201).json({ message: 'Registrasi berhasil' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

app.post('/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password || '', user.password)))
      return res.status(401).json({ message: 'Email atau password salah' });

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
});

app.get('/auth/me', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, name, email, role FROM users WHERE id = ?', [req.user.id]);
  if (!rows.length) return res.status(404).json({ message: 'User tidak ditemukan' });
  res.json(rows[0]);
});

// ---------- MENU (CRUD) ----------
app.get('/menu', auth, async (req, res) => {
  const { q, category } = req.query;
  let sql = 'SELECT * FROM menu_items WHERE 1=1';
  const params = [];
  if (q) { sql += ' AND name LIKE ?'; params.push(`%${q}%`); }
  if (category) { sql += ' AND category = ?'; params.push(category); }
  sql += ' ORDER BY id DESC';
  const [rows] = await db.query(sql, params);
  res.json(rows);
});

app.post('/menu', auth, adminOnly, async (req, res) => {
  const { name, category, price, image_url, is_available } = req.body;
  if (!name || !category || price == null)
    return res.status(400).json({ message: 'Nama, kategori, dan harga wajib diisi' });
  const [r] = await db.query(
    'INSERT INTO menu_items (name, category, price, image_url, is_available) VALUES (?,?,?,?,?)',
    [name, category, price, image_url || null, is_available ?? true]
  );
  res.status(201).json({ id: r.insertId, message: 'Menu ditambahkan' });
});

app.put('/menu/:id', auth, adminOnly, async (req, res) => {
  const { name, category, price, image_url, is_available } = req.body;
  const [r] = await db.query(
    `UPDATE menu_items SET name=?, category=?, price=?, image_url=?, is_available=?
     WHERE id=?`,
    [name, category, price, image_url || null, is_available ?? true, req.params.id]
  );
  if (!r.affectedRows) return res.status(404).json({ message: 'Menu tidak ditemukan' });
  res.json({ message: 'Menu diperbarui' });
});

app.delete('/menu/:id', auth, adminOnly, async (req, res) => {
  const [r] = await db.query('DELETE FROM menu_items WHERE id = ?', [req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Menu tidak ditemukan' });
  res.json({ message: 'Menu dihapus' });
});

app.use(require('./routes-customer'));
app.use(require('./routes-admin'));
app.use(require('./routes-customer'));
app.use(require('./routes-admin'));
const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => console.log(`API jalan di port ${PORT}`));



