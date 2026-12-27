const Cart = require('../models/cartModel');
const { positif, erreur } = require('../utils/helpers');

async function verifierStock(productId, quantity) {
  const p = await Cart.getProduct(productId);
  if (!p) throw erreur(404, 'Produit introuvable');
  if (quantity > p.stock) throw erreur(400, 'Stock insuffisant');
}

exports.getCart = async (req, res, next) => {
  try {
    const items = await Cart.getItems(req.user.id);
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
    const actuelle = await Cart.getQuantity(req.user.id, productId);
    await verifierStock(productId, actuelle + quantity);
    await Cart.add(req.user.id, productId, quantity);
    res.json({ message: 'Produit ajouté au panier' });
  } catch (e) { next(e); }
};

exports.updateItem = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    const quantity = Number(req.body?.quantity);
    if (!positif(productId) || !positif(quantity)) throw erreur(400, 'Données invalides');
    await verifierStock(productId, quantity);
    if (!await Cart.update(req.user.id, productId, quantity)) {
      throw erreur(404, 'Article absent du panier');
    }
    res.json({ message: 'Quantité modifiée' });
  } catch (e) { next(e); }
};

exports.removeItem = async (req, res, next) => {
  try {
    const productId = Number(req.params.productId);
    if (!positif(productId)) throw erreur(400, 'Données invalides');
    if (!await Cart.remove(req.user.id, productId)) {
      throw erreur(404, 'Article absent du panier');
    }
    res.json({ message: 'Article retiré' });
  } catch (e) { next(e); }
};
