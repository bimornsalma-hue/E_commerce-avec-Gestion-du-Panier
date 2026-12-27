const router = require('express').Router();
router.post('/', require('../controllers/paymentController').pay);
module.exports = router;