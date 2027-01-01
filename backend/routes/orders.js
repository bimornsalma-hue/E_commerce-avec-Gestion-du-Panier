const router = require('express').Router();
const auth = require('../middleware/auth.temp');
const orders = require('../controllers/ordersController');

router.use(auth);
router.get('/', orders.list);                 // historique
router.get('/:id', orders.detail);            // suivi
router.put('/:id/status', orders.setStatus);  // admin
router.delete('/:id', orders.cancel);         // annulation
router.post('/', orders.create);              // création depuis le panier

module.exports = router;