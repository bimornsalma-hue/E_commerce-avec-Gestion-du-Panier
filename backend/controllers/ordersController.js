const db = require('../config/database');

// Changements de statut permis
const NEXT = {
  en_attente: ['payee', 'en_preparation'], // en_preparation : paiement à la livraison
  payee: ['en_preparation'],
  en_preparation: ['expediee'],
  expediee: ['livree']
};

function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

function readId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) throw fail(400, 'Identifiant invalide');
  return id;
}

// Un client ne voit que ses commandes, l'admin les voit toutes
async function findOrder(conn, req, lock = '') {
  const [rows] = await conn.query(`SELECT * FROM orders WHERE id = ? ${lock}`, [readId(req)]);
  const order = rows[0];
  if (!order || (req.user.role !== 'admin' && order.user_id !== req.user.id)) {
    throw fail(404, 'Commande introuvable');
  }
  return order;
}

exports.list = async (req, res) => {
  const admin = req.user.role === 'admin';
  const [rows] = await db.query(
    `SELECT * FROM orders ${admin ? '' : 'WHERE user_id = ?'} ORDER BY created_at DESC, id DESC`,
    admin ? [] : [req.user.id]
  );
  res.json(rows);
};

exports.detail = async (req, res) => {
  const order = await findOrder(db, req);
  const [items] = await db.query(
    'SELECT product_id, product_name, quantity, unit_price FROM order_items WHERE order_id = ?',
    [order.id]
  );
  res.json({ ...order, items });
};

exports.setStatus = async (req, res) => {
  if (req.user.role !== 'admin') throw fail(403, 'Réservé à l’admin');
  const order = await findOrder(db, req);
  const status = req.body?.status;
  if (!(NEXT[order.status] || []).includes(status)) {
    throw fail(400, `Passage de ${order.status} à ${status} impossible`);
  }
  const [result] = await db.query(
    'UPDATE orders SET status = ? WHERE id = ? AND status = ?',
    [status, order.id, order.status]
  );
  if (!result.affectedRows) throw fail(400, 'La commande a changé, réessayez');
  res.json({ id: order.id, status });
};

exports.cancel = async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const order = await findOrder(conn, req, 'FOR UPDATE');
    if (!['en_attente', 'payee'].includes(order.status)) {
      throw fail(400, 'Cette commande ne peut plus être annulée');
    }
    // Remet les produits en stock
    await conn.query(
      `UPDATE products p
       JOIN (SELECT product_id, SUM(quantity) AS qty FROM order_items
             WHERE order_id = ? GROUP BY product_id) i ON i.product_id = p.id
       SET p.stock = p.stock + i.qty`,
      [order.id]
    );
    await conn.query("UPDATE orders SET status = 'annulee' WHERE id = ?", [order.id]);
    await conn.commit();
    res.json({ message: 'Commande annulée' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};

exports.create = async (req, res) => {
  const address = String(req.body?.shipping_address || '').trim();
  if (address.length < 5 || address.length > 255) throw fail(400, 'Adresse de livraison invalide');

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [items] = await conn.query(
      `SELECT ci.id, ci.product_id, ci.quantity, p.name, p.price, p.stock, p.is_active
       FROM carts c
       JOIN cart_items ci ON ci.cart_id = c.id
       JOIN products p ON p.id = ci.product_id
       WHERE c.user_id = ? FOR UPDATE`,
      [req.user.id]
    );
    if (!items.length) throw fail(400, 'Le panier est vide');
    for (const i of items) {
      if (!i.is_active || i.stock < i.quantity) throw fail(400, `Stock insuffisant : ${i.name}`);
    }
    const total = items.reduce((s, i) => s + Math.round(i.price * 100) * i.quantity, 0) / 100;
    const [order] = await conn.query(
      'INSERT INTO orders (user_id, total, shipping_address) VALUES (?, ?, ?)',
      [req.user.id, total, address]
    );
    for (const i of items) {
      await conn.query(
        'INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price) VALUES (?, ?, ?, ?, ?)',
        [order.insertId, i.product_id, i.name, i.quantity, i.price]
      );
      await conn.query('UPDATE products SET stock = stock - ? WHERE id = ?', [i.quantity, i.product_id]);
      await conn.query('DELETE FROM cart_items WHERE id = ?', [i.id]);
    }
    await conn.commit();
    res.status(201).json({ id: order.insertId, total, status: 'en_attente' });
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
};