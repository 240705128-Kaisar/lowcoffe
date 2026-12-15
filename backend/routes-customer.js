const express = require('express');
const db = require('./db');
const { auth } = require('./middleware');
const router = express.Router();

// ---------- FAVORIT ----------
router.get('/favorites', auth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT m.* FROM favorites f JOIN menu_items m ON m.id = f.menu_id
     WHERE f.user_id = ? ORDER BY m.name`, [req.user.id]);
  res.json(rows);
});

router.post('/favorites/:menuId', auth, async (req, res) => {
  await db.query('INSERT IGNORE INTO favorites (user_id, menu_id) VALUES (?, ?)',
    [req.user.id, req.params.menuId]);
  res.status(201).json({ message: 'Ditambahkan ke favorit' });
});

router.delete('/favorites/:menuId', auth, async (req, res) => {
  await db.query('DELETE FROM favorites WHERE user_id = ? AND menu_id = ?',
    [req.user.id, req.params.menuId]);
  res.json({ message: 'Dihapus dari favorit' });
});

// ---------- PESANAN ----------
router.post('/orders', auth, async (req, res) => {
  const items = req.body.items;
  if (!Array.isArray(items) || !items.length)
    return res.status(400).json({ message: 'Keranjang kosong' });

  const conn = await db.getConnection();
  try {
    const ids = items.map((i) => Number(i.menu_id));
    const [menu] = await conn.query(
      'SELECT id, price, is_available FROM menu_items WHERE id IN (?)', [ids]);
    const byId = new Map(menu.map((m) => [m.id, m]));

    let total = 0;
    const lines = [];
    for (const it of items) {
      const m = byId.get(Number(it.menu_id));
      const qty = Number(it.qty);
      if (!m || !m.is_available)
        return res.status(400).json({ message: 'Ada menu yang sudah tidak tersedia' });
      if (!Number.isInteger(qty) || qty < 1)
        return res.status(400).json({ message: 'Jumlah tidak valid' });
      total += m.price * qty;          // harga diambil dari database, bukan dari klien
      lines.push([m.id, qty, m.price]);
    }

    await conn.beginTransaction();
    const [o] = await conn.query(
      'INSERT INTO orders (user_id, total) VALUES (?, ?)', [req.user.id, total]);
    for (const [mid, qty, price] of lines)
      await conn.query(
        'INSERT INTO order_items (order_id, menu_id, qty, price) VALUES (?,?,?,?)',
        [o.insertId, mid, qty, price]);
    await conn.commit();
    res.status(201).json({ id: o.insertId, total, message: 'Pesanan dibuat' });
  } catch (e) {
    await conn.rollback().catch(() => {});
    console.error(e);
    res.status(500).json({ message: 'Gagal membuat pesanan' });
  } finally {
    conn.release();
  }
});

router.get('/orders/mine', auth, async (req, res) => {
  const [rows] = await db.query(
    'SELECT id, total, status, created_at FROM orders WHERE user_id = ? ORDER BY id DESC',
    [req.user.id]);
  res.json(rows);
});

module.exports = router;
