const express = require('express');
const db = require('./db');
const { auth, adminOnly } = require('./middleware');
const router = express.Router();

const STATUSES = ['baru', 'diproses', 'selesai', 'dibatalkan'];

// Ringkasan dashboard
router.get('/admin/summary', auth, adminOnly, async (req, res) => {
  const [[t]] = await db.query(
    `SELECT COUNT(*) AS orders, COALESCE(SUM(total), 0) AS revenue
     FROM orders WHERE DATE(created_at) = CURDATE() AND status <> 'dibatalkan'`);
  const [[m]] = await db.query('SELECT COUNT(*) AS n FROM menu_items WHERE is_available = 1');
  const [[b]] = await db.query("SELECT COUNT(*) AS n FROM orders WHERE status = 'baru'");
  res.json({
    ordersToday: t.orders,
    revenueToday: Number(t.revenue),
    activeMenu: m.n,
    newOrders: b.n,
  });
});

// Daftar semua pesanan (admin)
router.get('/orders', auth, adminOnly, async (req, res) => {
  const { status } = req.query;
  let sql = `SELECT o.id, o.total, o.status, o.created_at, u.name AS customer,
      GROUP_CONCAT(CONCAT(m.name, ' x', oi.qty) SEPARATOR ', ') AS items
    FROM orders o
    JOIN users u ON u.id = o.user_id
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN menu_items m ON m.id = oi.menu_id`;
  const params = [];
  if (status && STATUSES.includes(status)) { sql += ' WHERE o.status = ?'; params.push(status); }
  sql += ' GROUP BY o.id ORDER BY o.id DESC';
  const [rows] = await db.query(sql, params);
  res.json(rows);
});

// Ubah status pesanan
router.patch('/orders/:id/status', auth, adminOnly, async (req, res) => {
  const { status } = req.body;
  if (!STATUSES.includes(status))
    return res.status(400).json({ message: 'Status tidak valid' });
  const [r] = await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  if (!r.affectedRows) return res.status(404).json({ message: 'Pesanan tidak ditemukan' });
  res.json({ message: 'Status diperbarui' });
});

// Laporan penjualan (pesanan dibatalkan tidak dihitung)
router.get('/admin/reports', auth, adminOnly, async (req, res) => {
  const days = [7, 30, 90].includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  const [daily] = await db.query(
    `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS orders, SUM(total) AS revenue
     FROM orders
     WHERE status <> 'dibatalkan' AND created_at >= (CURDATE() - INTERVAL ? DAY)
     GROUP BY day ORDER BY day`, [days - 1]);
  const [top] = await db.query(
    `SELECT m.name, SUM(oi.qty) AS qty
     FROM order_items oi
     JOIN orders o ON o.id = oi.order_id
     JOIN menu_items m ON m.id = oi.menu_id
     WHERE o.status <> 'dibatalkan' AND o.created_at >= (CURDATE() - INTERVAL ? DAY)
     GROUP BY m.id, m.name ORDER BY qty DESC LIMIT 5`, [days - 1]);

  const series = daily.map((d) => ({ day: d.day, orders: d.orders, revenue: Number(d.revenue) }));
  const totalRevenue = series.reduce((s, d) => s + d.revenue, 0);
  const totalOrders = series.reduce((s, d) => s + d.orders, 0);
  res.json({
    days,
    totalRevenue,
    totalOrders,
    avgOrder: totalOrders ? Math.round(totalRevenue / totalOrders) : 0,
    daily: series,
    top: top.map((t) => ({ name: t.name, qty: Number(t.qty) })),
  });
});

module.exports = router;
