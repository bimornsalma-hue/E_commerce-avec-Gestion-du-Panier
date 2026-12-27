const db = require('../config/database');

const positif = (n) => Number.isInteger(n) && n > 0;
const erreur = (status, message) => Object.assign(new Error(message), { status });

async function produitActif(id) {
  const [[p]] = await db.query(
    'SELECT stock FROM products WHERE id = ? AND is_active = TRUE', [id]);
  if (!p) throw erreur(404, 'Produit introuvable');
  return p;
}

exports.getCart = async (req, res, next) => {
  try {
    const [items] = await db.query(
      `SELECT p.id AS productId, p.name, p.price, p.stock, c.quantity
       FROM carts k
       JOIN cart_items c ON c.cart_id = k.id
       JOIN products p ON p.id = c.product_id
       WHERE k.user_id = ?`, [req.user.id]);
    const centimes = items.reduce(
      (t, i) => t + Math.round(i.price * 100) * i.quantity, 0);
    res.json({ items, total: (centimes / 100).toFixed(2) });
  } catch (e) { next(e); }
};

exports.addItem = async (req, res, next) => {
  try {
    const productId = Number(req.body?.productId);
    const quantity = Number(req.body?.quantity ?? 1);
    if (!positif(productId) || !positif(quantity)) throw erreur(400, 'Données invalides');

    const p = await produitActif(productId);
    const [[ligne]] = await db.query(
      `SELECT c.quantity FROM cart_items c JOIN carts k ON k.id = c.cart_id
       WHERE k.user_id = ? AND c.product_id = ?`,
      [req.user.id, productId]);
    if ((ligne?.quantity || 0) + quantity > p.stock) throw erreur(400, 'Stock insuffisant');

    // Crée le panier du client s'il n'existe pas encore
    const [cart] = await db.query(
      `INSERT INTO carts (user_id) VALUES (?)
       ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`, [req.user.id]);

    await db.query(
      `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
      [cart.insertId, productId, quantity]);
    res.json({ message: 'Produit ajouté au panier' });
  } catch (e) { next(e); }
};

exports.updateItem = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body?.quantity);
    if (!positif(productId) || !positif(quantity)) throw erreur(400, 'Données invalides');

    const p = await produitActif(productId);
    if (quantity > p.stock) throw erreur(400, 'Stock insuffisant');

    const [r] = await db.query(
      `UPDATE cart_items c JOIN carts k ON k.id = c.cart_id
       SET c.quantity = ? WHERE k.user_id = ? AND c.product_id = ?`,
      [quantity, req.user.id, productId]);
    if (!r.affectedRows) throw erreur(404, 'Article absent du panier');
    res.json({ message: 'Quantité modifiée' });
  } catch (e) { next(e); }
};

exports.removeItem = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!positif(productId)) throw erreur(400, 'Données invalides');
    const [r] = await db.query(
      `DELETE c FROM cart_items c JOIN carts k ON k.id = c.cart_id
       WHERE k.user_id = ? AND c.product_id = ?`,
      [req.user.id, productId]);
    if (!r.affectedRows) throw erreur(404, 'Article absent du panier');
    res.json({ message: 'Article retiré' });
  } catch (e) { next(e); }
};