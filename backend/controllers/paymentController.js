const db = require('../config/database');
const erreur = (status, message) => Object.assign(new Error(message), { status });

exports.pay = async (req, res, next) => {
  let cx;
  try {
    const { method, simulateFailure } = req.body || {};
    const address = String(req.body?.address || '').trim();
    if (!['carte_simulee', 'a_la_livraison'].includes(method) ||
        !address || address.length > 255) {
      throw erreur(400, 'Adresse ou mode de paiement invalide');
    }
    const carte = method === 'carte_simulee';
    if (carte && simulateFailure) throw erreur(400, 'Paiement refusé (simulation)');

    cx = await db.getConnection();
    await cx.beginTransaction();

    const [items] = await cx.query(
      `SELECT p.id, p.name, p.price, p.stock, p.is_active, c.quantity
       FROM carts k
       JOIN cart_items c ON c.cart_id = k.id
       JOIN products p ON p.id = c.product_id
       WHERE k.user_id = ? ORDER BY p.id FOR UPDATE`, [req.user.id]);
    if (!items.length) throw erreur(400, 'Panier vide');

    const bloque = items.find((i) => !i.is_active || i.quantity > i.stock);
    if (bloque) throw erreur(400, `Produit indisponible : ${bloque.name}`);

    const total = (items.reduce(
      (t, i) => t + Math.round(i.price * 100) * i.quantity, 0) / 100).toFixed(2);

    const [order] = await cx.query(
      'INSERT INTO orders (user_id, total, status, shipping_address) VALUES (?, ?, ?, ?)',
      [req.user.id, total, carte ? 'payee' : 'en_attente', address]);

    for (const i of items) {
      await cx.query(
        `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price)
         VALUES (?, ?, ?, ?, ?)`,
        [order.insertId, i.id, i.name, i.quantity, i.price]);
      await cx.query('UPDATE products SET stock = stock - ? WHERE id = ?',
        [i.quantity, i.id]);
    }

    await cx.query(
      'INSERT INTO payments (order_id, amount, method, status) VALUES (?, ?, ?, ?)',
      [order.insertId, total, method, carte ? 'reussi' : 'en_attente']);
    await cx.query(
      `DELETE c FROM cart_items c JOIN carts k ON k.id = c.cart_id
       WHERE k.user_id = ?`, [req.user.id]);

    await cx.commit();
    res.json({ message: 'Commande confirmée', orderId: order.insertId, total });
  } catch (e) {
    if (cx) await cx.rollback().catch(() => {});
    next(e);
  } finally {
    if (cx) cx.release();
  }
};