const db = require('../config/database');
const JOINTURE = 'cart_items c JOIN carts k ON k.id = c.cart_id';

exports.getItems = async (userId) => {
  const [rows] = await db.query(
    `SELECT p.id AS productId, p.name, p.price, p.stock, p.image_url, c.quantity
     FROM ${JOINTURE} JOIN products p ON p.id = c.product_id
     WHERE k.user_id = ?`, [userId]);
  return rows;
};

exports.getProduct = async (productId) => {
  const [[p]] = await db.query(
    'SELECT stock FROM products WHERE id = ? AND is_active = TRUE', [productId]);
  return p;
};

exports.getQuantity = async (userId, productId) => {
  const [[ligne]] = await db.query(
    `SELECT c.quantity FROM ${JOINTURE} WHERE k.user_id = ? AND c.product_id = ?`,
    [userId, productId]);
  return ligne?.quantity || 0;
};

exports.add = async (userId, productId, quantity) => {
  const [cart] = await db.query(
    `INSERT INTO carts (user_id) VALUES (?)
     ON DUPLICATE KEY UPDATE id = LAST_INSERT_ID(id)`, [userId]);
  await db.query(
    `INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [cart.insertId, productId, quantity]);
};

exports.update = async (userId, productId, quantity) => {
  const [r] = await db.query(
    `UPDATE ${JOINTURE} SET c.quantity = ? WHERE k.user_id = ? AND c.product_id = ?`,
    [quantity, userId, productId]);
  return r.affectedRows;
};

exports.remove = async (userId, productId) => {
  const [r] = await db.query(
    `DELETE c FROM ${JOINTURE} WHERE k.user_id = ? AND c.product_id = ?`,
    [userId, productId]);
  return r.affectedRows;
};
